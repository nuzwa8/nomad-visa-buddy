-- Add missing fields to countries table
ALTER TABLE public.countries 
ADD COLUMN IF NOT EXISTS program_status text DEFAULT 'active' CHECK (program_status IN ('active', 'paused', 'closed', 'not_available')),
ADD COLUMN IF NOT EXISTS primary_city text;

-- Add missing fields to visa_programs table
ALTER TABLE public.visa_programs
ADD COLUMN IF NOT EXISTS program_type text CHECK (program_type IN ('digital_nomad', 'freelancer', 'remote_work_equivalent')),
ADD COLUMN IF NOT EXISTS duration_months_min integer,
ADD COLUMN IF NOT EXISTS duration_months_max integer,
ADD COLUMN IF NOT EXISTS dependant_rules text,
ADD COLUMN IF NOT EXISTS official_portal_url text,
ADD COLUMN IF NOT EXISTS application_fee_currency text,
ADD COLUMN IF NOT EXISTS application_fee_amount_min numeric,
ADD COLUMN IF NOT EXISTS application_fee_amount_max numeric,
ADD COLUMN IF NOT EXISTS processing_days_min integer,
ADD COLUMN IF NOT EXISTS processing_days_max integer,
ADD COLUMN IF NOT EXISTS notes text;

-- Add missing fields to eligibility table
ALTER TABLE public.eligibility
ADD COLUMN IF NOT EXISTS income_currency text DEFAULT 'USD',
ADD COLUMN IF NOT EXISTS employment_types_allowed text[],
ADD COLUMN IF NOT EXISTS insurance_required boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS medical_required boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS education_required boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS age_min integer,
ADD COLUMN IF NOT EXISTS age_max integer,
ADD COLUMN IF NOT EXISTS locale_notes_for_pk_in_bd text;

-- Rename column in eligibility
ALTER TABLE public.eligibility 
RENAME COLUMN income_amount TO income_min_amount;

ALTER TABLE public.eligibility
RENAME COLUMN income_currency TO income_min_currency;

-- Add missing fields to cost_of_living table
ALTER TABLE public.cost_of_living
ADD COLUMN IF NOT EXISTS healthcare_usd integer,
ADD COLUMN IF NOT EXISTS rent_1br_usd integer,
ADD COLUMN IF NOT EXISTS groceries_usd integer,
ADD COLUMN IF NOT EXISTS transport_usd integer,
ADD COLUMN IF NOT EXISTS internet_usd integer,
ADD COLUMN IF NOT EXISTS lifestyle_index_0_100 integer CHECK (lifestyle_index_0_100 >= 0 AND lifestyle_index_0_100 <= 100),
ADD COLUMN IF NOT EXISTS source_url text,
ADD COLUMN IF NOT EXISTS last_verified_at timestamp with time zone DEFAULT now();

-- Rename existing columns to match new schema
ALTER TABLE public.cost_of_living
DROP COLUMN IF EXISTS rent_1br,
DROP COLUMN IF EXISTS groceries,
DROP COLUMN IF EXISTS transport,
DROP COLUMN IF EXISTS internet;

-- Add missing fields to tax_rules
ALTER TABLE public.tax_rules
ADD COLUMN IF NOT EXISTS double_tax_treaties_notes text,
ADD COLUMN IF NOT EXISTS local_tax_notes text,
ADD COLUMN IF NOT EXISTS official_tax_link text;

-- Create verification table
CREATE TABLE IF NOT EXISTS public.verification (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name text NOT NULL,
  row_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'needs_review')),
  verifier_notes text,
  last_verified_at timestamp with time zone DEFAULT now(),
  source_url_primary text,
  source_url_secondary text,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on verification
ALTER TABLE public.verification ENABLE ROW LEVEL SECURITY;

-- RLS policies for verification
CREATE POLICY "Public read access" ON public.verification FOR SELECT USING (true);
CREATE POLICY "Admins can insert" ON public.verification FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update" ON public.verification FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete" ON public.verification FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));