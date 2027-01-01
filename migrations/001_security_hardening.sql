-- Authin / Liquid-Hire Security Hardening Migration (001)
-- Run in Supabase SQL Editor to lock down billing privilege escalation,
-- drop conflicting legacy policies, and enforce HTTP(S) job URLs.

-- 1. Drop conflicting legacy policy names from fix_profiles_rls_v2.sql / fix_interviews_rls.sql
DROP POLICY IF EXISTS "Enable select for users based on user_id" ON public.profiles;
DROP POLICY IF EXISTS "Enable insert for users based on user_id" ON public.profiles;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON public.profiles;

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

REVOKE UPDATE, DELETE, TRUNCATE ON public.profiles FROM authenticated;
GRANT UPDATE (
  full_name,
  date_of_birth,
  phone_number,
  target_role,
  avatar_url,
  degree,
  stream,
  year_of_graduation,
  college,
  linkedin_profile,
  resume_text,
  updated_at
) ON public.profiles TO authenticated;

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
