// ONE STUDENT'S ANSWER READS ONE STUDENT'S RECORD.
//
// A grades snapshot carries every student, and Firestore builds a whole record again each time `data()` is asked. The
// teacher's page asked four times for each student at every answer, and stood still for it.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
let useTeacherRosterData;
const listeners = [];
before(async () => {
  globalThis.__recordsTest = { listen: (target, next) => { listeners.push({ target, next }); return () => {}; } };
  loader = await startRerenderingLoader({
    standIns: [{ find: /^(firebase\/firestore|.*\/firebase|.*\/responseDetailStore\.js)$/, replacement: '/records-test-services' }],
    plugins: [{
      name: 'records-test-services',
      enforce: 'pre',
      resolveId: (id) => (id === '/records-test-services' ? '\0records-test-services' : null),
      load: (id) => (id === '\0records-test-services' ? `
        export const db = {}; export const doc = () => ({}); export class FieldPath {} export const runTransaction = async () => {};
        export const onSnapshot = (target, next) => globalThis.__recordsTest.listen(target, next);
        export const needsResponseDetail = () => false; export const withResponseDetail = (student) => student;
        export const subscribeResponseDetailRoster = () => () => {};` : null),
    }],
  });
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
  ({ useTeacherRosterData } = await loader.ssrLoadModule('/src/app/teacher/useTeacherRosterData.js'));
});
after(async () => { delete globalThis.__recordsTest; await loader?.close(); });

const reads = {};
const document = (id, record) => ({ id, data: () => { reads[id] = (reads[id] || 0) + 1; return structuredClone(record); } });
// As App reads them: `data()` more than once for a student.
const collect = ({ docs }) => docs.map((entry) => ({ id: entry.id, ...entry.data(), stored: entry.data() }));

test('a snapshot reads again only the records that changed, once each, and shows what every student now has', () => {
  let shown = null;
  const Page = () => {
    useTeacherRosterData(
      { role: 'teacher', email: null, isRootAdmin: true }, false, 'weeklyPath', 'teacher', { current: true }, [], { current: [] },
      [], (students) => { shown = students; }, NO_SUMMARIES, () => {}, async () => {}, collect, () => 'grades',
    );
    return null;
  };
  const NO_SUMMARIES = [];
  mount(Page, {});
  assert.equal(listeners.length, 1);
  const send = (docs, changed) => { Object.keys(reads).forEach((id) => delete reads[id]); listeners[0].next({ docs, docChanges: () => changed }); };
  const added = (doc) => ({ type: 'added', doc });
  const [ana, ben, cleo] = [document('1', { right: 1 }), document('2', { right: 0 }), document('3', { right: 5 })];

  send([ana, ben], [added(ana), added(ben)]);
  assert.deepEqual(reads, { 1: 1, 2: 1 });
  assert.deepEqual(shown.map(({ id, right }) => [id, right]), [['1', 1], ['2', 0]]);
  const before = shown;

  const answered = document('2', { right: 1 });
  send([ana, answered], [{ type: 'modified', doc: answered }]);
  assert.deepEqual(reads, { 2: 1 }, 'nobody else is read again');
  assert.deepEqual(shown.map(({ right }) => right), [1, 1]);
  assert.equal(before[1].right, 0, 'what was shown before is not changed under it');

  // One leaves and one joins; the one who left comes back with other work.
  send([ana, cleo], [{ type: 'removed', doc: answered }, added(cleo)]);
  assert.deepEqual(shown.map(({ id, right }) => [id, right]), [['1', 1], ['3', 5]]);
  const back = document('2', { right: 9 });
  send([ana, back, cleo], [added(back)]);
  assert.deepEqual(shown.map(({ right }) => right), [1, 9, 5]);
});
