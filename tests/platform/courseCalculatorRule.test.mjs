// THE NO-CALCULATOR RULE FOR GRADES 6 AND 7 (the owner: "ships switched on").
//
// A class whose course is Grade 6 or Grade 7 gets no calculator on anything: no
// teacher setting, assignment setting, question setting or exam preset turns
// one on. Only a calculator accommodation passes it, and on a computation item
// only with calculator-override-computation. Grade 8 and every other course, and
// a student with no class (no course passed), are exactly as before.
//
// Node cannot render .jsx, so each surface's DECISION is run through the two
// resolvers every surface asks, and each screen is read for passing the course
// to them. Both states of the switch are held: off is today's behaviour, on is
// the rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { resolveCalculatorPolicy, CALCULATOR_MODES } from '../../src/platform/policies/calculatorPolicy.js';
import { resolveExamCalculatorPolicy, examAssessmentCalculatorContext } from '../../src/platform/policies/examPolicyResolver.js';
import { resolveSecureExamTools } from '../../src/platform/assessment/secureExamTools.js';
import { CALCULATOR_RULE_LINE, calculatorRuleLineFor } from '../../src/components/teacher/calculatorRuleLine.js';
import { studentClassFields } from '../../src/platform/student/rosterMembership.js';
import { COURSE_CALCULATOR_RULE } from '../../src/platform/policies/courseCalculatorSwitch.js';
import {
  COMPUTATION_FLUENCY_STANDARDS, courseHasNoCalculator, isComputationItem, ruleCourseFor,
} from '../../functions/shared/courseCalculatorRule.mjs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const withRule = (state, run) => {
  const before = globalThis.__COURSE_CALCULATOR_RULE__;
  globalThis.__COURSE_CALCULATOR_RULE__ = state;
  try { return run(); } finally { globalThis.__COURSE_CALCULATOR_RULE__ = before; }
};

const COURSES = [['grade6', true], ['grade7', true], ['grade8', false], ['algebra1', false], ['algebra2', false], [null, false], [undefined, false]];
const NO_PLAN = null;
const BASIC_PLAN = { accommodations: ['calculator-basic'] };
const PLAIN_PLAN = { accommodations: ['calculator'] };
const GRAPHING_PLAN = { accommodations: ['calculator-graphing'] };
const OVERRIDE_PLAN = { accommodations: ['calculator-basic', 'calculator-override-computation'] };

// What every setting that could turn a calculator on says.
const WIDE_OPEN = {
  questionSpec: { calculatorPolicy: 'graphing', assessedConstruct: '7.1A' },
  activityPolicy: { calculatorDefault: 'scientific' },
  assignmentCalculatorMode: 'graphing',
  teacherCalculatorChoice: 'graphing',
};

test('the switch ships ON, and the build is told it', () => {
  assert.equal(COURSE_CALCULATOR_RULE, true, 'the owner decided it ships on');
  const config = read('../../vite.config.js');
  assert.match(config, /import \{ COURSE_CALCULATOR_RULE \} from '\.\/src\/platform\/policies\/courseCalculatorSwitch\.js'/);
  assert.match(config, /'globalThis\.__COURSE_CALCULATOR_RULE__': JSON\.stringify\(COURSE_CALCULATOR_RULE\)/);
});

test('which courses the rule names: grade 6 and grade 7, nothing else', () => {
  for (const [course, none] of COURSES) assert.equal(courseHasNoCalculator(course), none, String(course));
  assert.equal(courseHasNoCalculator(' grade7 '), true, 'a stray space is read');
  assert.equal(courseHasNoCalculator('Grade 7'), false, 'only the course id, never a label');
});

