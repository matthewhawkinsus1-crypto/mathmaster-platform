/*
 * "YOUR NEXT STEPS", AS A STUDENT READS THEM.
 *
 * "My TEAMS grade" said what was lowering a grade and gave every low grade a
 * button. It did not say which work to do first, how far the grade could
 * still go, or what a make-up that raises two grades would really do. And a
 * what-if could only be typed grade by grade.
 *
 * The server now answers all of that with the grades (getMyTeamsGrades,
 * functions/shared/myTeamsMoves.mjs): the steps (each a piece of WORK, with
 * every grade it raises), three orders of them, the best average still
 * reachable, the steps to the next grade up, and the sandbox's warning. This
 * turns that part of one class's answer into what the screen draws.
 *
 * IT COMPUTES NO GRADE AND DECIDES NOTHING. Every number is the server's: a
 * step's gain, its cap, the best average, a goal's steps, each range. The
 * order of the steps is the server's list for the path the student chose.
 * The only arithmetic here rounds a gain for reading and turns a grade's
 * range into the 0-to-100 score a piece of work is typed in.
 *
 * It loads with the Grades screen, never with Home.
 *
 * Pure: no React, no Firestore, no clock of its own.
 */

import { TEAMS_MAKEUP_KIND } from './myTeamsGrades.js';
import { impactWords, whatIfNumber } from './teamsGradebookModel.js';
import { formatWhenDateKey } from './studentWhen.js';
import { RECOVERY_NAME } from './studentWords.js';
import { closingSoonWords } from './teamsProgressMemory.js';

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const finite = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

/** The orders a student can choose between. The first is where the list opens. */
export const TEAMS_PATH = Object.freeze({ IMPACT: 'impact', FAST: 'fast', SOON: 'soon' });
export const TEAMS_PATH_WORDS = Object.freeze({
  [TEAMS_PATH.IMPACT]: 'Biggest boost',
  [TEAMS_PATH.FAST]: 'Quickest',
  [TEAMS_PATH.SOON]: 'Closing soon',
});
/** What each order means, said under the choice. */
export const TEAMS_PATH_EXPLAINED = Object.freeze({
  [TEAMS_PATH.IMPACT]: 'The work that can raise your grade the most is first.',
  [TEAMS_PATH.FAST]: 'The shortest work is first.',
  [TEAMS_PATH.SOON]: 'The work that closes soonest is first.',
});

/** How many steps are shown before "Show more". */
export const TEAMS_STEPS_SHOWN = 3;

const EFFORT_WORDS = Object.freeze({ 1: 'Quick', 2: 'Medium', 3: 'Long' });
/*
 * A LATE PASS STEP (Late Pass plan, phase 5): "Use a Late Pass on Lesson 4.3:
 * up to +3". The server offers it only where the use's own rules allow a pass
 * now and it is one of the biggest gains (functions/shared/myTeamsLatePass.mjs).
 * Its one button opens the Late Pass confirm dialog for that lesson: nothing
 * is spent until the student presses "Use my Late Pass" there.
 */
export const TEAMS_LATE_PASS_KIND = 'latePass';
const STEP_KINDS = new Set(['assignment', TEAMS_MAKEUP_KIND.RECOVERY, TEAMS_MAKEUP_KIND.RETEST, TEAMS_LATE_PASS_KIND]);
const OPEN_WORDS = Object.freeze({
  assignment: 'Open this work',
  [TEAMS_MAKEUP_KIND.RECOVERY]: 'Go to Recovery',
  [TEAMS_MAKEUP_KIND.RETEST]: 'Go to the retest',
  [TEAMS_LATE_PASS_KIND]: 'Use a Late Pass',
});
const SECTION_NAMES = Object.freeze({ classwork: 'Classwork', practice: 'Practice' });

const raiseOf = (raw) => {
  const key = clean(raw?.key);
  const from = finite(raw?.from);
  const to = finite(raw?.to);
  const max = finite(raw?.max);
  if (!key || from === null || to === null || max === null || max <= 0 || to < from) return null;
  return { key, name: clean(raw.name) || 'Assignment', from, to, max };
};

