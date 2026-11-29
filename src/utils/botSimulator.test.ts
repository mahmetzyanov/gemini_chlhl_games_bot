import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialBotState,
  filterTeamsByDivisionAndQuery,
  getGamesForSelection,
  goToMainMenu,
  navigateScreen,
  toggleDivisionSubscription,
  toggleTeamSubscription,
  type BotScreen,
} from './botSimulator';
import { SAMPLE_DIVISIONS, SAMPLE_TEAMS } from '../data/specificationContent';

test('initial state starts in main menu with first_connect audit entry', () => {
  const state = createInitialBotState('2026-11-29T10:00:00.000Z');
  assert.equal(state.screen, 'main');
  assert.equal(state.firstConnectedAt, '2026-11-29T10:00:00.000Z');
  assert.equal(state.auditLogs.length, 1);
  assert.equal(state.auditLogs[0].eventType, 'first_connect');
  assert.equal(state.auditLogs[0].userSnapshot.username, 'alex_chel_74');
});

test('can return to main menu from every section and nested screen', () => {
  const allScreens: BotScreen[] = [
    'upcoming_mode',
    'upcoming_divisions',
    'upcoming_teams',
    'upcoming_results',
    'past_mode',
    'past_divisions',
    'past_teams',
    'past_results',
    'subs_menu',
    'subs_divisions',
    'subs_teams',
  ];

  for (const screen of allScreens) {
    let state = createInitialBotState();
    state = navigateScreen(state, screen, { divisionId: 1, teamId: 101 });
    assert.equal(state.screen, screen);
    state = goToMainMenu(state);
    assert.equal(state.screen, 'main');
    assert.equal(state.selectedDivisionId, null);
    assert.equal(state.selectedTeamId, null);
  }
});

test('supports multi-select division and team subscriptions with subscribe/unsubscribe audit timestamps', () => {
  let state = createInitialBotState('2026-11-29T09:00:00.000Z');

  state = toggleDivisionSubscription(state, SAMPLE_DIVISIONS[0], '2026-11-29T09:05:00.000Z');
  state = toggleDivisionSubscription(state, SAMPLE_DIVISIONS[1], '2026-11-29T09:06:00.000Z');
  assert.deepEqual(state.subscribedDivisionIds, [1, 2]);
  assert.equal(state.auditLogs[0].eventType, 'subscribe_division');
  assert.equal(state.auditLogs[0].targetName, 'Первый дивизион');

  state = toggleTeamSubscription(state, SAMPLE_TEAMS[0], '2026-11-29T09:07:00.000Z');
  state = toggleTeamSubscription(state, SAMPLE_TEAMS[3], '2026-11-29T09:08:00.000Z');
  assert.deepEqual(state.subscribedTeamIds, [101, 201]);
  assert.equal(state.auditLogs[0].eventType, 'subscribe_team');

  // Unsubscribe from first division
  state = toggleDivisionSubscription(state, SAMPLE_DIVISIONS[0], '2026-11-29T09:10:00.000Z');
  assert.deepEqual(state.subscribedDivisionIds, [2]);
  assert.equal(state.auditLogs[0].eventType, 'unsubscribe_division');
  assert.equal(state.auditLogs[0].eventAt, '2026-11-29T09:10:00.000Z');
});

test('filters guided team suggestions by division and query', () => {
  const divOneTeams = filterTeamsByDivisionAndQuery(SAMPLE_TEAMS, 1, '');
  assert.equal(divOneTeams.length, 3);

  const searchMatches = filterTeamsByDivisionAndQuery(SAMPLE_TEAMS, null, 'медведи');
  assert.equal(searchMatches.length, 1);
  assert.equal(searchMatches[0].id, 101);
});

test('returns sorted upcoming and past games by team or division', () => {
  const upcomingTeamGames = getGamesForSelection('upcoming', 1, 101);
  assert.equal(upcomingTeamGames.length, 2);
  assert.equal(upcomingTeamGames[0].matchDate, '2026-12-03');
  assert.equal(upcomingTeamGames[1].matchDate, '2026-12-09');

  const pastTeamGames = getGamesForSelection('past', 1, 101);
  assert.equal(pastTeamGames.length, 1);
  assert.equal(pastTeamGames[0].score, '4:2');
});