test('assignments, My Math Path and secure items\' ordinary runtime: grade 6 and 7 get none whatever any setting says; grade 8, other courses and no course are as before', () => {
  for (const [course, none] of COURSES) {
    for (const plan of [NO_PLAN, BASIC_PLAN]) {
      const ruled = withRule(true, () => resolveCalculatorPolicy({ ...WIDE_OPEN, studentSupportProfile: plan, course }));
      const before = withRule(false, () => resolveCalculatorPolicy({ ...WIDE_OPEN, studentSupportProfile: plan, course }));
      const label = `${course} ${plan ? 'with' : 'without'} an accommodation`;
      if (none && !plan) {
        assert.equal(ruled.available, false, label);
        assert.equal(ruled.mode, CALCULATOR_MODES.NONE, label);
        assert.equal(ruled.source, 'courseRule', label);
        assert.equal(before.available, true, `${label}: with the switch off it is as it was (a calculator)`);
      } else if (none && plan) {
        assert.equal(ruled.available, true, `${label}: an accommodation passes the rule`);
        assert.equal(ruled.source, 'accommodation', label);
        assert.equal(ruled.mode, CALCULATOR_MODES.BASIC, label);
      } else {
        assert.deepEqual(ruled, before, `${label}: unchanged`);
      }
    }
  }
});

test('with the switch OFF every result is exactly today\'s, for every course', () => {
  for (const [course] of COURSES) {
    for (const plan of [NO_PLAN, BASIC_PLAN, GRAPHING_PLAN]) {
      const off = withRule(false, () => resolveCalculatorPolicy({ ...WIDE_OPEN, studentSupportProfile: plan, course }));
      const absent = withRule(undefined, () => resolveCalculatorPolicy({ ...WIDE_OPEN, studentSupportProfile: plan }));
      assert.deepEqual(off, absent, `${course}: off ignores the course`);
    }
  }
});

test('an accommodation passes the rule at its own mode, and the plain one is what it is today (scientific)', () => {
  const grade7 = (plan) => withRule(true, () => resolveCalculatorPolicy({ ...WIDE_OPEN, studentSupportProfile: plan, course: 'grade7' }));
  assert.equal(grade7(BASIC_PLAN).mode, CALCULATOR_MODES.BASIC);
  assert.equal(grade7(GRAPHING_PLAN).mode, CALCULATOR_MODES.GRAPHING);
  assert.equal(grade7(PLAIN_PLAN).mode, CALCULATOR_MODES.SCIENTIFIC, 'the plain accommodation gives scientific today; unchanged here (the owner\'s to decide)');
  assert.equal(grade7({ accommodations: ['textToSpeech'] }).available, false, 'another accommodation is not a calculator');
});

test('a computation item: a basic accommodation is not enough; calculator-override-computation is', () => {
  for (const item of [{ assessedConstruct: '7.3A' }, { assessedConstruct: '6.3D' }, { assessedConstruct: '6.3E' }, { assessedConstruct: 'computation' }, { calculatorPolicy: 'none', assessedConstruct: '7.1A' }]) {
    const resolve = (plan, resolver) => withRule(true, () => resolver(plan, item));
    const engine = (plan, spec) => resolveCalculatorPolicy({ questionSpec: spec, studentSupportProfile: plan, course: 'grade7' });
    assert.equal(resolve(BASIC_PLAN, engine) && engine(BASIC_PLAN, item) && withRule(true, () => engine(BASIC_PLAN, item)).available, false, `${JSON.stringify(item)}: a basic accommodation gives none`);
    assert.equal(withRule(true, () => engine(OVERRIDE_PLAN, item)).available, true, `${JSON.stringify(item)}: with the override it does`);
    const exam = (plan) => withRule(true, () => resolveExamCalculatorPolicy({ examType: 'courseTest', questionSpec: item, studentSupportProfile: plan, course: 'grade7', accommodationConfirmed: true }));
    assert.equal(exam(BASIC_PLAN).available, false, `${JSON.stringify(item)}: the exam resolver agrees (basic)`);
    assert.equal(exam(OVERRIDE_PLAN).available, true, `${JSON.stringify(item)}: and with the override`);
  }
  assert.deepEqual([...COMPUTATION_FLUENCY_STANDARDS], ['6.3D', '6.3E', '7.3A']);
  assert.equal(isComputationItem({ assessedConstruct: '7.3A' }), true);
  assert.equal(isComputationItem({ assessedConstruct: '7.1A' }), false);
  assert.equal(isComputationItem(null), false);
  // A non-computation item, a basic accommodation: it passes, as an ordinary item should.
  assert.equal(withRule(true, () => resolveCalculatorPolicy({ questionSpec: { assessedConstruct: '7.1A' }, studentSupportProfile: BASIC_PLAN, course: 'grade7' })).available, true);
});

