/**
 * University of Gaibandha (গাইবান্ধা বিশ্ববিদ্যালয়)
 * Shared Domain Definitions & Pure Business Logic Calculators
 * Used identically by Express API routes and React frontend.
 */

export type Lang = 'bn' | 'en';

export type AcademicGroup = 'SCIENCE' | 'HUMANITIES' | 'BUSINESS_STUDIES';

export type PermissionAction =
  | 'VIEW'
  | 'CREATE'
  | 'EDIT'
  | 'DELETE'
  | 'APPROVE'
  | 'PUBLISH'
  | 'EXPORT'
  | 'MANAGE_SETTINGS';

export interface PublicPageItem {
  id: number;
  slug: string;
  group: 'ABOUT' | 'LEADERSHIP' | 'ACADEMICS' | 'ADMISSION' | 'RESEARCH' | 'CAMPUS' | 'MEDIA' | 'INFO';
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  requiresCmsContent: boolean;
}

export interface ErpModuleDef {
  code: string;
  nameBn: string;
  nameEn: string;
  phase: number;
  defaultEnabled: boolean;
  descriptionBn: string;
  descriptionEn: string;
  primaryTable: string;
}

export interface RoleDef {
  code: string;
  nameBn: string;
  nameEn: string;
  scope: 'UNIVERSITY' | 'FACULTY' | 'DEPARTMENT' | 'SELF';
  summaryBn: string;
  summaryEn: string;
}

export interface UnitDepartmentDef {
  code: string;
  nameBn: string;
  nameEn: string;
  unit: 'A' | 'B';
  seats: number | null; // null = configurable by admin (Unit A)
}

export interface IntegrationDef {
  providerCode: string;
  category: string;
  displayName: string;
  purposeBn: string;
  purposeEn: string;
  requiredEnvKeys: string[];
  setupNoteBn: string;
  setupNoteEn: string;
}

export interface SchemaDomainDef {
  id: string;
  titleBn: string;
  titleEn: string;
  tables: {
    name: string;
    keyFields: string;
    constraints: string;
    purpose: string;
  }[];
}

export const PERMISSION_ACTIONS: PermissionAction[] = [
  'VIEW',
  'CREATE',
  'EDIT',
  'DELETE',
  'APPROVE',
  'PUBLISH',
  'EXPORT',
  'MANAGE_SETTINGS',
];

export const PUBLIC_PAGES: PublicPageItem[] = [
  { id: 1, slug: 'home', group: 'INFO', titleBn: 'হোমপেজ', titleEn: 'Homepage', summaryBn: 'বিশ্ববিদ্যালয়ের মূল পরিচিতি, নোটিশ ও দ্রুত লিংক', summaryEn: 'Primary university overview, notices, and quick access', requiresCmsContent: true },
  { id: 2, slug: 'about', group: 'ABOUT', titleBn: 'বিশ্ববিদ্যালয় সম্পর্কে', titleEn: 'About University', summaryBn: 'গাইবান্ধা বিশ্ববিদ্যালয়ের পরিচিতি ও লক্ষ্য', summaryEn: 'Institutional profile and core charter overview', requiresCmsContent: true },
  { id: 3, slug: 'history', group: 'ABOUT', titleBn: 'বিশ্ববিদ্যালয়ের ইতিহাস', titleEn: 'University History', summaryBn: 'প্রতিষ্ঠাকালীন পটভূমি ও ধারাবাহিকতা', summaryEn: 'Founding timeline and institutional milestones', requiresCmsContent: true },
  { id: 4, slug: 'mission-vision', group: 'ABOUT', titleBn: 'মিশন ও ভিশন', titleEn: 'Mission and Vision', summaryBn: 'শিক্ষা, গবেষণা ও জনকল্যাণমূলক লক্ষ্যমাত্রা', summaryEn: 'Teaching, research, and public service mandate', requiresCmsContent: true },
  { id: 5, slug: 'chancellor-vc', group: 'LEADERSHIP', titleBn: 'আচার্য ও উপাচার্য', titleEn: 'Chancellor and Vice-Chancellor', summaryBn: 'CMS-পরিচালিত নেতৃত্ব প্রোফাইল ও বার্তা', summaryEn: 'CMS-managed leadership profiles and messages', requiresCmsContent: true },
  { id: 6, slug: 'pro-vc', group: 'LEADERSHIP', titleBn: 'উপ-উপাচার্য', titleEn: 'Pro-Vice-Chancellor', summaryBn: 'একাডেমিক ও প্রশাসনিক তদারকি দপ্তর', summaryEn: 'Office of the Pro-Vice-Chancellor', requiresCmsContent: true },
  { id: 7, slug: 'treasurer', group: 'LEADERSHIP', titleBn: 'কোষাধ্যক্ষ', titleEn: 'Treasurer', summaryBn: 'আর্থিক নীতি ও বাজেট দপ্তর', summaryEn: 'Office of the Treasurer', requiresCmsContent: true },
  { id: 8, slug: 'registrar', group: 'LEADERSHIP', titleBn: 'রেজিস্ট্রার', titleEn: 'Registrar', summaryBn: 'কেন্দ্রীয় প্রশাসন ও নথি সংরক্ষণ দপ্তর', summaryEn: 'Office of the Registrar', requiresCmsContent: true },
  { id: 9, slug: 'administration', group: 'LEADERSHIP', titleBn: 'বিশ্ববিদ্যালয় প্রশাসন', titleEn: 'University Administration', summaryBn: 'সিন্ডিকেট, একাডেমিক কাউন্সিল ও দপ্তর কাঠামো', summaryEn: 'Syndicate, Academic Council, and administrative offices', requiresCmsContent: true },
  { id: 10, slug: 'faculties', group: 'ACADEMICS', titleBn: 'অনুষদসমূহ', titleEn: 'Faculties', summaryBn: 'অনুষদভিত্তিক কাঠামো ও ডিন দপ্তর', summaryEn: 'Academic faculties and dean offices', requiresCmsContent: false },
  { id: 11, slug: 'departments', group: 'ACADEMICS', titleBn: 'বিভাগসমূহ', titleEn: 'Departments', summaryBn: 'ইউনিট A (১৭) ও ইউনিট B (৯) বিভাগ তালিকা', summaryEn: 'Unit A (17) and Unit B (9) department catalog', requiresCmsContent: false },
  { id: 12, slug: 'programs', group: 'ACADEMICS', titleBn: 'একাডেমিক প্রোগ্রাম', titleEn: 'Academic Programs', summaryBn: 'স্নাতক, স্নাতকোত্তর ও গবেষণা প্রোগ্রাম', summaryEn: 'Undergraduate, graduate, and research programs', requiresCmsContent: true },
  { id: 13, slug: 'admission', group: 'ADMISSION', titleBn: 'ভর্তি পোর্টাল', titleEn: 'Admission', summaryBn: 'যোগ্যতা যাচাই, ইউনিট নির্বাচন ও আবেদন', summaryEn: 'Eligibility check, unit selection, and applications', requiresCmsContent: false },
  { id: 14, slug: 'admission-circular', group: 'ADMISSION', titleBn: 'ভর্তি বিজ্ঞপ্তি', titleEn: 'Admission Circular', summaryBn: 'ইউনিট, আসন, পরীক্ষা কেন্দ্র ও নির্দেশিকা', summaryEn: 'Units, seats, exam centers, and official rules', requiresCmsContent: true },
  { id: 15, slug: 'academic-calendar', group: 'ACADEMICS', titleBn: 'একাডেমিক ক্যালেন্ডার', titleEn: 'Academic Calendar', summaryBn: 'সেমিস্টার, ক্লাস ও পরীক্ষার সময়সূচি', summaryEn: 'Semester dates, registration, and exam windows', requiresCmsContent: true },
  { id: 16, slug: 'exam-notices', group: 'ADMISSION', titleBn: 'পরীক্ষার নোটিশ', titleEn: 'Examination Notices', summaryBn: 'রুটিন, আসন বিন্যাস ও নিয়ন্ত্রক দপ্তরের ঘোষণা', summaryEn: 'Exam routines, seat plans, and controller notices', requiresCmsContent: true },
  { id: 17, slug: 'results', group: 'ADMISSION', titleBn: 'ফলাফল', titleEn: 'Results', summaryBn: 'অনুমোদিত ভর্তি ও সেমিস্টার ফলাফল অনুসন্ধান', summaryEn: 'Published admission and semester results lookup', requiresCmsContent: true },
  { id: 18, slug: 'research', group: 'RESEARCH', titleBn: 'গবেষণা ও প্রকাশনা', titleEn: 'Research and Publications', summaryBn: 'চলমান গবেষণা প্রকল্প ও DOI তালিকা', summaryEn: 'Active research projects and DOI registry', requiresCmsContent: true },
  { id: 19, slug: 'journals', group: 'RESEARCH', titleBn: 'জার্নালসমূহ', titleEn: 'Journals', summaryBn: 'বিশ্ববিদ্যালয় প্রকাশিত একাডেমিক জার্নাল', summaryEn: 'University peer-reviewed journals', requiresCmsContent: true },
  { id: 20, slug: 'library', group: 'CAMPUS', titleBn: 'গ্রন্থাগার', titleEn: 'Library', summaryBn: 'কেন্দ্রীয় গ্রন্থাগার ক্যাটালগ ও সেবা', summaryEn: 'Central library catalog and member services', requiresCmsContent: true },
  { id: 21, slug: 'facilities', group: 'CAMPUS', titleBn: 'ক্যাম্পাস ফ্যাসিলিটিজ', titleEn: 'Campus Facilities', summaryBn: 'ল্যাব, অডিটোরিয়াম, মেডিকেল ও ক্রীড়া সুবিধা', summaryEn: 'Labs, auditorium, medical center, and sports', requiresCmsContent: true },
  { id: 22, slug: 'student-services', group: 'CAMPUS', titleBn: 'শিক্ষার্থী সেবা', titleEn: 'Student Services', summaryBn: 'সনদ, ট্রান্সক্রিপ্ট ও টিকেট-ভিত্তিক সহায়তা', summaryEn: 'Certificates, transcripts, and ticketed help desk', requiresCmsContent: true },
  { id: 23, slug: 'scholarships', group: 'CAMPUS', titleBn: 'বৃত্তি ও আর্থিক সহায়তা', titleEn: 'Scholarships', summaryBn: 'মেধা, প্রয়োজন ও গবেষণা বৃত্তির তথ্য', summaryEn: 'Merit, need-based, and research scholarships', requiresCmsContent: true },
  { id: 24, slug: 'careers', group: 'INFO', titleBn: 'ক্যারিয়ার ও নিয়োগ', titleEn: 'Career Opportunities', summaryBn: 'নিয়োগ বিজ্ঞপ্তি ও ইন্টার্নশিপ সুযোগ', summaryEn: 'University job circulars and internships', requiresCmsContent: true },
  { id: 25, slug: 'faculty-directory', group: 'ACADEMICS', titleBn: 'শিক্ষক ডিরেক্টরি', titleEn: 'Faculty Directory', summaryBn: 'বিভাগভিত্তিক শিক্ষক তালিকা (Supabase-চালিত)', summaryEn: 'Department-wise faculty profiles (DB-backed)', requiresCmsContent: true },
  { id: 26, slug: 'staff-directory', group: 'INFO', titleBn: 'কর্মকর্তা-কর্মচারী ডিরেক্টরি', titleEn: 'Staff Directory', summaryBn: 'প্রশাসনিক ও কারিগরি জনবল তালিকা', summaryEn: 'Administrative and technical staff directory', requiresCmsContent: true },
  { id: 27, slug: 'news-events', group: 'MEDIA', titleBn: 'সংবাদ ও ইভেন্ট', titleEn: 'News and Events', summaryBn: 'সেমিনার, কর্মশালা ও ক্যাম্পাস সংবাদ', summaryEn: 'Seminars, workshops, and campus updates', requiresCmsContent: true },
  { id: 28, slug: 'notices', group: 'MEDIA', titleBn: 'নোটিশ বোর্ড', titleEn: 'Notice Board', summaryBn: 'প্রাতিষ্ঠানিক ও বিভাগীয় সর্বশেষ বিজ্ঞপ্তি', summaryEn: 'Official university and department notices', requiresCmsContent: true },
  { id: 29, slug: 'photo-gallery', group: 'MEDIA', titleBn: 'ফটো গ্যালারি', titleEn: 'Photo Gallery', summaryBn: 'ক্যাম্পাস ও অনুষ্ঠানের স্থিরচিত্র', summaryEn: 'Campus and event photography archive', requiresCmsContent: true },
  { id: 30, slug: 'video-gallery', group: 'MEDIA', titleBn: 'ভিডিও গ্যালারি', titleEn: 'Video Gallery', summaryBn: 'লেকচার ও আয়োজনের ভিডিও সংগ্রহ', summaryEn: 'Recorded lectures and campus events', requiresCmsContent: true },
  { id: 31, slug: 'contact', group: 'INFO', titleBn: 'যোগাযোগ', titleEn: 'Contact', summaryBn: 'দপ্তরভিত্তিক ঠিকানা ও যোগাযোগ তথ্য', summaryEn: 'Institutional office directory and location', requiresCmsContent: true },
  { id: 32, slug: 'faq', group: 'INFO', titleBn: 'সাধারণ জিজ্ঞাসা', titleEn: 'Frequently Asked Questions', summaryBn: 'ভর্তি, পরীক্ষা ও একাডেমিক প্রশ্নোত্তর', summaryEn: 'Admissions, examination, and academic FAQs', requiresCmsContent: true },
];

