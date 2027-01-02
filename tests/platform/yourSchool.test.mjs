// "Your school" in Administration (docs/plans/2026-12-23-school-page-design.md, the first slice):
// on as shipped, facts and counts only, and "nobody has recorded it" told from "there are none".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { CLASS_PERIODS, resolvePeriodWindow } from '../../functions/shared/classSchedule.mjs';
import { YOUR_SCHOOL } from '../../src/platform/admin/yourSchoolSwitch.js';
import { schoolIdentity } from '../../src/platform/admin/schoolIdentity.js';
import { TEACHER_ADMIN_TABS, TEACHER_TABS, parseAppPath } from '../../src/app/routes/appUrl.js';
import {
  SCHOOL_PLACES, bellTimesSet, currentMarkingPeriodLabel, schoolCounts, timeZoneLabel, todaysBells, whatIsMissing,
} from '../../src/platform/admin/yourSchoolModel.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const ZONE = 'America/Chicago';
const at = (iso) => Date.parse(iso);
const WEDNESDAY = at('2026-10-07T15:00:00Z');
const bells = { version: 2, daySchedules: { A: { periods: { 'Period 3': { enabled: true, start: '10:35', end: '12:00' }, 'Period 1': { enabled: true, start: '08:30', end: '10:00' }, 'Period 2': { enabled: false, start: '09:00', end: '09:30' } } } } };
const access = {
  classes: [
    { classId: 'c1', name: 'Algebra I', teacherOfRecord: 'rowan.teacher@example.test' },
    { classId: 'c2', name: 'Algebra II', teacherOfRecord: ' ' },
    { classId: 'c3', name: 'Last year', status: 'archived', teacherOfRecord: '' },
  ],
  students: [{ studentId: '900001', displayName: 'Marlow Quillfeather', classId: 'c1' }, { studentId: '900002', displayName: 'Ottoline Brackwater', classId: '' }],
  teachers: [{ email: 'rowan.teacher@example.test', active: true }, { email: 'gone.teacher@example.test', active: false }],
};

test('it ships on: the first tab, at its own address', async () => {
  assert.equal(YOUR_SCHOOL, true);
  // The address table reads the build's constant as it loads: loaded again with what the build defines.
  globalThis.__YOUR_SCHOOL__ = YOUR_SCHOOL;
  try {
    const built = await import('../../src/app/routes/appUrl.js?asBuilt');
    assert.deepEqual([...built.TEACHER_ADMIN_TABS], ['school', 'classes', 'accounts', 'ai', 'coverage', 'reset']);
    assert.equal(built.parseAppPath('/teacher/admin/school')?.route?.adminTab, 'school');
    assert.equal(built.teacherPathFor({ surface: 'administration', adminTab: 'school' }), '/teacher/admin/school');
  } finally { delete globalThis.__YOUR_SCHOOL__; }
});

test('with it off: no tab, no address, and the build folds it out', () => {
  assert.deepEqual([...TEACHER_ADMIN_TABS], ['classes', 'accounts', 'ai', 'coverage', 'reset']);
  assert.notEqual(parseAppPath('/teacher/admin/school')?.route?.adminTab, 'school');
  const config = read('vite.config.js');
  assert.match(config, /^import \{ YOUR_SCHOOL \} from '\.\/src\/platform\/admin\/yourSchoolSwitch\.js'$/m);
  assert.match(config, /^\s*'globalThis\.__YOUR_SCHOOL__': JSON\.stringify\(YOUR_SCHOOL\),$/m);
});

test('the counts leave out archived classes and teacher accounts that are off', () => {
  assert.deepEqual(schoolCounts(access), { classes: 2, teachers: 1, students: 2, classesWithoutTeacher: 1, classesWithoutStudents: 1, studentsWithoutClass: 1 });
  assert.deepEqual(schoolCounts(null), { classes: 0, teachers: 0, students: 0, classesWithoutTeacher: 0, classesWithoutStudents: 0, studentsWithoutClass: 0 });
});

test("no person's name, ID or email comes out of what the page is given", () => {
  const counts = schoolCounts(access);
  const said = JSON.stringify([counts, whatIsMissing({ counts, classSchedule: null, gradingPeriodSettings: null })]);
  assert.doesNotMatch(said, /Quillfeather|Brackwater|90000|@|rowan/i);
  // The page keeps the counts and lets go of the list it counted.
  const page = read('src/components/admin/YourSchool.jsx');
  assert.match(page, /setCounts\(schoolCounts\(await teacherAdmin\.listSignInAccess\(\)\)\);/);
  assert.equal(page.match(/listSignInAccess/g).length, 1);
});

