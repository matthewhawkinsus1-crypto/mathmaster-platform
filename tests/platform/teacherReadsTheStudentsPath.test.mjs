// A TEACHER READING A STUDENT'S MY MATH PATH (Students → a student → My Math Path). Q459.
//
// The panel is the student's own, read-only. It drew full-colour Start buttons that a teacher's press
// only had refused, out of sight, and spoke to the teacher as "you". Every tab is drawn here for both
// readers, from the same data:
//
//   Start          a teacher is offered none; one line on the Path tab says who can start, with a link
//                  to the Path Simulator; the student keeps every one;
//   words          outside the parts marked as the student's own (data-student-reads, headed "What the
//                  student reads"), a teacher is never spoken to as "you";
//   the reasons    inside those parts are the student's sentences, exactly.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { buildStudentPathOptions } from '../../src/platform/path/studentPathOptions.js';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';

const FILES = { LearningPath: 'StudentLearningPath', Topics: 'MyMathPathTopicBrowser', Dashboard: 'MyMathPathDashboard', Skill: 'SkillDetailCardModal', Progress: 'MyMathPathProgress', History: 'StudentPracticeHistory', Week: 'WeeklyPathGoalPanel', Check: 'RetentionQuickCheckBanner' };
const c = {};
let server;
before(async () => {
  server = await createServer({ configFile: false, appType: 'custom', logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } });
  for (const [name, file] of Object.entries(FILES)) c[name] = (await server.ssrLoadModule(`/src/components/student/${file}.jsx`)).default;
  ({ GrowthCard: c.Growth } = await server.ssrLoadModule('/src/components/student/MyMathPathProgress.jsx'));
});
after(() => server?.close());

const nothing = () => {};
const html = (component, props) => renderToStaticMarkup(createElement(component, props));
const words = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
// What a screen reader is told by name counts as said.
const said = (markup) => words(markup.replace(/<[^>]*\saria-label="([^"]*)"[^>]*>/g, ' $1 '));
const TO_THE_READER = /\b(you|your|yours|you've|you're|yourself)\b/i;
const buttons = (markup) => [...markup.matchAll(/<button\b[^>]*>(.*?)<\/button>/gs)].map((entry) => words(entry[1].replace(/<span aria-hidden="true">[^<]*<\/span>/g, '')));
const STARTS = /^(start|verify now|resume|continue|review skill|practi[sc]e|do the|take|quick|retention|course practice)\b/i;

/** The markup in two: the parts marked as the student's own words, and the rest. */
const parts = (markup) => {
  const mark = '<div data-student-reads';
  let rest = ''; let at = 0; const student = [];
  for (let from = markup.indexOf(mark); from >= 0; from = markup.indexOf(mark, at)) {
    rest += markup.slice(at, from);
    const tag = /<div\b|<\/div>/g; tag.lastIndex = from;
    let depth = 0; let end = markup.length;
    for (let found = tag.exec(markup); found; found = tag.exec(markup)) {
      depth += found[0] === '</div>' ? -1 : 1;
      if (depth === 0) { end = tag.lastIndex; break; }
    }
    student.push(markup.slice(from, end)); at = end;
  }
  return { rest: rest + markup.slice(at), student };
};

