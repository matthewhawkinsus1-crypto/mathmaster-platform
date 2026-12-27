/*
 * THE LATE PASS: ONE CLOSED ASSIGNMENT, REOPENED FOR 24 HOURS, FULL CREDIT.
 *
 * Plan: docs/plans/2026-12-04-late-pass.md. Owner, 2026-12-04: "a Late Pass
 * that reopens one assignment for 24 hours for full credit so the student can
 * complete the assignment."
 *
 * WHAT A LATE PASS IS. A 24-hour individual extension that the student
 * creates by spending a pass. It reuses the one deadline precedence every
 * reader already honours (studentAssignmentOverrides.mjs
 * resolveStudentDeadlines): the student's own `lateDueAt` moves to the end of
 * the window, and grading, Recovery, Grade Transfer, the TEAMS sync, Google
 * Classroom and Review My Work all treat the work as open, and on time, until
 * then. It never shortens a cutoff (`latePassWindow`), and it never reopens a
 * Warm-Up or an exit ticket: those windows belong to one class meeting and
 * are class-wide (sectionDeadline.mjs); their second chance is Recovery,
 * whose window follows the lesson's cutoff and so opens with it.
 *
 * THIS MODULE DECIDES, FROM FACTS THE SERVER READ:
 *   - whether a pass may be used on this assignment now
 *     (`evaluateLatePassEligibility`), and the one sentence that says why not;
 *   - which sections it reopens (`latePassSections`);
 *   - when the window ends, and the cutoff to store (`latePassWindow`): 24
 *     hours, or the pass's own expiry (the end of the marking period) if
 *     that comes first;
 *   - how many uses fall in this school week (`latePassUsesThisWeek`);
 *   - that a grade only goes up (`keepHigherGrade`);
 *   - when the owner's grant expires (`latePassExpiryInstant`).
 *
 * It reads no assignment structure itself (whether it is a test, which
 * sections exist, who set a grade): the caller works those out with the
 * helpers the Practice Pass already uses and passes them in as facts. So this
 * file has no Firestore, no clock and no node built-in, and the browser may
 * import it to decide what to offer. Only the server's answer spends a pass.
 *
 * DECISIONS (owner 2026-12-04, plan section 5): not sold for Class Points
 * (Q1), make-ups exempt by default (Q2), 24 real hours (Q3), one open at a
 * time (Q5), refused once the solutions were opened (Q6). The weekly limit is
 * 4, the whole grant: passes are rare, and marking period 3 ends Dec 18, two
 * weeks after the grant, so a limit of 2 could leave passes unusable.
 */
import { parseInstant, zonedDateKey } from './instructionalCalendar.mjs';

export const LATE_PASS_REWARD_CODE = 'latePass';

/** The window: exactly 24 hours from the moment the pass is used (decided, question 3), cut short by the pass's expiry. */
export const LATE_PASS_WINDOW_MS = 24 * 60 * 60 * 1000;

/*
 * THE SHORTEST WINDOW WORTH SPENDING A PASS ON (assumed, review finding S9,
 * 2026-12-05). The TEAMS sync sends only lessons in the current marking
 * period, so a window that ran past the end of the period might never reach
 * TEAMS: the window ends at the pass's expiry (the end of marking period 3)
 * when that comes before the 24 hours. A use that would leave less than this
 * is refused, so nobody spends a pass on a few minutes.
 */
export const LATE_PASS_MIN_WINDOW_MS = 2 * 60 * 60 * 1000;

/*
 * THE FIRST DAY OF MARKING PERIOD 3, for work with no marking period stamp
 * (review finding S4, 2026-12-05). Stamping began 2026-09-30, so older
 * lessons have none. The server reads the current marking period's start
 * from the TEAMS copy (teamsSyncClasses/{classId}.teamsColumns, the dates the
 * TEAMS sync itself plans with); when no TEAMS read-back is stored for the
 * class it falls back to this date: MP3's first lesson date in
 * src/curriculum/calendars/algebra1-2026-2027.js. It must be moved forward
 * when marking period 4 begins (the plan, section 4).
 */
