#!/usr/bin/env node
/*
 * BUILDS THE ALGEBRA I AND ALGEBRA I HONORS DOL #5 TEST: A PLATFORM TEST.
 *
 *   node scripts/content/build-algebra1-dol5-test.mjs
 *
 * writes three files, and nothing else:
 *
 *   teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Test.json
 *   teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Test_Honors.json
 *       The teacher imports: each a Test Cycle assignment (assessmentPolicy +
 *       testBlueprint). The Test, Corrections and the Retest (the make-up)
 *       are NOT sections: the server issues them from the blueprint, in the
 *       secure assessment runtime. There is no required review: the student's
 *       card opens on the Test. An import must hold one section, so each
 *       holds one short, optional warm-up item (typing a set, a point and a
 *       line) that nothing gates on.
 *
 *   functions/seeds/secureAssessments/algebra1_dol5_test.json
 *       The server-only bank both blueprints draw from: 52 families, a
 *       parallel pair (form A and form B) for each of the 13 places of each
 *       test, each with its own worked versions (keys, hints, feedback,
 *       worked solutions). It ships with Cloud Functions and is never sent to
 *       a browser.
 *
 * Modelled on build-algebra2-honors-polynomials-radicals-test.mjs. The
 * blueprint is the district DOL #5 blueprint, as the DOL #5 Review uses it:
 *
 *   A.2A 1  A.2C 1  A.2I 2  A.3C 2  A.5A 2  A.5C 2  A.3A 1  A.3F 1  A.3G 1
 *
 * Pass --check to compare instead of writing (exit 1 if a file is stale).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REGULAR_FAMILIES } from './algebra1Dol5Test/regularFamilies.mjs';
import { HONORS_FAMILIES } from './algebra1Dol5Test/honorsFamilies.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DOL5_DIR = 'teacher-import-jsons/algebra1-dol5';
export const REGULAR_FILE = `${DOL5_DIR}/Algebra1_DOL5_Test.json`;
export const HONORS_FILE = `${DOL5_DIR}/Algebra1_DOL5_Test_Honors.json`;
export const BANK_PATH = 'functions/seeds/secureAssessments/algebra1_dol5_test.json';

/** The TEKS of each place, 1–13, in blueprint order (the review's questions 1–13). */
export const BLUEPRINT_ORDER = Object.freeze([
  'A.2A', 'A.2C', 'A.2I', 'A.2I', 'A.3C', 'A.3C', 'A.5A', 'A.5A', 'A.5C', 'A.5C', 'A.3A', 'A.3F', 'A.3G',
]);

/*
 * The five anchor places: the skills every Retest re-checks, one from each
 * strand (functions and tables, writing systems, graphing, solving
 * equations, solving systems), whatever the student missed.
 */
export const ANCHOR_PLACES = Object.freeze([2, 4, 6, 8, 10]);

/* The policy: no required review, Corrections before the Retest, Retest capped at 70. */
export const ASSESSMENT_POLICY = Object.freeze({
  mode: 'testCycle',
  passingScore: 70,
  review: { required: false },
  corrections: { requiredForRetest: true },
  retest: { maxRecordedGrade: 70 },
});

let cachedBank = null;
const bankFamilies = () => {
  if (!cachedBank) {
    // Each place is a pair of parallel families, form A and form B.
    const regular = REGULAR_FAMILIES.map((make) => make());
    const honors = HONORS_FAMILIES.map((make) => make());
    cachedBank = { regular, honors };
  }
  return cachedBank;
};

export const buildBank = () => {
  const { regular, honors } = bankFamilies();
  const documents = [...regular.flat(), ...honors.flat()];
  if (new Set(documents.map((document) => document.id)).size !== documents.length) throw new Error('Two families share an id.');
  [regular, honors].forEach((list) => list.forEach((pair, index) => pair.forEach((document) => {
    if (document.assessedConstruct !== BLUEPRINT_ORDER[index]) throw new Error(`${document.id} is not ${BLUEPRINT_ORDER[index]}.`);
  })));
  return {
    schemaVersion: 1,
    targetCollection: 'pathQuestionBank',
    courseId: 'algebra1',
    generatedBy: 'scripts/content/build-algebra1-dol5-test.mjs',
    documents,
  };
};

const blueprint = ({ honors }) => {
  const list = honors ? bankFamilies().honors : bankFamilies().regular;
  const prefix = honors ? 'a1h-dol5' : 'a1-dol5';
  return {
    blueprintId: honors ? 'algebra1-honors-dol5-test-v1' : 'algebra1-dol5-test-v1',
    version: 1,
    title: honors ? 'Algebra I Honors — DOL #5 Test' : 'Algebra I — DOL #5 Test',
    courseId: 'algebra1',
    // As on STAAR Algebra I: a graphing calculator for every question.
    calculatorMode: 'graphing',
    targets: list.map(([document, parallel], index) => ({
      targetId: `${prefix}-q${String(index + 1).padStart(2, '0')}`,
      label: document.label.replace(/ \(form A\)$/, ''),
      alignmentKey: `texas:${document.assessedConstruct}`,
      dok: document.dok,
      difficultyBand: document.difficultyBand,
      representation: document.representation,
      questionCount: 1,
      weight: 1,
      anchor: ANCHOR_PLACES.includes(index + 1),
      familyIds: [document.id, parallel.id],
    })),
  };
};

