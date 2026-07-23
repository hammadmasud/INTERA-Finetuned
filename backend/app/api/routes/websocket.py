import uuid
import anyio
import re
import base64
import time
import datetime
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.orm import Session
from app.websocket.manager import manager
from app.db.models import User, Interview
from app.db.session import SessionLocal
from app.ai.llm import llm
from app.ai.langchain_compat import LLMChain
from app.ai.prompts import question_prompt, feedback_prompt, report_prompt
from app.ai.chains import get_session_memory, sessions
from app.ai.topic_validation import invalid_topic_message, is_valid_interview_topic
from app.utils.audio import deepgram_transcribe, deepgram_tts
from app.services.evaluation_service import EvaluationService

router = APIRouter()

SESSION_DURATION = 15 * 60  # 15 minutes in seconds
WRAP_UP_THRESHOLD = 45       # Start wrapping up when ≤ 45 seconds left
FINAL_THRESHOLD = 15         # Send closing remarks when ≤ 15 seconds left


def compute_time_vars(start_time: float):
    """Return (time_remaining, is_wrapping_up, is_final) based on elapsed time."""
    elapsed = time.time() - start_time
    time_remaining = max(0, SESSION_DURATION - int(elapsed))
    is_wrapping_up = time_remaining <= WRAP_UP_THRESHOLD
    is_final = time_remaining <= FINAL_THRESHOLD
    
    if is_final:
        time_status = "OUT_OF_TIME"
    elif is_wrapping_up:
        time_status = "WRAPPING_UP"
    else:
        time_status = "NORMAL"
        
    return time_remaining, is_wrapping_up, is_final, time_status

