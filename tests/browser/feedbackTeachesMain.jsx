// The classroom feedback ladder, mounted in the real QuestionEngine the way
// App.jsx mounts a student's question. Driven by tests/browser/feedbackTeaches.mjs.
//
//   ?role=practice|dol      the activity policy
//   ?q=multi|family|system  the fixture
//   ?q=mistake              multi with a common error: Spot the mistake (WE-F)
//   ?support=translate      give the student Read aloud + Translate (Spanish)
//   ?support=translatereadout  the same, and the graph read-out (AX03)
//   ?support=read           give the student Read aloud only (a plan's text-to-speech)
//   ?q=plain                an item with no step written for it (HELP-19)
//   ?support=inclusion      an inclusion student, with Read aloud (the "Let's back up" step)
//   ?q=matrices             the real ACT-style matrices item of Algebra II M1 T2 L3
//                           (tests/browser/readAloudTranslate.mjs)
//   ?q=dolgraph             the real District DOL #1 graph-analysis item (q_section-4_4_1),
//                           a graph and its composed steps (readAloudTranslate.mjs: the
//                           graph is read without positions while it can be answered)
//   ?q=dolgraph7            q_section-4_4_4: seven steps, only the one on screen is read
//   ?q=table                the real fillable table of Algebra I M2 T2 L2 (l2-cw-9):
//                           its given cells are read, a cell to fill in is "blank"
//   ?q=planes               the real three-planes Systems Workspace item 3x3-d1-cw-1:
//                           no family reads it, so its "Let's back up" step is
//                           built from the tool's structure (readAloudTranslate.mjs)
//   ?q=dolgraphes           q_section-4_4_1 with an authored Spanish prompt, as a
//   ?q=planeses             teacher writes one (translations.es), and 3x3-d1-cw-1
//                           the same way: with ?support=translate Read aloud reads
//                           in Spanish, a figure in its own Spanish words or in
//                           English with a sentence saying so (AX05)
//   ?q=workspacees          the legacy graph workspace (plot two points of
//                           y = 2x + 1) with an authored Spanish prompt: the
//                           student's own points are read in Spanish (AX05, slice 2)
//   ?q=ltw|dml|sequence     the real DOL #3 review's tools that draw their own
//                           tables (dol3-review-q03, q11, q13), and the Linear
//   ?q=lmrtable             Multiple Representations board's given table (lmr-pr-1):
//                           Read aloud reads each table as drawn (AX10)
//   ?q=regression           a Regression Calculator item that lists its source data;
//                           its table and the board's process-mode choosers are read
//                           as drawn (AX10, slice 2)
//   ?q=lmrtablees           lmr-pr-1 with an authored Spanish prompt: process mode's
//                           row chooser and the table to extend are read in Spanish
//                           (AX05, slice 2)
//   ?q=inequalityes         Algebra I M3 T2 L4 CW 9 (graph y > x + 3, built by the
//                           student) with an authored Spanish prompt: the Systems
//                           Workspace's own sentences are read in Spanish (AX05, slice 3)
//   ?q=numberlinees         the pick-a-point number line and the interval number
//   ?q=intervales           line, each with an authored Spanish prompt: their
//                           names are Spanish, marked lang="es", and the English
//                           buttons inside them stay English (AX05, slice 4)
//   ?q=explog               an Exponential ↔ Log Bridge item (2^(2x − 1) = 16) the
//                           dataAndModels family claims: its hints, its worked
//                           sibling and its "Let's back up" step (CI02, A1-69)
//   ?section=<role>         the section's OWN role, as the assignment gives it
//                           (workedExampleContext): ?role=practice&section=dol is a
//                           DOL practised after its due date
//   ?newskill=1             this is the first Classwork question on a new skill
//                           (tests/browser/workedExamplePlayer.mjs)
//   ?card=<skill>[,<skill>] with ?section, the lesson declares a reference card on
//                           each skill (WE-H; tests/browser/referenceCards.mjs), with
//   ?cardsections=<a,b>     these `sections` (by role or id), or none: every
//                           Classwork and Practice section
//   ?run=<id>               a fresh draft namespace
//   ?secure=1               mount it the way a secure Test item is mounted:
//                           server-graded (RichQuestionRuntime), and still
//                           handed an onAskTeacher callback
//
// Graded submissions land on window.__mmGrades, "Ask my teacher" toggles on
// window.__mmHelp.
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MathfieldElement } from 'mathlive';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import { ASSIGNMENT_NAV_HEIGHT_VAR, stickyHeightRef } from '../../src/platform/layout/stickyHeightRef.js';
import { emptyQuestionRecord, recordQuestionAttempt } from '../../src/attemptPolicy.js';
import { getEffectiveActivityPolicy } from '../../src/platform/policies/activityPolicies.js';
import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';
import { familyFor } from '../../src/platform/supports/families/index.js';
import day2Transformations from '../../teacher-import-jsons/algebra2-honors-module1/L2_Day2_Transformations.json';
import matricesLesson from '../../teacher-import-jsons/algebra2-honors-module1/T2_L3_Solving_Systems_with_Matrices.json';
import dolGraphLesson from '../../teacher-import-jsons/algebra1-dol1/District_DOL1_Technology_Graph_Analysis_Review.json';
import transformationsLesson from '../../teacher-import-jsons/algebra1-module2-topic2/L2_Vertical_and_Horizontal_Transformations_of_Linear_Functions.json';
import threeByThreeDay1 from '../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json';
import dol3Review from '../../teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review.json';
import linearRepresentationsLesson from '../../docs/assignments/Algebra1_Linear_Multiple_Representations_V5_FAMILY_UPDATED.json';
import inequalitiesLesson from '../../teacher-import-jsons/algebra1-module3/T2_L4_Graphing_Inequalities_in_Two_Variables.json';
import learningSupportsLesson from '../platform/fixtures/learningSupportsLessonFragment.json';
import radicalEquationsLesson from '../../teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json';
import graphingInequalitiesLesson from '../../teacher-import-jsons/algebra1-module3/T2_L4_Graphing_Inequalities_in_Two_Variables.json';
import graphingSystemsLesson from '../../teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json';
import dividingPolynomialsLesson from '../../tests/fixtures/lessons/Polynomial_Division.json';
import remainderTheoremsLesson from '../../teacher-import-jsons/algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json';
import rationalExponentsLesson from '../../teacher-import-jsons/algebra2-polynomials-radicals/4_Rational_Exponents.json';
import inequalitySystemsLesson from '../../teacher-import-jsons/algebra1-module3/T2_L5_Systems_of_Linear_Inequalities.json';
import perpendicularLinesLesson from '../../teacher-import-jsons/algebra1-module2-topic2/L3_Slopes_of_Perpendicular_Lines_and_Horizontal_Vertical_Lines.json';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { canonicalV5PersistencePatch, getStoredAssignmentQuestions } from '../../src/platform/contract/storedAssignmentV5.js';
import '../../src/index.css';
import '../../src/App.css';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

