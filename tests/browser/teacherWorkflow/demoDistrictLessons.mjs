/*
 * THE DEMO DISTRICT'S LESSONS, COMPILED IN NODE (`&demo=1&as=administrator`).
 *
 * The weeks of work behind an administrator's reports are on real MathMaster
 * lessons, the repository's own import files, compiled as a teacher's publish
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
import { compileLesson } from './demoSchoolLessons.js';
import { buildCoverageIndex } from '../../../functions/shared/pathCoverage.mjs';
import { getTexasStandardsForCourse } from '../../../functions/shared/texasStandards.mjs';

const root = new URL('../../../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const IMPORTS = 'teacher-import-jsons/';

/**
 * Each course's lessons, the oldest first: one a school week, the last of them
 * this week's and still open. `parts`: only these sections of the file (the two
 * review packets hold a whole semester). `hard`: how much harder than the
 * middle the class found it.
 */
export const DISTRICT_LESSONS = Object.freeze([
  { id: 'Aa1kR7mQx2VtN9sLd4Wc', course: 'algebra1', title: 'Linear Functions: Four Representations', file: 'docs/assignments/Algebra1_Linear_Multiple_Representations_V5_FAMILY_UPDATED.json', hard: -0.3 },
  { id: 'Bb2nT5wHy8PjK3rGz6Xe', course: 'algebra1', title: 'Semester Review: Functions, Rate of Change and Data', file: `${IMPORTS}thanksgiving-packet/Algebra1_Thanksgiving_Packet.json`, parts: [0, 1, 2, 4], hard: 0.1 },
  { id: 'Cc3vM9fZq1RsJ6yBk8Uh', course: 'algebra1', title: 'Transformations of Linear Functions', file: `${IMPORTS}algebra1-module2-topic2/L2_Vertical_and_Horizontal_Transformations_of_Linear_Functions.json`, hard: 0.35 },
  { id: 'Dd4xW2gLt7NcH5pEa9Vj', course: 'algebra1', title: 'Linear Inequalities', file: `${IMPORTS}algebra1-module3/T1_L3_Modeling_and_Solving_Linear_Inequalities.json`, hard: 0 },
  { id: 'Ee5yQ8sDk4MbF2uTn7Rz', course: 'algebra1', title: 'Solving Systems by Substitution', file: `${IMPORTS}algebra1-module3/T2_L2_Solving_Systems_by_Substitution.json`, hard: 0.45 },
  { id: 'Ff6zC3hVw9XgS1mPq5Ty', course: 'algebra1', title: 'Properties of Integer Exponents', file: `${IMPORTS}algebra1-module4/T1_L1-2_Properties_of_Integer_Exponents.json`, hard: 0.05 },
  { id: 'Gg7bJ1kRx6YnD8vWs3La', course: 'algebra1', title: 'Geometric Sequences and Exponential Functions', file: `${IMPORTS}algebra1-module4/T1_L3_Geometric_Sequences_and_Exponential_Functions.json`, hard: 0.25 },
  { id: 'Hh8cE6mTz3QfV4xKu2Np', course: 'algebra1', title: 'Rewriting Square Roots', file: `${IMPORTS}algebra1-module4/T1_L4_Rewriting_Square_Roots.json`, hard: 0.1, open: true },
  { id: 'Jj1dN4pWv8SkB7yGr5Mx', course: 'algebra2', title: '3×3 Systems: Day 2', file: 'docs/assignments/Algebra_II_Honors_3x3_Systems_Day2_V5_FINAL.json', hard: 0.4 },
  { id: 'Kk2fP9rXc5ZtL3hQm6Bw', course: 'algebra2', title: 'Semester Review: Functions and Polynomials', file: `${IMPORTS}thanksgiving-packet/Algebra2_Honors_Thanksgiving_Packet.json`, parts: [1, 2, 3, 5], hard: 0.15 },
  { id: 'Ll3gS7tYd1VuJ9kNw4Cz', course: 'algebra2', title: 'Factoring Polynomials', file: `${IMPORTS}algebra2-polynomials-radicals/1_Factoring_Polynomials.json`, hard: 0 },
  { id: 'Mm4hU2vZf6XwK8bRp1Dq', course: 'algebra2', title: 'Radical Expressions', file: `${IMPORTS}algebra2-polynomials-radicals/3_Radical_Expressions.json`, hard: 0.1 },
  { id: 'Nn5jV8wAg3YxM2cTs7Er', course: 'algebra2', title: 'Rational Exponents', file: `${IMPORTS}algebra2-polynomials-radicals/4_Rational_Exponents.json`, hard: 0.2 },
  { id: 'Pp6kX1yBh9ZaN5dUv4Fs', course: 'algebra2', title: 'Solving Radical Equations', file: `${IMPORTS}algebra2-polynomials-radicals/5_Solving_Radical_Equations.json`, hard: 0.35, open: true },
]);

/** The compiled lessons: [{ id, course, title, hard, open, sections }]. */
export const compiledDistrictLessons = () => DISTRICT_LESSONS.map(({ file, parts, ...lesson }) => {
  const blueprint = JSON.parse(read(file));
  if (parts) {
    blueprint.sections = parts.map((index) => blueprint.sections[index]);
    // Its reference cards name sections that are not here.
    const kept = new Set(blueprint.sections.map((section) => section.id));
    if (blueprint.lessonSupports?.referenceCards) {
      blueprint.lessonSupports.referenceCards = blueprint.lessonSupports.referenceCards.filter((card) => (card.sections || []).every((id) => kept.has(id)));
    }
  }
  blueprint.assignment = { ...blueprint.assignment, title: lesson.title };
  return { ...lesson, sections: compileLesson(blueprint) };
});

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
