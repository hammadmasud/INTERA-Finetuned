from fastapi import WebSocket

class ConnectionManager:
    """Simple connection manager to track active websockets and audio buffers per session."""
    def __init__(self):
        self.active_connections: dict[str, WebSocket] = {}
        self.audio_buffers: dict[str, bytes] = {}
        self.session_topics: dict[str, str] = {}

    async def connect(self, websocket: WebSocket, session_id: str, topic: str):
        await websocket.accept()
        self.active_connections[session_id] = websocket
        self.audio_buffers[session_id] = b""
        self.session_topics[session_id] = topic

    def disconnect(self, session_id: str):
        self.active_connections.pop(session_id, None)
        self.audio_buffers.pop(session_id, None)
        self.session_topics.pop(session_id, None)

    def append_audio(self, session_id: str, chunk: bytes):
        self.audio_buffers[session_id] += chunk

    def reset_buffer(self, session_id: str):
        self.audio_buffers[session_id] = b""

    def get_buffer(self, session_id: str) -> bytes:
        return self.audio_buffers.get(session_id, b"")

manager = ConnectionManager()
