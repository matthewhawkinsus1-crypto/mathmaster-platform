import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import {
  defaultCourseProfiles,
  deriveDomainReadiness,
  inspectHonorsRigor,
  normalizeCourseProfiles,
  resolveAdaptiveRigor,
  summarizeRigorSequence,
  splitClassPeriodsByRigor,
} from '../../src/platform/rigor/courseRigor.js';
import { buildDeterministicHonorsExtension } from '../../src/platform/rigor/honorsExtensionRecipes.js';
import { createDemoSeed, DEMO_STORAGE_KEY } from '../../src/demo/demoExperienceData.js';
import { repointLabs } from '../../src/platform/labs/privateLabDefinitions.js';
import { assignmentLibrarySource } from './helpers/splitComponentSource.mjs';
import { appAndTeacherWorkspaceSource, teacherWorkspaceSource as readTeacherWorkspaceSource } from './helpers/appScreens.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const serverRigor = require('../../functions/lib/rigorPolicy.js');
const appSource = appAndTeacherWorkspaceSource();
// The teacher's screen (Administration, the sidebar tabs) is its own module since G2.
const teacherWorkspaceSource = readTeacherWorkspaceSource();
const sidebarSource = readFileSync(new URL('../../src/TeacherSidebar.jsx', import.meta.url), 'utf8');
const adminUiSource = readFileSync(new URL('../../src/SignInAccess.jsx', import.meta.url), 'utf8');
const librarySource = assignmentLibrarySource();
const functionsSource = functionsBackendSource();
const firestoreRules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');

test('course rigor is class-level and defaults safely to Standard', () => {
  const periods = ['Period 1', 'Period 2', 'Period 3'];
  const defaults = defaultCourseProfiles(periods);
  assert.equal(defaults['Period 1'].courseLevel, 'standard');
  const profiles = normalizeCourseProfiles({
    'Period 2': { course: 'algebra1', courseLevel: 'honors' },
    'Period 3': { course: 'algebra2', courseLevel: 'standard' },
  }, periods);
  assert.deepEqual(splitClassPeriodsByRigor(periods, profiles), {
    standard: ['Period 1', 'Period 3'],
    honors: ['Period 2'],
  });
  assert.equal(profiles['Period 3'].courseLabel, 'Algebra II');
});

