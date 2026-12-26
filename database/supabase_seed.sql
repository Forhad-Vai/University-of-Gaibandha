-- =============================================================================
-- University of Gaibandha (গাইবান্ধা বিশ্ববিদ্যালয়)
-- Initial Reference Seed Data (Roles, Modules, Unit A/B, Rules, CMS, Integrations)
-- Note: Zero fabricated personal names, zero fake payments, zero fake accreditations.
-- =============================================================================

-- 1. System Roles (21 Roles)
INSERT INTO roles (code, name_bn, name_en, is_system) VALUES
  ('SUPER_ADMIN', 'সুপার অ্যাডমিনিস্ট্রেটর', 'Super Administrator', TRUE),
  ('VICE_CHANCELLOR', 'উপাচার্য', 'Vice-Chancellor', TRUE),
  ('PRO_VC', 'উপ-উপাচার্য', 'Pro-Vice-Chancellor', TRUE),
  ('TREASURER', 'কোষাধ্যক্ষ', 'Treasurer', TRUE),
  ('REGISTRAR', 'রেজিস্ট্রার', 'Registrar', TRUE),
  ('DEAN', 'ডিন', 'Dean', TRUE),
  ('DEPARTMENT_HEAD', 'বিভাগীয় প্রধান', 'Department Head', TRUE),
  ('FACULTY_MEMBER', 'শিক্ষক / অনুষদ সদস্য', 'Faculty Member', TRUE),
  ('LECTURER', 'প্রভাষক', 'Lecturer', TRUE),
  ('EXAM_CONTROLLER', 'পরীক্ষা নিয়ন্ত্রক', 'Examination Controller', TRUE),
  ('ADMISSION_OFFICER', 'ভর্তি কর্মকর্তা', 'Admission Officer', TRUE),
  ('ACCOUNTS_OFFICER', 'হিসাব কর্মকর্তা', 'Accounts Officer', TRUE),
  ('HR_OFFICER', 'এইচআর কর্মকর্তা', 'HR Officer', TRUE),
  ('LIBRARIAN', 'গ্রন্থাগারিক', 'Librarian', TRUE),
  ('HOSTEL_ADMIN', 'হোস্টেল প্রশাসক', 'Hostel Administrator', TRUE),
  ('TRANSPORT_ADMIN', 'পরিবহন প্রশাসক', 'Transport Administrator', TRUE),
  ('RESEARCH_OFFICER', 'গবেষণা কর্মকর্তা', 'Research Officer', TRUE),
  ('IT_ADMIN', 'আইটি প্রশাসক', 'IT Administrator', TRUE),
  ('STUDENT', 'শিক্ষার্থী', 'Student', TRUE),
  ('ALUMNI', 'প্রাক্তন শিক্ষার্থী', 'Alumni', TRUE),
  ('AUTHORIZED_STAFF', 'অনুমোদিত কর্মচারী', 'Authorized Staff', TRUE)
ON CONFLICT (code) DO NOTHING;

