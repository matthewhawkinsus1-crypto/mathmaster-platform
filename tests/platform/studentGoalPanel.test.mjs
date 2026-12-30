// THE STUDENT'S "MY GOAL" PANEL (My Math Path, My Progress; the goal-setting plan's slice E2, the owner's Q140).
//
// The real panel (src/components/student/goals/MyGoalPanel.jsx), its hooks kept from render to render
// (helpers/rerenderingComponent.mjs), driven by its own buttons against a stand-in for the three callables. The dates
// and the results come from the server's own rule (functions/shared/studentGoals.mjs), never from copies here. How the
// panel looks, the keyboard and phone width: tests/browser/studentGoalPanel.mjs. That it is not in a build with goals
// off, and never drawn for a teacher: studentGoalPanelFold.test.mjs.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RERENDERING_SHIM, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';
import { GOAL_STATUS, GOAL_TARGET, PLAN_WHEN, PLAN_WILL, buildGoalRecord, publicGoal, suggestGoals, validateGoalInput } from '../../functions/shared/studentGoals.mjs';
import { MASTERY_STATUS, masteryStatusRank } from '../../functions/shared/masteryRule.mjs';
import { WEEK_TIME_ZONE } from '../../functions/shared/weeklyPathGrade.mjs';
import {
  GOAL_IS_KEPT, GOAL_TIME_ZONE, LEVELS, aimedLevel, NO_SKILLS_YET, OWN_WORDS_ARE_READ, RESULT_WORDS, TEACHER_SEES_GOALS, WHEN_WORDS, WILL_CHOICES, WILL_WORDS,
  endOfGoalSetAt, goalRequest, lastDayLine, newGoalDayLine, saidNotNow, sayNotNow, skillChoices, targetChoices, weekLine,
} from '../../src/platform/student/studentGoalModel.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const at = (iso) => Date.parse(iso);
const NOW = at('2027-01-13T18:00:00Z');

