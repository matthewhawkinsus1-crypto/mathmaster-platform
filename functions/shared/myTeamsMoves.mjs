// A STUDENT'S NEXT STEPS (owner 2026-12-04).
//
// "Recommend the assignments that lead to the most possible point gain ...
//  let the student choose which path: fast assignments, or the greatest impact
//  on my grade ... if there are ties, the ones with shorter windows or that
//  lead to other opportunities."
//
// A STEP IS A PIECE OF WORK, NOT A GRADE. One make-up can raise two TEAMS
// grades; one open lesson is one grade. So the grades a student can still
// move (myTeamsGrades.mjs hands them in as `reaches`, each with the floor it
// has and the ceiling the server's own rules allow) are gathered by the work
// that moves them, and each step's gain is worked out with all of its grades
// moved together.
//
// NOTHING HERE DECIDES WHAT IS POSSIBLE. Every ceiling arrives from
// myTeamsGrades.mjs (the cap of a make-up rule, a Recovery, a retest; closed
// work has none), and every average is that module's own sum (`averageWith`).
// This only gathers, measures and orders.
//
// Pure: no Firestore, no clock.

const text = (value) => String(value ?? '').trim();
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

export const TEAMS_MOVE_KINDS = Object.freeze({
  // Do the assignment (or a section of it). It may also be a make-up.
  WORK: 'assignment',
  // A Warm-Up or DOL second try. Practice opens it.
  RECOVERY: 'recovery',
  RETEST: 'retest',
});

/** The paths a student can choose between (owner 2026-12-04). */
export const TEAMS_MOVE_PATHS = Object.freeze({ IMPACT: 'impact', FAST: 'fast', SOON: 'soon' });

/** How long a step takes, roughly. Smaller is quicker. */
export const TEAMS_MOVE_EFFORT = Object.freeze({ SHORT: 1, MEDIUM: 2, LONG: 3 });

/** The averages a student may aim for: passing, then each letter up. */
export const TEAMS_GOALS = Object.freeze([70, 80, 90]);

/** This many steps are answered (and any more a goal names): a longer list is not a plan. */
export const TEAMS_MOVE_LIMIT = 12;

/** One piece of work: `assignment|<assignmentId>|<section>`. */
export const teamsMoveKey = (kind, work = {}) => `${text(kind)}|${text(work?.assignmentId)}|${text(work?.section)}`;

/*
 * How long a step takes. A rough answer from what kind of work it is, with no
 * read of the assignment:
 *   short   a Warm-Up or an exit ticket (DOL): a few questions
 *   medium  Practice; a Recovery, which may need some Practice first
 *   long    Classwork, a whole assignment, a test, a retest
 */
export const teamsMoveEffort = ({ kind, work = {}, category = '' } = {}) => {
  const section = text(work?.section);
  if (kind === TEAMS_MOVE_KINDS.RETEST || text(category) === 'Test') return TEAMS_MOVE_EFFORT.LONG;
  if (kind === TEAMS_MOVE_KINDS.RECOVERY) return TEAMS_MOVE_EFFORT.MEDIUM;
  if (section === 'warmup' || section === 'dol') return TEAMS_MOVE_EFFORT.SHORT;
  if (section === 'practice') return TEAMS_MOVE_EFFORT.MEDIUM;
  return TEAMS_MOVE_EFFORT.LONG;
};

// Gains closer than this are a tie: the student could not tell them apart.
const TIE = 0.05;
const gainRank = (value) => Math.round(value / TIE);
// A step with no closing date sorts after every step that has one.
const closesRank = (move) => move.closes || '9999-99-99';

const byImpact = (left, right) => gainRank(right.gain + right.unlockGain) - gainRank(left.gain + left.unlockGain)
  || closesRank(left).localeCompare(closesRank(right))
  || right.unlocks.length - left.unlocks.length
  || left.effort - right.effort
  || left.key.localeCompare(right.key);

const byFast = (left, right) => left.effort - right.effort
  || gainRank(right.gain + right.unlockGain) - gainRank(left.gain + left.unlockGain)
  || closesRank(left).localeCompare(closesRank(right))
  || right.unlocks.length - left.unlocks.length
  || left.key.localeCompare(right.key);

