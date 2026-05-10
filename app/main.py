from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os

from app.db.database import engine, get_db
from app.db import models
from app.api import routes_auth, routes_docs, routes_chat, routes_generator
from app.core.config import settings

# Create DB tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(routes_auth.router, prefix="/api")
app.include_router(routes_docs.router, prefix="/api")
app.include_router(routes_chat.router, prefix="/api")
app.include_router(routes_generator.router, prefix="/api")

@app.get("/")
def root():
    return {"message": f"Welcome to {settings.PROJECT_NAME}"}

@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    health = {
        "database": "OK",
        "google_api": "SET" if settings.GOOGLE_API_KEY else "MISSING",
        "groq_api": "SET" if settings.GROQ_API_KEY else "MISSING",
        "upload_dir_writable": os.access("d:/PFE/data_storage/uploads", os.W_OK),
        "dataset_path": os.path.abspath("d:/PFE/data")
    }
    try:
        from sqlalchemy import text
        db.execute(text("SELECT 1"))
    except Exception as e:
        health["database"] = f"ERROR: {e}"
    return health
