from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from typing import List
import os
import shutil

from app.db.database import get_db
from app.db import models
from app.api.routes_auth import get_current_user

router = APIRouter(prefix="/docs", tags=["documents"])

UPLOAD_DIRECTORY = "data_storage/uploads"
os.makedirs(UPLOAD_DIRECTORY, exist_ok=True)

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    description: str = Form(None),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    file_location = f"{UPLOAD_DIRECTORY}/{file.filename}"
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    db_doc = models.Document(
        filename=file.filename,
        description=description,
        processed=False
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    
    # Intentionally ignoring ingestion pipeline here for now, to be triggered via service
    from app.services.ingestion_service import process_document_pipeline
    try:
        process_document_pipeline(file_location, db_doc.id, db)
    except Exception as e:
        print(f"Error processing doc: {e}")
        # Not failing the upload if ingestion has issues, just logging
    
    return {"message": f"Successfully uploaded {file.filename}", "doc_id": db_doc.id}

@router.get("/")
def list_documents(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    docs = db.query(models.Document).all()
    return docs