/*
 * The one section an import must hold. It is optional practice at typing the
 * answer forms the Test uses, and nothing waits on it: the policy does not
 * require a review, so the student's card opens on the Test.
 */
const entrySection = ({ honors }) => ({
  id: honors ? 'dol5-honors-answer-entry' : 'dol5-answer-entry',
  role: 'warmup',
  title: 'Optional warm-up: entering answers',
  questions: [{
    questionId: honors ? 'dol5-honors-entry-q01' : 'dol5-entry-q01',
    standard: 'A.2A',
    studentActions: ['multipleResponses'],
    dok: 1,
    prompt: 'This is practice at typing the kinds of answers the DOL #5 Test uses. It is not graded and is not required. Type the set of whole numbers from 2 to 4, the point 3 units right of the origin and 5 units down, and the line with slope 2 and y-intercept −1.',
    responses: [
      { id: 'set', label: 'A set', answer: '{2, 3, 4}', type: 'set', toolProfile: 'set' },
      { id: 'point', label: 'An ordered pair', answer: '(3, -5)', inputProfile: 'orderedPair' },
      { id: 'line', label: 'An equation', answer: 'y = 2x - 1', inputProfile: 'equation', equivalence: 'polynomialRelation' },
    ],
    hints: ['A set goes inside braces with commas, a point inside parentheses as (x, y), and a line as y = mx + b.'],
    scaffold: {
      prompt: 'Let’s back up. A point 3 units right of the origin has which x-coordinate?',
      options: ['−3', 'positive 3'],
      correct: 'positive 3',
    },
    solutionReview: {
      headline: '{2, 3, 4}; (3, −5); y = 2x − 1',
      reasoning: [
        'The whole numbers from 2 to 4 are 2, 3 and 4. A set lists them inside braces: {2, 3, 4}.',
        '3 units right is x = 3, and 5 units down is y = −5: (3, −5).',
        'Slope 2 and y-intercept −1 in y = mx + b: y = 2x − 1.',
      ],
      answerSummary: '{2, 3, 4}; (3, −5); y = 2x − 1',
      commonError: 'Leaving off the braces of a set or the parentheses of a point.',
    },
  }],
});

const INSTRUCTIONS = ({ honors }) => `District DOL #5${honors ? ', at Honors depth' : ''}. This is a secure test of 13 questions, one for each question on the DOL #5 blueprint. Every student gets their own version, and you may use the graphing calculator. There are no hints on the Test. If your released Test score is below 70, do your Corrections, then take the Retest. A Retest can raise your grade to at most 70 and never lowers it.`;

const TEACHER_NOTES = ({ honors }) => `District DOL #5 as a MathMaster Test Cycle${honors ? ', Honors' : ''}: the 13-question DOL #5 blueprint (A.2A, A.2C, A.2I ×2, A.3C ×2, A.5A ×2, A.5C ×2, A.3A, A.3F, A.3G), the same places as the DOL #5 Review. No review is required: the student's card opens on the Test. Test: 13 secure questions issued by the server, one per place, a separate version for each student, no hints, graphing calculator. Take-home: leave the Test day unset and the Test stays open; an absent student takes it later, as the original Test, with no cap. In class: set the Test day; Reopen it for an absent student (a make-up window, no cap). Corrections: generated for each student below 70 once you release the Test, on the parallel form of each question they missed, feedback, hints from the second miss and a worked solution; required before the Retest. Retest (make-up): about 70% the missed standards and 30% anchor skills; recorded grade = max(Test, min(Retest, 70)). The questions need the Cloud Functions deploy that ships functions/seeds/secureAssessments/algebra1_dol5_test.json; see README_DOL5_Test.md in this folder.`;

const buildAssignment = ({ honors }) => ({
  schemaVersion: 5,
  assignment: {
    title: honors ? 'Algebra I Honors — DOL #5 Test' : 'Algebra I — DOL #5 Test',
    courseId: 'algebra1',
    folder: 'Algebra I/DOL Tests',
    instructionalPurpose: 'assessment',
    gradingPurpose: 'test',
    instructions: INSTRUCTIONS({ honors }),
    teacherNotes: TEACHER_NOTES({ honors }),
  },
  variantPolicy: { mode: 'personalized' },
  assessmentPolicy: JSON.parse(JSON.stringify(ASSESSMENT_POLICY)),
  testBlueprint: blueprint({ honors }),
  sections: [entrySection({ honors })],
});

export const buildRegular = () => buildAssignment({ honors: false });
export const buildHonors = () => buildAssignment({ honors: true });

const text = (value) => `${JSON.stringify(value, null, 2)}\n`;
export const fileText = text;

export const OUTPUTS = () => [
  [REGULAR_FILE, text(buildRegular())],
  [HONORS_FILE, text(buildHonors())],
  [BANK_PATH, text(buildBank())],
];

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const [relative, content] of OUTPUTS()) {
    const file = path.join(ROOT, relative);
    if (check) {
      let current = null;
      try { current = readFileSync(file, 'utf8'); } catch { /* missing */ }
      if (current !== content) { stale += 1; console.error(`stale: ${relative}`); }
    } else {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, content);
      console.log(`wrote ${relative}`);
    }
  }
  if (stale) process.exit(1);
}
