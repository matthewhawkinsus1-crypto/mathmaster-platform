// THE DEMO DISTRICT'S SEED PLAN (docs/plans/2026-12-13-demo-district-design.md, section 1): what
// the demo district's seeder (seeder.mjs, beside this) writes, made from the demo school's own content, not typed twice.
//
// The demo school (tests/browser/teacherWorkflow/demoSchool.js, `&demo=1`) is built here as its page builds
// it, and as tests/platform/demoSchoolFixture.test.mjs builds it in node: the browser's address is stood in
// for while the fixture loads. From it the plan takes the roster only: the invented teacher, the classes and
// the students. Pure: it opens nothing and writes nothing.
//
// No PIN, passcode or credential is in the plan (owner decision 71). A student chooses their own PIN at
// first sign-in.

import { createHash } from 'node:crypto';

/** The demo district's id when none is given. Made up; not in the program's own list of districts. */
export const DEMO_DISTRICT_ID = 'mathmaster-demo';

/** Its profile while the seeder runs (the checked-in defaults, with an invented name). */
export const DEMO_DISTRICT_PROFILE = Object.freeze({ name: 'MathMaster Demo District', shortName: 'Demo District' });

/** A fixed moment, so the plan is the same whenever it is made (the roster does not depend on the time). */
const PLAN_MOMENT = Date.parse('2026-12-02T17:00:00Z');

class Timestamp {
  constructor(ms) { this.ms = ms; }
  static fromMillis(ms) { return new Timestamp(ms); }
  static now() { return new Timestamp(PLAN_MOMENT); }
  toMillis() { return this.ms; }
  toDate() { return new Date(this.ms); }
}

/** The demo school's fixture, built in node as its page builds it. */
const demoSchoolFixture = async () => {
  const had = Object.hasOwn(globalThis, 'window');
  const previous = globalThis.window;
  globalThis.window = { location: { search: '?demo=1' } };
  try {
    const { DEMO_SCHOOL, DEMO_TEACHER } = await import('../../browser/teacherWorkflow/demoSchool.js');
    const { buildTeacherWorkflowFixture } = await import('../../browser/teacherWorkflow/fixture.js');
    if (DEMO_SCHOOL !== true) throw new Error('The demo school did not load as the demo school; nothing was planned.');
    return { teacher: DEMO_TEACHER, fixture: buildTeacherWorkflowFixture({ now: PLAN_MOMENT, Timestamp, params: new URLSearchParams('?demo=1') }) };
  } finally {
    if (had) globalThis.window = previous;
    else delete globalThis.window;
  }
};

const byId = (left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0);

/** The plan: the district, the teacher, the classes and the students, each in a fixed order. */
export const buildDemoDistrictSeedPlan = async ({ district = DEMO_DISTRICT_ID } = {}) => {
  const { teacher, fixture } = await demoSchoolFixture();
  const entries = Object.entries(fixture);
  const classes = entries
    .filter(([key]) => /^classes\/[^/]+$/.test(key))
    .map(([key, value]) => ({ id: key.slice('classes/'.length), name: value.name, period: value.period, course: value.course, courseLevel: value.courseLevel ?? 'standard' }))
    .sort(byId);
  const classIds = new Set(classes.map((entry) => entry.id));
  const students = entries
    .filter(([key, value]) => /^grades\/[^/]+$/.test(key) && value?.firstName && value?.lastName)
    .map(([key, value]) => ({ id: key.slice('grades/'.length), firstName: value.firstName, lastName: value.lastName, classId: value.classId }))
    .sort(byId);
  for (const student of students) {
    if (!/^\d{1,20}$/.test(student.id)) throw new Error(`A demo student's id is not digits only (${student.id}); nothing was planned.`);
    if (!classIds.has(student.classId)) throw new Error(`A demo student's class is not in the plan (${student.classId}); nothing was planned.`);
  }
  for (const entry of classes) {
    if (fixture[`classes/${entry.id}`].teacherOfRecord !== teacher.email) throw new Error(`A demo class is not the demo teacher's (${entry.id}); nothing was planned.`);
  }
  return Object.freeze({ district, teacher: { email: teacher.email }, classes, students });
};

/** The plan's fingerprint: sha256 over its canonical JSON (the keys in a fixed order). */
export const demoDistrictSeedFingerprint = (plan) => createHash('sha256').update(JSON.stringify({
  district: plan.district,
  teacher: { email: plan.teacher.email },
  classes: plan.classes.map(({ id, name, period, course, courseLevel }) => ({ id, name, period, course, courseLevel })),
  students: plan.students.map(({ id, firstName, lastName, classId }) => ({ id, firstName, lastName, classId })),
})).digest('hex');

/** What the plan writes, counted; it names nobody. */
export const demoDistrictSeedCounts = (plan) => ({ teachers: 1, classes: plan.classes.length, students: plan.students.length });
