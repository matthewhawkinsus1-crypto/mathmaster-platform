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

/** At most this many steps are answered: a list longer than this is not a plan. */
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
 *     kind, work: { assignmentId, section }, label, closes, cap, category,
 *     askTeacher }                                  kind null: no MathMaster work moves it
 * `averageWith(Map<itemKey, score>)`: the average with those grades set.
 *
 * Answers `{ moves, paths, goals, best, ifNothing, askTeacher }`.
 */
export const planTeamsMoves = ({ reaches = [], averageWith = () => null, projected = null } = {}) => {
  const usable = (reaches || []).filter((reach) => text(reach?.itemKey) && isNumber(reach.floor) && isNumber(reach.ceiling) && reach.ceiling > reach.floor);
  const at = (list, side) => new Map(list.map((reach) => [reach.itemKey, reach[side]]));
  // Where the student lands with nothing more done: every grade at its floor.
  const floors = at(usable, 'floor');
  const ifNothing = averageWith(floors);
  const withCeilings = (list) => averageWith(new Map([...floors, ...at(list, 'ceiling')]));

  const groups = new Map();
  usable.filter((reach) => reach.kind && text(reach.work?.assignmentId)).forEach((reach) => {
    const key = teamsMoveKey(reach.kind, reach.work);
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
      effort: Math.max(...list.map((reach) => teamsMoveEffort(reach))),
      unlocks: [],
      unlockGain: 0,
      reaches: list,
    };
  });

  // PRACTICE OPENS RECOVERY (owner 2026-12-04): an assignment's open Practice
  // is what unlocks its Warm-Up and DOL second tries. The Practice step says
  // which it opens, and is ordered by what it opens as well as what it earns.
  drafts.forEach((move) => {
    if (move.kind !== TEAMS_MOVE_KINDS.WORK || move.open.section !== 'practice') return;
    const opened = drafts.filter((other) => other.kind === TEAMS_MOVE_KINDS.RECOVERY && other.open.assignmentId === move.open.assignmentId);
    if (!opened.length) return;
    move.unlocks = opened.map((other) => other.key).sort();
    const together = withCeilings([...move.reaches, ...opened.flatMap((other) => other.reaches)]);
    move.unlockGain = ifNothing !== null && together !== null ? Math.max(0, together - ifNothing - move.gain) : 0;
  });

  // A step that can add nothing is no step.
  const worth = drafts.filter((move) => gainRank(move.gain + move.unlockGain) > 0);
  const ordered = (path) => [...worth].sort(TEAMS_MOVE_ORDER[path]);
  const kept = new Set(ordered(TEAMS_MOVE_PATHS.IMPACT).slice(0, TEAMS_MOVE_LIMIT).map((move) => move.key));
  const listed = worth.filter((move) => kept.has(move.key));
  const paths = Object.fromEntries(Object.values(TEAMS_MOVE_PATHS).map((path) => [path, ordered(path).filter((move) => kept.has(move.key)).map((move) => move.key)]));

  // The most the student can still reach: every step taken, and the teacher's
  // own coming assignments at full marks. Work only the teacher can accept
  // (missing work with no make-up in MathMaster) is counted apart.
  const reachable = usable.filter((reach) => !reach.askTeacher);
  const best = withCeilings(reachable);

  // GOALS: the fewest steps, biggest first, that reach the next averages up.
  // Each step is taken at the most it can give, so a goal is "possible", never
  // "promised".
  const start = isNumber(projected) ? Math.max(projected, ifNothing ?? projected) : ifNothing;
  const goals = [];
  if (isNumber(start) && isNumber(best)) {
    const inOrder = ordered(TEAMS_MOVE_PATHS.IMPACT);
    TEAMS_GOALS.filter((target) => Math.round(start) < target).slice(0, 2).forEach((target) => {
      const taken = [];
      let reached = ifNothing;
      for (const move of inOrder) {
        if (reached !== null && Math.round(reached) >= target) break;
        taken.push(move);
        reached = withCeilings(taken.flatMap((entry) => entry.reaches));
      }
      const made = reached !== null && Math.round(reached) >= target;
      goals.push({ target, reachable: made, steps: made ? taken.map((move) => move.key) : [], reaches: made ? reached : withCeilings(inOrder.flatMap((entry) => entry.reaches)) });
    });
  }

  return {
    moves: listed.map(({ reaches: _reaches, ...move }) => move),
    paths,
    goals,
    best,
    ifNothing,
    askTeacher: usable.filter((reach) => reach.askTeacher).length,
  };
};
