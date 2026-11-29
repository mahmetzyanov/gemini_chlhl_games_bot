import { useState } from 'react';
import { Bell, Calendar, Check, ChevronLeft, Home, RotateCcw, Search, Trophy, Users } from 'lucide-react';
import { SAMPLE_DIVISIONS, SAMPLE_TEAMS } from '../data/specificationContent';
import {
  createInitialBotState,
  filterTeamsByDivisionAndQuery,
  getDivisionName,
  getGamesForSelection,
  getTeamName,
  goToMainMenu,
  navigateScreen,
  setFilterQuery,
  toggleDivisionSubscription,
  toggleTeamSubscription,
  type BotSimulatorState,
} from '../utils/botSimulator';

const EVENT_LABELS: Record<string, string> = {
  first_connect: 'Первое подключение',
  subscribe_division: 'Подписка на дивизион',
  unsubscribe_division: 'Отписка от дивизиона',
  subscribe_team: 'Подписка на команду',
  unsubscribe_team: 'Отписка от команды',
};

const SCREEN_LABELS: Record<string, string> = {
  main: 'Главное меню',
  upcoming_mode: 'Будущие игры · Режим',
  upcoming_divisions: 'Будущие игры · Дивизионы',
  upcoming_teams: 'Будущие игры · Команды',
  upcoming_results: 'Будущие игры · Список',
  past_mode: 'Прошедшие игры · Режим',
  past_divisions: 'Прошедшие игры · Дивизионы',
  past_teams: 'Прошедшие игры · Команды',
  past_results: 'Прошедшие игры · Результаты',
  subs_menu: 'Подписки',
  subs_divisions: 'Подписки · Дивизионы',
  subs_teams: 'Подписки · Команды',
};