const bySoon = (left, right) => closesRank(left).localeCompare(closesRank(right))
  || gainRank(right.gain + right.unlockGain) - gainRank(left.gain + left.unlockGain)
  || right.unlocks.length - left.unlocks.length
  || left.effort - right.effort
  || left.key.localeCompare(right.key);

export const TEAMS_MOVE_ORDER = Object.freeze({
  [TEAMS_MOVE_PATHS.IMPACT]: byImpact,
  [TEAMS_MOVE_PATHS.FAST]: byFast,
  [TEAMS_MOVE_PATHS.SOON]: bySoon,
});

/**
 * `reaches`: one per grade the student can still move:
 *   { itemKey, name, floor, ceiling, max,          in the TEAMS assignment's own points
 *     kind, work: { assignmentId, section }, label, closes, due, cap, category,
 *     askTeacher }                                  kind null: no MathMaster work moves it
 *   and, for a make-up rule with several options (phase 3),
 *     group, needs: { more, of: [labels] }          one step for the set
 * `averageWith(Map<itemKey, score>)`: the average with those grades set.
 *
 * Answers `{ moves, paths, goals, best, ifNothing, askTeacher }`.
 */
export const planTeamsMoves = ({ reaches = [], averageWith = () => null, projected = null } = {}) => {
  const known = (reaches || []).filter((reach) => text(reach?.itemKey) && isNumber(reach.floor) && isNumber(reach.ceiling) && reach.ceiling >= reach.floor);
  // The grades that can still move. A grade already at its ceiling (an open
  // lesson finished at full marks) moves no further, but it still counts:
  // it stays in every average at the score it has.
  const usable = known.filter((reach) => reach.ceiling > reach.floor);
  const at = (list, side) => new Map(list.map((reach) => [reach.itemKey, reach[side]]));
  // Where the student lands with nothing more done: every grade at its floor.
  const floors = at(known, 'floor');
  const ifNothing = averageWith(floors);
  const withCeilings = (list) => averageWith(new Map([...floors, ...at(list, 'ceiling')]));

  const groups = new Map();
  usable.filter((reach) => reach.kind && text(reach.work?.assignmentId)).forEach((reach) => {
    // A make-up rule with several options is one step for the SET of them
    // (`group`, from myTeamsGrades.mjs), never merged with one piece of work.
    const key = text(reach.group) || teamsMoveKey(reach.kind, reach.work);
    const group = groups.get(key) || groups.set(key, []).get(key);
    group.push(reach);
  });

  const drafts = [...groups.entries()].map(([key, list]) => {
    const reached = withCeilings(list);
    const gain = ifNothing !== null && reached !== null ? Math.max(0, reached - ifNothing) : 0;
    // The work itself names the step when it is one of the grades (an open
    // lesson that is also a make-up); else the make-up's own label.
    const own = list.find((reach) => !reach.raisesOther) || list[0];
    const closing = list.map((reach) => text(reach.closes)).filter(Boolean).sort()[0] || null;
    // The due date of the work that closes first. `closes` is later than it
    // only when late work is accepted. Read by a family message
    // (familyOutreach.mjs); the student's card shows `closes`.
    const due = closing ? text(list.find((reach) => text(reach.closes) === closing)?.due) || null : null;
    const caps = list.map((reach) => reach.cap).filter(isNumber);
    return {
      key,
      kind: own.kind,
      label: text(own.label) || 'Assignment',
      open: { assignmentId: text(own.work.assignmentId), section: text(own.work.section) || null, kind: own.kind },
      raises: list.map((reach) => ({ key: reach.itemKey, name: reach.name, from: reach.floor, to: reach.ceiling, max: reach.max })),
      // The lowest cap among the grades it raises: "up to 70".
      cap: caps.length ? Math.min(...caps) : null,
      gain,
      closes: closing,
      due,
      effort: Math.max(...list.map((reach) => teamsMoveEffort(reach))),
      unlocks: [],
      unlockGain: 0,
      reaches: list,
      // Every grade it moves is extra credit: it can only help.
      ...(list.every((reach) => reach.extraCredit === true) ? { extraCredit: true } : {}),
      // Several options (phase 3): how many more to finish, and which are
      // still open: "Finish 1 more of these to raise Quiz 3 (up to 70)".
      ...(own.needs ? { needs: { more: own.needs.more, of: [...own.needs.of] } } : {}),
    };
  });

  // PRACTICE OPENS RECOVERY (owner 2026-12-04): an assignment's open Practice
  // is what unlocks its Warm-Up and DOL second tries. The Practice step says
  // which it opens, and is ordered by what it opens as well as what it earns.
  drafts.forEach((move) => {
    if (move.kind !== TEAMS_MOVE_KINDS.WORK || move.open.section !== 'practice' || move.needs) return;
    const opened = drafts.filter((other) => other.kind === TEAMS_MOVE_KINDS.RECOVERY && other.open.assignmentId === move.open.assignmentId);
    if (!opened.length) return;
    move.unlocks = opened.map((other) => other.key).sort();
    const together = withCeilings([...move.reaches, ...opened.flatMap((other) => other.reaches)]);
    move.unlockGain = ifNothing !== null && together !== null ? Math.max(0, together - ifNothing - move.gain) : 0;
  });

  // A step that can add nothing is no step.
  const worth = drafts.filter((move) => gainRank(move.gain + move.unlockGain) > 0);
  const ordered = (path) => [...worth].sort(TEAMS_MOVE_ORDER[path]);
  // The most the student can still reach: every step taken, and the teacher's
  // own coming assignments at full marks. Work only the teacher can accept
  // (missing work with no make-up in MathMaster) is counted apart.
  const reachable = usable.filter((reach) => !reach.askTeacher);
  const best = withCeilings(reachable);
  // Grades that can still rise with no MathMaster step: the teacher's own
  // coming assignments.
  const other = reachable.filter((reach) => !(reach.kind && text(reach.work?.assignmentId)));

  // GOALS: the fewest steps, biggest first, that reach the next averages up.
  // Each step is taken at the most it can give, so a goal is "possible", never
  // "promised". A goal the steps alone do not reach, but the steps and the
  // teacher's own coming assignments do, is reachable and says so
  // (`withOther`: how many such assignments): it is never called out of reach
  // while "best" says it can be reached.
  const start = isNumber(projected) ? Math.max(projected, ifNothing ?? projected) : ifNothing;
  const goals = [];
  const inGoals = new Set();
  if (isNumber(start) && isNumber(best)) {
    const inOrder = ordered(TEAMS_MOVE_PATHS.IMPACT);
    const meets = (value, target) => value !== null && Math.round(value) >= target;
    TEAMS_GOALS.filter((target) => Math.round(start) < target).slice(0, 2).forEach((target) => {
      const taken = [];
      let reached = ifNothing;
      for (const move of inOrder) {
        if (meets(reached, target)) break;
        taken.push(move);
        reached = withCeilings(taken.flatMap((entry) => entry.reaches));
      }
      if (meets(reached, target)) {
        goals.push({ target, reachable: true, steps: taken.map((move) => move.key), withOther: 0, reaches: reached });
      } else if (other.length && meets(best, target)) {
        goals.push({ target, reachable: true, steps: inOrder.map((move) => move.key), withOther: other.length, reaches: best });
      } else {
        goals.push({ target, reachable: false, steps: [], withOther: 0, reaches: best });
      }
      goals.at(-1).steps.forEach((key) => inGoals.add(key));
    });
  }

  // The steps answered: the biggest, and every step a goal names, so a goal
  // never points at a step the answer does not carry.
  const kept = new Set([...ordered(TEAMS_MOVE_PATHS.IMPACT).slice(0, TEAMS_MOVE_LIMIT).map((move) => move.key), ...inGoals]);
  const listed = worth.filter((move) => kept.has(move.key));
  const paths = Object.fromEntries(Object.values(TEAMS_MOVE_PATHS).map((path) => [path, ordered(path).filter((move) => kept.has(move.key)).map((move) => move.key)]));

  return {
    moves: listed.map(({ reaches: _reaches, ...move }) => move),
    paths,
    goals,
    best,
    ifNothing,
    // Every grade where it stands, for a step worked out beside these
    // (a Late Pass step, myTeamsLatePass.mjs). Not sent to the browser.
    floors,
    // Every grade as "best" counts it: the floors, with every reachable
    // grade at its ceiling. The passes are added on top of this
    // (planTeamsPassUses). Not sent to the browser.
    bestScores: new Map([...floors, ...at(reachable, 'ceiling')]),
    askTeacher: usable.filter((reach) => reach.askTeacher).length,
  };
};