test('Honors contract requires authentic exam-style Practice and keeps depth enrichment separate', () => {
  const equationLesson = [{ type: 'algebra', teks: ['A.5A'], dok: 1, activityRole: 'practice', prompt: 'Solve 3x + 4 = 40.', generator: { kind: 'linear' } }];
  const before = inspectHonorsRigor(equationLesson);
  assert.equal(before.isHonorsReady, false);
  assert.equal(before.checks.ccmrEnrichment, false);
  // No vetted no-AI recipe covers this concept, so the built-in extension
  // declines instead of inventing a free-response question.
  const declined = buildDeterministicHonorsExtension({ questions: equationLesson, assignmentCourseId: 'algebra1' });
  assert.equal(declined.status, 'unavailable');
  assert.equal(declined.question, null);

  // A lesson whose concept has a vetted recipe: a MathMaster-generated depth
  // extension can strengthen Honors rigor, but it must not masquerade as
  // direct SAT/ACT/TSIA2/ASVAB practice.
  const source = [{
    questionId: 'lmr-1', type: 'representationBridge', mode: 'linearMultipleRepresentations', activityRole: 'practice', dok: 1,
    standard: 'A.3C', alignments: [{ framework: 'teks', code: 'A.3C', role: 'primary' }],
    prompt: 'You are given {{given}}. Build every other representation of this same line.',
    questionFamily: { id: 'linear.multipleRepresentations', version: 1, constraints: { given: 'slopeIntercept' } },
  }];
  const enrichment = buildDeterministicHonorsExtension({ questions: source, assignmentCourseId: 'algebra1' }).question;
  assert.equal(enrichment.type, 'representationBridge', 'a self-graded rich tool, not a free response');
  assert.equal(enrichment.ccmr, undefined);
  assert.equal(enrichment.activityRole, 'classwork');
  assert.equal(enrichment.questionFamily.id, 'linear.multipleRepresentations', 'a fresh version for each student');
  const depthOnly = inspectHonorsRigor([...source, enrichment]);
  assert.equal(depthOnly.checks.ccmrEnrichment, false);
  assert.equal(depthOnly.isHonorsReady, false);

  // A keyword or legacy flag is not authentic exam-style practice.
  const fakeSat = {
    type: 'response', activityRole: 'practice', teks: ['A.3C'], dok: 2,
    ccmr: true, prompt: 'SAT-style: solve the equation.',
  };
  assert.equal(inspectHonorsRigor([...source, enrichment, fakeSat]).checks.ccmrEnrichment, false);

  const directSat = {
    type: 'response', activityRole: 'practice', dok: 2,
    prompt: 'If $f(x)=3x+4$, what is $f(12)$?',
    alignments: [
      { framework: 'teks', code: 'A.3C', role: 'primary' },
      { framework: 'digitalSAT', domainId: 'algebra', role: 'secondary', evidenceMode: 'direct' },
    ],
    assessmentContext: { framework: 'digitalSAT', examStyle: true },
    ccmrSource: {
      source: 'auditedBank',
      releaseTarget: 'ccmr-fidelity-v2.1-authentic-language',
    },
  };
  const after = inspectHonorsRigor([...source, enrichment, directSat]);
  assert.equal(after.checks.ccmrEnrichment, true);
  assert.equal(after.isHonorsReady, true);
  assert.equal(after.checks.coreTeks, true, 'canonical alignments count as TEKS evidence');

  const wrongDomain = {
    ...directSat,
    alignments: [
      { framework: 'teks', code: 'A.3C', role: 'primary' },
      { framework: 'digitalSAT', domainId: 'advancedMath', role: 'secondary', evidenceMode: 'direct' },
    ],
  };
  assert.equal(inspectHonorsRigor([...source, enrichment, wrongDomain]).checks.ccmrEnrichment, false, 'valid domain ids still must match the TEKS crosswalk');

  // A.5A is not taught by this lesson or its extension.
  const unrelatedLessonTeks = {
    ...directSat,
    alignments: [
      { framework: 'teks', code: 'A.5A', role: 'primary' },
      { framework: 'digitalSAT', domainId: 'algebra', role: 'secondary', evidenceMode: 'direct' },
    ],
  };
  assert.equal(inspectHonorsRigor([...source, enrichment, unrelatedLessonTeks]).checks.ccmrEnrichment, false, 'exam item must transfer a TEKS taught in the assignment');

  const narrowDol = inspectHonorsRigor([
    { type: 'algebra', activityRole: 'dol', teks: ['A.5A'], dok: 1, prompt: 'Solve 3x + 4 = 40.' },
    { type: 'algebra', activityRole: 'dol', teks: ['A.5A'], dok: 2, prompt: 'Check your solution.' },
  ], { allowNarrowCheckpoint: true });
  assert.equal(narrowDol.isHonorsReady, true);
  assert.equal(narrowDol.scope, 'narrowCheckpoint');

  const mix = summarizeRigorSequence([{ assignedClassPeriods: ['Period 2'], dueDate: '2026-08-08', questions: [
    { teks: ['A.5A'], prompt: 'Core' },
    { teks: ['A.5A'], prerequisite: true, prompt: 'Foundation' },
    fakeSat,
    directSat,
  ] }], 'Period 2');
  assert.deepEqual(mix.counts, { core: 2, prerequisite: 1, ccmr: 1 });
  assert.deepEqual(mix.target, { core: 75, prerequisite: 10, ccmr: 15 });
});

test('advanced readiness is evidence-driven and remains distinct from Honors placement', () => {
  const mastery = {
    teks: {
      'A.3B': { score: 94, confidence: 'High', itemCount: 8, performance: { key: 'masters' }, courseId: 'algebra1' },
      'A.4A': { score: 91, confidence: 'High', itemCount: 6, performance: { key: 'masters' }, courseId: 'algebra1' },
    },
  };
  const domains = deriveDomainReadiness(mastery);
  assert.equal(domains.some((domain) => domain.readiness === 'advanced'), true);
  assert.equal(resolveAdaptiveRigor({ courseLevel: 'standard', readiness: 'advanced' }).mode, 'individualEnrichment');
  assert.equal(resolveAdaptiveRigor({ courseLevel: 'honors', readiness: 'developing' }).mode, 'honorsRepair');
});

test('secure My Math Path applies class rigor separately from target-TEKS evidence', () => {
  const advancedEvidence = { mastery: { estimate: 93, status: 'Mastered', confidence: 'High' }, dimensions: { eligibleGradeLevelEvents: 8 } };
  const developingEvidence = { mastery: { estimate: 58, status: 'Developing', confidence: 'Medium' }, dimensions: { eligibleGradeLevelEvents: 6 } };
  assert.equal(serverRigor.resolveAdaptiveRigor({ courseLevel: 'standard', profile: advancedEvidence }).preferredDifficultyBand, 4);
  const honorsRepair = serverRigor.resolveAdaptiveRigor({ courseLevel: 'honors', profile: developingEvidence });
  assert.equal(honorsRepair.mode, 'honorsRepair');
  assert.equal(honorsRepair.returnTargetBand, 4);
  const selected = serverRigor.nearestDifficultyCandidates([{ difficultyBand: 2 }, { difficultyBand: 4 }, { difficultyBand: 5 }], 4);
  assert.equal(selected.length, 1);
  assert.equal(selected[0].difficultyBand, 4);
  assert.match(functionsSource, /studentMasteryProfiles/);
  // Each period's course, read through the shared settings accessor (settings design, step 1).
  assert.match(functionsSource, /getSharedSetting\(db, "courseProfiles"\)/);
});

