// THE SETTINGS GUARD: a setting that was not read is shown as not read and is
// never saved over. On the real app: newTeacherViewParityJourneys.mjs ('settingsUnread').
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

let loader;
let reads;
let UNREAD_SETTING;
const load = (file) => loader.ssrLoadModule(file);
test.before(async () => {
  loader = await startAppModuleLoader();
  reads = await load('/src/platform/teacher/failedReads.js');
  ({ UNREAD_SETTING } = await load('/src/app/teacher/unreadSetting.js'));
});
test.after(() => loader.close());

// Every parameter of a controls factory: what it says, what it sets, and stand-ins for the rest.
const world = () => {
  const said = [];
  const set = [];
  const setter = (name) => (value) => { set.push([name, value]); };
  return { said, set, setter, toastError: (title, text) => said.push([title, text]), toastSuccess: (title) => said.push([title]) };
};
const classSettings = async (w) => (await load('/src/app/teacher/controls/classSettingsControls.js')).createClassSettingsControls(
  w.toastError, w.toastSuccess, () => {}, { current: [] }, () => {}, () => {}, () => {}, () => {}, {}, w.setter('schedule'), {}, w.setter('courses'), () => {}, () => {},
);
const library = async (w) => (await load('/src/app/teacher/controls/assignmentLibraryControls.js')).createAssignmentLibraryControls(
  async () => true, w.toastError, w.toastSuccess, [], [], () => {}, () => {}, [], w.setter('folders'), { periods: [], currentPeriodId: null }, w.setter('periods'), () => {}, [], () => {}, () => {}, async () => {},
);
const pathPacing = async (w) => (await load('/src/app/teacher/controls/pathPacingControls.js')).createPathPacingControls(
  w.toastError, w.toastSuccess, {}, () => ({}), w.setter('pacing'), w.setter('overrides'), () => {}, () => {}, w.setter('goals'), {}, () => {}, null,
);
const named = (controls, name) => controls.find((control) => control?.name === name) || controls[name];

test('each save of a setting that was not read is refused, says why, changes nothing and reads it again', async () => {
  const [, , , saveSchedule, , saveCourses] = await classSettings(world());
  assert.equal(typeof saveSchedule, 'function');
  assert.equal(typeof saveCourses, 'function');
  const saves = [
    ['classSchedule', async (w) => (await classSettings(w))[3]()],
    ['courseProfiles', async (w) => (await classSettings(w))[5]()],
    ['path', async (w) => (await pathPacing(w))[0]({ c1: {} })],
    ['path', async (w) => (await pathPacing(w))[1]('c1', { sessions: 4 })],
    ['path', async (w) => (await pathPacing(w))[2]([{ teks: 'A.2A' }])],
  ];
  for (const [name, save] of saves) {
    const w = world();
    let asked = 0;
    reads.readFailed(`setting:${name}`, () => { asked += 1; });
    await save(w);
    assert.deepEqual(w.said, [['Not saved', UNREAD_SETTING]], name);
    assert.deepEqual(w.set, [], `${name}: nothing is shown as changed`);
    assert.equal(asked, 1, `${name} is read again`);
    reads.readSettled(`setting:${name}`);
  }
});

test('folders and marking periods: the same, whichever of their controls is pressed', async () => {
  const names = region(executableSource(readFileSync(new URL('../../src/app/teacher/controls/assignmentLibraryControls.js', import.meta.url), 'utf8')), 'return [', '];', 'what the factory hands back')
    .replace('return [', '').split(',').map((entry) => entry.trim()).filter(Boolean);
  for (const [setting, name, args] of [
    ['folders', 'handleCreateFolder', ['Unit 5']], ['folders', 'handleRenameFolder', ['Unit 5', 'Unit 6']], ['folders', 'handleDeleteFolder', ['Unit 5']],
    ['gradingPeriods', 'handleCreateGradingPeriod', [{ id: 'mp3', label: 'MP 3' }]], ['gradingPeriods', 'handleSetCurrentGradingPeriod', ['mp2']], ['gradingPeriods', 'handleSetGradingPeriodArchived', ['mp1', true]],
  ]) {
    const w = world();
    let asked = 0;
    reads.readFailed(`setting:${setting}`, () => { asked += 1; });
    const controls = await library(w);
    const control = named(controls, name) || controls[names.indexOf(name)];
    assert.equal(typeof control, 'function', name);
    await control(...args);
    assert.deepEqual(w.said, [['Not saved', UNREAD_SETTING]], name);
    assert.deepEqual(w.set, [], name);
    assert.equal(asked, 1, name);
    reads.readSettled(`setting:${setting}`);
  }
});

test('a setting that was read is saved as before, and a save the server refused is said', async (t) => {
  t.mock.method(console, 'error', () => {});
  const w = world();
  // Nothing is connected here, so the write itself fails: it got past the guard, and is said.
  await (await classSettings(w))[3]();
  assert.equal(w.said[0][0], 'The bell schedule was not saved');
});

test('every setting read at sign-in says when it could not be read', () => {
  const app = executableSource(readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8'));
  for (const [reader, name] of [['fetchClassSchedule', 'classSchedule'], ['fetchCourseProfiles', 'courseProfiles'], ['fetchGradingPeriodSettings', 'gradingPeriods'], ['fetchAssignmentFolders', 'folders'], ['fetchPathSettings', 'path']]) {
    const body = region(app, `const ${reader} = async () => {`, '\n  };', reader);
    assert.match(body.slice(body.indexOf('catch')), new RegExp(`readFailed\\('setting:${name}', ${reader}\\)`), reader);
    assert.match(body.slice(0, body.indexOf('catch')), new RegExp(`readSettled\\('setting:${name}'\\)`), reader);
  }
});

test('the live bell schedule: "no document" from this device\'s empty cache is not an answer', () => {
  const app = executableSource(readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8'));
  const from = app.indexOf('watchSharedSetting(');
  const heard = app.slice(from, app.indexOf('return unsubscribe;', from));
  const refused = heard.indexOf('if (!snapshot.exists() && snapshot.metadata?.fromCache) return;');
  assert.ok(refused > 0, 'it is left unread');
  assert.ok(refused < heard.indexOf('setClassSchedule(value)') && refused < heard.indexOf("readSettled('setting:classSchedule')"), 'before the defaults are shown or the setting counted as read');
});