export function BotSimulatorSection() {
  const [botState, setBotState] = useState<BotSimulatorState>(() =>
    createInitialBotState(new Date().toISOString())
  );

  const nowIso = () => new Date().toISOString();

  const handleReset = () => {
    setBotState(createInitialBotState(new Date().toISOString()));
  };

  const renderTelegramButtons = () => {
    switch (botState.screen) {
      case 'main':
        return (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setBotState((s) => navigateScreen(s, 'upcoming_mode'))}
              className="flex w-full items-center justify-center gap-2 border border-sky-200 bg-sky-50 px-3 py-2.5 text-sm font-medium text-sky-950 hover:bg-sky-100"
            >
              <Calendar className="h-4 w-4" />
              Будущие игры
            </button>
            <button
              type="button"
              onClick={() => setBotState((s) => navigateScreen(s, 'past_mode'))}
              className="flex w-full items-center justify-center gap-2 border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              <Trophy className="h-4 w-4" />
              Прошедшие игры
            </button>
            <button
              type="button"
              onClick={() => setBotState((s) => navigateScreen(s, 'subs_menu'))}
              className="flex w-full items-center justify-center gap-2 border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
              Подписки
            </button>
          </div>
        );

      case 'upcoming_mode':
      case 'past_mode': {
        const isUpcoming = botState.screen === 'upcoming_mode';
        return (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() =>
                setBotState((s) =>
                  navigateScreen(s, isUpcoming ? 'upcoming_divisions' : 'past_divisions')
                )
              }
              className="flex w-full items-center justify-center gap-2 border border-sky-200 bg-sky-50 px-3 py-2.5 text-sm font-medium text-sky-950 hover:bg-sky-100"
            >
              <Trophy className="h-4 w-4" />
              По дивизионам
            </button>
            <button
              type="button"
              onClick={() =>
                setBotState((s) =>
                  navigateScreen(s, isUpcoming ? 'upcoming_teams' : 'past_teams', {
                    divisionId: null,
                    teamId: null,
                  })
                )
              }
              className="flex w-full items-center justify-center gap-2 border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              <Users className="h-4 w-4" />
              По командам
            </button>
            <button
              type="button"
              onClick={() => setBotState((s) => goToMainMenu(s))}
              className="flex w-full items-center justify-center gap-2 border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200"
            >
              <Home className="h-3.5 w-3.5" />
              В главное меню
            </button>
          </div>
        );
      }

      case 'upcoming_divisions':
      case 'past_divisions': {
        const isUpcoming = botState.screen === 'upcoming_divisions';
        return (
          <div className="space-y-2">
            <div className="grid grid-cols-1 gap-1.5">
              {SAMPLE_DIVISIONS.map((div) => (
                <button
                  key={div.id}
                  type="button"
                  onClick={() =>
                    setBotState((s) =>
                      navigateScreen(s, isUpcoming ? 'upcoming_results' : 'past_results', {
                        divisionId: div.id,
                        teamId: null,
                      })
                    )
                  }
                  className="w-full border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-900 hover:bg-sky-50"
                >
                  {div.name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  setBotState((s) => navigateScreen(s, isUpcoming ? 'upcoming_mode' : 'past_mode'))
                }
                className="flex items-center justify-center gap-1 border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Назад
              </button>
              <button
                type="button"
                onClick={() => setBotState((s) => goToMainMenu(s))}
                className="flex items-center justify-center gap-1 border border-slate-300 bg-slate-100 px-2 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200"
              >
                <Home className="h-3.5 w-3.5" />
                В главное меню
              </button>
            </div>
          </div>
        );
      }

      case 'upcoming_teams':
      case 'past_teams': {
        const isUpcoming = botState.screen === 'upcoming_teams';
        const suggestedTeams = filterTeamsByDivisionAndQuery(
          SAMPLE_TEAMS,
          botState.selectedDivisionId,
          botState.filterQuery
        );

        return (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() =>
                  setBotState((s) =>
                    navigateScreen(s, botState.screen, { divisionId: null, teamId: null })
                  )
                }
                className={`px-2 py-1 text-xs border ${
                  botState.selectedDivisionId === null
                    ? 'border-sky-600 bg-sky-50 text-sky-900 font-medium'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                Все дивизионы
              </button>
              {SAMPLE_DIVISIONS.map((div) => (
                <button
                  key={div.id}
                  type="button"
                  onClick={() =>
                    setBotState((s) =>
                      navigateScreen(s, botState.screen, { divisionId: div.id, teamId: null })
                    )
                  }
                  className={`px-2 py-1 text-xs border ${
                    botState.selectedDivisionId === div.id
                      ? 'border-sky-600 bg-sky-50 text-sky-900 font-medium'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {div.name}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                aria-label="Фильтр подсказок команд"
                value={botState.filterQuery}
                onChange={(e) => setBotState((s) => setFilterQuery(s, e.target.value))}
                placeholder="Фильтр по названию команды..."
                className="w-full border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="grid max-h-44 grid-cols-1 gap-1.5 overflow-y-auto">
              {suggestedTeams.length === 0 ? (
                <div className="border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  Команды не найдены — выберите другой дивизион или очистите поиск
                </div>
              ) : (
                suggestedTeams.map((team) => (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() =>
                      setBotState((s) =>
                        navigateScreen(s, isUpcoming ? 'upcoming_results' : 'past_results', {
                          divisionId: team.divisionId,
                          teamId: team.id,
                        })
                      )
                    }
                    className="flex items-center justify-between border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-900 hover:bg-sky-50"
                  >
                    <span>{team.name}</span>
                    <span className="text-slate-400">{getDivisionName(team.divisionId)}</span>
                  </button>
                ))
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setBotState((s) => navigateScreen(s, isUpcoming ? 'upcoming_mode' : 'past_mode'))
                }
                className="flex items-center justify-center gap-1 border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Назад
              </button>
              <button
                type="button"
                onClick={() => setBotState((s) => goToMainMenu(s))}
                className="flex items-center justify-center gap-1 border border-slate-300 bg-slate-100 px-2 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200"
              >
                <Home className="h-3.5 w-3.5" />
                В главное меню
              </button>
            </div>
          </div>
        );
      }

      case 'upcoming_results':
      case 'past_results': {
        const isUpcoming = botState.screen === 'upcoming_results';
        return (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                setBotState((s) =>
                  navigateScreen(
                    s,
                    s.selectedTeamId
                      ? isUpcoming
                        ? 'upcoming_teams'
                        : 'past_teams'
                      : isUpcoming
                        ? 'upcoming_divisions'
                        : 'past_divisions'
                  )
                )
              }
              className="flex items-center justify-center gap-1 border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              К выбору
            </button>
            <button
              type="button"
              onClick={() => setBotState((s) => goToMainMenu(s))}
              className="flex items-center justify-center gap-1 border border-slate-300 bg-slate-100 px-2 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200"
            >
              <Home className="h-3.5 w-3.5" />
              В главное меню
            </button>
          </div>
        );
      }

      case 'subs_menu':
        return (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setBotState((s) => navigateScreen(s, 'subs_divisions'))}
              className="flex w-full items-center justify-center gap-2 border border-sky-200 bg-sky-50 px-3 py-2.5 text-sm font-medium text-sky-950 hover:bg-sky-100"
            >
              <Trophy className="h-4 w-4" />
              Выбрать дивизионы ({botState.subscribedDivisionIds.length})
            </button>
            <button
              type="button"
              onClick={() => setBotState((s) => navigateScreen(s, 'subs_teams'))}
              className="flex w-full items-center justify-center gap-2 border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              <Users className="h-4 w-4" />
              Выбрать команды ({botState.subscribedTeamIds.length})
            </button>
            <button
              type="button"
              onClick={() => setBotState((s) => goToMainMenu(s))}
              className="flex w-full items-center justify-center gap-2 border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200"
            >
              <Home className="h-3.5 w-3.5" />
              В главное меню
            </button>
          </div>
        );

      case 'subs_divisions':
        return (
          <div className="space-y-2">
            <div className="space-y-1.5">
              {SAMPLE_DIVISIONS.map((div) => {
                const active = botState.subscribedDivisionIds.includes(div.id);
                return (
                  <button
                    key={div.id}
                    type="button"
                    onClick={() => setBotState((s) => toggleDivisionSubscription(s, div, nowIso()))}
                    className={`flex w-full items-center justify-between border px-3 py-2 text-left text-xs font-medium ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span>{div.name}</span>
                    <span className="inline-flex items-center gap-1">
                      {active ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : null}
                      {active ? 'Подписан' : 'Выбрать'}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setBotState((s) => navigateScreen(s, 'subs_menu'))}
                className="flex items-center justify-center gap-1 border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                К подпискам
              </button>
              <button
                type="button"
                onClick={() => setBotState((s) => goToMainMenu(s))}
                className="flex items-center justify-center gap-1 border border-slate-300 bg-slate-100 px-2 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200"
              >
                <Home className="h-3.5 w-3.5" />
                В главное меню
              </button>
            </div>
          </div>
        );

      case 'subs_teams':
        return (
          <div className="space-y-2">
            <div className="max-h-52 space-y-1.5 overflow-y-auto">
              {SAMPLE_TEAMS.map((team) => {
                const active = botState.subscribedTeamIds.includes(team.id);
                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => setBotState((s) => toggleTeamSubscription(s, team, nowIso()))}
                    className={`flex w-full items-center justify-between border px-3 py-2 text-left text-xs font-medium ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div>{team.name}</div>
                      <div className="text-[11px] font-normal text-slate-500">
                        {getDivisionName(team.divisionId)}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1">
                      {active ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : null}
                      {active ? 'Подписан' : 'Выбрать'}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setBotState((s) => navigateScreen(s, 'subs_menu'))}
                className="flex items-center justify-center gap-1 border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                К подпискам
              </button>
              <button
                type="button"
                onClick={() => setBotState((s) => goToMainMenu(s))}
                className="flex items-center justify-center gap-1 border border-slate-300 bg-slate-100 px-2 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200"
              >
                <Home className="h-3.5 w-3.5" />
                В главное меню
              </button>
            </div>
          </div>
        );
    }
  };

  const renderMessageContent = () => {
    if (botState.screen === 'upcoming_results' || botState.screen === 'past_results') {
      const mode = botState.screen === 'upcoming_results' ? 'upcoming' : 'past';
      const games = getGamesForSelection(mode, botState.selectedDivisionId, botState.selectedTeamId);
      const scopeLabel = botState.selectedTeamId
        ? getTeamName(botState.selectedTeamId)
        : getDivisionName(botState.selectedDivisionId);

      return (
        <div className="space-y-3">
          <div>
            <div className="text-xs font-semibold text-slate-900">
              {mode === 'upcoming' ? 'Будущие игры' : 'Прошедшие игры'} · {scopeLabel}
            </div>
            <div className="text-xs text-slate-500 tabular-nums">Найдено матчей: {games.length}</div>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {games.map((g) => (
              <div key={g.id} className="border border-slate-200 bg-slate-50 p-2.5 text-xs">
                <div className="flex items-center justify-between font-medium text-slate-900 tabular-nums">
                  <span>
                    {g.matchDate} · {g.matchTime}
                  </span>
                  {g.score ? <span className="font-mono font-bold text-sky-800">Счёт {g.score}</span> : null}
                </div>
                <div className="mt-1 text-slate-800">
                  {getTeamName(g.teamId)} vs <span className="font-semibold">{g.opponentName}</span>
                </div>
                <div className="mt-1 text-slate-500">
                  {g.stadium} — {g.stadiumAddress}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (botState.screen === 'subs_menu') {
      return (
        <div className="space-y-2 text-xs text-slate-700">
          <div className="text-sm font-semibold text-slate-900">Управление подписками</div>
          <p>
            Вы можете подписаться на один или несколько дивизионов и/или команд. Бот пришлёт уведомление при
            обновлении расписания или публикации счёта.
          </p>
          <div className="border-t border-slate-200 pt-2 tabular-nums">
            Активно дивизионов: <strong>{botState.subscribedDivisionIds.length}</strong> · команд:{' '}
            <strong>{botState.subscribedTeamIds.length}</strong>
          </div>
        </div>
      );
    }

    if (botState.screen === 'subs_divisions') {
      return (
        <div className="space-y-1 text-xs text-slate-700">
          <div className="text-sm font-semibold text-slate-900">Подписка на дивизионы</div>
          <p>Нажимайте на дивизионы из списка подсказок, чтобы подписаться или отписаться.</p>
        </div>
      );
    }

    if (botState.screen === 'subs_teams') {
      return (
        <div className="space-y-1 text-xs text-slate-700">
          <div className="text-sm font-semibold text-slate-900">Подписка на команды</div>
          <p>Выберите одну или несколько команд из полного списка.</p>
        </div>
      );
    }

    if (botState.screen === 'upcoming_divisions' || botState.screen === 'past_divisions') {
      return (
        <div className="space-y-1 text-xs text-slate-700">
          <div className="text-sm font-semibold text-slate-900">Выберите дивизион</div>
          <p>Список дивизионов загружен с chlhl.ru — вводить название вручную не нужно.</p>
        </div>
      );
    }

    if (botState.screen === 'upcoming_teams' || botState.screen === 'past_teams') {
      return (
        <div className="space-y-1 text-xs text-slate-700">
          <div className="text-sm font-semibold text-slate-900">Выберите команду</div>
          <p>Используйте фильтр по дивизиону или введите часть названия для сужения подсказок.</p>
        </div>
      );
    }

    if (botState.screen === 'upcoming_mode' || botState.screen === 'past_mode') {
      return (
        <div className="space-y-1 text-xs text-slate-700">
          <div className="text-sm font-semibold text-slate-900">
            {botState.screen === 'upcoming_mode' ? 'Будущие игры ЧЛХЛ' : 'Прошедшие игры ЧЛХЛ'}
          </div>
          <p>Выберите способ фильтрации расписания и результатов.</p>
        </div>
      );
    }

    return (
      <div className="space-y-1.5 text-xs text-slate-700">
        <div className="text-sm font-semibold text-slate-900">Главное меню бота ЧЛХЛ</div>
        <p>
          Актуальное расписание, результаты матчей и уведомления по дивизионам и командам с сайта{' '}
          <span className="font-mono text-slate-900">chlhl.ru</span>.
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">
            Интерактивный прототип сценариев · InlineKeyboardMarkup · Middleware аудита
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Симулятор UX-навигации и журнала подписок бота
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Эталонный поток экранов: подсказки названий дивизионов и команд, мультивыбор подписок и возврат в главное
            меню из любого раздела.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Сбросить сессию
        </button>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
              <div>
                <div className="text-sm font-semibold">ЧЛХЛ Хоккей Бот</div>
                <div className="text-xs text-slate-300">Симуляция Telegram-чата</div>
              </div>
              <div className="text-xs text-slate-300">{SCREEN_LABELS[botState.screen] ?? 'Главное меню'}</div>
            </div>

            <div className="space-y-3 bg-slate-100/70 p-4">
              <div className="border border-slate-200 bg-white p-3.5">{renderMessageContent()}</div>
              <div>{renderTelegramButtons()}</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Лог аккаунта и подписок в реальном времени
                </h2>
                <p className="text-xs text-slate-500">
                  Демонстрация записей таблиц <code className="font-mono">users</code> и{' '}
                  <code className="font-mono">user_audit_logs</code> при кликах в симуляторе
                </p>
              </div>
              <div className="text-xs font-medium text-slate-600 tabular-nums">
                Событий: {botState.auditLogs.length}
              </div>
            </div>

            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-700">
              <div className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
                <span>
                  <span className="text-slate-500">telegram_id:</span>{' '}
                  <span className="font-mono font-medium text-slate-900">{botState.account.id}</span>
                </span>
                <span>
                  <span className="text-slate-500">username:</span>{' '}
                  <span className="font-mono font-medium text-slate-900">@{botState.account.username}</span>
                </span>
                <span>
                  <span className="text-slate-500">full_name:</span>{' '}
                  <span className="font-medium text-slate-900">{botState.account.full_name}</span>
                </span>
                <span>
                  <span className="text-slate-500">first_connected_at:</span>{' '}
                  <span className="font-mono text-slate-900">{botState.firstConnectedAt}</span>
                </span>
              </div>
            </div>

            <div className="max-h-[410px] overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-white text-slate-500">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Время (ISO-8601)</th>
                    <th className="px-4 py-2.5 font-medium">Событие</th>
                    <th className="px-5 py-2.5 font-medium">Объект</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {botState.auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-2.5 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {log.eventAt.replace('T', ' ').slice(0, 19)}Z
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {EVENT_LABELS[log.eventType] ?? log.eventType}
                      </td>
                      <td className="px-5 py-2.5 text-slate-600">{log.targetName ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
