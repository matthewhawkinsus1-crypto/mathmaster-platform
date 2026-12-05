// MAKE-UP RULES FOR TEAMS GRADES (plan 2026-12-03, phase 1b).
//
// A rule belongs to one TEAMS assignment and names the MathMaster work that
// makes it up. With the effect "raise" it changes a grade:
//
//     new grade = the higher of (the original grade)
//                 and (the make-up score, held to the cap)
//
// This is the one place that arithmetic lives. The server calls it when it
// stores a class's grades for the sync (gradingFunctions.js
// writeTeamsSyncTargets), and the student's own TEAMS card calls it for the
// projection and the what-if (myTeamsGrades.mjs), so what a student is shown
// and what the sync sends cannot disagree.
//
// The owner's decisions (2026-12-03), each held here:
//   - the cap is 70 unless the teacher sets another, from 1 to 100;
//   - a rule only ever raises a grade;
//   - only a FINAL make-up score counts: the make-up has closed for that
//     student (its published target is closed and has their grade);
//   - no chains: a make-up's score is its own grade, before any rule on it;
//   - a make-up cannot be an option in a rule on itself;
//   - a confirmed integrity zero on the original stays 0;
//   - a confirmed integrity zero on the make-up counts as 0, so it adds nothing;
//   - work under integrity review on the original holds the raise, and a
//     make-up under review does not count until the review is closed;
//   - nothing turned in on a closed lesson counts as 0, so a finished
//     make-up gives the make-up score held to the cap;
//   - a raise once given is kept: removing the rule, making it a link, or a
//     later lower make-up score never lowers the grade (makeupRaised);
//   - a TEAMS assignment the teacher made by hand, with no lesson behind it,
//     is only ever raised where TEAMS already holds a number: no blank is
//     filled and no code is written over.
//
// Stored on teamsSyncClasses/{classId}:
//   makeupRules["<sectionRef>|<columnId>"] = {
//     options: [{ assignmentId, section, title }], need: 1, cap, effect, at, by }
// An older `makeups` entry ({ assignmentId, title }) is READ as a rule with
// the effect "link": a link for the student and no change to any grade, which
// is what it has always done. Nothing stored is rewritten to read it.
//
// This phase: one option a rule. Several options, "any N" and "all" are
// phase 3.
//
// Pure: no Firestore, no clock.

const text = (value) => String(value ?? '').trim();
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const asMap = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});

export const TEAMS_MAKEUP_DEFAULT_CAP = 70;
export const TEAMS_MAKEUP_EFFECTS = Object.freeze({ RAISE: 'raise', LINK: 'link' });
export const TEAMS_MAKEUP_RULE_LIMITS = Object.freeze({
  rulesPerClass: 400,
  optionsPerRule: 1,
  columnsPerRequest: 3,
  // The record of raises given, kept on the class document (1 MiB in all).
  raisedBytes: 200000,
  // How many make-ups are remembered as having raised one lesson.
  raisedByPerTarget: 8,
});
/** What a published target says of a student with nothing turned in (gradeTransferModel.js buildTransferUnit). */
export const TEAMS_NO_GRADE_REASON = 'No finalized canonical grade';
/** The part of an assignment an option names; '' is the whole assignment. */
export const TEAMS_MAKEUP_SECTIONS = Object.freeze(['', 'warmup', 'classwork', 'practice', 'dol']);

export class TeamsMakeupRuleError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TeamsMakeupRuleError';
  }
}
const fail = (message) => { throw new TeamsMakeupRuleError(message); };

const COLUMN_ID = /^[A-Za-z0-9_.:/-]{1,80}$/;
const ASSIGNMENT_ID = /^[A-Za-z0-9_-]{1,128}$/;
const TARGET_KEY = /^[A-Za-z0-9_.:-]{1,200}$/;

export const teamsMakeupRuleKey = (sectionRef, columnId) => `${text(sectionRef)}|${text(columnId)}`;

/** A cap as stored: a whole number from 1 to 100, else the default. */
export const teamsMakeupCap = (value) => {
  const cap = Number(value);
  return Number.isInteger(cap) && cap >= 1 && cap <= 100 ? cap : TEAMS_MAKEUP_DEFAULT_CAP;
};

/**
 * THE ARITHMETIC. The higher of the original grade and the make-up score held
 * to the cap. It never answers less than the original.
 */
