# NomadVisaHub — مکمل دستاویزات / Complete Documentation

> آخری تازہ کاری: فروری 2026  
> ورژن: 1.0

---

## 📌 فہرست / Table of Contents

1. [پروجیکٹ کا خلاصہ / Project Summary](#1-project-summary)
2. [ٹیکنالوجی اسٹیک / Technology Stack](#2-technology-stack)
3. [صفحات اور روٹنگ / Pages & Routing](#3-pages--routing)
4. [کمپوننٹس / Components](#4-components)
5. [ڈیزائن سسٹم / Design System](#5-design-system)
6. [ڈیٹا بیس اسکیما / Database Schema](#6-database-schema)
7. [توثیق اور اجازتیں / Authentication & Authorization](#7-authentication--authorization)
8. [ایڈمن پینل / Admin Panel](#8-admin-panel)
9. [فیچرز کی تفصیل / Feature Details](#9-feature-details)
10. [سیکیورٹی / Security](#10-security)
11. [فائل سٹرکچر / File Structure](#11-file-structure)

---

## 1. Project Summary

**NomadVisaHub** ایک ویب ایپلیکیشن ہے جو 40+ ممالک کے ڈیجیٹل نوماد ویزا پروگرامز کے بارے میں تصدیق شدہ، سرکاری، اور مرحلہ وار رہنمائی فراہم کرتی ہے۔

- **ہدف صارفین:** فری لانسرز، ریموٹ ورکرز، ڈیجیٹل تخلیق کار (خاص طور پر پاکستان، انڈیا، بنگلہ دیش سے)
- **مقصد:** بغیر ایجنٹ کے براہ راست ویزا درخواست دینے میں مدد
- **ڈیٹا ذرائع:** صرف تصدیق شدہ سرکاری لنکس اور معلومات

---

## 2. Technology Stack

| ٹیکنالوجی | تفصیل |
|---|---|
| **Framework** | React 18 + Vite |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS 4 + tailwindcss-animate |
| **UI Library** | shadcn/ui (Radix UI primitives) |
| **State Management** | TanStack React Query v5 |
| **Routing** | React Router DOM v6 |
| **Backend** | Lovable Cloud (Supabase) |
| **PDF Generation** | jsPDF |
| **Form Validation** | Zod + React Hook Form |
| **Icons** | Lucide React |
| **Charts** | Recharts |
| **Notifications** | Sonner + Radix Toast |

### نصب شدہ پیکیجز / Installed Packages

- `@supabase/supabase-js` — Backend client
- `@tanstack/react-query` — Data fetching/caching
- `react-router-dom` — Client-side routing
- `jspdf` — PDF generation
- `zod` — Schema validation
- `react-hook-form` + `@hookform/resolvers` — Form handling
- `lucide-react` — Icons
- `recharts` — Data visualization
- `sonner` — Toast notifications
- `class-variance-authority` — Component variants
- `tailwind-merge` + `clsx` — Class utilities
- `date-fns` — Date formatting
- `embla-carousel-react` — Carousel
- `vaul` — Drawer component
- `react-resizable-panels` — Resizable layouts
- `next-themes` — Theme management
- `input-otp` — OTP input
- `cmdk` — Command menu

---

## 3. Pages & Routing

| روٹ / Route | صفحہ / Page | تفصیل / Description |
|---|---|---|
| `/` | `Index.tsx` | ہوم پیج — Hero, Trust Section, Featured Countries, How It Works |
| `/countries` | `Countries.tsx` | تمام ممالک کی فہرست — سرچ، فلٹرز، Eligibility Quiz |
| `/country/:slug` | `CountryDetail.tsx` | ملک کی تفصیلات — ویزا معلومات، اہلیت، دستاویزات، اقدامات، FAQs |
| `/auth` | `Auth.tsx` | لاگ ان / سائن اپ |
| `/admin` | `Admin.tsx` | ایڈمن ڈیش بورڈ (صرف ایڈمن صارفین) |
| `*` | `NotFound.tsx` | 404 صفحہ |

---

## 4. Components

### لے آؤٹ کمپوننٹس / Layout Components

| کمپوننٹ | تفصیل |
|---|---|
| `Header.tsx` | نیویگیشن بار — لوگو، Countries, How It Works, Pricing, Admin لنکس، لاگ ان/آؤٹ بٹنز |
| `Footer.tsx` | فوٹر — Product، Resources، Legal لنکس |

### ہوم پیج کمپوننٹس / Home Page Components

| کمپوننٹ | تفصیل |
|---|---|
| `Hero.tsx` | مرکزی بینر — سرچ بار، "Explore Countries" اور "Watch Demo" بٹنز |
| `TrustSection.tsx` | اعتماد کے اشارے — تصدیق شدہ ڈیٹا، سرکاری لنکس وغیرہ |
| `FeaturedCountries.tsx` | 6 نمایاں ممالک کے کارڈز — Supabase سے ڈیٹا فیچ |
| `HowItWorks.tsx` | 3 مراحل کی بصری وضاحت |
| `VisaEligibilityQuiz.tsx` | 4 مراحل کا کوئز — آمدنی، ملازمت، عمر، دستاویزات |

### ایڈمن کمپوننٹس / Admin Components

| کمپوننٹ | تفصیل |
|---|---|
| `CountriesManager.tsx` | ممالک CRUD |
| `VisaProgramsManager.tsx` | ویزا پروگرامز CRUD |
| `DocumentsManager.tsx` | دستاویزات CRUD |
| `ApplicationStepsManager.tsx` | درخواست اقدامات CRUD |
| `EligibilityManager.tsx` | اہلیت قواعد CRUD |
| `FAQsManager.tsx` | سوالات CRUD |
| `CostOfLivingManager.tsx` | رہائشی اخراجات CRUD |
| `TaxRulesManager.tsx` | ٹیکس قواعد CRUD |
| `BulkImportManager.tsx` | بلک JSONL امپورٹ |

### UI کمپوننٹس (shadcn/ui)

40+ shadcn/ui کمپوننٹس شامل ہیں:
`Accordion`, `Alert`, `Avatar`, `Badge`, `Breadcrumb`, `Button`, `Calendar`, `Card`, `Carousel`, `Checkbox`, `Collapsible`, `Command`, `ContextMenu`, `Dialog`, `Drawer`, `DropdownMenu`, `Form`, `HoverCard`, `Input`, `InputOTP`, `Label`, `Menubar`, `NavigationMenu`, `Pagination`, `Popover`, `Progress`, `RadioGroup`, `Resizable`, `ScrollArea`, `Select`, `Separator`, `Sheet`, `Sidebar`, `Skeleton`, `Slider`, `Sonner`, `Switch`, `Table`, `Tabs`, `Textarea`, `Toast`, `Toggle`, `Tooltip`

---

## 5. Design System

### 🎨 کلر پیلیٹ / Color Palette

تمام رنگ HSL فارمیٹ میں ہیں اور CSS variables کے ذریعے کنٹرول ہوتے ہیں۔

#### لائٹ موڈ / Light Mode

| ٹوکن / Token | HSL ویلیو | استعمال / Usage |
|---|---|---|
| `--background` | `209 40% 96%` | مرکزی پس منظر |
| `--foreground` | `222 47% 11%` | مرکزی متن |
| `--card` | `210 40% 98%` | کارڈ پس منظر |
| `--primary` | `200 98% 39%` | ٹرسٹ بلو — بنیادی برانڈ رنگ |
| `--primary-foreground` | `204 100% 97%` | بنیادی رنگ پر متن |
| `--primary-glow` | `217 91% 70%` | گریڈینٹ اثرات |
| `--secondary` | `215 24% 26%` | ثانوی رنگ |
| `--muted` | `215 20% 65%` | دبا ہوا متن |
| `--accent` | `210 40% 98%` | ایکسنٹ رنگ |
| `--success` | `142 76% 36%` | تصدیق شدہ بیجز — سبز |
| `--destructive` | `0 72% 50%` | خطرناک عمل — سرخ |
| `--border` | `212 26% 83%` | بارڈر رنگ |
| `--ring` | `200 98% 39%` | فوکس رنگ |

#### ڈارک موڈ / Dark Mode

| ٹوکن / Token | HSL ویلیو |
|---|---|
| `--background` | `222 47% 11%` |
| `--foreground` | `210 40% 98%` |
| `--card` | `217 32% 17%` |
| `--primary` | `198 93% 59%` |
| `--secondary` | `212 26% 83%` |
| `--muted` | `215 16% 46%` |
| `--destructive` | `0 84% 60%` |

### گریڈینٹس / Gradients

| نام | ویلیو |
|---|---|
| `--gradient-hero` | `linear-gradient(135deg, hsl(217 91% 60%) 0%, hsl(199 89% 48%) 100%)` |
| `--gradient-card` | `linear-gradient(180deg, hsl(0 0% 100%) 0%, hsl(214 32% 99%) 100%)` |

### شیڈوز / Shadows

| نام | تفصیل |
|---|---|
| `--shadow-card` | عام کارڈ شیڈو |
| `--shadow-card-hover` | ہوور پر نیلا شیڈو |
| `--shadow-2xs` سے `--shadow-2xl` | مختلف سائز کے شیڈوز |

### 🔤 فونٹس / Fonts

| فونٹ | CSS Variable | استعمال |
|---|---|---|
| **Inter** | `--font-sans` | مرکزی باڈی ٹیکسٹ (sans-serif) |
| **Lora** | `--font-serif` | سرخیاں اور ڈسپلے ٹیکسٹ (serif) |
| **Space Mono** | `--font-mono` | کوڈ اور مونو اسپیس ٹیکسٹ |

اضافی لوڈ شدہ فونٹس (فی الحال بطور fallback):
- Roboto
- Libre Caslon Text
- Roboto Mono

### بٹن ویریئنٹس / Button Variants

| ویریئنٹ | تفصیل |
|---|---|
| `default` | نیلا بنیادی بٹن |
| `hero` | گریڈینٹ بٹن — ہیرو سیکشنز کے لیے، ہوور پر زوم |
| `destructive` | سرخ — خطرناک عمل |
| `outline` | بارڈر والا — ثانوی CTA |
| `secondary` | گہرا — ثانوی عمل |
| `ghost` | شفاف — نیویگیشن |
| `link` | لنک اسٹائل |
| `success` | سبز — کامیابی |

**سائزز:** `default (h-11)`, `sm (h-9)`, `lg (h-14)`, `icon (h-10 w-10)`

### اینیمیشنز / Animations

| نام | تفصیل |
|---|---|
| `fade-in` | اوپر سے ظاہر ہونا (0.5s) |
| `slide-in` | بائیں سے سلائیڈ (0.3s) |
| `accordion-down/up` | ایکارڈین کھلنا/بند ہونا |

### بارڈر ریڈیئس / Border Radius

- `lg`: `0.5rem` (var `--radius`)
- `md`: `calc(var(--radius) - 2px)`
- `sm`: `calc(var(--radius) - 4px)`

---

## 6. Database Schema

### ٹیبلز کا خلاصہ / Tables Summary

#### `countries` — ممالک
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `name` | TEXT | ملک کا نام |
| `iso2` | TEXT | 2 حرفی ISO کوڈ |
| `flag` | TEXT | ایموجی جھنڈا |
| `slug` | TEXT | URL slug |
| `region` | TEXT | خطہ (Europe, Asia, etc.) |
| `primary_city` | TEXT | مرکزی شہر |
| `program_status` | TEXT | پروگرام کی حالت (active) |
| `created_at` | TIMESTAMPTZ | تخلیق کی تاریخ |
| `updated_at` | TIMESTAMPTZ | تازہ کاری کی تاریخ |

#### `visa_programs` — ویزا پروگرامز
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `country_id` | UUID (FK → countries) | ملک کی ID |
| `visa_name` | TEXT | ویزا کا نام |
| `visa_type` | TEXT | ویزا کی قسم |
| `duration` | TEXT | مدت (مثلاً "1 year") |
| `duration_months_min/max` | INT | مدت ماہ (عددی) |
| `renewal` | BOOLEAN | تجدید ممکن؟ |
| `family_allowed` | BOOLEAN | خاندان شامل؟ |
| `processing_time` | TEXT | کارروائی کا وقت |
| `processing_days_min/max` | INT | کارروائی دن (عددی) |
| `application_fee` | TEXT | فیس (ٹیکسٹ) |
| `application_fee_amount_min/max` | NUMERIC | فیس (عددی) |
| `application_fee_currency` | TEXT | فیس کی کرنسی |
| `overview` | TEXT | جائزہ |
| `official_portal_url` | TEXT | سرکاری پورٹل لنک |
| `program_type` | TEXT | پروگرام کی قسم |
| `dependant_rules` | TEXT | منحصرین کے قواعد |
| `notes` | TEXT | نوٹس |

#### `eligibility` — اہلیت کے قواعد
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `program_id` | UUID (FK → visa_programs) | پروگرام |
| `income_min_amount` | TEXT | کم از کم آمدنی |
| `income_min_currency` | TEXT | کرنسی (ڈیفالٹ: USD) |
| `remote_work_proof` | BOOLEAN | ریموٹ ورک کا ثبوت |
| `insurance` / `insurance_required` | BOOLEAN | ہیلتھ انشورنس |
| `police_clearance` | BOOLEAN | پولیس کلیئرنس |
| `medical_required` | BOOLEAN | طبی معائنہ |
| `education_required` | BOOLEAN | تعلیمی ثبوت |
| `age_min` / `age_max` | INT | عمر کی حدود |
| `employment_types_allowed` | TEXT[] | اجازت شدہ ملازمت اقسام |
| `additional_requirements` | TEXT | اضافی شرائط |
| `locale_notes_for_pk_in_bd` | TEXT | PK/IN/BD کے لیے نوٹس |

#### `documents` — مطلوبہ دستاویزات
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `program_id` | UUID (FK) | پروگرام |
| `document_name` | TEXT | دستاویز کا نام |
| `description` | TEXT | وضاحت |
| `is_required` | BOOLEAN | لازمی؟ |
| `display_order` | INT | ترتیب |
| `sample_file_link` | TEXT | نمونہ فائل لنک |

#### `application_steps` — درخواست کے اقدامات
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `program_id` | UUID (FK) | پروگرام |
| `step_no` | INT | مرحلہ نمبر |
| `step_title` | TEXT | عنوان |
| `step_description` | TEXT | وضاحت |
| `external_link` | TEXT | بیرونی لنک |

#### `faqs` — اکثر پوچھے جانے والے سوالات
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `program_id` | UUID (FK) | پروگرام |
| `question` | TEXT | سوال |
| `answer` | TEXT | جواب |
| `display_order` | INT | ترتیب |

#### `tax_rules` — ٹیکس قواعد
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `country_id` | UUID (FK → countries) | ملک |
| `foreign_income_tax` | BOOLEAN | غیر ملکی آمدنی پر ٹیکس؟ |
| `tax_notes` | TEXT | ٹیکس نوٹس |
| `residency_rules` | TEXT | رہائش کے قواعد |
| `double_tax_treaties_notes` | TEXT | دوہرے ٹیکس کے معاہدے |
| `local_tax_notes` | TEXT | مقامی ٹیکس نوٹس |
| `official_tax_link` | TEXT | سرکاری ٹیکس لنک |

#### `cost_of_living` — رہائشی اخراجات
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `country_id` | UUID (FK → countries) | ملک |
| `city` | TEXT | شہر |
| `rent_1br_usd` | INT | 1 کمرے کا کرایہ (USD) |
| `groceries_usd` | INT | گروسری |
| `internet_usd` | INT | انٹرنیٹ |
| `transport_usd` | INT | ٹرانسپورٹ |
| `healthcare_usd` | INT | صحت |
| `lifestyle_score` | INT | لائف اسٹائل اسکور (1-10) |
| `safety_score` | INT | حفاظت اسکور |
| `weather_score` | INT | موسم اسکور |
| `lifestyle_index_0_100` | INT | لائف اسٹائل انڈیکس |

#### `verification` — تصدیق
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `table_name` | TEXT | ٹیبل کا نام |
| `row_id` | UUID | ریکارڈ ID |
| `status` | TEXT | حالت (pending/verified) |
| `source_url_primary` | TEXT | بنیادی ماخذ |
| `source_url_secondary` | TEXT | ثانوی ماخذ |
| `verifier_notes` | TEXT | تصدیق کنندہ کے نوٹس |

#### `user_roles` — صارف کردار
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `user_id` | UUID | صارف ID |
| `role` | ENUM (admin/user) | کردار |

#### `updates_log` — تازہ کاریوں کا لاگ
| کالم | قسم | تفصیل |
|---|---|---|
| `id` | UUID (PK) | خودکار |
| `change_text` | TEXT | تبدیلی کی تفصیل |
| `related_table` | TEXT | متعلقہ ٹیبل |
| `related_id` | UUID | متعلقہ ریکارڈ |
| `updated_by` | UUID | تبدیلی کرنے والا |

### ڈیٹا بیس فنکشنز / Database Functions

- `has_role(_role, _user_id)` — صارف کا کردار چیک کرتا ہے

---

## 7. Authentication & Authorization

### توثیق / Authentication
- **طریقہ:** ای میل + پاس ورڈ (Supabase Auth)
- **صفحہ:** `/auth` — لاگ ان اور سائن اپ ٹوگل
- **ہُک:** `useAuth()` — `user`, `session`, `isAdmin`, `loading`, `signOut` فراہم کرتا ہے

### اجازتیں / Authorization
- **کردار:** `admin` اور `user` (ENUM `app_role`)
- **ایڈمن چیک:** `user_roles` ٹیبل سے `checkAdminStatus()` فنکشن
- **RLS پالیسیاں:**
  - تمام ٹیبلز پر **Public SELECT** — عوامی پڑھائی
  - **INSERT/UPDATE/DELETE** — صرف `admin` کردار (`has_role()` فنکشن سے تصدیق)
  - `user_roles` — صرف ایڈمن پڑھ/لکھ سکتے ہیں
  - `updates_log` — صرف ایڈمن INSERT اور SELECT

---

## 8. Admin Panel

**روٹ:** `/admin` (صرف تصدیق شدہ ایڈمن صارفین)

### ایڈمن ٹیبز:

| ٹیب | مینیجر | فعالیت |
|---|---|---|
| Countries | `CountriesManager` | ممالک شامل/ترمیم/حذف |
| Programs | `VisaProgramsManager` | ویزا پروگرامز CRUD |
| Documents | `DocumentsManager` | دستاویزات CRUD |
| Steps | `ApplicationStepsManager` | درخواست اقدامات CRUD |
| Eligibility | `EligibilityManager` | اہلیت قواعد CRUD |
| FAQs | `FAQsManager` | سوالات CRUD |
| Cost of Living | `CostOfLivingManager` | رہائشی اخراجات CRUD |
| Tax Rules | `TaxRulesManager` | ٹیکس قواعد CRUD |

### بلک امپورٹ / Bulk Import
- **فارمیٹ:** `.jsonl`
- **طریقہ:** Upsert on `(iso2, program_type)`
- **مینیجر:** `BulkImportManager.tsx`

### ویلیڈیشن اسکیمز / Validation Schemas
`src/lib/admin-validation.ts` میں Zod اسکیمز:
- `countryFormSchema` — ممالک فارم
- `visaProgramFormSchema` — ویزا پروگرام
- `documentFormSchema` — دستاویزات
- `applicationStepFormSchema` — اقدامات
- `eligibilityFormSchema` — اہلیت
- `costOfLivingFormSchema` — اخراجات
- `faqFormSchema` — سوالات
- `taxRuleFormSchema` — ٹیکس

**ویلیڈیشن قواعد:**
- URLs لازمی `https://` سے شروع ہوں
- Slugs صرف lowercase + hyphens
- ISO2 بالکل 2 حروف
- کرنسی ISO 4217 (3 حروف)

---

## 9. Feature Details

### 🔍 ملک تلاش اور فلٹرز / Country Search & Filters
- **صفحہ:** `/countries`
- **سرچ:** نام سے تلاش (URL query parameter سے sync)
- **فلٹرز:** Family Friendly, Fast Approval, Low Income
- **ڈیٹا:** Supabase سے nested queries (`countries → visa_programs → eligibility`)

### 📋 ویزا اہلیت کوئز / Visa Eligibility Quiz
- **کمپوننٹ:** `VisaEligibilityQuiz.tsx`
- **مراحل:** 4 (آمدنی → ملازمت → عمر → دستاویزات)
- **نتائج:** 0-100% میچ اسکور، ≥50% دکھائے جاتے ہیں
- **ڈیٹا فیچنگ:** Supabase سے تمام ممالک کی اہلیت

### 📄 PDF چیک لسٹ ڈاؤنلوڈ / PDF Checklist Download
- **لائبریری:** jsPDF
- **فائل:** `src/lib/generate-checklist-pdf.ts`
- **مشمولات:** ملک کا نام، ویزا نام، دستاویزات چیک لسٹ (چیک باکسز، REQUIRED لیبل)
- **نام:** `{country-slug}-checklist.pdf`

### 🏠 ہوم پیج سیکشنز / Home Page Sections

1. **Hero** — سرچ بار، CTAs (Explore Countries, Watch Demo → #how-it-works)
2. **Trust Section** — اعتماد کے اشارے
3. **Featured Countries** — ٹاپ 6 ممالک (Supabase سے)
4. **How It Works** — 3 مراحل: Choose → Apply → Fly

### 🌍 ملک تفصیلات / Country Detail Page
- **ہیرو:** جھنڈا، نام، ویزا نام، Start Application + Download Checklist
- **کارڈز:** آمدنی، کارروائی وقت، فیس، مدت، خاندان، تجدید
- **ٹیبز:** Overview, Eligibility, Requirements (Steps), Documents, FAQs
- **CTA:** Apply on Official Website, Browse Other Countries

---

## 10. Security

### RLS (Row Level Security)
تمام ٹیبلز پر RLS فعال ہے:
- **SELECT:** عوامی (سوائے `user_roles` اور `updates_log`)
- **INSERT/UPDATE/DELETE:** صرف ایڈمن (`has_role()` فنکشن)

### فارم ویلیڈیشن
- تمام ایڈمن فارمز Zod اسکیمز سے تصدیق شدہ
- URLs لازمی HTTPS
- XSS سے تحفظ: `src/lib/sanitize-error.ts`

### توثیق
- Supabase Auth (ای میل + پاس ورڈ)
- ای میل تصدیق لازمی (auto-confirm غیر فعال)
- ایڈمن کردار `user_roles` ٹیبل سے

---

## 11. File Structure

```
├── public/
│   ├── data/seed/           # JSONL سیڈ ڈیٹا فائلز
│   ├── favicon.ico
│   ├── placeholder.svg
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── admin/           # ایڈمن CRUD مینیجرز (8 فائلز)
│   │   ├── ui/              # shadcn/ui کمپوننٹس (40+ فائلز)
│   │   ├── Header.tsx       # نیویگیشن بار
│   │   ├── Footer.tsx       # فوٹر
│   │   ├── Hero.tsx         # ہیرو سیکشن
│   │   ├── TrustSection.tsx # اعتماد سیکشن
│   │   ├── FeaturedCountries.tsx  # نمایاں ممالک
│   │   ├── HowItWorks.tsx   # کیسے کام کرتا ہے
│   │   └── VisaEligibilityQuiz.tsx  # اہلیت کوئز
│   ├── hooks/
│   │   ├── useAuth.tsx      # توثیق ہُک
│   │   ├── use-mobile.tsx   # موبائل ڈیٹیکشن
│   │   └── use-toast.ts     # ٹوسٹ ہُک
│   ├── integrations/supabase/
│   │   ├── client.ts        # Supabase کلائنٹ (خودکار)
│   │   └── types.ts         # ڈیٹا بیس ٹائپس (خودکار)
│   ├── lib/
│   │   ├── utils.ts         # عمومی افادیت
│   │   ├── admin-validation.ts  # Zod ویلیڈیشن اسکیمز
│   │   ├── generate-checklist-pdf.ts  # PDF جنریٹر
│   │   └── sanitize-error.ts  # ایرر صفائی
│   ├── pages/
│   │   ├── Index.tsx        # ہوم پیج
│   │   ├── Countries.tsx    # ممالک کی فہرست
│   │   ├── CountryDetail.tsx  # ملک تفصیلات
│   │   ├── Auth.tsx         # لاگ ان / سائن اپ
│   │   ├── Admin.tsx        # ایڈمن پینل
│   │   └── NotFound.tsx     # 404
│   ├── App.tsx              # روٹنگ سیٹ اپ
│   ├── main.tsx             # انٹری پوائنٹ
│   └── index.css            # ڈیزائن سسٹم ٹوکنز
├── supabase/
│   └── config.toml          # Supabase ترتیب
├── tailwind.config.ts       # Tailwind ترتیب
├── vite.config.ts           # Vite ترتیب
└── index.html               # HTML ٹیمپلیٹ
```

---

## 📝 سیڈ ڈیٹا / Seed Data

دو JSONL فائلز شامل ہیں:
- `public/data/seed/40-countries.jsonl` — پہلے 20+ ممالک
- `public/data/seed/40-countries-part2.jsonl` — باقی ممالک

ہر ریکارڈ میں شامل ہے:
- ملک کی معلومات
- ویزا پروگرام
- اہلیت قواعد
- مطلوبہ دستاویزات (کم از کم 5)
- درخواست اقدامات (کم از کم 5)
- ٹیکس معلومات
- رہائشی اخراجات
- سوالات (FAQ)
- تصدیق کی حالت

---

*یہ دستاویز NomadVisaHub کے تمام فیچرز، ڈیزائن سسٹم، ڈیٹا ماڈل، اور تکنیکی تفصیلات کا احاطہ کرتی ہے۔*
