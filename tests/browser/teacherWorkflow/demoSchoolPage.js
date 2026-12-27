/*
 * THE DEMO SCHOOL, IN THE PAGE (`&demo=1`): loaded by fakeFirestore.js only
 * then, since it pulls in the lesson compiler and the graders. It compiles the
 * demo's six lessons (demoSchoolLessons.js; the three real lesson files read
 * here as text, as lessonFixtures.js reads its lessons) and hands them to
 * demoSchoolSeed.js, which fills in the demo's assignments and the
 * classes' work. tests/platform/demoSchoolSeed.test.mjs does the same in node.
 */
import THREE_BY_3_TEXT from '../../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json?raw';
import SOLVING_TEXT from '../../../teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json?raw';
import REMAINDER_TEXT from '../../../teacher-import-jsons/algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json?raw';
import { TWO_STEP_LESSON, TWO_STEP_PRACTICE, compileLesson } from './demoSchoolLessons.js';
import { lessonSectionsFor as staarLessonSections } from './staarLesson.js';
import { addDemoSchoolScenario } from './demoSchoolSeed.js';

export const demoSchoolSections = () => ({
  balance: compileLesson(TWO_STEP_LESSON),
  staar: staarLessonSections(),
  practice: compileLesson(TWO_STEP_PRACTICE),
  threeBy3: compileLesson(THREE_BY_3_TEXT),
  solving: compileLesson(SOLVING_TEXT),
  remainder: compileLesson(REMAINDER_TEXT),
});

/** Fill in the demo school of a fixture fixture.js built under `&demo=1`. */
export const addDemoSchool = ({ fixture, now = Date.now(), Timestamp }) => addDemoSchoolScenario({ fixture, now, Timestamp, sections: demoSchoolSections() });
