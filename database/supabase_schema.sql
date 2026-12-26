-- =============================================================================
-- University of Gaibandha (গাইবান্ধা বিশ্ববিদ্যালয়)
-- Complete Normalized PostgreSQL Schema for Supabase / Neon
-- Currency: BDT stored as BIGINT paisa (100 paisa = 1 BDT)
-- Languages: Bengali (bn) primary, English (en) secondary
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. IDENTITY, RBAC, MODULE REGISTRY, INTEGRATIONS & AUDIT
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_provider_uid TEXT UNIQUE,
  email TEXT UNIQUE NOT NULL,
  phone TEXT UNIQUE,
  full_name_bn TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  avatar_doc_id UUID,
  preferred_lang TEXT NOT NULL DEFAULT 'bn' CHECK (preferred_lang IN ('bn', 'en')),
  status TEXT NOT NULL DEFAULT 'PENDING_ASSIGNMENT' CHECK (status IN ('ACTIVE', 'PENDING_ASSIGNMENT', 'SUSPENDED')),
  mfa_enforced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description TEXT,
  is_system BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  module_code TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('VIEW','CREATE','EDIT','DELETE','APPROVE','PUBLISH','EXPORT','MANAGE_SETTINGS')),
  description TEXT
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS system_modules (
  code TEXT PRIMARY KEY,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  phase INT NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS integration_configs (
  provider_code TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  display_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'AWAITING_CREDENTIALS' CHECK (status IN ('AWAITING_CREDENTIALS','CONFIGURED','DISABLED','ERROR')),
  required_env_keys JSONB NOT NULL DEFAULT '[]'::jsonb,
  public_config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_checked_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS system_settings (
  namespace TEXT NOT NULL,
  key TEXT NOT NULL,
  value_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (namespace, key)
);

-- -----------------------------------------------------------------------------
-- 2. CENTRAL DOCUMENT METADATA REGISTRY (S3 / R2 / GCS Compatible)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  storage_provider TEXT NOT NULL DEFAULT 'S3_COMPATIBLE',
  bucket_name TEXT,
  object_key TEXT,
  mime_type TEXT,
  size_bytes BIGINT,
  sha256_checksum TEXT,
  visibility TEXT NOT NULL DEFAULT 'PRIVATE' CHECK (visibility IN ('PUBLIC', 'PRIVATE')),
  upload_status TEXT NOT NULL DEFAULT 'AWAITING_STORAGE_CONFIG' CHECK (upload_status IN ('AWAITING_STORAGE_CONFIG', 'STORED', 'ARCHIVED')),
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_documents_entity ON documents(entity_type, entity_id);

-- -----------------------------------------------------------------------------
-- 3. ACADEMIC ORGANIZATIONAL STRUCTURE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS faculties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_bn TEXT,
  description_en TEXT,
  dean_employee_id UUID,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','INACTIVE')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  faculty_id UUID NOT NULL REFERENCES faculties(id),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  chair_employee_id UUID,
  admission_unit_code TEXT,
  seat_capacity INT NOT NULL DEFAULT 0 CHECK (seat_capacity >= 0),
  established_year INT,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','INACTIVE')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_departments_faculty ON departments(faculty_id);

CREATE TABLE IF NOT EXISTS user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  faculty_id UUID REFERENCES faculties(id),
  department_id UUID REFERENCES departments(id),
  assigned_by UUID REFERENCES users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role_id, faculty_id, department_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_user_id UUID REFERENCES users(id),
  actor_role_code TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  department_id UUID REFERENCES departments(id),
  before_json JSONB,
  after_json JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS grading_scales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  max_gpa NUMERIC(3,2) NOT NULL DEFAULT 4.00,
  is_default BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS grading_scale_bands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scale_id UUID NOT NULL REFERENCES grading_scales(id) ON DELETE CASCADE,
  min_marks NUMERIC(5,2) NOT NULL,
  max_marks NUMERIC(5,2) NOT NULL,
  letter_grade TEXT NOT NULL,
  grade_point NUMERIC(3,2) NOT NULL,
  remarks TEXT,
  UNIQUE (scale_id, letter_grade)
);

CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id UUID NOT NULL REFERENCES departments(id),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  degree_level TEXT NOT NULL CHECK (degree_level IN ('HONORS','MASTERS','PHD','DIPLOMA')),
  total_credits NUMERIC(5,1) NOT NULL DEFAULT 120,
  total_semesters INT NOT NULL DEFAULT 8,
  grading_scale_id UUID REFERENCES grading_scales(id),
  status TEXT NOT NULL DEFAULT 'ACTIVE'
);

