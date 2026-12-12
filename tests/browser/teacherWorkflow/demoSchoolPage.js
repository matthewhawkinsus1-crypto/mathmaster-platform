/*
 * THE DEMO SCHOOL, IN THE PAGE (`&demo=1`): loaded by fakeFirestore.js only
 * then, since it pulls in the lesson compiler and the graders. It compiles the
 * demo's four lessons (demoSchoolLessons.js; the real Algebra II Day 1 lesson
 * read here as text, as lessonFixtures.js reads its lessons) and hands them to
 * demoSchoolSeed.js, which fills in the demo's assignments and the Algebra I
 * class's work. tests/platform/demoSchoolSeed.test.mjs does the same in node.
 */
import THREE_BY_3_TEXT from '../../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json?raw';
import { TWO_STEP_LESSON, TWO_STEP_PRACTICE, compileLesson } from './demoSchoolLessons.js';
import { lessonSectionsFor as staarLessonSections } from './staarLesson.js';
import { addDemoSchoolScenario } from './demoSchoolSeed.js';

export const demoSchoolSections = () => ({
  balance: compileLesson(TWO_STEP_LESSON),
  staar: staarLessonSections(),
  practice: compileLesson(TWO_STEP_PRACTICE),
  threeBy3: compileLesson(THREE_BY_3_TEXT),
});

/** Fill in the demo school of a fixture fixture.js built under `&demo=1`. */
export const addDemoSchool = ({ fixture, now = Date.now() }) => addDemoSchoolScenario({ fixture, now, sections: demoSchoolSections() });
