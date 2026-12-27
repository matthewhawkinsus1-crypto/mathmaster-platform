// THE DEMO SCHOOL SHOWS NO TEST AND NO REAL PERSON OR DISTRICT
// (docs/plans/2026-12-12-demo-school.md; tests/browser/teacherWorkflow/demoSchool.js).
//
// The owner films the teacher screens of the teacher-workflow harness with
// `&demo=1`. This builds that school in node, as the page builds it, and
// reads every field a teacher screen draws a person, a class or a lesson
// from: none says harness, sample, sandbox, in-memory, mock, fake, example or
// "test student/teacher/data"; none names the real district or the platform
// administrator; and every student's name is made from the fixture's own
// invented name lists, once each. The rendered screens are scanned by
// tests/browser/teacherWorkflow/demoSchoolJourneys.mjs.
//
// The page decides it is the demo school from its address; so does this, by
// standing in for the browser's address before the fixture is loaded (node
// runs each test file in a process of its own).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';

globalThis.window = { location: { search: '?reset=1&fullClass=1&demo=1' } };
const { DEMO_FORBIDDEN_WORDS, DEMO_SCHOOL, DEMO_TEACHER } = await import('../browser/teacherWorkflow/demoSchool.js');
const { FIRST, LAST, IDENTITY_EDGE_IDS, TEACHER_EMAIL, buildTeacherWorkflowFixture } = await import('../browser/teacherWorkflow/fixture.js');
const { isRootAdminEmail } = createRequire(import.meta.url)('../../functions/shared/rolePolicyIdentity.cjs');

class Timestamp {
  constructor(ms) { this.ms = ms; }
  static fromMillis(ms) { return new Timestamp(ms); }
  static now() { return new Timestamp(Date.parse('2026-12-02T17:00:00Z')); }
  toMillis() { return this.ms; }
  toDate() { return new Date(this.ms); }
}

/** Words that would tell a viewer the school is made up for testing (demoSchool.js). */
const FORBIDDEN = DEMO_FORBIDDEN_WORDS;
/** The real district the demo must never show: from the code, not typed here. The administrator's
 * address is in no code (a fingerprint is), so each shown address is asked about instead. */
const realNames = () => {
  const names = new Set();
  Object.values(DISTRICT_PROFILE_DATA).forEach((profile) => {
    [profile?.name, profile?.shortName].filter(Boolean).forEach((name) => names.add(String(name).toLowerCase()));
  });
  return [...names];
};

// The fields a teacher screen draws a person, class or lesson from.
const SHOWN = new Set(['displayName', 'firstName', 'lastName', 'googleName', 'name', 'title', 'label', 'teacherOfRecord', 'assignedTeacherEmail', 'teacherEmail', 'email', 'period']);
const shownStrings = (fixture) => {
  const found = [];
  const walk = (value, path, key) => {
    if (typeof value === 'string') {
      if (SHOWN.has(key)) found.push({ path, key, value });
    } else if (Array.isArray(value)) value.forEach((entry) => walk(entry, path, key));
    else if (value && typeof value === 'object') Object.entries(value).forEach(([child, entry]) => walk(entry, path, child));
  };
  Object.entries(fixture).forEach(([path, data]) => walk(data, path, null));
  return found;
};

const school = () => buildTeacherWorkflowFixture({ now: Date.parse('2026-12-02T17:00:00Z'), Timestamp, params: new URLSearchParams(window.location.search) });

test('the page is the demo school, signed in as its invented teacher', () => {
  assert.equal(DEMO_SCHOOL, true);
  assert.equal(TEACHER_EMAIL, DEMO_TEACHER.email);
  // On MathMaster's own domain, which no stranger can register.
  assert.match(DEMO_TEACHER.email, /^[a-z]+@demo\.mathmasterlearning\.org$/);
  assert.doesNotMatch(`${DEMO_TEACHER.name} ${DEMO_TEACHER.email}`, FORBIDDEN);
});

test('nothing a teacher screen draws from says test, or names the real district or the administrator', () => {
  const strings = shownStrings(school());
  assert.ok(strings.length > 100, `read ${strings.length} shown fields`);
  const forbidden = strings.filter(({ value }) => FORBIDDEN.test(value));
  assert.deepEqual(forbidden, []);
  const real = realNames();
  const named = strings.filter(({ value }) => isRootAdminEmail(value) || real.some((name) => value.toLowerCase().includes(name)));
  assert.deepEqual(named, []);
});

test('every student is named from the fixture\'s invented names, once each, with a numeric id', () => {
  const fixture = school();
  const students = Object.entries(fixture).filter(([path]) => /^grades\/[^/]+$/.test(path)).map(([path, data]) => ({ id: path.split('/')[1], ...data }));
  assert.ok(students.length >= 40, `${students.length} students`);
  assert.deepEqual(students.filter((student) => IDENTITY_EDGE_IDS.includes(student.id)).map((student) => student.id), [], 'no identity edge case');
  assert.deepEqual(students.filter((student) => !/^\d+$/.test(student.id)).map((student) => student.id), [], 'every id a number');
  assert.deepEqual(students.filter((student) => !FIRST.includes(student.firstName) || !LAST.includes(student.lastName) || student.displayName !== `${student.firstName} ${student.lastName}`)
    .map((student) => `${student.id}: ${student.displayName}`), []);
  const names = students.map((student) => student.displayName);
  assert.deepEqual(names.filter((name, index) => names.indexOf(name) !== index), [], 'no two students share a name');
});

test('the scan finds what it is for', () => {
  ['teacher@harness.example', 'marisol.testerling@students.example', 'Juniper Samplewood', 'Rowan Exampleton', 'Ellery Mockingworth', 'a test student', 'Sample Teacher', 'Rory Sample']
    .forEach((value) => assert.match(value, FORBIDDEN, value));
  ['Elena Navarro', 'Algebra II — Period 3', 'Unit 1 — Test Review', 'Systems of Equations — Lesson 3: Elimination', 'Oakley Garza', 'Which students opened a worked example', 'Worked examples, by skill']
    .forEach((value) => assert.doesNotMatch(value, FORBIDDEN, value));
});