export const raisedTeamsGrade = ({ original, score, cap = TEAMS_MAKEUP_DEFAULT_CAP }) => {
  const held = Math.min(Number(score), teamsMakeupCap(cap));
  return isNumber(held) && held > original ? held : original;
};

/** The published sync target an option's grades are in. */
export const teamsMakeupOptionTargetKey = (classId, option = {}) => {
  const assignmentId = text(option.assignmentId);
  const section = text(option.section);
  if (!text(classId) || !assignmentId) return '';
  return `${text(classId)}__${assignmentId}${section ? `__${section}` : ''}`;
};

/*
 * A HAND-MADE TEAMS ASSIGNMENT'S RAISES are published as a target of their
 * own, which the sync treats as "raise these cells and nothing else"
 * (teamsSyncEngine.mjs, `raiseOnly`). Its key holds a ":" which no assignment
 * id can, so it is never taken for a lesson.
 */
const RAISE_MARK = '__makeup:';
const keyPart = (value) => [...text(value)].map((character) => (/[A-Za-z0-9-]/.test(character) ? character : `.${character.charCodeAt(0).toString(16).padStart(2, '0')}`)).join('');
export const teamsMakeupRaiseKey = (classId, sectionRef, columnId) => `${text(classId)}${RAISE_MARK}${keyPart(sectionRef)}:${keyPart(columnId)}`;
export const isTeamsMakeupRaiseKey = (classId, key) => text(key).startsWith(`${text(classId)}${RAISE_MARK}`);

const cleanOption = (option) => {
  const assignmentId = text(option?.assignmentId);
  const section = text(option?.section);
  if (!ASSIGNMENT_ID.test(assignmentId) || !TEAMS_MAKEUP_SECTIONS.includes(section)) return null;
  return { assignmentId, section, title: text(option?.title).slice(0, 200) };
};

/** One stored rule as it is read, or null when it cannot be used. */
const readRule = (value) => {
  if (!value || typeof value !== 'object') return null;
  const options = (Array.isArray(value.options) ? value.options : []).map(cleanOption);
  // A rule this phase cannot work out (several options, or "any 2") changes
  // no grade and is not guessed at: it is read as nothing.
  if (options.length !== 1 || options.some((option) => !option)) return null;
  if (value.need !== undefined && Number(value.need) !== 1) return null;
  const effect = text(value.effect);
  if (!Object.values(TEAMS_MAKEUP_EFFECTS).includes(effect)) return null;
  return { options, need: 1, cap: teamsMakeupCap(value.cap), effect };
};

/** An older `makeups` entry, read as a link: it changes no grade. */
const readLegacy = (value) => {
  const option = cleanOption({ assignmentId: value?.assignmentId, section: '', title: value?.title });
  return option ? { options: [option], need: 1, cap: TEAMS_MAKEUP_DEFAULT_CAP, effect: TEAMS_MAKEUP_EFFECTS.LINK } : null;
};

/**
 * Every rule of a class as it stands: `{ "<sectionRef>|<columnId>": rule }`.
 * A `makeupRules` entry is the rule; where there is none, an older `makeups`
 * entry is a link.
 */
export const effectiveTeamsMakeupRules = (classState = {}) => {
  const rules = {};
  Object.entries(asMap(classState?.makeups)).forEach(([key, value]) => {
    const rule = readLegacy(value);
    if (rule) rules[key] = rule;
  });
  Object.entries(asMap(classState?.makeupRules)).forEach(([key, value]) => {
    const rule = readRule(value);
    if (rule) rules[key] = rule;
    // An entry that cannot be read does not bring an older link back.
    else delete rules[key];
  });
  return rules;
};

/** The rules as Grade Export reads them: no "by", no dates. */
export const teamsMakeupRuleState = (classState = {}) => effectiveTeamsMakeupRules(classState);

/** The older shape Grade Export's list has always read: { key: { assignmentId, title } }. */
export const teamsMakeupLinkState = (classState = {}) => Object.fromEntries(
  Object.entries(effectiveTeamsMakeupRules(classState)).map(([key, rule]) => [key, { assignmentId: rule.options[0].assignmentId, title: rule.options[0].title }]),
);

/**
 * A request to set or clear a rule, checked:
 * `{ columns: [{ sectionRef, columnId }], rule: null | { options, cap, effect } }`.
 * One save covers the same TEAMS assignment in each linked section.
 */
