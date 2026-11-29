import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { BotSimulatorSection } from './components/BotSimulatorSection';
import { MarkdownSpecSection } from './components/MarkdownSpecSection';
import { OverviewSection } from './components/OverviewSection';
import { ParserAndDatabaseSection } from './components/ParserAndDatabaseSection';
import { SchedulerAuditSection } from './components/SchedulerAuditSection';
import { FULL_SPEC_MARKDOWN } from './data/specificationContent';

type SectionId = 'overview' | 'parser-db' | 'simulator' | 'scheduler-audit' | 'markdown';

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'overview', label: 'Обзор и стек' },
  { id: 'parser-db', label: 'Парсер и SQLite' },
  { id: 'simulator', label: 'Симулятор UX' },
  { id: 'scheduler-audit', label: 'Расписание и аудит' },
  { id: 'markdown', label: 'SPECIFICATION.md' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyFullSpec = async () => {
    await navigator.clipboard.writeText(FULL_SPEC_MARKDOWN);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveSection('overview')}
            className="text-left text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            ЧЛХЛ Bot Spec
          </button>

          <nav aria-label="Разделы спецификации" className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-sky-600 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleCopyFullSpec}
            className="inline-flex items-center gap-1.5 bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {copiedAll ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedAll ? 'Скопировано' : 'Копировать Spec'}
          </button>
        </div>

        <nav
          aria-label="Мобильная навигация"
          className="flex items-center gap-2 overflow-x-auto border-t border-slate-200 bg-slate-50 px-4 py-2 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        {activeSection === 'overview' && <OverviewSection />}
        {activeSection === 'parser-db' && <ParserAndDatabaseSection />}
        {activeSection === 'simulator' && <BotSimulatorSection />}
        {activeSection === 'scheduler-audit' && <SchedulerAuditSection />}
        {activeSection === 'markdown' && <MarkdownSpecSection />}
      </main>
    </div>
  );
}