CREATE TABLE IF NOT EXISTS academic_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  term_type TEXT NOT NULL DEFAULT 'SEMESTER' CHECK (term_type IN ('SEMESTER','TRIMESTER','ANNUAL')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'PLANNED' CHECK (status IN ('PLANNED','ACTIVE','CLOSED'))
);

CREATE TABLE IF NOT EXISTS batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES programs(id),
  session_id UUID NOT NULL REFERENCES academic_sessions(id),
  batch_no INT NOT NULL,
  code TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS semesters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES academic_sessions(id),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  sequence_no INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  registration_start DATE,
  registration_end DATE,
  add_drop_end DATE,
  status TEXT NOT NULL DEFAULT 'PLANNED' CHECK (status IN ('PLANNED','ACTIVE','CLOSED'))
);

CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  building TEXT NOT NULL,
  floor TEXT,
  room_no TEXT NOT NULL,
  room_type TEXT NOT NULL CHECK (room_type IN ('CLASSROOM','LAB','SEMINAR','AUDITORIUM','EXAM_HALL')),
  capacity INT NOT NULL CHECK (capacity > 0),
  department_id UUID REFERENCES departments(id),
  UNIQUE (building, room_no)
);

-- -----------------------------------------------------------------------------
-- 4. PUBLIC WEBSITE & BILINGUAL CMS (32 Pages)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cms_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  page_group TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  body_bn TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  seo_title_bn TEXT,
  seo_title_en TEXT,
  seo_description_bn TEXT,
  seo_description_en TEXT,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','SCHEDULED','PUBLISHED','ARCHIVED')),
  publish_at TIMESTAMPTZ,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location TEXT NOT NULL CHECK (location IN ('HEADER','FOOTER','QUICK_LINKS')),
  parent_id UUID REFERENCES cms_menus(id) ON DELETE CASCADE,
  label_bn TEXT NOT NULL,
  label_en TEXT NOT NULL,
  target_url TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS cms_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  subtitle_bn TEXT,
  subtitle_en TEXT,
  cta_label_bn TEXT,
  cta_label_en TEXT,
  cta_url TEXT,
  image_doc_id UUID REFERENCES documents(id),
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS university_leadership (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  office_type TEXT NOT NULL CHECK (office_type IN ('CHANCELLOR','VICE_CHANCELLOR','PRO_VC','TREASURER','REGISTRAR')),
  full_name_bn TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  designation_bn TEXT NOT NULL,
  designation_en TEXT NOT NULL,
  message_bn TEXT,
  message_en TEXT,
  email TEXT,
  photo_doc_id UUID REFERENCES documents(id),
  tenure_start DATE,
  is_current BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS cms_media_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  media_type TEXT NOT NULL CHECK (media_type IN ('PHOTO','VIDEO')),
  album_name TEXT,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  document_id UUID REFERENCES documents(id),
  external_video_url TEXT,
  status TEXT NOT NULL DEFAULT 'DRAFT',
  published_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS cms_faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  question_bn TEXT NOT NULL,
  question_en TEXT NOT NULL,
  answer_bn TEXT NOT NULL,
  answer_en TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE
);

-- -----------------------------------------------------------------------------
-- 5. ADMISSION MANAGEMENT SYSTEM (Units A & B, Centers, Payment Lock)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admission_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES academic_sessions(id),
  circular_no TEXT UNIQUE NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  passing_year_min INT NOT NULL,
  passing_year_max INT NOT NULL,
  opens_at TIMESTAMPTZ NOT NULL,
  closes_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','OPEN','CLOSED','RESULTS_PUBLISHED'))
);

CREATE TABLE IF NOT EXISTS admission_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES admission_cycles(id) ON DELETE CASCADE,
  unit_code TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  application_fee_paisa BIGINT NOT NULL DEFAULT 0 CHECK (application_fee_paisa >= 0),
  total_seats INT NOT NULL DEFAULT 0 CHECK (total_seats >= 0),
  config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (cycle_id, unit_code)
);