export const normalizeTeamsMakeupRuleRequest = (input = {}, { sections = [] } = {}) => {
  const linked = new Set((sections || []).map((entry) => text(entry?.sectionRef)));
  const seen = new Set();
  if (!Array.isArray(input?.columns)) fail('Choose the TEAMS assignment to set a make-up for.');
  if (input.columns.length > TEAMS_MAKEUP_RULE_LIMITS.columnsPerRequest) fail(`Too many TEAMS assignments (at most ${TEAMS_MAKEUP_RULE_LIMITS.columnsPerRequest}).`);
  const columns = input.columns.map((entry) => {
    const sectionRef = text(entry?.sectionRef);
    const columnId = text(entry?.columnId);
    if (!linked.has(sectionRef)) fail('That TEAMS section is not linked to this class.');
    if (!COLUMN_ID.test(columnId)) fail('That is not a TEAMS assignment.');
    const key = teamsMakeupRuleKey(sectionRef, columnId);
    if (seen.has(key)) fail('A TEAMS assignment is listed twice.');
    seen.add(key);
    return { sectionRef, columnId };
  });
  if (!columns.length) fail('Choose the TEAMS assignment to set a make-up for.');
  if (input?.rule === null) return { columns, rule: null };
  const rule = input?.rule;
  if (!rule || typeof rule !== 'object') fail('Choose the make-up for this TEAMS assignment.');
  if (!Array.isArray(rule.options) || !rule.options.length) fail('Choose the make-up for this TEAMS assignment.');
  if (rule.options.length > TEAMS_MAKEUP_RULE_LIMITS.optionsPerRule) fail('A make-up rule has one make-up for now.');
  if (rule.need !== undefined && Number(rule.need) !== 1) fail('A make-up rule needs one make-up for now.');
  const options = rule.options.map((option) => {
    const assignmentId = text(option?.assignmentId);
    const section = text(option?.section);
    if (!ASSIGNMENT_ID.test(assignmentId)) fail('That is not a MathMaster assignment.');
    if (!TEAMS_MAKEUP_SECTIONS.includes(section)) fail('That is not a part of a MathMaster assignment.');
    return { assignmentId, section };
  });
  const effect = rule.effect === undefined ? TEAMS_MAKEUP_EFFECTS.RAISE : text(rule.effect);
  if (!Object.values(TEAMS_MAKEUP_EFFECTS).includes(effect)) fail('Choose "Link only" or "Raise the grade".');
  const cap = rule.cap === undefined || rule.cap === null || rule.cap === '' ? TEAMS_MAKEUP_DEFAULT_CAP : Number(rule.cap);
  if (!Number.isInteger(cap) || cap < 1 || cap > 100) fail('The highest grade a make-up can give is a whole number from 1 to 100.');
  return { columns, rule: { options, need: 1, cap, effect } };
};

// The lessons that write to one TEAMS assignment of one section, by the
// class's own sync state: what the sync recorded (columnMap), and what the
// teacher matched for a lesson the sync has not written yet.
const columnOfLesson = (classState, targetKey, sectionRef) => {
  const ledgerKey = `${text(targetKey)}@${text(sectionRef)}`;
  return text(asMap(classState?.columnMap)[ledgerKey]) || text(asMap(classState?.matches)[ledgerKey]?.columnId);
};
export const teamsLessonKeysOfColumn = (classState = {}, sectionRef = '', columnId = '') => {
  const suffix = `@${text(sectionRef)}`;
  const wanted = text(columnId);
  const keys = new Set();
  const consider = (ledgerKey) => {
    if (!ledgerKey.endsWith(suffix)) return;
    const targetKey = ledgerKey.slice(0, -suffix.length);
    if (wanted && columnOfLesson(classState, targetKey, sectionRef) === wanted) keys.add(targetKey);
  };
  Object.keys(asMap(classState?.columnMap)).forEach(consider);
  Object.keys(asMap(classState?.matches)).forEach(consider);
  return [...keys];
};

/**
 * The class's rules after one request. Answers `{ makeupRules, makeups }`, the
 * two stored maps as they should now be. Setting a rule writes `makeupRules`
 * alone; clearing one also drops an older link under the same key, so it does
 * not come back.
 *
 * `titles`: { [assignmentId]: title }, read by the callable.
 */
