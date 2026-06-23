# Intelligent Ticketing System

Full-stack ticketing system with AI classification, RAG knowledge base, and role‑based dashboards.

## Tech Stack
- **Backend:** Django REST, Simple JWT, LangChain + Groq, ChromaDB, Sentence Transformers
- **Frontend:** React, Vite, Tailwind CSS

## Setup
1. Clone repo.
2. Backend:
   - `cd backend && uv venv && source .venv/bin/activate`
   - `uv pip install -r requirements.txt`
   - Create `.env` with `SECRET_KEY`, `GROQ_API_KEY`
   - `python manage.py migrate`
   - `python manage.py seed_knowledge`
   - `python manage.py createsuperuser`
3. Frontend:
   - `cd frontend && npm install`
   - Create `.env` with `VITE_API_BASE_URL=http://localhost:8000/api`
   - `npm run dev`

## Deployment
- Backend: gunicorn with whitenoise serving React build
- Environment: set `DEBUG=False`, `SECRET_KEY`, `GROQ_API_KEY`, `ALLOWED_HOSTS`

## API Documentation
- JWT: `/api/token/`, `/api/token/refresh/`
- Tickets: `/api/tickets/`
- Agent: `/api/agent/...`
- Admin: `/api/admin/...`
- Knowledge: `/api/faq/search/`, `/api/kb/rag/`