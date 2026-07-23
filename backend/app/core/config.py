import os
from dotenv import load_dotenv

from pathlib import Path
env_path = Path(__file__).resolve().parent.parent.parent.parent / '.env'
load_dotenv(dotenv_path=env_path)
load_dotenv() # Fallback for local .env

class Settings:
    PROJECT_NAME: str = "INTERA API"
    MODAL_API_URL: str = os.getenv(
        "MODAL_API_URL",
        "https://hammadmasud1515--intera-interviewer-interview.modal.run",
    )
    MODAL_API_TIMEOUT: float = float(os.getenv("MODAL_API_TIMEOUT", "120"))
    MODAL_API_RETRIES: int = int(os.getenv("MODAL_API_RETRIES", "2"))
    MODAL_MAX_TOKENS: int = int(os.getenv("MODAL_MAX_TOKENS", "512"))
    MODAL_TEMPERATURE: float = float(os.getenv("MODAL_TEMPERATURE", "0.5"))
    DEEPGRAM_API_KEY: str = os.getenv("DEEPGRAM_API_KEY")
    DATABASE_URL: str = "sqlite:///./intera.db"

settings = Settings()