export const LATE_PASS_FALLBACK_PERIOD_START = '2026-11-02';

/** The school's wall clock (sectionDeadline.mjs SCHOOL_TIME_ZONE), restated so this file imports nothing heavy. */
export const LATE_PASS_TIME_ZONE = 'America/Chicago';

/*
 * The class policy, when the teacher has saved none (plan Q1, Q5).
 *   enabled      passes may be used in this class
 *   pricePoints  null: not sold for Class Points
 *   perWeek      uses a student may start in one school week (Mon to Sun)
 *   openAtOnce   windows a student may have open at the same time
 *
 * PER ASSIGNMENT (owner, 2026-12-18, "Accept all suggestions" on
 * docs/plans/2026-12-18-five-classroom-faults.md, section 1): at most two, as
 * a class setting. The default is 1, the plan's rule (one Late Pass per
 * assignment), so a class that saved nothing answers exactly as before. At 2,
 * a second use on the same assignment is blocked only while the first's
 * window is still open, and each use counts against the weekly limit. It is
 * read on its own (`latePassPerAssignment`), not by normalizeLatePassPolicy,
 * so the policy every screen and answer already carries keeps its shape.
 */
export const LATE_PASS_DEFAULT_POLICY = Object.freeze({
  enabled: true,
  pricePoints: null,
  perWeek: 4,
  openAtOnce: 1,
});

/*
 * "I'M DONE WITH THIS LATE PASS" (LP2, owner 2026-12-18, "Build
 * finishLatePass"; faults page, section 2). The student ends their own window
 * early: what they finished counts, Classwork and Practice close again, and
 * this pass cannot be reopened. Off as shipped. Off: the callable refuses
 * before it reads anything, My Rewards draws no button, nothing is written.
 * Turning it on is this one line, a release, and the owner's yes.
 */
export const LATE_PASS_FINISH = false;

/** The confirm step, in the owner's words (accepted 2026-12-18). */
export const LATE_PASS_FINISH_CONFIRM = Object.freeze({
  question: "End your Late Pass now? What you finished counts. Classwork and Practice close again, and you can't reopen this one.",
  confirm: 'End my Late Pass',
  cancel: 'Keep working',
});

/** Uses one assignment may take when the class saved nothing: the plan's one. */
export const LATE_PASS_PER_ASSIGNMENT_DEFAULT = 1;
/** The most uses one assignment may take (the owner's "at most two"). */
export const LATE_PASS_PER_ASSIGNMENT_MAX = 2;

/** The owner's first grant (plan Q2). */
export const LATE_PASS_GRANT_DEFAULTS = Object.freeze({
  campaign: 'late-pass-2026-27-mp3',
  count: 4,
});

/*
 * THE UNUSED-PASS BONUS (decided, question 4; plan phase 6): each pass from
 * the owner's grant still unused when it expires (the end of marking period
 * 3) becomes this many Class Points, once (functions/shared/latePassBonus.mjs,
 * scripts/pay-late-pass-bonus.mjs). 4 unused = 100, one Practice Pass.
 * NOT ANNOUNCED to students (owner, 2026-12-05): it may not be paid this
 * marking period. No student screen may mention it and no card number may
 * count it (tests/platform/latePassBonusNotAnnounced.test.mjs).
 */
export const LATE_PASS_UNUSED_BONUS_POINTS = 25;

/** Sections a Late Pass reopens. Warm-Up and DOL never reopen: they use Recovery. */
export const LATE_PASS_REOPENS = Object.freeze(['classwork', 'practice']);
export const LATE_PASS_STAYS_CLOSED = Object.freeze(['warmup', 'dol']);

