import base64
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from app.core.config import settings

def get_retrying_session():
    session = requests.Session()
    retry = Retry(
        total=5,
        backoff_factor=1,
        status_forcelist=[500, 502, 503, 504],
        allowed_methods=["POST"],
        raise_on_status=False,
        connect=3,
    )
    adapter = HTTPAdapter(max_retries=retry)
    session.mount("https://", adapter)
    session.mount("http://", adapter)
    return session

session = get_retrying_session()

def deepgram_transcribe(audio_bytes: bytes) -> str:
    if not audio_bytes or len(audio_bytes) < 100:
        return ""
    if not settings.DEEPGRAM_API_KEY:
        raise RuntimeError("DEEPGRAM_API_KEY not set")
    headers = {
        "Authorization": f"Token {settings.DEEPGRAM_API_KEY}",
        "Content-Type": "audio/webm",
    }
    params = {"model": "nova-2", "smart_format": "true"}
    try:
        resp = session.post(
            "https://api.deepgram.com/v1/listen",
            headers=headers,
            params=params,
            data=audio_bytes,
            timeout=30,
        )
        if resp.status_code >= 400:
            print(f"Deepgram STT Error {resp.status_code}: {resp.text}")
        resp.raise_for_status()
        result = resp.json()
        return result.get("results", {}).get("channels", [{}])[0].get("alternatives", [{}])[0].get("transcript", "")
    except Exception as e:
        print(f"Transcription error: {e}")
        raise

def deepgram_tts(text: str) -> str:
    if not settings.DEEPGRAM_API_KEY:
        raise RuntimeError("DEEPGRAM_API_KEY not set")
    headers = {
        "Authorization": f"Token {settings.DEEPGRAM_API_KEY}",
        "Content-Type": "application/json",
    }
    params = {"model": "aura-asteria-en", "encoding": "linear16", "container": "wav"}
    try:
        resp = session.post(
            "https://api.deepgram.com/v1/speak",
            headers=headers,
            params=params,
            json={"text": text},
            timeout=30,
        )
        resp.raise_for_status()
        return base64.b64encode(resp.content).decode()
    except Exception as e:
        print(f"TTS error: {e}")
        raise