// Real options, with one skill in each of the states a real year brings.
const COURSE = 'algebra2';
const pathOptions = () => {
  const options = buildStudentPathOptions({ student: { id: 'student-1', classId: 'class-1', profile: { course: COURSE } }, courseId: COURSE, nowValue: Date.parse('2026-10-12T15:00:00Z') });
  const available = [...options.available];
  const take = (status, over = {}) => ({ ...available.pop(), status, ...over });
  const target = available[0].skillId;
  return {
    ...options,
    pacingIsProvisional: true,
    required: [take('required')],
    remediation: [take('remediation', { remediationTarget: target })],
    extension: [take('extension', { calendarTiming: 'current' })],
    locked: [take('locked', { calendarTiming: 'current', remediationTarget: target, unmetPrerequisites: [target] }), take('locked')],
    mastered: [take('mastered'), take('mastered', { retentionDue: true })],
    available,
  };
};
const allCovered = () => true;
const pathProps = (over = {}) => ({ pathOptions: pathOptions(), onChooseSkill: nothing, isCovered: allCovered, ...over });
const topicProps = (over = {}) => ({ pathOptions: pathOptions(), courseId: COURSE, onChooseSkill: nothing, onBack: nothing, isCovered: allCovered, ...over });
const firstCode = () => pathOptions().available[0].skillId.replace('teks:', '');
const lockedCode = (index) => pathOptions().locked[index].skillId.replace('teks:', '');
const futureCode = () => pathOptions().future[0].skillId.replace('teks:', '');
const skillProps = (teksCode, over = {}) => ({ teksCode, pathOptions: pathOptions(), onClose: nothing, onStartPractice: nothing, ...over });
const slot = (number) => ({ slot: number, weeklySlotKey: `given:${number}`, skillId: `teks:A2.${number}A`, teksCode: `A2.${number}A`, studentLabel: `Skill ${number}`, studentExplanation: 'Review, after how your recent work on this went.', purpose: 'current_learning' });
const weekProps = (over = {}) => ({ goal: { weekKey: '2026-W40', goalSessions: 3, dueAt: Date.now() + 3 * 86400000, sessions: [slot(1), slot(2), slot(3)] }, progress: { required: 3, completed: 1, remaining: 2 }, completions: [], completedSlots: [1], onStartSession: nothing, onChooseAlternative: nothing, ...over });
const weekBeingPrepared = () => weekProps({ goal: { ...weekProps().goal, sessions: [slot(1), { ...slot(2), practiceReady: false }, { ...slot(3), practiceReady: false }] } });
const probe = { teksCode: 'A2.2A', priority: 1, reason: 'Your last check on this was missed.' };
const dashboardProps = (over = {}) => ({ studentName: 'Sample Student', courseId: COURSE, pathOptions: pathOptions(), onStartSession: nothing, onOpenPath: nothing, ...over });
const event = (id) => ({ eventId: id, eventKey: id, teksCode: 'A2.2A', primaryTeks: 'A2.2A', score: 1, isCorrect: true, occurredAt: Date.now() - 86400000, attemptNumber: 1, supportsUsed: ['hint'] });

const SCREENS = [
  ['the Path tab', () => c.LearningPath, pathProps],
  ['the Path tab, course not known yet', () => c.LearningPath, () => ({ pathOptions: null })],
  ['the Path tab, nothing open', () => c.LearningPath, () => pathProps({ pathOptions: { courseId: COURSE, future: [] } })],
  ['all topics', () => c.Topics, topicProps],
  ['the overview, no focus', () => c.Dashboard, dashboardProps],
  ['the overview, a focus', () => c.Dashboard, () => dashboardProps({ recommendedTeks: 'A2.2A' })],
  ['the overview, a check due', () => c.Dashboard, () => dashboardProps({ retentionReport: { pendingProbes: [probe, probe] } })],
  ['a skill, open', () => c.Skill, () => skillProps(firstCode())],
  ['a skill, locked', () => c.Skill, () => skillProps(lockedCode(0))],
  ['a skill, later in the course', () => c.Skill, () => skillProps(futureCode())],
  ['the Path tab, practice being prepared', () => c.LearningPath, () => pathProps({ isCovered: () => false })],
  ['all topics, practice being prepared', () => c.Topics, () => topicProps({ isCovered: () => false })],
  ['the week\'s sessions', () => c.Week, weekProps],
  ['the week\'s sessions, one being prepared', () => c.Week, weekBeingPrepared],
  ['My Progress, loading', () => c.Progress, () => ({ loadMasteryHistory: nothing, weeklyUnavailableMessage: 'Not here.' })],
  ['My Progress, nothing yet', () => c.Growth, () => ({ state: { status: 'ready', data: null }, now: Date.now() })],
  ['My Progress, one week', () => c.Growth, () => ({ state: { status: 'ready', data: history([0]) }, now: NOW })],
  ['My Progress, compared', () => c.Growth, () => ({ state: { status: 'ready', data: history([4, 0]) }, now: NOW })],
  ['My Progress, no recent practice', () => c.Growth, () => ({ state: { status: 'ready', data: history([6, 5]) }, now: NOW })],
  ['My Progress, not read', () => c.Growth, () => ({ state: { status: 'error', data: null }, now: NOW })],
  ['Practice History', () => c.History, () => ({ evidenceEvents: [event('one'), event('two')], eventLimit: 2 })],
];
// What the weekly snapshots hold (functions/shared/masteryHistory.mjs reads them).
const NOW = Date.parse('2026-10-14T15:00:00Z');
const weekKeyBack = (weeks) => { const monday = new Date(NOW - weeks * 7 * 86400000); monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7)); return monday.toISOString().slice(0, 10); };
const history = (weeksAgo) => ({ weeks: Object.fromEntries(weeksAgo.map((weeks, index) => [weekKeyBack(weeks), { skills: { 'A2.2A': [50 + index * 20, 3] }, updatedAt: 1 }])) });