-- 2. System Modules Toggle Registry
INSERT INTO system_modules (code, name_bn, name_en, phase, is_enabled) VALUES
  ('website_cms', 'পাবলিক ওয়েবসাইট ও CMS', 'Public Website & CMS', 1, TRUE),
  ('identity_rbac', 'ব্যবহারকারী ও RBAC', 'Identity, RBAC & Audit', 1, TRUE),
  ('admission', 'ভর্তি ব্যবস্থাপনা (Unit A/B)', 'Admission Management', 2, TRUE),
  ('sis', 'শিক্ষার্থী তথ্য ব্যবস্থা (SIS)', 'Student Information System', 2, TRUE),
  ('academics', 'অনুষদ, বিভাগ ও একাডেমিক', 'Faculties, Depts & Academics', 2, TRUE),
  ('lms', 'লার্নিং ম্যানেজমেন্ট (LMS)', 'Learning Management System', 3, TRUE),
  ('examination', 'পরীক্ষা নিয়ন্ত্রণ ও ফলাফল', 'Examination & Results', 3, TRUE),
  ('certificates', 'ট্রান্সক্রিপ্ট ও সনদপত্র', 'Transcripts & Certificates', 3, TRUE),
  ('student_finance', 'শিক্ষার্থী ফি ও লেজার', 'Student Financial Management', 4, TRUE),
  ('accounts_erp', 'বিশ্ববিদ্যালয় হিসাব ও GL', 'University Accounts ERP', 4, TRUE),
  ('hrm_payroll', 'মানবসম্পদ ও পেরোল', 'HR & Payroll', 4, TRUE),
  ('procurement', 'প্রকিউরমেন্ট ও ইনভেন্টরি', 'Procurement & Inventory', 4, TRUE),
  ('library', 'গ্রন্থাগার ব্যবস্থাপনা', 'Library Management', 5, TRUE),
  ('hostel', 'হোস্টেল ব্যবস্থাপনা', 'Hostel Management', 5, TRUE),
  ('transport', 'পরিবহন ব্যবস্থাপনা', 'Transport Management', 5, TRUE),
  ('facilities', 'ক্যাম্পাস ফ্যাসিলিটিজ', 'Campus Facilities', 5, TRUE),
  ('student_services', 'শিক্ষার্থী সেবা ও অভিযোগ', 'Student Services & Tickets', 5, TRUE),
  ('research', 'গবেষণা ও প্রকাশনা', 'Research & Publication', 6, TRUE),
  ('scholarships', 'বৃত্তি ও আর্থিক সহায়তা', 'Scholarships & Financial Aid', 6, TRUE),
  ('alumni_career', 'অ্যালামনাই ও ক্যারিয়ার', 'Alumni & Career Portal', 6, TRUE),
  ('governance', 'শাসন ও প্রশাসন', 'Governance & File Tracking', 7, TRUE),
  ('communication', 'যোগাযোগ ও নোটিশ', 'Communication & Notices', 7, TRUE)
ON CONFLICT (code) DO NOTHING;

-- 3. Integration Adapters Registry (Honest AWAITING_CREDENTIALS defaults)
INSERT INTO integration_configs (provider_code, category, display_name, status, required_env_keys) VALUES
  ('SUPABASE_POSTGRES', 'Database & Auth', 'Supabase PostgreSQL & Auth', 'AWAITING_CREDENTIALS', '["SUPABASE_URL","SUPABASE_ANON_KEY","DATABASE_URL","DIRECT_URL"]'::jsonb),
  ('OBJECT_STORAGE', 'Storage', 'S3 / R2 / GCS Object Storage', 'AWAITING_CREDENTIALS', '["S3_ENDPOINT","S3_BUCKET","S3_ACCESS_KEY_ID","S3_SECRET_ACCESS_KEY"]'::jsonb),
  ('SSLCOMMERZ', 'Payments', 'SSLCommerz Payment Gateway', 'AWAITING_CREDENTIALS', '["SSLCOMMERZ_STORE_ID","SSLCOMMERZ_STORE_PASSWORD"]'::jsonb),
  ('BKASH', 'Payments', 'bKash Tokenized Checkout', 'AWAITING_CREDENTIALS', '["BKASH_APP_KEY","BKASH_APP_SECRET","BKASH_USERNAME","BKASH_PASSWORD"]'::jsonb),
  ('NAGAD', 'Payments', 'Nagad Payment Gateway', 'AWAITING_CREDENTIALS', '["NAGAD_MERCHANT_ID","NAGAD_MERCHANT_PRIVATE_KEY","NAGAD_PG_PUBLIC_KEY"]'::jsonb),
  ('BD_EDU_BOARD', 'Verification', 'Bangladesh Education Board Portal (CAPTCHA-safe)', 'AWAITING_CREDENTIALS', '["EDU_BOARD_COMPLIANCE_APPROVED"]'::jsonb),
  ('SMS_GATEWAY', 'Messaging', 'Bangladesh SMS Gateway (OTP & Alerts)', 'AWAITING_CREDENTIALS', '["SMS_API_URL","SMS_API_KEY","SMS_SENDER_ID"]'::jsonb),
  ('EMAIL_SMTP', 'Messaging', 'Transactional Email Provider', 'AWAITING_CREDENTIALS', '["SMTP_HOST","SMTP_USER","SMTP_PASS","EMAIL_FROM"]'::jsonb),
  ('BIOMETRIC', 'HR Hardware', 'Biometric Attendance Device Sync', 'AWAITING_CREDENTIALS', '["BIOMETRIC_DEVICE_API_URL","BIOMETRIC_DEVICE_API_KEY"]'::jsonb),
  ('PLAGIARISM', 'LMS', 'Assignment Plagiarism Checker', 'AWAITING_CREDENTIALS', '["PLAGIARISM_API_URL","PLAGIARISM_API_KEY"]'::jsonb),
  ('VIDEO_CONF', 'LMS', 'Video Conferencing Integration', 'AWAITING_CREDENTIALS', '["VIDEO_CONF_PROVIDER","VIDEO_CONF_API_KEY"]'::jsonb),
  ('GPS_TRACKING', 'Transport', 'Live Bus GPS Tracking (Optional)', 'AWAITING_CREDENTIALS', '["GPS_TRACKING_API_URL","GPS_TRACKING_API_KEY"]'::jsonb),
  ('QR_SIGNING', 'Documents', 'Document QR Verification Signing', 'AWAITING_CREDENTIALS', '["QR_SIGNING_SECRET"]'::jsonb)