test('secure items and course tests: the exam resolver, an SAT preset included, gives grade 6 and 7 none unless accommodated', () => {
  const exam = (course, plan, extra = {}) => resolveExamCalculatorPolicy({
    examType: extra.examType || 'courseTest', questionSpec: { sessionCalculatorMode: 'scientific', calculatorPolicy: 'scientific', ...extra.spec }, studentSupportProfile: plan, course, accommodationConfirmed: true,
  });
  for (const [course, none] of COURSES) {
    for (const examType of ['courseTest', 'digitalSAT', 'act', 'tsia2', 'asvab']) {
      const ruled = withRule(true, () => exam(course, NO_PLAN, { examType }));
      const before = withRule(false, () => exam(course, NO_PLAN, { examType }));
      if (none) {
        assert.equal(ruled.available, false, `${course} ${examType}: none`);
        assert.equal(ruled.source, 'courseRule', `${course} ${examType}`);
      } else assert.deepEqual(ruled, before, `${course} ${examType}: unchanged`);
    }
    if (none) {
      const accommodated = withRule(true, () => exam(course, BASIC_PLAN, { examType: 'digitalSAT' }));
      assert.equal(accommodated.available, true, `${course}: an accommodation still passes, on an SAT preset too`);
      assert.equal(accommodated.source, 'accommodation');
    }
  }
  // The tools the secure container draws (the graphing calculator) follow the same answer.
  const tools = (course, plan) => withRule(true, () => resolveSecureExamTools({ examType: 'digitalSAT', question: {}, studentSupportProfile: plan, accommodationConfirmed: true, course }));
  assert.equal(tools('grade7', NO_PLAN).graphingCalculator, false, 'no graphing calculator on a grade 7 practice test');
  assert.equal(tools('grade7', GRAPHING_PLAN).graphingCalculator, true, 'unless accommodated');
  assert.equal(tools('grade8', NO_PLAN).graphingCalculator, true, 'grade 8 keeps the SAT calculator');
  assert.equal(tools(null, NO_PLAN).graphingCalculator, true, 'and so does a student with no class');
  assert.equal(withRule(true, () => examAssessmentCalculatorContext({ examType: 'digitalSAT', questionSpec: {}, course: 'grade6' })).forceAvailable, false);
});

