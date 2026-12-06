// THE TEAMS AUDIT GRID (phase 2b of the make-up rules plan,
// docs/plans/2026-12-03-teams-make-up-rules.md, owner 2026-12-03: "a
// gradebook TEAMS type clone the teacher can quickly audit that the platform
// and TEAMS are synced").
//
// One grid per linked TEAMS section, laid out as TEAMS lays it out: a row for
// each student on the TEAMS roster in TEAMS's order, a column for each TEAMS
// assignment in TEAMS's order. Each cell is TEAMS's grade, flagged where
// MathMaster's would-send grade differs, with the reason in plain words, and
// a short "where this grade comes from".
//
// WHAT IT READS. Nothing of its own. It is built from one answer the server
// already gives Grade Export (getTeamsSyncMirror): per section, the stored
// TEAMS gradebook copy (teamsGradebookCopy.mjs: every assignment and grade
// TEAMS showed) and the mirror (teamsSyncMirror.mjs: for each lesson section
// the sync sends, the grade the stored publish target holds and what the sync
// would do with it, as the engine planned it at that reading). The class's
// current targets, built in the browser from what Grade Export already holds,
// only say which grades changed in MathMaster since that reading. So: no read
// per cell, per student or per column.
//
// It never decides a grade. Every reason here is read from what the sync
// engine (teamsSyncEngine.mjs) said about the cell, so the grid cannot say
// something the sync would not do. Pure: no Firestore, no clock, no React.

import { makeupRuleSummary } from './teamsGradebookCopyView.js';

const text = (value) => String(value ?? '').trim();
const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

// A mirror cell: [district ID, MathMaster student, status, in TEAMS, in MathMaster, why].
const [SIS, STUDENT, STATUS, MATHMASTER, DETAIL] = [0, 1, 2, 4, 5];

const isBlank = (value) => value === undefined || value === null || text(value) === '';
const scoreOf = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const raw = text(value);
  return /^\d+(?:\.\d+)?$/.test(raw) ? Number(raw) : null;
};
/** A grade as TEAMS shows it: '' for blank, a number's digits, or a code (EX, NG…). */
export const auditValueText = (value) => (isBlank(value) ? '' : String(value).trim());

const isMakeupRaiseKey = (targetKey) => text(targetKey).includes('__makeup:');

/*
 * THE REASONS. `code` is stable (tests, data attributes, filters); `words`
 * is what the teacher reads in the cell; `differs`: TEAMS and MathMaster do
 * not agree here, so the cell is flagged and counted. A reason that does not
 * differ (a raise already in TEAMS, an excused blank) is still explained when
 * the cell is opened, and is not flagged.
 */
export const AUDIT_REASONS = Object.freeze({
  WAITING: 'waiting',
  SENT: 'sent',
  REVIEW: 'review',
  MAKEUP: 'makeup',
  VERDICT: 'verdict',
  PRACTICE_PASS: 'practicePass',
  EXCUSED: 'excused',
  KEPT_HIGHER: 'keptHigher',
  CODE: 'code',
  CLEARED: 'cleared',
  NOT_IN_TEAMS: 'notInTeams',
  NOT_ON_ROSTER: 'notOnRoster',
  NOT_ON_SECTION_FOR_DUE: 'notOnSectionForDue',
  EXTRA_NO_ZERO: 'extraNoZero',
  NOT_FINAL: 'notFinal',
  NEEDS_REVIEW: 'needsReview',
  NOT_CHOSEN: 'notChosen',
  NOT_SENT: 'notSent',
  CHANGED: 'changed',
  BLOCKED: 'blocked',
  STUCK: 'stuck',
  MATCH: 'match',
  TEAMS_ONLY: 'teamsOnly',
});
const R = AUDIT_REASONS;

