-- Consolidated base schema for bootstrapping a fresh Supabase project.
-- Idempotent: safe to run on an empty database or an existing Liquid-Hire schema.

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  date_of_birth text,
  phone_number text,
  target_role text,
  avatar_url text,
  degree text,
  stream text,
  year_of_graduation text,
  college text,
  linkedin_profile text,
  resume_text text,
  context_json jsonb,
  experience_json jsonb,
  plan_tier text default 'starter',
  updated_at timestamptz default now()
);

alter table public.profiles add column if not exists plan_tier text default 'starter';
alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

grant select, insert on public.profiles to authenticated;
revoke update, delete, truncate on public.profiles from authenticated;
grant update (
  full_name, date_of_birth, phone_number, target_role, avatar_url,
  degree, stream, year_of_graduation, college, linkedin_profile,
  resume_text, context_json, experience_json, updated_at
) on public.profiles to authenticated;

create or replace function public.protect_profile_plan_tier()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    if tg_op = 'INSERT' then
      new.plan_tier := 'starter';
    elsif new.plan_tier is distinct from old.plan_tier then
      raise exception 'plan_tier cannot be modified by client';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_plan_tier on public.profiles;
create trigger trg_protect_profile_plan_tier
  before insert or update on public.profiles
  for each row execute function public.protect_profile_plan_tier();

-- 2. Interviews
create table if not exists public.interviews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  job_role text,
  transcript jsonb default '[]'::jsonb,
  score integer,
  summary text,
  json_report jsonb default '[]'::jsonb,
  metrics_json jsonb default '{}'::jsonb,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

alter table public.interviews add column if not exists metrics_json jsonb default '{}'::jsonb;
alter table public.interviews enable row level security;

drop policy if exists "Users can view own interviews" on public.interviews;
create policy "Users can view own interviews"
  on public.interviews for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own interviews" on public.interviews;
create policy "Users can insert own interviews"
  on public.interviews for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own interviews" on public.interviews;
create policy "Users can update own interviews"
  on public.interviews for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.interviews to authenticated;

-- 3. Jobs (internal job board)
create table if not exists public.jobs (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  company text not null,
  location text default 'Remote',
  type text default 'Full-time',
  description text,
  url text,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

alter table public.jobs enable row level security;

drop policy if exists "Authenticated users can view jobs" on public.jobs;
create policy "Authenticated users can view jobs"
  on public.jobs for select
  to authenticated
  using (true);

grant select on public.jobs to authenticated;

-- 4. Roasts
create table if not exists public.roasts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  resume_text text not null,
  roast_json jsonb not null,
  burn_score integer not null,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

alter table public.roasts enable row level security;

drop policy if exists "Users can insert their own roasts" on public.roasts;
create policy "Users can insert their own roasts"
  on public.roasts for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can view their own roasts" on public.roasts;
create policy "Users can view their own roasts"
  on public.roasts for select
  using (auth.uid() = user_id);

grant select, insert on public.roasts to authenticated;

-- 5. Applications (saved tailored resumes + Kanban CRM)
create table if not exists public.applications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  job_id text,
  job_title text,
  company text,
  location text,
  job_url text,
  ats_score integer,
  notes text,
  status text default 'saved',
  tailored_resume_text text,
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default now()
);

alter table public.applications add column if not exists job_title text;
alter table public.applications add column if not exists company text;
alter table public.applications add column if not exists location text;
alter table public.applications add column if not exists job_url text;
alter table public.applications add column if not exists ats_score integer;
alter table public.applications add column if not exists notes text;
alter table public.applications add column if not exists updated_at timestamptz default now();

alter table public.applications enable row level security;

drop policy if exists "Users can insert their own applications" on public.applications;
create policy "Users can insert their own applications"
  on public.applications for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can view their own applications" on public.applications;
create policy "Users can view their own applications"
  on public.applications for select
  using (auth.uid() = user_id);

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

-- 6. Interview Question & Rubric Bank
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