export const LATE_PASS_INELIGIBLE = Object.freeze({
  NOT_ASSIGNED_TO_CLASS: 'not-assigned-to-class',
  CLASS_DISABLED: 'class-disabled',
  ALREADY_USED: 'already-used',
  TEST: 'test-assignment',
  MAKEUP: 'makeup-assignment',
  POLICY_DISABLED: 'reward-policy-disabled',
  INTEGRITY_ZERO: 'integrity-zero',
  INTEGRITY_REVIEW: 'integrity-review',
  TEACHER_SET_GRADE: 'teacher-set-grade',
  EARLIER_MARKING_PERIOD: 'earlier-marking-period',
  NO_DUE_DATE: 'no-due-date',
  STILL_OPEN: 'still-open',
  SOLUTIONS_VIEWED: 'solutions-viewed',
  NOTHING_REOPENS: 'nothing-reopens',
  WINDOW_OPEN: 'window-open',
  WEEK_LIMIT: 'week-limit',
  NO_PASS: 'no-pass',
  WINDOW_TOO_SHORT: 'window-too-short',
});

const DAY_MS = 24 * 60 * 60 * 1000;
const text = (value) => String(value ?? '').trim();
const finite = (value) => (value === null || value === undefined || value === '' ? null : (Number.isFinite(Number(value)) ? Number(value) : null));
const wholeOr = (value, fallback, max) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= max ? number : fallback;
};

/** The class policy as stored, with every missing or invalid field at its default. */
export const normalizeLatePassPolicy = (stored = null) => {
  const policy = stored && typeof stored === 'object' ? stored : {};
  const price = policy.pricePoints;
  return {
    enabled: policy.enabled !== false,
    pricePoints: Number.isInteger(price) && price >= 10 && price <= 1000 ? price : null,
    perWeek: wholeOr(policy.perWeek, LATE_PASS_DEFAULT_POLICY.perWeek, 7),
    openAtOnce: Math.max(1, wholeOr(policy.openAtOnce, LATE_PASS_DEFAULT_POLICY.openAtOnce, 4)),
  };
};

/** How many uses the class lets one assignment take: 1 or 2, anything else is the default, 1. */
export const latePassPerAssignment = (stored = null) => {
  const value = stored && typeof stored === 'object' ? stored.perAssignment : undefined;
  return Number.isInteger(value) && value >= 1 && value <= LATE_PASS_PER_ASSIGNMENT_MAX ? value : LATE_PASS_PER_ASSIGNMENT_DEFAULT;
};

/**
 * The teacher's per-assignment switch, `rewardPolicy.latePassEligible`, read
 * like the Practice Passes switch: only an explicit boolean says anything.
 * The default is "allowed", except a make-up, which is exempt unless the
 * teacher stored `true` (assumed, question 2).
 */
export const latePassAssignmentAllowed = (assignment = null, { isMakeup = false } = {}) => {
  const value = assignment?.rewardPolicy?.latePassEligible;
  if (typeof value === 'boolean') return value;
  return !isMakeup;
};

/** Monday of the school week containing `ms`, as a date key: the unit of the weekly limit. */
export const latePassWeekKey = (ms, timeZone = LATE_PASS_TIME_ZONE) => {
  const key = zonedDateKey(ms, timeZone);
  if (!key) return '';
  const [year, month, day] = key.split('-').map(Number);
  const noon = Date.UTC(year, month - 1, day, 12);
  const sinceMonday = (new Date(noon).getUTCDay() + 6) % 7;
  return new Date(noon - sinceMonday * DAY_MS).toISOString().slice(0, 10);
};

/*
 * AN UNDONE USE WHOSE WINDOW IS STILL RUNNING STILL COUNTS (review finding S2,
 * 2026-12-05). An undo gives the pass back but does not shorten the window
 * (latePassStore.mjs, header): the work stays open until the window ends. So
 * until then it is an open window like any other, for "one open at a time"
 * and for the weekly limit; otherwise an undo in the middle of a window would
 * let the student open a second one beside it. Once its window has ended an
 * undone use counts for nothing: the teacher gave it back.
 */
const usedOrStillOpen = (use, nowMs) => {
  if (!use) return false;
  const status = text(use.status || 'redeemed');
  if (status === 'redeemed') return true;
  return status === 'reversed' && finite(use.windowEndsAtMs) !== null && Number(use.windowEndsAtMs) > Number(nowMs);
};

/**
 * Of a student's uses (`{ usedAtMs, windowEndsAtMs, status }`), how many
 * started in the same school week as `nowMs`. An undone use counts only while
 * its window is still open.
 */