const needsOf = (raw) => {
  const more = finite(raw?.more);
  const of = list(raw?.of).map(clean).filter(Boolean);
  return more !== null && more >= 1 && of.length ? { more: Math.floor(more), of } : null;
};

const moveOf = (raw) => {
  const key = clean(raw?.key);
  const kind = clean(raw?.kind);
  const assignmentId = clean(raw?.open?.assignmentId);
  const raises = list(raw?.raises).map(raiseOf).filter(Boolean);
  if (!isObject(raw) || !key || !STEP_KINDS.has(kind) || !assignmentId || !raises.length) return null;
  const section = clean(raw.open.section) || null;
  return {
    key,
    kind,
    label: (kind === TEAMS_MAKEUP_KIND.RECOVERY && RECOVERY_NAME[section]) || clean(raw.label) || 'Assignment',
    open: { assignmentId, section, kind },
    raises,
    cap: finite(raw.cap),
    gain: Math.max(0, finite(raw.gain) ?? 0),
    closes: clean(raw.closes) || null,
    effort: EFFORT_WORDS[raw.effort] ? raw.effort : 3,
    unlocks: list(raw.unlocks).map(clean).filter(Boolean),
    unlockGain: Math.max(0, finite(raw.unlockGain) ?? 0),
    ...(raw.extraCredit === true ? { extraCredit: true } : {}),
    // A make-up with several options (phase 3): how many more, of which.
    needs: needsOf(raw.needs),
    latePass: kind === TEAMS_LATE_PASS_KIND ? {
      passesHeld: Math.max(0, Math.floor(finite(raw.latePass?.passesHeld) ?? 0)),
      reopens: list(raw.latePass?.reopens).map(clean).filter((role) => SECTION_NAMES[role]),
      windowEndsWords: clean(raw.latePass?.windowEndsWords) || null,
      // The passes end before 24 hours are up: the window is that much shorter.
      windowCutShort: raw.latePass?.windowCutShort === true,
      recoveryMayOpen: raw.latePass?.recoveryMayOpen === true,
      ...(globalThis.__LATE_PASS_CHOICES__ ? { windowHours: finite(raw.latePass?.windowHours) ?? 24 } : null),
    } : null,
  };
};

const whole = (value) => Math.max(0, Math.floor(finite(value) ?? 0));
// "With your passes" (owner 2026-12-05), as the server sent it; null unless
// it is higher than "best" (the server sends it only then; a stale or
// malformed one is not drawn).
const passesOf = (raw, best) => {
  if (!isObject(raw) || finite(raw.best) === null || !(raw.best > best)) return null;
  const uses = list(raw.uses).map((use) => ({
    label: clean(use?.label) || 'an assignment',
    latePass: use?.latePass === true,
    practicePass: use?.practicePass === true,
  })).filter((use) => use.latePass || use.practicePass);
  if (!uses.length) return null;
  return { best: raw.best, uses, buy: whole(raw.buy) };
};
// How many passes a goal needs, in words: "1 Late Pass", "1 Late Pass and 1 Practice Pass".
const passCountWords = ({ latePasses = 0, practicePasses = 0 } = {}) => [
  latePasses ? `${latePasses} Late ${latePasses === 1 ? 'Pass' : 'Passes'}` : null,
  practicePasses ? `${practicePasses} Practice ${practicePasses === 1 ? 'Pass' : 'Passes'}` : null,
].filter(Boolean).join(' and ');