export const UNIT_A_DEPARTMENTS: UnitDepartmentDef[] = [
  { code: 'PHY', nameBn: 'পদার্থবিজ্ঞান', nameEn: 'Physics', unit: 'A', seats: null },
  { code: 'CHEM', nameBn: 'রসায়ন', nameEn: 'Chemistry', unit: 'A', seats: null },
  { code: 'MATH', nameBn: 'গণিত', nameEn: 'Mathematics', unit: 'A', seats: null },
  { code: 'STAT', nameBn: 'পরিসংখ্যান', nameEn: 'Statistics', unit: 'A', seats: null },
  { code: 'ACCE', nameBn: 'ফলিত রসায়ন ও কেমিক্যাল ইঞ্জিনিয়ারিং', nameEn: 'Applied Chemistry & Chemical Engineering', unit: 'A', seats: null },
  { code: 'FES', nameBn: 'বন ও পরিবেশ বিজ্ঞান', nameEn: 'Forestry & Environmental Sciences', unit: 'A', seats: null },
  { code: 'ZOO', nameBn: 'প্রাণিবিদ্যা', nameEn: 'Zoology', unit: 'A', seats: null },
  { code: 'BOT', nameBn: 'উদ্ভিদবিদ্যা', nameEn: 'Botany', unit: 'A', seats: null },
  { code: 'GES', nameBn: 'ভূগোল ও পরিবেশ অধ্যয়ন', nameEn: 'Geography & Environmental Studies', unit: 'A', seats: null },
  { code: 'BMB', nameBn: 'প্রাণরসায়ন ও অণুপ্রাণ বিজ্ঞান', nameEn: 'Biochemistry & Molecular Biology', unit: 'A', seats: null },
  { code: 'MIC', nameBn: 'অণুজীববিজ্ঞান', nameEn: 'Microbiology', unit: 'A', seats: null },
  { code: 'SOIL', nameBn: 'মৃত্তিকা বিজ্ঞান', nameEn: 'Soil Science', unit: 'A', seats: null },
  { code: 'GEB', nameBn: 'জেনেটিক ইঞ্জিনিয়ারিং ও বায়োটেকনোলজি', nameEn: 'Genetic Engineering & Biotechnology', unit: 'A', seats: null },
  { code: 'PSY', nameBn: 'মনোবিজ্ঞান', nameEn: 'Psychology', unit: 'A', seats: null },
  { code: 'PHARM', nameBn: 'ফার্মেসি', nameEn: 'Pharmacy', unit: 'A', seats: null },
  { code: 'CSE', nameBn: 'কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং (CSE)', nameEn: 'Computer Science & Engineering (CSE)', unit: 'A', seats: null },
  { code: 'EEE', nameBn: 'ইলেকট্রিক্যাল অ্যান্ড ইলেকট্রনিক ইঞ্জিনিয়ারিং (EEE)', nameEn: 'Electrical & Electronic Engineering (EEE)', unit: 'A', seats: null },
];