CREATE TABLE IF NOT EXISTS admission_unit_departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES admission_units(id) ON DELETE CASCADE,
  department_id UUID NOT NULL REFERENCES departments(id),
  allocated_seats INT NOT NULL DEFAULT 0 CHECK (allocated_seats >= 0),
  UNIQUE (unit_id, department_id)
);

CREATE TABLE IF NOT EXISTS admission_eligibility_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES admission_units(id) ON DELETE CASCADE,
  academic_group TEXT NOT NULL CHECK (academic_group IN ('SCIENCE','HUMANITIES','BUSINESS_STUDIES')),
  min_ssc_gpa NUMERIC(3,2) NOT NULL CHECK (min_ssc_gpa BETWEEN 0.00 AND 5.00),
  min_hsc_gpa NUMERIC(3,2) NOT NULL CHECK (min_hsc_gpa BETWEEN 0.00 AND 5.00),
  max_gap_years INT NOT NULL DEFAULT 2,
  check_separately BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (unit_id, academic_group)
);

CREATE TABLE IF NOT EXISTS admission_exam_centers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES admission_cycles(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  capacity INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (cycle_id, code)
);

CREATE TABLE IF NOT EXISTS admission_applicants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES users(id),
  username TEXT UNIQUE NOT NULL,
  mobile_no TEXT UNIQUE NOT NULL,
  email TEXT,
  otp_verified_at TIMESTAMPTZ,
  full_name_bn TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  father_name TEXT NOT NULL,
  mother_name TEXT NOT NULL,
  dob DATE NOT NULL,
  ssc_board TEXT NOT NULL,
  ssc_roll TEXT NOT NULL,
  ssc_reg TEXT NOT NULL,
  ssc_year INT NOT NULL,
  ssc_group TEXT NOT NULL CHECK (ssc_group IN ('SCIENCE','HUMANITIES','BUSINESS_STUDIES')),
  ssc_gpa NUMERIC(3,2) NOT NULL CHECK (ssc_gpa BETWEEN 0.00 AND 5.00),
  hsc_board TEXT NOT NULL,
  hsc_roll TEXT NOT NULL,
  hsc_reg TEXT NOT NULL,
  hsc_year INT NOT NULL,
  hsc_group TEXT NOT NULL CHECK (hsc_group IN ('SCIENCE','HUMANITIES','BUSINESS_STUDIES')),
  hsc_gpa NUMERIC(3,2) NOT NULL CHECK (hsc_gpa BETWEEN 0.00 AND 5.00),
  board_verify_status TEXT NOT NULL DEFAULT 'AWAITING_INTEGRATION' CHECK (board_verify_status IN ('PENDING_CAPTCHA','VERIFIED','AWAITING_INTEGRATION','FAILED')),
  photo_doc_id UUID REFERENCES documents(id),
  signature_doc_id UUID REFERENCES documents(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admission_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_no TEXT UNIQUE NOT NULL,
  applicant_id UUID NOT NULL REFERENCES admission_applicants(id),
  cycle_id UUID NOT NULL REFERENCES admission_cycles(id),
  unit_id UUID NOT NULL REFERENCES admission_units(id),
  exam_center_id UUID NOT NULL REFERENCES admission_exam_centers(id),
  question_lang TEXT NOT NULL CHECK (question_lang IN ('BN','EN')),
  center_and_lang_locked BOOLEAN NOT NULL DEFAULT FALSE,
  dept_choices_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  eligibility_passed BOOLEAN NOT NULL,
  eligibility_detail_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  exam_roll TEXT UNIQUE,
  merit_score NUMERIC(6,2),
  merit_rank INT,
  list_type TEXT NOT NULL DEFAULT 'NONE' CHECK (list_type IN ('NONE','MERIT','WAITING')),
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','SUBMITTED','PAID','ADMIT_ISSUED','SELECTED','WAITLISTED','ENROLLED','REJECTED')),
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Prevent duplicate applications per applicant, cycle, and unit
  UNIQUE (applicant_id, cycle_id, unit_id)
);

