# Helix RiskOps

Deployment-safe project name: `helix-riskops-demo`

Helix RiskOps is a demo-ready RiskOps Intelligence Platform for insurance carriers and MGAs. It combines AI-assisted underwriting, workflow automation, portfolio analytics, document processing, configurable rules, and full auditability in a modern Next.js SaaS application.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- ShadCN-style component primitives
- TanStack Query
- Supabase-ready backend integration layer
- REST API routes
- FastAPI microservice for AI scoring simulation

## What the app includes

- Landing page with role-based demo access
- Underwriter dashboard
- Application intake workflow
- Application review and decision engine
- Risk analysis workspace
- Portfolio dashboard
- Rule builder
- Reports and analytics
- Admin settings, model registry, and integrations
- Authenticated REST endpoints for the main platform resources
- Supabase schema for production persistence
- FastAPI service for scoring, fraud, claim prediction, and document analysis

## API surface

All API routes are mounted under `/api`:

- `/api/auth`
- `/api/applications`
- `/api/policies`
- `/api/risk-scoring`
- `/api/underwriters`
- `/api/workflows`
- `/api/documents`
- `/api/rules`
- `/api/analytics`
- `/api/reports`
- `/api/integrations`
- `/api/notifications`
- `/api/audit`
- `/api/admin`
- `/api/models`
- `/api/decisions`

The current implementation uses an authenticated in-memory demo store for instant usability. The `supabase/schema.sql` file provides the persistence model to move the same platform into Supabase/Postgres.

## Local setup

1. Install dependencies.

```bash
npm install
```

2. Create environment variables.

```bash
cp .env.example .env.local
```

3. Start the Next.js app.

```bash
npm run dev
```

4. Optional: run the FastAPI scoring service.

```bash
cd services/risk-scoring
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

5. Open the app and launch a demo session from the landing page.

## Supabase setup

1. Create a Supabase project.
2. Apply `supabase/schema.sql` in the SQL editor.
3. Add the project URL and keys to `.env.local`.
4. Replace the demo store with Supabase queries in the route handlers or service layer when moving beyond the hackathon build.

## Deployment

### Vercel

1. Import the project into Vercel.
2. Use the project name `helix-riskops-demo` when prompted, or run `vercel --name helix-riskops-demo`.
3. Set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RISK_SERVICE_URL`
   - `OPENAI_API_KEY` if you want to swap the simulated analyzer for a live LLM workflow
4. Deploy.

### FastAPI service

Deploy `services/risk-scoring` to Fly.io, Railway, Render, or another small Python runtime and point `RISK_SERVICE_URL` at it.

## Demo flow

1. Submit an application from `/applications/new`.
2. The platform scores risk automatically and assigns a queue priority.
3. Review the application detail page for explainable AI output and fraud indicators.
4. Upload a document excerpt to trigger AI extraction.
5. Approve, reject, or request more information and inspect the audit trail.
6. Watch portfolio and reporting pages reflect the portfolio view.
