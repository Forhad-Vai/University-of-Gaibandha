import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronRight,
  Globe,
  GraduationCap,
  Layers,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  EXAM_CENTERS,
  PUBLIC_PAGES,
  UNIT_A_DEPARTMENTS,
  UNIT_B_DEPARTMENTS,
  UNIT_B_TOTAL_SEATS,
  type Lang,
  type PublicPageItem,
} from '../shared/erpDomain';

const CAMPUS_HERO = '/src/assets/images/ug_campus_hero_1798266550373.jpg';
const LIBRARY_HALL = '/src/assets/images/ug_library_hall_1798266551097.jpg';
const SCIENCE_LAB = '/src/assets/images/ug_science_lab_1798266549621.jpg';
const AUDITORIUM_HALL = '/src/assets/images/ug_auditorium_1798266551165.jpg';

interface PublicWebsiteProps {
  lang: Lang;
  onToggleLang: () => void;
  onOpenAdmission: () => void;
  onOpenErp: (section?: string) => void;
  dbConfigured: boolean;
}

const PAGE_GROUPS: { key: 'ALL' | PublicPageItem['group']; bn: string; en: string }[] = [
  { key: 'ALL', bn: 'সকল পেজ (৩২)', en: 'All Pages (32)' },
  { key: 'ABOUT', bn: 'পরিচিতি', en: 'About' },
  { key: 'LEADERSHIP', bn: 'নেতৃত্ব', en: 'Leadership' },
  { key: 'ACADEMICS', bn: 'একাডেমিক', en: 'Academics' },
  { key: 'ADMISSION', bn: 'ভর্তি ও ফলাফল', en: 'Admission' },
  { key: 'RESEARCH', bn: 'গবেষণা', en: 'Research' },
  { key: 'CAMPUS', bn: 'ক্যাম্পাস সেবা', en: 'Campus' },
  { key: 'MEDIA', bn: 'নোটিশ ও মিডিয়া', en: 'Media' },
  { key: 'INFO', bn: 'তথ্য ও যোগাযোগ', en: 'Info' },
];