CREATE TABLE IF NOT EXISTS admission_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES admission_applications(id),
  gateway TEXT NOT NULL CHECK (gateway IN ('SSLCOMMERZ','BKASH','NAGAD','BANK_MANUAL')),
  transaction_ref TEXT UNIQUE NOT NULL,
  amount_paisa BIGINT NOT NULL CHECK (amount_paisa > 0),
  status TEXT NOT NULL CHECK (status IN ('INITIATED','AWAITING_GATEWAY','VERIFIED','FAILED','REVERSED')),
  raw_verified_payload JSONB,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Strictly enforce at most ONE verified payment per unit application
CREATE UNIQUE INDEX IF NOT EXISTS uq_admission_one_verified_payment
  ON admission_payments(application_id) WHERE status = 'VERIFIED';

CREATE TABLE IF NOT EXISTS admit_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID UNIQUE NOT NULL REFERENCES admission_applications(id),
  serial_no TEXT UNIQUE NOT NULL,
  qr_token TEXT UNIQUE NOT NULL,
  room_label TEXT,
  seat_no TEXT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 6. HUMAN RESOURCES (Employees, Recruitment, Attendance, Leave, Payroll)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES users(id),
  employee_id_no TEXT UNIQUE NOT NULL,
  department_id UUID NOT NULL REFERENCES departments(id),
  full_name_bn TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  designation_bn TEXT NOT NULL,
  designation_en TEXT NOT NULL,
  is_faculty BOOLEAN NOT NULL DEFAULT FALSE,
  employment_type TEXT NOT NULL CHECK (employment_type IN ('PERMANENT','CONTRACT','PART_TIME','ADJUNCT')),
  salary_grade TEXT,
  joining_date DATE NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  qualifications_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  research_interests TEXT,
  office_hours TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','ON_LEAVE','RESIGNED','RETIRED','TERMINATED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employee_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id),
  work_date DATE NOT NULL,
  check_in TIMESTAMPTZ,
  check_out TIMESTAMPTZ,
  source TEXT NOT NULL DEFAULT 'MANUAL' CHECK (source IN ('MANUAL','BIOMETRIC_DEVICE')),
  status TEXT NOT NULL CHECK (status IN ('PRESENT','LATE','EARLY_OUT','ABSENT','LEAVE')),
  UNIQUE (employee_id, work_date)
);

CREATE TABLE IF NOT EXISTS leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id),
  leave_type TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days_count INT NOT NULL CHECK (days_count > 0),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  reviewed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS salary_structures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grade_code TEXT UNIQUE NOT NULL,
  basic_paisa BIGINT NOT NULL,
  house_rent_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  medical_paisa BIGINT NOT NULL DEFAULT 0,
  transport_paisa BIGINT NOT NULL DEFAULT 0,
  pf_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  tax_paisa BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS payroll_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_month TEXT UNIQUE NOT NULL, -- YYYY-MM
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','APPROVED','DISBURSED')),
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payslips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payroll_run_id UUID NOT NULL REFERENCES payroll_runs(id),
  employee_id UUID NOT NULL REFERENCES employees(id),
  gross_paisa BIGINT NOT NULL,
  deductions_paisa BIGINT NOT NULL,
  net_paisa BIGINT NOT NULL,
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (payroll_run_id, employee_id)
);

