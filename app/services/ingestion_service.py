import os
import PyPDF2
from qdrant_client.models import Distance, VectorParams, PointStruct
from sqlalchemy.orm import Session
from app.db import models
from app.db.vector_store import vector_store

COLLECTION_NAME = "knowledge_base_384"

def process_document_pipeline(file_path: str, doc_id: int, db: Session):
    try:
        qdrant_client = vector_store.get_client()
        model = vector_store.get_model()

        # 1. Ensure collection exists
        if not qdrant_client.collection_exists(COLLECTION_NAME):
            qdrant_client.create_collection(
                collection_name=COLLECTION_NAME,
                vectors_config=VectorParams(size=384, distance=Distance.COSINE)
            )

        # 2. Extract text
        text_content = ""
        if file_path.lower().endswith(".pdf"):
            with open(file_path, "rb") as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    text_content += (page.extract_text() or "") + "\n"
        else:
            with open(file_path, "r", encoding="utf-8") as f:
                text_content = f.read()

        # 3. Chunking
        chunk_size = 1000
        chunks = [text_content[i:i + chunk_size] for i in range(0, len(text_content), chunk_size)]

        # 4. Vectorize and Index
        points = []
        for i, chunk in enumerate(chunks):
            if not chunk.strip(): continue
            vector = model.encode(chunk).tolist()
            points.append(PointStruct(
                id=doc_id * 1000 + i,
                vector=vector,
                payload={"text": chunk, "doc_id": doc_id, "source": os.path.basename(file_path)}
            ))
        
        if points:
            qdrant_client.upsert(collection_name=COLLECTION_NAME, points=points)

        # 5. Mark as processed
        db_doc = db.query(models.Document).filter(models.Document.id == doc_id).first()
        if db_doc:
            db_doc.processed = True
            db.commit()
            
        return True
    except Exception as e:
        print(f"Ingestion error: {e}")
        return False
