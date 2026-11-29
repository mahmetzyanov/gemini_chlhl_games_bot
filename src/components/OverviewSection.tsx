import { useState } from 'react';
import { Check, Copy, FolderTree, KeyRound, ShieldAlert, Terminal } from 'lucide-react';

const ENV_TEMPLATE = `BOT_TOKEN=1234567890:AAF_your_telegram_bot_token_here
DB_PATH=data/chlhl_bot.db
AUDIT_LOG_PATH=data/bot_audit.log
BASE_URL=https://chlhl.ru
TIMEZONE=Asia/Yekaterinburg
SCRAPE_TIMEOUT_MS=30000
SCRAPE_HEADLESS=true`;

const PROJECT_TREE = `chlhl-telegram-bot/
├── .env                    # BOT_TOKEN и локальные настройки (не в git)
├── .env.example            # Шаблон переменных окружения
├── requirements.txt        # aiogram, python-dotenv, aiosqlite, apscheduler, playwright, beautifulsoup4
├── main.py                 # Инициализация БД, первичный парсинг, запуск планировщика и бота
├── config.py               # Загрузка BOT_TOKEN из .env и валидация
├── data/                   # Отдельная папка для файла SQLite и журнала аудита
│   ├── chlhl_bot.db        # База данных SQLite (7 таблиц)
│   └── bot_audit.log       # Журнал событий подключений и подписок
├── db/
│   ├── schema.py           # Создание таблиц и индексов при старте
│   └── repository.py       # CRUD, upsert игр, подписки и аудит аккаунтов
├── scraper/
│   ├── client.py           # Playwright-клиент с прохождением SafeLine WAF
│   ├── parser.py           # Парсер дивизионов, команд, будущих и прошедших игр
│   └── sync_service.py     # Сверка снапшотов (diff) и постановка уведомлений
├── bot/
│   ├── keyboards.py        # Inline-подсказки дивизионов/команд и «В главное меню»
│   ├── callbacks.py        # Типизированные CallbackData
│   ├── notifier.py         # Дедуплицированная рассылка обновлений подписчикам
│   └── handlers/
│       ├── start.py        # /start, профиль пользователя и аудит первого подключения
│       ├── games.py        # Будущие и прошедшие игры (по дивизионам и по командам)
│       └── subscriptions.py# Мультивыбор подписок на дивизионы и команды
└── scheduler/
    └── jobs.py             # Запуск при старте + каждый астрономический час (00 минут)`;

const STACK_ROWS = [
  { layer: 'Язык и среда', choice: 'Python 3.11+', rationale: 'Асинхронная работа с Telegram API, парсером и планировщиком в одном процессе' },
  { layer: 'Telegram API', choice: 'aiogram 3.13+', rationale: 'Типизированные CallbackData, Inline-клавиатуры, FSM для поиска команд и middleware аудита' },
  { layer: 'Конфигурация', choice: 'python-dotenv', rationale: 'Строгое чтение BOT_TOKEN из файла .env с отказом запуска при пустом значении' },
  { layer: 'Парсер сайта', choice: 'Playwright + BeautifulSoup4', rationale: 'Обход SafeLine WAF JS-челленджа на chlhl.ru и устойчивый разбор HTML-таблиц' },
  { layer: 'Хранилище данных', choice: 'SQLite (/data/chlhl_bot.db)', rationale: 'Режим WAL для конкурентного чтения/записи без внешнего сервера БД' },
  { layer: 'Планировщик', choice: 'APScheduler (AsyncIOScheduler)', rationale: 'Первичный запуск при старте + CronTrigger(minute=0) раз в астрономический час' },
];