/*
 * "WITH YOUR PASSES" (owner 2026-12-05): the most the student can reach if
 * they use each pass where it gains the most and do the reopened work at
 * full credit, on top of "best" (every open step done).
 *
 * `options`: one per lesson a pass could raise, already decided by the
 * server's own rules (myTeamsPassFacts.mjs):
 *   { assignmentId, label,
 *     late:     gain of a Late Pass here (its reopened Classwork and
 *               Practice at full marks), or null when one cannot be used,
 *     practice: gain of a Practice Pass here (that Practice at 100), or null,
 *     both:     gain of both together (their grades counted once), or null }
 * `latePasses`, `practicePasses`: how many of each can really be used.
 *
 * EXACT, NOT GREEDY. Each pass goes on at most one lesson and each lesson
 * takes a Late Pass, a Practice Pass, both, or nothing. Within one lesson
 * the grades a Late Pass and a Practice Pass raise overlap (Practice), so
 * `both` counts that Practice once and is never more than the two apart.
 * Across lessons the gains add: every grade a pass raises is already in the
 * average (myTeamsGrades.mjs lists only grades that count), so raising one
 * changes only its own points, never another's weight. That makes it a small
 * knapsack with two kinds of pass, solved over every lesson by dynamic
 * programming: (lessons) × (Late Passes + 1) × (Practice Passes + 1) states.
 * The answer is the true best over the options given; a lesson left out (not
 * checked, or refused by a rule) can only make it lower, never higher.
 *
 * Answers `{ gain, uses: [{ assignmentId, label, latePass, practicePass, gain }] }`,
 * biggest gain first. Ties keep fewer passes, then the earlier lesson.
 */
