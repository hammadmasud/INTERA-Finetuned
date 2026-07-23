import os
import json
import time
from groq import Groq
from dotenv import load_dotenv
from pathlib import Path

# Load API key
env_path = Path(__file__).resolve().parent.parent / '.env'
load_dotenv(dotenv_path=env_path)
api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    print("Error: GROQ_API_KEY not found.")
    exit(1)

client = Groq(api_key=api_key)

LEGACY_PATH = Path("../legacy/job_roles_data")
OUTPUT_PATH = Path(".")
OUTPUT_PATH.mkdir(exist_ok=True)

NEW_ROLES = []

TOTAL_SAMPLES_TARGET = 130
SAMPLES_PER_CHUNK = 33 # 4 chunks * 33 = 132

def get_existing_roles():
    if not LEGACY_PATH.exists():
        return []
    return [f.stem for f in LEGACY_PATH.glob("*.txt")]

def generate_chunk(role, chunk_num, existing_questions, legacy_content=""):
    print(f"Generating chunk {chunk_num+1} for: {role}...")
    
    avoid_list = "\n".join([f"- {q}" for q in existing_questions[-10:]])
    
    prompt = f"""
    You are an expert technical interviewer. Generate {SAMPLES_PER_CHUNK} UNIQUE interview questions and answers for: {role}.
    
    Task:
    Provide {SAMPLES_PER_CHUNK} items. Do NOT repeat these questions:
    {avoid_list}
    
    Format as JSON:
    {{
      "samples": [
        {{ "instruction": "...", "input": "", "output": "..." }}
      ]
    }}
    """
    
    for attempt in range(5):
        try:
            chat_completion = client.chat.completions.create(
                messages=[
                    {"role": "system", "content": "You are a professional data generator. Output ONLY valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                model="llama-3.1-8b-instant",
                response_format={"type": "json_object"}
            )
            result = json.loads(chat_completion.choices[0].message.content)
            if "samples" not in result:
                print(f"Warning: 'samples' key missing in response for {role}")
            return result
        except Exception as e:
            wait_time = (attempt + 1) * 20
            if "429" in str(e):
                print(f"Rate limited (TPM/TPD). Waiting {wait_time}s...")
                time.sleep(wait_time)
            else:
                print(f"Error: {e}. Retrying in {wait_time}s...")
                time.sleep(wait_time)
    return None

def main():
    # Strictly use the 10 legacy roles
    all_roles = [
        'Human Resource Manager'
        
    ]
    
    for role in all_roles:
        role_file = OUTPUT_PATH / f"{role}_enriched.json"
        
        # Load existing if available (resume capability)
        current_samples = []
        if role_file.exists():
            with open(role_file, 'r') as f:
                current_samples = json.load(f)
        
        if len(current_samples) >= TOTAL_SAMPLES_TARGET:
            print(f"Skipping {role}, already has {len(current_samples)} samples.")
            continue
            
        existing_questions = [s["instruction"] for s in current_samples]
        
        while len(current_samples) < TOTAL_SAMPLES_TARGET:
            data = generate_chunk(role, len(current_samples)//SAMPLES_PER_CHUNK, existing_questions)
            if data and "samples" in data:
                new_items = data["samples"]
                print(f"Received {len(new_items)} samples from LLM.")
                valid_items = []
                for item in new_items:
                    # Normalize keys to lowercase for robust parsing
                    norm_item = {k.lower(): v for k, v in item.items()}
                    
                    # Flexible key mapping
                    q = norm_item.get("instruction") or norm_item.get("question") or norm_item.get("q") or norm_item.get("prompt")
                    a = norm_item.get("output") or norm_item.get("answer") or norm_item.get("a") or norm_item.get("response")
                    inp = norm_item.get("input", "")
                    
                    if q and a:
                        valid_items.append({
                            "instruction": q,
                            "input": inp,
                            "output": a
                        })
                
                print(f"Valid samples found: {len(valid_items)}")
                current_samples.extend(valid_items)
                existing_questions.extend([s["instruction"] for s in valid_items])
                
                # Save after each chunk
                with open(role_file, 'w') as f:
                    json.dump(current_samples, f, indent=2)
                print(f"Role {role} now has {len(current_samples)} samples.")
            
            time.sleep(15) # Cooling down TPM
            
    # Build Master
    master_list = []
    for f in OUTPUT_PATH.glob("*_enriched.json"):
        with open(f, 'r') as file:
            master_list.extend(json.load(file))
            
    with open(OUTPUT_PATH / "master_fine_tuning_dataset.jsonl", 'w') as f:
        for entry in master_list:
            f.write(json.dumps(entry) + "\n")
            
    print(f"Dataset complete! Total: {len(master_list)}")

if __name__ == "__main__":
    main()