-- -----------------------------------------------------------------------------
-- 7. STUDENT INFORMATION SYSTEM (SIS)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES users(id),
  student_id_no TEXT UNIQUE NOT NULL,
  registration_no TEXT UNIQUE NOT NULL,
  admission_application_id UUID UNIQUE REFERENCES admission_applications(id),
  department_id UUID NOT NULL REFERENCES departments(id),
  program_id UUID NOT NULL REFERENCES programs(id),
  batch_id UUID REFERENCES batches(id),
  current_semester_id UUID REFERENCES semesters(id),
  full_name_bn TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  father_name TEXT NOT NULL,
  mother_name TEXT NOT NULL,
  dob DATE NOT NULL,
  gender TEXT,
  nationality TEXT DEFAULT 'Bangladeshi',
  present_address TEXT,
  permanent_address TEXT,
  mobile_no TEXT NOT NULL,
  email TEXT NOT NULL,
  emergency_contact_json JSONB DEFAULT '{}'::jsonb,
  guardian_json JSONB DEFAULT '{}'::jsonb,
  ssc_hsc_snapshot_json JSONB DEFAULT '{}'::jsonb,
  photo_doc_id UUID REFERENCES documents(id),
  lifecycle_status TEXT NOT NULL DEFAULT 'ADMITTED' CHECK (lifecycle_status IN (
    'APPLICANT','ADMITTED','ENROLLED','ACTIVE','SEMESTER_REGISTERED','GRADUATED','ON_LEAVE','WITHDRAWN','ALUMNI'
  )),
  cgpa NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  earned_credits NUMERIC(5,1) NOT NULL DEFAULT 0.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  from_status TEXT,
  to_status TEXT NOT NULL,
  semester_id UUID REFERENCES semesters(id),
  reason TEXT,
  approved_by UUID REFERENCES users(id),
  effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 8. COURSES, SCHEDULES, REGISTRATIONS, ATTENDANCE & LMS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id UUID NOT NULL REFERENCES departments(id),
  program_id UUID REFERENCES programs(id),
  code TEXT UNIQUE NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  credits NUMERIC(3,1) NOT NULL CHECK (credits > 0),
  course_type TEXT NOT NULL CHECK (course_type IN ('THEORY','LAB','THESIS','VIVA','ELECTIVE')),
  semester_no INT NOT NULL,
  syllabus_text TEXT,
  objectives_text TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE'
);

CREATE TABLE IF NOT EXISTS course_prerequisites (
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  prerequisite_course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  PRIMARY KEY (course_id, prerequisite_course_id)
);

CREATE TABLE IF NOT EXISTS course_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  semester_id UUID NOT NULL REFERENCES semesters(id),
  course_id UUID NOT NULL REFERENCES courses(id),
  section_code TEXT NOT NULL,
  instructor_employee_id UUID REFERENCES employees(id),
  room_id UUID REFERENCES rooms(id),
  capacity INT NOT NULL DEFAULT 50 CHECK (capacity > 0),
  status TEXT NOT NULL DEFAULT 'OPEN',
  UNIQUE (semester_id, course_id, section_code)
);

CREATE TABLE IF NOT EXISTS class_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id),
  instructor_employee_id UUID NOT NULL REFERENCES employees(id),
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  CHECK (end_time > start_time)
);

CREATE TABLE IF NOT EXISTS course_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  section_id UUID NOT NULL REFERENCES course_sections(id),
  semester_id UUID NOT NULL REFERENCES semesters(id),
  reg_type TEXT NOT NULL DEFAULT 'REGULAR' CHECK (reg_type IN ('REGULAR','RETAKE','IMPROVEMENT')),
  status TEXT NOT NULL DEFAULT 'REGISTERED' CHECK (status IN ('REGISTERED','DROPPED','COMPLETED')),
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  dropped_at TIMESTAMPTZ,
  UNIQUE (student_id, section_id)
);

CREATE TABLE IF NOT EXISTS attendance_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES course_sections(id),
  session_date DATE NOT NULL,
  topic TEXT,
  taken_by_employee_id UUID REFERENCES employees(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  registration_id UUID NOT NULL REFERENCES course_registrations(id),
  status TEXT NOT NULL CHECK (status IN ('PRESENT','ABSENT','LATE','EXCUSED')),
  UNIQUE (session_id, registration_id)
);

CREATE TABLE IF NOT EXISTS lms_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES course_sections(id),
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  material_type TEXT NOT NULL CHECK (material_type IN ('NOTE','PDF','SLIDES','VIDEO','LINK')),
  document_id UUID REFERENCES documents(id),
  external_url TEXT,
  week_no INT,
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS lms_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES course_sections(id),
  title TEXT NOT NULL,
  instructions TEXT,
  max_marks NUMERIC(5,2) NOT NULL,
  due_at TIMESTAMPTZ NOT NULL,
  plagiarism_check_required BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS lms_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES lms_assignments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id),
  text_response TEXT,
  document_id UUID REFERENCES documents(id),
  plagiarism_status TEXT NOT NULL DEFAULT 'NOT_CONFIGURED',
  marks_obtained NUMERIC(5,2),
  feedback TEXT,
  graded_by UUID REFERENCES users(id),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  graded_at TIMESTAMPTZ,
  UNIQUE (assignment_id, student_id)
);

