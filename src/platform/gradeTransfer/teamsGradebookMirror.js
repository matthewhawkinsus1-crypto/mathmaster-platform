// What Grade Export's TEAMS gradebook mirror shows (owner 2026-11-30): each
// lesson's place in TEAMS, what a sync would send, and the gradebook as it is
// and as a sync would leave it. Pure, so node tests cover every state; the
// screen (components/teacher/TeamsGradebookMirror.jsx) only renders these.
//
// The server takes the mirror at each preview and sync
// (functions/shared/teamsSyncMirror.mjs). It is a reading, not live: what
// changed in MathMaster since is counted from the class's current targets.

const text = (value) => String(value ?? '').trim();
const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

// A mirror cell: [district ID, MathMaster student, status, in TEAMS, in MathMaster, why].
const [SIS, STUDENT, STATUS, TEAMS, MATHMASTER, DETAIL] = [0, 1, 2, 3, 4, 5];

const STATUS_WORDS = Object.freeze({
  queued: 'to send',
  delivered: 'sent, not yet seen in TEAMS',
  verified: 'in TEAMS',
  preserved: 'kept as it is in TEAMS',
  held: 'waiting',
  excused: 'excused',
  blocked: 'not on the TEAMS roster',
});

/**
 * One grade, for the grid. `chosen`: a sync would send this lesson.
 * { teams, after, mark, words }: what TEAMS has, what it would have after a
 * sync, a one-word mark (never colour alone), and the full sentence.
 */
export const describeMirrorCell = (cell, { chosen = true } = {}) => {
  const teams = text(cell?.[TEAMS]);
  const desired = cell?.[MATHMASTER];
  const status = cell?.[STATUS] || 'held';
  const sends = chosen && status === 'queued';
  const after = sends ? text(desired ?? '') : teams;
  const mark = sends
    ? (teams === '' ? 'new' : after === '' ? 'clear' : 'change')
    : status === 'queued' ? 'not chosen'
      : status === 'preserved' ? 'kept'
        : status === 'verified' ? 'ok'
          : status === 'delivered' ? 'sent'
            : status === 'excused' ? 'excused'
              : status === 'blocked' ? 'blocked' : 'waiting';
  const why = text(cell?.[DETAIL]) || STATUS_WORDS[status] || status;
  // A grade a make-up rule raised says so, and what it was, whatever its state.
  const rule = [MAKEUP_RULE_NOTE, PRACTICE_PASS_NOTE].map((note) => note.exec(text(cell?.[DETAIL]))?.[0] || '').filter(Boolean).join('. ');
  return {
    sis: text(cell?.[SIS]), studentId: text(cell?.[STUDENT]), teams, after, desired: desired ?? null, status, mark,
    // This grade is a Practice Pass's (the source the teacher sees).
    practicePass: byPracticePass(cell),
    words: sends
      ? `TEAMS has ${teams || 'no grade'}; a sync sends ${after || 'a blank'}.${rule ? ` ${rule}.` : ''}`
      : `TEAMS has ${teams || 'no grade'}. ${why}.`,
  };
};

// The server's words for a make-up rule's raise (teamsSyncEngine.mjs).
const MAKEUP_RULE_NOTE = /Raised by make-up rule[^.]*/;
const raisedByRule = (cell) => MAKEUP_RULE_NOTE.test(text(cell?.[DETAIL]));
// The server's words for a grade a Practice Pass gave (teamsSyncEngine.mjs
// passNote): a 100 on the Practice, or Practice counted as 100 in a lesson's
// one grade. Not the note of a pass still waiting on a review, nor the
// reason of a student a pass only excuses.
// (A whole sentence of the cell's detail, so neither is matched.)
const PRACTICE_PASS_NOTE = /(?<=^|\. )Practice Pass(?:: Practice counted as 100, from \d+)?(?=$|\. )/;
const byPracticePass = (cell) => PRACTICE_PASS_NOTE.test(text(cell?.[DETAIL]));
// A make-up rule's raises for a TEAMS assignment the teacher made by hand are
// stored as a line of their own (teamsMakeupRules.mjs teamsMakeupRaiseKey).
// They are not a lesson to check: the rule sends them.
const isMakeupRaiseKey = (targetKey) => text(targetKey).includes('__makeup:');

