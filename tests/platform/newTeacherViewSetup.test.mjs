// THE NEW TEACHER VIEW, PHASE 6: SETUP → CLASS SETTINGS
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 2 "Planning and
// setup"; audit finding 18: a class's settings are on nine screens, with no
// list of them).
//
//   - every row opens a screen the district has, by the name the navigation uses;
//   - it is a view of the Schedule's tab, drawn only by the new view.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';
import { firstLoadGraph, repo, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';
import { CLASS_SETTING_GROUPS, classSettingGroups } from '../../src/platform/teacher/nextView/classSettingsModel.js';
import { TEACHER_PLACES, findScreens, hasScreen, screenKey, tabLabel, teacherPlacesFor } from '../../src/platform/teacher/nextView/teacherPlaces.js';
import { keepsScope } from '../../src/app/teacher/useNewTeacherView.js';

const rowsOf = (groups) => groups.flatMap((group) => group.rows);
const text = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node));

test('every per-class setting is listed once, and opens a screen this district has', () => {
  const rows = rowsOf(classSettingGroups());
  assert.equal(rows.length, 16);
  assert.equal(new Set(rows.map((row) => row.id)).size, rows.length, 'each setting once');
  for (const row of rows) {
    assert.ok(hasScreen(row.tab, row.view), `${row.label} opens ${screenKey(row.tab, row.view)}`);
    assert.notEqual(tabLabel(row.tab, row.view), 'Home', `${row.id} names its screen`);
  }
  const at = Object.fromEntries(rows.map((row) => [row.id, screenKey(row.tab, row.view)]));
  assert.deepEqual(at, {
    course: 'classes', bells: 'classes', accounts: 'access', classroom: 'classroom',
    teamsSections: 'gradeTransfer', teamsRoutes: 'gradeTransfer:routes', markingPeriods: 'grades',
    teamsLessons: 'gradeTransfer:gradebook', teamsPracticePass: 'gradeTransfer:gradebook', longGame: 'gradeTransfer:outlook', weeklyPublish: 'grades',
    latePass: 'rewards', practicePass: 'rewards', rewards: 'rewards', weeklyGoal: 'weeklyPath', pacing: 'pacing',
  });
});

test('a district without the gradebook sync or a learning platform is not shown their settings', () => {
  const ids = rowsOf(classSettingGroups(teacherPlacesFor({}))).map((row) => row.id);
  assert.deepEqual(rowsOf(CLASS_SETTING_GROUPS).map((row) => row.id).filter((id) => !ids.includes(id)), ['classroom', 'teamsSections', 'teamsRoutes', 'teamsLessons', 'teamsPracticePass', 'longGame', 'weeklyPublish']);
});

test('it is a screen of Setup that Find reaches; opening the Schedule from it keeps the class', () => {
  const setup = TEACHER_PLACES.find((place) => place.id === 'setup');
  assert.deepEqual(setup.tabs.slice(0, 2).map((entry) => [entry.key, entry.label]), [['classes', 'Schedule'], ['classes:classSettings', 'Class settings']]);
  assert.equal(findScreens('class settings')[0].key, 'classes:classSettings');
  assert.equal(keepsScope({ fromTab: 'classes', fromView: 'classSettings', toTab: 'classes', toView: null }), true);
});

test('a row opens its screen; a one-class screen with no class chosen opens on a real class, never a test class', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const { default: Screens, newViewScreenFor } = await loader.ssrLoadModule('/src/app/teacher/newViewScreens.jsx');
  const List = (await loader.ssrLoadModule('/src/components/teacher/next/ClassSettingsList.jsx')).default;
  assert.equal(newViewScreenFor('classes', 'classSettings'), 'classSettings');
  assert.equal(newViewScreenFor('classes', null), null, 'the Schedule is the classic screen');

  const classes = [{ classId: 'qa', name: 'QA test class', period: 'Period 1' }, { classId: 'c3', name: 'Algebra II', period: 'Period 3' }];
  const went = [];
  const w = { teacherTab: 'classes', view: 'classSettings', classes, activeClass: { classId: null }, user: {}, setActiveClass: (chosen) => went.push(['class', chosen.classId]), selectTeacherTab: (tab, view, onClass) => went.push([tab, view, onClass?.classId]) };
  // The one screen drawn, and what it is given.
  const drawn = findElement(Screens({ w }), (node) => typeof node.props?.onOpenTab === 'function');
  const view = mount(List, drawn.props);
  const press = (label) => findElement(view.output, (node) => node.type === 'button' && node.props['aria-label'].startsWith(`${label}: open `)).props.onClick();
  press('Pacing');
  assert.deepEqual(went, [['class', 'c3'], ['pacing', null, 'c3']]);
  went.length = 0;
  press('Routes, make-ups and extra credit');
  assert.deepEqual(went, [['gradeTransfer', 'routes', undefined]]);
  assert.match(text(view.output), /Choose a class in the top bar/);
});

test('the classic Schedule stands aside only for a view of the new view', () => {
  const workspace = readFileSync(new URL('../../src/app/teacher/TeacherWorkspace.jsx', import.meta.url), 'utf8');
  const [, shown] = /\{(teacherTab === 'classes'[^\n]*?) && \(\s*<div>\s*<h2[^>]*>Class & Bell Schedule Settings/.exec(workspace);
  const draws = new Function('teacherTab', 'nv', `return Boolean(${shown});`);
  assert.equal(draws('classes', null), true, 'the classic view: always');
  assert.equal(draws('classes', { view: null }), true, 'Setup → Schedule');
  assert.equal(draws('classes', { view: 'classSettings' }), false);
});

test('none of it is in a first load', () => {
  for (const graph of [firstLoadGraph(), teacherFirstLoadGraph()]) {
    for (const file of ['src/components/teacher/next/ClassSettingsList.jsx', 'src/platform/teacher/nextView/classSettingsModel.js']) assert.ok(!graph.has(path.join(repo, file)), file);
  }
});
