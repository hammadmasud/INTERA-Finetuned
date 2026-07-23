import datetime
import json
import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from langchain_core.prompts import PromptTemplate
from app.db.models import User, Interview
from app.schemas.interview import SaveInterview, InterviewStart, InterviewAnswer, InterviewReportSchema
from app.api.deps import get_db
from app.ai.llm import llm
from app.ai.langchain_compat import LLMChain
from app.ai.prompts import question_prompt, feedback_prompt, report_prompt
from app.ai.topic_validation import invalid_topic_message, is_valid_interview_topic
from app.services.evaluation_service import EvaluationService
from app.ai.chains import get_session_memory

router = APIRouter()

@router.post("/save")
async def save_interview(data: SaveInterview, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == data.email).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    new_interview = Interview(
        user_id=db_user.id,
        topic=data.topic,
        session_id=data.session_id,
        messages=data.messages,
        metrics=data.metrics,
        report=data.report,
        status=data.status
    )
    db.add(new_interview)
    db.commit()
    return {"message": "Interview saved successfully"}

@router.get("/history/{email}")
async def get_history(email: str, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == email).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    history = []
    for interview in db_user.interviews:
        history.append({
            "id": interview.id,
            "topic": interview.topic,
            "session_id": interview.session_id,
            "date": interview.date.strftime("%b %d, %Y"),
            "messages": interview.messages,
            "metrics": interview.metrics,
            "report": interview.report,
            "status": interview.status,
            "duration_minutes": interview.duration_minutes
        })
    return {"history": history}

@router.post("/start")
async def start_interview(data: InterviewStart):
    # Topic Validation
    print(f"DEBUG: Starting interview for topic: {data.topic}")
    if not is_valid_interview_topic(data.topic):
        raise HTTPException(
            status_code=400,
            detail=invalid_topic_message(data.topic)
        )

    memory = get_session_memory(data.session_id)
    question_chain = LLMChain(llm=llm, prompt=question_prompt)
    
    history = memory.load_memory_variables({})["chat_history"]
    
    resume_raw = (data.resume_text or "").strip()
    is_boilerplate = "Full Resume Content:" in resume_raw and len(resume_raw.split("Full Resume Content:")[1].strip()) < 10
    has_resume = "TRUE" if resume_raw and not is_boilerplate else "FALSE"
    
    question = question_chain.invoke({
        "chat_history": history,
        "topic": data.topic,
        "resume_text": resume_raw if has_resume == "TRUE" else "No resume provided.",
        "has_resume": has_resume,
        "time_status": "NORMAL",
        "candidate_name": data.candidate_name,
        "input": "Start Interview"
    }).get("text", "")
    
    memory.save_context({"input": "Start Interview"}, {"output": question})
    
    cleaned_question = question
    label_pattern = r"(?i)(\*\*|__|\*|_)?(Question|Interviewer|INTERA|Note)(:|\*\*|__|\*|_|\s)*"
    cleaned_question = re.sub(label_pattern, "", cleaned_question)
    
    return {"question": cleaned_question.replace('"', '').strip()}

