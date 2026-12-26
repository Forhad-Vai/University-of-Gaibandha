import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Database,
  Download,
  FileText,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  LayoutDashboard,
  Menu,
  PlugZap,
  Printer,
  Shield,
  ToggleRight,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  CERTIFICATE_TYPES,
  CHART_OF_ACCOUNTS_SEED,
  ERP_MODULES,
  GOVERNANCE_BODIES,
  PERMISSION_ACTIONS,
  PUBLIC_PAGES,
  SCHEMA_DOMAINS,
  SCHOLARSHIP_CATEGORIES,
  STUDENT_LIFECYCLE_STAGES,
  SYSTEM_ROLES,
  UGC_GRADING_BANDS,
  UNIT_B_TOTAL_SEATS,
  type Lang,
} from '../shared/erpDomain';
import AdmissionPortal from './AdmissionPortal';

export interface HealthPayload {
  university: string;
  runtime: string;
  timestamp: string;
  database: {
    provider: string;
    configured: boolean;
    supabaseClientConfigured: boolean;
    reachable: boolean;
    error: string | null;
  };
  counts: {
    publicPages: number;
    erpModules: number;
    roles: number;
    unitADepartments: number;
    unitBDepartments: number;
    unitBTotalSeats: number;
    integrationsConfigured: number;
    integrationsTotal: number;
  };
  integrations: {
    providerCode: string;
    category: string;
    displayName: string;
    purposeBn: string;
    purposeEn: string;
    requiredEnvKeys: string[];
    setupNoteBn: string;
    setupNoteEn: string;
    status: string;
    missingKeys: string[];
  }[];
}

interface ErpConsoleProps {
  lang: Lang;
  onToggleLang: () => void;
  onBackHome: () => void;
  initialSection?: string;
  health: HealthPayload | null;
  onRefreshHealth: () => void;
}

const NAV_ITEMS = [
  { key: 'overview', bn: 'ওভারভিউ ড্যাশবোর্ড', en: 'Overview', icon: LayoutDashboard },
  { key: 'modules', bn: 'মডিউল অ্যাক্টিভেশন (২২)', en: 'Module Registry (22)', icon: ToggleRight },
  { key: 'rbac', bn: 'RBAC রোল (২১) ও অডিট', en: 'Roles (21) & Audit', icon: Shield },
  { key: 'cms', bn: 'ওয়েবসাইট CMS (৩২ পেজ)', en: 'Website CMS (32)', icon: Globe },
  { key: 'admission', bn: 'ভর্তি (Unit A/B)', en: 'Admissions (A/B)', icon: GraduationCap },
  { key: 'academics', bn: 'একাডেমিক, SIS ও রুটিন', en: 'SIS & Routine Check', icon: CalendarClock },
  { key: 'exams', bn: 'পরীক্ষা, GPA ও সনদপত্র', en: 'Exams, GPA & Certs', icon: Calculator },
  { key: 'finance', bn: 'ফাইন্যান্স ও ডাবল-এন্ট্রি', en: 'Finance & GL (BDT)', icon: Landmark },
  { key: 'hr', bn: 'HR ও পেরোল (BDT)', en: 'HR & Payroll', icon: Users },
  { key: 'campus', bn: 'লাইব্রেরি, হোস্টেল ও সেবা', en: 'Campus & Research', icon: BookOpen },
  { key: 'governance', bn: 'গভর্ন্যান্স ও কমিটি', en: 'Governance (10)', icon: Building2 },
  { key: 'schema', bn: 'PostgreSQL স্কিমা ও SQL', en: 'Schema & Prisma', icon: Database },
  { key: 'integrations', bn: 'ইন্টিগ্রেশন (১৩)', en: 'Integrations (13)', icon: PlugZap },
];

