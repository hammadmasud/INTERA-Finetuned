from pydantic import BaseModel
from typing import List, Optional

class UserBio(BaseModel):
    email: str
    name: str
    age: int
    education: str
    experience: str
    skills: List[str]
    bio: Optional[str] = None
    resume_text: Optional[str] = ""
    resume_filename: Optional[str] = None
    password: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str