/**
 * One cell's reason, from what the engine said about it.
 *
 *   teams      TEAMS's value as the copy holds it ('' blank, a number, a code)
 *   cell       the mirror cell for this student and lesson, or null
 *   onRoster   the student is on this TEAMS section's roster
 *   inTeams    the lesson has a TEAMS assignment in this section
 *   route      '' counted, 'zero' (#Count 0), 'none' (not sent)
 *   chosen     a sync sends this lesson (the class's "only the lessons I check")
 *   current    MathMaster's grade now (the class's current target), or undefined
 *              when the browser did not build one; null: no grade now
 *   lesson     true when a MathMaster lesson (or a make-up rule) writes to this column
 *
 * { code, words, differs, mathmaster }: `mathmaster` is the grade MathMaster
 * would send ('' for none).
 */
// A grade a Practice Pass gave, or kept when a pass was undone (the server's
// words, teamsSyncEngine.mjs passNote): expected, never "changed in
// MathMaster". The grade the browser builds is the student's own, before the
// pass, so it is never compared with the pass's (review of #731).
const PASS_NOTE = /(?:^|\. )Practice Pass(?:: Practice counted as 100, from \d+| undone: kept at \d+[^.]*)?(?=$|\.)/;
const PASS_UNDONE = /Practice Pass undone/;

export const auditCellReason = (input = {}) => {
  const found = cellReason(input);
  const detail = text(input.cell?.[DETAIL]);
  if (!input.cell || !PASS_NOTE.test(detail)) return found;
  // A PRACTICE PASS cell is labelled as one. Where TEAMS already holds it,
  // it is expected: no difference. A pass still to send says so.
  const label = PASS_UNDONE.test(detail) ? 'Practice Pass undone' : 'Practice Pass';
  if (found.code === R.MATCH) return { ...found, code: R.PRACTICE_PASS, words: label, differs: false };
  if (found.code === R.WAITING) return { ...found, code: R.PRACTICE_PASS, words: `${label}: waiting to send` };
  return found;
};