export const applyTeamsMakeupRuleRequest = (classState = {}, request = {}, { classId = '', titles = {}, by = '', at = '' } = {}) => {
  const makeupRules = { ...asMap(classState?.makeupRules) };
  const makeups = { ...asMap(classState?.makeups) };
  (request.columns || []).forEach(({ sectionRef, columnId }) => {
    const key = teamsMakeupRuleKey(sectionRef, columnId);
    if (!request.rule) { delete makeupRules[key]; delete makeups[key]; return; }
    // A make-up cannot make up itself.
    const own = new Set(teamsLessonKeysOfColumn(classState, sectionRef, columnId));
    if (request.rule.options.some((option) => own.has(teamsMakeupOptionTargetKey(classId, option)))) fail('A make-up cannot be the make-up for its own TEAMS assignment. Choose other work.');
    makeupRules[key] = {
      options: request.rule.options.map((option) => ({ ...option, title: text(titles?.[option.assignmentId]).slice(0, 200) })),
      need: 1,
      cap: request.rule.cap,
      effect: request.rule.effect,
      at: text(at),
      by: text(by),
    };
  });
  const count = new Set([...Object.keys(makeupRules), ...Object.keys(makeups)]).size;
  if (count > TEAMS_MAKEUP_RULE_LIMITS.rulesPerClass) fail(`A class can have at most ${TEAMS_MAKEUP_RULE_LIMITS.rulesPerClass} make-ups.`);
  return { makeupRules, makeups };
};

const sameRule = (left, right) => left.cap === right.cap && left.effect === right.effect
  && left.options.length === right.options.length
  && left.options.every((option, index) => option.assignmentId === right.options[index].assignmentId && option.section === right.options[index].section);

export const TEAMS_MAKEUP_SKIPPED = Object.freeze({
  SECTIONS_DIFFER: 'sectionsDiffer',
  SHARED_COLUMN: 'sharedColumn',
  ITSELF: 'itself',
  LESSON_NOT_PUBLISHED: 'lessonNotPublished',
  NOT_READ: 'notRead',
  NOT_IN_COPY: 'notInCopy',
  NOT_OUT_OF_100: 'notOutOf100',
  TOO_MANY: 'tooMany',
  RECORD_FULL: 'recordFull',
  SECTION_NOT_LINKED: 'sectionNotLinked',
});

const linkedSectionsOf = (classState) => (Array.isArray(classState?.sections) ? classState.sections : []).map((entry) => text(entry?.sectionRef)).filter(Boolean);

/**
 * The raise rule on one LESSON, or why there is none to apply.
 * Answers `{ rule }`, `{ skipped }` or null (no raise rule at all).
 *
 * A published grade is not split by TEAMS section, so in a class linked to
 * more than one section the rule applies only when the lesson's TEAMS
 * assignment in EVERY linked section carries the same raise rule. Anything
 * less raises nobody, rather than raising a section the teacher gave no rule.
 */
export const teamsLessonRaiseRule = ({ classId = '', classState = {}, targetKey = '', rules = null } = {}) => {
  const all = rules || effectiveTeamsMakeupRules(classState);
  const found = linkedSectionsOf(classState).map((sectionRef) => {
    const columnId = columnOfLesson(classState, targetKey, sectionRef);
    const rule = columnId ? all[teamsMakeupRuleKey(sectionRef, columnId)] || null : null;
    return { sectionRef, columnId, rule: rule?.effect === TEAMS_MAKEUP_EFFECTS.RAISE ? rule : null };
  });
  const raising = found.filter((entry) => entry.rule);
  if (!raising.length) return null;
  if (raising.length !== found.length || raising.some((entry) => !sameRule(entry.rule, raising[0].rule))) return { skipped: TEAMS_MAKEUP_SKIPPED.SECTIONS_DIFFER };
  // A TEAMS assignment two lessons write to belongs to neither.
  if (raising.some((entry) => teamsLessonKeysOfColumn(classState, entry.sectionRef, entry.columnId).length !== 1)) return { skipped: TEAMS_MAKEUP_SKIPPED.SHARED_COLUMN };
  const rule = raising[0].rule;
  if (rule.options.some((option) => teamsMakeupOptionTargetKey(classId, option) === text(targetKey))) return { skipped: TEAMS_MAKEUP_SKIPPED.ITSELF };
  return { rule };
};

/**
 * The raise rule on one HAND-MADE TEAMS assignment (no lesson writes to it),
 * or null. `column` is the gradebook copy's column.
 */
