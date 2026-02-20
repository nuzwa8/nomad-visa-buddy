import { z } from "zod";

const httpsUrlSchema = z.string().url().refine(url => url.startsWith('https://'), {
  message: "URL must use HTTPS"
}).or(z.literal(""));

const slugSchema = z.string().min(1, "Slug is required").max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase with hyphens only");

const iso2Schema = z.string().length(2, "Must be exactly 2 characters").toUpperCase();

const currencySchema = z.string().length(3, "Must be exactly 3 characters (ISO 4217)").toUpperCase();

export const countryFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  iso2: iso2Schema,
  flag: z.string().trim().min(1, "Flag is required").max(10),
  region: z.string().max(50).optional().or(z.literal("")),
  slug: slugSchema,
});

export const visaProgramFormSchema = z.object({
  country_id: z.string().uuid("Please select a country"),
  visa_name: z.string().trim().min(3, "Min 3 characters").max(200),
  visa_type: z.string().trim().min(2, "Min 2 characters").max(100),
  duration: z.string().trim().min(1, "Duration is required").max(100),
  renewal: z.boolean(),
  family_allowed: z.boolean(),
  processing_time: z.string().max(100).optional().or(z.literal("")),
  application_fee: z.string().max(100).optional().or(z.literal("")),
  overview: z.string().max(2000).optional().or(z.literal("")),
});

export const documentFormSchema = z.object({
  program_id: z.string().uuid("Please select a program"),
  document_name: z.string().trim().min(2, "Min 2 characters").max(200),
  description: z.string().max(1000).optional().or(z.literal("")),
  is_required: z.boolean(),
  sample_file_link: httpsUrlSchema.optional().or(z.literal("")),
  display_order: z.string().regex(/^(\d+)?$/, "Must be a number").optional().or(z.literal("")),
});

export const applicationStepFormSchema = z.object({
  program_id: z.string().uuid("Please select a program"),
  step_no: z.string().regex(/^\d+$/, "Must be a positive number"),
  step_title: z.string().trim().min(3, "Min 3 characters").max(200),
  step_description: z.string().max(2000).optional().or(z.literal("")),
  external_link: httpsUrlSchema.optional().or(z.literal("")),
});

export const eligibilityFormSchema = z.object({
  program_id: z.string().uuid("Please select a program"),
  income_amount: z.string().trim().min(1, "Income amount is required").max(50),
  income_currency: currencySchema,
  remote_work_proof: z.boolean(),
  insurance: z.boolean(),
  police_clearance: z.boolean(),
  additional_requirements: z.string().max(2000).optional().or(z.literal("")),
});

export const costOfLivingFormSchema = z.object({
  country_id: z.string().uuid("Please select a country"),
  city: z.string().trim().min(2, "Min 2 characters").max(100),
  rent_1br: z.string().regex(/^(\d+)?$/, "Must be a number").optional().or(z.literal("")),
  groceries: z.string().regex(/^(\d+)?$/, "Must be a number").optional().or(z.literal("")),
  internet: z.string().regex(/^(\d+)?$/, "Must be a number").optional().or(z.literal("")),
  transport: z.string().regex(/^(\d+)?$/, "Must be a number").optional().or(z.literal("")),
  lifestyle_score: z.string().regex(/^([1-9]|10)?$/, "Must be 1-10").optional().or(z.literal("")),
  weather_score: z.string().regex(/^([1-9]|10)?$/, "Must be 1-10").optional().or(z.literal("")),
  safety_score: z.string().regex(/^([1-9]|10)?$/, "Must be 1-10").optional().or(z.literal("")),
});

export const faqFormSchema = z.object({
  program_id: z.string().uuid("Please select a program"),
  question: z.string().trim().min(5, "Min 5 characters").max(500),
  answer: z.string().trim().min(5, "Min 5 characters").max(2000),
  display_order: z.string().regex(/^(\d+)?$/, "Must be a number").optional().or(z.literal("")),
});

export const taxRuleFormSchema = z.object({
  country_id: z.string().uuid("Please select a country"),
  foreign_income_tax: z.boolean(),
  tax_notes: z.string().max(2000).optional().or(z.literal("")),
  residency_rules: z.string().max(2000).optional().or(z.literal("")),
});

/**
 * Validates form data against a Zod schema.
 * Returns { success: true, data } or { success: false, error: string }
 */
/** Returns null if valid, or an error message string if invalid */
export function validateForm(schema: z.ZodSchema, data: unknown): string | null {
  const result = schema.safeParse(data);
  if (result.success) return null;
  const firstError = result.error.errors[0];
  const field = firstError.path.join('.');
  return `${field}: ${firstError.message}`;
}