let loader = null;
let Panel = null;
let mount = null;
before(async () => {
  loader = await startRerenderingLoader();
  Panel = (await loader.ssrLoadModule('/src/components/student/goals/MyGoalPanel.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); });

/* ---------------------------------------------------------- the tree */
// The shim leaves components undrawn: the panel's own small ones hold no state, so they are drawn by calling them.
const drawn = (node) => {
  if (Array.isArray(node)) return node.map(drawn);
  if (!node || typeof node !== 'object') return node;
  if (typeof node.type === 'function') return drawn(node.type(node.props));
  return { ...node, props: { ...node.props, children: drawn(node.props?.children) } };
};
const all = (node, match, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, match, found));
  else if (node && typeof node === 'object') {
    if (match(node)) found.push(node);
    all(node.props?.children, match, found);
  }
  return found;
};
const textOf = (node) => {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return node.type === 'br' ? ' ' : textOf(node.props?.children);
};
const settle = () => new Promise((resolve) => { setTimeout(resolve, 0); });

/* ------------------------------------------- a stand-in for the callables */
const profile = (estimate, { events = 5, independent = 1, dok = [1, 2] } = {}) => ({
  mastery: { estimate }, accumulator: { effectiveWeight: events }, dimensions: { eligibleGradeLevelEvents: events, independentSuccesses: independent, dokRepresented: dok },
});
const PROFILES = { 'A.3C': profile(62), 'A.5A': profile(65, { dok: [2, 3] }), 'A.2B': profile(30) };
const tries = (code, count, right) => Array.from({ length: count }, (_, index) => ({ codes: [code], correct: index < right, onOwn: true, source: 'assignment', occurredAt: NOW - index }));
const SUGGESTED = suggestGoals({ profiles: PROFILES, facts: [...tries('A.3C', 8, 5), ...tries('A.5A', 4, 2), ...tries('A.2B', 6, 1)] });
const goalFrom = (request, { studentId = 's1', now = NOW } = {}) => {
  const { ok, choice, message } = validateGoalInput(request);
  assert.ok(ok, message);
  return publicGoal({ id: 'g1', goal: buildGoalRecord({ studentId, classId: 'c1', choice, profiles: PROFILES, now }) });
};
const refusal = (code, message, details) => Object.assign(new Error(message), { code: `functions/${code}`, details });

const service = (over = {}) => {
  const calls = [];
  const answer = { active: null, past: [], ownWordsAllowed: false };
  const api = {
    calls, answer,
    fetchMyGoals: async () => { calls.push('get'); return { ...answer }; },
    fetchGoalSuggestions: async () => { calls.push('suggest'); return { ...SUGGESTED, hasActiveGoal: false }; },
    setMyGoal: async (request) => { calls.push(['set', request]); return goalFrom(request); },
  };
  for (const [name, run] of Object.entries(over)) api[name] = async (...args) => { calls.push(name === 'fetchMyGoals' ? 'get' : name === 'fetchGoalSuggestions' ? 'suggest' : ['set', ...args]); return run(...args); };
  return api;
};
const open = async (goals, props = {}) => {
  const warn = console.warn;
  console.warn = () => {};
  const view = mount(Panel, { studentId: 's1', goals, clock: () => NOW, onPractice: () => {}, ...props });
  await settle();
  console.warn = warn;
  const screen = {
    view,
    get tree() { return drawn(view.output); },
    get text() { return textOf(drawn(view.output)).replace(/\s+/g, ' ').trim(); },
    button: (name) => all(drawn(view.output), (node) => node.type === 'button' && textOf(node) === name)[0] || null,
    radios: () => all(drawn(view.output), (node) => node.type === 'label').filter((label) => all(label, (node) => node.props?.type === 'radio').length),
    pick: (words) => {
      const label = screen.radios().find((entry) => textOf(entry).includes(words));
      assert.ok(label, `the choice "${words}" is offered in: ${screen.text}`);
      all(label, (node) => node.props?.type === 'radio')[0].props.onChange();
    },
    press: async (name) => {
      const button = screen.button(name);
      assert.ok(button, `the button "${name}" is there in: ${screen.text}`);
      assert.notEqual(button.props.disabled, true, `"${name}" can be pressed`);
      const quiet = console.warn;
      console.warn = () => {};
      button.props.onClick();
      await settle();
      console.warn = quiet;
    },
  };
  return screen;
};
const toLastStep = async (screen, { skill = 'Move', target = 'Move up one level' } = {}) => {
  await screen.press('Set a goal');
  if (skill === 'Move') all(screen.radios()[0], (node) => node.props?.type === 'radio')[0].props.onChange();
  else screen.pick(skill);
  await screen.press('Next');
  screen.pick(target);
  await screen.press('Next');
};
const choosePlan = (screen) => { screen.pick(WHEN_WORDS.getOneWrong); screen.pick(WILL_WORDS.askMyTeacher); };

/* ------------------------------------------------------------- the words */
test('the panel\'s own copies are the platform\'s: the weeks\' time zone, and the levels in the mastery rule\'s order', () => {
  assert.equal(GOAL_TIME_ZONE, WEEK_TIME_ZONE);
  assert.deepEqual(LEVELS.map(masteryStatusRank), [0, 1, 2, 3, 4]);
  assert.deepEqual([...LEVELS].sort(), Object.values(MASTERY_STATUS).sort());
});

test('the day a new goal can be set is said in Central time, whatever the device\'s clock is set to, and is the server\'s own end', () => {
  const zone = process.env.TZ;
  try {
    for (const tz of ['America/Chicago', 'Asia/Tokyo', 'Pacific/Honolulu', 'UTC']) {
      process.env.TZ = tz;
      for (const set of ['2027-01-12T15:00:00Z', '2027-01-18T05:59:00Z']) {
        const { endsAt } = goalFrom({ standard: 'A.3C', kind: 'skill', target: 'oneLevel', plan: { when: PLAN_WHEN[0], will: PLAN_WILL[0] } }, { now: at(set) });
        assert.equal(endOfGoalSetAt(at(set)), endsAt, 'the server\'s own rule');
        assert.equal(newGoalDayLine(endsAt), 'You can set a new goal on Monday, February 8.', `${set} in ${tz}`);
        assert.equal(lastDayLine(endsAt), 'Last day: Sunday, February 7.', `${set} in ${tz}`);
      }
      // Monday January 18 at midnight in Central is the next one.
      assert.equal(newGoalDayLine(endOfGoalSetAt(at('2027-01-18T06:01:00Z'))), 'You can set a new goal on Monday, February 15.');
    }
  } finally {
    if (zone === undefined) delete process.env.TZ; else process.env.TZ = zone;
  }
});

test('every choice offered is one the server accepts, and "do my Corrections" is not offered, though its words are kept', () => {
  assert.deepEqual(Object.keys(WHEN_WORDS), [...PLAN_WHEN]);
  assert.deepEqual(Object.keys(WILL_WORDS), [...PLAN_WILL]);
  assert.deepEqual(PLAN_WILL.filter((will) => !WILL_CHOICES.includes(will)), ['doCorrections'], 'this screen cannot tell whether there are any');
  assert.match(WILL_WORDS.workedExampleBeforeNext, /on assignments/, 'the worked example is counted on assignments only');
});

test('Mastered is offered only where it can be reached, and once', () => {
  const [plain, hard] = ['A.3C', 'A.5A'].map((code) => skillChoices(SUGGESTED).find((entry) => entry.standard === code));
  assert.deepEqual(targetChoices(plain).map(({ target }) => target), [GOAL_TARGET.ONE_LEVEL]);
  assert.deepEqual(targetChoices(hard).map(({ target, label }) => [target, label]), [[GOAL_TARGET.ONE_LEVEL, 'Move up one level, to Secure'], [GOAL_TARGET.MASTERED, 'Reach Mastered']]);
  const secure = { ...plain, status: 'Secure' };
  assert.deepEqual(targetChoices({ ...secure, masteredReachable: true }).map(({ target, note }) => [target, note]), [[GOAL_TARGET.ONE_LEVEL, null]], 'one level up is Mastered: not offered twice');
  assert.match(targetChoices(secure)[0].note, /harder question/, 'and says what Mastered needs when none has been met');
  // The verdict's own rule: a goal with no level at its start could only be counted from Needs Attention up.
  assert.deepEqual(['Not Enough Evidence', 'Needs Attention', 'Developing', 'Secure'].map((status) => aimedLevel({ start: { status }, target: GOAL_TARGET.ONE_LEVEL })), ['Developing', 'Developing', 'Secure', 'Mastered']);
});

test('this week\'s tries are said as facts; every way a goal can end has words, and none is called a failure', () => {
  assert.equal(weekLine({ tries: 7, right: 5, onOwn: 4, withHelp: 1 }), 'This week: 7 tries, 5 right: 4 on your own, 1 with help.');
  assert.equal(weekLine({ tries: 1, right: 0, onOwn: 0, withHelp: 0 }), 'This week: 1 try, none right yet.');
  assert.equal(weekLine({ tries: 0, right: 0, onOwn: 0, withHelp: 0 }), 'This week: no tries on this skill yet.');
  assert.equal(weekLine(null), null);
  assert.deepEqual(Object.keys(RESULT_WORDS).sort(), Object.values(GOAL_STATUS).filter((status) => status !== GOAL_STATUS.ACTIVE).sort());
  assert.doesNotMatch(Object.values(RESULT_WORDS).join(' '), /fail/i);
});

test('"Not now" is kept for the week and for one student: the next student on the same device is still asked', () => {
  const kept = new Map();
  const storage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) };
  sayNotNow('s1', NOW, storage);
  assert.equal(saidNotNow('s1', NOW, storage), true);
  assert.equal(saidNotNow('s2', NOW, storage), false, 'another student');
  assert.equal(saidNotNow('s1', at('2027-01-18T05:59:00Z'), storage), true, 'to the end of Sunday');
  assert.equal(saidNotNow('s1', at('2027-01-18T06:01:00Z'), storage), false, 'and no longer');
  const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  sayNotNow('s1', NOW, blocked);
  assert.equal(saidNotNow('s1', NOW, blocked), false, 'blocked storage breaks nothing');
});