const params = new URLSearchParams(window.location.search);
const role = params.get('role') || 'practice';
const which = params.get('q') || 'multi';
const run = params.get('run') || 'manual';
const policy = getEffectiveActivityPolicy(role);
const maximumAttempts = policy.attempts;
const assignmentId = `feedback-teaches-${which}`;
const lessonItem = (lesson, questionId) => compileAuthoringIntentV5(lesson).package.sections
  .flatMap((section) => section.questions)
  .find((entry) => entry.questionId === questionId);
// An authored Spanish prompt, the way a teacher writes one with the item: the
// screen shows it, and Read aloud reads the question in Spanish (AX05).
const withSpanishPrompt = (question, prompt) => ({ ...question, translations: { es: { prompt } } });

const QUESTIONS = {
  // A task whose last line is a fraction (tests/browser/readAloudTranslate.mjs):
  // the Language tools under it keep clear of the denominator on a phone.
  //   ?q=fractionTask
  fractionTask: {
    questionId: 'fraction-task',
    type: 'multiAnswer',
    prompt: 'Write 6/8 in lowest terms.',
    answerFields: [{ id: 'f', label: 'Fraction', answer: '3/4' }],
  },
  // SHOW THE STEP (SP-4, tests/browser/showTheStep.mjs): a part whose
  // checkpoint asks for one step in a tool before its answer box opens.
  //   ?q=stepPoints|stepMoves|stepPair|stepRows   &parts=1 opens one part at a time
  stepPoints: {
    questionId: 'step-points',
    type: 'multiAnswer',
    prompt: 'A line passes through (0, -2) and (2, 4).',
    answerFields: [
      { id: 'slope', label: 'Slope of the line', answer: '3', inputProfile: 'number', checkpoint: { kind: 'pickPoints', count: 2, of: '(0, -2) and (2, 4)' } },
      { id: 'intercept', label: 'The y-intercept', answer: '-2', inputProfile: 'number' },
    ],
  },
  stepMoves: {
    questionId: 'step-moves',
    type: 'multiAnswer',
    prompt: 'Solve 2x + 3 = 11, then check your solution.',
    answerFields: [
      { id: 'x', label: 'The solution, x', answer: '4', inputProfile: 'number', checkpoint: { kind: 'stepMoves', of: '2x + 3 = 11' } },
      { id: 'check', label: 'The value of 2x + 3 at your solution', answer: '11', inputProfile: 'number' },
    ],
  },
  stepPair: {
    questionId: 'step-pair',
    type: 'multiAnswer',
    prompt: 'Factor x^2 + 5x + 6.',
    answerFields: [
      { id: 'factored', label: 'The factored form', answer: '(x + 2)(x + 3)', checkpoint: { kind: 'factorPair', of: 'x^2 + 5x + 6' } },
      { id: 'zero', label: 'The smaller zero', answer: '-3', inputProfile: 'number' },
    ],
  },
  stepRows: {
    questionId: 'step-rows',
    type: 'multiAnswer',
    prompt: 'A rule is y = 2x + 1.',
    answerFields: [
      { id: 'rate', label: 'The rate of change', answer: '2', inputProfile: 'number', checkpoint: { kind: 'tableRow', count: 2, of: 'y = 2x + 1' } },
      { id: 'start', label: 'The value of y when x is 0', answer: '1', inputProfile: 'number' },
    ],
  },
  multi: {
    questionId: 'feedback-multi',
    type: 'multiAnswer',
    prompt: 'A line passes through (1, 2) and (5, 5). Find its slope.',
    answerFields: [{ id: 'slope', label: 'Slope', answer: '3/4', inputProfile: 'text' }],
    supportHints: ['Slope is the change in y divided by the change in x between the two points.', 'Subtract the coordinates in the same order: second point minus first point, on the top and on the bottom.'],
    solutionReview: {
      headline: 'Slope compares the change in y with the change in x.',
      reasoning: ['Change in y: 5 − 2 = 3.', 'Change in x: 5 − 1 = 4.', 'Slope = 3/4.'],
      answerSummary: 'The slope is 3/4.',
    },
  },
  // `multi` with a common error, for Spot the mistake (WE-F;
  // tests/browser/workedExamplePlayer.mjs).
  mistake: {
    questionId: 'feedback-mistake',
    type: 'multiAnswer',
    prompt: 'A line passes through (1, 2) and (5, 5). Find its slope.',
    answerFields: [{ id: 'slope', label: 'Slope', answer: '3/4', inputProfile: 'text' }],
    solutionReview: {
      headline: 'Slope compares the change in y with the change in x.',
      reasoning: ['Change in y: 5 − 2 = 3.', 'Change in x: 5 − 1 = 4.', 'Slope = 3/4.'],
      answerSummary: 'The slope is 3/4.',
      commonError: 'Dividing the change in x by the change in y: slope is the change in y over the change in x.',
    },
  },
  family: {
    questionId: 'feedback-family',
    type: 'multiAnswer',
    activityRole: 'classwork',
    questionFamily: { id: 'linear.twoStepEquation', version: 1, tool: 'multiAnswer' },
  },
  // Student push J: the families job A left as stubs.
  vertex: {
    questionId: 'feedback-vertex',
    type: 'multiAnswer',
    activityRole: 'classwork',
    questionFamily: { id: 'quadratics.identifyVertex', version: 1, tool: 'multiAnswer' },
  },
  absval: {
    questionId: 'feedback-absval',
    type: 'multiAnswer',
    activityRole: 'classwork',
    questionFamily: { id: 'absoluteValue.solveEquation', version: 1, tool: 'multiAnswer' },
  },
  // The first transformation description the transformations family claims
  // in the Algebra II Day 2 lesson, compiled as a classroom receives it.
  transform: compileAuthoringIntentV5(day2Transformations).package.sections
    .flatMap((section) => section.questions)
    .find((entry) => entry.type === 'multiAnswer' && familyFor(entry)?.family === 'transformations'),
  matrices: compileAuthoringIntentV5(matricesLesson).package.sections
    .flatMap((section) => section.questions)
    .find((entry) => entry.questionId === 'l3m-pr-12-ccmr'),
  dolgraph: compileAuthoringIntentV5(dolGraphLesson).package.sections
    .flatMap((section) => section.questions)
    .find((entry) => entry.questionId === 'q_section-4_4_1'),
  // Seven steps, a later one marking the graph (review B1: a hidden step's
  // figure must not be read).
  dolgraph7: compileAuthoringIntentV5(dolGraphLesson).package.sections
    .flatMap((section) => section.questions)
    .find((entry) => entry.questionId === 'q_section-4_4_4'),
  table: compileAuthoringIntentV5(transformationsLesson).package.sections
    .flatMap((section) => section.questions)
    .find((entry) => entry.questionId === 'l2-cw-9'),
  planes: compileAuthoringIntentV5(threeByThreeDay1).package.sections
    .flatMap((section) => section.questions)
    .find((entry) => entry.questionId === '3x3-d1-cw-1'),
  dolgraphes: withSpanishPrompt(lessonItem(dolGraphLesson, 'q_section-4_4_1'), 'La gráfica muestra una función con un conjunto restringido de entradas. Determina su dominio y su rango con desigualdades.'),
  planeses: withSpanishPrompt(lessonItem(threeByThreeDay1, '3x3-d1-cw-1'), 'Con tu maestro, gira el modelo 3D y muestra u oculta los tres planos. Antes de que se revelen las coordenadas, decide qué debe representar una solución de las tres ecuaciones.'),
  workspacees: withSpanishPrompt({
    questionId: 'feedback-workspace',
    type: 'functionGraph',
    prompt: 'Graph y = 2x + 1.',
    functionSpec: { type: 'linear', m: 2, b: 1 },
    graph: { xMin: -4, xMax: 4, yMin: -6, yMax: 8 },
    pointTasks: [
      { id: 'p1', label: 'Plot the point where x = 0', x: 0, expected: [0, 1] },
      { id: 'p2', label: 'Plot the point where x = 2', x: 2, expected: [2, 5] },
    ],
  }, 'Grafica y = 2x + 1.'),
  ltw: lessonItem(dol3Review, 'dol3-review-q03'),
  dml: lessonItem(dol3Review, 'dol3-review-q11'),
  sequence: lessonItem(dol3Review, 'dol3-review-q13'),
  lmrtable: lessonItem(linearRepresentationsLesson, 'lmr-pr-1'),
  lmrtablees: withSpanishPrompt(lessonItem(linearRepresentationsLesson, 'lmr-pr-1'), 'Tienes una tabla de valores de una relación lineal. Construye todas las demás representaciones de esta misma recta, en el orden que quieras.'),
  inequalityes: withSpanishPrompt(lessonItem(inequalitiesLesson, 'm3t2l4-cw-9'), 'Grafica $y > x + 3$.'),
  numberlinees: withSpanishPrompt({
    questionId: 'feedback-numberline', type: 'numberLine', prompt: 'Select 5 on the number line.', target: 5, choices: [-10, -5, 0, 5, 10],
  }, 'Selecciona el 5 en la recta numérica.'),
  intervales: withSpanishPrompt({
    questionId: 'feedback-interval', type: 'intervalNumberLine', toolId: 'intervalNumberLine',
    prompt: 'Graph x ≥ −3 and x < 5 together.', min: -8, max: 8, step: 1, variable: 'x', ask: ['graph'],
    intervals: [{ min: -3, max: 5, minClosed: true, maxClosed: false }],
  }, 'Grafica x ≥ −3 y x < 5 juntas.'),
  // The dataAndModels family's: 2^(2x − 1) = 16, so 2x − 1 = 4 and x = 5/2 (CI02).
  explog: {
    questionId: 'feedback-explog',
    type: 'exponentialLogBridge',
    mode: 'solveExponential',
    prompt: 'Solve 2^(2x − 1) = 16 for x.',
    equation: { base: 2, m: 2, c: -1, rhs: 16 },
  },
  regression: {
    questionId: 'feedback-regression',
    type: 'regressionCalculator',
    prompt: 'Enter the data, run linear regression, and say what the correlation means.',
    sourceData: [[1, 2], [2, 4], [3, 5], [4, 8]],
    sourceMode: 'data',
  },
  // No question family claims it and it has no authored scaffold: no step is
  // written for it (HELP-19, readAloudTranslate.mjs).
  plain: {
    questionId: 'feedback-plain',
    type: 'multiAnswer',
    prompt: 'Matrix A has 3 rows and 4 columns. How many entries does it have?',
    answerFields: [{ id: 'n', label: 'Entries', answer: '12', inputProfile: 'text' }],
  },
  system: {
    questionId: 'feedback-system',
    type: 'system',
    prompt: 'Solve the system: y = x + 1 and y = -x + 5.',
    equations: ['y = x + 1', 'y = -x + 5'],
    solution: [2, 3],
  },
};
// The guide's own lesson (docs/assignments/AUTHORING_LEARNING_SUPPORTS.md), stored
// the way a published assignment is: its questions carry their section's role,
// and its Step Algebra replay is in lessonSupports (WE-C).
//   ?q=replay     CW 2, which names the replay           (ls-cw-2)
//   ?q=replay2    CW 3, the next question on the skill   (ls-cw-3)
//   ?q=replaypr   Practice 1                             (ls-pr-1)
//   ?q=replaydol  the DOL                                (ls-dol-1)
// A published radical equations lesson, for the radical replay (WE-D): its
// items are solved on the relation workspace and have no example of their own.
//   ?q=radical     Classwork 1 (√(x + 4) + 2 = x)           (srh-cw-1)
//   ?q=radical2    Classwork 2, the next on the skill, a·c   (srh-cw-2)
//   ?q=radicalpr   Practice 1                                (srh-p-1)
//   ?q=radicalac   Practice 4, a leading coefficient of 3    (srh-p-4)
//   ?q=radicaldol  the DOL                                   (srh-dol-1)
const RADICAL_QUESTIONS = { radical: 'srh-cw-1', radical2: 'srh-cw-2', radicalpr: 'srh-p-1', radicalac: 'srh-p-4', radicaldol: 'srh-dol-1' };
// Two published Algebra I lessons answered on the plane, for the plane and
// inequality replay (WE-E).
//   ?q=plane      Classwork, graph y > 4x − 6 and test a point   (m3t2l4-cw-6)
//   ?q=plane2     Classwork, the next inequality on the skill    (m3t2l4-cw-8)
//   ?q=planerw    Practice, an inequality in standard form       (m3t2l4-p-3)
//   ?q=planepr    Practice 1                                     (m3t2l4-p-1)
//   ?q=planedol   the DOL                                        (m3t2l4-dol-1)
//   ?q=planesys   Classwork, graph a system of two lines         (m3t2l1-cw-7)
//   ?q=planeline  the warm-up, graph a line                      (m3t2l1-wu-2)
const INEQUALITY_QUESTIONS = { plane: 'm3t2l4-cw-6', plane2: 'm3t2l4-cw-8', planerw: 'm3t2l4-p-3', planepr: 'm3t2l4-p-1', planedol: 'm3t2l4-dol-1' };
const SYSTEM_QUESTIONS = { planesys: 'm3t2l1-cw-7', planeline: 'm3t2l1-wu-2', planestd: 'm3t2l1-cw-3' };
// The forms WE-E left out (WE-E2):
//   ?q=planestd    Classwork, a line in standard form            (m3t2l1-cw-3)
//   ?q=planehz     Classwork, a horizontal line y = −2           (l3-cw-8)
//   ?q=planeps     Practice, a line in point-slope form          (l3-pr-6)
//   ?q=planeaxis   Classwork, x ≥ −5 and x ≥ 1                   (m3t2l5-cw-8)
//   ?q=planethree  Practice, three inequalities                  (m3t2l5-p-6)
const LINE_FORM_QUESTIONS = { planehz: 'l3-cw-8', planeps: 'l3-pr-6' };
const INEQUALITY_SYSTEM_QUESTIONS = { planeaxis: 'm3t2l5-cw-8', planethree: 'm3t2l5-p-6' };
// Our own Polynomial Division test lesson and one published Algebra II lesson,
// answered in the Polynomial Workshop's division views, for the division replay (WE-I):
//   ?q=division      Classwork, synthetic division by y + 3     (polydiv-cw-8)
//   ?q=division2     Classwork, the next on the skill (faded)   (polydiv-cw-9)
//   ?q=divisionscale Classwork, a divisor 2k − 1: divide by 2   (polydiv-cw-10)
//   ?q=divisionlong  Classwork, long division                   (polydiv-cw-3)
//   ?q=divisionpr    Practice, synthetic division               (polydiv-pr-6)
//   ?q=divisiondol   the DOL                                    (polydiv-dol-3)
//   ?q=divisionthm   Classwork, the Remainder Theorem table     (rf-cw-1)
// and one answer-box lesson for the built-in Algebra II generators:
//   ?q=a2box         Classwork, the properties of exponents     (re-cw-1)
const DIVISION_QUESTIONS = { division: 'polydiv-cw-8', division2: 'polydiv-cw-9', divisionscale: 'polydiv-cw-10', divisionlong: 'polydiv-cw-3', divisionpr: 'polydiv-pr-6', divisiondol: 'polydiv-dol-3' };
const THEOREM_QUESTIONS = { divisionthm: 'rf-cw-1' };
const ANSWER_BOX_QUESTIONS = { a2box: 're-cw-1' };
const REPLAY_QUESTIONS = { replay: 'ls-cw-2', replay2: 'ls-cw-3', replaypr: 'ls-pr-1', replaydol: 'ls-dol-1', ...RADICAL_QUESTIONS, ...INEQUALITY_QUESTIONS, ...SYSTEM_QUESTIONS, ...DIVISION_QUESTIONS, ...THEOREM_QUESTIONS, ...ANSWER_BOX_QUESTIONS, ...LINE_FORM_QUESTIONS, ...INEQUALITY_SYSTEM_QUESTIONS };
const replayLessonSource = RADICAL_QUESTIONS[which] ? radicalEquationsLesson
  : INEQUALITY_QUESTIONS[which] ? graphingInequalitiesLesson
    : SYSTEM_QUESTIONS[which] ? graphingSystemsLesson
      : DIVISION_QUESTIONS[which] ? dividingPolynomialsLesson
        : THEOREM_QUESTIONS[which] ? remainderTheoremsLesson
          : ANSWER_BOX_QUESTIONS[which] ? rationalExponentsLesson
            : LINE_FORM_QUESTIONS[which] ? perpendicularLinesLesson
              : INEQUALITY_SYSTEM_QUESTIONS[which] ? inequalitySystemsLesson
                : learningSupportsLesson;