test('a teacher is offered no Start on any tab, and the student keeps each one', () => {
  let offered = 0;
  for (const [name, component, props] of SCREENS) {
    const teacher = buttons(html(component(), { ...props(), teacherView: true }));
    assert.deepEqual(teacher.filter((label) => STARTS.test(label)), [], name);
    offered += buttons(html(component(), props())).filter((label) => STARTS.test(label)).length;
  }
  // The two that are easy to miss: the skill to strengthen first, and a check that is due.
  assert.ok(buttons(html(c.Topics, topicProps())).some((label) => /Practise /.test(label)));
  assert.ok(buttons(html(c.Check, { pendingProbes: [probe], onLaunchQuickCheck: nothing })).every((label) => STARTS.test(label)));
  assert.ok(offered > 15, `the student is still offered ${offered}`);
});

test('a teacher is never spoken to as "you", outside what is marked as the student\'s', () => {
  for (const [name, component, props] of SCREENS) {
    const { rest } = parts(html(component(), { ...props(), teacherView: true }));
    const found = said(rest).match(new RegExp(`.{0,60}${TO_THE_READER.source}.{0,40}`, 'i'));
    assert.equal(found?.[0], undefined, name);
  }
});

test('the reasons are the student\'s sentences, exactly, under "What the student reads"', () => {
  const SAME = [['the Path tab', c.LearningPath, pathProps], ['all topics', c.Topics, topicProps], ['the overview', c.Dashboard, () => dashboardProps({ recommendedTeks: 'A2.2A' })], ['the week', c.Week, weekProps], ['the week, one being prepared', c.Week, weekBeingPrepared], ['a check', c.Check, () => ({ pendingProbes: [probe], onLaunchQuickCheck: nothing })]];
  for (const [name, component, props] of SAME) {
    const theirs = html(component, props());
    assert.equal(parts(theirs).student.length, 0, `${name}: nothing is marked on the student's own screen`);
    assert.doesNotMatch(words(theirs), /What the student reads/, name);
    const { student } = parts(html(component, { ...props(), teacherView: true }));
    assert.ok(student.length > 0, `${name}: something is marked`);
    for (const part of student) {
      const inside = words(part);
      assert.match(inside, /^What the student reads /, name);
      const sentences = [...part.matchAll(/<(li|p|div)\b[^>]*>((?:(?!<(?:li|p|div|ul)\b).)*?)<\/\1>/g)].map((entry) => words(entry[2])).filter((text) => text !== 'What the student reads');
      assert.ok(sentences.length, `${name}: ${inside}`);
      for (const sentence of sentences) assert.ok(words(theirs).includes(sentence), `${name}: the student reads "${sentence}"`);
    }
  }
});

