import { buildStudentPathOptions } from './src/platform/path/studentPathOptions.js';
import { buildWeeklyPathPlan } from './src/platform/path/weeklyPathPlan.js';
const now = Date.parse('2027-01-13T15:00:00Z');
const B = ['required','priority','remediation','recommended','available','extension','mastered','locked','future'];
for (const courseId of ['algebra1', 'algebra2']) {
const opts = (o) => buildStudentPathOptions({ student: { id: 's', gradesByAssignment: {} }, assignments: [], courseId, pacing: null, teacherOverrides: o, now, nowValue: now });
const week = (o) => buildWeeklyPathPlan({ options: opts(o), courseId, now }).sessions.map((s) => s.teksCode);
const base = opts([]); const w0 = week([]); console.log(courseId, 'no picks:', w0.join(' '));
const all = B.flatMap((b) => (base[b] || []).map((r) => [b, r.skillId])).filter(([, id]) => !w0.includes(id.split(':')[1]));
for (const action of ['recommend', 'priority']) { const by = {}; let ex; for (const [b, id] of all) { const got = week([{ classId: 'c', skillId: id, action }]); const code = id.split(':')[1]; by[b] ??= [0, 0, 0]; by[b][1]++; if (got.includes(code)) { by[b][0]++; ex ??= `${code} -> ${got.join(' ')}`; } if (got[0] === code) by[b][2]++; } console.log(' ', action, JSON.stringify(by), '[in week, tried, seated first]', ex); } }
