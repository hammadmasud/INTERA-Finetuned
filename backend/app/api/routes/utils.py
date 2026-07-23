import base64
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.utils.audio import deepgram_transcribe as stt_func, deepgram_tts as tts_func
from app.utils.file_parser import run_python_code
from app.ai.topic_validation import invalid_topic_message, is_valid_interview_topic

router = APIRouter()

class TopicRequest(BaseModel):
    topic: str

class CodeExecution(BaseModel):
    language: str
    code: str

class STTRequest(BaseModel):
    audio_base64: str

class TTSRequest(BaseModel):
    text: str

@router.post("/stt")
async def speech_to_text(data: STTRequest):
    try:
        audio_bytes = base64.b64decode(data.audio_base64)
        text = stt_func(audio_bytes) # It's not async
        return {"text": text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/tts")
async def text_to_speech(data: TTSRequest):
    try:
        audio_base64 = tts_func(data.text) # It's not async and returns base64 string
        return {"audio_base64": audio_base64}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/run_code")
async def run_code(data: CodeExecution):
    if data.language.lower() != 'python':
        return {"output": "Only Python is supported currently."}
    
    result = run_python_code(data.code)
    return {"output": result}

@router.post("/validate-topic")
async def validate_topic(data: TopicRequest):
    print(f"DEBUG: Validating topic: {data.topic}")
    is_valid = is_valid_interview_topic(data.topic)
    print(f"DEBUG: Validation result: {'VALID' if is_valid else 'INVALID'}")

    return {
        "valid": is_valid,
        "message": None if is_valid else invalid_topic_message(data.topic)
    }