const replayLesson = REPLAY_QUESTIONS[which]
  ? { id: 'replay-lesson', ...canonicalV5PersistencePatch(parseAssignmentBlueprintText(JSON.stringify(replayLessonSource)).assignmentV5) }
  : null;
const replayQuestions = replayLesson ? getStoredAssignmentQuestions(replayLesson) : null;
const question = replayQuestions
  ? replayQuestions.find((entry) => entry.questionId === REPLAY_QUESTIONS[which])
  : QUESTIONS[which];
const FAMILY_INSTANCES = new Set(['family', 'vertex', 'absval']);
// The question's own answers, for the driver's leak check (never rendered).
window.__mmAnswers = which === 'transform' ? (question?.answerFields || []).map((field) => String(field.answer ?? ''))
  : which === 'table' ? Object.values(question?.table?.answers || {}).map(String)
    : which === 'explog' ? ['5/2', '2.5', '4'] : [];
const SUPPORT_PROFILES = {
  translate: { accommodations: ['text-to-speech', 'translation'], translationLanguage: 'es' },
  // The same, with the graph read-out (AX03): a graph is read in full while it can be answered.
  translatereadout: { accommodations: ['text-to-speech', 'translation', 'graph-read-out'], translationLanguage: 'es' },
  read: { accommodations: ['text-to-speech'] },
  // See every part at once (SHOW THE STEP, SP-4: a part's step never holds its box shut).
  everypart: { accommodations: ['every-part-at-once'] },
  // An inclusion student with a plan's Read aloud: the "Let's back up" step (HELP-19).
  inclusion: { inclusionStatus: true, accommodations: ['text-to-speech'] },
};
const studentProfile = SUPPORT_PROFILES[params.get('support')] || {};
// The lesson around the question, as the assignment hands it over (WE-A):
// alone it is the first question on its skill; without ?newskill=1 an earlier
// question on the same skill stands before it, so its example was shown there.
// A stored question carries its section's role, and its skill is its student
// action with its standard (exampleSkill.js).
const onTheSkill = (entry) => ({ studentActions: ['multipleResponses'], standard: 'A.3A', ...entry, activityRole: params.get('section') });
const lessonQuestions = replayQuestions || (params.get('section')
  ? (params.get('newskill') === '1'
    ? [question]
    : [onTheSkill({ ...question, questionId: 'earlier-on-the-skill' }), question])
  : null);
