/*
 * THE DEMO DISTRICT'S LESSONS, COMPILED IN NODE (`&demo=1&as=administrator`).
 *
 * The weeks of work behind an administrator's reports are on MathMaster's own
 * lessons (demoOwnLessons.js), compiled as a teacher's publish
 * compiles them (demoSchoolLessons.js). That takes seconds for this many, so
 * the server does it once, not the page each time it opens: demoDistrictPlugin.mjs
 * serves what demoDistrictData() returns as `virtual:demo-district`.
 *
 * And the practice coverage index the "Path content coverage" screen reads: the
 * bank that ships with the platform (functions/seeds/pathQuestionBank), counted
 * by the server's own code. Those numbers are the product's, not invented.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as OWN from './demoOwnLessons.js';
import { compileLesson } from './demoSchoolLessons.js';
import { buildCoverageIndex } from '../../../functions/shared/pathCoverage.mjs';
import { getTexasStandardsForCourse } from '../../../functions/shared/texasStandards.mjs';

const root = new URL('../../../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');

/**
 * Each course's lessons, the oldest first: one a school week, the last of them today's. All are MathMaster's own
 * (demoOwnLessons.js, written from the state standards): lessons that rest on other people's material are not shown to
 * another district (the owner, 24 December 2026, Q359). There are eight, so each is taught in two parts, its questions
 * dealt between them in turn. `hard`: how much harder than the middle the class found it.
 */
export const DISTRICT_LESSONS = Object.freeze([
  { id: 'Aa1kR7mQx2VtN9sLd4Wc', course: 'algebra1', title: 'Multi-Step Equations, Part 1', own: OWN.MULTI_STEP_EQUATIONS, part: 0, hard: -0.2 },
  { id: 'Bb2nT5wHy8PjK3rGz6Xe', course: 'algebra1', title: 'Multi-Step Equations, Part 2', own: OWN.MULTI_STEP_EQUATIONS, part: 1, hard: 0 },
  { id: 'Cc3vM9fZq1RsJ6yBk8Uh', course: 'algebra1', title: 'Growth Patterns, Part 1', own: OWN.GROWTH_PATTERNS, part: 0, hard: 0.35 },
  { id: 'Dd4xW2gLt7NcH5pEa9Vj', course: 'algebra1', title: 'Growth Patterns, Part 2', own: OWN.GROWTH_PATTERNS, part: 1, hard: 0.45 },
  { id: 'Ee5yQ8sDk4MbF2uTn7Rz', course: 'algebra1', title: 'Powers and Exponents, Part 1', own: OWN.POWERS_AND_EXPONENTS, part: 0, hard: 0.05 },
  { id: 'Ff6zC3hVw9XgS1mPq5Ty', course: 'algebra1', title: 'Powers and Exponents, Part 2', own: OWN.POWERS_AND_EXPONENTS, part: 1, hard: 0.1 },
  { id: 'Gg7bJ1kRx6YnD8vWs3La', course: 'algebra1', title: 'Powers and Exponents, Part 3', own: OWN.POWERS_AND_EXPONENTS_HONORS, part: 0, hard: 0.35 },
  { id: 'Hh8cE6mTz3QfV4xKu2Np', course: 'algebra1', title: 'Powers and Exponents, Part 4', own: OWN.POWERS_AND_EXPONENTS_HONORS, part: 1, hard: 0.3, today: true },
  { id: 'Jj1dN4pWv8SkB7yGr5Mx', course: 'algebra2', title: 'Finding Polynomial Factors, Part 1', own: OWN.POLYNOMIAL_FACTORS, part: 0, hard: 0 },
  { id: 'Kk2fP9rXc5ZtL3hQm6Bw', course: 'algebra2', title: 'Finding Polynomial Factors, Part 2', own: OWN.POLYNOMIAL_FACTORS, part: 1, hard: 0.1 },
  { id: 'Ll3gS7tYd1VuJ9kNw4Cz', course: 'algebra2', title: 'Polynomial Division and Zeros, Part 1', own: OWN.POLYNOMIAL_DIVISION, part: 0, hard: 0.4 },
  { id: 'Mm4hU2vZf6XwK8bRp1Dq', course: 'algebra2', title: 'Polynomial Division and Zeros, Part 2', own: OWN.POLYNOMIAL_DIVISION, part: 1, hard: 0.3 },
  { id: 'Nn5jV8wAg3YxM2cTs7Er', course: 'algebra2', title: 'Working with Radicals, Part 1', own: OWN.WORKING_WITH_RADICALS, part: 0, hard: 0.05 },
  { id: 'Oo8mZ3bCh1WaP6eVx5Gt', course: 'algebra2', title: 'Working with Radicals, Part 2', own: OWN.WORKING_WITH_RADICALS, part: 1, hard: 0.2 },
  { id: 'Pp6kX1yBh9ZaN5dUv4Fs', course: 'algebra2', title: 'Three Equations, Three Unknowns, Part 1', own: OWN.THREE_UNKNOWNS, part: 0, hard: 0.4 },
  { id: 'Qq9nA4dDj2XbR7fWy6Hu', course: 'algebra2', title: 'Three Equations, Three Unknowns, Part 2', own: OWN.THREE_UNKNOWNS, part: 1, hard: 0.35, today: true },
]);

/** The compiled lessons: [{ id, course, title, hard, today, sections }]. */
export const compiledDistrictLessons = () => DISTRICT_LESSONS.map(({ own, part, ...lesson }) => ({
  ...lesson,
  sections: compileLesson({
    ...own,
    assignment: { ...own.assignment, title: lesson.title },
    sections: own.sections.map((section) => ({ ...section, questions: section.questions.filter((_, index) => index % 2 === part) })),
  }),
}));

const COURSES = ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2'];
/** What rebuildPathCoverage (functions/mathPathFunctions.js) stores, over the bank that ships. */
export const builtInPathCoverage = async (generatedAt = Date.now()) => {
  const mathPath = createRequire(import.meta.url)('../../../functions/lib/mathPath.js');
  const bankItems = COURSES.flatMap((course) => {
    const parsed = JSON.parse(read(`functions/seeds/pathQuestionBank/${course}_pathQuestionBank_seed.json`));
    return Array.isArray(parsed) ? parsed : parsed.documents || parsed.items || parsed.questions || [];
  }).filter((item) => String(item?.assessmentContext?.framework || 'course') === 'course');
  const plans = {};
  for (const item of bankItems) {
    // eslint-disable-next-line no-await-in-loop
    plans[item.id] = await mathPath.buildTemplateIssuePlan(item);
  }
  return Object.fromEntries(COURSES.map((courseId) => [courseId, buildCoverageIndex({
    courseId, bankItems, plans, generatedAt,
    wheelTeks: getTexasStandardsForCourse(courseId).filter((standard) => standard.classification !== 'process').map((standard) => standard.code),
  })]));
};

let once = null;
/** Everything the page needs that is worked out here, once a server or build. */
export const demoDistrictData = () => {
  once ||= builtInPathCoverage().then((coverage) => ({ lessons: compiledDistrictLessons(), coverage }));
  return once;
};