const cellReason = ({ teams = '', cell = null, onRoster = true, inTeams = true, route = '', chosen = true, current, lesson = true } = {}) => {
  const teamsText = auditValueText(teams);
  const teamsScore = scoreOf(teams);
  if (!lesson) return { code: R.TEAMS_ONLY, words: '', differs: false, mathmaster: '' };
  const desired = cell ? cell[MATHMASTER] : null;
  const mathmaster = isBlank(desired) ? '' : String(desired);
  const status = text(cell?.[STATUS]);
  const detail = text(cell?.[DETAIL]);
  const reason = (code, words, differs) => ({ code, words, differs, mathmaster });

  // Not sent: the teacher's route. What TEAMS has stays; nothing is compared.
  if (route === 'none') return reason(R.NOT_SENT, 'not sent (your route)', false);
  if (!cell) {
    if (!onRoster) return reason(R.NOT_ON_ROSTER, 'student not on TEAMS roster', false);
    return { code: R.MATCH, words: '', differs: false, mathmaster: '' };
  }
  // Blocked: the sync had a grade for them and cannot send it. On the roster,
  // but not on the section on the assignment's due date (TEAMS's entry and
  // exit dates), is said as that, not as "not on the roster".
  if (onRoster && status === 'blocked' && /for the due date/i.test(detail)) return reason(R.NOT_ON_SECTION_FOR_DUE, 'not on this TEAMS section on the due date', true);
  if (!onRoster || status === 'blocked') return reason(R.NOT_ON_ROSTER, 'student not on TEAMS roster', status === 'blocked' || !isBlank(desired));
  // MathMaster's grade moved since TEAMS was read: the reading's verdict is old.
  const now = current === undefined ? undefined : (current === null ? '' : String(current));
  const raisedByRule = /Raised by make-up rule/.test(detail);
  const byPass = PASS_NOTE.test(detail);
  const movedOn = now !== undefined && now !== mathmaster && !byPass && !(raisedByRule && scoreOf(mathmaster) !== null && scoreOf(now) !== null && scoreOf(mathmaster) >= scoreOf(now));
  if (movedOn && now !== '' && now !== teamsText) {
    return { code: R.CHANGED, words: `changed in MathMaster to ${now}: Preview to check`, differs: true, mathmaster: now };
  }
  // It moved to exactly what TEAMS has: they agree now, whatever the reading said.
  if (movedOn && now !== '' && now === teamsText) return { code: R.MATCH, words: '', differs: false, mathmaster: now };
  if (!inTeams) return reason(R.NOT_IN_TEAMS, 'not in TEAMS', !isBlank(desired));

  // A grade the reading planned to send (or had sent) that a newer reading of
  // TEAMS already shows: the copy can be newer than the mirror, since a copy
  // needs only its own section read. They agree now.
  if ((status === 'queued' || status === 'delivered') && chosen && mathmaster !== '' && teamsText === mathmaster) return reason(R.MATCH, '', false);
  if (/waiting for your integrity review/i.test(detail)) return reason(R.REVIEW, 'held: under integrity review', true);
  if (detail.startsWith('Integrity decision')) return reason(R.VERDICT, 'integrity decision: 0', true);
  if (status === 'queued') {
    if (!chosen) return reason(R.NOT_CHOSEN, 'not checked to sync', true);
    if (raisedByRule) return reason(R.MAKEUP, 'raised by make-up rule', true);
    if (/clearing provisional/.test(detail)) return reason(R.WAITING, 'waiting to send: clears an open-lesson score', true);
    return reason(R.WAITING, 'waiting to send', true);
  }
  if (status === 'delivered') {
    if (/not persisting/i.test(detail)) return reason(R.STUCK, 'sent, but TEAMS does not keep it', true);
    return reason(R.SENT, 'sent, not yet seen in TEAMS', true);
  }
  if (status === 'excused') {
    // Extra credit never sends a 0 (teamsSyncServer.mjs applyTeamsRoutes).
    if (/Extra credit: no 0 is sent/.test(detail)) return reason(R.EXTRA_NO_ZERO, `extra credit: no 0 is sent${teamsText ? `, TEAMS has ${teamsText}` : ''}`, false);
    const pass = /Practice Pass/i.test(detail);
    const words = pass ? `Practice Pass${teamsText ? ` ${teamsText}` : ''}` : `excused${teamsText ? `, TEAMS has ${teamsText}` : ''}`;
    // Excused sends nothing: TEAMS's own value (often the teacher's 100 or EX) is the teacher's.
    return reason(pass ? R.PRACTICE_PASS : R.EXCUSED, words, teamsScore !== null);
  }
  if (status === 'preserved') {
    const code = /^TEAMS code (\S+) kept/.exec(detail);
    if (code) return reason(R.CODE, `TEAMS code ${code[1]} kept`, !isBlank(desired));
    if (detail.startsWith('Cleared in TEAMS')) return reason(R.CLEARED, 'cleared in TEAMS, left blank', !isBlank(desired));
    const kept = /TEAMS keeps (\d+(?:\.\d+)?); MathMaster has (\d+(?:\.\d+)?)/.exec(detail);
    if (kept && Number(kept[1]) > Number(kept[2])) return reason(R.KEPT_HIGHER, 'typed in TEAMS, higher, kept', true);
    if (/make-up rule changes nothing/.test(detail)) return reason(R.MATCH, '', false);
    return reason(R.KEPT_HIGHER, 'kept as TEAMS has it', teamsText !== mathmaster && !isBlank(desired));
  }
  if (status === 'held') {
    if (/Needs teacher review|needs review/i.test(detail)) return reason(R.NEEDS_REVIEW, 'needs your review', teamsScore !== null);
    if (/provisional .* remains/.test(detail)) return reason(R.NOT_FINAL, 'not final: open-lesson score still in TEAMS', true);
    if (/Not final yet|reopened|extension/i.test(detail)) return reason(R.NOT_FINAL, 'not final yet', false);
    if (/Waiting for the TEAMS assignment/.test(detail)) return reason(R.NOT_IN_TEAMS, 'not in TEAMS', !isBlank(desired));
    if (!isBlank(desired) && mathmaster !== teamsText) return reason(R.BLOCKED, detail ? detail.charAt(0).toLowerCase() + detail.slice(1) : 'waiting', true);
    return reason(R.NOT_FINAL, isBlank(desired) ? 'no final grade yet' : 'waiting', false);
  }
  // verified, or anything else that agrees.
  if (!isBlank(desired) && teamsText !== mathmaster && scoreOf(desired) !== teamsScore) {
    return reason(R.WAITING, 'waiting to send', true);
  }
  return reason(R.MATCH, '', false);
};

