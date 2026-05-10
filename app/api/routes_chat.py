from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.api.routes_auth import get_current_user
from app.db import models
from app.db.database import get_db

router = APIRouter(prefix="/chat", tags=["chat"])

class ChatRequest(BaseModel):
    question: str

@router.post("/ask")
def ask_question(
    request: ChatRequest,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        from app.services.rag_service import query_rag_engine
        
        answer = query_rag_engine(request.question)
        
        # Save history
        chat_msg = models.ChatMessage(
            user_id=current_user.id,
            question=request.question,
            answer=answer
        )
        db.add(chat_msg)
        db.commit()
        
        return {"question": request.question, "answer": answer}
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        print(error_msg)
        raise HTTPException(status_code=500, detail=error_msg)

@router.get("/history")
def get_chat_history(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    history = db.query(models.ChatMessage).filter(models.ChatMessage.user_id == current_user.id).order_by(models.ChatMessage.timestamp.desc()).all()
    return history
