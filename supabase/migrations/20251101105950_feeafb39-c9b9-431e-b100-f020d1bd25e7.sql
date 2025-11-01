-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Countries table
CREATE TABLE public.countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  iso2 TEXT NOT NULL UNIQUE,
  flag TEXT NOT NULL,
  region TEXT,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;

-- Visa programs table
CREATE TABLE public.visa_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID REFERENCES public.countries(id) ON DELETE CASCADE NOT NULL,
  visa_name TEXT NOT NULL,
  visa_type TEXT NOT NULL,
  duration TEXT NOT NULL,
  renewal BOOLEAN DEFAULT false,
  family_allowed BOOLEAN DEFAULT false,
  processing_time TEXT,
  application_fee TEXT,
  overview TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.visa_programs ENABLE ROW LEVEL SECURITY;

-- Eligibility requirements table
CREATE TABLE public.eligibility (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES public.visa_programs(id) ON DELETE CASCADE NOT NULL,
  income_amount TEXT NOT NULL,
  income_currency TEXT DEFAULT 'USD',
  remote_work_proof BOOLEAN DEFAULT true,
  insurance BOOLEAN DEFAULT true,
  police_clearance BOOLEAN DEFAULT false,
  additional_requirements TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.eligibility ENABLE ROW LEVEL SECURITY;

-- Documents table
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES public.visa_programs(id) ON DELETE CASCADE NOT NULL,
  document_name TEXT NOT NULL,
  description TEXT,
  sample_file_link TEXT,
  is_required BOOLEAN DEFAULT true,
  display_order INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Application steps table
CREATE TABLE public.application_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES public.visa_programs(id) ON DELETE CASCADE NOT NULL,
  step_no INT NOT NULL,
  step_title TEXT NOT NULL,
  step_description TEXT,
  external_link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.application_steps ENABLE ROW LEVEL SECURITY;

-- Cost of living table
CREATE TABLE public.cost_of_living (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID REFERENCES public.countries(id) ON DELETE CASCADE NOT NULL,
  city TEXT NOT NULL,
  rent_1br INT,
  groceries INT,
  internet INT,
  transport INT,
  lifestyle_score INT CHECK (lifestyle_score BETWEEN 1 AND 10),
  safety_score INT CHECK (safety_score BETWEEN 1 AND 10),
  weather_score INT CHECK (weather_score BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.cost_of_living ENABLE ROW LEVEL SECURITY;

-- Tax rules table
CREATE TABLE public.tax_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID REFERENCES public.countries(id) ON DELETE CASCADE NOT NULL,
  tax_notes TEXT,
  foreign_income_tax BOOLEAN DEFAULT false,
  residency_rules TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.tax_rules ENABLE ROW LEVEL SECURITY;

-- FAQs table
CREATE TABLE public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES public.visa_programs(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

-- Updates log table
CREATE TABLE public.updates_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  change_text TEXT NOT NULL,
  updated_by UUID REFERENCES auth.users(id),
  related_table TEXT,
  related_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.updates_log ENABLE ROW LEVEL SECURITY;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add triggers for updated_at
CREATE TRIGGER update_countries_updated_at
BEFORE UPDATE ON public.countries
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_visa_programs_updated_at
BEFORE UPDATE ON public.visa_programs
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies: Public read access
CREATE POLICY "Public read access" ON public.countries FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.visa_programs FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.eligibility FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.documents FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.application_steps FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.cost_of_living FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.tax_rules FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.faqs FOR SELECT USING (true);

-- RLS Policies: Admin write access
CREATE POLICY "Admins can insert" ON public.countries FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update" ON public.countries FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete" ON public.countries FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert" ON public.visa_programs FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update" ON public.visa_programs FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete" ON public.visa_programs FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert" ON public.eligibility FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update" ON public.eligibility FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete" ON public.eligibility FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert" ON public.documents FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update" ON public.documents FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete" ON public.documents FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert" ON public.application_steps FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update" ON public.application_steps FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete" ON public.application_steps FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert" ON public.cost_of_living FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update" ON public.cost_of_living FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete" ON public.cost_of_living FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert" ON public.tax_rules FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update" ON public.tax_rules FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete" ON public.tax_rules FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert" ON public.faqs FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update" ON public.faqs FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete" ON public.faqs FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- RLS for user_roles: Only admins can manage roles
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert roles" ON public.user_roles FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete roles" ON public.user_roles FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- RLS for updates_log: Public read, admin write
CREATE POLICY "Public read access" ON public.updates_log FOR SELECT USING (true);
CREATE POLICY "Admins can insert" ON public.updates_log FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));