/** The server's next steps for one class, with anything malformed dropped. */
export const readTeamsNextSteps = (next) => {
  const moves = list(next?.moves).map(moveOf).filter(Boolean);
  const known = new Set(moves.map((move) => move.key));
  const inOrder = (keys) => list(keys).map(clean).filter((key) => known.has(key));
  const paths = Object.fromEntries(Object.values(TEAMS_PATH).map((path) => {
    const ordered = inOrder(next?.paths?.[path]);
    // A step the server left out of a path still has its place at the end.
    return [path, [...ordered, ...moves.map((move) => move.key).filter((key) => !ordered.includes(key))]];
  }));
  const possible = isObject(next?.possible) && next.possible.shown === true && finite(next.possible.best) !== null
    ? { best: next.possible.best, askTeacher: Math.max(0, Math.floor(finite(next.possible.askTeacher) ?? 0)), withPasses: passesOf(next.possible.withPasses, next.possible.best) }
    : null;
  const goals = list(next?.goals).map((goal) => {
    const target = finite(goal?.target);
    if (target === null) return null;
    const steps = inOrder(goal.steps);
    // How many of the teacher's own coming assignments the goal also needs.
    const withOther = Math.max(0, Math.floor(finite(goal.withOther) ?? 0));
    // Reachable only with something to point at: every step it names is on
    // the screen, and there is a step or the teacher's work to do.
    const complete = steps.length === list(goal.steps).length && (steps.length > 0 || withOther > 0);
    const passes = isObject(goal.withPasses) ? { latePasses: whole(goal.withPasses.latePasses), practicePasses: whole(goal.withPasses.practicePasses) } : null;
    return {
      target, reachable: goal.reachable === true && complete, steps, withOther, reaches: finite(goal.reaches),
      // Out of reach with the open work, reached with this many passes.
      withPasses: passes && (passes.latePasses || passes.practicePasses) ? passes : null,
    };
  }).filter(Boolean);
  return {
    moves,
    paths,
    possible,
    goals,
    // As given: never rewritten here.
    sandboxWarning: typeof next?.sandboxWarning === 'string' && clean(next.sandboxWarning) ? next.sandboxWarning : null,
  };
};

