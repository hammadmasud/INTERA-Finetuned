import datetime
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from app.db.base import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    age = Column(Integer, nullable=True)
    education = Column(String, nullable=True)
    experience = Column(String, nullable=True)
    skills = Column(Text, nullable=True) # Stored as comma-separated string
    bio = Column(Text, nullable=True)
    resume_text = Column(Text, nullable=True)
    resume_filename = Column(String, nullable=True)
    hashed_password = Column(String, nullable=True)
    interviews = relationship("Interview", back_populates="owner")

class Interview(Base):
    __tablename__ = "interviews"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    topic = Column(String)
    session_id = Column(String)
    date = Column(DateTime, default=datetime.datetime.utcnow)
    messages = Column(JSON)
    metrics = Column(JSON)  # Enhanced: technical, communication, analytical, behavioral, problem_solving, confidence, score
    report = Column(Text)
    status = Column(String, nullable=True)
    difficulty_progression = Column(JSON, nullable=True)  # Track difficulty changes during interview
    question_count = Column(Integer, default=0)  # Number of questions asked
    duration_minutes = Column(Integer, nullable=True)  # Interview duration
    owner = relationship("User", back_populates="interviews")
