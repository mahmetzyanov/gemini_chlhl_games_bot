import { useState } from 'react';
import { Check, Copy, Database, Globe, ShieldCheck } from 'lucide-react';
import { SQL_TABLES, type SqlTableSpec } from '../data/specificationContent';

const PARSER_PIPELINE = [
  {
    step: '01',
    title: 'Обход SafeLine WAF и инициализация сессии',
    detail:
      'Сайт chlhl.ru использует JS-проверку SafeLineChallenge (при прямом HTTP-запросе отдаёт 403). Клиент scraper/client.py запускает headless Chromium (Playwright), ожидает прохождения челленджа и сохраняет cookies на время цикла.',
  },
  {
    step: '02',
    title: 'Сбор дивизионов (divisions)',
    detail:
      'Из меню турниров и разделов сайта извлекаются все активные дивизионы: external_id (slug/id), name (название), season и канонический URL.',
  },
  {
    step: '03',
    title: 'Сбор команд внутри дивизионов (teams)',
    detail:
      'Для каждого дивизиона парсятся участники турнирной таблицы/заявки: external_id, division_id, name, url.',
  },
  {
    step: '04',
    title: 'Сбор будущих и прошедших игр + адреса стадионов',
    detail:
      'Разбираются календарь и результаты. Если в строке матча указано только имя ледовой арены, парсер подтягивает физический адрес из карточки матча или справочника стадионов chlhl.ru и кэширует словарь arena -> address.',
  },
  {
    step: '05',
    title: 'Дедупликация, diff и откат при сбое',
    detail:
      'По ключу external_key определяются новые матчи, переносы времени/арены и завершённые игры (перенос из upcoming_games в past_games со счётом). При сетевом сбое старые данные в SQLite не удаляются.',
  },
];

export function ParserAndDatabaseSection() {
  const [selectedTableId, setSelectedTableId] = useState<string>(SQL_TABLES[0].id);
  const [tableFilter, setTableFilter] = useState<'all' | 'domain' | 'audit'>('all');
  const [copiedDdl, setCopiedDdl] = useState(false);

  const visibleTables = SQL_TABLES.filter((t) => tableFilter === 'all' || t.group === tableFilter);
  const activeTable: SqlTableSpec =
    visibleTables.find((t) => t.id === selectedTableId) ?? visibleTables[0] ?? SQL_TABLES[0];

  const handleCopyDdl = async () => {
    await navigator.clipboard.writeText(activeTable.ddl);
    setCopiedDdl(true);
    setTimeout(() => setCopiedDdl(false), 1800);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          Интеграция с https://chlhl.ru · Файл БД /data/chlhl_bot.db
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Спецификация парсера chlhl.ru и схемы SQLite
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Контракт извлечения данных Челябинской любительской хоккейной лиги и реляционная структура SQLite в отдельной
          директории <code className="font-mono text-slate-900">/data</code>.
        </p>
      </header>

      <section className="border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-900">01. Пайплайн парсинга сайта chlhl.ru</h2>
          </div>
          <span className="text-xs text-slate-500">Таймаут 30s · 3 ретрая · WAL SQLite</span>
        </div>

        <div className="divide-y divide-slate-200">
          {PARSER_PIPELINE.map((item) => (
            <div key={item.step} className="grid grid-cols-1 gap-2 px-5 py-4 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-4">
                <div className="font-mono text-xs font-medium text-sky-700 tabular-nums">Шаг {item.step}</div>
                <div className="mt-0.5 text-sm font-semibold text-slate-900">{item.title}</div>
              </div>
              <div className="text-sm leading-relaxed text-slate-600 md:col-span-8">{item.detail}</div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-slate-700 shrink-0" />
            <span>
              <strong className="text-slate-900">Важно про SafeLine WAF:</strong> при проверке домена{' '}
              <code className="font-mono text-slate-900">chlhl.ru</code> сервер отдаёт{' '}
              <code className="font-mono text-slate-900">SafeLineChallenge</code> и HTTP 403 для обычных скриптов без JS-движка и не-RU IP.
              Агент-разработчик обязан заложить headless Chromium и опциональный <code className="font-mono text-slate-900">PROXY_URL</code> в конфигурацию.
            </span>
          </div>
        </div>
      </section>

      <section className="border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-900">02. Схема таблиц SQLite (/data/chlhl_bot.db)</h2>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTableFilter('all')}
              className={`px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tableFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Все (7)
            </button>
            <button
              type="button"
              onClick={() => setTableFilter('domain')}
              className={`px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tableFilter === 'domain' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Игры и команды (4)
            </button>
            <button
              type="button"
              onClick={() => setTableFilter('audit')}
              className={`px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tableFilter === 'audit' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Подписки и аудит (3)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="border-b border-slate-200 lg:col-span-4 lg:border-b-0 lg:border-r">
            <div className="divide-y divide-slate-200">
              {visibleTables.map((tbl) => {
                const isActive = tbl.id === activeTable.id;
                return (
                  <button
                    key={tbl.id}
                    type="button"
                    onClick={() => setSelectedTableId(tbl.id)}
                    className={`w-full px-5 py-3.5 text-left transition-colors ${
                      isActive ? 'bg-sky-50/80 text-slate-900' : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold">{tbl.name}</span>
                      <span className="text-xs text-slate-500 tabular-nums">{tbl.columns.length} полей</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{tbl.purpose}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-3">
              <div>
                <div className="font-mono text-sm font-semibold text-slate-900">{activeTable.name}</div>
                <div className="text-xs text-slate-600">{activeTable.purpose}</div>
              </div>
              <button
                type="button"
                onClick={handleCopyDdl}
                className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {copiedDdl ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedDdl ? 'DDL скопирован' : 'Копировать SQL'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-white text-slate-500">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Поле</th>
                    <th className="px-4 py-2.5 font-medium">Тип</th>
                    <th className="px-4 py-2.5 font-medium">Ограничения</th>
                    <th className="px-5 py-2.5 font-medium">Назначение</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeTable.columns.map((col) => (
                    <tr key={col.name} className="hover:bg-slate-50/60">
                      <td className="px-5 py-2.5 font-mono font-medium text-slate-900 whitespace-nowrap">{col.name}</td>
                      <td className="px-4 py-2.5 font-mono text-sky-800 whitespace-nowrap">{col.type}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">{col.constraints}</td>
                      <td className="px-5 py-2.5 text-slate-600">{col.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-200 bg-slate-950 p-5">
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">{activeTable.ddl}</pre>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
