# Liquid-Hire (Authin)

Candidate-focused AI career-prep platform built with **Next.js (App Router)**, **Supabase**, and a **FastAPI** backend powered by Google Gemini (`google-genai`) and Vercel AI SDK v6.

## Features
- **AI Mock Interviews** (`/interview/[id]`): 15-minute voice/video mock interview with Web Speech STT (plus typed fallback), silence auto-submit, TTS playback, MediaPipe proctoring alerts, and structured post-interview grading reports (`/report/[id]`).
- **Resume Roast** (`/roast`): Public PDF upload (max 5 MB) returning a streamed Burn Score, blunt summary, and weak points with copy/share support.
- **Job Search** (`/jobs`): Combines internal Supabase `jobs` with live external board results via `python-jobspy`, with optional **Internships Only** filtering.
- **Resume Tailor ("Chameleon")** (`/jobs/[id]/tailor`): Streams a tailored summary, experience bullets, highlighted skills, and intro email snippet, with PDF export once complete.
- **Dashboard & Settings** (`/dashboard`, `/settings`, `/onboarding`): Track interview trends, profile completion, full interview history, and academic/contact details.

## Architecture
- **Frontend & API Routes (`src/`)**: Next.js 16, React 19, Tailwind CSS v4, `@supabase/ssr`, Vercel AI SDK v6 (`streamText` + `Output.object`).
- **Backend (`backend/main.py`)**: FastAPI, `google-genai`, PyMuPDF, `python-jobspy`, Supabase JWT verification (`Authorization: Bearer <token>`), and per-user rate limiting.
- **Database (`migrations/`)**: Run `migrations/000_base_schema.sql` in your Supabase SQL Editor to bootstrap a fresh project (`profiles`, `interviews`, `jobs`, `roasts`, `applications` + RLS policies).

## Environment Variables

Create a `.env.local` file in the project root:

```env
# Supabase (use the Project API URL, not the dashboard URL)
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Site URL for auth callbacks
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# AI Provider
GOOGLE_API_KEY=your-google-api-key
GEMINI_MODEL=gemini-2.5-flash-lite

# FastAPI Backend
NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

## Local Development

### 1. Start the Next.js Frontend
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

### 2. Start the FastAPI Backend
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

### 3. Bootstrap Supabase
Run `migrations/000_base_schema.sql` in the Supabase SQL Editor.

## Verification Commands
```bash
npx tsc --noEmit
npm run lint
npm run build
python3 -m py_compile backend/main.py
```
