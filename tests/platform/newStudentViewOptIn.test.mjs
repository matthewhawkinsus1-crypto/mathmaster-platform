// THE DEVICE OPT-IN TO THE NEW STUDENT VIEW, AND THE LINK THAT SETS IT (the
// student view build, slice 1a; the audit's C2 and the integrator's
// condition 2: docs/plans/2026-12-19-student-view-build-design-check.md,
// section 2, "Who sees it while the constant is on").
//
// The link is read by the first load's own code (studentViewOptedIn, the
// shell's one folded call), because a device that is not opted in never
// fetches the new view's later files. A fresh import of studentFrameSlot.js
// is a fresh page load: its "decided once per page" is per module instance.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NEW_STUDENT_VIEW_STORAGE_PREFIX,
  newStudentViewStorageKey,
  readNewStudentView,
  saveNewStudentView,
  startingNewStudentView,
  studentViewLinkRequest,
  withoutStudentViewLink,
} from '../../src/platform/student/nextView/studentViewPreference.js';

const memoryStorage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => { values.set(key, String(value)); },
    removeItem: (key) => { values.delete(key); },
  };
};
const blockedStorage = () => ({
  getItem() { throw new Error('SecurityError'); },
  setItem() { throw new Error('SecurityError'); },
  removeItem() { throw new Error('SecurityError'); },
});
let loads = 0;
/** A new page load: a fresh instance of the shell's helper, so nothing is decided yet. */
const freshPage = () => import(`../../src/app/student/next/studentFrameSlot.js?load=${loads += 1}`);

test('the key carries the student, so a second student on the same Chromebook keeps their own choice', () => {
  assert.equal(NEW_STUDENT_VIEW_STORAGE_PREFIX, 'mathmaster:newStudentView:');
  assert.equal(newStudentViewStorageKey('910004'), 'mathmaster:newStudentView:910004');
  assert.equal(newStudentViewStorageKey(''), null);
  assert.equal(newStudentViewStorageKey(undefined), null);
  const storage = memoryStorage({ 'mathmaster:newStudentView:910004': 'off' });
  assert.equal(readNewStudentView('910004', storage), false);
  assert.equal(readNewStudentView('910005', storage), true, 'another student\'s choice is not this one\'s');
});

test('only a saved "off" is today\'s view: no key, another value and blocked storage are the new one; no student is neither', () => {
  assert.equal(readNewStudentView('910004', memoryStorage()), true);
  assert.equal(readNewStudentView('910004', memoryStorage({ 'mathmaster:newStudentView:910004': 'true' })), true, 'only exactly "off"');
  assert.equal(readNewStudentView('910004', blockedStorage()), true);
  assert.equal(readNewStudentView('910004', null), true);
  assert.equal(readNewStudentView(null, memoryStorage({ 'mathmaster:newStudentView:': 'on' })), false);
});

test('both choices are written, so "sent back to today\'s view" is not "never opened"', () => {
  const storage = memoryStorage();
  assert.equal(saveNewStudentView('910004', true, storage), true);
  assert.equal(storage.values.get('mathmaster:newStudentView:910004'), 'on');
  assert.equal(saveNewStudentView('910004', false, storage), true);
  assert.equal(storage.values.get('mathmaster:newStudentView:910004'), 'off');
  assert.equal(saveNewStudentView('910004', true, blockedStorage()), false, 'blocked storage loses the choice, and says so');
});

test('the link: ?studentView=new opts in, ?classic=1 opts out and wins, anything else asks nothing', () => {
  assert.equal(studentViewLinkRequest('?studentView=new'), 'on');
  assert.equal(studentViewLinkRequest('?a=1&studentView=new&b=2'), 'on');
  assert.equal(studentViewLinkRequest('?classic=1'), 'off');
  assert.equal(studentViewLinkRequest('?classic'), 'off');
  assert.equal(studentViewLinkRequest('?studentView=new&classic=1'), 'off');
  assert.equal(studentViewLinkRequest('?classic=0'), null);
  assert.equal(studentViewLinkRequest('?studentView=old'), null);
  assert.equal(studentViewLinkRequest('?xstudentView=new'), null);
  assert.equal(studentViewLinkRequest(''), null);
  assert.equal(withoutStudentViewLink('?a=1&studentView=new&b=2'), '?a=1&b=2');
  assert.equal(withoutStudentViewLink('?studentView=new'), '');
  assert.equal(withoutStudentViewLink('?classic=1&studentView=new'), '');
  assert.equal(withoutStudentViewLink('?a=1'), '?a=1');
});

test('with no link and nothing saved a student has the new view, and the device remembers it had it', () => {
  const storage = memoryStorage();
  assert.equal(startingNewStudentView('910004', { search: '', storage }), true);
  assert.equal(storage.values.get('mathmaster:newStudentView:910004'), 'on');
  assert.equal(startingNewStudentView('', { search: '', storage }), false, 'no student, no view');
});

