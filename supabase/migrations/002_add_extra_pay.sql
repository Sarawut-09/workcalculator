-- Add optional flat extra pay (e.g., closing shift allowance) to work_records
ALTER TABLE public.work_records
  ADD COLUMN IF NOT EXISTS extra_pay NUMERIC(10, 2) NOT NULL DEFAULT 0
  CHECK (extra_pay >= 0);

COMMENT ON COLUMN public.work_records.extra_pay IS
  'Optional flat bonus/extra allowance in THB (e.g., closing shift allowance) added directly to earnings without counting as work hours.';
