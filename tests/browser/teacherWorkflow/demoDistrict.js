/*
 * THE DEMO SCHOOL'S ADMINISTRATOR: `&demo=1&as=administrator`
 * (docs/plans/2026-12-27-administrator-walk-through.md).
 *
 * The demo school (demoSchool.js) has one teacher. An administrator sees
 * every teacher, so this page's school is wider: Elena Navarro's classes as
 * the teacher's page has them, and seven more teachers at three schools. The
 * names, schools, classes and numbers are all invented. demoDistrictSeed.js
 * gives the classes their weeks of work; fakeAdministrator.js answers what the
 * administrator's screens call.
 *
 * Main has ONE administrator role, the root administrator, so that is what
 * this account is. A class record on main names no school: the only place a
 * school can show is the class's name, which an administrator types, so each
 * name here starts with one.
 *
 * Only this page has any of it. The teacher's and the student's pages of the
 * demo school, and every other page of the harness, are unchanged. Nothing
 * here reaches a Firebase project.
 */
import { DEMO_SCHOOL, DEMO_TEACHER } from './demoSchool.js';

const params = typeof window !== 'undefined' && window.location
  ? new URLSearchParams(window.location.search)
  : new URLSearchParams();

/** Whether this page is the demo school, signed in as its administrator. */
export const DEMO_ADMINISTRATOR_PAGE = DEMO_SCHOOL && params.get('as') === 'administrator';

const at = (name) => `${name}@demo.mathmasterlearning.org`;

/** The invented administrator. They teach no class. */
export const DEMO_ADMINISTRATOR = Object.freeze({ name: 'Renata Solis', email: at('rsolis'), uid: 'demo-administrator' });

/**
 * The invented schools, by the short name a class's name starts with. Not the teacher's page's "Bluebonnet Ridge": a
 * Texas coordinator reads "Bluebonnet · Algebra I" as the state's own lessons of that name.
 */
export const DEMO_SCHOOLS = Object.freeze({
  'Juniper Ridge': 'Juniper Ridge High School',
  'Cedar Hollow': 'Cedar Hollow High School',
  Stillwater: 'Stillwater Early College',
});

/** The teachers. `daysAgo`: their last sign-in; null, an account not used yet. */
export const DEMO_STAFF = Object.freeze([
  { ...DEMO_TEACHER, school: 'Juniper Ridge', daysAgo: 0, repairer: true },
  { name: 'Marcus Whitfield', email: at('mwhitfield'), school: 'Juniper Ridge', daysAgo: 0 },
  { name: 'Priya Raman', email: at('praman'), school: 'Juniper Ridge', daysAgo: 1, repairer: true },
  { name: 'Joaquin Estrada', email: at('jestrada'), school: 'Cedar Hollow', daysAgo: 0 },
  { name: 'Hannah Kowalczyk', email: at('hkowalczyk'), school: 'Cedar Hollow', daysAgo: 2 },
  { name: 'Tobias Lindqvist', email: at('tlindqvist'), school: 'Stillwater', daysAgo: 1 },
  { name: 'Amara Okafor', email: at('aokafor'), school: 'Stillwater', daysAgo: 0 },
  { name: 'Dale Prescott', email: at('dprescott'), school: 'Cedar Hollow', daysAgo: null },
]);

/**
 * The classes this page adds. `level`: how the class is doing, in standard
 * steps from the middle; `effort`: how much of what is set gets done. They
 * differ, as classes do, so no two rows of a report read the same.
 */
export const DEMO_DISTRICT_CLASSES = Object.freeze([
  { classId: 'c-whitfield-p2', school: 'Juniper Ridge', period: 'Period 2', course: 'algebra1', teacher: at('mwhitfield'), size: 21, level: 0.1, effort: 0.9 },
  { classId: 'c-whitfield-p6', school: 'Juniper Ridge', period: 'Period 6', course: 'algebra1', teacher: at('mwhitfield'), size: 18, level: -0.55, effort: 0.78 },
  { classId: 'c-raman-p1', school: 'Juniper Ridge', period: 'Period 1', course: 'algebra2', honors: true, teacher: at('praman'), size: 20, level: 0.95, effort: 0.96 },
  { classId: 'c-raman-p4', school: 'Juniper Ridge', period: 'Period 4', course: 'algebra2', teacher: at('praman'), size: 19, level: 0.15, effort: 0.88 },
  { classId: 'c-estrada-p2', school: 'Cedar Hollow', period: 'Period 2', course: 'algebra1', teacher: at('jestrada'), size: 22, level: 0.35, effort: 0.93 },
  { classId: 'c-estrada-p5', school: 'Cedar Hollow', period: 'Period 5', course: 'algebra1', teacher: at('jestrada'), size: 17, level: -0.25, effort: 0.84 },
  { classId: 'c-kowalczyk-p4', school: 'Cedar Hollow', period: 'Period 4', course: 'algebra2', teacher: at('hkowalczyk'), size: 20, level: -0.4, effort: 0.8 },
  { classId: 'c-lindqvist-p1', school: 'Stillwater', period: 'Period 1', course: 'algebra1', honors: true, teacher: at('tlindqvist'), size: 19, level: 0.8, effort: 0.95 },
  { classId: 'c-okafor-p4', school: 'Stillwater', period: 'Period 4', course: 'algebra2', teacher: at('aokafor'), size: 18, level: 0.4, effort: 0.91 },
]);