export const UNIT_B_DEPARTMENTS: UnitDepartmentDef[] = [
  { code: 'BAN', nameBn: 'বাংলা', nameEn: 'Bangla', unit: 'B', seats: 100 },
  { code: 'ENG', nameBn: 'ইংরেজি', nameEn: 'English', unit: 'B', seats: 80 },
  { code: 'HIST', nameBn: 'ইতিহাস', nameEn: 'History', unit: 'B', seats: 100 },
  { code: 'PHIL', nameBn: 'দর্শন', nameEn: 'Philosophy', unit: 'B', seats: 100 },
  { code: 'IHC', nameBn: 'ইসলামের ইতিহাস ও সংস্কৃতি', nameEn: 'Islamic History & Culture', unit: 'B', seats: 100 },
  { code: 'LING', nameBn: 'ভাষাবিজ্ঞান', nameEn: 'Linguistics', unit: 'B', seats: 40 },
  { code: 'PERS', nameBn: 'ফারসি ভাষা ও সাহিত্য', nameEn: 'Persian Language & Literature', unit: 'B', seats: 40 },
  { code: 'SANS', nameBn: 'সংস্কৃত', nameEn: 'Sanskrit', unit: 'B', seats: 60 },
  { code: 'BDS', nameBn: 'বাংলাদেশ স্টাডিজ', nameEn: 'Bangladesh Studies', unit: 'B', seats: 70 },
];

export const UNIT_B_TOTAL_SEATS = UNIT_B_DEPARTMENTS.reduce((sum, d) => sum + (d.seats ?? 0), 0); // 690

export const EXAM_CENTERS = [
  { code: 'DHK', nameBn: 'ঢাকা', nameEn: 'Dhaka' },
  { code: 'RAJ', nameBn: 'রাজশাহী', nameEn: 'Rajshahi' },
  { code: 'RNG', nameBn: 'রংপুর', nameEn: 'Rangpur' },
];

export const ADMISSION_ELIGIBILITY_RULES: Record<AcademicGroup, { minSscGpa: number; minHscGpa: number; labelBn: string; labelEn: string }> = {
  SCIENCE: { minSscGpa: 3.0, minHscGpa: 3.0, labelBn: 'বিজ্ঞান', labelEn: 'Science' },
  HUMANITIES: { minSscGpa: 2.5, minHscGpa: 2.5, labelBn: 'মানবিক', labelEn: 'Humanities' },
  BUSINESS_STUDIES: { minSscGpa: 3.0, minHscGpa: 3.0, labelBn: 'ব্যবসায় শিক্ষা', labelEn: 'Business Studies' },
};

export interface EligibilityInput {
  currentYear?: number;
  sscGroup: AcademicGroup;
  sscGpa: number;
  sscYear: number;
  hscGroup: AcademicGroup;
  hscGpa: number;
  hscYear: number;
}

export interface EligibilityResult {
  eligible: boolean;
  allowedYearMin: number;
  allowedYearMax: number;
  checks: {
    key: string;
    passed: boolean;
    labelBn: string;
    labelEn: string;
    detailBn: string;
    detailEn: string;
  }[];
  eligibleUnits: ('A' | 'B')[];
}

export function evaluateAdmissionEligibility(input: EligibilityInput): EligibilityResult {
  const maxYear = input.currentYear ?? new Date().getFullYear();
  const minYear = maxYear - 2;
  const sscRule = ADMISSION_ELIGIBILITY_RULES[input.sscGroup];
  const hscRule = ADMISSION_ELIGIBILITY_RULES[input.hscGroup];

  const hscYearOk = input.hscYear >= minYear && input.hscYear <= maxYear;
  const sscYearOk = input.sscYear <= input.hscYear - 2 && input.sscYear >= minYear - 4;
  const sscGpaOk = input.sscGpa >= sscRule.minSscGpa && input.sscGpa <= 5.0;
  const hscGpaOk = input.hscGpa >= hscRule.minHscGpa && input.hscGpa <= 5.0;

  const eligible = hscYearOk && sscYearOk && sscGpaOk && hscGpaOk;
  const eligibleUnits: ('A' | 'B')[] = [];
  if (eligible) {
    if (input.hscGroup === 'SCIENCE') {
      eligibleUnits.push('A');
    }
    eligibleUnits.push('B');
  }

  return {
    eligible,
    allowedYearMin: minYear,
    allowedYearMax: maxYear,
    eligibleUnits,
    checks: [
      {
        key: 'hsc_year',
        passed: hscYearOk,
        labelBn: 'এইচএসসি পাসের বছর',
        labelEn: 'HSC Passing Year',
        detailBn: `অনুমোদিত বছর: ${minYear}–${maxYear} (প্রদত্ত: ${input.hscYear})`,
        detailEn: `Allowed window: ${minYear}–${maxYear} (entered: ${input.hscYear})`,
      },
      {
        key: 'ssc_year',
        passed: sscYearOk,
        labelBn: 'এসএসসি ও এইচএসসি ব্যবধান',
        labelEn: 'SSC to HSC Gap Check',
        detailBn: sscYearOk ? `এসএসসি ${input.sscYear} ও এইচএসসি ${input.hscYear} সামঞ্জস্যপূর্ণ` : `এসএসসি বছর অবশ্যই এইচএসসির অন্তত ২ বছর আগে হতে হবে`,
        detailEn: sscYearOk ? `SSC ${input.sscYear} and HSC ${input.hscYear} are valid` : `SSC year must be at least 2 years before HSC`,
      },
      {
        key: 'ssc_gpa',
        passed: sscGpaOk,
        labelBn: 'এসএসসি জিপিএ (আলাদাভাবে যাচাইকৃত)',
        labelEn: 'SSC GPA (Checked Separately)',
        detailBn: `${sscRule.labelBn}: ন্যূনতম ${sscRule.minSscGpa.toFixed(2)} (প্রদত্ত: ${input.sscGpa.toFixed(2)})`,
        detailEn: `${sscRule.labelEn}: min ${sscRule.minSscGpa.toFixed(2)} (entered: ${input.sscGpa.toFixed(2)})`,
      },
      {
        key: 'hsc_gpa',
        passed: hscGpaOk,
        labelBn: 'এইচএসসি জিপিএ (আলাদাভাবে যাচাইকৃত)',
        labelEn: 'HSC GPA (Checked Separately)',
        detailBn: `${hscRule.labelBn}: ন্যূনতম ${hscRule.minHscGpa.toFixed(2)} (প্রদত্ত: ${input.hscGpa.toFixed(2)})`,
        detailEn: `${hscRule.labelEn}: min ${hscRule.minHscGpa.toFixed(2)} (entered: ${input.hscGpa.toFixed(2)})`,
      },
    ],
  };
}

