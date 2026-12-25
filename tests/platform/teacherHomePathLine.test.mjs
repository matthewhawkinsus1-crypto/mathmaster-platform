/*
 * TEACHER HOME SAYS WHO IS BEHIND ON THE WEEK'S PATH, AND NOTHING IT DID NOT READ.
 *
 * Home asked the server for the class's week and dropped the answer, so
 * "Behind on this week's learning path" could never show. It also said
 * "Choose a class above" to a teacher who had chosen one, "Establishing
 * Baseline" about every student in the live room, and "No repeated academic
 * pattern is large enough" about grades nobody had read.
 */
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { positionalHookSeam } from './helpers/appScreens.mjs';
import { RERENDERING_SHIM, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
let kit;
let load;
before(async () => {
  loader = await startRerenderingLoader();
  load = (file) => loader.ssrLoadModule(file);
  ({ mount } = await load(RERENDERING_SHIM));
  const { buildNeedsAttentionQueue } = await load('/src/platform/teacher/needsAttention.js');
  const { needsAttentionInputs } = await load('/src/app/teacher/needsAttentionInputs.js');
  kit = { buildNeedsAttentionQueue, needsAttentionInputs };
});
after(async () => { await loader?.close(); });

const words = (node) => {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map(words).join('');
  if (typeof node === 'object') return words(node.props?.children);
  return String(node);
};

const THURSDAY = new Date(2026, 9, 22, 11).getTime();
const at = (day, hour = 11) => new Date(2026, 9, day, hour).getTime();
const CLASS = { classId: 'c1', name: 'Algebra II', period: 'Period 3', status: 'active', courseLevel: 'regular' };
const row = (id, firstName) => ({ id, studentId: id, firstName, lastName: 'Test', classId: 'c1', classPeriod: 'Period 3', status: 'active' });
const ANA = row('s1', 'Ana');
const BEN = row('s2', 'Ben');

// The queue as App's own hook builds it, from what App hands it by position.
const queueOnHome = async (given = {}) => {
  const { useTeacherAnalytics } = await load('/src/app/teacher/useTeacherAnalytics.js');
  const { parameters, returned } = positionalHookSeam('useTeacherAnalytics');
  const inputs = {
    user: { role: 'teacher', email: 'teacher@example.org' }, teacherTab: 'home', teacherKit: kit, now: THURSDAY,
    classes: [CLASS], classesById: { c1: CLASS }, activeClass: { classId: 'c1', classPeriod: 'Period 3' },
    assignments: [], allStudents: [ANA, BEN], teacherRosterSummaries: [ANA, BEN], studentSupportEvents: [], studentSessionSummaries: [],
    profileDrawerStudentId: null, profileDrawerStudentDetail: null, profileSupportHistory: { studentId: null, events: [], summaries: [] },
    weeklyGoalsByClass: { c1: { sessions: 4 } }, weeklyPathCompletionsByStudent: {}, weeklyPathGoalSnapshotsByStudent: {},
    weeklyPathTruncated: false, weeklyPathProgressLoadedFor: 'c1', teacherLearningProfiles: {}, courseProfiles: {}, pacingByClass: {}, skillOverrides: {},
    ...given,
  };
  const Probe = () => {
    const result = useTeacherAnalytics(...parameters.map((name) => (name in inputs ? inputs[name] : () => {})));
    return { type: 'probe', props: { queue: result[returned.indexOf('needsAttentionQueue')] } };
  };
  const hadWindow = 'window' in globalThis;
  if (!hadWindow) globalThis.window = { addEventListener() {}, removeEventListener() {} };
  try { return mount(Probe, {}).output.props.queue; } finally { if (!hadWindow) delete globalThis.window; }
};
const behind = (queue) => queue.filter((entry) => entry.rule === 'weeklyPathBehind');
// A saved week of two sessions, and a session finished for its first one, as the server returns them.
const SAVED = { goalSessions: 2, weekKey: '2026-10-19', assignmentState: 'assigned', sessions: [1, 2].map((slot) => ({ slot, weeklySlotKey: `slot-${slot}`, teksCode: `A2.${slot}A` })) };
const finished = (moment) => ({ status: 'completed', sessionId: 'p1', completedAt: moment, teksCode: 'A2.1A', weekKey: '2026-10-19', weeklySlotKey: 'slot-1', weeklySlot: 1 });

test('Home names a student who is behind on the week the server answered with', async () => {
  const [ana, ben, ...rest] = behind(await queueOnHome());
  assert.deepEqual([ana.studentId, ben.studentId, rest.length], ['s1', 's2', 0]);
  assert.match(ana.detail, /^0 of 4 sessions done/, 'a week nobody opened is the number their class asks for');
});

test('a saved goal is the one that counts, and so does work finished today', async () => {
  const queue = await queueOnHome({
    weeklyPathGoalSnapshotsByStudent: { s1: SAVED },
    weeklyPathCompletionsByStudent: { s1: [finished(Date.now() - 1000)] },
  });
  assert.deepEqual(behind(queue).map((entry) => entry.studentId), ['s2'], 'one of two done just now is not behind');
});

test('nobody is behind while the week was not read, or before half of it has gone', async () => {
  assert.deepEqual(behind(await queueOnHome({ weeklyPathProgressLoadedFor: null })), [], 'not read is not zero');
  assert.deepEqual(behind(await queueOnHome({ now: at(21) })), [], 'Wednesday');
});

test('a class whose week starts on Sunday is not finished on Sunday', async () => {
  const sundayWeek = { weeklyGoalsByClass: { c1: { sessions: 4, weekStartsOn: 0 } } };
  assert.deepEqual(behind(await queueOnHome({ ...sundayWeek, now: at(25) })), []);
  assert.equal(behind(await queueOnHome({ ...sundayWeek, now: at(28) })).length, 2, 'it speaks from Wednesday');
  assert.equal(behind(await queueOnHome({ now: at(25) })).length, 2, 'a Monday week is on its last day');
});

test('a teacher who chose two skills asks for two sessions, not four', async () => {
  const queue = await queueOnHome({ weeklyGoalsByClass: { c1: { sessions: 4, selectionMode: 'teacherSelected', pinnedSkills: ['A', 'B'] } } });
  assert.match(behind(queue)[0].detail, /^0 of 2 sessions done/);
});

test('the line about the week: one true sentence for each case', async () => {
  const { weeklyPathLine } = await load('/src/platform/teacher/needsAttention.js');
  const line = (given) => weeklyPathLine({ classChosen: true, loaded: true, weekKey: '2026-10-19', now: THURSDAY, ...given });
  assert.equal(line({ classChosen: false }), 'This week’s learning path is checked once you choose a class.');
  assert.equal(line({ hasClasses: false, classChosen: false }), '', 'nobody is asked to choose a class when there is none to choose');
  assert.equal(line({ loaded: false, loading: true }), 'Checking this week’s learning path…');
  assert.equal(line({ loaded: false }), 'This week’s learning path could not be read for this class.');
  assert.equal(line({ now: at(19) }), 'This week’s learning path is checked from Thursday.');
  assert.equal(line({ weekKey: '2026-10-18', now: at(20) }), 'This week’s learning path is checked from Wednesday.');
  assert.equal(line({}), 'No one in this class is behind on this week’s learning path. Students marked absent are left out.');
});

test('an empty list says what Home does not read, then the line', async () => {
  const NeedsAttentionQueue = (await load('/src/components/teacher/NeedsAttentionQueue.jsx')).default;
  const said = words(mount(NeedsAttentionQueue, { queue: [], academicCoverage: false, completionCoverage: false, weeklyLine: 'THE LINE.' }).output);
  assert.equal(said, 'Needs your attentionNo alerts right now. Students who are falling behind are not checked on Home: open Students to see them. THE LINE.');
});

test('above a list that names students who are behind, Home says what it does not check without denying them', async () => {
  const NeedsAttentionQueue = (await load('/src/components/teacher/NeedsAttentionQueue.jsx')).default;
  const queue = await queueOnHome();
  const said = (academicCoverage) => words(mount(NeedsAttentionQueue, { queue, academicCoverage }).output);
  assert.match(said(false), /behind on this week’s learning path/i);
  assert.match(said(false), /^Grades and skills are not checked on Home: open Students to see them\./);
  assert.doesNotMatch(said(false), /falling behind are not checked/);
  assert.doesNotMatch(said(true), /not checked on Home/, 'where grades were read, nothing is said');
});

test('a list with rows never adds "no one is behind" above them', async () => {
  const NeedsAttentionQueue = (await load('/src/components/teacher/NeedsAttentionQueue.jsx')).default;
  const queue = await queueOnHome();
  const said = (completionCoverage) => words(mount(NeedsAttentionQueue, { queue, academicCoverage: false, completionCoverage, weeklyLine: 'THE LINE.' }).output);
  assert.match(said(true), /Behind on this week’s learning path/i);
  assert.doesNotMatch(said(true), /THE LINE/);
  assert.match(said(false), /THE LINE/, 'the half that is missing is said');
});

test('no profile, no badge; a profile with too little work still says so', async () => {
  const Badge = (await load('/src/components/common/StudentPerformanceBadge.jsx')).default;
  const { buildStudentLearningProfile } = await load('/src/platform/profile/studentLearningProfile.js');
  assert.equal(mount(Badge, { profile: null }).output, null);
  const profile = buildStudentLearningProfile({ courseId: 'algebra1', evidenceEvents: [], masteryProfilesByTeks: {} });
  assert.match(words(mount(Badge, { profile }).output), /Establishing Baseline/);
});

test('small groups: "not checked" where grades were not read, "none" only where they were', async () => {
  const Dashboard = (await load('/src/components/teacher/StudentSupportDashboard.jsx')).default;
  const said = (academicCoverage) => words(mount(Dashboard, { students: [], classId: 'c1', nowValue: THURSDAY, academicCoverage }).output);
  assert.match(said(false), /Not checked here: Home does not read students’ grades\./);
  assert.doesNotMatch(said(false), /No repeated academic pattern/);
  assert.match(said(true), /No repeated academic pattern is large enough/);
});

test('Grading → To review builds the list its small groups are made from; a tab that draws neither does not', async () => {
  const teacherLearningProfiles = { s1: {}, s2: {} };
  assert.equal(behind(await queueOnHome({ teacherTab: 'actionCenter', teacherLearningProfiles })).length, 2);
  assert.deepEqual(await queueOnHome({ teacherTab: 'assignments', teacherLearningProfiles }), []);
});
