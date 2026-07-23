import json
from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile, File
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.db.models import User
from app.schemas.user import UserBio
from app.api.deps import get_db
from app.core.security import get_password_hash, verify_password
from app.utils.file_parser import extract_text_from_file

router = APIRouter()


def find_user_by_email(db: Session, email: str):
    normalized_email = email.strip().lower()
    return db.query(User).filter(func.lower(func.trim(User.email)) == normalized_email).first()


@router.post("/signup")
async def signup(user_data: UserBio, db: Session = Depends(get_db)):
    user_data.email = user_data.email.strip().lower()
    db_user = find_user_by_email(db, user_data.email)
    if db_user:
        db_user.email = user_data.email
        db_user.name = user_data.name
        db_user.age = user_data.age
        db_user.education = user_data.education
        db_user.experience = user_data.experience
        db_user.skills = ", ".join(user_data.skills)
        db_user.bio = user_data.bio
        db_user.resume_text = user_data.resume_text
        db_user.resume_filename = user_data.resume_filename
        if user_data.password:
            db_user.hashed_password = get_password_hash(user_data.password)
    else:
        db_user = User(
            email=user_data.email,
            name=user_data.name,
            age=user_data.age,
            education=user_data.education,
            experience=user_data.experience,
            skills=", ".join(user_data.skills),
            bio=user_data.bio,
            resume_text=user_data.resume_text,
            resume_filename=user_data.resume_filename,
            hashed_password=get_password_hash(user_data.password) if user_data.password else None
        )
        db.add(db_user)
    
    db.commit()
    db.refresh(db_user)
    return {"message": "Profile saved successfully", "user": user_data}

@router.post("/login")
async def login(email: str = Form(...), password: str = Form(...), db: Session = Depends(get_db)):
    email = email.strip().lower()
    db_user = find_user_by_email(db, email)
    if not db_user:
        return {"message": "User not found", "success": False}
    
    if db_user.hashed_password:
        if not verify_password(password, db_user.hashed_password):
            return {"message": "Incorrect password", "success": False}
    elif password:
        return {"message": "Password not set for this account. Please sign up again to set a password.", "success": False}
    
    db_user.email = email
    db_user.resume_text = ""
    db_user.resume_filename = None
    db.commit()
    db.refresh(db_user)
    
    user_data = {
        "email": db_user.email,
        "name": db_user.name,
        "age": db_user.age,
        "education": db_user.education,
        "experience": db_user.experience,
        "skills": db_user.skills.split(", ") if db_user.skills else [],
        "bio": db_user.bio,
        "resume_text": "",
        "resume_filename": None
    }
    
    return {
        "message": "Login successful", 
        "success": True,
        "token": "mock-token", 
        "user": user_data
    }

@router.post("/upload/resume")
async def upload_resume(file: UploadFile = File(...)):
    from app.ai.langchain_compat import LLMChain
    from app.ai.llm import llm
    from app.ai.prompts import resume_parser_prompt

    content = await file.read()
    text = extract_text_from_file(content, file.filename)
    
    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from file")
    
    parser_chain = LLMChain(llm=llm, prompt=resume_parser_prompt)
    try:
        json_str = parser_chain.invoke({"resume_text": text}).get("text", "")
        json_str = json_str.replace("```json", "").replace("```", "").strip()
        parsed_data = json.loads(json_str)
    except Exception as e:
        print(f"Error parsing resume with LLM: {e}")
        parsed_data = {}

    return {
        "message": "Resume processed successfully",
        "extracted_text": text,
        "parsed_data": parsed_data
    }

@router.delete("/delete/{email}")
async def delete_account(email: str, db: Session = Depends(get_db)):
    email = email.strip().lower()
    db_user = find_user_by_email(db, email)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(db_user)
    db.commit()
    return {"message": "Account deleted successfully"}
