-- Authin / Liquid-Hire Security Hardening Migration (001)
-- Self-contained and idempotent: safe to run even if add_track_b_product_tables.sql
-- has not been executed yet.
-- Run in Supabase SQL Editor.

-- 0. Ensure required Track B columns exist before grants, triggers, and constraints
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plan_tier text DEFAULT 'starter';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

ALTER TABLE public.interviews ADD COLUMN IF NOT EXISTS metrics_json jsonb DEFAULT '{}'::jsonb;

ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS job_title text;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS company text;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS job_url text;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS ats_score integer;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS notes text;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- 1. Drop conflicting legacy policy names and ensure canonical RLS policies exist
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Enable select for users based on user_id" ON public.profiles;
DROP POLICY IF EXISTS "Enable insert for users based on user_id" ON public.profiles;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON public.profiles;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 2. Prevent authenticated users from modifying plan_tier or deleting/truncating profiles
CREATE OR REPLACE FUNCTION public.protect_profile_plan_tier()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' THEN
    IF tg_op = 'INSERT' THEN
      NEW.plan_tier := 'starter';
    ELSIF NEW.plan_tier IS DISTINCT FROM OLD.plan_tier THEN
      RAISE EXCEPTION 'plan_tier cannot be modified by client';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_plan_tier ON public.profiles;
CREATE TRIGGER trg_protect_profile_plan_tier
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_plan_tier();

REVOKE DELETE, TRUNCATE ON public.profiles FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

-- 3. Enforce WITH CHECK on interviews UPDATE policy so user_id cannot be reassigned
DROP POLICY IF EXISTS "Users can update own interviews" ON public.interviews;
CREATE POLICY "Users can update own interviews"
  ON public.interviews
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. Enforce http(s) protocol constraint on applications.job_url
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'applications_job_url_http'
      AND conrelid = 'public.applications'::regclass
  ) THEN
    ALTER TABLE public.applications
      ADD CONSTRAINT applications_job_url_http
      CHECK (job_url IS NULL OR job_url ~* '^https?://')
      NOT VALID;
  END IF;
END;
$$;