export default function ErpConsole({
  lang,
  onToggleLang,
  onBackHome,
  initialSection = 'overview',
  health,
  onRefreshHealth,
}: ErpConsoleProps) {
  const [section, setSection] = useState(
    NAV_ITEMS.some((i) => i.key === initialSection) ? initialSection : 'overview',
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Module registry preview & DB error transparency
  const [moduleToggleNotice, setModuleToggleNotice] = useState<string | null>(null);

  // Real Server-Backed GPA Calculator
  const [gpaRows, setGpaRows] = useState([
    { code: 'CSE-101', credits: 3, marks: 82 },
    { code: 'MATH-103', credits: 3, marks: 74 },
    { code: 'PHY-105', credits: 3, marks: 68 },
    { code: 'CSE-102', credits: 1.5, marks: 85 },
  ]);
  const [gpaResult, setGpaResult] = useState<{ gpa: number; totalCredits: number; earnedCredits: number; rows: { code: string; credits: number; marks: number; letter: string; point: number; weighted: number }[] } | null>(null);

  // Real Server-Backed Routine Conflict Checker
  const [slots, setSlots] = useState([
    { id: '1', courseCode: 'CSE-101', room: 'AB-201', instructor: 'Faculty-A', day: 'Sunday', start: '09:00', end: '10:30' },
    { id: '2', courseCode: 'MATH-103', room: 'AB-201', instructor: 'Faculty-B', day: 'Sunday', start: '10:00', end: '11:30' },
    { id: '3', courseCode: 'ENG-101', room: 'AB-305', instructor: 'Faculty-C', day: 'Monday', start: '11:00', end: '12:30' },
  ]);
  const [routineRes, setRoutineRes] = useState<{ conflictFree: boolean; conflicts: { a: string; b: string; reason: string; detail: string }[] } | null>(null);

  // Real Server-Backed Journal Balance Validator
  const [journalLines, setJournalLines] = useState([
    { accountCode: '1102', debitBdt: 15000, creditBdt: 0 },
    { accountCode: '4103', debitBdt: 0, creditBdt: 15000 },
  ]);
  const [journalRes, setJournalRes] = useState<{ balanced: boolean; totalDebitBdt: number; totalCreditBdt: number; differenceBdt: number } | null>(null);

  // Real Server-Backed Payroll Calculator
  const [payrollInput, setPayrollInput] = useState({
    basicBdt: 50000,
    houseRentPct: 45,
    medicalBdt: 2500,
    transportBdt: 2000,
    overtimeBdt: 0,
    bonusBdt: 0,
    pfPct: 10,
    taxBdt: 2500,
  });
  const [payrollRes, setPayrollRes] = useState<{ grossBdt: number; deductionsBdt: number; netBdt: number; houseRentBdt: number; pfBdt: number } | null>(null);

  // Library Fine Calculator
  const [overdueDays, setOverdueDays] = useState(0);
  const finePerDayBdt = 5;

  // Integration Probe Feedback
  const [probeMsg, setProbeMsg] = useState<{ code: string; status: number; message: string; missingKeys?: string[] } | null>(null);

  // Selected Certificate Template for A4 Print Preview
  const [certType, setCertType] = useState(CERTIFICATE_TYPES[1].code);

  const activeNav = NAV_ITEMS.find((n) => n.key === section) ?? NAV_ITEMS[0];

  const handleModuleToggleAttempt = async (code: string, nextVal: boolean) => {
    setModuleToggleNotice(null);
    try {
      const res = await fetch(`/api/db/modules/${code}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isEnabled: nextVal }),
      });
      const data = await res.json();
      setModuleToggleNotice(`HTTP ${res.status}: ${data.error || 'Updated'}`);
    } catch {
      setModuleToggleNotice('Network error contacting module registry API.');
    }
  };

  const runGpa = async () => {
    const res = await fetch('/api/tools/gpa-calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: gpaRows }),
    });
    if (res.ok) setGpaResult(await res.json());
  };

  const runRoutineCheck = async () => {
    const res = await fetch('/api/tools/routine-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slots }),
    });
    if (res.ok) setRoutineRes(await res.json());
  };

  const runJournalValidate = async () => {
    const res = await fetch('/api/tools/journal-validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lines: journalLines }),
    });
    if (res.ok) setJournalRes(await res.json());
  };

  const runPayroll = async () => {
    const res = await fetch('/api/tools/payroll-calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payrollInput),
    });
    if (res.ok) setPayrollRes(await res.json());
  };

  const probeIntegration = async (providerCode: string) => {
    const res = await fetch(`/api/integrations/${providerCode}/initiate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    setProbeMsg({ code: providerCode, status: res.status, message: data.error || 'Unavailable', missingKeys: data.missingKeys });
  };

  const activeCert = CERTIFICATE_TYPES.find((c) => c.code === certType) ?? CERTIFICATE_TYPES[0];

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 256px Fixed Sidebar Navigation */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen w-[256px] bg-[#0f2942] text-slate-200 flex flex-col shrink-0 transition-transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <button
            onClick={onBackHome}
            className="text-sm font-bold text-white tracking-tight truncate cursor-pointer"
          >
            {lang === 'bn' ? 'গাইবান্ধা বিশ্ববিদ্যালয়' : 'University of Gaibandha'}
          </button>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-300 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setSection(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  active ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{lang === 'bn' ? item.bn : item.en}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-[11px] text-slate-300 space-y-2">
          <div>
            {lang === 'bn' ? 'ডেটাবেস:' : 'Database:'}{' '}
            <span className="font-mono text-white">
              {health?.database.reachable ? 'Connected' : health?.database.configured ? 'Configured' : 'Awaiting Env'}
            </span>
          </div>
          <button
            onClick={onBackHome}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded border border-white/20 text-xs hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'পাবলিক ওয়েবসাইটে ফিরুন' : 'Back to Public Site'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Header */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 border border-slate-200 rounded cursor-pointer">
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-sm truncate">
              <span className="text-slate-500">{lang === 'bn' ? 'ERP কনসোল' : 'ERP Console'}</span>
              <span className="mx-2 text-slate-300">/</span>
              <span className="font-semibold text-[#0f2942]">{lang === 'bn' ? activeNav.bn : activeNav.en}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>
            <a
              href="/api/db/export/supabase_schema.sql"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0f2942] hover:bg-[#163a5c] rounded-md whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'SQL স্কিমা' : 'SQL Schema'}</span>
            </a>
          </div>
        </header>

        <main className="p-6 max-w-[1200px] w-full">
          {/* 1. OVERVIEW DASHBOARD */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#0f2942] tracking-tight">
                    {lang === 'bn' ? 'কেন্দ্রীয় ERP ওয়ার্কস্পেস ও বাস্তবায়ন অবস্থা' : 'Central ERP Workspace & Readiness'}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    {lang === 'bn'
                      ? 'কোনো ফেক KPI বা নকল ডেটা এখানে দেখানো হচ্ছে না—প্রতিটি সংখ্যা প্রকৃত স্কিমা, কনফিগারেশন ও সার্ভার চেক থেকে নেওয়া।'
                      : 'Zero fabricated metrics. All counts reflect verified schema assets and real environment checks.'}
                  </p>
                </div>
                <button
                  onClick={onRefreshHealth}
                  className="px-3.5 py-2 text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 rounded-md cursor-pointer self-start"
                >
                  {lang === 'bn' ? 'স্ট্যাটাস রিফ্রেশ করুন' : 'Refresh Health'}
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-md bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                <div className="p-5">
                  <div className="text-xs text-slate-500">{lang === 'bn' ? 'ERP মডিউল কাঠামো' : 'Modular ERP Domains'}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#0f2942] tabular-nums">{ERP_MODULES.length}</div>
                </div>
                <div className="p-5">
                  <div className="text-xs text-slate-500">{lang === 'bn' ? 'RBAC সিস্টেম রোল' : 'RBAC System Roles'}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#0f2942] tabular-nums">{SYSTEM_ROLES.length}</div>
                </div>
                <div className="p-5">
                  <div className="text-xs text-slate-500">{lang === 'bn' ? 'ইউনিট B মোট আসন' : 'Unit B Seats'}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#0f2942] tabular-nums">{UNIT_B_TOTAL_SEATS}</div>
                </div>
                <div className="p-5">
                  <div className="text-xs text-slate-500">{lang === 'bn' ? 'সক্রিয় ইন্টিগ্রেশন' : 'Connected Integrations'}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#0f2942] tabular-nums">
                    {health ? `${health.counts.integrationsConfigured}/${health.counts.integrationsTotal}` : '0/13'}
                  </div>
                </div>
              </div>

              {/* Supabase Setup Action Panel */}
              <div className="border border-slate-200 rounded-md bg-white p-6">
                <h2 className="text-base font-semibold text-[#0f2942]">
                  {lang === 'bn' ? 'Supabase PostgreSQL ও Prisma আর্টিফ্যাক্ট' : 'Supabase PostgreSQL & Prisma Artifacts'}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  {health?.database.reachable
                    ? lang === 'bn'
                      ? 'Supabase PostgreSQL সফলভাবে যুক্ত হয়েছে।'
                      : 'Supabase PostgreSQL connection verified.'
                    : lang === 'bn'
                      ? 'আপনার Supabase প্রোজেক্টে নিচের SQL ফাইল দুটি রান করুন এবং `.env` / Vercel Environment Variables-এ `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `DATABASE_URL` ও `DIRECT_URL` যুক্ত করুন।'
                      : 'Run both SQL files inside your Supabase SQL Editor, then configure SUPABASE_URL, SUPABASE_ANON_KEY, DATABASE_URL, and DIRECT_URL in your deployment environment.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href="/api/db/export/supabase_schema.sql" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-md">
                    <Download className="w-3.5 h-3.5" />
                    <span>supabase_schema.sql</span>
                  </a>
                  <a href="/api/db/export/supabase_seed.sql" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0f2942] border border-slate-300 hover:bg-slate-50 rounded-md">
                    <Download className="w-3.5 h-3.5" />
                    <span>supabase_seed.sql</span>
                  </a>
                  <a href="/api/db/export/schema.prisma" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0f2942] border border-slate-300 hover:bg-slate-50 rounded-md">
                    <Download className="w-3.5 h-3.5" />
                    <span>schema.prisma (Vercel/Next.js)</span>
                  </a>
                  <a href="/api/db/export/env.example" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0f2942] border border-slate-300 hover:bg-slate-50 rounded-md">
                    <Download className="w-3.5 h-3.5" />
                    <span>.env.example</span>
                  </a>
                </div>
              </div>

              {/* 12 Role-Based Dashboards Map */}
              <div className="border border-slate-200 rounded-md bg-white p-6">
                <h2 className="text-base font-semibold text-[#0f2942] mb-3">
                  {lang === 'bn' ? 'ভূমিকা-ভিত্তিক ড্যাশবোর্ড আর্কিটেকচার (RBAC Scoped)' : 'Role-Based Dashboard Architecture (RBAC Scoped)'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs text-slate-700">
                  {[
                    'Super Admin Dashboard',
                    'Vice-Chancellor Dashboard',
                    'Registrar Dashboard',
                    'Dean Dashboard (Faculty-Scoped)',
                    'Department Dashboard (Dept-Scoped)',
                    'Examination Controller Dashboard',
                    'Finance & Accounts Dashboard (BDT)',
                    'HR & Payroll Dashboard (Restricted)',
                    'Library Dashboard',
                    'Hostel & Transport Dashboard',
                    'Research & Publication Dashboard',
                    'Student & Faculty Self-Service Portal',
                  ].map((d) => (
                    <div key={d} className="py-1.5 border-b border-slate-100 flex items-center justify-between">
                      <span>{d}</span>
                      <span className="font-mono text-[10px] text-slate-400">RBAC</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. MODULES REGISTRY */}
          {section === 'modules' && (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'মডুলার ERP অ্যাক্টিভেশন রেজিস্ট্রি' : 'Modular ERP Activation Registry'}</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {lang === 'bn'
                    ? 'বিশ্ববিদ্যালয় প্রশাসন প্রতিটি মডিউল স্বাধীনভাবে সক্রিয় বা নিষ্ক্রিয় করতে পারবে (`system_modules` টেবিল)।'
                    : 'Toggle actions call PATCH /api/db/modules/:code directly—requiring authenticated Supabase admin access.'}
                </p>
              </div>

              {moduleToggleNotice && (
                <div className="p-3 border border-amber-200 bg-amber-50 text-xs text-amber-900 rounded-md font-mono">
                  {moduleToggleNotice}
                </div>
              )}

              <div className="border border-slate-200 bg-white rounded-md overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-3 px-4 text-left font-semibold">Phase</th>
                      <th className="py-3 px-4 text-left font-semibold">{lang === 'bn' ? 'মডিউল' : 'Module'}</th>
                      <th className="py-3 px-4 text-left font-semibold">{lang === 'bn' ? 'বিবরণ' : 'Description'}</th>
                      <th className="py-3 px-4 text-left font-semibold">Primary Table</th>
                      <th className="py-3 px-4 text-right font-semibold">{lang === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {ERP_MODULES.map((m) => (
                      <tr key={m.code} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600">P{m.phase}</td>
                        <td className="py-2.5 px-4 font-semibold text-[#0f2942] whitespace-nowrap">{lang === 'bn' ? m.nameBn : m.nameEn}</td>
                        <td className="py-2.5 px-4 text-slate-600">{lang === 'bn' ? m.descriptionBn : m.descriptionEn}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-500">{m.primaryTable}</td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            onClick={() => handleModuleToggleAttempt(m.code, !m.defaultEnabled)}
                            className="px-2.5 py-1 border border-slate-300 rounded text-[11px] font-semibold hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                          >
                            {lang === 'bn' ? 'টগল চেষ্টা করুন' : 'Toggle (Auth)'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. RBAC ROLES & AUDIT */}
          {section === 'rbac' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? '২১টি রোল ও গ্র্যানুলার পারমিশন ম্যাট্রিক্স' : '21 Roles & Granular Permissions Matrix'}</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {lang === 'bn'
                    ? `প্রতিটি রোলের সাথে অনুষদ/বিভাগ-স্কোপড ৮টি পারমিশন (${PERMISSION_ACTIONS.join(', ')}) ও append-only audit_logs যুক্ত।`
                    : `Department/faculty-scoped checks enforcing ${PERMISSION_ACTIONS.join(', ')} with append-only audit_logs.`}
                </p>
              </div>
              <div className="border border-slate-200 bg-white rounded-md overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-semibold">Code</th>
                      <th className="py-2.5 px-4 text-left font-semibold">{lang === 'bn' ? 'ভূমিকা' : 'Role'}</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Scope</th>
                      <th className="py-2.5 px-4 text-left font-semibold">{lang === 'bn' ? 'দায়িত্বের পরিধি' : 'Authority Summary'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {SYSTEM_ROLES.map((r) => (
                      <tr key={r.code} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-4 font-mono text-slate-700">{r.code}</td>
                        <td className="py-2.5 px-4 font-semibold text-[#0f2942]">{lang === 'bn' ? r.nameBn : r.nameEn}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-600">{r.scope}</td>
                        <td className="py-2.5 px-4 text-slate-600">{lang === 'bn' ? r.summaryBn : r.summaryEn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. WEBSITE CMS (32 PAGES) */}
          {section === 'cms' && (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'দ্বিভাষিক ওয়েবসাইট CMS (৩২টি পেজ)' : 'Bilingual Website CMS (32 Pages)'}</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {lang === 'bn'
                    ? 'পেজ, ব্যানার, মেনু, নোটিশ, SEO এবং শিডিউলড পাবলিকেশন `cms_pages` টেবিলে সংরক্ষিত হবে।'
                    : 'Manage bilingual Bengali/English copy, banners, menus, SEO metadata, and scheduled publishing via cms_pages.'}
                </p>
              </div>
              <div className="border border-slate-200 bg-white rounded-md overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2.5 px-4 text-left">#</th>
                      <th className="py-2.5 px-4 text-left">Slug</th>
                      <th className="py-2.5 px-4 text-left">{lang === 'bn' ? 'বাংলা শিরোনাম' : 'English Title'}</th>
                      <th className="py-2.5 px-4 text-left">Group</th>
                      <th className="py-2.5 px-4 text-left">CMS State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {PUBLIC_PAGES.map((p) => (
                      <tr key={p.slug}>
                        <td className="py-2 px-4 font-mono tabular-nums text-slate-500">{p.id}</td>
                        <td className="py-2 px-4 font-mono text-slate-700">/{p.slug}</td>
                        <td className="py-2 px-4 font-medium text-[#0f2942]">{lang === 'bn' ? p.titleBn : p.titleEn}</td>
                        <td className="py-2 px-4 font-mono text-slate-500">{p.group}</td>
                        <td className="py-2 px-4 text-slate-600">Awaiting Supabase CMS</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. ADMISSION (EMBEDDED) */}
          {section === 'admission' && (
            <AdmissionPortal
              lang={lang}
              onToggleLang={onToggleLang}
              onBackHome={onBackHome}
              onOpenErp={(s) => setSection(s || 'overview')}
              embedded
            />
          )}

          {/* 6. ACADEMICS, SIS & ROUTINE CONFLICT CHECKER */}
          {section === 'academics' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'SIS লাইফসাইকেল ও রুটিন কনফ্লিক্ট ডিটেক্টর' : 'SIS Lifecycle & Routine Conflict Detector'}</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {lang === 'bn' ? '৯-ধাপের শিক্ষার্থী জীবনচক্র ও সার্ভার-ভিত্তিক ক্লাস রুটিন ওভারল্যাপ যাচাই টুল।' : '9-stage student lifecycle and live server-backed room/instructor conflict detection.'}
                </p>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-9 border border-slate-200 rounded-md bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                {STUDENT_LIFECYCLE_STAGES.map((st) => (
                  <div key={st.code} className="p-3">
                    <div className="font-mono text-[11px] text-slate-400">0{st.step}</div>
                    <div className="mt-1 text-[11px] font-semibold text-[#0f2942]">{lang === 'bn' ? st.bn : st.en}</div>
                  </div>
                ))}
              </div>

              <div className="border border-slate-200 rounded-md bg-white p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h2 className="text-base font-semibold text-[#0f2942]">
                    {lang === 'bn' ? 'লাইভ রুটিন কনফ্লিক্ট চেকার (POST /api/tools/routine-check)' : 'Live Routine Conflict Checker'}
                  </h2>
                  <button onClick={runRoutineCheck} className="px-4 py-2 text-xs font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-md cursor-pointer">
                    {lang === 'bn' ? 'কনফ্লিক্ট যাচাই করুন' : 'Check Conflicts'}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3 text-left">Course</th>
                        <th className="py-2 px-3 text-left">Room</th>
                        <th className="py-2 px-3 text-left">Instructor</th>
                        <th className="py-2 px-3 text-left">Day</th>
                        <th className="py-2 px-3 text-left">Start</th>
                        <th className="py-2 px-3 text-left">End</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {slots.map((s, idx) => (
                        <tr key={s.id}>
                          <td className="p-2"><input value={s.courseCode} onChange={(e) => setSlots((p) => p.map((x, i) => i === idx ? { ...x, courseCode: e.target.value } : x))} className="w-24 px-2 py-1 border border-slate-300 rounded font-mono" /></td>
                          <td className="p-2"><input value={s.room} onChange={(e) => setSlots((p) => p.map((x, i) => i === idx ? { ...x, room: e.target.value } : x))} className="w-24 px-2 py-1 border border-slate-300 rounded font-mono" /></td>
                          <td className="p-2"><input value={s.instructor} onChange={(e) => setSlots((p) => p.map((x, i) => i === idx ? { ...x, instructor: e.target.value } : x))} className="w-28 px-2 py-1 border border-slate-300 rounded" /></td>
                          <td className="p-2">
                            <select value={s.day} onChange={(e) => setSlots((p) => p.map((x, i) => i === idx ? { ...x, day: e.target.value } : x))} className="px-2 py-1 border border-slate-300 rounded bg-white">
                              {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].map((d) => <option key={d}>{d}</option>)}
                            </select>
                          </td>
                          <td className="p-2"><input type="time" value={s.start} onChange={(e) => setSlots((p) => p.map((x, i) => i === idx ? { ...x, start: e.target.value } : x))} className="px-2 py-1 border border-slate-300 rounded font-mono" /></td>
                          <td className="p-2"><input type="time" value={s.end} onChange={(e) => setSlots((p) => p.map((x, i) => i === idx ? { ...x, end: e.target.value } : x))} className="px-2 py-1 border border-slate-300 rounded font-mono" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {routineRes && (
                  <div className={`mt-4 p-3 rounded-md border text-xs ${routineRes.conflictFree ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                    {routineRes.conflictFree ? (
                      <div className="flex items-center gap-2 font-semibold"><CheckCircle2 className="w-4 h-4" /> Conflict-free schedule verified.</div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-semibold"><XCircle className="w-4 h-4" /> {routineRes.conflicts.length} conflict(s) detected:</div>
                        {routineRes.conflicts.map((c, i) => (
                          <div key={i} className="font-mono">{c.a} ↔ {c.b} [{c.reason}]: {c.detail}</div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 7. EXAMS, GPA CALCULATOR & A4 CERTIFICATE PREVIEW */}
          {section === 'exams' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'পরীক্ষা নিয়ন্ত্রণ, GPA ক্যালকুলেটর ও সনদপত্র' : 'Examinations, GPA Calculator & A4 Certificates'}</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {lang === 'bn' ? 'UGC বাংলাদেশ ৪.০০ গ্রেডিং স্কেল অনুযায়ী লাইভ ক্রেডিট-ভিত্তিক হিসাব এবং ১১ ধরনের A4 প্রিন্ট টেমপ্লেট।' : 'Live UGC Bangladesh 4.00 credit-weighted GPA calculator and 11 printable A4 document templates.'}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 border border-slate-200 rounded-md bg-white p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-semibold text-[#0f2942]">GPA / CGPA Calculator</h2>
                    <button onClick={runGpa} className="px-4 py-1.5 text-xs font-semibold text-white bg-[#1d4ed8] rounded-md cursor-pointer">
                      {lang === 'bn' ? 'হিসাব করুন' : 'Calculate GPA'}
                    </button>
                  </div>
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-2 text-left">Course Code</th>
                        <th className="py-2 px-2 text-right">Credits</th>
                        <th className="py-2 px-2 text-right">Marks (0-100)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {gpaRows.map((row, idx) => (
                        <tr key={idx}>
                          <td className="p-2"><input value={row.code} onChange={(e) => setGpaRows((p) => p.map((r, i) => i === idx ? { ...r, code: e.target.value } : r))} className="w-28 px-2 py-1 border border-slate-300 rounded font-mono" /></td>
                          <td className="p-2 text-right"><input type="number" step="0.5" value={row.credits} onChange={(e) => setGpaRows((p) => p.map((r, i) => i === idx ? { ...r, credits: Number(e.target.value) } : r))} className="w-20 px-2 py-1 border border-slate-300 rounded font-mono text-right" /></td>
                          <td className="p-2 text-right"><input type="number" value={row.marks} onChange={(e) => setGpaRows((p) => p.map((r, i) => i === idx ? { ...r, marks: Number(e.target.value) } : r))} className="w-20 px-2 py-1 border border-slate-300 rounded font-mono text-right" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {gpaResult && (
                    <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap gap-6 text-sm">
                      <div><span className="text-slate-500">GPA:</span> <strong className="font-mono text-[#0f2942] tabular-nums">{gpaResult.gpa.toFixed(2)} / 4.00</strong></div>
                      <div><span className="text-slate-500">Attempted:</span> <strong className="font-mono tabular-nums">{gpaResult.totalCredits}</strong></div>
                      <div><span className="text-slate-500">Earned:</span> <strong className="font-mono tabular-nums">{gpaResult.earnedCredits}</strong></div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 border border-slate-200 rounded-md bg-white p-6">
                  <h2 className="text-base font-semibold text-[#0f2942] mb-3">UGC BD 4.00 Grading Scale</h2>
                  <div className="grid grid-cols-2 gap-x-4 text-xs divide-y divide-slate-100">
                    {UGC_GRADING_BANDS.map((b) => (
                      <div key={b.letter} className="py-1.5 flex items-center justify-between">
                        <span className="font-mono font-semibold text-[#0f2942]">{b.letter}</span>
                        <span className="font-mono text-slate-600 tabular-nums">{b.min}–{b.max} · {b.point.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* A4 Printable Certificate / Transcript Template Preview */}
              <div className="border border-slate-200 rounded-md bg-white p-6">
                <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-base font-semibold text-[#0f2942]">
                      {lang === 'bn' ? 'A4 বাংলা ইউনিকোড ডকুমেন্ট টেমপ্লেট (১১ ধরন)' : 'A4 Bengali Unicode Document Templates (11 Types)'}
                    </h2>
                    <p className="text-xs text-slate-500">Template preview only — real issued serials require authorized database approval.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select value={certType} onChange={(e) => setCertType(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white">
                      {CERTIFICATE_TYPES.map((c) => (
                        <option key={c.code} value={c.code}>{lang === 'bn' ? c.bn : c.en}</option>
                      ))}
                    </select>
                    <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0f2942] rounded-md cursor-pointer">
                      <Printer className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'প্রিন্ট A4' : 'Print A4'}</span>
                    </button>
                  </div>
                </div>

                <div className="border border-slate-300 rounded-sm p-8 bg-slate-50/40 max-w-2xl mx-auto text-center">
                  <div className="text-lg font-bold text-[#0f2942]">গাইবান্ধা বিশ্ববিদ্যালয়</div>
                  <div className="text-sm font-semibold text-slate-700">University of Gaibandha</div>
                  <div className="mt-4 pt-4 border-t border-slate-300 text-base font-semibold text-[#0f2942]">
                    {activeCert.bn} · {activeCert.en}
                  </div>
                  <p className="mt-4 text-xs text-slate-600 leading-relaxed">
                    TEMPLATE PREVIEW — সিরিয়াল নম্বর, শিক্ষার্থীর স্থায়ী আইডি, অনুমোদিত স্বাক্ষর ও ক্রিপ্টোগ্রাফিক QR ভেরিফিকেশন টোকেন (`issued_documents`) Supabase ডেটাবেস অনুমোদনের পর স্বয়ংক্রিয়ভাবে যুক্ত হবে।
                  </p>
                  <div className="mt-6 flex justify-between text-[11px] font-mono text-slate-500 border-t border-slate-200 pt-3">
                    <span>Serial: PENDING_APPROVAL</span>
                    <span>QR: AWAITING_QR_SIGNING_SECRET</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 8. FINANCE & DOUBLE-ENTRY GL VALIDATOR */}
          {section === 'finance' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'ফাইন্যান্স, BDT লেজার ও ডাবল-এন্ট্রি ভাউচার ভ্যালিডেটর' : 'Finance, BDT Ledger & Double-Entry Validator'}</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {lang === 'bn' ? 'সব আর্থিক হিসাব PostgreSQL-এ BIGINT paisa (100 paisa = 1 BDT) হিসেবে সংরক্ষিত হয়।' : 'All currency stored as integer BIGINT paisa (100 paisa = 1 BDT) preventing floating-point drift.'}
                </p>
              </div>

              <div className="border border-slate-200 rounded-md bg-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-[#0f2942]">Double-Entry Journal Validator (BDT)</h2>
                  <button onClick={runJournalValidate} className="px-4 py-1.5 text-xs font-semibold text-white bg-[#1d4ed8] rounded-md cursor-pointer">
                    {lang === 'bn' ? 'ব্যালেন্স যাচাই করুন' : 'Validate Balance'}
                  </button>
                </div>
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3 text-left">Account Code</th>
                      <th className="py-2 px-3 text-right">Debit (BDT ৳)</th>
                      <th className="py-2 px-3 text-right">Credit (BDT ৳)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {journalLines.map((l, idx) => (
                      <tr key={idx}>
                        <td className="p-2">
                          <select value={l.accountCode} onChange={(e) => setJournalLines((p) => p.map((x, i) => i === idx ? { ...x, accountCode: e.target.value } : x))} className="px-2 py-1 border border-slate-300 rounded bg-white">
                            {CHART_OF_ACCOUNTS_SEED.map((a) => (
                              <option key={a.code} value={a.code}>{a.code} — {lang === 'bn' ? a.bn : a.en}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2 text-right"><input type="number" value={l.debitBdt} onChange={(e) => setJournalLines((p) => p.map((x, i) => i === idx ? { ...x, debitBdt: Number(e.target.value) } : x))} className="w-32 px-2 py-1 border border-slate-300 rounded font-mono text-right" /></td>
                        <td className="p-2 text-right"><input type="number" value={l.creditBdt} onChange={(e) => setJournalLines((p) => p.map((x, i) => i === idx ? { ...x, creditBdt: Number(e.target.value) } : x))} className="w-32 px-2 py-1 border border-slate-300 rounded font-mono text-right" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {journalRes && (
                  <div className={`mt-4 p-3 rounded-md border text-xs flex flex-wrap gap-5 ${journalRes.balanced ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                    <strong>{journalRes.balanced ? 'BALANCED (SUM Dr = SUM Cr)' : 'UNBALANCED'}</strong>
                    <span className="font-mono tabular-nums">Debit: ৳{journalRes.totalDebitBdt.toLocaleString()}</span>
                    <span className="font-mono tabular-nums">Credit: ৳{journalRes.totalCreditBdt.toLocaleString()}</span>
                    <span className="font-mono tabular-nums">Diff: ৳{journalRes.differenceBdt.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-md bg-white overflow-x-auto">
                <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm text-[#0f2942]">Chart of Accounts Starter Tree</div>
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2 px-4 text-left">Code</th>
                      <th className="py-2 px-4 text-left">{lang === 'bn' ? 'হিসাবের নাম' : 'Account Name'}</th>
                      <th className="py-2 px-4 text-left">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {CHART_OF_ACCOUNTS_SEED.map((a) => (
                      <tr key={a.code}>
                        <td className="py-2 px-4 font-mono text-slate-700">{a.code}</td>
                        <td className="py-2 px-4 text-slate-900">{lang === 'bn' ? a.bn : a.en}</td>
                        <td className="py-2 px-4 font-mono text-slate-500">{a.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 9. HR & PAYROLL CALCULATOR */}
          {section === 'hr' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'HR ও পেরোল ক্যালকুলেটর (BDT)' : 'HR & Payroll Calculator (BDT)'}</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {lang === 'bn' ? 'বায়োমেট্রিক হাজিরা ইন্টিগ্রেশন ঐচ্ছিক; ম্যানুয়াল হাজিরা ও পেরোল কেবল HR/Finance রোলে সীমাবদ্ধ।' : 'Restricted to HR_OFFICER and ACCOUNTS_OFFICER roles. Biometric device sync is optional.'}
                </p>
              </div>
              <div className="border border-slate-200 rounded-md bg-white p-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  {([
                    ['basicBdt', 'Basic Salary (৳)'],
                    ['houseRentPct', 'House Rent (%)'],
                    ['medicalBdt', 'Medical Allowance (৳)'],
                    ['transportBdt', 'Transport (৳)'],
                    ['overtimeBdt', 'Overtime (৳)'],
                    ['bonusBdt', 'Bonus (৳)'],
                    ['pfPct', 'Provident Fund (%)'],
                    ['taxBdt', 'Tax Deduction (৳)'],
                  ] as const).map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-slate-600 mb-1">{label}</label>
                      <input
                        type="number"
                        value={payrollInput[key]}
                        onChange={(e) => setPayrollInput((p) => ({ ...p, [key]: Number(e.target.value) || 0 }))}
                        className="w-full px-3 py-2 font-mono tabular-nums border border-slate-300 rounded-md"
                      />
                    </div>
                  ))}
                </div>
                <button onClick={runPayroll} className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#1d4ed8] rounded-md cursor-pointer">
                  {lang === 'bn' ? 'নেট বেতন হিসাব করুন' : 'Compute Net Salary'}
                </button>
                {payrollRes && (
                  <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
                    <div><div className="text-slate-500">House Rent</div><div className="font-mono font-semibold tabular-nums">৳{payrollRes.houseRentBdt.toLocaleString()}</div></div>
                    <div><div className="text-slate-500">Gross</div><div className="font-mono font-semibold tabular-nums">৳{payrollRes.grossBdt.toLocaleString()}</div></div>
                    <div><div className="text-slate-500">PF Deduction</div><div className="font-mono font-semibold tabular-nums">৳{payrollRes.pfBdt.toLocaleString()}</div></div>
                    <div><div className="text-slate-500">Total Deductions</div><div className="font-mono font-semibold tabular-nums text-red-700">৳{payrollRes.deductionsBdt.toLocaleString()}</div></div>
                    <div><div className="text-slate-500">Net Payable</div><div className="font-mono text-base font-bold tabular-nums text-[#0f2942]">৳{payrollRes.netBdt.toLocaleString()}</div></div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 10. CAMPUS SERVICES, LIBRARY, RESEARCH, SCHOLARSHIPS */}
          {section === 'campus' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'গ্রন্থাগার, গবেষণা, বৃত্তি ও ক্যাম্পাস সেবা' : 'Library, Research, Scholarships & Campus Services'}</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-slate-200 rounded-md bg-white p-6">
                  <h2 className="text-base font-semibold text-[#0f2942] mb-2">{lang === 'bn' ? 'গ্রন্থাগার জরিমানা ক্যালকুলেটর (BDT)' : 'Library Overdue Fine Calculator (BDT)'}</h2>
                  <p className="text-xs text-slate-500 mb-3">Rate: ৳{finePerDayBdt}/day (configurable in library module settings)</p>
                  <div className="flex items-center gap-3">
                    <input type="number" min={0} value={overdueDays} onChange={(e) => setOverdueDays(Math.max(0, Number(e.target.value) || 0))} className="w-28 px-3 py-2 font-mono tabular-nums border border-slate-300 rounded-md text-sm" />
                    <span className="text-sm text-slate-600">{lang === 'bn' ? 'বিলম্বিত দিন =' : 'overdue days ='}</span>
                    <span className="font-mono text-lg font-bold text-[#0f2942] tabular-nums">৳{overdueDays * finePerDayBdt}</span>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-md bg-white p-6">
                  <h2 className="text-base font-semibold text-[#0f2942] mb-2">{lang === 'bn' ? 'বৃত্তি ও আর্থিক সহায়তা (৭ ক্যাটাগরি)' : 'Scholarships & Financial Aid (7 Categories)'}</h2>
                  <ul className="text-xs text-slate-700 space-y-1.5">
                    {SCHOLARSHIP_CATEGORIES.map((s) => (
                      <li key={s.code} className="flex justify-between border-b border-slate-100 pb-1">
                        <span>{lang === 'bn' ? s.bn : s.en}</span>
                        <span className="font-mono text-slate-400">{s.code}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {[
                  { title: lang === 'bn' ? 'হোস্টেল ব্যবস্থাপনা' : 'Hostel Management', table: 'hostels · rooms · beds', desc: lang === 'bn' ? 'বেড বরাদ্দ, ওয়েটিং লিস্ট, ভিজিটর ও ক্লিয়ারেন্স।' : 'Allotments, waiting list, attendance, and clearance.' },
                  { title: lang === 'bn' ? 'পরিবহন ব্যবস্থাপনা' : 'Transport Management', table: 'vehicles · transport_routes', desc: lang === 'bn' ? 'রুট, সিট বরাদ্দ, জ্বালানি ও ঐচ্ছিক GPS।' : 'Routes, drivers, fuel logs, and optional GPS port.' },
                  { title: lang === 'bn' ? 'শিক্ষার্থী সেবা ও অভিযোগ' : 'Student Services & Tickets', table: 'service_tickets', desc: lang === 'bn' ? 'ইউনিক টিকেট আইডি, আপিল, রিচেক ও হেল্প ডেস্ক।' : 'Ticketed appeals, recheck requests, and lost/found.' },
                ].map((c) => (
                  <div key={c.title} className="border border-slate-200 rounded-md bg-white p-5">
                    <div className="font-semibold text-sm text-[#0f2942]">{c.title}</div>
                    <div className="font-mono text-[11px] text-slate-500 mt-1">{c.table}</div>
                    <p className="mt-2 text-slate-600">{c.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 11. GOVERNANCE */}
          {section === 'governance' && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'বিশ্ববিদ্যালয় শাসন, সিন্ডিকেট ও কমিটি' : 'University Governance & Statutory Bodies'}</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {GOVERNANCE_BODIES.map((g) => (
                  <div key={g.code} className="border border-slate-200 rounded-md bg-white p-4 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-[#0f2942]">{lang === 'bn' ? g.bn : g.en}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{lang === 'bn' ? g.en : g.bn}</div>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">{g.code}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 12. SCHEMA & PRISMA EXPLORER */}
          {section === 'schema' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'সম্পূর্ণ PostgreSQL স্কিমা ও Prisma পোর্টেবিলিটি' : 'PostgreSQL Schema & Prisma Portability'}</h1>
                  <p className="text-sm text-slate-600 mt-1">
                    {lang === 'bn' ? 'Supabase SQL স্কিমা, সিড ডেটা এবং Vercel/Next.js Prisma রেফারেন্স ফাইল সরাসরি ডাউনলোড করুন।' : 'Download complete production SQL DDL, seed data, and Prisma schema directly.'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a href="/api/db/export/supabase_schema.sql" className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0f2942] rounded-md"><FileText className="w-3.5 h-3.5" /> SQL DDL</a>
                  <a href="/api/db/export/schema.prisma" className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0f2942] border border-slate-300 bg-white rounded-md"><Layers className="w-3.5 h-3.5" /> Prisma</a>
                </div>
              </div>

              <div className="space-y-4">
                {SCHEMA_DOMAINS.map((dom) => (
                  <div key={dom.id} className="border border-slate-200 rounded-md bg-white overflow-x-auto">
                    <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-semibold text-[#0f2942]">
                      {lang === 'bn' ? dom.titleBn : dom.titleEn}
                    </div>
                    <table className="w-full text-xs">
                      <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2 px-4 text-left font-medium">Table(s)</th>
                          <th className="py-2 px-4 text-left font-medium">Key Columns</th>
                          <th className="py-2 px-4 text-left font-medium">Constraints</th>
                          <th className="py-2 px-4 text-left font-medium">Purpose</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dom.tables.map((t) => (
                          <tr key={t.name}>
                            <td className="py-2.5 px-4 font-mono text-[#0f2942] whitespace-nowrap">{t.name}</td>
                            <td className="py-2.5 px-4 font-mono text-slate-600">{t.keyFields}</td>
                            <td className="py-2.5 px-4 text-slate-600">{t.constraints}</td>
                            <td className="py-2.5 px-4 text-slate-700">{t.purpose}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 13. INTEGRATIONS CONSOLE */}
          {section === 'integrations' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">{lang === 'bn' ? 'ইন্টিগ্রেশন অ্যাডাপ্টার কনসোল (১৩টি প্রোভাইডার)' : 'Integration Adapters Console (13 Providers)'}</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {lang === 'bn'
                    ? 'কোনো ভুয়া পেমেন্ট/OTP/বোর্ড ফলাফল এখানে চালু দেখানো হয় না। প্রতিটি প্রোভাইডারের আসল এনভায়রনমেন্ট অবস্থা নিচে দেখানো হলো।'
                    : 'Zero mocked providers. Live server environment detection reports exact missing credentials.'}
                </p>
              </div>

              {probeMsg && (
                <div className="p-4 border border-amber-200 bg-amber-50 rounded-md text-xs text-amber-900">
                  <div className="font-semibold">HTTP {probeMsg.status} · {probeMsg.code}: {probeMsg.message}</div>
                  {probeMsg.missingKeys && (
                    <div className="mt-1 font-mono text-[11px]">Missing Env: {probeMsg.missingKeys.join(', ')}</div>
                  )}
                </div>
              )}

              <div className="border border-slate-200 rounded-md bg-white overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-3 px-4 text-left font-semibold">Provider</th>
                      <th className="py-3 px-4 text-left font-semibold">Category</th>
                      <th className="py-3 px-4 text-left font-semibold">Status</th>
                      <th className="py-3 px-4 text-left font-semibold">Required Env Keys</th>
                      <th className="py-3 px-4 text-right font-semibold">Check</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(health?.integrations ?? []).map((it) => (
                      <tr key={it.providerCode} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-[#0f2942]">{it.displayName}</div>
                          <div className="text-[11px] text-slate-500">{lang === 'bn' ? it.purposeBn : it.purposeEn}</div>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">{it.category}</td>
                        <td className="py-2.5 px-4 font-mono whitespace-nowrap">
                          <span className={it.status === 'CONFIGURED' ? 'text-green-700 font-semibold' : 'text-amber-700'}>
                            {it.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500">
                          {it.requiredEnvKeys.join(', ')}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            onClick={() => probeIntegration(it.providerCode)}
                            className="px-2.5 py-1 border border-slate-300 rounded text-[11px] font-semibold hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                          >
                            {lang === 'bn' ? 'টেস্ট' : 'Probe'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