-- -----------------------------------------------------------------------------
-- 9. EXAMINATION CONTROL, GRADING, TRANSCRIPTS & CERTIFICATES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS examinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  semester_id UUID NOT NULL REFERENCES semesters(id),
  code TEXT UNIQUE NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  exam_type TEXT NOT NULL CHECK (exam_type IN ('MIDTERM','FINAL','CLASS_TEST','PRACTICAL','VIVA','SUPPLEMENTARY','IMPROVEMENT','RETAKE')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'SCHEDULED'
);

CREATE TABLE IF NOT EXISTS exam_routines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  examination_id UUID NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id),
  exam_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  room_id UUID REFERENCES rooms(id),
  center_name TEXT,
  invigilator_employee_id UUID REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS exam_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  examination_id UUID NOT NULL REFERENCES examinations(id),
  student_id UUID NOT NULL REFERENCES students(id),
  exam_roll TEXT NOT NULL,
  fee_verified BOOLEAN NOT NULL DEFAULT FALSE,
  course_verified BOOLEAN NOT NULL DEFAULT FALSE,
  seat_label TEXT,
  admit_serial_no TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'PENDING',
  UNIQUE (examination_id, student_id),
  UNIQUE (examination_id, exam_roll)
);

CREATE TABLE IF NOT EXISTS exam_marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_registration_id UUID NOT NULL REFERENCES exam_registrations(id),
  course_registration_id UUID NOT NULL REFERENCES course_registrations(id),
  attendance_marks NUMERIC(5,2) NOT NULL DEFAULT 0,
  assignment_marks NUMERIC(5,2) NOT NULL DEFAULT 0,
  midterm_marks NUMERIC(5,2) NOT NULL DEFAULT 0,
  final_marks NUMERIC(5,2) NOT NULL DEFAULT 0,
  practical_marks NUMERIC(5,2) NOT NULL DEFAULT 0,
  viva_marks NUMERIC(5,2) NOT NULL DEFAULT 0,
  total_marks NUMERIC(5,2) NOT NULL DEFAULT 0,
  letter_grade TEXT,
  grade_point NUMERIC(3,2),
  workflow_status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (workflow_status IN ('DRAFT','SUBMITTED','DEPT_APPROVED','CONTROLLER_APPROVED','PUBLISHED','LOCKED')),
  submitted_by UUID REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  UNIQUE (exam_registration_id, course_registration_id)
);

CREATE TABLE IF NOT EXISTS issued_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  serial_no TEXT UNIQUE NOT NULL,
  qr_verification_code TEXT UNIQUE NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id),
  doc_type TEXT NOT NULL CHECK (doc_type IN (
    'SEMESTER_RESULT','TRANSCRIPT','PROVISIONAL_CERT','GRADUATION_CERT','TESTIMONIAL',
    'CHARACTER_CERT','MOI','ENROLLMENT_CERT','ID_CARD','MIGRATION_CERT','CLEARANCE_CERT'
  )),
  document_id UUID REFERENCES documents(id),
  issued_by UUID REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED','REVOKED')),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 10. STUDENT FINANCE & INSTITUTIONAL DOUBLE-ENTRY ACCOUNTS (BDT paisa)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fee_heads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  gl_account_code TEXT
);