const SOURCE_WORDS = Object.freeze({
  created: 'MathMaster made this TEAMS assignment',
  matched: 'your own TEAMS assignment, matched to a MathMaster lesson',
  makeup: 'your own TEAMS assignment; a make-up rule raises grades here',
  teams: 'only in TEAMS: MathMaster sends nothing here',
  missing: 'not in TEAMS yet: the next sync makes it',
});
const ROUTE_WORDS = Object.freeze({
  zero: 'Route: #Count 0 (a make-up; it does not count in the average).',
  none: 'Route: Not sent. MathMaster sends nothing for it; TEAMS keeps what it has.',
  extra: 'Route: Extra credit. The sync makes its TEAMS assignment with Extra Credit Only Y and never sends a 0 for it.',
});
/*
 * EXTRA CREDIT IN "WHERE THIS GRADE COMES FROM" (review round 2 of #731): only
 * what is true for this class. While its extra credit writes are off, the
 * sync makes and sets nothing for extra credit and the lesson goes as
 * Counted (teamsRoutesInForce); on a teacher's own TEAMS assignment the sync
 * never changes Extra Credit Only.
 */
export const AUDIT_EXTRA_OFF_WORDS = 'Route: Extra credit, which is not on yet: it turns on after a live check in TEAMS. Until then this lesson goes to TEAMS as Counted, and the sync sets no Extra Credit Only.';
export const AUDIT_EXTRA_OWN_WORDS = 'Route: Extra credit. This is your own TEAMS assignment, so its Extra Credit Only stays as you set it. No 0 is sent for it.';
const routeWords = (column, grid) => {
  if (column.route !== 'extra') return ROUTE_WORDS[column.route] || '';
  if (grid?.extraCreditWrites !== true) return AUDIT_EXTRA_OFF_WORDS;
  return column.source === 'matched' ? AUDIT_EXTRA_OWN_WORDS : ROUTE_WORDS.extra;
};

/**
 * "Where this grade comes from": the lines shown when a cell is opened.
 * Plain sentences, the first always what TEAMS has.
 */