test('free tools and the keypad: the panel draws only what a resolver allowed', () => {
  const panel = executableSource(read('../../src/components/CalculatorPanel.jsx'));
  assert.match(panel, /if \(!policy\?\.available\) \{/, 'no policy, no calculator');
  // The panel is mounted from the engines that resolve; none mounts it from a bare default.
  for (const file of ['src/QuestionEngine.jsx', 'src/components/student/PathSessionPlayer.jsx', 'src/components/question/RichQuestionRuntime.jsx']) {
    assert.match(executableSource(read(`../../${file}`)), /policy=\{calculatorPolicy\}/, `${file} gives the panel its resolved policy`);
  }
});

test('Live Challenge and Rush: the round\'s engine asks the same resolver; the rushes draw no calculator', () => {
  const live = executableSource(read('../../src/components/liveChallenge/LiveChallengeStudent.jsx'));
  assert.match(live, /graphingCalculatorAllowed=\{false\}/, 'the round has no graphing calculator, and its keypad comes from the resolver (QuestionEngine)');
  for (const file of readdirSync(fileURLToPath(new URL('../../src/components/liveChallenge/', import.meta.url))).filter((name) => /Rush|LineGraph/.test(name) && name.endsWith('.jsx'))) {
    assert.doesNotMatch(read(`../../src/components/liveChallenge/${file}`), /CalculatorPanel|resolveCalculatorPolicy/, `${file} draws no calculator`);
  }
});

test('REMINDER, fails by name the day rooms carry a real course: Live Challenge cannot be reached by grade 6 or 7 today', () => {
  // challengeCourseId turns every course that is not algebra2 into algebra1, so a room is never a grade 6 or 7 room and
  // the teacher's screen lists only Algebra I and II classes. The rule reaches a student in a room through the student's
  // own class (the shell's context), but there is nothing for it to enforce until rooms carry the class's real course.
  // When that changes, this test fails: add the rule's Live Challenge tests (a grade 7 room: no calculator on the keypad
  // unless accommodated) and then change the three lines below.
  const source = read('../../functions/liveChallengeFunctions.js');
  const body = source.slice(source.indexOf('function challengeCourseId(value)'), source.indexOf('function shuffleChallengeItems'));
  assert.match(body, /if \(token === "algebra2"\) return "algebra2";\s*return "algebra1";/, 'today\'s mapping: grade 6 and 7 rooms do not exist');
});

test('no screen that asks a calculator resolver leaves out the course', () => {
  const walk = (dir, found = []) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(path, found);
      else if (/\.(jsx?|mjs)$/.test(entry.name)) found.push(path);
    }
    return found;
  };
  const root = fileURLToPath(new URL('../../src', import.meta.url));
  // Teacher's pre-flight asks it for a whole assignment (no student, no class's course yet): exempt, said here.
  const exempt = new Set(['src/platform/preflight/graphingCalculatorPromptPreflight.js', 'src/platform/policies/examPolicyResolver.js', 'src/platform/policies/calculatorPolicy.js']);
  const missing = [];
  for (const path of walk(root)) {
    const rel = path.replace(/^.*\/src\//, 'src/');
    if (exempt.has(rel)) continue;
    const code = executableSource(readFileSync(path, 'utf8'));
    for (const call of code.matchAll(/\b(resolveCalculatorPolicy|resolveExamCalculatorPolicy|resolveSecureExamTools|examAssessmentCalculatorContext)\(\{/g)) {
      let depth = 0; let end = call.index + call[0].length - 1;
      for (; end < code.length; end += 1) { if (code[end] === '{') depth += 1; else if (code[end] === '}') { depth -= 1; if (!depth) break; } }
      if (!/\bcourse\b/.test(code.slice(call.index, end))) missing.push(`${rel}: ${call[1]}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('the shell hands the screens the student\'s class course, and a teacher\'s preview none', () => {
  const shell = executableSource(read('../../src/app/student/studentShellViews.jsx'));
  assert.match(shell, /<CourseRuleContext\.Provider value=\{preview \? null : ruleCourseFor\(\{ user \}\)\}>/);
  // Which course: the class's, and only a student who has a class.
  assert.equal(ruleCourseFor({ user: { classId: 'C1', profile: { course: 'grade7' } } }), 'grade7');
  assert.equal(ruleCourseFor({ user: { classId: null, profile: { course: 'grade7' } } }), 'grade7', 'no class: the period\'s legacy course on record is read (the owner, 2026-12-18)');
  assert.equal(ruleCourseFor({ user: { classId: 'C1', profile: {} } }), null);
  assert.equal(ruleCourseFor({ user: { classId: 'C1', profile: { course: 'grade7' } }, assignment: { classIds: ['C2'] } }), null, 'an assignment given to another class');
  assert.equal(ruleCourseFor({ user: { classId: 'C1', profile: { course: 'grade7' } }, assignment: { classIds: ['C1', 'C2'] } }), 'grade7');
  assert.equal(ruleCourseFor({}), null);
});

test('the rule\'s module is its own: only the two resolvers import it, and classModel is untouched', () => {
  const importers = [];
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(path);
    else if (/\.(jsx?|mjs)$/.test(entry.name) && /from '[^']*courseCalculatorRule\.mjs'/.test(readFileSync(path, 'utf8'))) importers.push(path.replace(/^.*\/(src|functions)\//, '$1/'));
  });
  walk(fileURLToPath(new URL('../../src', import.meta.url)));
  assert.deepEqual(importers.sort(), ['src/app/student/studentShellViews.jsx', 'src/components/teacher/calculatorRuleLine.js', 'src/platform/policies/calculatorPolicy.js', 'src/platform/policies/examPolicyResolver.js']);
  assert.doesNotMatch(read('../../functions/shared/classModel.mjs'), /courseCalculatorRule/, 'classModel.mjs is static from App.jsx: nothing is added to it');
  const policy = executableSource(read('../../src/platform/policies/calculatorPolicy.js'));
  assert.match(region(policy, 'if (globalThis.__COURSE_CALCULATOR_RULE__ && courseHasNoCalculator(course)) {', 'const assessment = normalizeAssessmentContext', 'the rule step'), /courseRule/);
});

test('the rule only takes a calculator away, never gives one: an accommodated student goes on to today\'s steps', () => {
  const on = (run) => withRule(true, run);
  // (a) an assessment context that says none, with no override: grade 6 and 7 get none, as grade 8 does.
  for (const course of ['grade6', 'grade7', 'grade8', null]) {
    const result = on(() => resolveCalculatorPolicy({ studentSupportProfile: PLAIN_PLAN, course, assessmentContext: { mode: 'none' } }));
    assert.equal(result.available, false, `${course}: the context's none stands`);
    assert.equal(result.source, 'assessmentContext', course);
  }
  // (b) a no-calculator simulation: an accommodated grade 6 or 7 student waits for a proctor, as everyone does today.
  for (const examType of ['tsia2', 'asvab']) {
    for (const course of ['grade6', 'grade7', 'grade8', null]) {
      const result = on(() => resolveExamCalculatorPolicy({ examType, studentSupportProfile: PLAIN_PLAN, course, accommodationConfirmed: false }));
      assert.equal(result.source, 'accommodationPending', `${examType} ${course}`);
      assert.equal(result.requiresHumanConfirmation, true, `${examType} ${course}`);
      const confirmed = on(() => resolveExamCalculatorPolicy({ examType, studentSupportProfile: PLAIN_PLAN, course, accommodationConfirmed: true }));
      assert.equal(confirmed.available, true, `${examType} ${course} once confirmed`);
    }
  }
  // And an accommodated grade 7 student with no such context is exactly what grade 8 gets with the same plan.
  assert.deepEqual(on(() => resolveCalculatorPolicy({ studentSupportProfile: BASIC_PLAN, course: 'grade7' })), on(() => resolveCalculatorPolicy({ studentSupportProfile: BASIC_PLAN, course: 'grade8' })));
});

test('which course the rule reads for a student (the owner, 2026-12-18): the class wins; with no class the one legacy course on record; nothing on record, no rule; nothing is guessed', () => {
  const classes = { C7: { classId: 'C7', course: 'grade7', name: 'Grade 7 - P1', period: 'Period 1' }, A1: { classId: 'A1', course: 'algebra1', name: 'Algebra I - P2', period: 'Period 2' } };
  const profiles = { 'Period 3': { course: 'grade6' }, 'Period 4': { course: 'algebra1' } };
  const courseOf = (rosterRow) => {
    const fields = studentClassFields({ rosterRow, classesById: classes, courseProfiles: profiles });
    return ruleCourseFor({ user: { classId: rosterRow.classId || null, profile: { course: fields.course } } });
  };
  assert.equal(courseOf({ classId: null, classPeriod: 'Period 3' }), 'grade6', 'no class + legacy grade6: the rule applies');
  assert.equal(courseOf({ classId: null, classPeriod: 'Period 4' }), 'algebra1', 'no class + legacy algebra1: unchanged');
  assert.equal(courseHasNoCalculator(courseOf({ classId: null, classPeriod: 'Period 4' })), false);
  assert.equal(courseOf({ classId: null, classPeriod: 'Period 9' }), 'algebra1', 'no class, no course on record: the platform default, which the rule does not name');
  assert.equal(courseHasNoCalculator(courseOf({ classId: null, classPeriod: 'Period 9' })), false);
  assert.equal(courseOf({ classId: 'A1', classPeriod: 'Period 3' }), 'algebra1', 'class algebra1 + legacy grade6 for its period: the class wins');
  assert.equal(courseOf({ classId: 'C7', classPeriod: 'Period 4' }), 'grade7', 'class grade7 + legacy algebra1: the class wins');
  assert.equal(ruleCourseFor({ user: { classId: null, profile: {} } }), null, 'no course at all: no rule');
  // And through the resolver: a no-class grade 6 student gets none, a no-class Algebra I student is as before.
  assert.equal(withRule(true, () => resolveCalculatorPolicy({ course: courseOf({ classId: null, classPeriod: 'Period 3' }) })).available, false);
  assert.equal(withRule(true, () => resolveCalculatorPolicy({ course: courseOf({ classId: null, classPeriod: 'Period 4' }) })).available, true);
});

test('the teacher\'s line under the assignment\'s calculator setting: the owner\'s exact words, only for a grade 6 or 7 class, the control unchanged', () => {
  assert.equal(CALCULATOR_RULE_LINE, 'Not used for this class: Grade 6 and Grade 7 classes have no calculator, except students with a calculator accommodation.');
  const line = (classes, state = true) => withRule(state, () => calculatorRuleLineFor(classes));
  assert.equal(line([{ course: 'grade6' }]), CALCULATOR_RULE_LINE);
  assert.equal(line([{ course: 'grade7' }]), CALCULATOR_RULE_LINE);
  assert.equal(line([{ course: 'algebra1' }, { course: 'grade7' }]), CALCULATOR_RULE_LINE, 'any chosen class the rule covers');
  for (const other of ['grade8', 'algebra1', 'algebra2', undefined, null]) assert.equal(line([{ course: other }]), null, `${other}: no line`);
  assert.equal(line([]), null);
  assert.equal(line(undefined), null);
  assert.equal(line([{ course: 'grade7' }], false), null, 'with the switch off the rule does not run, so nothing is said');
  const modal = read('../../src/components/teacher/LessonPreflightModal.jsx');
  const fieldset = region(executableSource(modal), '<fieldset style={fieldsetStyle} data-preflight-calculator>', '</fieldset>', 'the calculator fieldset');
  assert.match(fieldset, /<select value=\{calculatorSetting\} onChange=\{\(event\) => setCalculatorSetting\(event\.target\.value\)\}/, 'the control is unchanged');
  assert.match(fieldset, /ASSIGNMENT_CALCULATOR_SETTINGS\.map/, 'with every setting');
  assert.match(fieldset, /calculatorRuleLineFor\(selectedClassChoices\)/, 'the line asks the chosen classes');
  // Nowhere else: only the modal reads the helper.
  const users = [];
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(path);
    else if (/\.(jsx?|mjs)$/.test(entry.name) && /calculatorRuleLine/.test(readFileSync(path, 'utf8'))) users.push(path.replace(/^.*\/src\//, 'src/'));
  });
  walk(fileURLToPath(new URL('../../src', import.meta.url)));
  assert.deepEqual(users.sort(), ['src/components/teacher/LessonPreflightModal.jsx', 'src/components/teacher/calculatorRuleLine.js']);
});