const cellCounts = (cells = []) => cells.reduce((counts, cell) => ({ ...counts, [cell[STATUS]]: (counts[cell[STATUS]] || 0) + 1 }), {});

// A removal across the lesson's linked sections, the one most needing the
// teacher first: it is called removed only when every section's is done.
const REMOVALS = Object.freeze([
  ['confirm', { state: 'decide', tone: 'warning', text: 'Waiting for you to confirm removing it' }],
  ['stuck', { state: 'decide', tone: 'danger', text: 'Still in TEAMS after several tries to remove it' }],
  ['otherPeriod', { state: 'removing', tone: 'warning', text: 'Removal not checked: TEAMS showed another marking period' }],
  ['removing', { state: 'removing', tone: 'primary', text: 'Being removed from TEAMS' }],
  ['left', { state: 'removed', tone: 'neutral', text: 'Made in TEAMS, left there' }],
  ['removed', { state: 'removed', tone: 'neutral', text: 'Removed from TEAMS' }],
]);

/** How a lesson section goes to TEAMS: 'zero', 'none', 'extra', or '' for counted. */
export const teamsRouteOf = (routes = null, targetKey = '') => {
  const post = routes && typeof routes === 'object' ? routes[targetKey]?.post : '';
  return post === 'zero' || post === 'none' || post === 'extra' ? post : '';
};

/** The four ways, as the teacher chooses them for each lesson. */
export const TEAMS_ROUTE_CHOICES = Object.freeze([
  { value: '', label: 'Counted' },
  { value: 'zero', label: '#Count 0 (make-up, "MU:")' },
  // Extra credit (owner 2026-12-03, decisions 14-16).
  { value: 'extra', label: 'Extra credit' },
  { value: 'none', label: 'Not sent' },
]);

/*
 * EXTRA CREDIT IS ON (live check of 2026-12-06). Only a class whose stored
 * `extraCreditWrites` (getTeamsSyncState's capabilities) is false has it
 * off: there the choice is shown but cannot be picked, with this note; the
 * server refuses it too (applyTeamsRouteRequest).
 */
export const TEAMS_EXTRA_CREDIT_OFF_NOTE = 'Extra credit is turned off for this class.';
export const teamsRouteChoices = (extraCreditWrites = true) => (extraCreditWrites !== false
  ? TEAMS_ROUTE_CHOICES
  : TEAMS_ROUTE_CHOICES.map((choice) => (choice.value === 'extra' ? { ...choice, label: 'Extra credit (off for this class)', disabled: true } : choice)));

/** The one line under the route picker that says what Extra credit does. */
export const TEAMS_EXTRA_CREDIT_EXPLAINED = 'Extra credit: its own TEAMS assignment with "Assignment for Extra Credit Only?" set to Y, so it can only help. TEAMS adds its points to what the student earned and nothing to what is possible. A 0 is never sent for it.';

/** What saving a lesson's route tells the teacher. */
export const routeSavedText = (name, post) => {
  if (post === 'zero') return `Saved. ${name} goes to TEAMS as a make-up with #Count 0: it does not count in the average, and parents can see it in TEAMS. A new TEAMS assignment for it is named "MU: ..."; one already in TEAMS keeps its name.`;
  if (post === 'none') return `Saved. ${name} is not sent to TEAMS. Anything TEAMS already has for it stays as it is.`;
  if (post === 'extra') return `Saved. ${name} goes to TEAMS as extra credit: "Extra Credit Only" is set to Y on the assignment MathMaster makes for it, and every grade already there stays. An assignment you made yourself in TEAMS keeps the setting you gave it.`;
  return `Saved. ${name} is sent to TEAMS and counts as usual.`;
};

