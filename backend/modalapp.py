import modal

app = modal.App("intera-interviewer")

image = (
    modal.Image.debian_slim(python_version="3.11")
    .pip_install([
        "transformers>=4.45.0",
        "torch>=2.1.0",
        "accelerate",
        "bitsandbytes",
        "peft",
        "huggingface_hub",
        "fastapi",
        "uvicorn"
    ])
)

volume = modal.Volume.from_name("intera-model-cache", create_if_missing=True)
CACHE_DIR   = "/cache"
BASE_DIR    = "/cache/base"
ADAPTER_DIR = "/cache/adapter"
MERGED_DIR  = "/cache/intera-merged"


@app.function(
    image=image,
    volumes={CACHE_DIR: volume},
    timeout=120,
)
def check_model_cache():
    import os

    print(f"Checking Modal volume at: {CACHE_DIR}")
    for path in [BASE_DIR, ADAPTER_DIR, MERGED_DIR]:
        exists = os.path.exists(path)
        print(f"{path}: {'EXISTS' if exists else 'MISSING'}")
        if exists:
            entries = os.listdir(path)
            print(f"  {len(entries)} entries")
            for entry in entries[:30]:
                full_path = os.path.join(path, entry)
                kind = "dir" if os.path.isdir(full_path) else "file"
                print(f"  - {entry} ({kind})")

    required_files = [
        "config.json",
        "tokenizer.json",
        "tokenizer_config.json",
    ]
    print("Merged model required-file check:")
    for filename in required_files:
        path = os.path.join(MERGED_DIR, filename)
        print(f"  {filename}: {'OK' if os.path.exists(path) else 'MISSING'}")


@app.function(
    image=image,
    gpu=None,          # ✅ no GPU for merge — CPU only
    cpu=8,             # ✅ more CPU cores for faster processing  
    memory=32768,      # ✅ 32GB RAM — enough for 8B model on CPU
    volumes={CACHE_DIR: volume},
    secrets=[modal.Secret.from_name("huggingface-secret")],
    timeout=1800,      # 30 mins — CPU merge is slower
)
def merge_and_save():
    import os
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from peft import PeftModel
    from huggingface_hub import snapshot_download

    BASE_ID    = "meta-llama/Meta-Llama-3.1-8B-Instruct"
    ADAPTER_ID = "hammadmasud-1234/intera-adapter"

    print("⬇️  Downloading base model...")
    snapshot_download(
        repo_id=BASE_ID,
        local_dir=BASE_DIR,
        token=os.environ["HF_TOKEN"]
    )

    print("⬇️  Downloading adapter...")
    snapshot_download(
        repo_id=ADAPTER_ID,
        local_dir=ADAPTER_DIR,
        token=os.environ["HF_TOKEN"]
    )

    print("🔀  Merging on CPU...")
    base = AutoModelForCausalLM.from_pretrained(
        BASE_DIR,
        dtype=torch.float32,   # ✅ float32 on CPU — more stable
        device_map="cpu",
    )
    model = PeftModel.from_pretrained(base, ADAPTER_DIR, device_map="cpu")
    merged = model.merge_and_unload()

    print("💾  Saving merged model...")
    merged.save_pretrained(MERGED_DIR)
    tokenizer = AutoTokenizer.from_pretrained(BASE_DIR)
    tokenizer.save_pretrained(MERGED_DIR)

    volume.commit()
    print("✅  Merge complete!")
# ── Inference class ──────────────────────────────────────────────────
@app.cls(
    image=image,
    gpu="T4",
    volumes={CACHE_DIR: volume},
    secrets=[modal.Secret.from_name("huggingface-secret")],
    scaledown_window=600,  # ✅ fixed from container_idle_timeout
    timeout=300,
)
class InteraModel:

    @modal.enter()
    def load_model(self):
        import torch
        from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

        print("📦  Loading INTERA merged model...")
        self.tokenizer = AutoTokenizer.from_pretrained(MERGED_DIR)
        if self.tokenizer.pad_token_id is None:
            self.tokenizer.pad_token = self.tokenizer.eos_token

        quantization_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_compute_dtype=torch.float16,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_use_double_quant=True,
        )
        self.model = AutoModelForCausalLM.from_pretrained(
            MERGED_DIR,
            quantization_config=quantization_config,
            device_map={"": 0},
        )
        self.model.eval()
        print("✅  Model ready!")

    @modal.method()
    def generate(self, prompt: str, max_new_tokens: int = 512, temperature: float = 0.5):
        import time
        import torch

        started = time.time()
        max_new_tokens = max(1, min(int(max_new_tokens or 64), 64))
        temperature = max(0.1, min(float(temperature or 0.5), 1.0))

        print(f"🧠 Generating: prompt_chars={len(prompt)} max_new_tokens={max_new_tokens}")
        inputs = self.tokenizer(
            prompt,
            return_tensors="pt",
            truncation=True,
            max_length=2048,
        ).to("cuda")

        with torch.no_grad():
            outputs = self.model.generate(
                **inputs,
                max_new_tokens=max_new_tokens,
                temperature=temperature,
                do_sample=True,
                top_p=0.9,
                repetition_penalty=1.1,
                pad_token_id=self.tokenizer.pad_token_id,
                eos_token_id=self.tokenizer.eos_token_id,
                max_time=25,
            )

        response = self.tokenizer.decode(
            outputs[0][inputs["input_ids"].shape[1]:],
            skip_special_tokens=True
        )
        print(f"✅ Generated in {time.time() - started:.2f}s response_chars={len(response)}")
        return response


# ── Web endpoint ─────────────────────────────────────────────────────
@app.function(image=image)
@modal.fastapi_endpoint(method="POST")  # ✅ fixed from web_endpoint
async def interview(request: dict):
    response = InteraModel().generate.remote(
        prompt=request.get("prompt", ""),
        max_new_tokens=min(int(request.get("max_tokens", 64) or 64), 64),
        temperature=request.get("temperature", 0.5)
    )
    return {
        "response": response,
        "model": "intera-llama-3.1-8b-finetuned"
    }
