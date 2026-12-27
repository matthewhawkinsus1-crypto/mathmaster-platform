// THE DEMO SCHOOL'S ADMINISTRATOR SEES MADE-UP PEOPLE AND WORK THE PRODUCT WOULD HAVE RECORDED
// (docs/plans/2026-12-27-administrator-walk-through.md; tests/browser/teacherWorkflow/demoDistrict.js).
//
// The page (`&demo=1&as=administrator`) is built here in node as the browser builds it, at 11:00 on Wednesday
// 20 January 2027. The rendered screens are driven by demoAdministratorJourneys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

globalThis.window = { location: { search: '?reset=1&fullClass=1&demo=1&questions=systems&as=administrator' } };
const harness = '../browser/teacherWorkflow';
const { DEMO_FORBIDDEN_WORDS } = await import(`${harness}/demoSchool.js`);
const { DEMO_ADMINISTRATOR, DEMO_ADMINISTRATOR_PAGE, DEMO_SCHOOLS, DEMO_STAFF } = await import(`${harness}/demoDistrict.js`);
const { buildTeacherWorkflowFixture } = await import(`${harness}/fixture.js`);
const { TWO_STEP_LESSON, TWO_STEP_PRACTICE, compileLesson } = await import(`${harness}/demoSchoolLessons.js`);
const { lessonSectionsFor: staarLessonSections } = await import(`${harness}/staarLesson.js`);
const { addDemoSchoolScenario } = await import(`${harness}/demoSchoolSeed.js`);
const { addDemoDistrict, teachingDays } = await import(`${harness}/demoDistrictSeed.js`);
const { demoDistrictData } = await import(`${harness}/demoDistrictLessons.mjs`);
const { demoDistrictPlugin } = await import(`${harness}/demoDistrictPlugin.mjs`);
const { OWN_LESSONS } = await import(`${harness}/demoOwnLessons.js`);
const { DISTRICT_PROFILE_DATA } = await import('../../functions/shared/districtProfileData.mjs');
const { buildStudentMasteryProfile } = await import('../../src/masteryEngine.js');
const { teksDashboardAssignments } = await import('../../src/platform/mastery/teksDashboardAssignments.js');
const { validateStudentNameInput } = await import('../../functions/shared/studentIdentity.mjs');
const { isRootAdminEmail } = createRequire(import.meta.url)('../../functions/shared/rolePolicyIdentity.cjs');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lessonFile = (file) => compileLesson(fs.readFileSync(path.join(root, file), 'utf8'));
const NOW = Date.parse('2027-01-20T17:00:00Z');
const Timestamp = { fromMillis: (ms) => ({ toMillis: () => ms, toDate: () => new Date(ms) }) };
const district = await demoDistrictData();
const base = {
  balance: compileLesson(TWO_STEP_LESSON), staar: staarLessonSections(), practice: compileLesson(TWO_STEP_PRACTICE),
  threeBy3: lessonFile('docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json'),
  solving: lessonFile('teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json'),
  remainder: lessonFile('teacher-import-jsons/algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json'),
};
const build = (now = NOW) => {
  const fixture = buildTeacherWorkflowFixture({ now, Timestamp, params: new URLSearchParams(window.location.search) });
  addDemoSchoolScenario({ fixture, now, sections: structuredClone(base) });
  return addDemoDistrict({ fixture, now, Timestamp, ...structuredClone(district) });
};
const fixture = build();
const documents = (collection) => Object.entries(fixture).filter(([key]) => key.startsWith(`${collection}/`) && key.split('/').length === 2)
  .map(([key, data]) => ({ id: key.split('/')[1], ...data }));
const students = documents('grades');
const classes = documents('classes').filter((entry) => entry.status === 'active');
const everyText = (value, found = []) => {
  if (typeof value === 'string') found.push(value);
  else if (value && typeof value === 'object') Object.values(value).forEach((entry) => everyText(entry, found));
  return found;
};

test('only the administrator\'s address is the administrator\'s page', async () => {
  assert.equal(DEMO_ADMINISTRATOR_PAGE, true);
  const source = fs.readFileSync(path.join(root, 'tests/browser/teacherWorkflow/demoDistrict.js'), 'utf8');
  assert.match(source, /DEMO_ADMINISTRATOR_PAGE = DEMO_SCHOOL && params\.get\('as'\) === 'administrator'/);
  // An ordinary production build of the harness compiles none of the district.
  const plugin = demoDistrictPlugin();
  plugin.configResolved({ command: 'build' });
  assert.equal(await plugin.load(plugin.resolveId('virtual:demo-district')), 'export default null;');
});

test('several schools and teachers, every class with a teacher, students and a bell time', () => {
  const schools = new Set(classes.map((entry) => entry.name.split(' · ')[0]));
  assert.deepEqual([...schools].sort(), Object.keys(DEMO_SCHOOLS).sort());
  assert.ok(new Set(classes.map((entry) => entry.teacherOfRecord)).size >= 7);
  const staff = new Set(DEMO_STAFF.map(({ email }) => email));
  const schedule = fixture['settings/classSchedule'];
  classes.forEach((entry) => {
    assert.ok(staff.has(entry.teacherOfRecord), entry.name);
    assert.ok(entry.name.endsWith(entry.period), `${entry.name} meets in ${entry.period}`);
    assert.ok(students.some((student) => student.classId === entry.id), `${entry.name} is empty`);
    Object.values(schedule.daySchedules).forEach((day) => assert.ok(day.periods[entry.period], `${entry.name} has no bell time`));
  });
  students.filter(({ classId }) => classId).forEach((student) => {
    const mine = classes.find((entry) => entry.id === student.classId);
    assert.deepEqual([student.classPeriod, student.assignedTeacherEmail], [mine.period, mine.teacherOfRecord], student.id);
  });
});