export function OverviewSection() {
  const [copiedEnv, setCopiedEnv] = useState(false);

  const handleCopyEnv = async () => {
    await navigator.clipboard.writeText(ENV_TEMPLATE);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 1800);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          Спецификация для разработчиков и ИИ-агентов · Источник данных chlhl.ru · Python 3.11+
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900" style={{ textWrap: 'balance' }}>
          Telegram-бот расписания, результатов и подписок ЧЛХЛ
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-600">
          Самодостаточное техническое задание для разработки бота на Python: автоматический парсинг{' '}
          <span className="font-mono text-sm text-slate-800">https://chlhl.ru</span>, хранение дивизионов, команд,
          предстоящих и прошедших игр в SQLite внутри папки <span className="font-mono text-sm text-slate-800">/data</span>,
          почасовое обновление и полный аудит Telegram-аккаунтов.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Таблицы SQLite</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">7</div>
          <div className="mt-1 text-xs text-slate-500">4 игровых · 3 аудита и подписок</div>
        </div>
        <div className="border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Цикл обновления</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">1 час</div>
          <div className="mt-1 text-xs text-slate-500">Старт + 00 мин каждого часа</div>
        </div>
        <div className="border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Расположение БД</div>
          <div className="mt-1 font-mono text-lg font-semibold text-slate-900">/data</div>
          <div className="mt-1 text-xs text-slate-500">Автосоздание директории</div>
        </div>
        <div className="border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Защита источника</div>
          <div className="mt-1 text-lg font-bold text-amber-700">SafeLine WAF</div>
          <div className="mt-1 text-xs text-slate-500">Требуется Playwright-контекст</div>
        </div>
      </section>

      <section className="border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-base font-semibold text-slate-900">01. Рекомендуемый технологический стек</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              <tr>
                <th className="px-5 py-3">Уровень</th>
                <th className="px-5 py-3">Выбор</th>
                <th className="px-5 py-3">Инженерное обоснование</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {STACK_ROWS.map((row) => (
                <tr key={row.layer} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-medium text-slate-900 whitespace-nowrap">{row.layer}</td>
                  <td className="px-5 py-3 font-mono text-xs font-medium text-sky-800 whitespace-nowrap">{row.choice}</td>
                  <td className="px-5 py-3 text-slate-600">{row.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <FolderTree className="h-4 w-4 text-slate-500" />
              <h2 className="text-base font-semibold text-slate-900">02. Целевая структура репозитория</h2>
            </div>
            <span className="text-xs text-slate-500">Дерево модулей Python</span>
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-800">{PROJECT_TREE}</pre>
        </div>

        <div className="flex flex-col justify-between border border-slate-200 bg-white">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-slate-500" />
                <h2 className="text-base font-semibold text-slate-900">03. Контракт файла .env</h2>
              </div>
              <button
                type="button"
                onClick={handleCopyEnv}
                className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {copiedEnv ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedEnv ? 'Скопировано' : 'Копировать .env'}
              </button>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-800">{ENV_TEMPLATE}</pre>
          </div>

          <div className="border-t border-slate-200 bg-amber-50/60 px-5 py-4">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div className="text-xs leading-relaxed text-slate-700">
                <span className="font-semibold text-slate-900">Обязательная проверка при старте:</span> если переменная{' '}
                <code className="font-mono text-slate-900">BOT_TOKEN</code> отсутствует в <code className="font-mono text-slate-900">.env</code> или
                не задана в окружении, <code className="font-mono text-slate-900">config.py</code> выбрасывает{' '}
                <code className="font-mono text-slate-900">RuntimeError</code> до инициализации поллинга. Токен никогда
                не хардкодится в исходниках.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5">
          <Terminal className="h-4 w-4 text-slate-500" />
          <h2 className="text-base font-semibold text-slate-900">04. Критерии приёмки реализации</h2>
        </div>
        <ol className="divide-y divide-slate-200 text-sm text-slate-700">
          <li className="px-5 py-3">
            <span className="font-mono text-xs font-semibold text-slate-500 mr-2 tabular-nums">01.</span>
            Бот автоматически создаёт каталог <code className="font-mono text-xs text-slate-900">/data</code> и файл SQLite{' '}
            <code className="font-mono text-xs text-slate-900">/data/chlhl_bot.db</code> со всеми таблицами при первом запуске.
          </li>
          <li className="px-5 py-3">
            <span className="font-mono text-xs font-semibold text-slate-500 mr-2 tabular-nums">02.</span>
            Парсер извлекает дивизионы, команды, будущие игры (день, время, стадион, адрес, соперник) и прошедшие игры (день, время, счёт, соперник, стадион, адрес).
          </li>
          <li className="px-5 py-3">
            <span className="font-mono text-xs font-semibold text-slate-500 mr-2 tabular-nums">03.</span>
            Пользователю не нужно знать названия дивизионов и команд наизусть — все списки отображаются интерактивными подсказками и фильтром.
          </li>
          <li className="px-5 py-3">
            <span className="font-mono text-xs font-semibold text-slate-500 mr-2 tabular-nums">04.</span>
            Подписка поддерживает множественный выбор дивизионов и команд; на каждом экране присутствует кнопка возврата в Главное меню.
          </li>
          <li className="px-5 py-3">
            <span className="font-mono text-xs font-semibold text-slate-500 mr-2 tabular-nums">05.</span>
            Каждый аккаунт фиксируется со всеми доступными полями Telegram User API, временем первого подключения и историей подписок/отписок.
          </li>
        </ol>
      </section>
    </div>
  );
}
