from langchain_groq import ChatGroq
from qdrant_client.models import Filter, FieldCondition, MatchValue
from app.core.config import settings
from app.db.vector_store import vector_store

COLLECTION_NAME = "knowledge_base_384"

def generate_document_summary(filename: str) -> str:
    try:
        qdrant_client = vector_store.get_client()
        
        # 1. Search in Qdrant by filename
        search_result = qdrant_client.scroll(
            collection_name=COLLECTION_NAME,
            scroll_filter=Filter(
                must=[FieldCondition(key="source", match=MatchValue(value=filename))]
            ),
            limit=10
        )
        
        hits = search_result[0]
        if not hits:
            return f"Document {filename} non trouvé dans Qdrant."
            
        context = "\n".join([hit.payload["text"] for hit in hits])
        
        # 2. Summarize via Groq
        api_key = settings.GROQ_API_KEY
        if not api_key:
            return "Erreur: La clé API Groq n'est pas configurée dans le fichier .env"
        llm = ChatGroq(
            model="llama-3.3-70b-versatile",
            groq_api_key=api_key
        )
        
        prompt = f"Fais un résumé complet et professionnel de ce document : {filename}\n\nCONTENU:\n{context}"
        
        response = llm.invoke(prompt)
        return response.content
    except Exception as e:
        print(f"Summary error: {e}")
        return f"Erreur lors de la génération du résumé (Qdrant): {e}"