export const latePassUsesThisWeek = (uses = [], nowMs, timeZone = LATE_PASS_TIME_ZONE) => {
  const week = latePassWeekKey(nowMs, timeZone);
  return (Array.isArray(uses) ? uses : [])
    .filter((use) => usedOrStillOpen(use, nowMs))
    .filter((use) => finite(use.usedAtMs) !== null && latePassWeekKey(Number(use.usedAtMs), timeZone) === week)
    .length;
};

/** Of a student's uses, the ones whose window is still open at `nowMs`, undone or not (other assignments only, when `exceptAssignmentId` is given). */
export const openLatePassUses = (uses = [], nowMs, { exceptAssignmentId = null } = {}) => (Array.isArray(uses) ? uses : [])
  .filter((use) => usedOrStillOpen(use, nowMs))
  .filter((use) => !exceptAssignmentId || text(use.assignmentId) !== text(exceptAssignmentId))
  .filter((use) => finite(use.windowEndsAtMs) !== null && Number(use.windowEndsAtMs) > Number(nowMs));

/**
 * The window a pass opens at `usedAtMs`, and the cutoff to store. The window
 * is 24 hours, or ends when the pass itself expires (`passExpiresAtMs`, the
 * end of the marking period) if that is sooner: review finding S9. `windowMs`:
 * the hours the class chose (latePassChoices.mjs). The stored
 * cutoff is never earlier than the one the student already has, so a Late
 * Pass can never shorten an attendance extension or a late window.
 */
export const latePassWindow = ({ usedAtMs, currentFinalCloseAtMs = null, passExpiresAtMs = null, windowMs = LATE_PASS_WINDOW_MS } = {}) => {
  const used = finite(usedAtMs);
  if (used === null) throw new TypeError('A Late Pass window needs the moment it was used.');
  const fullEndsAtMs = used + windowMs;
  const expiry = finite(passExpiresAtMs);
  const windowEndsAtMs = expiry === null ? fullEndsAtMs : Math.min(fullEndsAtMs, expiry);
  const current = finite(currentFinalCloseAtMs);
  return {
    usedAtMs: used,
    windowEndsAtMs,
    // The pass's expiry, not the 24 hours, ends this window.
    cutShort: windowEndsAtMs < fullEndsAtMs,
    lateDueAtMs: current === null ? windowEndsAtMs : Math.max(current, windowEndsAtMs),
  };
};

/**
 * Which sections a pass would reopen. `sections`: one entry per authored
 * section, `{ role, manuallyClosed, complete }`, worked out by the caller
 * (`manuallyClosed`: the teacher closed it by hand for the class,
 * sectionDeadline.mjs manualSectionCloseAt; `complete`: already at full
 * marks, or excused by a Practice Pass). Only Classwork and Practice reopen.
 */
export const latePassSections = (sections = []) => {
  const list = (Array.isArray(sections) ? sections : []).filter(Boolean);
  const roleOf = (section) => text(section.role).toLowerCase();
  const reopens = [...new Set(list
    .filter((section) => LATE_PASS_REOPENS.includes(roleOf(section)))
    .filter((section) => section.manuallyClosed !== true && section.complete !== true)
    .map(roleOf))];
  const staysClosed = [...new Set(list.map(roleOf).filter((role) => LATE_PASS_STAYS_CLOSED.includes(role)))];
  return { reopens, staysClosed };
};

const SECTION_WORDS = Object.freeze({ classwork: 'Classwork', practice: 'Practice', warmup: 'Warm-Up', dol: 'exit ticket' });
const joinWords = (roles) => {
  const words = roles.map((role) => SECTION_WORDS[role] || role);
  return words.length <= 1 ? (words[0] || '') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
};

/** "Classwork and Practice open. The Warm-Up and exit ticket stay closed." */
export const latePassSectionsSentence = ({ reopens = [], staysClosed = [] } = {}) => {
  const open = reopens.length ? `${joinWords(reopens)} ${reopens.length === 1 ? 'opens' : 'open'}.` : '';
  const closed = staysClosed.length ? ` The ${joinWords(staysClosed)} ${staysClosed.length === 1 ? 'stays' : 'stay'} closed.` : '';
  return `${open}${closed}`.trim();
};