test("today's bells: the periods that meet, in the order they meet, in the school's own time", () => {
  assert.deepEqual(todaysBells({ classSchedule: bells, now: WEDNESDAY, timeZone: ZONE }), {
    kind: 'A',
    periods: [{ period: 'Period 1', start: '8:30 AM', end: '10:00 AM' }, { period: 'Period 3', start: '10:35 AM', end: '12:00 PM' }],
  });
  const kind = (iso, extra = {}) => todaysBells({ classSchedule: { ...bells, ...extra }, now: at(iso), timeZone: ZONE }).kind;
  assert.equal(kind('2026-10-08T15:00:00Z'), 'B');
  assert.equal(kind('2026-10-09T15:00:00Z'), null, 'a Friday nobody has set is not guessed');
  assert.equal(kind('2026-10-10T15:00:00Z'), 'weekend');
  // Late on Sunday in Chicago is already Monday in UTC.
  assert.equal(kind('2026-10-12T03:00:00Z'), 'weekend');
  const special = todaysBells({ classSchedule: { ...bells, modifiedSchedules: { '2026-10-07': { periods: { 'Period 5': { enabled: true, start: '13:00', end: '13:30' } } } } }, now: WEDNESDAY, timeZone: ZONE });
  assert.deepEqual(special, { kind: 'special', periods: [{ period: 'Period 5', start: '1:00 PM', end: '1:30 PM' }] });
});

test("today's bells are the windows the server times a student's class by", () => {
  const days = ['2026-10-07', '2026-10-08', '2026-10-09', '2026-10-10'].map((day) => at(`${day}T15:00:00Z`));
  const special = { ...bells, modifiedSchedules: { '2026-10-08': { periods: { 'Period 1': { enabled: true, start: '14:30', end: '15:20' }, 'Period 2': { enabled: true, start: '12:15', end: '13:05' }, 'Period 4': { enabled: true, start: '14:00', end: '13:00' } } } } };
  const old = { periods: { 'Period 6': { enabled: true, start: '00:05', end: '09:00' } } };
  const clock = (ms) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: ZONE }).format(ms).replace(/\s/g, ' ');
  let compared = 0;
  for (const classSchedule of [bells, special, old, null]) {
    for (const now of days) {
      const server = CLASS_PERIODS.map((classPeriod) => resolvePeriodWindow({ schedule: classSchedule, classPeriod, nowValue: now, timeZone: ZONE })).filter(Boolean)
        .sort((left, right) => left.startMs - right.startMs).map(({ period, startMs, endMs }) => ({ period, start: clock(startMs), end: clock(endMs) }));
      assert.deepEqual(todaysBells({ classSchedule, now, timeZone: ZONE }).periods, server);
      compared += server.length;
    }
  }
  assert.ok(compared >= 5, `${compared} windows compared`);
});

test('a fact nobody has recorded is null, never a guess', () => {
  assert.deepEqual(schoolIdentity(), { name: null, demo: false });
  assert.equal(currentMarkingPeriodLabel(null), null);
  assert.equal(currentMarkingPeriodLabel({ periods: [{ id: 'mp1', label: '1st' }, { id: 'mp2', label: '2nd' }], currentPeriodId: 'mp1' }), '1st');
  assert.equal(bellTimesSet(null), false);
  assert.equal(bellTimesSet(bells), true);
  assert.equal(timeZoneLabel(ZONE, WEDNESDAY), 'Central Time (America/Chicago)');
});

test('what is missing: a line each, counted in words that agree, with the screen that sets it', () => {
  const none = { classesWithoutTeacher: 0, classesWithoutStudents: 0, studentsWithoutClass: 0 };
  const settings = { classSchedule: bells, gradingPeriodSettings: { periods: [{ id: 'mp1', label: '1st' }] } };
  assert.deepEqual(whatIsMissing({ counts: none, ...settings }), []);
  assert.deepEqual(whatIsMissing({ counts: { classesWithoutTeacher: 1, classesWithoutStudents: 2, studentsWithoutClass: 1 }, classSchedule: null, gradingPeriodSettings: null }).map(({ text, goTo }) => [text, goTo]), [
    ['1 class has no teacher.', 'rosters'], ['2 classes have no students.', 'rosters'], ['1 student is not in a class.', 'rosters'],
    ['No bell times are set.', 'bells'], ['No marking period is set.', 'grades'],
  ]);
});

test('every button opens a screen that exists, by the name that screen has', () => {
  const sidebar = read('src/TeacherSidebar.jsx');
  const administration = read('src/app/teacher/administrationView.jsx');
  Object.values(SCHOOL_PLACES).forEach(({ label, section, tab }) => {
    if (section) {
      assert.ok(TEACHER_ADMIN_TABS.includes(section), section);
      assert.ok(administration.includes(`['${section}', '${label}']`), label);
    } else {
      assert.ok(TEACHER_TABS.includes(tab), tab);
      assert.ok(sidebar.includes(`${tab}: '${label}'`), label);
    }
  });
});