test('every name is made up, each student\'s once, and none is the real district\'s or the platform\'s', () => {
  const names = students.map((student) => `${student.firstName} ${student.lastName}`);
  assert.equal(new Set(names).size, names.length);
  students.forEach((student) => assert.ok(validateStudentNameInput(student, { studentId: student.id, sisStudentId: student.id }).ok, student.id));
  const people = everyText([classes, documents('teacherDirectory'), documents('adminAuditLog'), documents('studentDirectory'), students.map(({ gradesByAssignment, ...rest }) => rest)]);
  const real = Object.values(DISTRICT_PROFILE_DATA).flatMap((profile) => [profile?.name, profile?.shortName]).filter(Boolean).map((name) => String(name).toLowerCase());
  assert.ok(real.length > 0);
  people.forEach((said) => {
    assert.doesNotMatch(said, DEMO_FORBIDDEN_WORDS);
    real.forEach((name) => assert.ok(!said.toLowerCase().includes(name)));
    if (said.includes('@')) { assert.ok(!isRootAdminEmail(said)); assert.match(said, /demo\.mathmasterlearning\.org$/); }
  });
});

test('no two classes do alike, and none is at the floor or the ceiling', () => {
  const assignments = teksDashboardAssignments(documents('assignments'));
  const middle = classes.map((entry) => {
    const scores = students.filter((student) => student.classId === entry.id).map((student) => buildStudentMasteryProfile({ student, assignments }).overall.score).sort((a, b) => a - b);
    assert.ok(scores[0] > 25, `${entry.name}: ${scores[0]}`);
    return scores[Math.floor(scores.length / 2)];
  });
  assert.equal(new Set(middle).size, classes.length);
  assert.ok(Math.max(...middle) - Math.min(...middle) > 20, middle.join(' '));
  assert.ok(Math.max(...middle) < 97, middle.join(' '));
});

test('eight weeks of lessons on school days, and nothing done after the page opened', () => {
  const days = new Set(documents('assignments').map((entry) => entry.dol?.instructionDate).filter(Boolean));
  assert.ok(days.size >= 8, [...days].join(' '));
  assert.ok([...days].every((day) => day < '2026-12-21' || day > '2027-01-04'), 'a lesson in the winter break');
  const moments = [];
  students.forEach((student) => Object.values(student.gradesByAssignment || {}).forEach((tracker) => Object.values(tracker).forEach((record) => moments.push(Date.parse(record?.lastAttemptAt)))));
  documents('pathSessions').forEach((session) => moments.push(Number(session.completedAt?.toMillis?.() ?? session.completedAt)));
  assert.ok(moments.filter(Number.isFinite).length > 10_000);
  assert.ok(Math.max(...moments.filter(Number.isFinite)) <= NOW);
});

test('only MathMaster\'s own lessons: nothing that rests on other people\'s material (the owner, Q359)', () => {
  const titles = documents('assignments').map(({ title }) => title);
  assert.ok(titles.length >= 16);
  const own = new Set(OWN_LESSONS.map((lesson) => lesson.assignment.title));
  titles.filter((title) => title !== 'Two-Step Equations on the Balance').forEach((title) => assert.ok(own.has(title.replace(/, Part [34]$/, ', Honors')) || own.has(title.replace(/, Part \d$/, '')), title));
  const ids = new Set(documents('assignments').map(({ id }) => id));
  students.forEach((student) => Object.keys(student.gradesByAssignment || {}).forEach((id) => assert.ok(ids.has(id), `${student.id} has work on ${id}`)));
  const all = JSON.stringify(Object.fromEntries(Object.entries(fixture).filter(([key]) => !key.startsWith('pathCoverage/'))));
  assert.doesNotMatch(all, /bluebonnet/i);
  ['Remainder & Factor Theorems', 'Planes & Elimination', 'STAAR Review'].forEach((title) => assert.ok(!all.includes(title), title));
});

test('it opens on any day: a weekend, the winter break, the spring', () => {
  ['2026-12-27T18:00:00Z', '2027-01-15T15:00:00Z', '2027-03-20T18:00:00Z'].forEach((day) => {
    assert.equal(teachingDays(Date.parse(day), 8).length, 8);
    assert.ok(Object.keys(build(Date.parse(day))).length > 1000, day);
  });
});

test('the accounts, the audit log and the question bank an administrator reads are there', () => {
  const directory = documents('teacherDirectory');
  assert.ok(directory.some(({ id }) => id === DEMO_ADMINISTRATOR.email));
  DEMO_STAFF.forEach(({ email }) => assert.ok(directory.some(({ id }) => id === email), email));
  assert.ok(documents('adminAuditLog').length >= 12);
  assert.equal(documents('classJoinCodes').filter((entry) => classes.some(({ id }) => id === entry.classId)).length, classes.length);
  // What shipped can teach, counted by the server's own code: no course is empty.
  const coverage = documents('pathCoverage');
  assert.deepEqual(coverage.map(({ id }) => id).sort(), ['algebra1', 'algebra2', 'grade6', 'grade7', 'grade8']);
});