ON CONFLICT (provider_code) DO NOTHING;

-- 4. Default Faculties
INSERT INTO faculties (code, name_bn, name_en) VALUES
  ('SCI_ENG', 'বিজ্ঞান ও প্রকৌশল অনুষদ', 'Faculty of Science & Engineering'),
  ('ARTS_HUM', 'কলা ও মানবিক অনুষদ', 'Faculty of Arts & Humanities'),
  ('SOC_SCI', 'সামাজিক বিজ্ঞান অনুষদ', 'Faculty of Social Sciences')
ON CONFLICT (code) DO NOTHING;

-- 5. Unit A (Science — 17 Departments, configurable seats) & Unit B (Humanities — 9 Departments = 690 Seats)
WITH f_sci AS (SELECT id FROM faculties WHERE code = 'SCI_ENG' LIMIT 1),
     f_hum AS (SELECT id FROM faculties WHERE code = 'ARTS_HUM' LIMIT 1)
INSERT INTO departments (faculty_id, code, name_bn, name_en, admission_unit_code, seat_capacity) VALUES
  -- Unit A (Science — seats set to 0 initially as configurable by admin)
  ((SELECT id FROM f_sci), 'PHY', 'পদার্থবিজ্ঞান', 'Physics', 'A', 0),
  ((SELECT id FROM f_sci), 'CHEM', 'রসায়ন', 'Chemistry', 'A', 0),
  ((SELECT id FROM f_sci), 'MATH', 'গণিত', 'Mathematics', 'A', 0),
  ((SELECT id FROM f_sci), 'STAT', 'পরিসংখ্যান', 'Statistics', 'A', 0),
  ((SELECT id FROM f_sci), 'ACCE', 'ফলিত রসায়ন ও কেমিক্যাল ইঞ্জিনিয়ারিং', 'Applied Chemistry & Chemical Engineering', 'A', 0),
  ((SELECT id FROM f_sci), 'FES', 'বন ও পরিবেশ বিজ্ঞান', 'Forestry & Environmental Sciences', 'A', 0),
  ((SELECT id FROM f_sci), 'ZOO', 'প্রাণিবিদ্যা', 'Zoology', 'A', 0),
  ((SELECT id FROM f_sci), 'BOT', 'উদ্ভিদবিদ্যা', 'Botany', 'A', 0),
  ((SELECT id FROM f_sci), 'GES', 'ভূগোল ও পরিবেশ অধ্যয়ন', 'Geography & Environmental Studies', 'A', 0),
  ((SELECT id FROM f_sci), 'BMB', 'প্রাণরসায়ন ও অণুপ্রাণ বিজ্ঞান', 'Biochemistry & Molecular Biology', 'A', 0),
  ((SELECT id FROM f_sci), 'MIC', 'অণুজীববিজ্ঞান', 'Microbiology', 'A', 0),
  ((SELECT id FROM f_sci), 'SOIL', 'মৃত্তিকা বিজ্ঞান', 'Soil Science', 'A', 0),
  ((SELECT id FROM f_sci), 'GEB', 'জেনেটিক ইঞ্জিনিয়ারিং ও বায়োটেকনোলজি', 'Genetic Engineering & Biotechnology', 'A', 0),
  ((SELECT id FROM f_sci), 'PSY', 'মনোবিজ্ঞান', 'Psychology', 'A', 0),
  ((SELECT id FROM f_sci), 'PHARM', 'ফার্মেসি', 'Pharmacy', 'A', 0),
  ((SELECT id FROM f_sci), 'CSE', 'কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং', 'Computer Science & Engineering (CSE)', 'A', 0),
  ((SELECT id FROM f_sci), 'EEE', 'ইলেকট্রিক্যাল অ্যান্ড ইলেকট্রনিক ইঞ্জিনিয়ারিং', 'Electrical & Electronic Engineering (EEE)', 'A', 0),
  -- Unit B (Humanities — Exact total 690 seats)
  ((SELECT id FROM f_hum), 'BAN', 'বাংলা', 'Bangla', 'B', 100),
  ((SELECT id FROM f_hum), 'ENG', 'ইংরেজি', 'English', 'B', 80),
  ((SELECT id FROM f_hum), 'HIST', 'ইতিহাস', 'History', 'B', 100),
  ((SELECT id FROM f_hum), 'PHIL', 'দর্শন', 'Philosophy', 'B', 100),
  ((SELECT id FROM f_hum), 'IHC', 'ইসলামের ইতিহাস ও সংস্কৃতি', 'Islamic History & Culture', 'B', 100),
  ((SELECT id FROM f_hum), 'LING', 'ভাষাবিজ্ঞান', 'Linguistics', 'B', 40),
  ((SELECT id FROM f_hum), 'PERS', 'ফারসি ভাষা ও সাহিত্য', 'Persian Language & Literature', 'B', 40),
  ((SELECT id FROM f_hum), 'SANS', 'সংস্কৃত', 'Sanskrit', 'B', 60),
  ((SELECT id FROM f_hum), 'BDS', 'বাংলাদেশ স্টাডিজ', 'Bangladesh Studies', 'B', 70)