/** "Tue 3:05 pm", in school time. */
export const latePassTimeWords = (ms, timeZone = LATE_PASS_TIME_ZONE) => {
  const date = new Date(Number(ms));
  if (!Number.isFinite(date.getTime())) return '';
  const day = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone }).format(date);
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone })
    .format(date).replace(/\s?AM$/i, ' am').replace(/\s?PM$/i, ' pm');
  return `${day} ${time}`;
};

/**
 * May this student use a Late Pass on this assignment now? Every input is a
 * fact the server read in its transaction, never a value a browser sent.
 *
 *   assignedToClass        the assignment is assigned to the student's class
 *   policy                 the class policy (normalizeLatePassPolicy)
 *   assignment             only `rewardPolicy.latePassEligible` is read here
 *   alreadyUsed            an active use on this assignment exists
 *   usedWindowOpen         that active use's window has not ended (missing: true,
 *                          so a caller that does not say is refused as before)
 *   usesOnAssignment       uses on this assignment that stand: the active use and
 *                          each earlier one kept in its `previousUses` that was
 *                          not undone (missing: 1 when alreadyUsed, else 0)
 *   isAssessment           a test, quiz, Test Cycle, retest or corrections
 *   isMakeup               the assignment is a make-up in a TEAMS make-up rule
 *   integrityZero          a confirmed integrity zero on this work
 *   integrityReview        an open integrity review on this work
 *   teacherSetGrade        the teacher set the assignment's grade
 *   inCurrentMarkingPeriod latePassStore.mjs latePassInCurrentMarkingPeriod (stamped,
 *                          or unstamped and due on or after the period's start)
 *   classDueAtMs           the class's on-time due date
 *   finalCloseAtMs         the student's own final cutoff now (resolveStudentDeadlines)
 *   solutionsViewed        Review My Work's solutions were opened on it
 *   sections               latePassSections input
 *   uses                   the student's Late Pass uses ({ assignmentId, usedAtMs, windowEndsAtMs, status })
 *   passesHeld             usable Late Pass grants the student holds
 *   passExpiresAtMs        when the pass that would be spent expires (null: never)
 *   nowMs                  the server's clock
 *
 * NO "DUE BEFORE THE STUDENT JOINED" RULE (review finding S3, 2026-12-05).
 * The plan listed one, but MathMaster keeps no reliable date a student joined
 * their class: the roster record (grades/{id}) is stamped `createdAt` only by
 * one of the ways an account is made, a class move rewrites `classId` with no
 * date, and the TEAMS entry dates are read during a sync but never stored. A
 * rule fed `null` never fired, so it is gone rather than pretending.
 *
 * The order is the order a student needs the reasons in: what this work is
 * first, then whether it is closed, then the student's own limits.
 */
