-- =============================================================================
-- work calculator - Initial Database Schema (Supabase / PostgreSQL 17)
-- Tables: public.user_settings, public.work_records
-- Best Practices: Built-in gen_random_uuid(), composite index, immutable
-- search_path triggers, private SECURITY DEFINER trigger function, least-privilege
-- grants, and initPlan-optimized RLS policies scoped TO authenticated.
-- =============================================================================

-- 1. Private schema for internal trigger functions (not exposed via Data API)
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;

-- 2. User settings table
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  default_rate NUMERIC(10, 2) NOT NULL DEFAULT 100 CHECK (default_rate >= 0),
  auto_break_deduction BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Work records table
CREATE TABLE IF NOT EXISTS public.work_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  work_date DATE NOT NULL,
  time_in TIME NOT NULL,
  time_out TIME NOT NULL,
  hourly_rate NUMERIC(10, 2) NOT NULL CHECK (hourly_rate >= 0),
  is_custom_rate BOOLEAN NOT NULL DEFAULT false,
  decimal_hours NUMERIC(10, 4) NOT NULL CHECK (decimal_hours >= 0),
  ot_hours NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (ot_hours >= 0),
  total_hours_for_pay NUMERIC(10, 4) NOT NULL CHECK (total_hours_for_pay >= 0),
  earnings NUMERIC(12, 2) NOT NULL CHECK (earnings >= 0),
  break_deducted BOOLEAN NOT NULL DEFAULT false,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Composite index for fast owner + date range queries & RLS filtering
CREATE INDEX IF NOT EXISTS idx_work_records_user_date
  ON public.work_records (user_id, work_date DESC);

-- 5. Automatic updated_at trigger function (immutable search_path)
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.set_updated_at() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.set_updated_at() TO authenticated;

DROP TRIGGER IF EXISTS trg_user_settings_updated_at ON public.user_settings;
CREATE TRIGGER trg_user_settings_updated_at
  BEFORE UPDATE ON public.user_settings
  FOR EACH ROW
  EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_work_records_updated_at ON public.work_records;
CREATE TRIGGER trg_work_records_updated_at
  BEFORE UPDATE ON public.work_records
  FOR EACH ROW
  EXECUTE FUNCTION private.set_updated_at();

-- 6. Automatically initialize default user_settings on new user signup
CREATE OR REPLACE FUNCTION private.handle_new_user_settings()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.user_settings (user_id, default_rate, auto_break_deduction)
  VALUES (NEW.id, 100, true)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.handle_new_user_settings() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created_settings ON auth.users;
CREATE TRIGGER on_auth_user_created_settings
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION private.handle_new_user_settings();

-- 7. Least-privilege table grants (authenticated users only; defense-in-depth with RLS)
REVOKE ALL ON TABLE public.user_settings FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.work_records FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.work_records TO authenticated;

-- 8. Enable Row Level Security (RLS)
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_records ENABLE ROW LEVEL SECURITY;

-- 9. RLS Policies for public.user_settings (Owner-only, initPlan-optimized)
DROP POLICY IF EXISTS "Users can view own settings" ON public.user_settings;
CREATE POLICY "Users can view own settings"
  ON public.user_settings
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own settings" ON public.user_settings;
CREATE POLICY "Users can insert own settings"
  ON public.user_settings
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own settings" ON public.user_settings;
CREATE POLICY "Users can update own settings"
  ON public.user_settings
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own settings" ON public.user_settings;
CREATE POLICY "Users can delete own settings"
  ON public.user_settings
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- 10. RLS Policies for public.work_records (Owner-only, initPlan-optimized)
DROP POLICY IF EXISTS "Users can view own work records" ON public.work_records;
CREATE POLICY "Users can view own work records"
  ON public.work_records
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own work records" ON public.work_records;
CREATE POLICY "Users can insert own work records"
  ON public.work_records
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own work records" ON public.work_records;
CREATE POLICY "Users can update own work records"
  ON public.work_records
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own work records" ON public.work_records;
CREATE POLICY "Users can delete own work records"
  ON public.work_records
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);
