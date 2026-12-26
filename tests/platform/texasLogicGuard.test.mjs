// TEXAS IS CONTENT, NOT LOGIC (decision log 2026-12-09, Q10 and D8).
//
// MathMaster's content is aligned to Texas standards, and that is fine: a
// lesson may name a TEKS code, a test may be a STAAR practice, a label may say
// CCMR or TSIA2. What must not grow is the PROGRAM deciding something by one
// of those words: a rule keyed to `framework === 'teks'`, a screen that asks
// isStaar…(), a report that takes a code apart because TEKS codes have a
// certain shape. Each of those is a place another state's district would
// need the program changed, not its content.
//
// This test is the MEASURE. It reads the program that runs for a district
// (src/, functions/, functions-path-admin/, extensions/; comments left out)
// and counts the places a Texas word is compared, tested, matched or asked
// about (the shapes are listed in helpers/texasLogicScan.mjs). It changes no
// code. The counts below are where the platform stood on 2026-12-10.
//
// THE TABLE IS A RATCHET. A file's count may only go DOWN, and a file that is
// not in the table may not decide anything by a Texas word.
//
// WHEN THIS FAILS on a file you touched, you added a decision keyed to Texas.
// Do not raise the count. Move the decision out, one of these ways:
//
//   1. Ask the CONTENT, not the word. A piece of content says what it is
//      aligned to (`alignments[].framework`, a standards set id). Compare
//      with the value the content or the district carries
//      (`districtSetting('standardsSet')`, the entry's own framework),
//      never with a literal 'teks'.
//   2. Ask for the CAPABILITY, not the test's name. "This exam has a
//      calculator-free section" or "this presentation has a host toolbar" is
//      a field of the exam's or the presentation's definition; the screen
//      reads the field instead of asking whether it is STAAR.
//   3. Put the Texas knowledge in the STANDARDS SET's own module (as
//      functions/shared/texasStandards.mjs is) behind a name that is not
//      Texas's: `standards.codeOf(skillId)` rather than teksCodeFromSkillId.
//      The count then falls everywhere that called it.
//
// WHEN YOU MOVE ONE OUT: lower that file's count here (delete its line at 0)
// and lower PINNED_TOTAL. A count higher than the file's real count fails
// too, so the table cannot drift above the truth.

import assert from 'node:assert/strict';
import test from 'node:test';
import { TEXAS_SCANNED_ROOTS, countTexasDecisions, scanTexasDecisions } from './helpers/texasLogicScan.mjs';
import { programText } from './helpers/districtNameScan.mjs';

/** path -> how many times it decides something by a Texas word. May only shrink. */
const PINNED = Object.freeze({
  'functions/authoringFunctions.js': 1,
  'functions/lib/assignmentAi.js': 1,
  'functions/lib/ccmrAssignmentBank.js': 7,
  'functions/lib/mathPath.js': 1,
  'functions/mathPathFunctions.js': 2,
  'functions/shared/ccmrPlan.mjs': 3,
  'functions/shared/growthRewardRules.mjs': 1,
  'functions/shared/pathBankRelease.mjs': 5,
  'functions/shared/pathCoverageLookup.mjs': 1,
  'functions/shared/pathPromotion.mjs': 1,
  'functions/shared/pathSkillGraph.mjs': 2,
  'functions/shared/questionFamilyEngine.mjs': 1,
  'functions/shared/questionMetadata.mjs': 1,
  'functions/shared/recoveryContent.mjs': 1,
  'functions/shared/reducedWorkload.mjs': 2,
  'functions/shared/supportProfileModel.mjs': 1,
  'functions/shared/texasStandardFacts.mjs': 4,
  'functions/shared/toolMath/responseFormats/responseFormatsModel.mjs': 1,
  'functions/shared/weeklyPathCompletion.mjs': 1,
  'functions/shared/weeklyPathGrade.mjs': 1,
  'functions/shared/weeklyPathSlotAuthority.mjs': 2,
  'src/App.jsx': 1,
  'src/QuestionEngine.jsx': 1,
  'src/TexasStandardsDashboard.jsx': 1,
  'src/app/student/assignmentWorkspaceView.jsx': 2,
  'src/components/common/StandardBadge.jsx': 6,
  'src/components/staar/StaarShell.jsx': 4,
  'src/components/student/MyMathPathApp.jsx': 1,
  'src/components/student/MyMathPathDashboard.jsx': 1,
  'src/components/student/MyMathPathWheel.jsx': 3,
  'src/components/student/StudentPracticeHistory.jsx': 1,
  'src/components/teacher/LessonPreflightModal.jsx': 19,
  'src/components/teacher/PathSimulator.jsx': 1,
  'src/components/teacher/SupportProfileEditor.jsx': 1,
  'src/components/teacher/WeeklyPathControls.jsx': 2,
  'src/components/teacher/preflightSteps.js': 3,
  'src/platform/assessment/examScorePredictor.js': 4,
  'src/platform/assessment/secureExamResultsModel.js': 1,
  'src/platform/assessment/studentSkillName.js': 1,
  'src/platform/assignments/assignmentAdaptation.js': 1,
  'src/platform/assignments/canonicalCcmrHydration.js': 8,
  'src/platform/assignments/ccmrAuditWarnings.js': 1,
  'src/platform/ccmr/assessmentCrosswalk.js': 1,
  'src/platform/ccmr/assessmentEvidence.js': 3,
  'src/platform/ccmr/assessmentPathways.js': 7,
  'src/platform/ccmr/assessmentStandardReferences.js': 3,
  'src/platform/ccmr/ccmrPlan.js': 4,
  'src/platform/ccmr/ccmrPlanStore.js': 2,
  'src/platform/contract/alignments.js': 7,
  'src/platform/contract/authoringContract.js': 1,
  'src/platform/contract/honorsDepthAiRepair.js': 1,
  'src/platform/contract/storedAssignmentV5.js': 1,
  'src/platform/path/graphValidation.js': 2,
  'src/platform/path/masteryAdapter.js': 2,
  'src/platform/path/sessionContentReleaseRollover.js': 1,
  'src/platform/path/weeklyPathGoal.js': 3,
  'src/platform/path/weeklyTransferFramework.js': 4,
  'src/platform/policies/examPolicyResolver.js': 1,
  'src/platform/preflight/supportDifferentiationPreflight.js': 1,
  'src/platform/rigor/courseRigor.js': 14,
  'src/platform/rigor/honorsExtensionRecipes.js': 1,
  'src/platform/simulation/teacherPathRuntime.js': 1,
  'src/platform/staar/staarPresentation.js': 3,
  'src/services/assignmentAiService.js': 1,
  'src/services/secureExamService.js': 1,
  'src/tools/toolSchemas.js': 1,
});