export const teamsHandMadeRaiseRule = ({ classState = {}, sectionRef = '', column = null, rules = null } = {}) => {
  const columnId = text(column?.id);
  if (!columnId) return null;
  const rule = (rules || effectiveTeamsMakeupRules(classState))[teamsMakeupRuleKey(sectionRef, columnId)];
  if (!rule || rule.effect !== TEAMS_MAKEUP_EFFECTS.RAISE) return null;
  if (teamsLessonKeysOfColumn(classState, sectionRef, columnId).length) return null;
  // A MathMaster score is out of 100; so must the TEAMS assignment be.
  if (column.max !== 100) return { skipped: TEAMS_MAKEUP_SKIPPED.NOT_OUT_OF_100 };
  return { rule };
};

/**
 * One student's score on a rule's make-up, from the class's published
 * targets AS PUBLISHED (before any rule: no chains).
 * `{ final, score }`: final only when the make-up has closed for the student.
 * A confirmed integrity zero is a final 0.
 */
export const teamsMakeupOptionScore = ({ classId = '', rule = null, targetOf = new Map(), studentId = '' } = {}) => {
  const option = rule?.options?.[0];
  const target = option ? targetOf.get(teamsMakeupOptionTargetKey(classId, option)) || null : null;
  if (!target || target.closed !== true) return { final: false, score: null };
  const row = (Array.isArray(target.rows) ? target.rows : []).find((entry) => text(entry?.studentId) === text(studentId));
  // UNDER REVIEW (owner 2026-12-03): a make-up the teacher marked for
  // integrity review does not count until the review is closed. The mark is
  // the one the publish puts on the make-up's own row from the teacher's
  // review log (`holdRaise`, integrityReviewHolds.mjs), which never marks a
  // decided zero: that is a final 0.
  if (row?.holdRaise === true) return { final: false, score: null, review: true };
  // A PRACTICE PASS IS NOT A SCORE (owner 2026-12-04): the 100 a pass puts on
  // a Practice (teamsPracticePass.mjs) is no make-up work, so it raises
  // nothing else. A lesson sent as one grade counts as the student's own
  // grade, without the pass (`passFrom`).
  if (row?.pass === true && !Number.isInteger(row.passFrom)) return { final: false, score: null };
  // NO CHAINS, FROM STORED TARGETS TOO. The publish hands in targets before
  // any rule. The student's card reads the STORED ones, where a make-up that
  // another rule raised holds its raised grade and, beside it, the grade it
  // had (`makeup.from`). The make-up's own score is the one it had; a row a
  // rule made for a student who turned nothing in (`missing`) is no score.
  if (row?.makeup?.missing === true) return { final: false, score: null };
  // (The pass is applied before the rules, so the student's own grade is
  // `passFrom` where there is one, else what the row had before a rule.)
  const own = row?.pass === true ? row.passFrom : (isNumber(row?.makeup?.from) ? row.makeup.from : row?.grade);
  const score = row ? Number(own) : NaN;
  return Number.isInteger(score) && score >= 0 && score <= 100 ? { final: true, score } : { final: false, score: null };
};

/**
 * What a raise rule does to one grade on a lesson.
 * `{ grade, raised, from?, waiting?, to? }`. `waiting: 'review'`: the raise is
 * held while the teacher reviews the student's work on the original.
 */
export const teamsMakeupOutcome = ({ rule, original, verdict = false, holdRaise = false, option = { final: false, score: null } }) => {
  const same = { grade: original, raised: false };
  // The teacher's integrity decision stands: its 0 stays 0.
  if (verdict === true || !rule || rule.effect !== TEAMS_MAKEUP_EFFECTS.RAISE || !isNumber(original)) return same;
  if (!option.final) return same;
  const grade = raisedTeamsGrade({ original, score: option.score, cap: rule.cap });
  if (!(grade > original)) return same;
  if (holdRaise === true) return { ...same, waiting: 'review', to: grade };
  return { grade, raised: true, from: original };
};

/*
 * A RAISE ONCE GIVEN IS KEPT (owner 2026-12-03: "Keep them"). No student's
 * TEAMS grade may drop because a setting changed. Each raise a rule gives on
 * a lesson is recorded on the class document:
 *
 *   makeupRaised["<targetKey>"]["<studentId>"] = the raised grade
 *
 * and every publish stores the higher of that and the lesson's current
 * grade. So the grade stays after the rule is removed, after it is made a
 * link, and after a later, lower make-up score. Only a confirmed integrity
 * zero takes it away: on the original, or on the make-up that gave the
 * raise (makeupRaisedBy). (A hand-made TEAMS assignment needs no
 * record: the sync never lowers a grade there.)
 */
