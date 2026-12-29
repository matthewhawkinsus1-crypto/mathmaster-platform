// READS ONLY. Lists, by id and kind, the records readiness lines 12, 19 and 22 count.
// Run from the repository's root:  node <this file> --project <project-id> --district <district-id>
// It prints no name, no email and no student work. It writes nothing, anywhere.
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = process.cwd();
const load = (file) => import(pathToFileURL(path.join(repo, file)).href);
await load('scripts/lib/operatorLoadGuard.mjs');
const { openDatabase } = await load('scripts/lib/districtDataCli.mjs');
const { assignmentsInNoClassCount, rowsNotNamingTheirClassTeacher } = await load('scripts/lib/districtReadiness.mjs');
const { classIdsOfStudent, teachersOfClass, teachersOfStudent } = await load('functions/shared/rosterMembership.mjs');
const { assignmentClassIds } = await load('functions/shared/assignmentAnchors.mjs');
const { DISTRICT_FIELD } = await load('functions/shared/districtTenancy.mjs');
const { isConnectionProbe } = (await load('functions/shared/connectionProbe.js')).default;

const args = process.argv.slice(2);
const valueOf = (flag) => { const at = args.indexOf(flag); return at >= 0 ? args[at + 1] ?? '' : ''; };
const project = valueOf('--project');
const district = valueOf('--district');
if (!project || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(district) || args.length !== 4) {
  console.error('Usage: node <this file> --project <project-id> --district <district-id>   (both typed out; nothing else)');
  process.exit(2);
}

const { db } = openDatabase(project);
const names = (value) => typeof value === 'string' && value !== '';
const label = (value) => (!names(value) ? 'no district' : value === district ? 'this district' : 'ANOTHER district');

const classes = await db.collection('classes').select(DISTRICT_FIELD, 'teacherOfRecord').get();
const students = await db.collection('grades').select('classId', 'assignedTeacherEmail', DISTRICT_FIELD, 'status').get();
const staff = await db.collection('teacherDirectory').select(DISTRICT_FIELD).get();
const assignments = await db.collection('assignments').select('assignedClassIds', DISTRICT_FIELD, 'assignedClassPeriods', 'archived', 'unpublished', 'contentLineage.releaseStatus').get();
const classById = new Map(classes.docs.map((doc) => [doc.id, doc.data() ?? {}]));
const staffDistricts = new Map(staff.docs.map((doc) => [doc.id, doc.data()?.[DISTRICT_FIELD]]));
const status = (data) => (names(data?.status) ? data.status : 'no status');

// LINE 12: student records in no class, or whose class no longer exists.
const twelve = [];
for (const doc of students.docs) {
  if (isConnectionProbe('grades', doc.id)) continue;
  const data = doc.data() ?? {};
  const ids = classIdsOfStudent(data);
  const kind = !ids.length ? 'in no class' : ids.some((id) => !classById.has(id)) ? 'its class no longer exists' : null;
  if (kind) twelve.push(`grades/${doc.id}  ${kind}; record carries ${label(data[DISTRICT_FIELD])}; account ${status(data)}${kind === 'in no class' ? '' : `; class id ${ids.join(',')}`}`);
}

// LINE 19: student records in a class of this district whose class's teacher of record is not the teacher the
// record names (scripts/lib/districtReadiness.mjs rowsNotNamingTheirClassTeacher, row by row).
const ofAnother = (email) => { const given = staffDistricts.get(email); return names(given) && given !== district; };
const ours = (data) => !names(data?.[DISTRICT_FIELD]) || data[DISTRICT_FIELD] === district;
const nineteen = [];
for (const doc of students.docs) {
  const data = doc.data() ?? {};
  const named = classIdsOfStudent(data).filter((id) => classById.has(id));
  if (!named.length || !named.some((id) => ours(classById.get(id)))) continue;
  const rowTeachers = teachersOfStudent(data).map((teacher) => teacher.email);
  const failing = named.filter((id) => !rowTeachers.some((email) => teachersOfClass(classById.get(id)).map((teacher) => teacher.email).includes(email)));
  if (!failing.length) continue;
  const classTeachers = failing.map((id) => teachersOfClass(classById.get(id)).map((teacher) => teacher.email));
  const kind = !rowTeachers.length ? (classTeachers.every((list) => !list.length) ? 'names no teacher, and its class has none either' : 'names no teacher')
    : classTeachers.some((list) => !list.length) ? 'its class has no teacher of record' : 'names a teacher other than its class\'s';
  const other = [...rowTeachers, ...classTeachers.flat()].some(ofAnother) ? '; a teacher named is on ANOTHER district\'s staff' : '';
  nineteen.push(`grades/${doc.id}  ${kind}${other}; class id ${failing.join(',')}; account ${status(data)}`);
}

// LINE 22: assignments in no class.
const twentyTwo = [];
for (const doc of assignments.docs) {
  const data = doc.data() ?? {};
  if (assignmentClassIds(data).length) continue;
  const periods = (Array.isArray(data.assignedClassPeriods) ? data.assignedClassPeriods : []).filter((value) => String(value ?? '').trim() && String(value ?? '').trim() !== 'Unassigned');
  const release = data.contentLineage?.releaseStatus;
  const kind = periods.length ? `assigned by period only (${periods.length} period${periods.length === 1 ? '' : 's'}; the older shape, may be in use)`
    : names(release) ? `content release (${release})` : 'in no class and no period (a library item, or one whose classes were all removed)';
  const state = [data.archived === true ? 'archived' : null, data.unpublished === true ? 'unpublished' : null].filter(Boolean).join(', ') || 'not archived';
  twentyTwo.push(`assignments/${doc.id}  ${kind}; carries ${label(data[DISTRICT_FIELD])}; ${state}`);
}

// The tool's own counts, from the same reads, so a difference shows.
const toolNineteen = rowsNotNamingTheirClassTeacher(students.docs.map((doc) => doc.data()), classes.docs.map((doc) => ({ id: doc.id, data: doc.data() })), district, staffDistricts).rows;
const toolTwentyTwo = assignmentsInNoClassCount(assignments.docs.map((doc) => doc.data()));
const print = (title, rows, tool) => {
  console.log(`\n${title}: ${rows.length}${tool === undefined || tool === rows.length ? '' : `   (THE READINESS TOOL'S RULE COUNTS ${tool}: stop and report this difference)`}`);
  [...rows].sort().forEach((row) => console.log(`  ${row}`));
};
console.log(`Read only. ${students.size} student records, ${classes.size} classes, ${assignments.size} assignments read.`);
print('LINE 12, student records in no class', twelve);
print('LINE 19, student records not naming their class\'s teacher', nineteen, toolNineteen);
print(`LINE 22, assignments in no class (${toolTwentyTwo.noDistrict} of them carrying no district)`, twentyTwo, toolTwentyTwo.inNoClass);
console.log('\nNothing was written.');
process.exit(0);