export const explainAuditCell = ({ grid, row, column, cell }) => {
  const lines = [];
  const readAt = grid?.readAt ? ` when TEAMS was last read` : '';
  lines.push(cell.teams ? `TEAMS has ${cell.teams}${readAt}.` : `TEAMS has no grade here${readAt}.`);
  const lessonWords = column.lessonName ? ` (${column.lessonName})` : '';
  lines.push(`This column: ${SOURCE_WORDS[column.source] || SOURCE_WORDS.teams}${lessonWords}.`);
  const routeLine = routeWords(column, grid);
  if (routeLine) lines.push(routeLine);
  // Extra credit as TEAMS shows it (Extra Credit Only), on any assignment.
  if (column.extraCredit === true) lines.push('TEAMS marks this assignment Extra Credit Only.');
  if (column.makeup) {
    // The whole rule: every option and how many are needed (review of #731).
    if (column.makeup.options?.length > 1) lines.push(`Make-up rule: ${column.makeup.summary} It never lowers a grade.`);
    else {
      lines.push(column.makeup.effect === 'raise'
        ? `Make-up rule: ${column.makeup.title || 'a MathMaster assignment'} can raise a grade here up to ${column.makeup.cap}. It never lowers one.`
        : `Make-up: ${column.makeup.title || 'a MathMaster assignment'} is linked for students, and changes no grade.`);
    }
  }
  if (cell.source) {
    if (cell.mathmaster !== '') lines.push(`MathMaster's grade: ${cell.mathmaster}${cell.reason.code === R.CHANGED ? ' (now; TEAMS was read before it changed)' : ''}.`);
    else if (column.source !== 'teams') lines.push('MathMaster has no grade to send for this student.');
    if (cell.detail) lines.push(`The sync said: ${cell.detail.replace(/\.$/, '')}.`);
  }
  if (!row.onRoster) lines.push('This student is not on this TEAMS section\'s roster, so nothing can be sent for them here. Check their schedule in TEAMS, or which section they belong to.');
  const next = {
    [R.WAITING]: 'The next sync sends MathMaster\'s grade.',
    [R.MAKEUP]: 'The next sync sends the raised grade. A raise is never taken back by a later, lower score.',
    [R.VERDICT]: 'The next sync writes the 0 you confirmed for an integrity incident over the TEAMS grade.',
    [R.REVIEW]: 'Nothing is sent until you close the integrity review in Student Support (or confirm a consequence).',
    [R.KEPT_HIGHER]: 'A grade typed in TEAMS that is higher than MathMaster\'s is never lowered. Nothing is sent.',
    [R.SENT]: 'Sent. The next reading of TEAMS should show it.',
    [R.STUCK]: 'TEAMS took the grade but did not keep it, several times. Check the cell in TEAMS.',
    [R.NOT_CHOSEN]: 'This lesson is not checked in "Only the lessons I check", so a sync skips it.',
    [R.CHANGED]: 'Press Preview in the extension to see what a sync would do now.',
    [R.NOT_IN_TEAMS]: 'The next sync makes the TEAMS assignment, then sends the grades.',
    [R.PRACTICE_PASS]: /Practice Pass(?:: Practice counted as 100| undone)/.test(cell.detail || '')
      ? 'A Practice Pass gave this grade (or kept it when the pass was undone). It is expected, not a change in MathMaster.'
      : 'A Practice Pass excuses Practice: MathMaster sends nothing, and leaves what TEAMS has.',
    [R.NOT_ON_SECTION_FOR_DUE]: 'TEAMS has this student on the section, but not on this assignment\'s due date (they joined after it, or left before it), so TEAMS takes no grade for that date. Check their entry date in TEAMS, or the due date.',
    [R.EXTRA_NO_ZERO]: 'Extra credit never sends a 0: skipping it does not count against the student. TEAMS keeps what it has.',
    [R.EXCUSED]: 'Excused: MathMaster sends nothing, and leaves what TEAMS has.',
    [R.CODE]: 'A code in TEAMS (EX and others) is never written over.',
    [R.CLEARED]: 'Someone cleared this grade in TEAMS after MathMaster wrote it. It stays blank until you type a grade or clear the decision.',
    [R.NOT_FINAL]: 'Nothing is sent until the student\'s grade is final.',
    [R.NEEDS_REVIEW]: 'MathMaster could not settle this grade. Review it in the gradebook.',
  }[cell.reason.code];
  if (next) lines.push(next);
  return lines;
};

const routeOf = (routes, targetKey) => {
  const post = routes && typeof routes === 'object' ? routes[targetKey]?.post : '';
  return post === 'zero' || post === 'none' || post === 'extra' ? post : '';
};

// The make-up rule on one TEAMS assignment, WHOLE (review of #731): every
// option and how many are needed, with a one-line summary in the make-up
// list's own words (makeupRuleSummary), never just its first option.
const ruleOf = (makeupRules, makeups, key, name = '') => {
  const rule = makeupRules?.[key];
  const option = rule?.options?.[0];
  if (option?.assignmentId) {
    const effect = rule.effect === 'raise' ? 'raise' : 'link';
    const cap = Number.isFinite(Number(rule.cap)) ? Number(rule.cap) : 70;
    const options = rule.options.map((entry) => ({ assignmentId: text(entry?.assignmentId), section: text(entry?.section), title: text(entry?.title) }));
    const need = rule.need === 'all' ? 'all' : (Number(rule.need) || 1);
    const choice = { assignmentId: options[0].assignmentId, section: options[0].section, title: options[0].title, effect, cap, ...(options.length > 1 ? { options, need } : {}) };
    return { title: options.map((entry) => entry.title || 'a MathMaster assignment').join(', '), effect, cap, options, need, summary: makeupRuleSummary({ name, choice }) };
  }
  const link = makeups?.[key];
  return link?.assignmentId ? { title: text(link.title), effect: 'link', cap: 70 } : null;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dueLabel = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
  return match ? `${MONTHS[Number(match[2]) - 1]} ${Number(match[3])}` : '';
};