export const evaluateLatePassEligibility = ({
  assignedToClass = false,
  policy = null,
  assignment = null,
  alreadyUsed = false,
  usedWindowOpen = true,
  usesOnAssignment = null,
  isAssessment = false,
  isMakeup = false,
  integrityZero = false,
  integrityReview = false,
  teacherSetGrade = false,
  inCurrentMarkingPeriod = true,
  classDueAtMs = null,
  finalCloseAtMs = null,
  solutionsViewed = false,
  sections = [],
  uses = [],
  passesHeld = 0,
  passExpiresAtMs = null,
  nowMs,
  timeZone = LATE_PASS_TIME_ZONE,
} = {}) => {
  const now = finite(nowMs);
  if (now === null) throw new TypeError('Late Pass eligibility needs the server clock.');
  const fail = (code, message) => ({ eligible: false, code, message, reopens: [], staysClosed: [] });
  const rules = normalizeLatePassPolicy(policy);
  const perAssignment = latePassPerAssignment(policy);
  const codes = LATE_PASS_INELIGIBLE;

  if (!assignedToClass) return fail(codes.NOT_ASSIGNED_TO_CLASS, 'This assignment is not in your class.');
  if (!rules.enabled) return fail(codes.CLASS_DISABLED, 'Late Passes are turned off in your class.');
  // One per assignment (the default): any active use blocks, as the plan says.
  // Two (the class setting): the active use blocks only while its window is
  // open, and the assignment takes no more than two uses that stand.
  if (alreadyUsed && (perAssignment <= 1 || usedWindowOpen !== false)) {
    return fail(codes.ALREADY_USED, 'You already used a Late Pass here.');
  }
  const standing = Number.isInteger(usesOnAssignment) && usesOnAssignment >= 0 ? usesOnAssignment : (alreadyUsed ? 1 : 0);
  if (perAssignment > 1 && standing >= perAssignment) {
    return fail(codes.ALREADY_USED, `You already used ${perAssignment} Late Passes here.`);
  }
  // Absolute, like the Practice Pass: no teacher switch reaches past a test.
  if (isAssessment) return fail(codes.TEST, 'This is a test. Use the retest instead.');
  if (!latePassAssignmentAllowed(assignment, { isMakeup })) {
    return isMakeup && typeof assignment?.rewardPolicy?.latePassEligible !== 'boolean'
      ? fail(codes.MAKEUP, 'This is a make-up. Use your Late Pass on the original work instead.')
      : fail(codes.POLICY_DISABLED, 'Your teacher turned off Late Passes for this assignment.');
  }
  if (integrityZero) return fail(codes.INTEGRITY_ZERO, 'Your teacher gave this work a 0. A Late Pass cannot change it.');
  if (integrityReview) return fail(codes.INTEGRITY_REVIEW, 'Your teacher is reviewing this work. A Late Pass cannot be used on it.');
  if (teacherSetGrade) return fail(codes.TEACHER_SET_GRADE, 'Your teacher set the grade for this work. A Late Pass cannot change it.');
  if (inCurrentMarkingPeriod === false) return fail(codes.EARLIER_MARKING_PERIOD, 'This is from an earlier marking period.');

  const due = finite(classDueAtMs);
  const finalClose = finite(finalCloseAtMs);
  if (due === null && finalClose === null) return fail(codes.NO_DUE_DATE, 'This has no due date, so it never closes.');
  if (finalClose === null || finalClose >= now) {
    const until = finalClose === null ? '' : ` until ${latePassTimeWords(finalClose, timeZone)}`;
    return fail(codes.STILL_OPEN, `This is still open${until}. Save your pass.`);
  }
  if (solutionsViewed) return fail(codes.SOLUTIONS_VIEWED, 'You opened the solutions for this one, so it cannot be reopened.');

  const { reopens, staysClosed } = latePassSections(sections);
  if (!reopens.length) return fail(codes.NOTHING_REOPENS, 'Nothing here is left to reopen. The Warm-Up and exit ticket use Recovery.');

  const open = openLatePassUses(uses, now);
  if (open.length >= rules.openAtOnce) {
    return fail(codes.WINDOW_OPEN, 'You have a Late Pass open already. Finish that one first.');
  }
  if (rules.perWeek > 0 && latePassUsesThisWeek(uses, now, timeZone) >= rules.perWeek) {
    return fail(codes.WEEK_LIMIT, `You used ${rules.perWeek} Late ${rules.perWeek === 1 ? 'Pass' : 'Passes'} this week. You can use another on Monday.`);
  }
  if (!(Number(passesHeld) > 0)) return fail(codes.NO_PASS, 'You have no Late Passes left.');
  const expiry = finite(passExpiresAtMs);
  if (expiry !== null && expiry - now < LATE_PASS_MIN_WINDOW_MS) {
    return fail(codes.WINDOW_TOO_SHORT, `Your Late Pass ends ${latePassTimeWords(expiry, timeZone)} with the marking period: too little time left.`);
  }

  return { eligible: true, code: null, message: null, reopens, staysClosed };
};

/**
 * The grade after a window: never lower than before it (plan Q5). Either side
 * may be missing; a grade is held to 0..100.
 */