test('demo seed is populated, imperfect, resettable by design, and isolated from production collection names', () => {
  const seed = createDemoSeed();
  assert.equal(seed.classes.length, 4);
  assert.equal(seed.students.length >= 6, true);
  assert.equal(seed.assignments.length >= 10, true);
  assert.equal(seed.students.some((student) => student.id === 'morgan' && student.classId.includes('standard') && Object.values(student.domainReadiness).includes('advanced')), true);
  assert.equal(seed.students.some((student) => student.id === 'riley' && student.classId.includes('honors') && Object.values(student.domainReadiness).includes('developing')), true);
  assert.equal(seed.students.every((student) => student.mathPath.current && Array.isArray(student.mathPath.questions) && student.mathPath.questions.length > 0), true);
  assert.equal(seed.students.filter((student) => !student.isFreshAccount).every((student) => student.mathPath.history.length > 0), true);
  assert.equal(seed.students.some((student) => student.isFreshAccount && student.mathPath.history.length === 0), true);
  assert.equal(seed.classes.every((demoClass) => seed.students.some((student) => student.classId === demoClass.id)), true);
  assert.match(DEMO_STORAGE_KEY, /demoData/);
  assert.doesNotMatch(DEMO_STORAGE_KEY, /grades|studentMasteryProfiles/);
});

test('root Administration is visible only from the root-aware app and permanent deletion stays callable-only', () => {
  assert.match(teacherWorkspaceSource, /user\.isRootAdmin/);
  assert.match(teacherWorkspaceSource, /MathMaster Administration/);
  assert.match(adminUiSource, /Permanently delete/);
  assert.match(adminUiSource, /teacherAdmin\.permanentlyDeleteStudent/);
  const gradesBlock = firestoreRules.match(/match \/grades\/\{studentId\}[\s\S]*?match \/scratchpads/);
  assert.ok(gradesBlock);
  assert.match(gradesBlock[0], /allow delete: if false/);
  assert.match(firestoreRules, /match \/adminAuditLog\/\{docId\} \{ allow read, write: if false; \}/);
});

test('mixed Standard/Honors publication creates destination variants and keeps private lab definitions assignment-scoped', () => {
  assert.match(appSource, /rigorVariantGroupId/);
  assert.match(appSource, /honorsContractVersion/);
  assert.match(appSource, /destinationGroups/);
  // Each destination's labs are its own: the shared helper publish runs for every destination (decision 74),
  // by behaviour. The same lab, re-pointed for a Standard and an Honors assignment, gets two ids and two
  // definitions, each scoped to its own assignment.
  const lab = { type: 'modelingLab', labDefinition: { labId: 'lab-1' } };
  const privateById = new Map([['lab-1', { definition: { labId: 'lab-1', evaluation: { targetParameters: { k: 5 } } }, activity: { activityId: 's1', role: 'classwork' } }]]);
  const standard = repointLabs({ questions: [lab], privateById, suffix: 'algebra1-standard-aaaa1111', assignmentId: 'aaaa1111' });
  const honors = repointLabs({ questions: [lab], privateById, suffix: 'algebra1-honors-bbbb2222', assignmentId: 'bbbb2222' });
  assert.notEqual(standard.questions[0].labDefinition.labId, honors.questions[0].labDefinition.labId);
  assert.deepEqual(standard.writes.map(({ labId, record }) => [labId, record.assignmentId]), [[standard.questions[0].labDefinition.labId, 'aaaa1111']]);
  assert.deepEqual(honors.writes.map(({ labId, record }) => [labId, record.assignmentId]), [[honors.questions[0].labDefinition.labId, 'bbbb2222']]);
  assert.deepEqual(honors.writes[0].record.evaluation.targetParameters, { k: 5 });
});

test('teacher navigation exposes Demo/Student Access and Library exposes remembered collapse state', () => {
  assert.match(sidebarSource, /Demo Experience/);
  assert.match(sidebarSource, /Student Access/);
  assert.match(teacherWorkspaceSource, /<DemoExperience \/>/);
  assert.match(librarySource, /folder-pane-collapsed/);
  assert.match(librarySource, /expanded-folders/);
  assert.match(librarySource, /Folder actions/);
});