ON CONFLICT (code) DO NOTHING;

-- 6. Default UGC Bangladesh 4.00 Grading Scale
INSERT INTO grading_scales (code, name, max_gpa, is_default)
VALUES ('UGC_BD_4_0', 'UGC Bangladesh Uniform Grading Scale (4.00)', 4.00, TRUE)
ON CONFLICT (code) DO NOTHING;

WITH s AS (SELECT id FROM grading_scales WHERE code = 'UGC_BD_4_0' LIMIT 1)
INSERT INTO grading_scale_bands (scale_id, min_marks, max_marks, letter_grade, grade_point, remarks) VALUES
  ((SELECT id FROM s), 80, 100, 'A+', 4.00, 'Outstanding'),
  ((SELECT id FROM s), 75, 79.99, 'A', 3.75, 'Excellent'),
  ((SELECT id FROM s), 70, 74.99, 'A-', 3.50, 'Very Good'),
  ((SELECT id FROM s), 65, 69.99, 'B+', 3.25, 'Good'),
  ((SELECT id FROM s), 60, 64.99, 'B', 3.00, 'Satisfactory'),
  ((SELECT id FROM s), 55, 59.99, 'B-', 2.75, 'Above Average'),
  ((SELECT id FROM s), 50, 54.99, 'C+', 2.50, 'Average'),
  ((SELECT id FROM s), 45, 49.99, 'C', 2.25, 'Below Average'),
  ((SELECT id FROM s), 40, 44.99, 'D', 2.00, 'Pass'),
  ((SELECT id FROM s), 0, 39.99, 'F', 0.00, 'Fail')
