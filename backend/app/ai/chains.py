from app.ai.langchain_compat import ConversationBufferMemory

sessions = {}

def get_session_memory(session_id: str):
    if session_id not in sessions:
        sessions[session_id] = ConversationBufferMemory(
            memory_key="chat_history", 
            return_messages=False,
            input_key="input"
        )
    return sessions[session_id]