export const ERP_MODULES: ErpModuleDef[] = [
  { code: 'website_cms', nameBn: 'পাবলিক ওয়েবসাইট ও CMS', nameEn: 'Public Website & CMS', phase: 1, defaultEnabled: true, descriptionBn: '৩২টি দ্বিভাষিক পেজ, মেনু, ব্যানার, SEO ও নোটিশ প্রকাশনা', descriptionEn: '32 bilingual pages, menus, banners, SEO, and scheduled notices', primaryTable: 'cms_pages' },
  { code: 'identity_rbac', nameBn: 'ব্যবহারকারী, RBAC ও অডিট', nameEn: 'Identity, RBAC & Audit', phase: 1, defaultEnabled: true, descriptionBn: '২১টি রোল, ৮টি পারমিশন, ডিপার্টমেন্ট স্কোপ ও অডিট লগ', descriptionEn: '21 roles, 8 permissions, department scope, and append-only audit logs', primaryTable: 'user_roles' },
  { code: 'admission', nameBn: 'ভর্তি ব্যবস্থাপনা (Unit A/B)', nameEn: 'Admission Management', phase: 2, defaultEnabled: true, descriptionBn: 'ইউনিট A (১৭), ইউনিট B (৬৯০ আসন), যোগ্যতা যাচাই ও পেমেন্ট লক', descriptionEn: 'Unit A (17 depts), Unit B (690 seats), eligibility engine, and payment lock', primaryTable: 'admission_applications' },
  { code: 'sis', nameBn: 'শিক্ষার্থী তথ্য ব্যবস্থা (SIS)', nameEn: 'Student Information System', phase: 2, defaultEnabled: true, descriptionBn: 'স্থায়ী আইডি ও ৯-ধাপের শিক্ষার্থী লাইফসাইকেল', descriptionEn: 'Permanent ID and 9-stage student lifecycle tracking', primaryTable: 'students' },
  { code: 'academics', nameBn: 'অনুষদ, বিভাগ ও একাডেমিক', nameEn: 'Faculties & Academics', phase: 2, defaultEnabled: true, descriptionBn: 'সেশন, সেমিস্টার, কোর্স, রুটিন কনফ্লিক্ট ও হাজিরা', descriptionEn: 'Sessions, semesters, courses, routine conflict detector, and attendance', primaryTable: 'course_sections' },
  { code: 'lms', nameBn: 'লার্নিং ম্যানেজমেন্ট (LMS)', nameEn: 'Learning Management System', phase: 3, defaultEnabled: true, descriptionBn: 'লেকচার নোট, অ্যাসাইনমেন্ট, কুইজ ও প্রশ্নব্যাংক', descriptionEn: 'Lecture materials, assignments, quizzes, and question banks', primaryTable: 'lms_materials' },
  { code: 'examination', nameBn: 'পরীক্ষা নিয়ন্ত্রণ ও ফলাফল', nameEn: 'Examination Controller', phase: 3, defaultEnabled: true, descriptionBn: 'সিট প্ল্যান, মার্কস এন্ট্রি, অনুমোদন ও GPA/CGPA', descriptionEn: 'Seat plans, marks workflow, approvals, and GPA/CGPA calculation', primaryTable: 'exam_marks' },
  { code: 'certificates', nameBn: 'ট্রান্সক্রিপ্ট ও সনদপত্র', nameEn: 'Transcripts & Certificates', phase: 3, defaultEnabled: true, descriptionBn: '১১ ধরনের A4 বাংলা PDF ও QR ভেরিফিকেশন সিরিয়াল', descriptionEn: '11 A4 Unicode document templates with QR verification serials', primaryTable: 'issued_documents' },
  { code: 'student_finance', nameBn: 'শিক্ষার্থী ফি ও লেজার', nameEn: 'Student Finance (BDT)', phase: 4, defaultEnabled: true, descriptionBn: 'টিউশন ফি, ওয়েভার, কিস্তি ও গেটওয়ে পেমেন্ট রিসিপ্ট', descriptionEn: 'Fee ledger, waivers, installments, and verified receipts in BDT', primaryTable: 'student_invoices' },
  { code: 'accounts_erp', nameBn: 'বিশ্ববিদ্যালয় হিসাব ও GL', nameEn: 'Accounts & General Ledger', phase: 4, defaultEnabled: true, descriptionBn: 'চার্ট অব অ্যাকাউন্টস, ডাবল-এন্ট্রি ভাউচার ও বাজেট', descriptionEn: 'Chart of Accounts, double-entry vouchers, trial balance, and budgets', primaryTable: 'journal_entries' },
  { code: 'hrm_payroll', nameBn: 'মানবসম্পদ ও পেরোল', nameEn: 'HRM & Payroll', phase: 4, defaultEnabled: true, descriptionBn: 'নিয়োগ, ছুটি, হাজিরা, বেতন কাঠামো ও পে-স্লিপ', descriptionEn: 'Employees, recruitment, leave, attendance, and BDT payroll', primaryTable: 'employees' },
  { code: 'procurement', nameBn: 'প্রকিউরমেন্ট ও ইনভেন্টরি', nameEn: 'Procurement & Inventory', phase: 4, defaultEnabled: true, descriptionBn: 'ক্রয় প্রস্তাব, PO, GRN, স্টক ও সম্পদ রেজিস্ট্রি', descriptionEn: 'Purchase requests, POs, goods receipt, and asset register', primaryTable: 'inventory_assets' },
  { code: 'library', nameBn: 'গ্রন্থাগার ব্যবস্থাপনা', nameEn: 'Library Management', phase: 5, defaultEnabled: true, descriptionBn: 'বই ক্যাটালগ, ISBN/QR, ইস্যু, রিনিউ ও জরিমানা', descriptionEn: 'Catalog, ISBN/QR, loans, renewals, reservations, and fines', primaryTable: 'library_items' },
  { code: 'hostel', nameBn: 'হোস্টেল ব্যবস্থাপনা', nameEn: 'Hostel Management', phase: 5, defaultEnabled: true, descriptionBn: 'ভবন, রুম, বেড বরাদ্দ, ওয়েটিং লিস্ট ও ক্লিয়ারেন্স', descriptionEn: 'Buildings, rooms, bed allotment, waiting list, and clearance', primaryTable: 'hostels' },
  { code: 'transport', nameBn: 'পরিবহন ব্যবস্থাপনা', nameEn: 'Transport Management', phase: 5, defaultEnabled: true, descriptionBn: 'বাস, চালক, রুট, সিট বরাদ্দ ও জ্বালানি হিসাব', descriptionEn: 'Vehicles, drivers, routes, seat allocation, and fuel logs', primaryTable: 'transport_routes' },
  { code: 'facilities', nameBn: 'ক্যাম্পাস ফ্যাসিলিটিজ', nameEn: 'Campus Facilities', phase: 5, defaultEnabled: true, descriptionBn: 'অডিটোরিয়াম বুকিং, মেইনটেন্যান্স ও নিরাপত্তা রিপোর্ট', descriptionEn: 'Auditorium/lab booking, utilities, maintenance, and incidents', primaryTable: 'facility_bookings' },
  { code: 'student_services', nameBn: 'শিক্ষার্থী সেবা ও অভিযোগ', nameEn: 'Student Services & Tickets', phase: 5, defaultEnabled: true, descriptionBn: 'ইউনিক টিকেট আইডি, আপিল, রিচেক ও হেল্প ডেস্ক', descriptionEn: 'Unique ticket workflow for appeals, rechecks, and help desk', primaryTable: 'service_tickets' },
  { code: 'research', nameBn: 'গবেষণা ও প্রকাশনা', nameEn: 'Research & Publication', phase: 6, defaultEnabled: true, descriptionBn: 'প্রকল্প, ফান্ডিং, DOI, জার্নাল ও থিসিস আর্কাইভ', descriptionEn: 'Projects, funding, DOI publications, and thesis defense archive', primaryTable: 'research_projects' },
  { code: 'scholarships', nameBn: 'বৃত্তি ও আর্থিক সহায়তা', nameEn: 'Scholarships & Aid', phase: 6, defaultEnabled: true, descriptionBn: '৭ ক্যাটাগরির বৃত্তি, আবেদন ও অনুমোদন ওয়ার্কফ্লো', descriptionEn: '7 scholarship categories, applications, review, and disbursement', primaryTable: 'scholarship_programs' },
  { code: 'alumni_career', nameBn: 'অ্যালামনাই ও ক্যারিয়ার', nameEn: 'Alumni & Career Portal', phase: 6, defaultEnabled: true, descriptionBn: 'স্নাতক রূপান্তর, ডিরেক্টরি, মেন্টরশিপ ও জব পোর্টাল', descriptionEn: 'Graduation transition, directory, mentorship, and job board', primaryTable: 'alumni_profiles' },
  { code: 'governance', nameBn: 'শাসন ও প্রশাসন', nameEn: 'Governance & Committees', phase: 7, defaultEnabled: true, descriptionBn: 'সিন্ডিকেট, কাউন্সিল, ফাইল ট্র্যাকিং ও অফিস অর্ডার', descriptionEn: 'Syndicate, Academic Council, file tracking, and office orders', primaryTable: 'governance_committees' },
  { code: 'communication', nameBn: 'যোগাযোগ ও নোটিশ', nameEn: 'Communication & Notices', phase: 7, defaultEnabled: true, descriptionBn: 'জরুরি ঘোষণা, বিভাগীয় নোটিশ ও অভ্যন্তরীণ বার্তা', descriptionEn: 'Announcements, notices, emergency alerts, and messaging', primaryTable: 'notices' },
];

