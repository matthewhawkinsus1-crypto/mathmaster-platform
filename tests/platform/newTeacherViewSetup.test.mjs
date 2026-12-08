// THE NEW TEACHER VIEW, PHASE 6 (PART 1): SETUP → CLASS SETTINGS
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 2 "Planning and
// setup"; audit finding 18: a class's settings are on nine screens, with no
// list of them).
//
//   - every row opens a screen that exists, by the name the navigation uses;
//   - the list reads nothing and saves nothing;
//   - it is a view of the Schedule's tab, drawn only by the new view, and
//     the classic Schedule screen is drawn exactly when it always was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { executableSource } from './helpers/sourceContract.mjs';
import { firstLoadGraph, repo, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';
import { CLASS_SETTING_GROUPS, classSettingRows } from '../../src/platform/teacher/nextView/classSettingsModel.js';
import { TEACHER_PLACES, findScreens, placeForTab, screenKey, tabLabel } from '../../src/platform/teacher/nextView/teacherPlaces.js';
import { keepsScope } from '../../src/app/teacher/useNewTeacherView.js';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
const screens = read('src/app/teacher/newViewScreens.jsx');
const list = read('src/components/teacher/next/ClassSettingsList.jsx');
const SCREEN_KEYS = new Set(TEACHER_PLACES.flatMap((place) => place.tabs.map((entry) => entry.key)));

test('every per-class setting is listed once, and opens a screen the new view has', () => {
  const rows = classSettingRows();
  assert.ok(rows.length >= 12);
  assert.equal(new Set(rows.map((row) => row.id)).size, rows.length, 'each setting once');
  for (const row of rows) {
    assert.ok(SCREEN_KEYS.has(screenKey(row.tab, row.view)), `${row.label} opens ${screenKey(row.tab, row.view)}, a screen of the new view`);
    assert.ok(row.label && row.what && !/[.!]$/.test(row.what), `${row.id} says what it is, in a phrase`);
    assert.notEqual(tabLabel(row.tab, row.view), 'Home', `${row.id} names its screen`);
  }
  // The settings the review and the audit named, each where it really is.
  const at = (id) => { const row = rows.find((entry) => entry.id === id); return screenKey(row.tab, row.view); };
  assert.deepEqual([at('latePass'), at('practicePass'), at('rewards')], ['rewards', 'rewards', 'rewards'], 'Families → Points & passes');
  assert.equal(at('teamsRoutes'), 'gradeTransfer:routes');
  assert.equal(at('teamsSections'), 'gradeTransfer');
  assert.deepEqual([at('weeklyGoal'), at('pacing')], ['weeklyPath', 'pacing']);
  assert.deepEqual(CLASS_SETTING_GROUPS.map((group) => group.id), ['class', 'grades', 'passes', 'path']);
});

test('the list is a screen of Setup that Find reaches, and it reads and saves nothing', () => {
  const setup = TEACHER_PLACES.find((place) => place.id === 'setup');
  assert.deepEqual(setup.tabs.slice(0, 2).map((entry) => [entry.key, entry.label]), [['classes', 'Schedule'], ['classes:classSettings', 'Class settings']]);
  assert.equal(placeForTab('classes').id, 'setup');
  assert.equal(findScreens('class settings')[0].key, 'classes:classSettings');
  assert.ok(findScreens('where is the setting').some((entry) => entry.key === 'classes:classSettings'));
  for (const file of ['src/components/teacher/next/ClassSettingsList.jsx', 'src/platform/teacher/nextView/classSettingsModel.js']) {
    assert.doesNotMatch(read(file), /firebase|httpsCallable|getDoc|setDoc|updateDoc|addDoc|useEffect|fetch\(/, `${file} reads nothing and writes nothing`);
  }
  assert.match(list, /onClick=\{\(\) => onOpenTab\(row\.tab, row\.view\)\}/);
  assert.match(list, /\{placeForTab\(row\.tab\)\.label\} → \{tabLabel\(row\.tab, row\.view\)\}/, 'the button says where it goes, in the navigation\'s own names');
});

test('it is drawn only by the new view, as a view of the Schedule\'s tab; the classic Schedule is drawn as always', () => {
  assert.match(screens, /if \(teacherTab === 'classes'\) return view === 'classSettings' \? 'classSettings' : null;/);
  assert.match(screens, /\{screen === 'classSettings' && \(\s*<ClassSettingsList\b/);
  assert.match(screens, /^const ClassSettingsList = lazy\(\(\) => import\('\.\.\/\.\.\/components\/teacher\/next\/ClassSettingsList\.jsx'\)\);$/m);
  // The classic screen stands aside only for that view of the new view (`nv` is null with the switch off).
  assert.match(workspace, /\{teacherTab === 'classes' && !\(nv && nv\.view === 'classSettings'\) && \(\s*<div>\s*<h2[^>]*>Class & Bell Schedule Settings<\/h2>/);
  assert.match(workspace, /const nv = newView\.on \? \{\s*teacherTab, view: newView\.viewOf\(teacherTab\),/);
  assert.doesNotMatch(workspace, /ClassSettingsList|classSettingsModel/, 'none of it in the workspace');
  for (const graph of [firstLoadGraph(), teacherFirstLoadGraph()]) {
    for (const file of ['src/components/teacher/next/ClassSettingsList.jsx', 'src/platform/teacher/nextView/classSettingsModel.js']) {
      assert.ok(!graph.has(path.join(repo, file)), `${file} is fetched on demand`);
    }
  }
  // A row opens its screen as the navigation does: a one-class screen with no class chosen opens on a real class,
  // and a row on the tab already open (Schedule) changes the view and keeps the class.
  assert.match(screens, /<ClassSettingsList\b[\s\S]{0,500}?const scopedClass = classToOpenOn\(tab, classes, activeClass\.classId\);\s*if \(scopedClass\) setActiveClass\(scopedClass\);\s*selectTeacherTab\(tab, tabView\);/);
  assert.equal(keepsScope({ fromTab: 'classes', fromView: 'classSettings', toTab: 'classes', toView: null }), true);
});