export const keepHigherGrade = (before, after) => {
  const clamp = (value) => Math.max(0, Math.min(100, Number(value)));
  const present = [before, after].filter((value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)));
  return present.length ? Math.max(...present.map(clamp)) : null;
};

/** The instant the owner's grant expires: 11:59:59.999 pm on `dateKey`, school time. */
export const latePassExpiryInstant = (dateKey, timeZone = LATE_PASS_TIME_ZONE) => {
  const key = text(dateKey);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new TypeError('The end date is a day, written YYYY-MM-DD.');
  const ms = parseInstant(key, { endOfDay: true, timeZone });
  if (ms === null || zonedDateKey(ms, timeZone) !== key) throw new TypeError(`"${key}" is not a real day.`);
  return new Date(ms).toISOString();
};

/*
 * HOW MANY LATE PASSES CAN STILL REALLY BE USED (owner 2026-12-05, "With your
 * passes" on the TEAMS card): not the passes held, but how many uses the
 * rules let the student start before the passes end, if they start each one
 * as early as the rules allow:
 *   - `openAtOnce` windows at a time (default 1), each 24 hours long (or cut
 *     short by the pass's own end, latePassWindow): the next use waits until
 *     a window closes;
 *   - `perWeek` uses started in one school week, Monday to Sunday (default
 *     4; 0 is no limit): a full week waits for Monday;
 *   - a pass is spent only with at least LATE_PASS_MIN_WINDOW_MS (2 hours)
 *     left before it ends (WINDOW_TOO_SHORT), soonest-ending first;
 *   - a class with Late Passes off uses none.
 * `uses`: the student's uses as the limits read them ({ usedAtMs,
 * windowEndsAtMs, status }), so a window open now, and this week's uses,
 * count. `expiries`: each usable pass's end in ms (null: never ends).
 *
 * It never answers more than the passes held. The clock moves in whole steps
 * (a window's end, or an hour toward Monday), so it can only start a use
 * later than the rules would, never earlier: it can under-count, never
 * over-count. Pure.
 */
const HOUR_MS = 60 * 60 * 1000;
export const latePassUsesPossible = ({ expiries = [], uses = [], policy = null, nowMs, timeZone = LATE_PASS_TIME_ZONE, windowMs = LATE_PASS_WINDOW_MS } = {}) => {
  const start = finite(nowMs);
  if (start === null) throw new TypeError('Late Pass uses possible needs the server clock.');
  const rules = normalizeLatePassPolicy(policy);
  if (!rules.enabled) return 0;
  let left = (Array.isArray(expiries) ? expiries : [])
    .map((value) => (value === null || value === undefined ? Number.POSITIVE_INFINITY : finite(value)))
    .filter((value) => value !== null)
    .sort((a, b) => a - b);
  const planned = (Array.isArray(uses) ? uses : []).filter(Boolean).map((use) => ({ ...use }));
  let at = start;
  let count = 0;
  // Every step either spends a pass, drops one that ended, or moves the clock
  // forward; a bound keeps a damaged input from looping.
  for (let guard = 0; guard < 2000 && left.length; guard += 1) {
    left = left.filter((end) => end - at >= LATE_PASS_MIN_WINDOW_MS);
    if (!left.length) break;
    const open = openLatePassUses(planned, at);
    if (open.length >= rules.openAtOnce) {
      at = Math.max(at + 1, Math.min(...open.map((use) => Number(use.windowEndsAtMs))));
      continue;
    }
    if (rules.perWeek > 0 && latePassUsesThisWeek(planned, at, timeZone) >= rules.perWeek) {
      const week = latePassWeekKey(at, timeZone);
      while (latePassWeekKey(at, timeZone) === week) at += HOUR_MS;
      continue;
    }
    const end = left.shift();
    const { windowEndsAtMs } = latePassWindow({ usedAtMs: at, passExpiresAtMs: Number.isFinite(end) ? end : null, windowMs });
    planned.push({ usedAtMs: at, windowEndsAtMs, status: 'redeemed' });
    count += 1;
  }
  return count;
};
