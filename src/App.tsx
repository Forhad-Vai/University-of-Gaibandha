import { useCallback, useEffect, useState } from 'react';
import PublicWebsite from './components/PublicWebsite';
import AdmissionPortal from './components/AdmissionPortal';
import ErpConsole, { type HealthPayload } from './components/ErpConsole';
import type { Lang } from './shared/erpDomain';

type RouteView = 'public' | 'admission' | 'erp';

export default function App() {
  const [lang, setLang] = useState<Lang>('bn');
  const [view, setView] = useState<RouteView>('public');
  const [erpSection, setErpSection] = useState<string>('overview');
  const [health, setHealth] = useState<HealthPayload | null>(null);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data: HealthPayload = await res.json();
        setHealth(data);
      }
    } catch {
      // Keep UI functional even if health check temporarily fails
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  const toggleLang = () => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'));

  const openErp = (section = 'overview') => {
    setErpSection(section);
    setView('erp');
    window.scrollTo({ top: 0 });
  };

  if (view === 'admission') {
    return (
      <AdmissionPortal
        lang={lang}
        onToggleLang={toggleLang}
        onBackHome={() => setView('public')}
        onOpenErp={openErp}
      />
    );
  }

  if (view === 'erp') {
    return (
      <ErpConsole
        lang={lang}
        onToggleLang={toggleLang}
        onBackHome={() => setView('public')}
        initialSection={erpSection}
        health={health}
        onRefreshHealth={fetchHealth}
      />
    );
  }

  return (
    <PublicWebsite
      lang={lang}
      onToggleLang={toggleLang}
      onOpenAdmission={() => {
        setView('admission');
        window.scrollTo({ top: 0 });
      }}
      onOpenErp={openErp}
      dbConfigured={Boolean(health?.database.configured)}
    />
  );
}