/* ------------------------------------------------------------- the panel */
test('before any goal: the student is told their teacher sees it; one read, and nothing else is asked for', async () => {
  const goals = service();
  const screen = await open(goals);
  assert.ok(screen.text.includes(TEACHER_SEES_GOALS));
  assert.equal(TEACHER_SEES_GOALS, 'Your teacher can see your goals and may use them to show how our class is learning.');
  assert.deepEqual(goals.calls, ['get']);
});

test('three steps, choices only: the lock is said on the first step and the last, the day on the last, and one goal is set', async () => {
  const goals = service();
  const screen = await open(goals);
  await screen.press('Set a goal');
  assert.deepEqual(goals.calls, ['get', 'suggest']);
  assert.ok(screen.text.includes(GOAL_IS_KEPT), 'on the first step');
  assert.equal(GOAL_IS_KEPT, "You keep this goal for 3 to 4 weeks. You can't change it once you set it.");
  assert.equal(screen.radios().length, SUGGESTED.skills.length + 1, 'only the skills the server offered');
  assert.equal(screen.button('Next').props.disabled, true, 'nothing chosen yet');
  screen.pick('8 tries, 5 right');
  await screen.press('Next');
  assert.equal(screen.button('Next').props.disabled, true);
  screen.pick('Move up one level, to Secure');
  await screen.press('Next');
  assert.ok(screen.text.includes(GOAL_IS_KEPT) && screen.text.includes('You can set a new goal on Monday, February 8.'), 'on the last step, with the day');
  assert.equal(screen.button('Set my goal').props.disabled, true, 'no plan yet');
  assert.equal(all(screen.tree, (node) => node.type === 'textarea' || node.props?.type === 'text').length, 0, 'nothing to type');
  choosePlan(screen);
  await screen.press('Set my goal');
  assert.deepEqual(goals.calls.slice(2), [['set', { standard: 'A.3C', kind: 'skill', target: 'oneLevel', plan: { when: 'getOneWrong', will: 'askMyTeacher' } }]]);
  assert.match(screen.text, /Started at Developing\. Now: Developing\. My goal: Secure\./);
  assert.match(screen.text, /My plan: When I get one wrong, I will use Ask my teacher\./);
  assert.match(screen.text, /Last day: Sunday, February 7\. You can set a new goal on Monday, February 8\./);
  assert.equal(screen.button('Set a goal'), null, 'one goal at a time');
});

