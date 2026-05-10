# AI Knowledge Management Platform

An advanced intelligent knowledge management system that allows users to upload documents (PDFs) and converse with an AI assistant to extract insights, summarize content, and retrieve specific information using Retrieval-Augmented Generation (RAG).

## 🚀 Key Features

*   **Document Processing**: Upload and parse PDF documents accurately.
*   **Vector Search & Storage**: Fast and scalable similarity search using **Qdrant** for vector storage.
*   **AI Chat Assistant**: Conversational interface powered by **LangChain** and high-performance LLMs via **Groq** integration.
*   **Modern Web Interface**: Responsive and dynamic frontend built with **React** and **Vite**.
*   **Robust Backend API**: High-performance REST API built with **FastAPI**.

## 🛠️ Technology Stack

**Backend (Python):**
*   [FastAPI](https://fastapi.tiangolo.com/) - High-performance web framework for the API.
*   [LangChain](https://python.langchain.com/) - Framework for developing applications powered by LLMs.
*   [Qdrant](https://qdrant.tech/) - High-performance vector database.
*   [SQLAlchemy](https://www.sqlalchemy.org/) - SQL toolkit and Object-Relational Mapping (ORM).
*   [Sentence-Transformers](https://sbert.net/) - State-of-the-art text embeddings.
*   [Groq](https://groq.com/) - Blazing-fast inference for LLMs.

**Frontend (JavaScript):**
*   [React 19](https://react.dev/) - UI Library.
*   [Vite](https://vitejs.dev/) - Next-generation frontend tooling.
*   [Tailwind CSS](https://tailwindcss.com/) / Custom Vanilla CSS - Styling framework.
*   [React Router](https://reactrouter.com/) - Client-side routing.
*   [Axios](https://axios-http.com/) - Promise-based HTTP client.

---

## ⚙️ Local Setup & Installation

### Prerequisites
*   **Python 3.10+**
*   **Node.js 18+**

### 1. Clone the Repository
Extract the zip file or clone the project:
```bash
cd PFE
```

### 2. Backend Setup
1. Open a terminal and navigate to the root directory.
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows
   .venv\Scripts\activate
   # Linux/Mac
   source .venv/bin/activate
   ```
3. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up the environment variables:
   * Rename `.env.example` to `.env`.
   * Add your real API keys for Google and Groq:
     ```env
     GOOGLE_API_KEY=your_google_api_key_here
     GROQ_API_KEY=your_groq_api_key_here
     SECRET_KEY=your_secret_key_here
     ALGORITHM=HS256
     ACCESS_TOKEN_EXPIRE_MINUTES=10080
     DATABASE_URL=sqlite:///./app.db
     ```
5. Run the FastAPI server:
   ```bash
   uvicorn app.main:app --reload
   ```
   The backend API will be available at `http://localhost:8000`. You can access the automatic interactive API documentation at `http://localhost:8000/docs`.

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the Node.js dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend application will be available at `http://localhost:5173`.

---

## 📂 Project Structure

```text
PFE/
├── app/                  # Backend FastAPI application
│   ├── api/              # API routers and endpoints
│   ├── core/             # Core configurations (security, config)
│   ├── db/               # Database setup and Vector store integrations
│   ├── services/         # Business logic (RAG, ingestion, etc.)
│   └── main.py           # FastAPI entry point
├── frontend/             # Frontend React application
│   ├── src/              # React components, services, and assets
│   ├── package.json      # Node.js dependencies
│   └── vite.config.js    # Vite configuration
├── scripts/              # Useful scripts (e.g., read_pdf.py)
├── .env.example          # Environment variables template
├── requirements.txt      # Python backend dependencies
└── README.md             # Project documentation
```

## 🔒 Security Note
Do not commit your `.env` file or expose your API keys. Make sure your `.venv` and `node_modules` folders remain excluded from version control.