/*
 * THE PRACTICE PASS IN TEAMS (owner 2026-12-04). One choice for the class,
 * kept on the server (functions/shared/teamsPracticePass.mjs): what a used
 * pass gives in TEAMS, and how many a student may use in a marking period.
 */
export const PRACTICE_PASS_GRADE_CHOICES = Object.freeze([
  { value: 'hundred', label: '100 on that Practice in TEAMS' },
  { value: 'excused', label: 'Excused: no TEAMS grade (as before)' },
]);
export const PRACTICE_PASS_LIMIT_CHOICES = Object.freeze([1, 2, 3, 4, 5, 6, 8, 10, 0]);
export const practicePassLimitLabel = (limit) => (Number(limit) === 0 ? 'No limit' : `${limit} per student, each marking period`);

/** The setting as the screen shows it, whatever the server sent (an older server sends none). */
export const practicePassSetting = (state = null) => ({
  grade: state?.grade === 'excused' ? 'excused' : 'hundred',
  limit: Number.isInteger(state?.limit) && state.limit >= 0 ? state.limit : 3,
});

/** What saving the limit alone (the class's rewards, every class) tells the teacher. */
export const practicePassLimitSavedText = (className, limit) => (Number(limit) === 0
  ? `Saved. In ${className}, a student may use any number of Practice Passes.`
  : `Saved. In ${className}, a student may use ${limit} Practice Pass${Number(limit) === 1 ? '' : 'es'} in one marking period. Passes already used stay used.`);

/** What saving the class's Practice Pass setting tells the teacher. */
export const practicePassSavedText = (className, state = null) => {
  const { grade, limit } = practicePassSetting(state);
  const cap = limit === 0 ? 'A student may use any number of passes.' : `A student may use ${limit} in one marking period.`;
  if (grade === 'excused') {
    return `Saved. In ${className}, a used Practice Pass excuses the Practice and sends no grade to TEAMS, from the next time grades are sent. A 100 already in TEAMS stays there until you clear it in TEAMS. ${cap}`;
  }
  return `Saved. In ${className}, a used Practice Pass puts 100 on that Practice in TEAMS, from the next time grades are sent. This includes passes already used on this marking period's lessons. ${cap}`;
};

/**
 * One lesson section's state, from its mirror entries in every linked section.
 * `unrouted`: how many of its students no one linked section can take.
 */
