// Row 501, on the base: one made-up student, one teacher's choice for the class. The week the server's own planner
// inputs give, beside the week the student's browser plans. Real modules; the database is two made-up documents.
import { createRequire } from 'node:module';
import { buildStudentPathOptions } from './src/platform/path/studentPathOptions.js';
import { buildWeeklyPathPlan } from './src/platform/path/weeklyPathPlan.js';
import { overridesForClassContext, storedPacingForClassContext } from './src/platform/path/pathStore.js';
const { loadServerPathInputs, loadWeeklyPlanner } = createRequire(import.meta.url)('./functions/lib/weeklyPathServerPlan.js');
const now = Date.parse('2027-01-13T15:00:00Z');
const doc = (value) => ({ exists: value !== undefined, data: () => value });
const store = (settings) => ({ collection: (name) => ({ doc: (id) => ({ get: async () => doc(name === 'settings' ? settings[id] : undefined) }), where: () => ({ get: async () => ({ docs: [] }) }) }), doc: (path) => ({ get: async () => doc(settings[path.split('/').pop()]) }) });
const planner = await loadWeeklyPlanner();
for (const course of ['algebra1', 'algebra2']) {
  const classRecord = { classId: 'c1', period: 'Period 1', course };
  const week = ({ pacing, teacherOverrides }) => buildWeeklyPathPlan({ options: buildStudentPathOptions({ student: { id: 's1', gradesByAssignment: {} }, assignments: [], courseId: course, pacing, teacherOverrides, nowValue: now }), courseId: course, now }).sessions.map((s) => s.teksCode);
  // App.jsx for a student: pacingByClass and skillOverrides keep their first values, {} and [], because only a teacher's sign-in loads them.
  const browser = week({ pacing: storedPacingForClassContext({}, { classId: 'c1', classPeriod: 'Period 1' }), teacherOverrides: overridesForClassContext([], { classId: 'c1', classPeriod: 'Period 1' }) });
  const pick = { algebra1: 'A.9D', algebra2: 'A2.5A' }[course];
  for (const [action, code] of [['recommend', pick], ['priority', pick], ['hide', browser[0]], ['open', pick]]) {
    const inputs = await loadServerPathInputs({ db: store({ skillOverrides: { overrides: [{ classId: 'c1', skillId: `teks:${code}`, action }] } }), studentId: 's1', classRecord, planner, now });
    const server = week(inputs);
    console.log(`${course} | teacher: ${action} ${code} | server's inputs: ${server.join(' ')} | the student's browser: ${browser.join(' ')} | ${server.join() === browser.join() ? 'same' : 'DIFFERENT'}`);
  }
}