export const SYSTEM_ROLES: RoleDef[] = [
  { code: 'SUPER_ADMIN', nameBn: 'সুপার অ্যাডমিনিস্ট্রেটর', nameEn: 'Super Administrator', scope: 'UNIVERSITY', summaryBn: 'সকল মডিউল, রোল ও সিস্টেম সেটিংস নিয়ন্ত্রণ', summaryEn: 'Full platform configuration and RBAC control' },
  { code: 'VICE_CHANCELLOR', nameBn: 'উপাচার্য', nameEn: 'Vice-Chancellor', scope: 'UNIVERSITY', summaryBn: 'কেন্দ্রীয় নির্বাহী ড্যাশবোর্ড ও চূড়ান্ত অনুমোদন', summaryEn: 'Executive oversight and final institutional approvals' },
  { code: 'PRO_VC', nameBn: 'উপ-উপাচার্য', nameEn: 'Pro-Vice-Chancellor', scope: 'UNIVERSITY', summaryBn: 'একাডেমিক ও প্রশাসনিক কার্যক্রম পর্যবেক্ষণ', summaryEn: 'Academic and operational governance' },
  { code: 'TREASURER', nameBn: 'কোষাধ্যক্ষ', nameEn: 'Treasurer', scope: 'UNIVERSITY', summaryBn: 'বাজেট, তহবিল ও আর্থিক প্রতিবেদন অনুমোদন', summaryEn: 'Budget, treasury, and financial audit approval' },
  { code: 'REGISTRAR', nameBn: 'রেজিস্ট্রার', nameEn: 'Registrar', scope: 'UNIVERSITY', summaryBn: 'নথি, সনদ, কমিটি ও কেন্দ্রীয় প্রশাসন', summaryEn: 'Records, certificates, committees, and administration' },
  { code: 'DEAN', nameBn: 'ডিন', nameEn: 'Dean', scope: 'FACULTY', summaryBn: 'অনুষদভিত্তিক বিভাগ, ফলাফল ও শিক্ষক তদারকি', summaryEn: 'Faculty-scoped academic and department oversight' },
  { code: 'DEPARTMENT_HEAD', nameBn: 'বিভাগীয় প্রধান', nameEn: 'Department Head', scope: 'DEPARTMENT', summaryBn: 'বিভাগীয় কোর্স, রুটিন ও মার্কস অনুমোদন', summaryEn: 'Department courses, schedules, and grade endorsement' },
  { code: 'FACULTY_MEMBER', nameBn: 'শিক্ষক / অনুষদ সদস্য', nameEn: 'Faculty Member', scope: 'DEPARTMENT', summaryBn: 'LMS, হাজিরা, অ্যাসাইনমেন্ট ও মার্কস এন্ট্রি', summaryEn: 'LMS content, attendance, and assessment entry' },
  { code: 'LECTURER', nameBn: 'প্রভাষক', nameEn: 'Lecturer', scope: 'DEPARTMENT', summaryBn: 'ক্লাস পরিচালনা, হাজিরা ও নম্বর প্রদান', summaryEn: 'Teaching delivery, attendance, and grading drafts' },
  { code: 'EXAM_CONTROLLER', nameBn: 'পরীক্ষা নিয়ন্ত্রক', nameEn: 'Examination Controller', scope: 'UNIVERSITY', summaryBn: 'পরীক্ষা রুটিন, সিট প্ল্যান, ফলাফল ও ট্রান্সক্রিপ্ট', summaryEn: 'Exam control, tabulation, publication, and transcripts' },
  { code: 'ADMISSION_OFFICER', nameBn: 'ভর্তি কর্মকর্তা', nameEn: 'Admission Officer', scope: 'UNIVERSITY', summaryBn: 'ইউনিট A/B আবেদন যাচাই, মেরিট ও ওয়েটিং লিস্ট', summaryEn: 'Unit A/B screening, merit lists, and admit cards' },
  { code: 'ACCOUNTS_OFFICER', nameBn: 'হিসাব কর্মকর্তা', nameEn: 'Accounts Officer', scope: 'UNIVERSITY', summaryBn: 'ফি কালেকশন, ভাউচার, লেজার ও রিকনসিলিয়েশন', summaryEn: 'Fee ledger, vouchers, GL entries, and reconciliation' },
  { code: 'HR_OFFICER', nameBn: 'এইচআর কর্মকর্তা', nameEn: 'HR Officer', scope: 'UNIVERSITY', summaryBn: 'নিয়োগ, কর্মচারী নথি, ছুটি ও পেরোল প্রস্তুতি', summaryEn: 'Recruitment, personnel files, leave, and payroll' },
  { code: 'LIBRARIAN', nameBn: 'গ্রন্থাগারিক', nameEn: 'Librarian', scope: 'UNIVERSITY', summaryBn: 'বই ক্যাটালগ, ইস্যু/রিটার্ন ও জরিমানা ব্যবস্থাপনা', summaryEn: 'Library catalog, circulation, and overdue fines' },
  { code: 'HOSTEL_ADMIN', nameBn: 'হোস্টেল প্রশাসক', nameEn: 'Hostel Administrator', scope: 'UNIVERSITY', summaryBn: 'রুম/বেড বরাদ্দ, হাজিরা ও ক্লিয়ারেন্স', summaryEn: 'Hostel allotment, attendance, and clearance' },
  { code: 'TRANSPORT_ADMIN', nameBn: 'পরিবহন প্রশাসক', nameEn: 'Transport Administrator', scope: 'UNIVERSITY', summaryBn: 'বাস রুট, সিট বরাদ্দ ও রক্ষণাবেক্ষণ', summaryEn: 'Fleet routes, seat allocation, and maintenance' },
  { code: 'RESEARCH_OFFICER', nameBn: 'গবেষণা কর্মকর্তা', nameEn: 'Research Officer', scope: 'UNIVERSITY', summaryBn: 'গবেষণা প্রকল্প, অনুদান ও থিসিস আর্কাইভ', summaryEn: 'Research grants, publications, and thesis archive' },
  { code: 'IT_ADMIN', nameBn: 'আইটি প্রশাসক', nameEn: 'IT Administrator', scope: 'UNIVERSITY', summaryBn: 'মডিউল টগল, ইন্টিগ্রেশন, সিকিউরিটি ও অডিট', summaryEn: 'Module flags, integration config, and security audit' },
  { code: 'STUDENT', nameBn: 'শিক্ষার্থী', nameEn: 'Student', scope: 'SELF', summaryBn: 'নিজের কোর্স, হাজিরা, LMS, ফলাফল ও ফি লেজার', summaryEn: 'Personal enrollment, LMS, results, and fee statements' },
  { code: 'ALUMNI', nameBn: 'প্রাক্তন শিক্ষার্থী', nameEn: 'Alumni', scope: 'SELF', summaryBn: 'ডিরেক্টরি, মেন্টরশিপ ও অ্যালামনাই ইভেন্ট', summaryEn: 'Alumni directory, mentorship, and career events' },
  { code: 'AUTHORIZED_STAFF', nameBn: 'অনুমোদিত কর্মচারী', nameEn: 'Authorized Staff', scope: 'SELF', summaryBn: 'নির্ধারিত দপ্তরভিত্তিক সীমিত অ্যাক্সেস', summaryEn: 'Scoped operational access assigned by admin' },
];