export const planTeamsPassUses = ({ options = [], latePasses = 0, practicePasses = 0 } = {}) => {
  const L = Math.max(0, Math.floor(Number(latePasses) || 0));
  const lessons = (Array.isArray(options) ? options : []).filter((option) => text(option?.assignmentId));
  const P = Math.min(Math.max(0, Math.floor(Number(practicePasses) || 0)), lessons.length);
  const gainOf = (value) => (isNumber(value) && value > 0 ? value : null);
  const choices = lessons.map((option) => [
    gainOf(option.late) !== null ? { late: 1, practice: 0, gain: option.late } : null,
    gainOf(option.practice) !== null ? { late: 0, practice: 1, gain: option.practice } : null,
    gainOf(option.both) !== null ? { late: 1, practice: 1, gain: option.both } : null,
  ].filter(Boolean));
  // best[l][p]: the most gained with at most l Late Passes and p Practice Passes.
  const empty = () => Array.from({ length: L + 1 }, () => Array.from({ length: P + 1 }, () => ({ gain: 0, passes: 0, picks: [] })));
  const better = (left, right) => gainRank(left.gain) > gainRank(right.gain)
    || (gainRank(left.gain) === gainRank(right.gain) && left.passes < right.passes);
  let table = empty();
  choices.forEach((list, index) => {
    const next = empty();
    for (let l = 0; l <= L; l += 1) {
      for (let p = 0; p <= P; p += 1) {
        let held = table[l][p];
        list.forEach((choice) => {
          if (choice.late > l || choice.practice > p) return;
          const before = table[l - choice.late][p - choice.practice];
          const candidate = { gain: before.gain + choice.gain, passes: before.passes + choice.late + choice.practice, picks: [...before.picks, { index, ...choice }] };
          if (better(candidate, held)) held = candidate;
        });
        next[l][p] = held;
      }
    }
    table = next;
  });
  const chosen = table[L][P];
  return {
    gain: chosen.gain,
    uses: chosen.picks
      .map(({ index, late, practice, gain }) => ({
        assignmentId: text(lessons[index].assignmentId), label: text(lessons[index].label) || 'Assignment', latePass: late === 1, practicePass: practice === 1, gain,
      }))
      .sort((left, right) => right.gain - left.gain || left.assignmentId.localeCompare(right.assignmentId)),
  };
};
