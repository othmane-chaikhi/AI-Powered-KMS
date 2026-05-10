from qdrant_client import QdrantClient
from sentence_transformers import SentenceTransformer
import os

# Config
QDRANT_PATH = "d:/PFE/data/qdrant"
MODELS_PATH = "d:/PFE/data/models"
os.environ['SENTENCE_TRANSFORMERS_HOME'] = MODELS_PATH
os.makedirs(QDRANT_PATH, exist_ok=True)

# Patch Pydantic validation for Qdrant compatibility (Aggressive)
try:
    import qdrant_client.conversions.common_types as common_types
    from pydantic import ConfigDict
    for attr in dir(common_types):
        obj = getattr(common_types, attr)
        try:
            if hasattr(obj, "model_config"):
                obj.model_config["extra"] = "allow"
        except Exception:
            pass
except Exception:
    pass

# Singleton Pattern for Qdrant and Embeddings
class VectorStore:
    _instance_client = None
    _instance_model = None

    @classmethod
    def get_client(cls):
        if cls._instance_client is None:
            cls._instance_client = QdrantClient(path=QDRANT_PATH)
        return cls._instance_client

    @classmethod
    def get_model(cls):
        if cls._instance_model is None:
            cls._instance_model = SentenceTransformer('all-MiniLM-L6-v2')
        return cls._instance_model

vector_store = VectorStore()