ON CONFLICT (scale_id, letter_grade) DO NOTHING;

-- 7. Fee Heads (BDT)
INSERT INTO fee_heads (code, name_bn, name_en, gl_account_code) VALUES
  ('ADMISSION', 'ভর্তি ফি', 'Admission Fee', '4101'),
  ('SEMESTER', 'সেমিস্টার ফি', 'Semester Fee', '4102'),
  ('TUITION', 'টিউশন ফি', 'Tuition Fee', '4103'),
  ('REGISTRATION', 'রেজিস্ট্রেশন ফি', 'Registration Fee', '4104'),
  ('EXAM', 'পরীক্ষার ফি', 'Examination Fee', '4105'),
  ('LAB', 'ল্যাবরেটরি ফি', 'Laboratory Fee', '4106'),
  ('LIBRARY', 'গ্রন্থাগার ফি', 'Library Fee', '4107'),
  ('HOSTEL', 'হোস্টেল ফি', 'Hostel Fee', '4108'),
  ('TRANSPORT', 'পরিবহন ফি', 'Transport Fee', '4109'),
  ('FINE', 'জরিমানা', 'Late / Overdue Fine', '4110')
ON CONFLICT (code) DO NOTHING;

-- 8. Chart of Accounts Starter Tree
INSERT INTO chart_of_accounts (code, name_bn, name_en, account_type) VALUES
  ('1000', 'সম্পদসমূহ', 'Assets', 'ASSET'),
  ('1101', 'হাতে নগদ', 'Cash in Hand', 'ASSET'),
  ('1102', 'ব্যাংক হিসাব', 'Bank Accounts', 'ASSET'),
  ('1201', 'প্রাপ্য শিক্ষার্থী ফি', 'Student Tuition Receivable', 'ASSET'),
  ('2000', 'দায়সমূহ', 'Liabilities', 'LIABILITY'),
  ('2101', 'প্রদেয় হিসাব', 'Accounts Payable', 'LIABILITY'),
  ('2102', 'প্রভিডেন্ট ফান্ড দায়', 'Provident Fund Payable', 'LIABILITY'),
  ('3000', 'তহবিল / ইকুইটি', 'University General Fund', 'EQUITY'),
  ('4000', 'আয়সমূহ', 'Income', 'INCOME'),
  ('4101', 'ভর্তি আবেদন ও ভর্তি ফি আয়', 'Admission Fee Income', 'INCOME'),
  ('4103', 'টিউশন ও সেমিস্টার ফি আয়', 'Tuition & Semester Income', 'INCOME'),
  ('4201', 'অনুদান ও গবেষণা তহবিল', 'Grants & Research Funding', 'INCOME'),
  ('5000', 'ব্যয়সমূহ', 'Expenses', 'EXPENSE'),
  ('5101', 'বেতন ও ভাতা ব্যয়', 'Salaries & Allowances Expense', 'EXPENSE'),
  ('5201', 'গবেষণা ও ল্যাব পরিচালনা ব্যয়', 'Research & Lab Expense', 'EXPENSE'),
  ('5301', 'পরিবহন, জ্বালানি ও রক্ষণাবেক্ষণ', 'Transport, Fuel & Maintenance', 'EXPENSE')
ON CONFLICT (code) DO NOTHING;