test('changing the skill clears how far: "Reach Mastered" chosen for one skill is never carried to another', async () => {
  const goals = service();
  const screen = await open(goals);
  await screen.press('Set a goal');
  screen.pick('4 tries, 2 right');
  await screen.press('Next');
  screen.pick('Reach Mastered');
  await screen.press('Back');
  screen.pick('8 tries, 5 right');
  await screen.press('Next');
  assert.equal(screen.button('Next').props.disabled, true, 'how far is asked again');
  assert.equal(all(screen.tree, (node) => node.props?.type === 'radio' && node.props.checked).length, 0);
  assert.equal(screen.text.includes('Reach Mastered'), false, 'and this skill cannot reach it');
});

test('the panel is one student\'s: another student gets a panel of their own, with nothing of the first\'s in it', async () => {
  const { GoalPanelSlot } = await loader.ssrLoadModule('/src/components/student/goals/goalPanelSlot.js');
  assert.deepEqual(['s1', 's2'].map((studentId) => GoalPanelSlot({ studentId }).props.key), ['s1', 's2']);
});

test('Set pressed twice before the screen answers makes one goal', async () => {
  let release;
  const goals = service({ setMyGoal: (request) => new Promise((resolve) => { release = () => resolve(goalFrom(request)); }) });
  const screen = await open(goals);
  await toLastStep(screen);
  choosePlan(screen);
  const { onClick } = screen.button('Set my goal').props;
  onClick();
  onClick();
  assert.equal(screen.button('Setting your goal…').props.disabled, true);
  onClick();
  release();
  await settle();
  assert.equal(goals.calls.filter((call) => call[0] === 'set').length, 1);
  assert.match(screen.text, /Last day:/);
});