test('a session whose practice is being prepared: both are told so, neither is offered it, and the teacher sees it as the student\'s line', () => {
  const PREPARED = 'Practice for this skill is being prepared. Your teacher can see when it is ready.';
  const one = (over) => weekProps({ completedSlots: [], progress: { required: 1, completed: 0, remaining: 1 }, goal: { ...weekProps().goal, goalSessions: 1, sessions: [{ ...slot(1), ...over }] } });
  // With a reason saved for the session, and with none.
  for (const over of [{}, { studentExplanation: undefined }]) {
    const student = html(c.Week, one({ ...over, practiceReady: false }));
    assert.ok(words(student).includes(PREPARED));
    assert.ok(!words(student).includes(slot(1).studentExplanation), 'not why it was chosen: it cannot be done yet');
    assert.deepEqual(buttons(student).filter((label) => STARTS.test(label)), [], 'no Start for the student');
    const teacher = parts(html(c.Week, { ...one({ ...over, practiceReady: false }), teacherView: true }));
    assert.equal(teacher.student.filter((part) => words(part) === `What the student reads ${PREPARED}`).length, 1);
    assert.ok(!said(teacher.rest).includes(PREPARED), 'said nowhere else');
  }
  // The check itself failed: said as that, to both, and still no Start.
  const NOT_CHECKED = 'We could not check which practice is ready. Open this page again.';
  const unchecked = one({ practiceReady: false, practiceNotChecked: true });
  assert.ok(words(html(c.Week, unchecked)).includes(NOT_CHECKED));
  assert.ok(!words(html(c.Week, unchecked)).includes(PREPARED));
  assert.deepEqual(buttons(html(c.Week, unchecked)).filter((label) => STARTS.test(label)), []);
  assert.equal(parts(html(c.Week, { ...unchecked, teacherView: true })).student.filter((part) => words(part) === `What the student reads ${NOT_CHECKED}`).length, 1);
  // Ready: the student is offered it.
  assert.equal(buttons(html(c.Week, one({ practiceReady: true }))).filter((label) => STARTS.test(label)).length, 1);
});

test('the headings and notes are the approved ones, and the student\'s are as they were', () => {
  const PAIRS = [
    [c.LearningPath, pathProps, 'Your path', "The student's path"],
    [c.LearningPath, pathProps, 'Also open to you', 'Also open to the student'],
    [c.LearningPath, pathProps, 'Pick any of these. They stay open even when something else needs work first.', 'The student can pick any of these, even when something else needs work first.'],
    [c.LearningPath, pathProps, 'Ahead of your class, and earned.', 'Ahead of the class, and earned.'],
    [c.LearningPath, pathProps, 'You have already shown these. A couple of questions is enough to keep them counted.', 'The student has already shown these. A couple of questions is enough to keep them counted.'],
    [c.LearningPath, pathProps, 'Yours already. You can practise any of them again whenever you want to.', 'Mastered already. The student can practise any of them again.'],
    [c.Week, weekProps, 'Do this next', 'Next for the student'],
    [c.Dashboard, dashboardProps, 'Choose any part of the wheel to practise. Your Path will suggest a focus once your class position is set.', 'Choose any part of the wheel to see its skills. A focus is suggested once the class position is set.'],
    [c.Dashboard, dashboardProps, 'Topics on your wheel', 'Topics on the wheel'],
    [c.Topics, topicProps, 'Every skill in your course', 'Every skill in the course'],
    [c.Progress, () => ({}), "How your skills have grown, and the weeks you've hit.", "How the student's skills have grown, and the weeks they met their goal."],
    [c.Growth, () => ({ state: { status: 'ready', data: null }, now: NOW }), 'Your progress over time', 'Progress over time'],
    [c.Growth, () => ({ state: { status: 'ready', data: null }, now: NOW }), 'Your progress starts with your next answer.', "Progress starts with the student's next answer."],
    [c.History, () => ({}), 'Every answer you have checked, newest first.', 'Every answer the student has checked, newest first.'],
  ];
  for (const [component, props, student, teacher] of PAIRS) {
    const [theirs, ours] = [words(html(component, props())), words(html(component, { ...props(), teacherView: true }))];
    assert.ok(theirs.includes(student) && !theirs.includes(teacher), `the student reads "${student}"`);
    assert.ok(ours.includes(teacher) && !ours.includes(student), `the teacher reads "${teacher}"`);
  }
});