if (lessonQuestions && !replayQuestions) Object.assign(question, onTheSkill(question));

// The lesson's reference cards (WE-H), as the assignment stores them.
const cardSkills = (params.get('card') || '').split(',').map((skill) => skill.trim()).filter(Boolean);
const cardSections = params.get('cardsections') ? params.get('cardsections').split(',') : null;
const lessonSupports = cardSkills.length
  ? { ...(replayLesson?.lessonSupports || {}), referenceCards: cardSkills.map((skill, index) => ({ id: `card-${index + 1}`, skill, ...(cardSections ? { sections: cardSections } : {}) })) }
  : replayLesson?.lessonSupports || null;

window.__mmGrades = [];
window.__mmHelp = [];

const serverGrading = params.get('secure') === '1' ? {
  pathToolId: null,
  submit: async () => {
    window.__mmGrades.push({ server: true });
    return { isCorrect: false, status: 'attempted', attemptCount: 1, remainingAttempts: 0, message: 'Your answer is recorded.' };
  },
} : null;

function Harness() {
  const [record, setRecord] = useState(emptyQuestionRecord());
  const [help, setHelp] = useState(false);
  const onGrade = async (isCorrect, details, parts, supportUsage, responseKey, meta) => {
    window.__mmGrades.push({ isCorrect, parts, supportUsage, responseKey });
    const outcome = recordQuestionAttempt({ record, isCorrect, questionDetails: details, parts, supportUsage, responseKey, partialCreditPercent: meta?.partialCreditPercent, maximumAttempts });
    setRecord(outcome.record);
    return outcome.result;
  };
  return (
    <div className="mathmaster-assignment-screen" data-feedback-fixture={which} data-feedback-role={role} style={{ fontFamily: '"Segoe UI", sans-serif', minHeight: '100vh', padding: 12 }}>
      {/* The shell App.jsx renders around a question. On a phone it is a
          two-row grid, the navigator and then the question filling the rest of
          the screen, and the work area scrolls inside that. Without it the
          stage took its content's height, the phone work area collapsed to a
          strip, and what a submit puts inside it (RUN-1) could not be reached. */}
      <div className="mathmaster-assignment-shell" style={{ maxWidth: 1120, margin: '0 auto' }}>
        <nav ref={stickyHeightRef(ASSIGNMENT_NAV_HEIGHT_VAR)} className="mathmaster-assignment-unified-nav" aria-label="Assignment questions" style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '4px 0' }}>
          <span style={{ padding: '6px 10px', borderRadius: 999, background: '#174ea6', color: '#fff', fontWeight: 800, fontSize: 12 }}>Q1</span>
        </nav>
      <main className="mathmaster-question-stage" style={{ background: 'var(--mm-surface)', borderRadius: 12, padding: 10 }}>
        <QuestionEngine
          question={question}
          questionRecord={record}
          maximumAttempts={maximumAttempts}
          activityRole={role}
          dolMode={role === 'dol'}
          generationKey={`${assignmentId}|student-a|0|variant:0`}
          familyContext={FAMILY_INSTANCES.has(which) ? { assignmentId, storageIndex: 0, variant: 0, allocation: { seat: 3, variant: 0, stride: 40, index: 3, basis: 'seated' } } : null}
          draftKey={`feedback-teaches-${role}-${which}-${run}`}
          assignmentId={assignmentId}
          executionScope="student"
          studentProfile={studentProfile}
          lessonQuestions={lessonQuestions}
          lessonGiven={lessonQuestions ? lessonQuestions.map((_, index) => index).join() : null}
          lessonSupports={lessonSupports}
          partByPart={params.get('parts') === '1'}
          // ?guided=1: Guided Notes on, as the assignment turns them on for Classwork and Practice.
          guidedMode={params.get('guided') === '1'}
          onGrade={onGrade}
          serverGrading={serverGrading}
          // The delivered family instance's own prompt, as plain text: the page
          // text also carries each formula's spoken form.
          onFamilyDelivery={(delivery, delivered) => {
            window.__mmFamilyPrompt = String(delivered?.prompt || '');
            window.__mmAnswers = (delivered?.answerFields || []).map((field) => String(field.answer ?? ''));
          }}
          onAskTeacher={(requested) => { window.__mmHelp.push(requested); setHelp(requested); }}
          // ?next=1: a way on, as App.jsx gives a question with one after it
          // (tests/browser/closedQuestionEnter.mjs counts the presses).
          onNextQuestion={params.get('next') === '1' ? () => { window.__mmAdvanced = (window.__mmAdvanced || 0) + 1; } : null}
          helpRequested={help}
        />
      </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Harness />);
