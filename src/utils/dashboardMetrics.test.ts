import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialDashboardState } from '../data/seedData';
import {
  buildProjectsCsv,
  computeDashboardKpis,
  filterTasks,
  formatDurationHms,
  formatDurationShort,
  getNextStatus,
  groupTasksByStatus,
} from './dashboardMetrics';

test('initial seed state produces exact FlowTask reference KPIs for May 2025', () => {
  const state = createInitialDashboardState();
  const kpis = computeDashboardKpis(state.projects, state.tasks, state.team, 'may_2025');

  assert.equal(kpis.activeProjects, 12);
  assert.equal(kpis.tasksCompleted, 186);
  assert.equal(kpis.pendingTasks, 48);
  assert.equal(kpis.teamMembers, 8);
  assert.equal(kpis.overviewCompleted, 186);
  assert.equal(kpis.overviewInProgress, 48);
  assert.equal(kpis.overviewTodo, 14);
  assert.equal(kpis.overviewTotal, 248);
});

test('moving a task from todo to done updates KPI totals dynamically', () => {
  const state = createInitialDashboardState();
  const updatedTasks = state.tasks.map((t) =>
    t.id === 't1' ? { ...t, status: 'done' as const } : t
  );
  const kpis = computeDashboardKpis(state.projects, updatedTasks, state.team, 'may_2025');

  assert.equal(kpis.tasksCompleted, 187);
  assert.equal(kpis.overviewTodo, 13);
  assert.equal(kpis.overviewTotal, 248);
});

test('groupTasksByStatus matches initial Kanban lane counts (4, 3, 2, 3)', () => {
  const state = createInitialDashboardState();
  const grouped = groupTasksByStatus(state.tasks);

  assert.equal(grouped.todo.length, 4);
  assert.equal(grouped.in_progress.length, 3);
  assert.equal(grouped.review.length, 2);
  assert.equal(grouped.done.length, 3);
});

test('filterTasks filters accurately by status, priority, and text query', () => {
  const state = createInitialDashboardState();
  const highInProgress = filterTasks(state.tasks, {
    status: 'in_progress',
    priority: 'High',
  });
  assert.equal(highInProgress.length, 1);
  assert.equal(highInProgress[0].title, 'API integration');

  const queryMatch = filterTasks(state.tasks, { query: 'roadmap' });
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].id, 't1');
});

test('getNextStatus transitions cleanly across Kanban columns', () => {
  assert.equal(getNextStatus('todo', 'prev'), null);
  assert.equal(getNextStatus('todo', 'next'), 'in_progress');
  assert.equal(getNextStatus('in_progress', 'next'), 'review');
  assert.equal(getNextStatus('review', 'next'), 'done');
  assert.equal(getNextStatus('done', 'next'), null);
  assert.equal(getNextStatus('done', 'prev'), 'review');
});

test('duration formatters produce deterministic tabular strings', () => {
  assert.equal(formatDurationHms(0), '00:00:00');
  assert.equal(formatDurationHms(3665), '01:01:05');
  assert.equal(formatDurationShort(9900), '2h 45m');
  assert.equal(formatDurationShort(7200), '2h');
  assert.equal(formatDurationShort(45), '1m');
});

test('buildProjectsCsv outputs valid header and escaped rows', () => {
  const state = createInitialDashboardState();
  const csv = buildProjectsCsv(state.projects.slice(0, 2), state.team);
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].startsWith('ID,Project,Client'));
  assert.ok(lines[1].includes('Alba Web Platform,Northstar Commerce'));
});
