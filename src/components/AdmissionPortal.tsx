import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Globe,
  Lock,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import {
  ADMISSION_ELIGIBILITY_RULES,
  EXAM_CENTERS,
  UNIT_A_DEPARTMENTS,
  UNIT_B_DEPARTMENTS,
  UNIT_B_TOTAL_SEATS,
  type AcademicGroup,
  type EligibilityResult,
  type Lang,
} from '../shared/erpDomain';

interface AdmissionPortalProps {
  lang: Lang;
  onToggleLang: () => void;
  onBackHome: () => void;
  onOpenErp: (section?: string) => void;
  embedded?: boolean;
}

interface ProviderResponse {
  provider: string;
  status: number;
  error: string;
  missingKeys?: string[];
  noteBn?: string;
  noteEn?: string;
}

export default function AdmissionPortal({
  lang,
  onToggleLang,
  onBackHome,
  onOpenErp,
  embedded = false,
}: AdmissionPortalProps) {
  const currentYear = new Date().getFullYear();

  const [sscGroup, setSscGroup] = useState<AcademicGroup>('SCIENCE');
  const [sscGpa, setSscGpa] = useState('4.50');
  const [sscYear, setSscYear] = useState(String(currentYear - 2));
  const [hscGroup, setHscGroup] = useState<AcademicGroup>('SCIENCE');
  const [hscGpa, setHscGpa] = useState('4.25');
  const [hscYear, setHscYear] = useState(String(currentYear));
  const [checking, setChecking] = useState(false);
  const [eligibilityError, setEligibilityError] = useState<string | null>(null);
  const [result, setResult] = useState<EligibilityResult | null>(null);

  const [selectedUnits, setSelectedUnits] = useState<('A' | 'B')[]>(['A', 'B']);
  const [examCenter, setExamCenter] = useState('DHK');
  const [questionLang, setQuestionLang] = useState<'BN' | 'EN'>('BN');
  const [unitASeats, setUnitASeats] = useState<Record<string, number>>(() =>
    Object.fromEntries(UNIT_A_DEPARTMENTS.map((d) => [d.code, 0])),
  );
  const [providerMsg, setProviderMsg] = useState<ProviderResponse | null>(null);
  const [probingProvider, setProbingProvider] = useState<string | null>(null);

  const unitATotalConfigured = Object.values(unitASeats).reduce((sum, n) => sum + (Number.isFinite(n) ? Math.max(0, n) : 0), 0);

  const handleCheckEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setEligibilityError(null);
    try {
      const res = await fetch('/api/admission/check-eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sscGroup,
          sscGpa: Number(sscGpa),
          sscYear: Number(sscYear),
          hscGroup,
          hscGpa: Number(hscGpa),
          hscYear: Number(hscYear),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEligibilityError(data.error || 'Validation failed.');
        setResult(null);
      } else {
        setResult(data);
        setSelectedUnits(data.eligibleUnits);
      }
    } catch {
      setEligibilityError(lang === 'bn' ? 'সার্ভারের সাথে যোগাযোগ ব্যর্থ হয়েছে।' : 'Failed to reach admission validation API.');
    } finally {
      setChecking(false);
    }
  };

  const probeIntegration = async (providerCode: string) => {
    setProbingProvider(providerCode);
    setProviderMsg(null);
    try {
      const res = await fetch(`/api/integrations/${providerCode}/initiate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'admission_portal' }),
      });
      const data = await res.json();
      setProviderMsg({
        provider: providerCode,
        status: res.status,
        error: data.error || 'Provider unavailable.',
        missingKeys: data.missingKeys,
        noteBn: data.noteBn,
        noteEn: data.noteEn,
      });
    } catch {
      setProviderMsg({
        provider: providerCode,
        status: 500,
        error: 'Network error contacting integration guard.',
      });
    } finally {
      setProbingProvider(null);
    }
  };

  const toggleUnit = (unit: 'A' | 'B') => {
    setSelectedUnits((prev) =>
      prev.includes(unit) ? prev.filter((u) => u !== unit) : [...prev, unit],
    );
  };

  const content = (
    <div className={embedded ? '' : 'max-w-[1280px] mx-auto px-6 py-8'}>
      {!embedded && (
        <div className="mb-8">
          <div className="text-xs font-mono text-slate-500 mb-2">
            {lang === 'bn' ? 'ভর্তি ব্যবস্থা · ইউনিট A ও ইউনিট B' : 'Admission Management · Units A & B'}
          </div>
          <h1 className="text-3xl font-bold text-[#0f2942] tracking-tight">
            {lang === 'bn'
              ? 'গাইবান্ধা বিশ্ববিদ্যালয় — ভর্তি যোগ্যতা ও আবেদন পোর্টাল'
              : 'University of Gaibandha — Admission Eligibility & Application Portal'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-3xl">
            {lang === 'bn'
              ? 'SSC ও HSC ফলাফল আলাদাভাবে যাচাই করা হয়। OTP, শিক্ষা বোর্ড যাচাই ও পেমেন্ট গেটওয়ে (SSLCommerz / bKash / Nagad) ক্রেডেনশিয়াল ছাড়া চালু দেখানো হয় না।'
              : 'SSC and HSC GPAs are evaluated separately. OTP, Education Board checks, and payment gateways (SSLCommerz / bKash / Nagad) remain honestly marked as awaiting integration until real credentials are provided.'}
          </p>
        </div>
      )}

      {/* Rules Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 border border-slate-200 rounded-md divide-y md:divide-y-0 md:divide-x divide-slate-200 bg-slate-50 mb-8">
        <div className="p-4">
          <div className="text-xs text-slate-500">{lang === 'bn' ? 'অনুমোদিত পাসের বছর' : 'Passing Year Window'}</div>
          <div className="mt-1 font-mono text-base font-semibold text-[#0f2942] tabular-nums">
            {currentYear - 2} – {currentYear}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">{lang === 'bn' ? 'বিজ্ঞান ও ব্যবসায় শিক্ষা' : 'Science & Business'}</div>
          <div className="mt-1 font-mono text-base font-semibold text-[#0f2942] tabular-nums">
            SSC ≥ 3.00 · HSC ≥ 3.00
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">{lang === 'bn' ? 'মানবিক বিভাগ' : 'Humanities Group'}</div>
          <div className="mt-1 font-mono text-base font-semibold text-[#0f2942] tabular-nums">
            SSC ≥ 2.50 · HSC ≥ 2.50
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">{lang === 'bn' ? 'পরীক্ষা কেন্দ্র (পেমেন্টে লক)' : 'Exam Centers (Locks on Pay)'}</div>
          <div className="mt-1 text-sm font-semibold text-[#0f2942]">
            {EXAM_CENTERS.map((c) => (lang === 'bn' ? c.nameBn : c.nameEn)).join(' · ')}
          </div>
        </div>
      </div>

      {/* Interactive Server-Backed Eligibility Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
        <form onSubmit={handleCheckEligibility} className="lg:col-span-6 border border-slate-200 rounded-md p-6 bg-white">
          <h2 className="text-lg font-semibold text-[#0f2942]">
            {lang === 'bn' ? '১. সার্ভার-ভিত্তিক যোগ্যতা যাচাই (Live Rule Engine)' : '1. Server-Side Eligibility Checker'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'bn'
              ? 'প্রতিটি পরীক্ষা আলাদাভাবে যাচাই হবে (`POST /api/admission/check-eligibility`)'
              : 'Each examination checked separately (POST /api/admission/check-eligibility)'}
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{lang === 'bn' ? 'SSC বিভাগ' : 'SSC Group'}</label>
              <select
                value={sscGroup}
                onChange={(e) => setSscGroup(e.target.value as AcademicGroup)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
              >
                {(Object.keys(ADMISSION_ELIGIBILITY_RULES) as AcademicGroup[]).map((g) => (
                  <option key={g} value={g}>{lang === 'bn' ? ADMISSION_ELIGIBILITY_RULES[g].labelBn : ADMISSION_ELIGIBILITY_RULES[g].labelEn}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{lang === 'bn' ? 'SSC পাসের বছর' : 'SSC Year'}</label>
              <input type="number" value={sscYear} onChange={(e) => setSscYear(e.target.value)} min={2000} max={2040} className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{lang === 'bn' ? 'SSC GPA (৫.০০)' : 'SSC GPA (5.00)'}</label>
              <input type="number" step="0.01" min="0" max="5" value={sscGpa} onChange={(e) => setSscGpa(e.target.value)} className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md" required />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{lang === 'bn' ? 'HSC বিভাগ' : 'HSC Group'}</label>
              <select
                value={hscGroup}
                onChange={(e) => setHscGroup(e.target.value as AcademicGroup)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
              >
                {(Object.keys(ADMISSION_ELIGIBILITY_RULES) as AcademicGroup[]).map((g) => (
                  <option key={g} value={g}>{lang === 'bn' ? ADMISSION_ELIGIBILITY_RULES[g].labelBn : ADMISSION_ELIGIBILITY_RULES[g].labelEn}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{lang === 'bn' ? 'HSC পাসের বছর' : 'HSC Year'}</label>
              <input type="number" value={hscYear} onChange={(e) => setHscYear(e.target.value)} min={2000} max={2040} className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{lang === 'bn' ? 'HSC GPA (৫.০০)' : 'HSC GPA (5.00)'}</label>
              <input type="number" step="0.01" min="0" max="5" value={hscGpa} onChange={(e) => setHscGpa(e.target.value)} className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md" required />
            </div>
          </div>

          {eligibilityError && (
            <div className="mt-4 p-3 rounded-md border border-red-200 bg-red-50 text-xs text-red-700">
              {eligibilityError}
            </div>
          )}

          <button
            type="submit"
            disabled={checking}
            className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-50 rounded-md transition-colors cursor-pointer"
          >
            {checking
              ? lang === 'bn' ? 'যাচাই হচ্ছে...' : 'Checking...'
              : lang === 'bn' ? 'যোগ্যতা যাচাই করুন' : 'Evaluate Eligibility'}
          </button>
        </form>

        <div className="lg:col-span-6 border border-slate-200 rounded-md p-6 bg-white flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0f2942]">
              {lang === 'bn' ? 'যাচাইয়ের ফলাফল' : 'Eligibility Evaluation Result'}
            </h2>
            {!result ? (
              <p className="mt-3 text-sm text-slate-500">
                {lang === 'bn'
                  ? 'বামপাশের ফর্মে SSC ও HSC তথ্য দিয়ে “যোগ্যতা যাচাই করুন” বাটনে ক্লিক করুন।'
                  : 'Enter SSC and HSC records on the left and click Evaluate Eligibility.'}
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                <div className={`p-3 rounded-md border flex items-center gap-2.5 text-sm font-semibold ${result.eligible ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                  {result.eligible ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                  <span>
                    {result.eligible
                      ? lang === 'bn'
                        ? `যোগ্য — আবেদনযোগ্য ইউনিট: ${result.eligibleUnits.join(', ')}`
                        : `Eligible — Qualifying Units: ${result.eligibleUnits.join(', ')}`
                      : lang === 'bn'
                        ? 'অযোগ্য — নিচের শর্তগুলো পূরণ হয়নি'
                        : 'Not Eligible — Review failed criteria below'}
                  </span>
                </div>

                <ul className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                  {result.checks.map((c) => (
                    <li key={c.key} className="px-4 py-2.5 flex items-start justify-between gap-3 text-xs">
                      <div>
                        <div className="font-semibold text-slate-900">{lang === 'bn' ? c.labelBn : c.labelEn}</div>
                        <div className="text-slate-600 mt-0.5">{lang === 'bn' ? c.detailBn : c.detailEn}</div>
                      </div>
                      <span className={`font-mono font-semibold shrink-0 ${c.passed ? 'text-green-700' : 'text-red-700'}`}>
                        {c.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-500">
            {lang === 'bn'
              ? 'ডুপ্লিকেট আবেদন প্রতিরোধ: PostgreSQL UNIQUE(applicant_id, cycle_id, unit_id) ও প্রতি ইউনিটে সর্বোচ্চ একটি সফল পেমেন্ট।'
              : 'Duplicate prevention: PostgreSQL UNIQUE(applicant_id, cycle_id, unit_id) and partial unique index enforcing one verified payment per unit.'}
          </div>
        </div>
      </div>

      {/* Application Preferences & Honest External Gateways */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
        <div className="lg:col-span-6 border border-slate-200 rounded-md p-6 bg-white">
          <h2 className="text-lg font-semibold text-[#0f2942]">
            {lang === 'bn' ? '২. ইউনিট, পরীক্ষা কেন্দ্র ও প্রশ্নপত্রের ভাষা' : '2. Unit Selection, Exam Center & Language'}
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <div className="text-xs font-medium text-slate-700 mb-2">{lang === 'bn' ? 'ইউনিট নির্বাচন (একাধিক ইউনিটে আবেদন সম্ভব)' : 'Select Eligible Units (Multi-unit supported)'}</div>
              <div className="flex gap-3">
                {(['A', 'B'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => toggleUnit(u)}
                    className={`px-4 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                      selectedUnits.includes(u)
                        ? 'bg-[#0f2942] text-white border-[#0f2942]'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {u === 'A'
                      ? lang === 'bn' ? 'ইউনিট A — বিজ্ঞান' : 'Unit A — Science'
                      : lang === 'bn' ? 'ইউনিট B — মানবিক (৬৯০)' : 'Unit B — Humanities (690)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">{lang === 'bn' ? 'পরীক্ষা কেন্দ্র' : 'Examination Center'}</label>
                <select value={examCenter} onChange={(e) => setExamCenter(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white">
                  {EXAM_CENTERS.map((c) => (
                    <option key={c.code} value={c.code}>{lang === 'bn' ? c.nameBn : c.nameEn}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">{lang === 'bn' ? 'প্রশ্নপত্রের ভাষা' : 'Question Paper Language'}</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setQuestionLang('BN')}
                    className={`py-2 text-xs font-semibold border rounded-md cursor-pointer ${questionLang === 'BN' ? 'bg-[#0f2942] text-white border-[#0f2942]' : 'border-slate-300 text-slate-700'}`}
                  >
                    বাংলা
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestionLang('EN')}
                    className={`py-2 text-xs font-semibold border rounded-md cursor-pointer ${questionLang === 'EN' ? 'bg-[#0f2942] text-white border-[#0f2942]' : 'border-slate-300 text-slate-700'}`}
                  >
                    English
                  </button>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-md border border-slate-200 bg-slate-50 flex items-start gap-2 text-xs text-slate-700">
              <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                {lang === 'bn'
                  ? 'নিরাপত্তা নিয়ম: সার্ভার-ভেরিফায়েড পেমেন্ট সম্পন্ন হওয়ার পর পরীক্ষা কেন্দ্র এবং প্রশ্নপত্রের ভাষা স্বয়ংক্রিয়ভাবে লক (`center_and_lang_locked = true`) হয়ে যাবে।'
                  : 'Integrity rule: Once a payment is verified server-side, examination center and question language are permanently locked (center_and_lang_locked = true).'}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 border border-slate-200 rounded-md p-6 bg-white">
          <h2 className="text-lg font-semibold text-[#0f2942]">
            {lang === 'bn' ? '৩. OTP, বোর্ড যাচাই ও পেমেন্ট গেটওয়ে (Real Integration Guard)' : '3. OTP, Board Verification & Payments (No Fakes)'}
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            {lang === 'bn'
              ? 'কোনো ভুয়া OTP বা নকল পেমেন্ট তৈরি করা হয় না। নিচের যেকোনো বাটনে ক্লিক করে সার্ভারের প্রকৃত অবস্থা যাচাই করুন।'
              : 'Zero fake OTPs, fake board results, or mock payments. Click any provider below to probe its live server status.'}
          </p>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { code: 'SMS_GATEWAY', label: 'SMS OTP' },
              { code: 'BD_EDU_BOARD', label: 'Education Board' },
              { code: 'SSLCOMMERZ', label: 'SSLCommerz' },
              { code: 'BKASH', label: 'bKash' },
              { code: 'NAGAD', label: 'Nagad' },
              { code: 'OBJECT_STORAGE', label: 'Photo/Sign Upload' },
            ].map((p) => (
              <button
                key={p.code}
                type="button"
                disabled={probingProvider === p.code}
                onClick={() => probeIntegration(p.code)}
                className="px-3 py-2.5 text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 rounded-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          {providerMsg && (
            <div className="mt-4 p-4 rounded-md border border-amber-200 bg-amber-50 text-xs text-amber-900">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>HTTP {providerMsg.status} · {providerMsg.provider} — {providerMsg.error}</span>
              </div>
              {providerMsg.missingKeys && providerMsg.missingKeys.length > 0 && (
                <div className="mt-2 font-mono text-[11px] text-amber-800">
                  Required Env Keys: {providerMsg.missingKeys.join(', ')}
                </div>
              )}
              <div className="mt-1.5 text-amber-800">
                {lang === 'bn' ? providerMsg.noteBn : providerMsg.noteEn}
              </div>
            </div>
          )}

          <div className="mt-4 p-3 rounded-md border border-slate-200 bg-slate-50 text-xs text-slate-600 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <span>
              {lang === 'bn'
                ? 'বাংলাদেশ শিক্ষা বোর্ড যাচাইয়ের ক্ষেত্রে অফিসিয়াল CAPTCHA ও নীতিমালা অনুসরণ করা হবে—অ্যান্টি-বট বাইপাস সম্পূর্ণ নিষিদ্ধ।'
                : 'Bangladesh Education Board verification strictly respects official CAPTCHA and terms of service—anti-bot bypass is prohibited.'}
            </span>
          </div>
        </div>
      </div>

      {/* Unit A Configurable Seat Table & Unit B Fixed 690 Seats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-slate-200 rounded-md bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#0f2942]">
                {lang === 'bn' ? 'ইউনিট A — বিজ্ঞান (১৭ বিভাগ, কনফিগারযোগ্য)' : 'Unit A — Science (17 Depts, Configurable)'}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === 'bn' ? 'Supabase যুক্ত হলে অ্যাডমিন এখানে আসন সংরক্ষণ করতে পারবেন' : 'Persists to admission_unit_departments once Supabase is linked'}
              </p>
            </div>
            <div className="font-mono text-sm font-semibold text-[#0f2942] tabular-nums">
              {unitATotalConfigured} {lang === 'bn' ? 'আসন' : 'seats'}
            </div>
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2 px-4 text-left font-semibold text-slate-600">Code</th>
                  <th className="py-2 px-4 text-left font-semibold text-slate-600">{lang === 'bn' ? 'বিভাগ' : 'Department'}</th>
                  <th className="py-2 px-4 text-right font-semibold text-slate-600">{lang === 'bn' ? 'আসন' : 'Seats'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {UNIT_A_DEPARTMENTS.map((d) => (
                  <tr key={d.code}>
                    <td className="py-2 px-4 font-mono text-slate-600">{d.code}</td>
                    <td className="py-2 px-4 text-slate-900">{lang === 'bn' ? d.nameBn : d.nameEn}</td>
                    <td className="py-1.5 px-4 text-right">
                      <input
                        type="number"
                        min={0}
                        max={2000}
                        value={unitASeats[d.code]}
                        onChange={(e) =>
                          setUnitASeats((prev) => ({ ...prev, [d.code]: Math.max(0, Number(e.target.value) || 0) }))
                        }
                        className="w-20 px-2 py-1 text-right font-mono tabular-nums border border-slate-300 rounded"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-slate-200 rounded-md bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#0f2942]">
                {lang === 'bn' ? 'ইউনিট B — মানবিক (৯ বিভাগ)' : 'Unit B — Humanities (9 Departments)'}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === 'bn' ? 'প্রাথমিক ভর্তি কনফিগারেশন অনুযায়ী ৬৯০ আসন' : 'Exact initial admission specification totaling 690 seats'}
              </p>
            </div>
            <div className="font-mono text-sm font-semibold text-[#0f2942] tabular-nums">
              {UNIT_B_TOTAL_SEATS} {lang === 'bn' ? 'আসন' : 'seats'}
            </div>
          </div>
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4 text-left font-semibold text-slate-600">Code</th>
                <th className="py-2.5 px-4 text-left font-semibold text-slate-600">{lang === 'bn' ? 'বিভাগ' : 'Department'}</th>
                <th className="py-2.5 px-4 text-right font-semibold text-slate-600">{lang === 'bn' ? 'আসন' : 'Seats'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {UNIT_B_DEPARTMENTS.map((d) => (
                <tr key={d.code}>
                  <td className="py-2.5 px-4 font-mono text-slate-600">{d.code}</td>
                  <td className="py-2.5 px-4 text-slate-900">{lang === 'bn' ? d.nameBn : d.nameEn}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900">{d.seats}</td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-semibold">
                <td className="py-2.5 px-4 font-mono">—</td>
                <td className="py-2.5 px-4">{lang === 'bn' ? 'সর্বমোট' : 'Total'}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0f2942]">{UNIT_B_TOTAL_SEATS}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <button
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0f2942] hover:text-[#1d4ed8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'bn' ? 'গাইবান্ধা বিশ্ববিদ্যালয়' : 'University of Gaibandha'}</span>
          </button>
          <div className="flex items-center gap-4">
            <button onClick={onToggleLang} className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0f2942] cursor-pointer">
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>
            <button
              onClick={() => onOpenErp('overview')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0f2942] hover:bg-[#163a5c] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'bn' ? 'ERP কনসোল' : 'ERP Console'}
            </button>
          </div>
        </div>
      </header>
      {content}
    </div>
  );
}