test('a set that is refused says the server\'s words, keeps the choices, and asks once whether a goal was set, never again', async () => {
  const words = 'Choose a skill you have worked on recently.';
  const goals = service({ setMyGoal: async () => { throw refusal('invalid-argument', words); } });
  const screen = await open(goals);
  await toLastStep(screen);
  choosePlan(screen);
  await screen.press('Set my goal');
  await settle();
  assert.ok(screen.text.includes(words));
  assert.deepEqual(goals.calls.map((call) => (Array.isArray(call) ? call[0] : call)), ['get', 'suggest', 'set', 'get']);
  assert.notEqual(screen.button('Set my goal').props.disabled, true, 'the choices are still there');
});

test('a set whose answer was lost shows the goal that was set, and does not set it again', async () => {
  let stored = null;
  const goals = service({
    fetchMyGoals: async () => ({ active: stored, past: [], ownWordsAllowed: false }),
    setMyGoal: async (request) => { stored = goalFrom(request); throw refusal('unavailable', 'unavailable'); },
  });
  const screen = await open(goals);
  await toLastStep(screen);
  choosePlan(screen);
  await screen.press('Set my goal');
  assert.match(screen.text, /My plan: When I get one wrong/);
  assert.equal(all(screen.tree, (node) => node.props?.role === 'alert').length, 0);
  assert.equal(goals.calls.filter((call) => call[0] === 'set').length, 1);
});