/**
 * The grid for every linked section of one class.
 *
 *   sections     getTeamsSyncMirror's sections (each with `mirror` and `copy`)
 *   routes       getTeamsSyncMirror's routes
 *   extraCreditWrites  the class's stored switch (getTeamsSyncState's capabilities)
 *   selection    getTeamsSyncMirror's selection ({ mode, targetKeys })
 *   makeupRules  getTeamsSyncMirror's makeupRules (and `makeups`, the older links)
 *   targets      the class's current sync targets (buildTargets), or null
 *   studentIdFor (sisStudentId) => the MathMaster student id, or ''
 *   labelFor     ({ studentId, sisStudentId }) => the student's name
 *
 * Per section: { sectionRef, read, readAt, columns, rows, mismatches }.
 * Columns: TEAMS's, in TEAMS's order, then any lesson the sync has not made in
 * TEAMS yet. Rows: TEAMS's roster in TEAMS's order, then any student
 * MathMaster has a grade for who is not on it. Each column carries its count
 * of mismatches; each row's cells line up with the columns.
 */
export const buildTeamsAuditGrid = ({
  sections = [], routes = null, selection = null, makeupRules = {}, makeups = {}, targets = null,
  studentIdFor = () => '', labelFor = (row) => row.sisStudentId || '', extraCreditWrites = false,
} = {}) => {
  const chosenKeys = selection?.mode === 'chosen' ? new Set(selection.targetKeys || []) : null;
  const targetOf = new Map((targets || []).map((target) => [text(target.key), target]));
  const currentGrade = (targetKey, sis) => {
    if (!targets) return undefined;
    const target = targetOf.get(targetKey);
    if (!target) return undefined;
    const row = (target.rows || []).find((entry) => text(entry.sisStudentId) === sis);
    return row ? row.grade : null;
  };
  const unrouted = (sections || []).flatMap((section) => section?.mirror?.unrouted || []);
  const firstRead = (sections || []).findIndex((section) => section?.copy?.gradebook);
  return (sections || []).map((section, sectionIndex) => {
    const unroutedHere = sectionIndex === firstRead && unrouted.length ? unrouted : null;
    const sectionRef = text(section?.sectionRef);
    const copy = section?.copy?.gradebook || null;
    const mirror = section?.mirror || null;
    if (!copy) {
      return { sectionRef, read: false, tooLarge: section?.copy?.tooLarge === true, columns: [], rows: [], mismatches: 0, extraCreditWrites: extraCreditWrites === true };
    }
    // Which mirror lesson writes to which TEAMS column: a lesson before a
    // make-up rule's raise (a lesson that claims a column is that column's).
    const lessonsByColumn = new Map();
    const unplaced = [];
    (mirror?.lessons || []).forEach((lesson) => {
      const columnId = text(lesson.columnId);
      if (!columnId) { if (!lesson.removal) unplaced.push(lesson); return; }
      const before = lessonsByColumn.get(columnId);
      if (!before || (isMakeupRaiseKey(before.targetKey) && !isMakeupRaiseKey(lesson.targetKey))) lessonsByColumn.set(columnId, lesson);
    });
    const targetName = (key) => text(targetOf.get(key)?.name);
    const column = (base, lesson) => {
      const targetKey = text(lesson?.targetKey || base.lessonKey);
      const raiseOnly = isMakeupRaiseKey(targetKey);
      const source = !lesson && !base.lessonKey ? 'teams' : (raiseOnly ? 'makeup' : (base.missing ? 'missing' : (base.source === 'created' ? 'created' : 'matched')));
      return {
        id: base.id,
        name: text(base.name),
        category: text(base.category),
        due: dueLabel(base.dueDate),
        count: base.count ?? null,
        max: base.max ?? null,
        source,
        targetKey: source === 'teams' ? '' : targetKey,
        lessonName: raiseOnly || source === 'teams' ? '' : (targetName(targetKey) || text(lesson?.name)),
        route: source === 'teams' || raiseOnly ? '' : routeOf(routes, targetKey),
        chosen: !chosenKeys || raiseOnly || chosenKeys.has(targetKey),
        makeup: base.id && !base.missing ? ruleOf(makeupRules, makeups, `${sectionRef}|${base.id}`, text(base.name)) : null,
        // TEAMS's own Extra Credit Only, as the copy read it (true only when read as Y).
        extraCredit: base.extraCredit === true,
        lesson: lesson || null,
        inTeams: !base.missing,
      };
    };
    const columns = [
      ...(copy.columns || []).map((base) => column(base, lessonsByColumn.get(text(base.id)) || null)),
      // A lesson the sync has not made in TEAMS yet, after TEAMS's own.
      ...unplaced.filter((lesson) => routeOf(routes, lesson.targetKey) !== 'none').map((lesson) => column({
        id: `new:${lesson.targetKey}`, name: lesson.name, category: lesson.category, dueDate: lesson.dueDate, missing: true, lessonKey: lesson.targetKey, source: 'missing',
      }, lesson)),
    ];
    const roster = (copy.students || []).map((student) => text(student.sis));
    const teamsOf = new Map((copy.students || []).map((student) => [text(student.sis), student]));
    // Students MathMaster has a grade for who are not on this TEAMS roster.
    const extra = [];
    const seen = new Set(roster);
    columns.forEach((entry) => (entry.lesson?.cells || []).forEach((cell) => {
      const sis = text(cell[SIS]);
      if (sis && !seen.has(sis)) { seen.add(sis); extra.push({ sis, studentId: text(cell[STUDENT]) }); }
    }));
    const cellsOf = new Map(columns.map((entry) => [entry.id, new Map((entry.lesson?.cells || []).map((cell) => [text(cell[SIS]), cell]))]));
    // A class with two TEAMS sections: a student on neither roster (or on
    // both) is in no lesson's cells but in the mirror's `unrouted` (the first
    // section's). They are listed on the first section read, blocked.
    if (unroutedHere) {
      unroutedHere.forEach((record) => {
        const sis = text(record.sisStudentId);
        const entry = columns.find((item) => item.targetKey && item.targetKey === text(record.targetKey));
        if (!sis || !entry) return;
        const grade = currentGrade(entry.targetKey, sis);
        if (!cellsOf.get(entry.id).has(sis)) cellsOf.get(entry.id).set(sis, [sis, text(record.studentId), 'blocked', '', grade ?? null, text(record.detail)]);
        if (!seen.has(sis)) { seen.add(sis); extra.push({ sis, studentId: text(record.studentId) }); }
      });
    }
    const mismatches = new Map(columns.map((entry) => [entry.id, 0]));
    const people = [
      ...roster.map((sis) => ({ sis, studentId: text(studentIdFor(sis)), onRoster: true })),
      ...extra.map((person) => ({ ...person, onRoster: false })),
    ];
    const rows = people.map((person) => {
      const studentId = person.studentId || text(studentIdFor(person.sis));
      const known = Boolean(studentId);
      const label = known ? (labelFor({ studentId, sisStudentId: person.sis }) || person.sis) : `Not in MathMaster · ID ${person.sis}`;
      const grades = teamsOf.get(person.sis)?.grades || {};
      let rowMismatches = 0;
      const cells = columns.map((entry) => {
        const teams = entry.inTeams ? auditValueText(grades[entry.id]) : '';
        const found = cellsOf.get(entry.id)?.get(person.sis) || null;
        const reason = auditCellReason({
          teams,
          cell: found,
          onRoster: person.onRoster,
          inTeams: entry.inTeams,
          route: entry.route,
          chosen: entry.chosen,
          current: entry.targetKey && !isMakeupRaiseKey(entry.targetKey) && found ? currentGrade(entry.targetKey, person.sis) : undefined,
          lesson: entry.source !== 'teams',
        });
        if (reason.differs) { mismatches.set(entry.id, mismatches.get(entry.id) + 1); rowMismatches += 1; }
        return { teams, mathmaster: reason.mathmaster, reason, detail: text(found?.[DETAIL]), status: text(found?.[STATUS]), source: Boolean(found) };
      });
      return { sis: person.sis, studentId, label, inMathMaster: known, onRoster: person.onRoster, average: auditValueText(teamsOf.get(person.sis)?.average), mismatches: rowMismatches, cells };
    });
    const shownColumns = columns.map(({ lesson: _lesson, ...rest }) => ({ ...rest, mismatches: mismatches.get(rest.id) }));
    return {
      sectionRef,
      read: true,
      readAt: section.copy.readAt || copy.readAt || null,
      mirrorReadAt: section.readAt || null,
      markingPeriod: text(copy.markingPeriod),
      averagesRead: copy.averagesRead === true,
      columns: shownColumns,
      rows,
      mismatches: shownColumns.reduce((sum, entry) => sum + entry.mismatches, 0),
      // The class's stored switch, for "where this grade comes from".
      extraCreditWrites: extraCreditWrites === true,
    };
  });
};