export const INTEGRATION_ADAPTERS: IntegrationDef[] = [
  { providerCode: 'SUPABASE_POSTGRES', category: 'Database & Auth', displayName: 'Supabase PostgreSQL & Auth', purposeBn: 'কেন্দ্রীয় ডেটাবেস পারসিস্টেন্স, RLS ও সিকিউর অথেনটিকেশন', purposeEn: 'Primary persistent relational DB, RLS, and auth', requiredEnvKeys: ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'DATABASE_URL', 'DIRECT_URL'], setupNoteBn: 'database/supabase_schema.sql ও supabase_seed.sql রান করুন', setupNoteEn: 'Run database/supabase_schema.sql and supabase_seed.sql in Supabase SQL Editor' },
  { providerCode: 'OBJECT_STORAGE', category: 'Storage', displayName: 'S3 / Cloudflare R2 / GCS', purposeBn: 'ছবি, স্বাক্ষর, অ্যাডমিট PDF, LMS ফাইল ও থিসিস সংরক্ষণ', purposeEn: 'Photos, signatures, PDFs, LMS media, and thesis archives', requiredEnvKeys: ['S3_ENDPOINT', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'], setupNoteBn: 'প্রাইভেট বাকেট ও প্রিসাইনড URL ক্রেডেনশিয়াল প্রয়োজন', setupNoteEn: 'Configure private bucket and credentials for presigned URLs' },
  { providerCode: 'SSLCOMMERZ', category: 'Payments', displayName: 'SSLCommerz Gateway', purposeBn: 'ভর্তি ও টিউশন ফি অনলাইন পেমেন্ট (সার্ভার ভেরিফায়েড)', purposeEn: 'Server-verified online admission and tuition payments', requiredEnvKeys: ['SSLCOMMERZ_STORE_ID', 'SSLCOMMERZ_STORE_PASSWORD'], setupNoteBn: 'অনুমোদিত মার্চেন্ট স্টোর আইডি ও IPN ওয়েবহুক প্রয়োজন', setupNoteEn: 'Requires merchant store credentials and IPN webhook validation' },
  { providerCode: 'BKASH', category: 'Payments', displayName: 'bKash Tokenized Checkout', purposeBn: 'ভর্তি ও সেমিস্টার ফি bKash পেমেন্ট', purposeEn: 'Tokenized bKash checkout with server confirmation', requiredEnvKeys: ['BKASH_APP_KEY', 'BKASH_APP_SECRET', 'BKASH_USERNAME', 'BKASH_PASSWORD'], setupNoteBn: 'অফিসিয়াল bKash মার্চেন্ট ক্রেডেনশিয়াল প্রয়োজন', setupNoteEn: 'Requires official bKash merchant API credentials' },
  { providerCode: 'NAGAD', category: 'Payments', displayName: 'Nagad Payment Gateway', purposeBn: 'ভর্তি ও শিক্ষার্থী ফি Nagad পেমেন্ট', purposeEn: 'Nagad merchant payment with RSA verification', requiredEnvKeys: ['NAGAD_MERCHANT_ID', 'NAGAD_MERCHANT_PRIVATE_KEY', 'NAGAD_PG_PUBLIC_KEY'], setupNoteBn: 'Nagad মার্চেন্ট পাবলিক/প্রাইভেট কি সেট করুন', setupNoteEn: 'Configure Nagad merchant ID and RSA keypair' },
  { providerCode: 'BD_EDU_BOARD', category: 'Verification', displayName: 'Bangladesh Education Board Portal', purposeBn: 'SSC/HSC ফলাফল যাচাই (অফিসিয়াল CAPTCHA-সম্মত)', purposeEn: 'Official CAPTCHA-compliant SSC/HSC result verification', requiredEnvKeys: ['EDU_BOARD_COMPLIANCE_APPROVED'], setupNoteBn: 'অ্যান্টি-বট বাইপাস নিষিদ্ধ; কেবল অফিসিয়াল অনুমোদিত ফ্লো', setupNoteEn: 'No anti-bot bypass permitted; requires official terms-compliant flow' },
  { providerCode: 'SMS_GATEWAY', category: 'Messaging', displayName: 'Bangladesh SMS Gateway', purposeBn: 'মোবাইল OTP ভেরিফিকেশন ও জরুরি অ্যালার্ট', purposeEn: 'Real mobile OTP verification and emergency alerts', requiredEnvKeys: ['SMS_API_URL', 'SMS_API_KEY', 'SMS_SENDER_ID'], setupNoteBn: 'ভুয়া OTP দেওয়া হয় না; আসল SMS প্রোভাইডার যুক্ত করুন', setupNoteEn: 'No fake OTPs generated; connect an approved BD SMS aggregator' },
  { providerCode: 'EMAIL_SMTP', category: 'Messaging', displayName: 'Transactional Email (SMTP/Resend)', purposeBn: 'রিসিপ্ট, ভর্তি নোটিশ ও পাসওয়ার্ড রিসেট ইমেইল', purposeEn: 'Receipts, notices, and transactional notifications', requiredEnvKeys: ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_FROM'], setupNoteBn: 'ভেরিফায়েড সেন্ডার ডোমেইনসহ SMTP সেট করুন', setupNoteEn: 'Configure SMTP host and verified sender address' },
  { providerCode: 'QR_SIGNING', category: 'Documents', displayName: 'Document QR Verification', purposeBn: 'অ্যাডমিট কার্ড, ট্রান্সক্রিপ্ট ও সনদপত্র QR সাইন', purposeEn: 'Cryptographic QR verification for issued certificates', requiredEnvKeys: ['QR_SIGNING_SECRET'], setupNoteBn: 'সার্ভার এনভায়রনমেন্টে র‍্যান্ডম সাইনিং সিক্রেট দিন', setupNoteEn: 'Set a high-entropy server-side signing secret' },
  { providerCode: 'BIOMETRIC', category: 'HR Hardware', displayName: 'Biometric Attendance Devices', purposeBn: 'শিক্ষক-কর্মচারী বায়োমেট্রিক হাজিরা সিঙ্ক', purposeEn: 'Staff biometric device punch synchronization', requiredEnvKeys: ['BIOMETRIC_DEVICE_API_URL', 'BIOMETRIC_DEVICE_API_KEY'], setupNoteBn: 'ম্যানুয়াল হাজিরা চালু থাকবে; ডিভাইস API ঐচ্ছিক', setupNoteEn: 'Optional hardware endpoint for automated staff check-ins' },
  { providerCode: 'PLAGIARISM', category: 'LMS', displayName: 'Plagiarism Check Provider', purposeBn: 'অ্যাসাইনমেন্ট ও থিসিস সাদৃশ্য যাচাই', purposeEn: 'Authorized similarity checking for assignments/theses', requiredEnvKeys: ['PLAGIARISM_API_URL', 'PLAGIARISM_API_KEY'], setupNoteBn: 'লাইসেন্সড API ক্রেডেনশিয়াল প্রয়োজন', setupNoteEn: 'Requires licensed academic plagiarism API credentials' },
  { providerCode: 'VIDEO_CONF', category: 'LMS', displayName: 'Video Conferencing Tool', purposeBn: 'অনলাইন ক্লাস ও থিসিস ডিফেন্স মিটিং লিংক', purposeEn: 'Live virtual classroom and defense sessions', requiredEnvKeys: ['VIDEO_CONF_PROVIDER', 'VIDEO_CONF_API_KEY'], setupNoteBn: 'Zoom/Meet/Teams API কী কনফিগার করুন', setupNoteEn: 'Configure authorized video conferencing API key' },
  { providerCode: 'GPS_TRACKING', category: 'Transport', displayName: 'Live Bus GPS Tracking', purposeBn: 'ক্যাম্পাস বাসের রিয়েল-টাইম লোকেশন (ঐচ্ছিক)', purposeEn: 'Optional live fleet telemetry provider', requiredEnvKeys: ['GPS_TRACKING_API_URL', 'GPS_TRACKING_API_KEY'], setupNoteBn: 'ভবিষ্যৎ ঐচ্ছিক ইন্টিগ্রেশন', setupNoteEn: 'Marked as optional future campus fleet integration' },
];

export const UGC_GRADING_BANDS = [
  { min: 80, max: 100, letter: 'A+', point: 4.0, remarks: 'Outstanding' },
  { min: 75, max: 79.99, letter: 'A', point: 3.75, remarks: 'Excellent' },
  { min: 70, max: 74.99, letter: 'A-', point: 3.5, remarks: 'Very Good' },
  { min: 65, max: 69.99, letter: 'B+', point: 3.25, remarks: 'Good' },
  { min: 60, max: 64.99, letter: 'B', point: 3.0, remarks: 'Satisfactory' },
  { min: 55, max: 59.99, letter: 'B-', point: 2.75, remarks: 'Above Average' },
  { min: 50, max: 54.99, letter: 'C+', point: 2.5, remarks: 'Average' },
  { min: 45, max: 49.99, letter: 'C', point: 2.25, remarks: 'Below Average' },
  { min: 40, max: 44.99, letter: 'D', point: 2.0, remarks: 'Pass' },
  { min: 0, max: 39.99, letter: 'F', point: 0.0, remarks: 'Fail' },
];

export function scoreToGrade(marks: number) {
  const clamped = Math.max(0, Math.min(100, marks));
  const band = UGC_GRADING_BANDS.find((b) => clamped >= b.min && clamped <= b.max) ?? UGC_GRADING_BANDS[UGC_GRADING_BANDS.length - 1];
  return band;
}

export function calculateGpa(items: { code: string; credits: number; marks: number }[]) {
  let totalCredits = 0;
  let earnedCredits = 0;
  let weightedPoints = 0;
  const rows = items.map((it) => {
    const grade = scoreToGrade(it.marks);
    const credits = Math.max(0, it.credits);
    totalCredits += credits;
    if (grade.point > 0) earnedCredits += credits;
    weightedPoints += credits * grade.point;
    return {
      code: it.code,
      credits,
      marks: it.marks,
      letter: grade.letter,
      point: grade.point,
      weighted: Number((credits * grade.point).toFixed(2)),
    };
  });
  const gpa = totalCredits > 0 ? Number((weightedPoints / totalCredits).toFixed(2)) : 0;
  return { gpa, totalCredits: Number(totalCredits.toFixed(1)), earnedCredits: Number(earnedCredits.toFixed(1)), rows };
}

export interface RoutineSlotInput {
  id: string;
  courseCode: string;
  room: string;
  instructor: string;
  day: string;
  start: string; // HH:MM
  end: string;   // HH:MM
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function detectRoutineConflicts(slots: RoutineSlotInput[]) {
  const conflicts: { a: string; b: string; reason: 'ROOM' | 'INSTRUCTOR'; detail: string }[] = [];
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const s1 = slots[i];
      const s2 = slots[j];
      if (s1.day !== s2.day) continue;
      const start1 = toMinutes(s1.start);
      const end1 = toMinutes(s1.end);
      const start2 = toMinutes(s2.start);
      const end2 = toMinutes(s2.end);
      const overlap = start1 < end2 && start2 < end1;
      if (!overlap) continue;
      if (s1.room.trim().toLowerCase() === s2.room.trim().toLowerCase()) {
        conflicts.push({
          a: s1.courseCode,
          b: s2.courseCode,
          reason: 'ROOM',
          detail: `${s1.day} · Room ${s1.room} overlap (${s1.start}-${s1.end} vs ${s2.start}-${s2.end})`,
        });
      }
      if (s1.instructor.trim().toLowerCase() === s2.instructor.trim().toLowerCase()) {
        conflicts.push({
          a: s1.courseCode,
          b: s2.courseCode,
          reason: 'INSTRUCTOR',
          detail: `${s1.day} · Instructor ${s1.instructor} overlap (${s1.start}-${s1.end} vs ${s2.start}-${s2.end})`,
        });
      }
    }
  }
  return conflicts;
}

export function validateJournalEntry(lines: { accountCode: string; debitBdt: number; creditBdt: number }[]) {
  let debitPaisa = 0;
  let creditPaisa = 0;
  for (const line of lines) {
    debitPaisa += Math.round(Math.max(0, line.debitBdt) * 100);
    creditPaisa += Math.round(Math.max(0, line.creditBdt) * 100);
  }
  const diffPaisa = debitPaisa - creditPaisa;
  return {
    balanced: lines.length >= 2 && debitPaisa > 0 && diffPaisa === 0,
    totalDebitBdt: Number((debitPaisa / 100).toFixed(2)),
    totalCreditBdt: Number((creditPaisa / 100).toFixed(2)),
    differenceBdt: Number((Math.abs(diffPaisa) / 100).toFixed(2)),
  };
}

export function calculatePayrollBdt(input: {
  basicBdt: number;
  houseRentPct: number;
  medicalBdt: number;
  transportBdt: number;
  overtimeBdt: number;
  bonusBdt: number;
  pfPct: number;
  taxBdt: number;
}) {
  const basicPaisa = Math.round(Math.max(0, input.basicBdt) * 100);
  const houseRentPaisa = Math.round((basicPaisa * Math.max(0, input.houseRentPct)) / 100);
  const medicalPaisa = Math.round(Math.max(0, input.medicalBdt) * 100);
  const transportPaisa = Math.round(Math.max(0, input.transportBdt) * 100);
  const overtimePaisa = Math.round(Math.max(0, input.overtimeBdt) * 100);
  const bonusPaisa = Math.round(Math.max(0, input.bonusBdt) * 100);
  const pfPaisa = Math.round((basicPaisa * Math.max(0, input.pfPct)) / 100);
  const taxPaisa = Math.round(Math.max(0, input.taxBdt) * 100);
  const grossPaisa = basicPaisa + houseRentPaisa + medicalPaisa + transportPaisa + overtimePaisa + bonusPaisa;
  const deductionsPaisa = pfPaisa + taxPaisa;
  const netPaisa = grossPaisa - deductionsPaisa;
  return {
    basicBdt: basicPaisa / 100,
    houseRentBdt: houseRentPaisa / 100,
    medicalBdt: medicalPaisa / 100,
    transportBdt: transportPaisa / 100,
    overtimeBdt: overtimePaisa / 100,
    bonusBdt: bonusPaisa / 100,
    pfBdt: pfPaisa / 100,
    taxBdt: taxPaisa / 100,
    grossBdt: grossPaisa / 100,
    deductionsBdt: deductionsPaisa / 100,
    netBdt: netPaisa / 100,
  };
}

export const STUDENT_LIFECYCLE_STAGES = [
  { step: 1, code: 'APPLICANT', bn: 'আবেদনকারী', en: 'Applicant' },
  { step: 2, code: 'ADMITTED', bn: 'ভর্তিকৃত', en: 'Admitted' },
  { step: 3, code: 'ENROLLED', bn: 'এনরোলকৃত', en: 'Enrolled' },
  { step: 4, code: 'ACTIVE', bn: 'সক্রিয় শিক্ষার্থী', en: 'Active Student' },
  { step: 5, code: 'SEMESTER_REGISTERED', bn: 'সেমিস্টার রেজিস্ট্রেশন', en: 'Semester Registration' },
  { step: 6, code: 'ACADEMIC_PROGRESS', bn: 'একাডেমিক অগ্রগতি', en: 'Academic Progress' },
  { step: 7, code: 'EXAMINATION', bn: 'পরীক্ষা অংশগ্রহণ', en: 'Examination' },
  { step: 8, code: 'GRADUATED', bn: 'স্নাতক সম্পন্ন', en: 'Graduation' },
  { step: 9, code: 'ALUMNI', bn: 'প্রাক্তন শিক্ষার্থী', en: 'Alumni' },
];

export const CERTIFICATE_TYPES = [
  { code: 'SEMESTER_RESULT', bn: 'সেমিস্টার ফলাফল বিবরণী', en: 'Semester Result Sheet' },
  { code: 'TRANSCRIPT', bn: 'একাডেমিক ট্রান্সক্রিপ্ট', en: 'Academic Transcript' },
  { code: 'PROVISIONAL_CERT', bn: 'সাময়িক সনদপত্র', en: 'Provisional Certificate' },
  { code: 'GRADUATION_CERT', bn: 'মূল সনদপত্র (গ্র্যাজুয়েশন)', en: 'Graduation Certificate' },
  { code: 'TESTIMONIAL', bn: 'প্রশংসাপত্র (টেস্টিমোনিয়াল)', en: 'Testimonial' },
  { code: 'CHARACTER_CERT', bn: 'চারিত্রিক সনদপত্র', en: 'Character Certificate' },
  { code: 'MOI', bn: 'মিডিয়াম অব ইনস্ট্রাকশন (MOI)', en: 'Medium of Instruction Certificate' },
  { code: 'ENROLLMENT_CERT', bn: 'ভর্তি প্রত্যয়নপত্র', en: 'Enrollment Certificate' },
  { code: 'ID_CARD', bn: 'শিক্ষার্থী পরিচয়পত্র', en: 'Student ID Card' },
  { code: 'MIGRATION_CERT', bn: 'মাইগ্রেশন সনদপত্র', en: 'Migration Certificate' },
  { code: 'CLEARANCE_CERT', bn: 'ছাড়পত্র (ক্লিয়ারেন্স)', en: 'Clearance Certificate' },
];

export const SCHOLARSHIP_CATEGORIES = [
  { code: 'MERIT', bn: 'মেধা বৃত্তি', en: 'Merit Scholarship' },
  { code: 'NEED', bn: 'প্রয়োজনভিত্তিক বৃত্তি', en: 'Need-Based Scholarship' },
  { code: 'GOVT', bn: 'সরকারি বৃত্তি', en: 'Government Scholarship' },
  { code: 'UNIVERSITY', bn: 'বিশ্ববিদ্যালয় বৃত্তি', en: 'University Scholarship' },
  { code: 'DEPT', bn: 'বিভাগীয় বৃত্তি', en: 'Department Scholarship' },
  { code: 'RESEARCH', bn: 'গবেষণা বৃত্তি', en: 'Research Scholarship' },
  { code: 'SPECIAL', bn: 'বিশেষ আর্থিক সহায়তা', en: 'Special Financial Assistance' },
];

export const GOVERNANCE_BODIES = [
  { code: 'VC_OFFICE', bn: 'উপাচার্যের দপ্তর', en: 'Vice-Chancellor Office' },
  { code: 'PRO_VC_OFFICE', bn: 'উপ-উপাচার্যের দপ্তর', en: 'Pro-Vice-Chancellor Office' },
  { code: 'TREASURER_OFFICE', bn: 'কোষাধ্যক্ষের দপ্তর', en: 'Treasurer Office' },
  { code: 'REGISTRAR_OFFICE', bn: 'রেজিস্ট্রারের দপ্তর', en: 'Registrar Office' },
  { code: 'ACADEMIC_COUNCIL', bn: 'একাডেমিক কাউন্সিল', en: 'Academic Council' },
  { code: 'SYNDICATE', bn: 'সিন্ডিকেট', en: 'Syndicate' },
  { code: 'FINANCE_COMMITTEE', bn: 'অর্থ কমিটি', en: 'Finance Committee' },
  { code: 'EXAM_COMMITTEE', bn: 'পরীক্ষা কমিটি', en: 'Examination Committee' },
  { code: 'DEPT_COMMITTEES', bn: 'বিভাগীয় কমিটি', en: 'Department Committees' },
  { code: 'RESEARCH_COMMITTEE', bn: 'গবেষণা কমিটি', en: 'Research Committees' },
];

export const CHART_OF_ACCOUNTS_SEED = [
  { code: '1000', bn: 'সম্পদসমূহ', en: 'Assets', type: 'ASSET' },
  { code: '1101', bn: 'হাতে নগদ', en: 'Cash in Hand', type: 'ASSET' },
  { code: '1102', bn: 'ব্যাংক হিসাব', en: 'Bank Accounts', type: 'ASSET' },
  { code: '1201', bn: 'প্রাপ্য শিক্ষার্থী ফি', en: 'Student Tuition Receivable', type: 'ASSET' },
  { code: '2000', bn: 'দায়সমূহ', en: 'Liabilities', type: 'LIABILITY' },
  { code: '2101', bn: 'প্রদেয় হিসাব', en: 'Accounts Payable', type: 'LIABILITY' },
  { code: '2102', bn: 'প্রভিডেন্ট ফান্ড দায়', en: 'Provident Fund Payable', type: 'LIABILITY' },
  { code: '3000', bn: 'সাধারণ তহবিল', en: 'University General Fund', type: 'EQUITY' },
  { code: '4000', bn: 'আয়সমূহ', en: 'Income', type: 'INCOME' },
  { code: '4101', bn: 'ভর্তি ফি আয়', en: 'Admission Fee Income', type: 'INCOME' },
  { code: '4103', bn: 'টিউশন ও সেমিস্টার ফি আয়', en: 'Tuition & Semester Income', type: 'INCOME' },
  { code: '4201', bn: 'অনুদান ও গবেষণা তহবিল', en: 'Grants & Research Funding', type: 'INCOME' },
  { code: '5000', bn: 'ব্যয়সমূহ', en: 'Expenses', type: 'EXPENSE' },
  { code: '5101', bn: 'বেতন ও ভাতা ব্যয়', en: 'Salaries & Allowances', type: 'EXPENSE' },
  { code: '5201', bn: 'গবেষণা ও ল্যাব ব্যয়', en: 'Research & Lab Expense', type: 'EXPENSE' },
  { code: '5301', bn: 'পরিবহন ও রক্ষণাবেক্ষণ', en: 'Transport & Maintenance', type: 'EXPENSE' },
];

export const SCHEMA_DOMAINS: SchemaDomainDef[] = [
  {
    id: 'identity_rbac',
    titleBn: '১. আইডেন্টিটি, RBAC, মডিউল ও অডিট',
    titleEn: '1. Identity, RBAC, Modules & Audit',
    tables: [
      { name: 'users', keyFields: 'id (UUID PK), auth_provider_uid, email, preferred_lang', constraints: 'UNIQUE email/phone/uid, status CHECK', purpose: 'Central auth identity' },
      { name: 'roles / permissions / role_permissions', keyFields: 'code, module_code, action (8 types)', constraints: 'UNIQUE code, composite PK', purpose: '21 roles × granular matrix' },
      { name: 'user_roles', keyFields: 'user_id, role_id, faculty_id, department_id', constraints: 'UNIQUE scoped assignment', purpose: 'Department-scoped RBAC' },
      { name: 'system_modules / integration_configs', keyFields: 'code, is_enabled, required_env_keys', constraints: 'PK code, status CHECK', purpose: 'Toggle modules & track real integrations' },
      { name: 'audit_logs', keyFields: 'id (BIGSERIAL), actor_user_id, entity_type, before/after_json', constraints: 'Append-only, indexed by created_at', purpose: 'Compliance audit trail' },
    ],
  },
  {
    id: 'academic_org',
    titleBn: '২. একাডেমিক কাঠামো ও CMS',
    titleEn: '2. Academic Structure & Bilingual CMS',
    tables: [
      { name: 'faculties / departments / programs', keyFields: 'code, faculty_id, admission_unit_code, seat_capacity', constraints: 'FK hierarchy, UNIQUE codes', purpose: 'Configurable non-hardcoded structure' },
      { name: 'academic_sessions / batches / semesters / rooms', keyFields: 'term_type, registration_start/end, room_type, capacity', constraints: 'UNIQUE building+room_no', purpose: 'Term calendar and room inventory' },
      { name: 'cms_pages / cms_menus / cms_banners / cms_faqs', keyFields: 'slug, title_bn/en, body_bn/en, seo_*, publish_at', constraints: 'UNIQUE slug, scheduled publish', purpose: '32-page bilingual website CMS' },
    ],
  },
  {
    id: 'admission_sis',
    titleBn: '৩. ভর্তি (Unit A/B) ও SIS',
    titleEn: '3. Admission (Units A/B) & SIS',
    tables: [
      { name: 'admission_cycles / units / unit_departments', keyFields: 'unit_code, application_fee_paisa, allocated_seats', constraints: 'Unit B = 690 seats; Unit A configurable', purpose: 'Cycle, units & seat config' },
      { name: 'admission_eligibility_rules', keyFields: 'academic_group, min_ssc_gpa, min_hsc_gpa, max_gap_years', constraints: 'Separate SSC/HSC GPA validation', purpose: 'Rule-driven admission gate' },
      { name: 'admission_applicants / applications', keyFields: 'ssc/hsc_gpa, exam_center_id, question_lang, center_and_lang_locked', constraints: 'UNIQUE(applicant_id, cycle_id, unit_id)', purpose: 'Duplicate prevention & locking' },
      { name: 'admission_payments / admit_cards', keyFields: 'gateway, transaction_ref, amount_paisa, qr_token', constraints: 'Partial UNIQUE verified payment per unit', purpose: 'Idempotent payments & admits' },
      { name: 'students / student_status_history', keyFields: 'student_id_no, registration_no, lifecycle_status, cgpa', constraints: 'UNIQUE permanent ID & lifecycle audit', purpose: '9-stage SIS record' },
    ],
  },
  {
    id: 'academics_lms_exam',
    titleBn: '৪. কোর্স, LMS, পরীক্ষা ও সনদ',
    titleEn: '4. Courses, LMS, Exams & Certificates',
    tables: [
      { name: 'courses / course_prerequisites / course_sections', keyFields: 'code, credits, course_type, capacity', constraints: 'Composite PK prereqs, UNIQUE section', purpose: 'Catalog & offerings' },
      { name: 'class_schedules / course_registrations', keyFields: 'room_id, instructor_employee_id, day_of_week, start/end_time', constraints: 'CHECK end>start, UNIQUE student+section', purpose: 'Conflict-free routine & add/drop' },
      { name: 'attendance_sessions / attendance_records', keyFields: 'session_date, status', constraints: 'UNIQUE(session_id, registration_id)', purpose: 'Daily & monthly tracking' },
      { name: 'lms_materials / assignments / submissions', keyFields: 'material_type, plagiarism_status, marks_obtained', constraints: 'UNIQUE(assignment_id, student_id)', purpose: 'Secure LMS workflow' },
      { name: 'examinations / exam_routines / exam_registrations / exam_marks', keyFields: 'exam_type, exam_roll, workflow_status', constraints: 'Approval chain before publication', purpose: 'Controller & tabulation' },
      { name: 'issued_documents', keyFields: 'serial_no, qr_verification_code, doc_type', constraints: 'UNIQUE serial & QR code', purpose: '11 official certificate types' },
    ],
  },
  {
    id: 'finance_hr_campus',
    titleBn: '৫. ফাইন্যান্স, HR, ক্যাম্পাস ও গভর্ন্যান্স',
    titleEn: '5. Finance, HR, Campus & Governance',
    tables: [
      { name: 'fee_heads / student_invoices / student_payments', keyFields: 'total_paisa, paid_paisa, gateway_trx_id', constraints: 'BIGINT paisa, UNIQUE trx_id', purpose: 'BDT student ledger' },
      { name: 'chart_of_accounts / journal_entries / ledger_lines', keyFields: 'account_type, debit_paisa, credit_paisa', constraints: 'CHECK one-sided line, SUM(Dr)=SUM(Cr)', purpose: 'Double-entry accounting' },
      { name: 'employees / leave_requests / salary_structures / payroll_runs / payslips', keyFields: 'employee_id_no, net_paisa, source', constraints: 'UNIQUE period_month & employee', purpose: 'HRM & restricted payroll' },
      { name: 'library_items / library_loans / research_projects / scholarship_programs', keyFields: 'barcode, isbn, due_at, fine_paisa, doi', constraints: 'UNIQUE barcode & project_code', purpose: 'Library, research & aid' },
      { name: 'hostels / transport_routes / service_tickets / alumni_profiles / governance_committees', keyFields: 'ticket_no, priority, status, graduation_year', constraints: 'RLS & scoped department routing', purpose: 'Campus services & governance' },
    ],
  },
];