@router.websocket("/ws/interview")
async def interview_ws(websocket: WebSocket):
    query = websocket.query_params
    session_id = query.get("session_id") or str(uuid.uuid4())
    topic = query.get("topic") or "General"
    email = query.get("email")
    
    resume_text = "No resume provided."
    has_resume = "FALSE"
    candidate_name = "Candidate"
    
    if not is_valid_interview_topic(topic):
        await websocket.accept()
        await websocket.send_json({
            "type": "error",
            "text": invalid_topic_message(topic)
        })
        await websocket.close(code=4000)
        return

    # Track session start time (will be updated on first interaction)
    session_start_time = None
    first_interaction_time = None
    
    db = SessionLocal()
    try:
        if email:
            db_user = db.query(User).filter(User.email == email).first()
            if db_user:
                candidate_name = db_user.name or "Candidate"
        
        passed_resume = query.get("resume_text")
        if passed_resume and len(passed_resume) > 20 and passed_resume.lower() not in ["null", "undefined", "none"]:
            resume_text = passed_resume
            has_resume = "TRUE"
        else:
            resume_text = ""
            has_resume = "FALSE"
        
        await manager.connect(websocket, session_id, topic)
        memory = get_session_memory(session_id)
        live_chain = LLMChain(llm=llm, prompt=question_prompt, memory=memory, output_key="text")

        # Record session start time for timer tracking
        session_start = time.time()
        session_start_time = datetime.datetime.utcnow()

        try:
            await websocket.send_json({
                "type": "status",
                "text": "Preparing your first interview question..."
            })
            result = await anyio.to_thread.run_sync(
                lambda: live_chain.invoke({
                    "topic": topic,
                    "resume_text": resume_text,
                    "has_resume": has_resume,
                    "candidate_name": candidate_name,
                    "input": "START_INTERVIEW",
                    "time_status": "NORMAL",
                })
            )
            ai_text = result.get("text", "").strip()
            ai_text = re.sub(r"(?i)(\*\*|__|[*_])?(Question|Interviewer|INTERA|Note)\s*[:*_]+\s*", "", ai_text).strip()
            message_id = str(time.time_ns())
            await websocket.send_json({
                "type": "ai_response",
                "id": message_id,
                "text": ai_text,
                "audio": None,
                "audio_pending": True
            })
            try:
                await websocket.send_json({
                    "type": "status",
                    "text": "Preparing voice..."
                })
                audio_base64 = await anyio.to_thread.run_sync(deepgram_tts, ai_text)
                await websocket.send_json({
                    "type": "ai_audio",
                    "id": message_id,
                    "audio": audio_base64
                })
            except Exception:
                await websocket.send_json({
                    "type": "ai_audio_error",
                    "id": message_id
                })
            
            # Set first interaction time when initial greeting is sent
            if first_interaction_time is None:
                first_interaction_time = datetime.datetime.utcnow()
        except Exception as e:
            print(f"Initial greeting error: {e}")
            await websocket.send_json({
                "type": "error",
                "text": f"Could not start the interview: {e}"
            })
            await websocket.close(code=1011)
            return

        while True:
            msg = await websocket.receive_json()
            msg_type = msg.get("type")
            if msg_type == "audio":
                raw = msg.get("data") or msg.get("audio") or ""
                if raw:
                    chunk_data = base64.b64decode(raw)
                    manager.append_audio(session_id, chunk_data)
            elif msg_type == "end_turn":
                msg_audio = msg.get("audio") or msg.get("data")
                if msg_audio:
                    audio_bytes = base64.b64decode(msg_audio)
                else:
                    audio_bytes = manager.get_buffer(session_id)
                
                manager.reset_buffer(session_id)
                
                if not audio_bytes:
                    await websocket.send_json({"type": "error", "text": "No audio captured."})
                    continue
                try:
                    transcript = await anyio.to_thread.run_sync(deepgram_transcribe, audio_bytes)
                except Exception as stt_err:
                    await websocket.send_json({"type": "error", "text": str(stt_err)})
                    continue
                if not transcript.strip():
                    await websocket.send_json({"type": "error", "text": "Could not understand audio."})
                    continue
                await websocket.send_json({"type": "transcript", "text": transcript})

                # Compute time vars at the moment the user finishes speaking
                time_remaining, is_wrapping_up, is_final, time_status = compute_time_vars(session_start)

                try:
                    # Capture by value in default args to avoid Python lambda closure bug
                    result = await anyio.to_thread.run_sync(
                        lambda _t=transcript, _ts=time_status: live_chain.invoke({
                            "topic": topic,
                            "resume_text": resume_text,
                            "has_resume": has_resume,
                            "candidate_name": candidate_name,
                            "input": _t,
                            "time_status": _ts,
                        })
                    )
                    ai_text = result.get("text", "").strip()
                except Exception as llm_err:
                    await websocket.send_json({"type": "error", "text": f"LLM error: {llm_err}"})
                    continue
                ai_text = re.sub(r"(?i)(\*\*|__|[*_])?(Question|Interviewer|INTERA|Note)\s*[:*_]+\s*", "", ai_text).strip()
                
                # Safety net: strip time-related hallucinations when status is NORMAL
                if time_status == "NORMAL":
                    # Remove sentences mentioning time/ending/wrapping up
                    time_patterns = [
                        r"(?i)[^.!?]*(?:running\s+(?:low|out)\s+(?:on|of)\s+time|wrapping\s+up|final\s+question|one\s+last\s+question|end\s+of\s+(?:the\s+)?interview|coming\s+up\s+on\s+time|almost\s+done|before\s+we\s+finish|reached\s+the\s+end|we\'re\s+(?:almost|nearly)\s+out\s+of\s+time)[^.!?]*[.!?]?\s*",
                    ]
                    for pat in time_patterns:
                        ai_text = re.sub(pat, "", ai_text).strip()
                try:
                    audio_base64 = await anyio.to_thread.run_sync(deepgram_tts, ai_text)
                except Exception:
                    audio_base64 = None
                await websocket.send_json({"type": "ai_response", "text": ai_text, "audio": audio_base64})

                # If time is up, signal the frontend to end gracefully
                if is_final:
                    await websocket.send_json({"type": "session_end"})
                    break
    except WebSocketDisconnect:
        if email and session_id in sessions:
            try:
                db_user = db.query(User).filter(User.email == email).first()
                if db_user:
                    memory = sessions[session_id]
                    history = memory.load_memory_variables({})["chat_history"]
                    
                    messages_json = []
                    if isinstance(history, str):
                        for line in history.split("\n"):
                            if ":" in line:
                                parts = line.split(":", 1)
                                spk = parts[0]
                                txt = parts[1]
                                messages_json.append({"speaker": spk.strip().lower(), "text": txt.strip()})
                    
                    # Calculate actual session duration in minutes
                    session_end_time = datetime.datetime.utcnow()
                    # Use first interaction time if available, otherwise fall back to session start
                    start_time = first_interaction_time or session_start_time
                    duration_minutes = int((session_end_time - start_time).total_seconds() / 60)
                    if duration_minutes < 1:
                        duration_minutes = 1  # Minimum 1 minute
                    
                    # Generate proper evaluation using LLM
                    try:
                        # Get the conversation history from memory
                        history_str = memory.load_memory_variables({})["chat_history"]
                        responses_count = len([m for m in memory.chat_memory.messages if m.type == 'human'])

                        if not EvaluationService.has_enough_responses(responses_count):
                            final_report = EvaluationService.INSUFFICIENT_RESPONSES_REPORT
                            metrics = {}
                            status = "Not Evaluated"
                        else:
                            # Generate LLM-based evaluation
                            report_chain = LLMChain(llm=llm, prompt=report_prompt)
                            current_date = datetime.datetime.now().strftime("%B %d, %Y")
                            report_text = report_chain.invoke({
                                "candidate_name": candidate_name,
                                "topic": topic,
                                "chat_history": history_str,
                                "date": current_date
                            }).get("text", "")
                        
                            # Use empty/qualitative metrics since we removed scoring
                            metrics = {
                                "technical": "Qualitative",
                                "communication": "Qualitative",
                                "analytical": "Qualitative",
                                "problem_solving": "Qualitative",
                                "confidence": "Qualitative"
                            }
                            
                            # Generate proper report
                            final_report = EvaluationService.extract_clean_report(report_text)
                            status = "Evaluated"
                    except Exception as eval_err:
                        print(f"Evaluation generation failed: {eval_err}")
                        final_report = "Evaluation pending."
                        metrics = {}
                        status = "Completed"
                    
                    new_interview = Interview(
                        user_id=db_user.id,
                        topic=topic,
                        session_id=session_id,
                        messages=messages_json,
                        metrics=metrics,
                        report=final_report,
                        status=status,
                        duration_minutes=duration_minutes
                    )
                    db.add(new_interview)
                    db.commit()
            except Exception as e:
                print(f"Error auto-saving session: {e}")
        manager.disconnect(session_id)
    except Exception as e:
        print(f"WS error: {e}")
        manager.disconnect(session_id)
    finally:
        db.close()