/** The sum of the counts above. May only go down. Was 169 in 66 files on 2026-12-10. */
const PINNED_TOTAL = 169;
const STARTED_AT = 169;

const found = scanTexasDecisions();

test('the scan counts a decision made by a Texas word, in each shape, and nothing that is content, a label or a comment', () => {
  const count = (source, path = 'a.js') => countTexasDecisions(programText(path, source));
  // Decisions.
  assert.equal(count("if (entry.framework === 'teks') keep(entry);"), 1, 'compared text');
  assert.equal(count("const staar = 'STAAR' !== kind;"), 1, 'compared text, the word first');
  assert.equal(count("switch (kind) { case 'tsia2': return 1; default: return 0; }"), 1, 'a case');
  assert.equal(count("if (name.startsWith('TEKS ')) strip(name);"), 1, 'a text test');
  assert.equal(count('if (/^TEKS\\b/.test(code)) parse(code);'), 1, 'a pattern');
  assert.equal(count('const parts = code.match(/STAAR-(\\d+)/);'), 1, 'a pattern handed to match');
  assert.equal(count('return examType === EXAM_TYPES.TSIA2 ? a : b;'), 1, 'a compared name');
  assert.equal(count('if (isCcmrFramework(framework)) push(framework);'), 1, 'a yes/no question');
  assert.equal(count('const show = hasStaarToolbar && open;'), 1, 'a yes/no value');
  assert.equal(count('if (isTeksSkillId(id) === true) x();'), 1, 'a yes/no question that is compared is one decision, not two');
  // Not decisions.
  assert.equal(count("const label = 'TEKS mastery';"), 0, 'a label');
  assert.equal(count("const item = { teks: 'A.2(A)', source: 'STAAR 2023' };"), 0, 'content');
  assert.equal(count('const code = question.teksCode || lesson.teks;'), 0, 'reading a field that content carries');
  assert.equal(count("import { hydrate } from './canonicalCcmrHydration.js';"), 0, '"canonical" is not "can"');
  assert.equal(count("// if (framework === 'teks') …\n/* isStaar() */\nconst a = 1;"), 0, 'a comment');
  assert.equal(count('<p>STAAR practice for TEKS A.2(A)</p>', 'a.jsx'), 0, 'wording on a screen');
  assert.equal(count("if (entry.framework === 'ccss') keep(entry);"), 0, 'another standards set is not Texas');
});

test('the scan reads the program that runs for a district, and does find Texas in its logic today', () => {
  assert.deepEqual(TEXAS_SCANNED_ROOTS, ['src', 'functions', 'functions-path-admin', 'extensions']);
  assert.ok(Object.keys(found).length > 0, 'the scan sees something (otherwise an empty table would pass)');
  assert.ok(found['functions/shared/texasStandardFacts.mjs'] > 0, 'the Texas standards module itself is read and counted');
});

test('no program file outside the table decides anything by a Texas word', () => {
  const unlisted = Object.keys(found).filter((path) => !PINNED[path]);
  assert.deepEqual(unlisted, [], `These files now decide something by TEKS, STAAR, CCMR or TSIA. Ask the content or the district's standards set instead (see the top of this test):\n  ${unlisted.map((path) => `${path} (${found[path]})`).join('\n  ')}\n`);
});

test('the table is a ratchet: each file decides by a Texas word exactly as often as its pinned count, never more', () => {
  for (const [path, pinned] of Object.entries(PINNED)) {
    const actual = found[path] || 0;
    assert.ok(actual <= pinned, `${path} decides by a Texas word ${actual} times; its pinned count is ${pinned}. Move the new one out (see the top of this test); do not raise the count.`);
    assert.equal(actual, pinned, `${path} now decides by a Texas word ${actual} times, fewer than its pinned ${pinned}: lower the count here (delete the line at 0) and lower PINNED_TOTAL.`);
  }
  const total = Object.values(PINNED).reduce((sum, count) => sum + count, 0);
  assert.equal(total, PINNED_TOTAL, 'PINNED_TOTAL is the sum of the pinned counts');
  assert.ok(PINNED_TOTAL <= STARTED_AT, `the total may only go down from where it started (${STARTED_AT}, 2026-12-10)`);
});