export const describeMirrorLesson = (entries = [], { unrouted = 0, route = '' } = {}) => {
  const cells = entries.flatMap((entry) => entry.cells || []);
  const counts = cellCounts(cells);
  const ops = entries.reduce((sum, entry) => {
    const next = { ...sum };
    Object.entries(entry.ops || {}).forEach(([name, n]) => { next[name] = (next[name] || 0) + n; });
    return next;
  }, {});
  const exceptions = entries.flatMap((entry) => entry.exceptions || []);
  const verified = counts.verified || 0;
  const own = entries.some((entry) => entry.own);
  const inTeams = entries.filter((entry) => entry.columnId).length;
  const result = { counts, ops, own, inTeams, exceptions: exceptions.length };
  const removals = new Set(entries.map((entry) => entry.removal).filter(Boolean));
  if (removals.size) {
    const [, words] = REMOVALS.find(([state]) => removals.has(state)) || [null, { state: 'removing', tone: 'neutral', text: 'Waiting for the next sync to remove it' }];
    return { ...result, removal: true, ...words };
  }
  const unsendable = unrouted ? `${plural(unrouted, "student's grade", "students' grades")} cannot be sent` : '';
  const sends = [];
  if (ops.newGrades) sends.push(plural(ops.newGrades, 'new grade'));
  if (ops.corrections) sends.push(plural(ops.corrections, 'correction'));
  if (ops.clearScores) sends.push(plural(ops.clearScores, 'provisional score') + ' cleared');
  if (ops.setColumnDates) sends.push('a due date change');
  if (ops.setExtraCredit) sends.push(route === 'extra' ? 'Extra Credit Only to Y' : 'Extra Credit Only to N');
  // A #Count 0 make-up is only ever set to 0 (teamsSyncEngine.mjs).
  if (ops.setWeight) sends.push(route === 'zero' ? '#Count to 0' : '#Count to 1');
  if (ops.createColumn) {
    const makes = `A sync makes the TEAMS assignment${ops.createColumn > 1 ? ` in ${ops.createColumn} sections` : ''}`;
    // Its grades go once the assignment exists; another section's may already have changes.
    const grades = counts.queued ? [...sends.filter((item) => !/new grade/.test(item)), plural(counts.queued, 'grade')] : sends;
    return { ...result, state: 'toSend', tone: 'primary', text: `${grades.length ? `${makes}, then sends: ${grades.join(', ')}` : makes}${unsendable ? `. ${unsendable}` : ''}` };
  }
  if (sends.length) return { ...result, state: 'toSend', tone: 'primary', text: `A sync sends: ${sends.join(', ')}${unsendable ? `. ${unsendable}` : ''}` };
  if (exceptions.length) return { ...result, state: 'decide', tone: 'warning', text: `${plural(exceptions.length, 'item')} ${exceptions.length === 1 ? 'needs' : 'need'} your decision${unsendable ? `. ${unsendable}` : ''}` };
  if (unsendable) return { ...result, state: 'decide', tone: 'warning', text: `${unsendable}: not in one linked TEAMS section` };
  if (counts.delivered) return { ...result, state: 'sent', tone: 'primary', text: `${plural(counts.delivered, 'grade')} sent, not yet seen in TEAMS` };
  if (inTeams && verified + (counts.preserved || 0) > 0) {
    return { ...result, state: 'synced', tone: 'success', text: `In TEAMS: ${plural(verified, 'grade')} matching${counts.preserved ? `, ${counts.preserved} kept as TEAMS has ${counts.preserved === 1 ? 'it' : 'them'}` : ''}${own ? ' (your own assignment)' : ''}` };
  }
  if (!cells.length) return { ...result, state: 'empty', tone: 'neutral', text: 'No grades yet' };
  return { ...result, state: 'waiting', tone: 'neutral', text: 'Waiting: nothing to send yet' };
};

/**
 * The mirror screen.
 *
 *   sections   getTeamsSyncMirror's sections
 *   selection  { mode, targetKeys } as saved, or the teacher's unsaved choice
 *   routes     { [targetKey]: { post } } as saved: 'zero' (a make-up at
 *              #Count 0) or 'none' (not sent); a lesson with none is counted
 *   targets    the class's current sync targets (buildTargets)
 *   categories { [targetKey]: { category } } as saved (Daily or Test); a
 *              lesson with none keeps its target's default
 *   labelFor   ({ studentId, sisStudentId }) => the student's name
 *
 * { read, unreadSections, lessons, grids, unrouted }: one row per lesson
 * section (its state across sections, whether it is chosen, and how many of its
 * grades changed in MathMaster since the reading), one grid per TEAMS section,
 * and the students no one linked section could take, who are in no grid.
 */
