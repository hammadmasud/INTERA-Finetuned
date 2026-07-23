from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.base import Base
from app.db.session import engine
from app.api.routes import auth as auth_router
from app.api.routes import interview as interview_router
from app.api.routes import websocket as websocket_router
from app.api.routes import utils as utils_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="INTERA API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Standardized Routing with Prefixes
app.include_router(auth_router.router, prefix="/auth", tags=["auth"])
app.include_router(interview_router.router, prefix="/interview", tags=["interview"])
app.include_router(utils_router.router, prefix="/utils", tags=["utils"])
app.include_router(websocket_router.router, tags=["websocket"]) # WS usually handles its own paths

@app.get("/")
async def root():
    return {"message": "INTERA API is running"}
