from langchain_groq import ChatGroq
from app.core.config import settings
from app.db.vector_store import vector_store
import os

COLLECTION_NAME = "knowledge_base_384"

def query_rag_engine(question: str) -> str:
    try:
        qdrant_client = vector_store.get_client()
        model = vector_store.get_model()

        # 1. Vectorize question
        query_vector = model.encode(question).tolist()
        
        # 2. Search Qdrant
        resp = qdrant_client.query_points(
            collection_name=COLLECTION_NAME,
            query=query_vector,
            limit=5
        )
        search_result = resp.points
        
        # 3. Context
        context = "\n---\n".join([hit.payload["text"] for hit in search_result]) if search_result else "Aucun document pertinent trouvé."
        
        # 4. LLM Answer via Groq
        api_key = settings.GROQ_API_KEY
        if not api_key:
            return "Erreur: La clé API Groq n'est pas configurée dans le fichier .env"
        llm = ChatGroq(
            model="llama-3.3-70b-versatile",
            groq_api_key=api_key,
            temperature=0
        )
        
        prompt = f"""Tu es un assistant expert. Réponds à la question en utilisant le contexte fourni. 
Si le contexte est vide ou insuffisant, réponds en fonction de tes connaissances générales mais précise que ce n'est pas dans les documents.

CONTEXTE:
{context}

QUESTION: {question}"""
        
        response = llm.invoke(prompt)
        return response.content
    except Exception as e:
        print(f"RAG error: {e}")
        return f"Erreur lors de la communication avec l'IA (Qdrant RAG): {e}"
