from pydantic import BaseModel
from typing import List, Optional, Dict
import datetime

class InterviewStart(BaseModel):
    topic: str
    session_id: str
    candidate_name: Optional[str] = "Candidate"
    resume_text: Optional[str] = ""

class InterviewAnswer(BaseModel):
    answer: str
    topic: str
    session_id: str
    candidate_name: Optional[str] = "Candidate"
    resume_text: Optional[str] = ""
    current_difficulty: Optional[str] = "Medium"
    current_question: Optional[str] = ""

class InterviewReportSchema(BaseModel):
    topic: str
    session_id: str
    candidate_name: Optional[str] = "Candidate"

class SaveInterview(BaseModel):
    email: str
    topic: str
    session_id: str
    messages: List[Dict]
    metrics: Dict
    report: str
    status: Optional[str] = "Strong Hire"