@router.post("/answer")
async def submit_answer(data: InterviewAnswer):
    memory = get_session_memory(data.session_id)
    
    ref_prompt = PromptTemplate.from_template("""
    For the following interview question and topic, provide a concise, expert-level 'Perfect Answer'.
    Topic: {topic}
    Question: {question}
    """)
    ref_chain = LLMChain(llm=llm, prompt=ref_prompt)
    perfect_answer = ref_chain.invoke({
        "topic": data.topic,
        "question": data.current_question or "the previous question"
    }).get("text", "")

    feedback_chain = LLMChain(llm=llm, prompt=feedback_prompt)
    history = memory.load_memory_variables({})["chat_history"]
    
    resume_raw = (data.resume_text or "").strip()
    is_boilerplate = "Full Resume Content:" in resume_raw and len(resume_raw.split("Full Resume Content:")[1].strip()) < 10
    has_resume = "TRUE" if resume_raw and not is_boilerplate else "FALSE"

    feedback_text = feedback_chain.invoke({
        "chat_history": history,
        "resume_text": resume_raw if has_resume == "TRUE" else "No resume provided.",
        "has_resume": has_resume,
        "time_status": "NORMAL",
        "perfect_answer": perfect_answer,
        "input": data.answer,
        "candidate_name": data.candidate_name,
        "difficulty": data.current_difficulty,
        "topic": data.topic
    }).get("text", "")
    
    # Extract scores from the feedback using the evaluation service
    base_scores = EvaluationService.parse_realtime_scores(feedback_text)
    
    # Calculate derived scores and overall metrics
    derived_scores = EvaluationService.calculate_derived_scores(base_scores)
    overall_score = derived_scores["overall"]
    
    # Determine difficulty adjustment
    new_difficulty = EvaluationService.determine_difficulty_adjustment(overall_score, data.current_difficulty)
    
    memory.save_context({"input": data.answer}, {"output": feedback_text})
    
    cleaned_text = feedback_text
    label_pattern = r"(?i)(\*\*|__|\*|_)?(SCORES|Feedback|Constructive Feedback|Follow-up Question|Question|Interviewer|INTERA|Note)(:|\*\*|__|\*|_|\s)*"
    cleaned_text = re.sub(label_pattern, "", cleaned_text)
    cleaned_text = cleaned_text.replace('"', '').strip()
    
    sentences = re.split(r'(?<=[.!?])\s+', cleaned_text)
    feedback_parts = []
    question_parts = []
    
    for s in sentences:
        if not question_parts and '?' not in s:
            feedback_parts.append(s)
        else:
            question_parts.append(s)
            
    feedback_only = " ".join(feedback_parts).strip()
    next_question = " ".join(question_parts).strip()
    
    if not next_question and feedback_parts:
        next_question = feedback_parts.pop()
        feedback_only = " ".join(feedback_parts).strip()
    
    return {
        "feedback": feedback_only,
        "next_question": next_question.strip(),
        "new_difficulty": "Medium", # Fallback since we removed scoring
        "metrics": {
            "technical": "Evaluation Pending",
            "communication": "Evaluation Pending",
            "analytical": "Evaluation Pending",
            "problem_solving": "Evaluation Pending",
            "confidence": "Evaluation Pending",
        }
    }

@router.post("/report")
async def generate_report(data: InterviewReportSchema):
    memory = get_session_memory(data.session_id)
    history_str = memory.load_memory_variables({})["chat_history"]

    messages = memory.chat_memory.messages
    questions_count = len([m for m in messages if m.type == 'ai'])
    responses_count = len([m for m in messages if m.type == 'human'])

    if not EvaluationService.has_enough_responses(responses_count):
        return {
            "report": EvaluationService.INSUFFICIENT_RESPONSES_REPORT,
            "status": "Not Evaluated",
            "stats": {
                "questions_asked": questions_count,
                "responses_given": responses_count
            }
        }
    
    report_chain = LLMChain(llm=llm, prompt=report_prompt)
    current_date = datetime.datetime.now().strftime("%B %d, %Y")
    report_text = report_chain.invoke({
        "candidate_name": data.candidate_name,
        "topic": data.topic,
        "chat_history": history_str,
        "date": current_date
    }).get("text", "")
    print(f"DEBUG: Raw report text: {report_text[:200]}...")
    
    # Extract clean report
    final_report = EvaluationService.extract_clean_report(report_text)
    
    # Simple status determination since we removed numerical scores
    status = "Completed"
    if "Strengths" in final_report and "Areas for Improvement" in final_report:
        status = "Evaluated"
    
    # Try to extract status from summary if available
    status_match = re.search(r"Summary:\s*(.*)", final_report, re.IGNORECASE)
    if status_match:
        extracted_status = status_match.group(1).strip()
        extracted_status = extracted_status.split("\n")[0].replace("*", "").replace("[", "").replace("]", "").strip()
        if len(extracted_status) > 5:  # Only use if it's meaningful
            status = extracted_status

    return {
        "report": final_report,
        "status": status,
        "stats": {
            "questions_asked": questions_count,
            "responses_given": responses_count
        }
    }

@router.delete("/clear/{email}")
async def clear_history(email: str, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == email).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.query(Interview).filter(Interview.user_id == db_user.id).delete()
    db.commit()
    return {"message": "History cleared successfully"}