export const teamsMakeupRaisedState = (classState = {}) => {
  const out = {};
  Object.entries(asMap(classState?.makeupRaised)).forEach(([targetKey, students]) => {
    if (!TARGET_KEY.test(targetKey)) return;
    const kept = Object.entries(asMap(students)).filter(([studentId, grade]) => text(studentId) && Number.isInteger(grade) && grade >= 1 && grade <= 100);
    if (kept.length) out[targetKey] = Object.fromEntries(kept);
  });
  return out;
};

/*
 * WHICH MAKE-UPS RAISED A LESSON, kept beside the record of raises:
 *
 *   makeupRaisedBy["<targetKey>"] = ["<the make-up's target key>", ...]
 *
 * So a confirmed integrity zero on a make-up takes back the raise it gave
 * (owner 2026-12-03), even after its rule is removed or made a link.
 */
export const teamsMakeupRaisedByState = (classState = {}, raised = teamsMakeupRaisedState(classState)) => {
  const out = {};
  Object.entries(asMap(classState?.makeupRaisedBy)).forEach(([targetKey, options]) => {
    if (!raised[targetKey] || !Array.isArray(options)) return;
    const keys = [...new Set(options.filter((key) => typeof key === 'string' && TARGET_KEY.test(key)))].slice(0, TEAMS_MAKEUP_RULE_LIMITS.raisedByPerTarget);
    if (keys.length) out[targetKey] = keys;
  });
  return out;
};

/** The linked sections whose gradebook copy a publish must read: those with a raise rule on a hand-made assignment. */
export const teamsMakeupCopySections = (classState = {}) => {
  const linked = new Set(linkedSectionsOf(classState));
  const needed = new Set();
  Object.entries(effectiveTeamsMakeupRules(classState)).forEach(([key, rule]) => {
    if (rule.effect !== TEAMS_MAKEUP_EFFECTS.RAISE) return;
    const at = key.indexOf('|');
    const sectionRef = at < 0 ? '' : key.slice(0, at);
    if (linked.has(sectionRef) && !teamsLessonKeysOfColumn(classState, sectionRef, key.slice(at + 1)).length) needed.add(sectionRef);
  });
  return [...needed];
};

/**
 * THE CLASS'S TARGETS WITH ITS RULES APPLIED. The one place a rule changes
 * what the sync sends.
 *
 *   targets   the class's lesson targets, checked (normalizeTeamsTargets),
 *             with the review holds on them (applyIntegrityReviewHolds)
 *   copies    { [sectionRef]: gradebook copy } for teamsMakeupCopySections
 *   roster    Map(studentId -> district ID), the class's own
 *   previous  the targets stored before this publish, so a cell the sync
 *             already raised keeps saying what it was raised from
 *   maxTargets  how many targets the class may hold in all
 *
 * Answers the targets, what was done, and `makeupRaised` (the record of
 * raises given, to store when `raisedChanged`).
 *
 * A class with no raise rule and no raise on record gets its targets back
 * untouched, the same objects: nothing is added to any of them.
 */