const COURSE = { algebra1: 'Algebra I', algebra2: 'Algebra II' };
/** A class's name, as its administrator typed it: the school first. */
export const districtClassName = ({ school, course, honors, period }) => `${school} · ${COURSE[course]}${honors ? ' Honors' : ''}, ${period}`;

/** Elena Navarro's four classes, with their school's name in front, and how each is doing. */
export const DEMO_TEACHER_CLASSES = Object.freeze({
  'c-alg2-p3': { name: 'Juniper Ridge · Algebra II, Period 3', level: 0.25, effort: 0.9 },
  // The Lab shares Period 3 on the teacher's page, for a test. Here it has a period of its own.
  'c-lab-p3': { name: 'Juniper Ridge · Algebra II Lab, Period 7', period: 'Period 7', level: -0.7, effort: 0.85 },
  'c-alg1-p1': { name: 'Juniper Ridge · Algebra I, Period 1', level: 0.3, effort: 0.92 },
  'c-alg1-p5': { name: 'Juniper Ridge · Algebra I, Period 5', level: -0.1, effort: 0.86 },
});

/** The bell times of the periods the teacher's page has no class in. */
export const DEMO_MORE_PERIODS = Object.freeze({
  'Period 2': { enabled: true, start: '08:40', end: '09:30' },
  'Period 4': { enabled: true, start: '12:05', end: '12:55' },
  'Period 6': { enabled: true, start: '14:35', end: '15:25' },
  'Period 7': { enabled: true, start: '15:30', end: '16:15' },
});

/**
 * The names of the students this page adds. Two lists of invented names, drawn
 * from the communities a Texas school has; every student gets a different pair.
 */
export const DISTRICT_FIRST = Object.freeze(['Aaliyah', 'Abel', 'Adriana', 'Alejandro', 'Amina', 'Anh', 'Beatriz', 'Benicio', 'Brielle', 'Caleb', 'Camila', 'Chidi', 'Dahlia', 'Darius', 'Dominic', 'Elias', 'Esperanza', 'Ezra', 'Farah', 'Gabriela', 'Hugo', 'Imani', 'Isaac', 'Itzel', 'Jamal', 'Jocelyn', 'Kenji', 'Leila', 'Lucía', 'Malik', 'Mateo', 'Mei', 'Nadia', 'Omar', 'Paloma', 'Rashad', 'Rosalind', 'Samir', 'Sofía', 'Tariq', 'Thalia', 'Trevor', 'Valeria', 'Vihaan', 'Willa', 'Ximena', 'Yusuf', 'Zoe']);
export const DISTRICT_LAST = Object.freeze(['Abbott', 'Acosta', 'Adeyemi', 'Aguilar', 'Bautista', 'Blackwood', 'Calloway', 'Chaudhry', 'Dang', 'Delacroix', 'Delgado', 'Eze', 'Fairbanks', 'Fuentes', 'Galindo', 'Hargrove', 'Hinojosa', 'Holloway', 'Iyer', 'Jimenez', 'Kaplan', 'Le', 'Lozano', 'Maddox', 'Marroquin', 'Mbeki', 'Montoya', 'Nakamura', 'Nguyen', 'Osei', 'Pacheco', 'Patel', 'Pham', 'Quintero', 'Ramsey', 'Reyes', 'Salazar', 'Sandoval', 'Shepard', 'Tatum', 'Trevino', 'Tuttle', 'Uribe', 'Vance', 'Villarreal', 'Whitaker', 'Yates', 'Zamora']);
