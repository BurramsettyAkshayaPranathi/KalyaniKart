# Kalyani Kart – Provision Store & Wholesale Distribution Agency

Kalyani Kart is a full-stack e-commerce platform that provides separate **Retail Provision Store** and **Wholesale Agency** shopping experiences, a unified **Admin Dashboard**, downloadable **PDF Tax Invoices**, and AI-powered features.

# Kalyani Kart

An AI-powered provision wholesale and inventory management platform.

## Live Demo

**URL:** https://kalyani-kart.vercel.app

## Tech Stack

| Layer | Technology | Directory | Port |
|---|---|---|---|
| Frontend | Next.js 16, React 19, Tailwind CSS v4 | `frontend/` | 3000 |
| Backend | Java 17, Spring Boot 3.4, Spring Security, JWT, JPA | `backend/` | 8080 |
| Database | Supabase PostgreSQL | `database/` | Managed |
| AI Service | Python 3.12, FastAPI, LangChain, Gemini API | `ai-agents/` | 8001 |

## Key Features

- Separate retail and wholesale shopping channels.
- Product catalogue and inventory management.
- Retail and bulk pricing.
- Wholesale retailer registration and approval.
- Shopping cart and order management.
- Unified admin dashboard.
- Customer and retailer management.
- PDF tax invoice generation.
- Secure authentication using Spring Security and JWT.
- AI Shopping Assistant.
- AI Customer Support Agent.
- AI Inventory Recommendations.
- AI Product Recommendations.

## Project Structure

```text
KalyaniKart/
├── frontend/
├── backend/
├── database/
├── ai-agents/
├── .env.example
├── .gitignore
└── README.md
```

## Setup Instructions

### 1. Supabase Database Setup

1. Create a Supabase project and open its **SQL Editor**.
2. Run [`database/schema.sql`](database/schema.sql), then run [`database/seed.sql`](database/seed.sql).
3. In Supabase, select **Connect → ORMs → JDBC** and copy the PostgreSQL connection details.
4. Configure `SUPABASE_DB_URL`, `SUPABASE_DB_USERNAME`, and `SUPABASE_DB_PASSWORD` in the ignored root `.env` file. The JDBC URL must include `sslmode=require`.
5. The backend uses JPA to maintain the existing schema after the initial import.


### 2. Backend Setup

Configure the following environment variables in the root `.env` file:

- `SUPABASE_DB_URL`
- `SUPABASE_DB_USERNAME`
- `SUPABASE_DB_PASSWORD`
- `APP_JWT_SECRET`
- `APP_ADMIN_BOOTSTRAP_TOKEN`
- `AI_SERVICE_KEY`

Run the backend:

```bash
cd backend
mvn spring-boot:run
```

Backend URL: `http://localhost:8080`

### 3. AI Service Setup

Configure `GEMINI_API_KEY` and `AI_SERVICE_KEY` in `ai-agents/.env`.

Install dependencies and start the service:

```bash
cd ai-agents
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

AI Service URL: `http://localhost:8001`

### 4. Frontend Setup

Install dependencies and start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:3000`

## Environment Variables

Use `.env.example` as a reference for the required environment variables.

Keep actual `.env` files, passwords, API keys and secret credentials private. Never upload them to GitHub.

## Future Deployment

The frontend and backend can be deployed separately using hosting platforms such as Render. The PostgreSQL database must be hosted and configured separately, and the AI service must also be deployed and connected to the backend.

---


**Kalyani Kart – Your Everyday Essentials, All in One Place.**