test('the link is applied for a known student, saved, and taken out of the address', () => {
  const storage = memoryStorage();
  const replaced = [];
  assert.equal(startingNewStudentView('910004', { search: '?x=1&studentView=new', storage, replace: (search) => replaced.push(search) }), true);
  assert.equal(storage.values.get('mathmaster:newStudentView:910004'), 'on');
  assert.deepEqual(replaced, ['?x=1']);

  replaced.length = 0;
  assert.equal(startingNewStudentView('910004', { search: '?classic=1', storage, replace: (search) => replaced.push(search) }), false);
  assert.equal(storage.values.get('mathmaster:newStudentView:910004'), 'off');
  assert.equal(startingNewStudentView('910004', { search: '', storage }), false, 'and today\'s view stays until the other link is opened');
  assert.deepEqual(replaced, ['']);

  replaced.length = 0;
  assert.equal(startingNewStudentView('', { search: '?studentView=new', storage, replace: (search) => replaced.push(search) }), false,
    'no student yet: nothing to save under');
  assert.deepEqual(replaced, [], 'and the link stays in the address for when one is known');

  replaced.length = 0;
  assert.equal(startingNewStudentView('910004', { search: '?studentView=new', storage: blockedStorage(), replace: (search) => replaced.push(search) }), true,
    'blocked storage: the link still works for the visit');
  assert.deepEqual(replaced, [], 'and stays in the address, since nothing was saved');
});

test('the new view from the first load; ?classic=1 sends this student back on the next loads too, and the other link gives it again', async () => {
  const storage = memoryStorage();
  const keep = () => {};

  const first = await freshPage();
  assert.equal(first.studentViewOptedIn('910004', { search: '', storage, replace: keep }), true, 'a device that never opened it');

  const back = await freshPage();
  assert.equal(back.studentViewOptedIn('910004', { search: '?classic=1', storage, replace: keep }), false);

  const linkLoad = await freshPage();
  assert.equal(linkLoad.studentViewOptedIn('910004', { search: '?studentView=new', storage, replace: keep }), true, 'the load the link is opened on');

  const next = await freshPage();
  assert.equal(next.studentViewOptedIn('910004', { search: '', storage, replace: keep }), true, 'the next load, with the link gone from the address');
  assert.equal(next.studentViewOptedIn('910005', { search: '', storage, replace: keep }), true, 'another student on the same device');

  const classic = await freshPage();
  assert.equal(classic.studentViewOptedIn('910004', { search: '?classic=1', storage, replace: keep }), false);
  const after = await freshPage();
  assert.equal(after.studentViewOptedIn('910004', { search: '', storage, replace: keep }), false, 'the load after ?classic=1');
});

test('a page decides once per student: the tree never changes mid-screen', async () => {
  const storage = memoryStorage({ 'mathmaster:newStudentView:910004': 'on' });
  const page = await freshPage();
  assert.equal(page.studentViewOptedIn('910004', { search: '', storage }), true);
  storage.values.delete('mathmaster:newStudentView:910004');
  assert.equal(page.studentViewOptedIn('910004', { search: '', storage }), true, 'cleared mid-page (a crash, another tab): the rest of this page keeps its tree');
  assert.equal(page.studentViewOptedIn('', { search: '', storage }), false, 'no student: never');
  assert.equal(page.studentViewOptedIn(undefined, { search: '', storage }), false);
});

test('a browser without CSS :has() keeps today\'s view, even when the link asks, and nothing is saved for it', async () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'CSS');
  const decide = async (CSS, search) => {
    Object.defineProperty(globalThis, 'CSS', { value: CSS, configurable: true, writable: true });
    const { studentViewOptedIn } = await import(`../../src/app/student/next/studentFrameSlot.js?has=${Math.random()}`);
    const saved = new Map();
    const storage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => { saved.set(key, value); } };
    return [studentViewOptedIn('910004', { search, storage, replace: () => {} }), saved.size];
  };
  try {
    const asked = [];
    const without = { supports: (query) => { asked.push(query); return false; } };
    assert.deepEqual(await decide(without, ''), [false, 0]);
    assert.deepEqual(await decide(without, '?studentView=new'), [false, 0]);
    assert.deepEqual([...new Set(asked)], ['selector(:has(a))']);
    assert.deepEqual(await decide({ supports: () => true }, ''), [true, 1]);
    assert.deepEqual(await decide(undefined, ''), [true, 1], 'no way to ask: as before');
  } finally {
    if (had) Object.defineProperty(globalThis, 'CSS', had); else delete globalThis.CSS;
  }
});