export const buildTeamsMirrorView = ({ sections = [], selection = null, routes = null, targets = [], labelFor = (row) => row.sisStudentId || '', categories = null } = {}) => {
  const chosenKeys = selection?.mode === 'chosen' ? new Set(selection.targetKeys || []) : null;
  const routeOf = (targetKey) => teamsRouteOf(routes, targetKey);
  // A lesson that is not sent is never among the chosen: a sync skips it.
  const chosen = (targetKey) => routeOf(targetKey) !== 'none' && (!chosenKeys || chosenKeys.has(targetKey) || isMakeupRaiseKey(targetKey));
  const read = (sections || []).filter((section) => section.mirror);
  const byTarget = new Map();
  read.forEach((section) => section.mirror.lessons.forEach((lesson) => {
    if (!byTarget.has(lesson.targetKey)) byTarget.set(lesson.targetKey, []);
    byTarget.get(lesson.targetKey).push(lesson);
  }));
  const isRemoved = (targetKey) => (byTarget.get(targetKey) || []).some((entry) => entry.removal);
  // Not sent, and not being removed: nothing of it is to send, missing or to
  // decide, even where TEAMS was last read before the teacher said so.
  const notSent = (targetKey) => routeOf(targetKey) === 'none' && !isRemoved(targetKey);
  const unroutedRows = read.flatMap((section) => section.mirror.unrouted || []).filter((row) => !isRemoved(row.targetKey) && !notSent(row.targetKey));
  const unroutedOf = (targetKey) => new Set(unroutedRows.filter((row) => row.targetKey === targetKey).map((row) => text(row.sisStudentId)));
  const targetOf = new Map((targets || []).map((target) => [target.key, target]));
  const keys = [...new Set([...(targets || []).map((target) => target.key), ...byTarget.keys()])];
  const lessons = keys.map((targetKey) => {
    const entries = byTarget.get(targetKey) || [];
    const target = targetOf.get(targetKey) || null;
    // What MathMaster would send now, against what it would send then.
    const seenCells = entries.flatMap((entry) => (entry.cells || []).filter((cell) => cell[MATHMASTER] !== null));
    const seen = new Map(seenCells.map((cell) => [text(cell[SIS]), cell[MATHMASTER]]));
    // The grades built here are before any make-up rule; the server applies
    // the rules when it stores them. A grade a rule raised has changed only
    // when the student's own grade is now above what the rule gave.
    // The same for a Practice Pass: the grade built here is the student's
    // own (or none), and the server stores the pass's.
    const raised = new Set(seenCells.filter((cell) => raisedByRule(cell) || byPracticePass(cell)).map((cell) => text(cell[SIS])));
    const same = (row) => {
      const sis = text(row.sisStudentId);
      return seen.get(sis) === row.grade || (raised.has(sis) && seen.get(sis) >= row.grade);
    };
    const unroutable = unroutedOf(targetKey);
    const route = routeOf(targetKey);
    const changedSince = target && entries.length && !notSent(targetKey)
      // (Extra credit never sends a 0, teamsSyncServer.mjs applyTeamsRoutes:
      // such a 0 is nothing that changed.)
      ? (target.rows || []).filter((row) => !unroutable.has(text(row.sisStudentId)) && !same(row)
        && !(route === 'extra' && Number(row.grade) === 0 && row.verdict !== true)).length
      : 0;
    const inTeams = entries.filter((entry) => entry.columnId).length;
    const described = notSent(targetKey)
      ? { state: 'notSent', tone: 'neutral', text: inTeams ? 'Not sent to TEAMS. What TEAMS already has for it stays as it is.' : 'Not sent to TEAMS', counts: {}, ops: {}, own: entries.some((entry) => entry.own), inTeams, exceptions: 0 }
      : entries.length
      ? describeMirrorLesson(entries, { unrouted: unroutable.size, route })
      : { state: 'unread', tone: 'neutral', text: 'Not read from TEAMS yet. Press Preview in the extension.', counts: {}, ops: {}, own: false, inTeams: 0, exceptions: 0 };
    return {
      targetKey,
      name: text(target?.name) || text(entries[0]?.name) || targetKey,
      dueDate: text(target?.dueDate) || text(entries[0]?.dueDate),
      current: Boolean(target),
      chosen: chosen(targetKey),
      route,
      // Daily or Test in TEAMS: the teacher's choice, else the default (changed in the routing screen).
      category: ['Daily', 'Test'].includes(categories?.[targetKey]?.category) ? categories[targetKey].category : text(target?.category),
      // TEAMS's Extra Credit Only on its assignment, as last read: 'Y', 'N',
      // or '' when it was not read (an extension older than 0.7.0).
      extraCreditInTeams: entries.some((entry) => entry.extraCredit === true) ? 'Y' : entries.some((entry) => entry.extraCredit === false) ? 'N' : '',
      changedSince,
      ...described,
    };
  }).sort((left, right) => (left.dueDate || '9').localeCompare(right.dueDate || '9') || left.name.localeCompare(right.name));
  const order = new Map(lessons.map((lesson, index) => [lesson.targetKey, index]));
  const grids = read.map((section) => {
    const columns = section.mirror.lessons.filter((lesson) => !notSent(lesson.targetKey)).sort((left, right) => order.get(left.targetKey) - order.get(right.targetKey));
    const students = new Map();
    columns.forEach((lesson) => (lesson.cells || []).forEach((cell) => {
      const sis = text(cell[SIS]);
      if (!students.has(sis)) students.set(sis, { sis, studentId: text(cell[STUDENT]), label: labelFor({ studentId: text(cell[STUDENT]), sisStudentId: sis }) || sis });
    }));
    const rows = [...students.values()].sort((left, right) => left.label.localeCompare(right.label)).map((student) => ({
      ...student,
      cells: columns.map((lesson) => {
        const found = (lesson.cells || []).find((cell) => text(cell[SIS]) === student.sis);
        return found ? { ...describeMirrorCell(found, { chosen: chosen(lesson.targetKey) }), lesson: lesson.targetKey } : null;
      }),
    }));
    return {
      sectionRef: section.sectionRef,
      readAt: section.readAt || null,
      columns: columns.map((lesson) => ({ targetKey: lesson.targetKey, name: lesson.name, teamsName: lesson.columnName || '', inTeams: Boolean(lesson.columnId), own: Boolean(lesson.own) })),
      rows,
    };
  });
  // Each student once, with how many of the lessons they cannot be sent for.
  const unrouted = new Map();
  unroutedRows.forEach((row) => {
    const sis = text(row.sisStudentId);
    const found = unrouted.get(sis) || { sis, studentId: text(row.studentId), label: labelFor({ studentId: text(row.studentId), sisStudentId: sis }) || sis, lessons: 0, detail: text(row.detail) };
    unrouted.set(sis, { ...found, lessons: found.lessons + 1 });
  });
  return {
    unrouted: [...unrouted.values()].sort((left, right) => left.label.localeCompare(right.label)),
    read: read.length > 0,
    unreadSections: (sections || []).filter((section) => !section.mirror).map((section) => ({ sectionRef: section.sectionRef, tooLarge: section.tooLarge === true })),
    readAt: read.map((section) => section.readAt || '').sort()[0] || null,
    lessons,
    grids,
    selectedCount: lessons.filter((lesson) => lesson.current && lesson.chosen).length,
    changedSince: lessons.reduce((sum, lesson) => sum + lesson.changedSince, 0),
  };
};

/** Cells to show for a grid mode: 'after' (what TEAMS would have), 'teams' (what it has now) or 'changes'. */
export const mirrorCellText = (cell, mode = 'after') => {
  if (!cell) return '';
  if (mode === 'teams') return cell.teams;
  if (mode === 'changes') return ['new', 'change', 'clear'].includes(cell.mark) ? (cell.teams === '' ? cell.after : `${cell.teams} → ${cell.after || 'blank'}`) : '';
  return cell.after;
};

/** The choice to save: every lesson, or the checked ones. */
export const selectionToSave = ({ mode = 'all', checked = new Set() } = {}) => (
  mode === 'chosen' ? { mode: 'chosen', targetKeys: [...checked] } : { mode: 'all', targetKeys: [] }
);

/** "Every lesson" / "3 of 12 lessons", for the class card. */
export const selectionSummary = (selection = null, targetCount = 0) => (
  selection?.mode === 'chosen'
    ? `Syncs only the ${plural((selection.targetKeys || []).length, 'lesson')} you chose${targetCount ? ` of ${targetCount}` : ''}.`
    : ''
);