export const applyTeamsMakeupRules = ({ classId = '', classState = {}, targets = [], copies = {}, roster = new Map(), previous = [], maxTargets = Infinity } = {}) => {
  const lessons = (targets || []).filter((target) => !isTeamsMakeupRaiseKey(classId, target?.key));
  const report = { raised: 0, waiting: 0, handMade: 0, skipped: [] };
  const rules = effectiveTeamsMakeupRules(classState);
  // The raises already given (see teamsMakeupRaisedState): kept for good.
  const kept = teamsMakeupRaisedState(classState);
  const keptBy = teamsMakeupRaisedByState(classState, kept);
  const unchanged = () => ({ targets: lessons, ...report, makeupRaised: kept, makeupRaisedBy: keptBy, raisedChanged: false });
  if (!Object.values(rules).some((rule) => rule.effect === TEAMS_MAKEUP_EFFECTS.RAISE) && !Object.keys(kept).length) return unchanged();

  // Every make-up score is read from the grades as published, never from a
  // grade another rule has raised.
  const targetOf = new Map(lessons.map((target) => [text(target.key), target]));
  const skip = (key, reason) => report.skipped.push({ key, reason });

  let raisedChanged = false;
  let bytes = JSON.stringify(kept).length;
  const keptOf = (targetKey, studentId) => kept[targetKey]?.[studentId];
  // Record a raise before it is given. False: the record is full, so the
  // raise is not given at all (a raise that is not recorded could be lost).
  const record = (targetKey, studentId, grade, optionKey) => {
    const before = keptOf(targetKey, studentId);
    if (before >= grade) return true;
    const by = keptBy[targetKey] || [];
    if (!by.includes(optionKey)) {
      if (by.length >= TEAMS_MAKEUP_RULE_LIMITS.raisedByPerTarget) return false;
      keptBy[targetKey] = [...by, optionKey];
      raisedChanged = true;
    }
    if (before === undefined) {
      const cost = studentId.length + 8 + (kept[targetKey] ? 0 : targetKey.length + 6);
      if (bytes + cost > TEAMS_MAKEUP_RULE_LIMITS.raisedBytes) return false;
      bytes += cost;
    }
    kept[targetKey] = { ...kept[targetKey], [studentId]: grade };
    raisedChanged = true;
    return true;
  };
  const forget = (targetKey, studentId) => {
    if (keptOf(targetKey, studentId) === undefined) return;
    const { [studentId]: _gone, ...rest } = kept[targetKey];
    if (Object.keys(rest).length) kept[targetKey] = rest; else { delete kept[targetKey]; delete keptBy[targetKey]; }
    raisedChanged = true;
  };
  const decidedZero = (optionKey, studentId) => (targetOf.get(optionKey)?.rows || []).some((row) => text(row?.studentId) === studentId && row.verdict === true);

  const out = lessons.map((target) => {
    const key = text(target.key);
    const found = teamsLessonRaiseRule({ classId, classState, targetKey: key, rules });
    if (found?.skipped) skip(key, found.skipped);
    const rule = found?.rule || null;
    if (!rule && !kept[key]) return target;
    let changed = false;
    let full = false;
    const optionKey = rule ? teamsMakeupOptionTargetKey(classId, rule.options[0]) : '';
    const optionFor = (studentId) => (rule ? teamsMakeupOptionScore({ classId, rule, targetOf, studentId }) : { final: false, score: null });
    // A CONFIRMED INTEGRITY ZERO ON A MAKE-UP takes back the raise it gave
    // (owner 2026-12-03), as one on the original does. The next publish
    // sends the grade without it.
    Object.keys(kept[key] || {}).forEach((studentId) => {
      if ((keptBy[key] || []).some((by) => decidedZero(by, studentId))) forget(key, studentId);
    });
    const rows = (target.rows || []).map((row) => {
      const studentId = text(row.studentId);
      // The teacher's integrity decision wins over any raise, kept ones too.
      if (row.verdict === true) { forget(key, studentId); return row; }
      const outcome = teamsMakeupOutcome({ rule, original: row.grade, holdRaise: row.holdRaise === true, option: optionFor(studentId) });
      let grade = row.grade;
      if (outcome.raised) {
        if (record(key, studentId, outcome.grade, optionKey)) grade = outcome.grade; else full = true;
      }
      // A raise once given stays: after the rule is removed or made a link,
      // and after a later, lower make-up score.
      const before = keptOf(key, studentId);
      if (before > grade) grade = before;
      if (grade > row.grade) { changed = true; report.raised += 1; return { ...row, grade, makeup: { from: row.grade } }; }
      if (outcome.waiting) { changed = true; report.waiting += 1; return { ...row, makeup: { waiting: outcome.waiting, to: outcome.to } }; }
      return row;
    });
    // NOTHING TURNED IN on a closed lesson counts as 0 (owner 2026-12-03): a
    // finished make-up gives the make-up score held to the cap. Excused,
    // extended and held students are left exactly as they are.
    let unresolved = target.unresolved || [];
    if (target.closed === true) {
      const graded = new Set(rows.map((row) => text(row.studentId)));
      unresolved = unresolved.filter((entry) => {
        const studentId = text(entry?.studentId);
        if (!studentId || graded.has(studentId) || text(entry.reason) !== TEAMS_NO_GRADE_REASON) return true;
        const option = optionFor(studentId);
        let grade = option.final ? raisedTeamsGrade({ original: 0, score: option.score, cap: rule.cap }) : 0;
        if (grade > 0) {
          if (!record(key, studentId, grade, optionKey)) { full = true; grade = 0; }
        }
        grade = Math.max(grade, keptOf(key, studentId) || 0);
        if (!(grade > 0)) return true;
        changed = true;
        report.raised += 1;
        graded.add(studentId);
        rows.push({ studentId, sisStudentId: text(entry.sisStudentId), grade, makeup: { from: 0, missing: true } });
        return false;
      });
    }
    if (full) skip(key, TEAMS_MAKEUP_SKIPPED.RECORD_FULL);
    return changed ? { ...target, rows, unresolved } : target;
  });

  // Hand-made TEAMS assignments: a rule whose assignment no lesson writes to.
  const linked = new Set(linkedSectionsOf(classState));
  const studentOf = new Map();
  [...roster].forEach(([studentId, sis]) => studentOf.set(text(sis), studentOf.has(text(sis)) ? '' : text(studentId)));
  const before = new Map((previous || []).filter((target) => target?.raiseOnly).map((target) => [text(target.key), target]));
  Object.entries(rules).sort(([left], [right]) => left.localeCompare(right)).forEach(([ruleKey, rule]) => {
    if (rule.effect !== TEAMS_MAKEUP_EFFECTS.RAISE) return;
    const at = ruleKey.indexOf('|');
    const sectionRef = at < 0 ? '' : ruleKey.slice(0, at);
    const columnId = at < 0 ? '' : ruleKey.slice(at + 1);
    const lessonKeys = teamsLessonKeysOfColumn(classState, sectionRef, columnId);
    if (lessonKeys.length) {
      // A lesson's assignment: applied above, when the lesson is published.
      if (lessonKeys.every((key) => !targetOf.has(key))) skip(ruleKey, TEAMS_MAKEUP_SKIPPED.LESSON_NOT_PUBLISHED);
      return;
    }
    if (!linked.has(sectionRef)) { skip(ruleKey, TEAMS_MAKEUP_SKIPPED.SECTION_NOT_LINKED); return; }
    const copy = copies?.[sectionRef] || null;
    if (!copy || !Array.isArray(copy.columns) || !Array.isArray(copy.students)) { skip(ruleKey, TEAMS_MAKEUP_SKIPPED.NOT_READ); return; }
    const column = copy.columns.find((entry) => text(entry?.id) === columnId) || null;
    if (!column) { skip(ruleKey, TEAMS_MAKEUP_SKIPPED.NOT_IN_COPY); return; }
    const found = teamsHandMadeRaiseRule({ classState, sectionRef, column, rules });
    if (!found) return;
    if (found.skipped) { skip(ruleKey, found.skipped); return; }
    const key = teamsMakeupRaiseKey(classId, sectionRef, columnId);
    if (!TARGET_KEY.test(key)) { skip(ruleKey, TEAMS_MAKEUP_SKIPPED.TOO_MANY); return; }
    const earlier = new Map((before.get(key)?.rows || []).map((row) => [text(row?.studentId), row]));
    const raisedBefore = report.handMade;
    const rows = copy.students.flatMap((student) => {
      const sisStudentId = text(student?.sis);
      const studentId = studentOf.get(sisStudentId) || '';
      const cell = student?.grades?.[columnId];
      // Only a number TEAMS already holds is ever raised: not a blank, not a code.
      if (!studentId || !isNumber(cell)) return [];
      const option = teamsMakeupOptionScore({ classId, rule, targetOf, studentId });
      if (!option.final) return [];
      const grade = raisedTeamsGrade({ original: cell, score: option.score, cap: rule.cap });
      if (grade > cell) { report.handMade += 1; return [{ studentId, sisStudentId, grade, makeup: { from: cell } }]; }
      // Already raised by an earlier sync: kept, so the teacher's screen still
      // says what it was raised from. It asks TEAMS for nothing.
      const was = earlier.get(studentId);
      if (was && was.grade === cell && Math.min(option.score, rule.cap) === cell && isNumber(was.makeup?.from)) return [{ studentId, sisStudentId, grade: cell, makeup: { from: was.makeup.from } }];
      return [];
    });
    const toRaise = report.handMade - raisedBefore;
    if (!rows.length) return;
    if (out.length >= maxTargets) { report.handMade -= toRaise; skip(ruleKey, TEAMS_MAKEUP_SKIPPED.TOO_MANY); return; }
    out.push({
      key,
      classId: text(classId),
      name: `Make-up raises: ${text(column.name)}`.slice(0, 120),
      category: text(column.category),
      assignedDate: '',
      dueDate: text(column.dueDate),
      closed: true,
      countedWeight: 1,
      raiseOnly: { sectionRef, columnId },
      rows,
      withheld: [],
      excused: [],
      unresolved: [],
    });
  });
  return { targets: out, ...report, makeupRaised: kept, makeupRaisedBy: keptBy, raisedChanged };
};
