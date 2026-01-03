from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.agents import router as agents_router
from app.routes.prompts import router as prompts_router
from app.routes.gtm import router as gtm_router
from app.db import init_db

app = FastAPI(
    title="GTM Accelerator Backend",
    description="Backend APIs for onboarding and managing GTM agents",
    version="0.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "Backend is running"}

init_db()

app.include_router(agents_router)
app.include_router(prompts_router)
app.include_router(gtm_router)