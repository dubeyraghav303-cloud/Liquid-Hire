-- Track B Product Tables & Columns (idempotent incremental migration)

-- 1. Plan tier on profiles
alter table public.profiles add column if not exists plan_tier text default 'starter';

-- 2. Speech & proctoring telemetry on interviews
alter table public.interviews add column if not exists metrics_json jsonb default '{}'::jsonb;

-- 3. Expand applications table into full Kanban CRM
alter table public.applications add column if not exists job_title text;
alter table public.applications add column if not exists company text;
alter table public.applications add column if not exists location text;
alter table public.applications add column if not exists job_url text;
alter table public.applications add column if not exists ats_score integer;
alter table public.applications add column if not exists notes text;
alter table public.applications add column if not exists updated_at timestamptz default now();

alter table public.applications enable row level security;

drop policy if exists "Users can update their own applications" on public.applications;
create policy "Users can update their own applications"
  on public.applications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own applications" on public.applications;
create policy "Users can delete their own applications"
  on public.applications for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.applications to authenticated;

-- 4. Curated interview question & rubric bank
create table if not exists public.interview_questions (
  id uuid primary key default gen_random_uuid(),
  role_category text not null,
  stage text not null,
  difficulty text default 'medium',
  prompt text not null,
  rubric_keywords text[] default '{}',
  ideal_outline text,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

alter table public.interview_questions enable row level security;

drop policy if exists "Authenticated users can view interview questions" on public.interview_questions;
create policy "Authenticated users can view interview questions"
  on public.interview_questions for select
  to authenticated
  using (true);

grant select on public.interview_questions to authenticated;

-- Seed 12 curated questions idempotently
insert into public.interview_questions (role_category, stage, difficulty, prompt, rubric_keywords, ideal_outline)
select q.role_category, q.stage, q.difficulty, q.prompt, q.rubric_keywords, q.ideal_outline
from (values
  ('frontend', 'technical', 'medium', 'How do you diagnose and eliminate unnecessary re-renders in a large React application?', array['memo', 'useMemo', 'useCallback', 'profiler', 'state', 'context', 'virtualization'], 'Mention React DevTools Profiler, isolating state, memoization trade-offs, splitting context, and list virtualization.'),
  ('frontend', 'resume_drill', 'medium', 'Walk through the trickiest UI performance or accessibility bug you shipped recently and how you measured the fix.', array['lcp', 'cls', 'inp', 'wcag', 'aria', 'keyboard', 'metrics'], 'Cover root cause, measurement tool (Lighthouse/DevTools), implementation, and quantified before/after improvement.'),
  ('backend', 'technical', 'medium', 'Design a rate limiter for a multi-instance API service. What trade-offs exist between fixed window, sliding window, and token bucket?', array['redis', 'token bucket', 'sliding window', 'atomic', 'lua', 'burst', '429'], 'Compare algorithms, discuss shared state (Redis/atomic ops), burst handling, and Retry-After headers.'),
  ('backend', 'resume_drill', 'hard', 'Describe a production outage or latency spike you debugged. How did you isolate the bottleneck and prevent recurrence?', array['metrics', 'tracing', 'logs', 'query', 'index', 'timeout', 'postmortem'], 'Detail observability steps, root cause, mitigation, permanent fix, and monitoring/alerting added.'),
  ('fullstack', 'technical', 'medium', 'How do you keep client validation, API contracts, and database schemas in sync across a full-stack web app?', array['zod', 'schema', 'types', 'openapi', 'migration', 'rls', 'validation'], 'Explain shared validation schemas, generated types, transactional migrations, and server-side defense in depth.'),
  ('fullstack', 'resume_drill', 'medium', 'Pick one end-to-end feature you built from database to UI and explain the key trade-offs you made.', array['schema', 'api', 'caching', 'trade-off', 'latency', 'auth', 'impact'], 'Walk through data model, API boundaries, UX state handling, trade-offs, and measurable outcome.'),
  ('data', 'technical', 'medium', 'How would you detect and fix data drift or silent quality regressions in a daily ETL pipeline?', array['schema', 'null', 'distribution', 'freshness', 'alert', 'idempotent', 'backfill'], 'Cover schema contracts, volume/freshness/null checks, distribution drift alerts, and idempotent reprocessing.'),
  ('data', 'resume_drill', 'medium', 'Describe an analysis or model you built that changed a business decision. How did you validate it?', array['baseline', 'metric', 'validation', 'ab test', 'stakeholder', 'impact', 'lift'], 'Explain framing, baseline comparison, validation split/experiment, and business KPI impact.'),
  ('product', 'technical', 'medium', 'A core activation metric dropped 15% week-over-week after a release. How do you investigate and prioritize next steps?', array['funnel', 'segment', 'cohort', 'rollback', 'hypothesis', 'experiment', 'impact'], 'Structure by data sanity check, segmentation, release diff, qualitative signals, and prioritized mitigation.'),
  ('product', 'behavioral', 'medium', 'Tell me about a time you pushed back on a high-priority stakeholder request using data.', array['situation', 'task', 'action', 'result', 'trade-off', 'alignment', 'metric'], 'Use STAR format to show empathy, evidence-based prioritization, clear trade-offs, and measurable outcome.'),
  ('general', 'intro', 'easy', 'Give a concise 60-second introduction highlighting your background, strongest projects, and why you are targeting this role.', array['experience', 'project', 'impact', 'role', 'goal', 'skills'], 'Keep it crisp: present role/focus, 1-2 quantified achievements, and clear alignment with the target role.'),
  ('general', 'behavioral', 'medium', 'Tell me about a time you disagreed with a teammate on a technical or project decision. How did you resolve it?', array['situation', 'task', 'action', 'result', 'compromise', 'evidence', 'outcome'], 'Frame objectively with STAR, show active listening, data/prototype-driven resolution, and what you learned.')
) as q(role_category, stage, difficulty, prompt, rubric_keywords, ideal_outline)
where not exists (
  select 1 from public.interview_questions iq
  where iq.role_category = q.role_category and iq.stage = q.stage and iq.prompt = q.prompt
);