test('a teacher is told no practice level: their view does not read it', () => {
  for (const [component, props] of [[c.LearningPath, pathProps], [c.Skill, () => skillProps(firstCode())]]) {
    assert.match(words(html(component, props())), /Level 1 · Foundation/);
    assert.doesNotMatch(words(html(component, { ...props(), teacherView: true })), /Level 1|First pass/);
  }
});

test('My Math Path hands every tab its reader; the line on top opens the Path Simulator', async () => {
  const loader = await startAppModuleLoader({ components: true });
  const here = globalThis.window;
  try {
    const { callableAnswers } = await loader.ssrLoadModule('/tests/platform/helpers/inertFirebase.mjs');
    callableAnswers.set('getTeacherWeeklyPathCompletions', async () => ({ byStudentId: {}, goalsByStudentId: {}, truncated: false }));
    const { MyMathPathExperience } = await loader.ssrLoadModule('/src/components/student/MyMathPathApp.jsx');
    const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
    const student = { id: 'student-1', classId: 'class-1', profile: { course: COURSE, courseLevel: 'standard' } };
    const shown = {};
    for (const [tab, file] of [['path', 'StudentLearningPath'], ['dashboard', 'MyMathPathDashboard'], ['progress', 'MyMathPathProgress'], ['history', 'StudentPracticeHistory']]) {
      shown[tab] = (await loader.ssrLoadModule(`/src/components/student/${file}.jsx`)).default;
    }
    const own = { evidenceEvents: [], assignments: [], masteryData: { masteryProfilesByTEKS: {}, retentionSchedulesByTEKS: {} }, skillProgressByTEKS: {}, weeklyPathFacts: { frozenGoal: () => null, resolve: async () => null, follow: () => nothing } };
    const at = (tab, over) => mount(MyMathPathExperience, { ...own, initialTab: tab, studentId: student.id, studentName: 'Sample Student', studentProfile: student.profile, studentRecord: student, pathOptions: pathOptions(), courseId: COURSE, onReload: nothing, ...over }).output;
    const text = (node) => (Array.isArray(node) ? node.map(text).join('') : node && typeof node === 'object' ? text(node.props?.children) : typeof node === 'string' ? node : '');
    const line = (output) => findElement(output, (node) => node.type === 'p' && text(node).startsWith('Only the student can start practice.'));
    let opened = 0;
    for (const [tab, component] of Object.entries(shown)) {
      const output = at(tab, { readOnly: true, onOpenPathSimulator: () => { opened += 1; } });
      assert.equal(findElement(output, (node) => node.type === component).props.teacherView, true, tab);
      assert.equal(Boolean(line(output)), tab === 'path', `${tab}: the line is on the Path tab only`);
    }
    const said1 = line(at('path', { readOnly: true, onOpenPathSimulator: () => { opened += 1; } }));
    assert.equal(text(said1), 'Only the student can start practice. To try the questions yourself, open Path Simulator.');
    const link = findElement(said1, (node) => node.type === 'button');
    assert.equal(text(link), 'Path Simulator');
    link.props.onClick();
    assert.equal(opened, 1);
    // A screen that cannot open it does not draw a link that does nothing.
    const plain = line(at('path', { readOnly: true }));
    assert.equal(text(plain), 'Only the student can start practice. To try the questions yourself, open Path Simulator.');
    assert.equal(Boolean(findElement(plain, (node) => node.type === 'button')), false);

    globalThis.window = { history: { state: null, replaceState() {}, pushState() {} }, location: { href: 'http://localhost/', pathname: '/', search: '', hash: '' }, addEventListener() {}, removeEventListener() {} };
    for (const [tab, component] of Object.entries(shown)) {
      const theirs = at(tab, { readOnly: false });
      assert.equal(findElement(theirs, (node) => node.type === component).props.teacherView, false, `${tab}: the student's own`);
      assert.equal(Boolean(line(theirs)), false, `${tab}: the student is not told that`);
    }
  } finally {
    globalThis.window = here;
    await loader.close();
  }
});
