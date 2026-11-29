import { Clock, UserCheck } from 'lucide-react';
import { TELEGRAM_USER_FIELDS } from '../data/specificationContent';

const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`);

const APSCHEDULER_CODE = `from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

def setup_scheduler(bot, db, timezone: str) -> AsyncIOScheduler:
    scheduler = AsyncIOScheduler(timezone=timezone)
    scheduler.add_job(
        sync_league_data,
        trigger=CronTrigger(minute=0, timezone=timezone),  # 00:00, 01:00, ..., 23:00
        kwargs={"bot": bot, "db": db, "is_startup": False},
        id="hourly_chlhl_sync",
        coalesce=True,
        max_instances=1,
        misfire_grace_time=300,
        replace_existing=True,
    )
    return scheduler`;

export function SchedulerAuditSection() {
  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          APScheduler CronTrigger(minute=0) · Telegram User API · SQLite + data/bot_audit.log
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Расписание обновлений и аудит аккаунтов
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Регламент синхронизации данных с <code className="font-mono text-slate-900">chlhl.ru</code> и полный перечень
          метаданных Telegram-пользователей, фиксируемых при подключении, подписке и отписке.
        </p>
      </header>

      <section className="border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-900">01. Триггеры обновления данных</h2>
          </div>
          <span className="text-xs text-slate-500">При старте + каждый астрономический час</span>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold text-slate-900">Сетка запусков по астрономическим часам</div>
              <p className="mt-1 text-xs text-slate-600">
                Первый прогон запускается немедленно при старте процесса (<code className="font-mono">is_startup=True</code>),
                затем строго в начале каждого часа:
              </p>
              <div className="mt-3 grid grid-cols-6 gap-1.5">
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    className="border border-slate-200 bg-white py-1.5 text-center font-mono text-xs text-slate-800 tabular-nums"
                  >
                    {hour}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full border border-slate-200 bg-slate-950 p-4">
              <div className="mb-2 text-xs font-medium text-slate-400">scheduler/jobs.py</div>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
                {APSCHEDULER_CODE}
              </pre>
            </div>
          </div>
        </div>
      </section>

      <section className="border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-900">
              02. Извлекаемые данные Telegram-аккаунта и аудит событий
            </h2>
          </div>
          <span className="text-xs text-slate-500">Запись в таблицу users и user_audit_logs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3 font-medium">Поле в БД</th>
                <th className="px-4 py-3 font-medium">Источник aiogram</th>
                <th className="px-4 py-3 font-medium">Тип</th>
                <th className="px-5 py-3 font-medium">Описание</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {TELEGRAM_USER_FIELDS.map((item) => (
                <tr key={item.field} className="hover:bg-slate-50/70">
                  <td className="px-5 py-2.5 font-mono font-medium text-slate-900 whitespace-nowrap">{item.field}</td>
                  <td className="px-4 py-2.5 font-mono text-sky-800 whitespace-nowrap">{item.source}</td>
                  <td className="px-4 py-2.5 font-mono text-slate-500 whitespace-nowrap">{item.type}</td>
                  <td className="px-5 py-2.5 text-slate-600">{item.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 text-xs leading-relaxed text-slate-600">
          <strong className="text-slate-900">Правило неизменности времени подключения:</strong> поле{' '}
          <code className="font-mono text-slate-900">first_connected_at</code> записывается один раз при первом контакте
          через <code className="font-mono text-slate-900">ON CONFLICT(telegram_id) DO UPDATE</code> (не перезаписывается).
          Каждая подписка и отписка добавляет отдельную строку в <code className="font-mono text-slate-900">user_audit_logs</code>{' '}
          и в <code className="font-mono text-slate-900">data/bot_audit.log</code> с ISO-8601 временем и JSON-снимком профиля.
        </div>
      </section>
    </div>
  );
}