CREATE TABLE IF NOT EXISTS student_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_no TEXT UNIQUE NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id),
  semester_id UUID REFERENCES semesters(id),
  due_date DATE NOT NULL,
  subtotal_paisa BIGINT NOT NULL DEFAULT 0,
  waiver_paisa BIGINT NOT NULL DEFAULT 0,
  scholarship_paisa BIGINT NOT NULL DEFAULT 0,
  fine_paisa BIGINT NOT NULL DEFAULT 0,
  total_paisa BIGINT NOT NULL DEFAULT 0,
  paid_paisa BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED','PARTIAL','PAID','OVERDUE','VOID')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_no TEXT UNIQUE NOT NULL,
  invoice_id UUID NOT NULL REFERENCES student_invoices(id),
  student_id UUID NOT NULL REFERENCES students(id),
  method TEXT NOT NULL CHECK (method IN ('SSLCOMMERZ','BKASH','NAGAD','BANK_TRANSFER','OFFLINE_AUTHORIZED')),
  gateway_trx_id TEXT UNIQUE,
  amount_paisa BIGINT NOT NULL CHECK (amount_paisa > 0),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','VERIFIED','REFUNDED','REVERSED')),
  recorded_by UUID REFERENCES users(id),
  verified_by UUID REFERENCES users(id),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financial_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_closed BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS chart_of_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('ASSET','LIABILITY','EQUITY','INCOME','EXPENSE')),
  parent_id UUID REFERENCES chart_of_accounts(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  voucher_no TEXT UNIQUE NOT NULL,
  voucher_type TEXT NOT NULL CHECK (voucher_type IN ('JOURNAL','PAYMENT','RECEIPT','CONTRA')),
  financial_year_id UUID NOT NULL REFERENCES financial_years(id),
  entry_date DATE NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','APPROVED','POSTED','REVERSED')),
  prepared_by UUID REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ledger_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES chart_of_accounts(id),
  department_id UUID REFERENCES departments(id),
  debit_paisa BIGINT NOT NULL DEFAULT 0 CHECK (debit_paisa >= 0),
  credit_paisa BIGINT NOT NULL DEFAULT 0 CHECK (credit_paisa >= 0),
  memo TEXT,
  CHECK ((debit_paisa = 0 AND credit_paisa > 0) OR (credit_paisa = 0 AND debit_paisa > 0))
);

-- -----------------------------------------------------------------------------
-- 11. LIBRARY, RESEARCH, SCHOLARSHIPS, CAMPUS SERVICES, PROCUREMENT & GOVERNANCE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS library_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barcode TEXT UNIQUE NOT NULL,
  isbn TEXT,
  item_type TEXT NOT NULL CHECK (item_type IN ('BOOK','JOURNAL','PAPER','MAGAZINE','THESIS','DIGITAL')),
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  publisher TEXT,
  category TEXT,
  shelf_location TEXT,
  total_copies INT NOT NULL DEFAULT 1,
  available_copies INT NOT NULL DEFAULT 1,
  digital_doc_id UUID REFERENCES documents(id)
);

CREATE TABLE IF NOT EXISTS library_loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES library_items(id),
  borrower_user_id UUID NOT NULL REFERENCES users(id),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  due_at TIMESTAMPTZ NOT NULL,
  returned_at TIMESTAMPTZ,
  renewal_count INT NOT NULL DEFAULT 0,
  fine_paisa BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'BORROWED' CHECK (status IN ('BORROWED','RETURNED','OVERDUE','LOST'))
);

CREATE TABLE IF NOT EXISTS research_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code TEXT UNIQUE NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  department_id UUID NOT NULL REFERENCES departments(id),
  pi_employee_id UUID NOT NULL REFERENCES employees(id),
  funding_source TEXT,
  approved_budget_paisa BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'PROPOSED'
);

CREATE TABLE IF NOT EXISTS scholarship_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('MERIT','NEED','GOVT','UNIVERSITY','DEPT','RESEARCH','SPECIAL')),
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  amount_paisa BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ACTIVE'
);

CREATE TABLE IF NOT EXISTS hostels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  gender_scope TEXT CHECK (gender_scope IN ('MALE','FEMALE','MIXED')),
  total_beds INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS transport_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  stops_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  schedule_summary TEXT
);

CREATE TABLE IF NOT EXISTS service_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_no TEXT UNIQUE NOT NULL,
  requester_user_id UUID REFERENCES users(id),
  assigned_department_id UUID REFERENCES departments(id),
  category TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW','MEDIUM','HIGH','URGENT')),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','IN_PROGRESS','WAITING_INFO','RESOLVED','CLOSED')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_no TEXT UNIQUE,
  department_id UUID REFERENCES departments(id),
  category TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  body_bn TEXT NOT NULL,
  body_en TEXT NOT NULL,
  attachment_doc_id UUID REFERENCES documents(id),
  is_emergency BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','PUBLISHED','ARCHIVED')),
  published_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS alumni_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID UNIQUE NOT NULL REFERENCES students(id),
  graduation_year INT NOT NULL,
  employer TEXT,
  job_title TEXT,
  is_mentor BOOLEAN NOT NULL DEFAULT FALSE,
  linkedin_url TEXT
);

CREATE TABLE IF NOT EXISTS governance_committees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  committee_type TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Enable Row-Level Security (RLS) on Supabase for sensitive tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