/** Which columns a filter keeps: 'all', 'mathmaster' (columns MathMaster writes), 'teams' (TEAMS only), or one column's id. */
export const auditColumnsShown = (grid, which = 'all') => {
  const columns = grid?.columns || [];
  if (which === 'all') return columns.map((_, index) => index);
  if (which === 'mathmaster') return columns.flatMap((entry, index) => (entry.source !== 'teams' ? [index] : []));
  if (which === 'teams') return columns.flatMap((entry, index) => (entry.source === 'teams' ? [index] : []));
  const index = columns.findIndex((entry) => entry.id === which);
  return index >= 0 ? [index] : [];
};

/**
 * The rows and columns to draw for the filters: `onlyMismatches` keeps the
 * students with a flagged cell in a shown column, and the shown columns with
 * a flagged cell. { columns: [index], rows: [row] }.
 */
export const filterAuditGrid = (grid, { columns: which = 'all', onlyMismatches = false } = {}) => {
  let shown = auditColumnsShown(grid, which);
  if (!onlyMismatches) return { columns: shown, rows: grid?.rows || [] };
  shown = shown.filter((index) => grid.columns[index].mismatches > 0);
  const rows = (grid?.rows || []).filter((row) => shown.some((index) => row.cells[index].reason.differs));
  return { columns: shown, rows };
};

/** The header line for one section: "3 differences in 2 columns" or "TEAMS and MathMaster agree". */
export const auditSummary = (grid) => {
  if (!grid?.read) return '';
  const columns = grid.columns.filter((entry) => entry.mismatches > 0).length;
  return grid.mismatches
    ? `${plural(grid.mismatches, 'difference')} in ${plural(columns, 'column')}`
    : 'TEAMS and MathMaster agree on every grade MathMaster sends';
};

/**
 * The rows to draw for a scroll position: a window of fixed-height rows and
 * the space above and below it. A class of 35 draws all of them; a larger
 * list draws what is on screen and a few more.
 */
export const auditRowWindow = ({ count = 0, rowHeight = 36, scrollTop = 0, height = 600, overscan = 6, minimum = 60 } = {}) => {
  if (count <= minimum) return { start: 0, end: count, before: 0, after: 0 };
  const first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const last = Math.min(count, Math.ceil((scrollTop + height) / rowHeight) + overscan);
  return { start: first, end: last, before: first * rowHeight, after: (count - last) * rowHeight };
};