export default function PublicWebsite({
  lang,
  onToggleLang,
  onOpenAdmission,
  onOpenErp,
  dbConfigured,
}: PublicWebsiteProps) {
  const [groupFilter, setGroupFilter] = useState<'ALL' | PublicPageItem['group']>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPage, setSelectedPage] = useState<PublicPageItem | null>(null);
  const [unitTab, setUnitTab] = useState<'A' | 'B'>('B');

  const filteredPages = PUBLIC_PAGES.filter((p) => {
    const matchesGroup = groupFilter === 'ALL' || p.group === groupFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.titleBn.toLowerCase().includes(q) ||
      p.titleEn.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q);
    return matchesGroup && matchesQuery;
  });

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Strict 3-Zone Single-Row Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            onClick={() => {
              setSelectedPage(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-lg font-bold tracking-tight text-[#0f2942] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'bn' ? 'গাইবান্ধা বিশ্ববিদ্যালয়' : 'University of Gaibandha'}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button onClick={() => scrollTo('about-section')} className="hover:text-[#0f2942] transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              {lang === 'bn' ? 'পরিচিতি' : 'About'}
            </button>
            <button onClick={() => scrollTo('faculties-section')} className="hover:text-[#0f2942] transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              {lang === 'bn' ? 'বিভাগসমূহ' : 'Departments'}
            </button>
            <button onClick={onOpenAdmission} className="hover:text-[#0f2942] transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              {lang === 'bn' ? 'ভর্তি' : 'Admission'}
            </button>
            <button onClick={() => scrollTo('directory-section')} className="hover:text-[#0f2942] transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              {lang === 'bn' ? 'ওয়েবসাইট পেজ' : 'Directory'}
            </button>
            <button onClick={onToggleLang} className="hover:text-[#1d4ed8] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer">
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onOpenErp('overview')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0f2942] hover:bg-[#163a5c] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'bn' ? 'ERP কনসোল' : 'ERP Console'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Split — Balanced 2-column with items-stretch */}
      <section className="max-w-[1280px] mx-auto px-6 pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-4">
                {lang === 'bn'
                  ? 'বাংলাদেশ · ডিজিটাল ইউনিভার্সিটি ERP ও পাবলিক পোর্টাল · মুদ্রা: BDT (৳)'
                  : 'Bangladesh · Digital University ERP & Public Portal · Currency: BDT (৳)'}
              </p>
              <h1
                className="text-4xl lg:text-[46px] font-bold leading-[1.12] tracking-tight text-[#0f2942] max-w-xl"
                style={{ textWrap: 'balance' }}
              >
                {lang === 'bn'
                  ? 'গাইবান্ধা বিশ্ববিদ্যালয় — সমন্বিত ডিজিটাল ক্যাম্পাস ও ERP ইকোসিস্টেম'
                  : 'University of Gaibandha — Unified Digital Campus & ERP Ecosystem'}
              </h1>
              <p className="mt-5 text-[15px] leading-relaxed text-slate-600 max-w-lg">
                {lang === 'bn'
                  ? 'ভর্তি, শিক্ষার্থী তথ্য ব্যবস্থা (SIS), একাডেমিক, LMS, পরীক্ষা নিয়ন্ত্রণ, ফাইন্যান্স লেজার, HR, গ্রন্থাগার, গবেষণা, হোস্টেল, পরিবহন ও প্রশাসন — একক Supabase PostgreSQL আর্কিটেকচারে পরিচালিত।'
                  : 'Admissions, Student Information System, Academics, LMS, Examinations, BDT Finance Ledger, HR, Library, Research, Hostels, Transport, and Governance united on a normalized Supabase PostgreSQL architecture.'}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={onOpenAdmission}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'ভর্তি যোগ্যতা যাচাই করুন' : 'Check Admission Eligibility'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onOpenErp('schema')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0f2942] border border-slate-300 hover:border-slate-400 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'ডাটাবেস ও আর্কিটেকচার' : 'Architecture & Schema'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full h-full min-h-[320px] lg:min-h-[380px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={CAMPUS_HERO}
                alt={lang === 'bn' ? 'গাইবান্ধা বিশ্ববিদ্যালয় একাডেমিক ভবন' : 'University of Gaibandha academic campus'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
              <p className="absolute bottom-4 left-5 right-5 text-xs text-white/90">
                {lang === 'bn'
                  ? 'ক্যাম্পাস ভিজ্যুয়াল · অফিসিয়াল ছবি CMS মিডিয়া গ্যালারি থেকে হালনাগাদযোগ্য'
                  : 'Architectural concept visual · Replaceable via Website CMS media registry'}
              </p>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Structural Specification Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="py-5 pr-6">
            <div className="font-mono text-2xl font-semibold text-[#0f2942] tabular-nums">17 + 9</div>
            <div className="mt-1 text-xs text-slate-600">
              {lang === 'bn' ? 'ইউনিট A (১৭) ও ইউনিট B (৯) বিভাগ' : 'Unit A (17) & Unit B (9) Departments'}
            </div>
          </div>
          <div className="py-5 lg:px-6">
            <div className="font-mono text-2xl font-semibold text-[#0f2942] tabular-nums">{UNIT_B_TOTAL_SEATS}</div>
            <div className="mt-1 text-xs text-slate-600">
              {lang === 'bn' ? 'ইউনিট B মোট আসন (ইউনিট A কনফিগারযোগ্য)' : 'Unit B Total Seats (Unit A Configurable)'}
            </div>
          </div>
          <div className="py-5 pr-6 lg:px-6">
            <div className="font-mono text-2xl font-semibold text-[#0f2942] tabular-nums">32</div>
            <div className="mt-1 text-xs text-slate-600">
              {lang === 'bn' ? 'দ্বিভাষিক পাবলিক ওয়েবসাইট পেজ (CMS)' : 'Bilingual Public Website Pages (CMS)'}
            </div>
          </div>
          <div className="py-5 lg:pl-6">
            <div className="font-mono text-2xl font-semibold text-[#0f2942] tabular-nums">22</div>
            <div className="mt-1 text-xs text-slate-600">
              {lang === 'bn' ? 'মডুলার ERP ডোমেইন ও ২১টি রোল' : 'Modular ERP Domains & 21 RBAC Roles'}
            </div>
          </div>
        </div>
      </section>

      {/* Honest Institutional State Notice (Zero fake news/accreditations) */}
      <section className="max-w-[1280px] mx-auto px-6 py-4">
        <div className="border border-slate-200 bg-slate-50 rounded-md px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-slate-700">
            <span className="font-semibold text-[#0f2942]">
              {lang === 'bn' ? 'CMS ও ডেটাবেস অবস্থা: ' : 'CMS & Database Status: '}
            </span>
            {dbConfigured
              ? lang === 'bn'
                ? 'Supabase PostgreSQL কানেকশন এনভায়রনমেন্ট পাওয়া গেছে। বিস্তারিত স্বাস্থ্য পরীক্ষা ERP কনসোলে দেখুন।'
                : 'Supabase PostgreSQL environment variables detected. View live connectivity checks inside the ERP Console.'
              : lang === 'bn'
                ? 'Supabase ক্রেডেনশিয়াল এখনো যুক্ত হয়নি। কোনো কাল্পনিক নাম, সরকারি অনুমোদন বা নকল নোটিশ এখানে দেখানো হচ্ছে না।'
                : 'Awaiting Supabase credentials. Zero fabricated leadership names, approvals, or fake notices are displayed.'}
          </div>
          <button
            onClick={() => onOpenErp('integrations')}
            className="text-xs font-semibold text-[#1d4ed8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'bn' ? 'ইন্টিগ্রেশন স্ট্যাটাস দেখুন' : 'View Integration Status'}
          </button>
        </div>
      </section>

      {/* About & Campus Pillars (3 generated photos) */}
      <section id="about-section" className="max-w-[1280px] mx-auto px-6 py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl lg:text-3xl font-bold text-[#0f2942] tracking-tight" style={{ textWrap: 'balance' }}>
            {lang === 'bn'
              ? 'শিক্ষা, গবেষণা ও প্রশাসনিক স্বচ্ছতার জন্য একক প্ল্যাটফর্ম'
              : 'One Platform for Scholarship, Research & Transparent Governance'}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            {lang === 'bn'
              ? 'ভর্তি থেকে স্নাতক ও অ্যালামনাই পর্যন্ত প্রতিটি একাডেমিক, আর্থিক ও প্রশাসনিক প্রক্রিয়া একীভূত ডেটাবেস এবং ভূমিকা-ভিত্তিক নিয়ন্ত্রণে সংরক্ষিত।'
              : 'Every academic, financial, and administrative workflow from admission to graduation and alumni relations runs on one audited relational schema.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="flex flex-col border border-slate-200 rounded-md overflow-hidden bg-white">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              <img src={LIBRARY_HALL} alt={lang === 'bn' ? 'কেন্দ্রীয় গ্রন্থাগার' : 'Central library hall'} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs text-slate-500 mb-1.5">
                  {lang === 'bn' ? 'গ্রন্থাগার · গবেষণা · থিসিস' : 'Library · Research · Thesis'}
                </div>
                <h3 className="text-base font-semibold text-[#0f2942]">
                  {lang === 'bn' ? 'কেন্দ্রীয় গ্রন্থাগার ও ডিজিটাল আর্কাইভ' : 'Central Library & Digital Archive'}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {lang === 'bn'
                    ? 'ISBN, বারকোড/QR ইস্যু, নবায়ন, সংরক্ষণ এবং থিসিস আর্কাইভের জন্য সম্পূর্ণ ডিজিটাল ক্যাটালগ ও জরিমানা ব্যবস্থাপনা।'
                    : 'ISBN and barcode/QR circulation, renewals, reservations, overdue fine calculation, and thesis archival records.'}
                </p>
              </div>
              <button onClick={() => onOpenErp('campus')} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8] hover:underline cursor-pointer">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'গ্রন্থাগার মডিউল দেখুন' : 'Open Library Module'}</span>
              </button>
            </div>
          </article>

          <article className="flex flex-col border border-slate-200 rounded-md overflow-hidden bg-white">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              <img src={SCIENCE_LAB} alt={lang === 'bn' ? 'বিজ্ঞান ও প্রকৌশল ল্যাবরেটরি' : 'Science and engineering laboratory'} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs text-slate-500 mb-1.5">
                  {lang === 'bn' ? 'ইউনিট A · ১৭টি বিজ্ঞান ও প্রকৌশল বিভাগ' : 'Unit A · 17 Science & Engineering Depts'}
                </div>
                <h3 className="text-base font-semibold text-[#0f2942]">
                  {lang === 'bn' ? 'বিজ্ঞান, প্রকৌশল ও গবেষণাগার' : 'Science, Engineering & Labs'}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {lang === 'bn'
                    ? 'CSE, EEE, ফার্মেসি, বায়োটেকনোলজি ও মৌলিক বিজ্ঞানসহ ১৭টি বিভাগের কোর্স, ল্যাব রুম ও গবেষণা অনুদান ট্র্যাকিং।'
                    : 'Course management, lab scheduling, equipment inventory, and research grants across 17 Unit A departments.'}
                </p>
              </div>
              <button onClick={() => onOpenErp('academics')} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8] hover:underline cursor-pointer">
                <Layers className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'একাডেমিক ও রুটিন টুল' : 'Open Academic Tools'}</span>
              </button>
            </div>
          </article>

          <article className="flex flex-col border border-slate-200 rounded-md overflow-hidden bg-white">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              <img src={AUDITORIUM_HALL} alt={lang === 'bn' ? 'অডিটোরিয়াম ও সিনেট হল' : 'University auditorium and senate hall'} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs text-slate-500 mb-1.5">
                  {lang === 'bn' ? 'শাসন · সিন্ডিকেট · কমিটি' : 'Governance · Syndicate · Committees'}
                </div>
                <h3 className="text-base font-semibold text-[#0f2942]">
                  {lang === 'bn' ? 'প্রশাসন, কমিটি ও ডিজিটাল নথি' : 'Governance, Committees & Records'}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {lang === 'bn'
                    ? 'উপাচার্য, রেজিস্ট্রার, সিন্ডিকেট ও একাডেমিক কাউন্সিলের মিটিং মিনিটস, অফিস অর্ডার ও সম্পূর্ণ অডিট ট্রেইল।'
                    : 'Meeting agendas, resolutions, file tracking, office orders, and append-only audit logs across 10 university bodies.'}
                </p>
              </div>
              <button onClick={() => onOpenErp('governance')} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8] hover:underline cursor-pointer">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'গভর্ন্যান্স মডিউল দেখুন' : 'Open Governance Module'}</span>
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Faculties & Admission Units A / B */}
      <section id="faculties-section" className="border-t border-slate-200 bg-slate-50/70 py-14">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-[#0f2942] tracking-tight">
                {lang === 'bn' ? 'ভর্তি ইউনিট ও বিভাগীয় কাঠামো' : 'Admission Units & Department Catalog'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {lang === 'bn'
                  ? `পরীক্ষা কেন্দ্র: ${EXAM_CENTERS.map((c) => c.nameBn).join(' · ')} | প্রশ্নপত্র: বাংলা ও ইংরেজি`
                  : `Exam Centers: ${EXAM_CENTERS.map((c) => c.nameEn).join(' · ')} | Question Papers: Bengali & English`}
              </p>
            </div>
            <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-md self-start">
              <button
                onClick={() => setUnitTab('B')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  unitTab === 'B' ? 'bg-white text-[#0f2942] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'bn' ? `ইউনিট B — মানবিক (${UNIT_B_TOTAL_SEATS} আসন)` : `Unit B — Humanities (${UNIT_B_TOTAL_SEATS} Seats)`}
              </button>
              <button
                onClick={() => setUnitTab('A')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  unitTab === 'A' ? 'bg-white text-[#0f2942] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'bn' ? 'ইউনিট A — বিজ্ঞান (১৭ বিভাগ)' : 'Unit A — Science (17 Depts)'}
              </button>
            </div>
          </div>

          <div className="border border-slate-200 bg-white rounded-md overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4 text-left font-semibold">{lang === 'bn' ? 'কোড' : 'Code'}</th>
                  <th className="py-3 px-4 text-left font-semibold">{lang === 'bn' ? 'বিভাগের নাম (বাংলা)' : 'Department Name (English)'}</th>
                  <th className="py-3 px-4 text-left font-semibold">{lang === 'bn' ? 'ইংরেজি / বাংলা' : 'Secondary Label'}</th>
                  <th className="py-3 px-4 text-right font-semibold">{lang === 'bn' ? 'অনুমোদিত আসন' : 'Allocated Seats'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(unitTab === 'B' ? UNIT_B_DEPARTMENTS : UNIT_A_DEPARTMENTS).map((dept) => (
                  <tr key={dept.code} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-700">{dept.code}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{lang === 'bn' ? dept.nameBn : dept.nameEn}</td>
                    <td className="py-2.5 px-4 text-slate-600">{lang === 'bn' ? dept.nameEn : dept.nameBn}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-800">
                      {dept.seats !== null ? dept.seats : lang === 'bn' ? 'কনফিগারযোগ্য' : 'Configurable'}
                    </td>
                  </tr>
                ))}
                {unitTab === 'B' && (
                  <tr className="bg-slate-50 font-semibold">
                    <td className="py-2.5 px-4 font-mono text-xs">—</td>
                    <td className="py-2.5 px-4" colSpan={2}>
                      {lang === 'bn' ? 'ইউনিট B সর্বমোট আসন' : 'Unit B Total Seats'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0f2942]">{UNIT_B_TOTAL_SEATS}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={onOpenAdmission}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1d4ed8] hover:underline cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>{lang === 'bn' ? 'পূর্ণাঙ্গ ভর্তি পোর্টাল ও যোগ্যতা পরীক্ষক খুলুন' : 'Open Full Admission Portal & Eligibility Engine'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Complete 32-Page Public Website Directory */}
      <section id="directory-section" className="max-w-[1280px] mx-auto px-6 py-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-[#0f2942] tracking-tight">
              {lang === 'bn' ? 'সম্পূর্ণ পাবলিক ওয়েবসাইট ডিরেক্টরি (৩২টি CMS পেজ)' : 'Complete Public Website Directory (32 CMS Pages)'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {lang === 'bn'
                ? 'যেকোনো পেজ নির্বাচন করে তার দ্বিভাষিক কাঠামো ও CMS সংযোগ অবস্থা দেখুন।'
                : 'Select any page to inspect its bilingual CMS route structure and database publishing status.'}
            </p>
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'bn' ? 'পেজ খুঁজুন...' : 'Search pages...'}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-6">
          {PAGE_GROUPS.map((g) => (
            <button
              key={g.key}
              onClick={() => setGroupFilter(g.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                groupFilter === g.key
                  ? 'bg-[#0f2942] text-white border-[#0f2942]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {lang === 'bn' ? g.bn : g.en}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-slate-200">
          {filteredPages.map((page) => (
            <button
              key={page.slug}
              onClick={() => {
                if (page.slug === 'admission') {
                  onOpenAdmission();
                  return;
                }
                setSelectedPage(page);
              }}
              className="text-left p-4 border-r border-b border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="text-[11px] font-mono text-slate-500">
                  {String(page.id).padStart(2, '0')} · /{page.slug}
                </div>
                <div className="mt-1.5 text-sm font-semibold text-[#0f2942]">
                  {lang === 'bn' ? page.titleBn : page.titleEn}
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {lang === 'bn' ? page.summaryBn : page.summaryEn}
                </p>
              </div>
              <div className="mt-3 text-xs text-[#1d4ed8] font-medium">
                {lang === 'bn' ? 'বিবরণ দেখুন →' : 'Inspect Route →'}
              </div>
            </button>
          ))}
        </div>

        {selectedPage && (
          <div className="mt-6 border border-slate-300 rounded-md bg-slate-50 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  /{selectedPage.slug} · {selectedPage.group} · Table: cms_pages
                </div>
                <h3 className="mt-1 text-xl font-bold text-[#0f2942]">
                  {lang === 'bn' ? selectedPage.titleBn : selectedPage.titleEn}
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    ({lang === 'bn' ? selectedPage.titleEn : selectedPage.titleBn})
                  </span>
                </h3>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed max-w-3xl">
                  {lang === 'bn' ? selectedPage.summaryBn : selectedPage.summaryEn}.{' '}
                  {lang === 'bn'
                    ? 'এই পেজের চূড়ান্ত কনটেন্ট, SEO মেটাডেটা, ব্যানার ও নির্ধারিত প্রকাশের সময় Supabase `cms_pages` টেবিল থেকে পরিচালিত হবে।'
                    : 'Final bilingual body copy, SEO metadata, banners, and scheduled publish timestamps are served directly from the Supabase cms_pages table.'}
                </p>
              </div>
              <button
                onClick={() => setSelectedPage(null)}
                className="px-3 py-1.5 text-xs font-semibold border border-slate-300 bg-white rounded-md hover:bg-slate-100 cursor-pointer shrink-0"
              >
                {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap gap-3 text-xs text-slate-600">
              <span>{lang === 'bn' ? 'বিকল্প: বাংলা ও ইংরেজি' : 'Languages: BN & EN'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? 'অবস্থা: Supabase CMS অপেক্ষমাণ' : 'State: Awaiting Supabase CMS Content'}</span>
              <span aria-hidden="true">·</span>
              <button onClick={() => onOpenErp('cms')} className="text-[#1d4ed8] font-semibold hover:underline cursor-pointer">
                {lang === 'bn' ? 'ERP CMS প্যানেলে সম্পাদনা করুন' : 'Manage in ERP CMS Panel'}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Clean Institutional Footer */}
      <footer className="border-t border-slate-200 bg-[#0f2942] text-slate-200 py-10">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 text-lg font-bold text-white">
              <Building2 className="w-5 h-5" />
              <span>{lang === 'bn' ? 'গাইবান্ধা বিশ্ববিদ্যালয়' : 'University of Gaibandha'}</span>
            </div>
            <p className="mt-2 text-xs text-slate-300 max-w-md leading-relaxed">
              {lang === 'bn'
                ? 'ডিজিটাল ইউনিভার্সিটি ERP ও পাবলিক ওয়েবসাইট ইকোসিস্টেম — Supabase PostgreSQL এবং Vercel-কম্প্যাটিবল মডুলার আর্কিটেকচার।'
                : 'Digital University ERP & Public Website Ecosystem — Supabase PostgreSQL and Vercel-compatible modular architecture.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-xs text-slate-300">
            <button onClick={onOpenAdmission} className="hover:text-white cursor-pointer">
              {lang === 'bn' ? 'ভর্তি পোর্টাল' : 'Admission Portal'}
            </button>
            <button onClick={() => onOpenErp('overview')} className="hover:text-white cursor-pointer">
              {lang === 'bn' ? 'ERP কনসোল' : 'ERP Console'}
            </button>
            <button onClick={() => onOpenErp('schema')} className="hover:text-white cursor-pointer">
              {lang === 'bn' ? 'PostgreSQL স্কিমা' : 'PostgreSQL Schema'}
            </button>
            <button onClick={() => onOpenErp('integrations')} className="hover:text-white cursor-pointer">
              {lang === 'bn' ? 'ইন্টিগ্রেশন স্ট্যাটাস' : 'Integrations'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