test('a district without goals: nothing is drawn; a class without them is told so, with nothing to press; a dropped connection offers Try again and waits', async () => {
  const none = await open(service({ fetchMyGoals: async () => null }));
  assert.equal(none.view.output, null);

  const words = 'Goals are not available for your class yet.';
  const refused = await open(service({ fetchMyGoals: async () => { throw refusal('failed-precondition', words); } }));
  assert.ok(refused.text.includes(words));
  assert.equal(all(refused.tree, (node) => node.type === 'button').length, 0);

  let up = false;
  const dropped = service({ fetchMyGoals: async () => { if (!up) throw refusal('internal', 'internal'); return { active: null, past: [] }; } });
  const screen = await open(dropped);
  await settle();
  await settle();
  assert.match(screen.text, /Can't reach MathMaster/);
  assert.deepEqual(dropped.calls, ['get'], 'it does not try again by itself');
  up = true;
  await screen.press('Try again');
  assert.deepEqual(dropped.calls, ['get', 'get']);
  assert.ok(screen.button('Set a goal'));
});

test('no skill to suggest, or suggestions that did not come: a plain message, and the offer stays', async () => {
  const empty = await open(service({ fetchGoalSuggestions: async () => ({ skills: [], keepMissing: null }) }));
  await empty.press('Set a goal');
  assert.ok(empty.text.includes(NO_SKILLS_YET) && empty.button('Set a goal'));
  const failed = service({ fetchGoalSuggestions: async () => { throw refusal('internal', 'internal'); } });
  const screen = await open(failed);
  await screen.press('Set a goal');
  await settle();
  assert.match(screen.text, /Can't reach MathMaster/);
  assert.deepEqual(failed.calls, ['get', 'suggest'], 'asked once');
  assert.ok(screen.button('Set a goal'));
});

test('typed words: a box only where the district turned them on, and never sent where it did not', async () => {
  const goals = service();
  goals.answer.ownWordsAllowed = true;
  const screen = await open(goals);
  await toLastStep(screen);
  const [box] = all(screen.tree, (node) => node.type === 'textarea');
  assert.equal(box.props.maxLength, 140);
  // The owner's sentence (Q232), word for word, on the screen and tied to the box for a screen reader.
  assert.equal(OWN_WORDS_ARE_READ, 'Your teacher can read this. Your parent or your school can ask to see it too. If something is worrying you, talk to your teacher or school counselor; this box is not watched all the time.');
  const [note, ...others] = all(screen.tree, (node) => node.props?.id === box.props['aria-describedby']);
  assert.deepEqual([note && textOf(note), others.length], [OWN_WORDS_ARE_READ, 0]);
  const without = await open(service());
  await toLastStep(without);
  assert.deepEqual([all(without.tree, (node) => node.type === 'textarea').length, without.text.includes(OWN_WORDS_ARE_READ)], [0, false], 'no box, no sentence');
  const chosen = { skill: { standard: 'A.3C', kind: 'skill' }, target: 'oneLevel', when: 'feelStuck', will: 'askMyTeacher', ownWords: ' mine ' };
  assert.equal(goalRequest(chosen, { ownWordsAllowed: true }).ownWords, 'mine');
  assert.equal('ownWords' in goalRequest(chosen), false);
});

test('every box a student can type in, in the goals screens, has the owner\'s sentence beside it', () => {
  const folder = path.join(repoRoot, 'src/components/student/goals');
  const boxes = readdirSync(folder).flatMap((file) => [...readFileSync(path.join(folder, file), 'utf8').matchAll(/<textarea\b[^>]*|<input\b(?![^>]*type="(?:radio|checkbox)")[^>]*|contentEditable/g)].map(([tag]) => [file, tag]));
  assert.equal(boxes.length, 1, 'a new box is a reviewed edit here');
  for (const [file, tag] of boxes) assert.match(tag, /aria-describedby="my-goal-own-words-note"/, file);
});

test('"Not now" puts the offer away and leaves a way back, which says the teacher sentence again', async () => {
  const goals = service();
  const screen = await open(goals);
  await screen.press('Not now');
  assert.equal(screen.text, 'My goalSet a goal');
  await screen.press('Set a goal');
  assert.ok(screen.text.includes(TEACHER_SEES_GOALS));
  assert.deepEqual(goals.calls, ['get'], 'nothing asked of the server');
});

test('a running goal shows its level now, the week and practice; ended goals are listed with how they ended', async () => {
  const running = { ...goalFrom({ standard: 'A.3C', kind: 'skill', target: 'oneLevel', plan: { when: 'feelStuck', will: 'extraPathSession' } }), now: { status: 'Secure' }, week: { tries: 3, right: 2, onOwn: 2, withHelp: 0 } };
  const ended = (id, status) => ({ ...running, id, status, startsAt: at('2026-10-05T15:00:00Z'), endsAt: at('2026-10-26T05:00:00Z') });
  const practised = [];
  const goals = service({ fetchMyGoals: async () => ({ active: running, past: [ended('p1', 'reached'), ended('p2', 'movedUp'), ended('p3', 'notYet'), ended('p4', 'switched')] }) });
  const screen = await open(goals, { onPractice: (code) => practised.push(code) });
  assert.match(screen.text, /Started at Developing\. Now: Secure\. My goal: Secure\./);
  assert.match(screen.text, /This week: 3 tries, 2 right: 2 on your own, 0 with help\./);
  for (const words of Object.values(RESULT_WORDS)) assert.ok(screen.text.includes(`: ${words}.`), words);
  assert.match(screen.text, /October 5 to October 25, 2026\./);
  assert.doesNotMatch(screen.text, /%|estimate|61|62/, 'no number behind a level');
  await screen.press('Practice this skill');
  assert.deepEqual(practised, ['A.3C']);
  assert.deepEqual(goals.calls, ['get']);
});
