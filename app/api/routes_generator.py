from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.routes_auth import get_current_user
from app.db import models
from app.db.database import get_db

router = APIRouter(prefix="/generator", tags=["generator"])

@router.post("/summary/{doc_id}")
def generate_summary(
    doc_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        doc = db.query(models.Document).filter(models.Document.id == doc_id).first()
        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")
            
        from app.services.doc_generator_service import generate_document_summary
        summary = generate_document_summary(doc.filename)
        
        return {"doc_id": doc_id, "summary": summary}
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        print(error_msg)
        raise HTTPException(status_code=500, detail=error_msg)