const points = (value) => whatIfNumber(value);
const namesOf = (names) => (names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

// A Late Pass step, in words: "Use a Late Pass on Lesson 4.3", "Up to +3 on
// your average". Every number is the server's; the gain is only rounded.
const latePassStepView = (move, { now }) => {
  const points = Math.round(move.gain);
  const { passesHeld, reopens, windowEndsWords, windowCutShort, recoveryMayOpen } = move.latePass;
  const opens = reopens.map((role) => SECTION_NAMES[role]);
  const notes = [
    opens.length && windowCutShort && windowEndsWords
      ? `Reopens ${opens.join(' and ')} until ${windowEndsWords}. That is less than ${globalThis.__LATE_PASS_CHOICES__ ? move.latePass.windowHours : 24} hours: your Late Passes end with the marking period. Finish it and it counts as on time.`
      : null,
    opens.length && !(windowCutShort && windowEndsWords)
      ? `Reopens ${opens.join(' and ')} for ${globalThis.__LATE_PASS_CHOICES__ ? move.latePass.windowHours : 24} hours${windowEndsWords ? `, until ${windowEndsWords}` : ''}. Finish it and it counts as on time.`
      : null,
    recoveryMayOpen ? 'Doing the Practice can unlock its Recovery too.' : null,
    passesHeld ? `You have ${passesHeld} Late ${passesHeld === 1 ? 'Pass' : 'Passes'}. Each one can be used once.` : null,
  ].filter(Boolean);
  return {
    key: move.key,
    kind: move.kind,
    label: `Use a Late Pass on ${move.label}`,
    gainLabel: points >= 1 ? `Up to +${points} on your average` : null,
    effortLabel: EFFORT_WORDS[move.effort],
    closesLabel: move.closes ? `Your Late Passes end ${formatWhenDateKey(move.closes, { now })}` : null,
    urgentLabel: null,
    notes,
    action: { id: 'latePass', label: OPEN_WORDS[TEAMS_LATE_PASS_KIND], ariaLabel: `Use a Late Pass on ${move.label}`, target: { ...move.open, title: move.label }, primary: true },
  };
};

// One step, in words. Nothing here is worked out but the rounding of a gain.
const stepView = (move, byKey, { now }) => {
  if (move.kind === TEAMS_LATE_PASS_KIND) return latePassStepView(move, { now });
  const gain = impactWords(move.gain);
  const opened = move.unlocks.map((key) => byKey.get(key)?.label).filter(Boolean);
  const others = move.raises.filter((raise) => raise.name !== move.label);
  const notes = [];
  if (move.needs) {
    // SEVERAL OPTIONS: the step is the set. "Finish 1 more of these to raise
    // Quiz 3 (up to 70): Practice A or Practice B."
    const { more, of } = move.needs;
    const choices = more === 1 ? (of.length <= 2 ? of.join(' or ') : `${of.slice(0, -1).join(', ')} or ${of.at(-1)}`) : of.join(', ');
    notes.push(`Finish ${more} more of these to raise ${namesOf(move.raises.map((raise) => raise.name))}${move.cap !== null ? ` (up to ${points(move.cap)})` : ''}: ${choices}.`);
  } else if (move.kind === 'assignment' && others.length) {
    // A make-up that raises grades other than its own: which, and how far.
    notes.push(`Raises ${others.length === 1 ? 'your grade on' : `${others.length} grades:`} ${namesOf(others.map((raise) => raise.name))}.`);
  }
  if (move.extraCredit) notes.push('Extra credit. It can only help your grade.');
  if (move.cap !== null && !move.needs) notes.push(`The most it can give is ${points(move.cap)}.`);
  if (opened.length) notes.push(`Doing this can open ${namesOf(opened)}.`);
  if (move.kind === TEAMS_MAKEUP_KIND.RECOVERY) notes.push('Practice opens a Recovery. If it is locked, it will say what to do.');
  return {
    key: move.key,
    kind: move.kind,
    label: move.label,
    gainLabel: gain ? `Could add up to ${gain}` : null,
    effortLabel: EFFORT_WORDS[move.effort],
    closesLabel: move.closes ? `Closes ${formatWhenDateKey(move.closes, { now })}` : null,
    // "Closes today" or "Closes tomorrow", said in place of the date; null on any other day.
    urgentLabel: closingSoonWords(move.closes, { now }),
    notes,
    action: { id: 'step', label: OPEN_WORDS[move.kind], target: move.open, primary: true },
  };
};

/*
 * "WITH YOUR PASSES", in words a 9th grader reads in one go:
 *   line  "With your passes: 81"
 *   how   "Use your Late Passes on Lesson 4.3 and Lesson 4.5 and finish the work."
 *   buy   "You have enough Class Points for 1 Practice Pass."
 * Nothing about unused passes turning into points (owner 2026-12-05).
 */
const passesView = ({ best, uses, buy }) => {
  const late = uses.filter((use) => use.latePass && !use.practicePass).map((use) => use.label);
  const practice = uses.filter((use) => use.practicePass && !use.latePass).map((use) => use.label);
  const both = uses.filter((use) => use.latePass && use.practicePass).map((use) => use.label);
  const parts = [
    late.length ? `${late.length === 1 ? 'a Late Pass' : 'your Late Passes'} on ${namesOf(late)}` : null,
    practice.length ? `${practice.length === 1 ? 'a Practice Pass' : 'Practice Passes'} on ${namesOf(practice)}` : null,
    both.length ? `a Late Pass and a Practice Pass on ${namesOf(both)}` : null,
  ].filter(Boolean);
  const reopens = late.length > 0 || both.length > 0;
  const how = `Use ${namesOf(parts)}${reopens ? (parts.length === 1 ? ' and finish the work.' : '. Finish the work a Late Pass reopens.') : '.'}`;
  return {
    line: `With your passes: ${best}`,
    how,
    buy: buy ? `You have enough Class Points for ${buy} Practice ${buy === 1 ? 'Pass' : 'Passes'}.` : null,
  };
};

/**
 * One class's next steps, as the screen draws them; null when the server
 * sent nothing to draw (no steps and no "best").
 *
 * @param {object} classGrades  one entry of normalizeMyTeamsGrades(...).classes
 */
export const buildTeamsNextSteps = (classGrades, { now = new Date() } = {}) => {
  const read = readTeamsNextSteps(classGrades?.next);
  if (!read.moves.length && !read.possible) return null;
  const byKey = new Map(read.moves.map((move) => [move.key, move]));
  const views = new Map(read.moves.map((move) => [move.key, stepView(move, byKey, { now })]));
  const hasLatePass = read.moves.some((move) => move.kind === TEAMS_LATE_PASS_KIND);
  const average = finite(classGrades?.average);
  const passes = read.possible?.withPasses || null;
  const best = read.possible ? {
    text: String(read.possible.best),
    // With a second number, the first says what it counts.
    line: passes
      ? `Best with open work: ${read.possible.best}`
      : average !== null && read.possible.best <= average
        ? `The most you can reach from here is ${read.possible.best}.`
        : `You can still reach ${read.possible.best}.`,
    passes: passes ? passesView(passes) : null,
    explained: 'That is with full marks on every step below. A make-up or second try only counts up to its limit.',
    askTeacher: read.possible.askTeacher
      ? `${read.possible.askTeacher} missing ${read.possible.askTeacher === 1 ? 'grade is' : 'grades are'} not in this number. Ask your teacher how to make ${read.possible.askTeacher === 1 ? 'it' : 'them'} up.`
      : null,
  } : null;
  return {
    classId: classGrades.classId,
    best,
    paths: Object.values(TEAMS_PATH).map((id) => ({ id, label: TEAMS_PATH_WORDS[id], explained: TEAMS_PATH_EXPLAINED[id] })),
    defaultPath: TEAMS_PATH.IMPACT,
    hasSteps: read.moves.length > 0,
    /** The steps in the server's order for a path. */
    stepsFor: (path) => (read.paths[path] || read.paths[TEAMS_PATH.IMPACT]).map((key) => views.get(key)),
    goals: read.goals.map((goal) => (goal.reachable
      ? {
        target: goal.target,
        reachable: true,
        line: goal.steps.length ? `Get to ${goal.target}: ${goal.steps.length} ${goal.steps.length === 1 ? 'step' : 'steps'}` : `Get to ${goal.target}`,
        steps: goal.steps.map((key) => views.get(key).label),
        note: goal.withOther
          // The steps alone are not enough: it also takes work the teacher has not graded yet.
          ? 'This is possible, not promised. It also needs full marks on the coming work your teacher grades.'
          : 'This is possible, not promised. It needs full marks on each step.',
      }
      : {
        target: goal.target,
        reachable: false,
        line: goal.reaches === null
          ? `${goal.target} is out of reach with the work that is open now.`
          : `${goal.target} is out of reach with the work that is open now. The most you can reach is ${goal.reaches}.`,
        steps: [],
        // The goals count only work that is open now (a pass is a choice, plan
        // Q7). When the list offers a Late Pass, say it can reach further.
        note: hasLatePass
          ? 'A Late Pass can reopen closed work and add more: see your next steps. Or talk to your teacher about other ways to raise your grade.'
          : 'Talk to your teacher about other ways to raise your grade.',
      })).map((view, index) => {
      // Out of reach with the open work, reached with passes: "Reach 70 with 1 Late Pass".
      const goal = read.goals[index];
      if (view.reachable || !goal.withPasses || !passes) return view;
      return {
        ...view,
        withPasses: true,
        line: `Reach ${goal.target} with ${passCountWords(goal.withPasses)}`,
        note: goal.withPasses.latePasses
          ? 'This is possible, not promised. It needs full marks on your open work and on the work your Late Passes reopen.'
          : 'This is possible, not promised. It needs full marks on your open work.',
      };
    }),
  };
};

/*
 * THE WHAT-IF, BY PIECE OF WORK.
 *
 * A box is a piece of work (a step) or, for a grade no step moves, the grade
 * itself. A step's box takes the score on that work, 0 to 100; the server
 * gives it to every grade the work raises and holds each to its own limit,
 * so 95 on a make-up that stops at 70 is 70 on each grade. The box says so.
 */
export const TEAMS_BOX = Object.freeze({ WORK: 'work', GRADE: 'grade' });

const workBox = (move) => {
  const names = move.raises.map((raise) => raise.name);
  const limit = move.cap !== null ? ` ${move.raises.length > 1 ? 'Each grade' : 'It'} can go up to ${points(move.cap)}.` : '';
  return {
    id: `work:${move.key}`,
    kind: TEAMS_BOX.WORK,
    key: move.key,
    label: move.label,
    min: 0,
    max: 100,
    hint: move.needs
      // Several options: the number is the score on EACH make-up still to
      // finish; the server puts it with the ones done, as the rule does
      // (myTeamsGrades.mjs, makeupSet), and holds it to what the sync sends.
      ? `Type the score you expect on each of these make-ups you still finish, 0 to 100. It is counted with the ones you have done, the way your teacher's rule counts them, and changes ${namesOf(names)}.${limit}`
      : `Type your score on this work, 0 to 100.${move.raises.length > 1 || names[0] !== move.label ? ` It changes ${namesOf(names)}.` : ''}${limit}`,
  };
};

const gradeBox = (item, range) => ({
  id: `grade:${item.key}`,
  kind: TEAMS_BOX.GRADE,
  key: item.key,
  label: item.name,
  min: range.min,
  max: range.max,
  hint: range.min === range.max ? `This can only be ${points(range.min)}.` : `You can type ${points(range.min)} to ${points(range.max)}.`,
});

/**
 * The boxes of the realistic what-if: every step, then every grade with a
 * range that no step moves (a teacher's own coming assignment).
 */
export const realisticBoxes = (classGrades) => {
  const read = readTeamsNextSteps(classGrades?.next);
  // A Late Pass step has no box: the realistic what-if counts only what is
  // open without spending a pass (plan Q7), and the server's what-if knows
  // no Late Pass step.
  const free = read.moves.filter((move) => move.kind !== TEAMS_LATE_PASS_KIND);
  const moved = new Set(free.flatMap((move) => move.raises.map((raise) => raise.key)));
  const order = read.paths[TEAMS_PATH.IMPACT].map((key) => free.find((move) => move.key === key)).filter(Boolean);
  return [
    ...order.map(workBox),
    ...list(classGrades?.items).filter((item) => item.whatIf && !moved.has(item.key)).map((item) => gradeBox(item, item.whatIf)),
  ];
};

/** The boxes of the sandbox: every grade the server gave a sandbox range. */
export const sandboxBoxes = (classGrades) => list(classGrades?.items)
  .filter((item) => item.sandbox)
  .map((item) => ({ ...gradeBox(item, item.sandbox), now: typeof item.score === 'number' ? `Now: ${points(item.score)}` : null }));

const readBox = (box, text) => {
  const typed = clean(text);
  if (!typed) return { empty: true };
  const value = Number(typed);
  if (!Number.isFinite(value)) return { error: 'Type a number.' };
  if (value < box.min || value > box.max) {
    return { error: box.min === box.max ? `This can only be ${points(box.min)}.` : `Type a number from ${points(box.min)} to ${points(box.max)}.` };
  }
  return { value };
};

/**
 * What to send: `{ request: { classId, scores, moves, sandbox }, errors, ready }`.
 * `entries` is { [box id]: typed text }. Ready when at least one score is
 * typed and none is out of its box's range. A score out of range is not sent.
 */
export const buildStepsWhatIfRequest = (classId, boxes, entries = {}, { sandbox = false } = {}) => {
  const scores = {};
  const moves = {};
  const errors = {};
  list(boxes).forEach((box) => {
    const read = readBox(box, entries?.[box.id]);
    if (read.error) errors[box.id] = read.error;
    else if (!read.empty) (box.kind === TEAMS_BOX.WORK ? moves : scores)[box.key] = read.value;
  });
  const typed = Object.keys(scores).length + Object.keys(moves).length;
  return {
    request: { classId, scores, moves, ...(sandbox ? { sandbox: true } : null) },
    errors,
    ready: typed > 0 && Object.keys(errors).length === 0,
  };
};

/** The server's answer for this class, in words; null when it sent none. */
export const describeStepsWhatIfAnswer = (answer, classId, { sandbox = false } = {}) => {
  const result = list(answer?.classes).find((entry) => entry.classId === classId)?.whatIf || null;
  if (!result) return null;
  // A sandbox question is only ever answered as pretend.
  if (sandbox !== (result.sandbox === true)) return null;
  if (result.average === null) return { line: 'There is no estimate for those scores right now.', second: null, disclaimer: result.disclaimer, pretend: sandbox };
  if (sandbox) {
    return {
      line: `Pretend average: ${result.average}.`,
      second: result.realistic === null || result.realistic === undefined
        ? 'None of these scores can still be earned.'
        : `With what you can still earn: ${result.realistic}.`,
      disclaimer: result.disclaimer,
      pretend: true,
    };
  }
  return { line: `With those scores, your average would be ${result.average}.`, second: null, disclaimer: result.disclaimer, pretend: false };
};
