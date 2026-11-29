import {
  DivisionItem,
  GameItem,
  SAMPLE_DIVISIONS,
  SAMPLE_PAST_GAMES,
  SAMPLE_TEAMS,
  SAMPLE_UPCOMING_GAMES,
  TeamItem,
} from '../data/specificationContent';

export type BotScreen =
  | 'main'
  | 'upcoming_mode'
  | 'upcoming_divisions'
  | 'upcoming_teams'
  | 'upcoming_results'
  | 'past_mode'
  | 'past_divisions'
  | 'past_teams'
  | 'past_results'
  | 'subs_menu'
  | 'subs_divisions'
  | 'subs_teams';

export interface TelegramAccountSnapshot {
  id: number;
  is_bot: boolean;
  first_name: string;
  last_name: string | null;
  full_name: string;
  username: string | null;
  language_code: string;
  is_premium: boolean;
  added_to_attachment_menu: boolean;
  chat_id: number;
  chat_type: 'private';
}

export type AuditEventType =
  | 'first_connect'
  | 'subscribe_division'
  | 'unsubscribe_division'
  | 'subscribe_team'
  | 'unsubscribe_team';

export interface AuditLogEntry {
  id: string;
  telegramId: number;
  eventType: AuditEventType;
  targetType: 'division' | 'team' | null;
  targetId: number | null;
  targetName: string | null;
  eventAt: string;
  userSnapshot: TelegramAccountSnapshot;
}

export interface BotSimulatorState {
  screen: BotScreen;
  selectedDivisionId: number | null;
  selectedTeamId: number | null;
  filterQuery: string;
  subscribedDivisionIds: number[];
  subscribedTeamIds: number[];
  firstConnectedAt: string;
  account: TelegramAccountSnapshot;
  auditLogs: AuditLogEntry[];
}

export const DEFAULT_ACCOUNT: TelegramAccountSnapshot = {
  id: 742918304,
  is_bot: false,
  first_name: 'Алексей',
  last_name: 'Морозов',
  full_name: 'Алексей Морозов',
  username: 'alex_chel_74',
  language_code: 'ru',
  is_premium: true,
  added_to_attachment_menu: false,
  chat_id: 742918304,
  chat_type: 'private',
};

export function createInitialBotState(nowIso = '2026-11-29T09:00:00.000Z'): BotSimulatorState {
  return {
    screen: 'main',
    selectedDivisionId: null,
    selectedTeamId: null,
    filterQuery: '',
    subscribedDivisionIds: [],
    subscribedTeamIds: [],
    firstConnectedAt: nowIso,
    account: DEFAULT_ACCOUNT,
    auditLogs: [
      {
        id: 'evt-init-1',
        telegramId: DEFAULT_ACCOUNT.id,
        eventType: 'first_connect',
        targetType: null,
        targetId: null,
        targetName: null,
        eventAt: nowIso,
        userSnapshot: DEFAULT_ACCOUNT,
      },
    ],
  };
}

export function goToMainMenu(state: BotSimulatorState): BotSimulatorState {
  return {
    ...state,
    screen: 'main',
    selectedDivisionId: null,
    selectedTeamId: null,
    filterQuery: '',
  };
}

export function navigateScreen(
  state: BotSimulatorState,
  screen: BotScreen,
  options?: { divisionId?: number | null; teamId?: number | null }
): BotSimulatorState {
  if (screen === 'main') {
    return goToMainMenu(state);
  }
  return {
    ...state,
    screen,
    selectedDivisionId: options?.divisionId !== undefined ? options.divisionId : state.selectedDivisionId,
    selectedTeamId: options?.teamId !== undefined ? options.teamId : state.selectedTeamId,
    filterQuery: '',
  };
}

export function setFilterQuery(state: BotSimulatorState, query: string): BotSimulatorState {
  return {
    ...state,
    filterQuery: query,
  };
}

export function toggleDivisionSubscription(
  state: BotSimulatorState,
  division: DivisionItem,
  timestampIso: string
): BotSimulatorState {
  const isSubscribed = state.subscribedDivisionIds.includes(division.id);
  const nextIds = isSubscribed
    ? state.subscribedDivisionIds.filter((id) => id !== division.id)
    : [...state.subscribedDivisionIds, division.id];

  const eventType: AuditEventType = isSubscribed ? 'unsubscribe_division' : 'subscribe_division';
  const entry: AuditLogEntry = {
    id: `evt-${state.auditLogs.length + 1}-${division.id}`,
    telegramId: state.account.id,
    eventType,
    targetType: 'division',
    targetId: division.id,
    targetName: division.name,
    eventAt: timestampIso,
    userSnapshot: state.account,
  };

  return {
    ...state,
    subscribedDivisionIds: nextIds,
    auditLogs: [entry, ...state.auditLogs],
  };
}

export function toggleTeamSubscription(
  state: BotSimulatorState,
  team: TeamItem,
  timestampIso: string
): BotSimulatorState {
  const isSubscribed = state.subscribedTeamIds.includes(team.id);
  const nextIds = isSubscribed
    ? state.subscribedTeamIds.filter((id) => id !== team.id)
    : [...state.subscribedTeamIds, team.id];

  const eventType: AuditEventType = isSubscribed ? 'unsubscribe_team' : 'subscribe_team';
  const entry: AuditLogEntry = {
    id: `evt-${state.auditLogs.length + 1}-${team.id}`,
    telegramId: state.account.id,
    eventType,
    targetType: 'team',
    targetId: team.id,
    targetName: team.name,
    eventAt: timestampIso,
    userSnapshot: state.account,
  };

  return {
    ...state,
    subscribedTeamIds: nextIds,
    auditLogs: [entry, ...state.auditLogs],
  };
}

export function filterTeamsByDivisionAndQuery(
  teams: TeamItem[],
  divisionId: number | null,
  query: string
): TeamItem[] {
  const normalized = query.trim().toLowerCase();
  return teams.filter((team) => {
    const matchesDivision = divisionId === null || team.divisionId === divisionId;
    const matchesQuery = !normalized || team.name.toLowerCase().includes(normalized);
    return matchesDivision && matchesQuery;
  });
}

export function getGamesForSelection(
  mode: 'upcoming' | 'past',
  divisionId: number | null,
  teamId: number | null,
  upcomingGames: GameItem[] = SAMPLE_UPCOMING_GAMES,
  pastGames: GameItem[] = SAMPLE_PAST_GAMES
): GameItem[] {
  const pool = mode === 'upcoming' ? upcomingGames : pastGames;
  const filtered = pool.filter((game) => {
    if (teamId !== null) {
      return game.teamId === teamId;
    }
    if (divisionId !== null) {
      return game.divisionId === divisionId;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    const cmp = `${a.matchDate} ${a.matchTime}`.localeCompare(`${b.matchDate} ${b.matchTime}`);
    return mode === 'upcoming' ? cmp : -cmp;
  });
}

export function getDivisionName(divisionId: number | null, divisions: DivisionItem[] = SAMPLE_DIVISIONS): string {
  if (divisionId === null) return 'Все дивизионы';
  return divisions.find((d) => d.id === divisionId)?.name ?? 'Неизвестный дивизион';
}

export function getTeamName(teamId: number | null, teams: TeamItem[] = SAMPLE_TEAMS): string {
  if (teamId === null) return 'Все команды';
  return teams.find((t) => t.id === teamId)?.name ?? 'Неизвестная команда';
}
