/*
 * A STUDENT'S PAGE SAYS WHERE PRACTICE IS EXCUSED, AS THE STUDENT'S DRAWER DOES.
 *
 * Students → a student → Assignments never asked which Practice Passes were
 * used, so a lesson whose Practice was excused read as not finished there and
 * "Practice excused" everywhere else.
 */
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
let Roster;
let Tabs;
let List;
let practicePassKey;
let asked = [];
let answer = async () => new Set();
before(async () => {
  // Both calls this tab makes to the server are answered here.
  globalThis.practicePassKeysAsked = (classId) => { asked.push(classId); return answer(classId); };
  loader = await startRerenderingLoader({ plugins: [{
    name: 'practice-pass-answer',
    enforce: 'pre',
    transform: (code, id) => {
      if (id.endsWith('/rewards/rewardsClient.js')) {
        return code.replace(/export const loadClassPracticePassKeys = [\s\S]*?\n\};/, 'export const loadClassPracticePassKeys = (classId) => globalThis.practicePassKeysAsked(classId);');
      }
      // The same tab reads the student's delivery history from Firestore: never from a test.
      if (id.endsWith('/history/evidencePersistence.js')) return 'export const fetchEvidenceEventsForTeacher = async () => [];';
      return null;
    },
  }] });
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
  ({ practicePassKey } = await loader.ssrLoadModule('/src/platform/rewards/rewardsClient.js'));
  const roster = await loader.ssrLoadModule('/src/components/teacher/StudentsRoster.jsx');
  Roster = roster.default;
  Tabs = roster.StudentDetailTabs;
  List = (await loader.ssrLoadModule('/src/components/teacher/StudentAssignmentsList.jsx')).default;
});
after(async () => { delete globalThis.practicePassKeysAsked; await loader?.close(); });

const settle = () => new Promise((resolve) => { setTimeout(resolve, 10); });
const CLASS = { classId: 'c1', name: 'Algebra II', period: 'Period 3', status: 'active', courseId: 'algebra2' };
const student = (id) => ({ id, studentId: id, firstName: id, lastName: 'Test', classId: 'c1', classPeriod: 'Period 3', status: 'active', gradesByAssignment: {}, assignmentActivity: {} });
const lesson = (id) => ({ id, title: id, assignedClassIds: ['c1'], assignedClassPeriods: ['Period 3'], assignedToAll: false, questions: [] });
const ANA = { id: 's1' };
const listOf = (view) => findElement(view.output, (node) => node.type === List);

const openStudent = () => {
  asked = [];
  let asking = ANA;
  const students = [student('s1'), student('s2')];
  return mount(Roster, {
    students, classes: [CLASS], classesById: { c1: CLASS }, assignments: [lesson('a1'), lesson('a2')],
    recordToOpenStore: { subscribe: () => () => {}, read: () => asking, ask: (next) => { asking = next; } },
  });
};

test('the passes are asked for when Assignments is opened, once, and the used one is marked', async () => {
  answer = async () => new Set([practicePassKey('s1', 'c1', 'a1'), practicePassKey('s2', 'c1', 'a2')]);
  const view = openStudent();
  const open = (tab) => findElement(view.output, (node) => node.type === Tabs).props.onSelect(tab);
  await settle();
  assert.deepEqual(asked, [], 'nothing is asked while another view shows');
  open('assignments');
  await settle();
  assert.deepEqual(asked, ['c1']);
  assert.deepEqual([...listOf(view).props.excusedAssignmentIds], ['a1'], 'this student\'s pass, not a classmate\'s');
});

test('a read that fails excuses nothing', async () => {
  answer = async () => { throw new Error('offline'); };
  const view = openStudent();
  findElement(view.output, (node) => node.type === Tabs).props.onSelect('assignments');
  await settle();
  assert.deepEqual([...listOf(view).props.excusedAssignmentIds], []);
});
