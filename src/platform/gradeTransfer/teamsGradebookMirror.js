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
  return {
    sis: text(cell?.[SIS]), studentId: text(cell?.[STUDENT]), teams, after, desired: desired ?? null, status, mark,
    words: sends
      ? `TEAMS has ${teams || 'no grade'}; a sync sends ${after || 'a blank'}.`
      : `TEAMS has ${teams || 'no grade'}. ${why}.`,
  };
};

const cellCounts = (cells = []) => cells.reduce((counts, cell) => ({ ...counts, [cell[STATUS]]: (counts[cell[STATUS]] || 0) + 1 }), {});

/** One lesson section's state, from its mirror entries in every linked section. */
export const describeMirrorLesson = (entries = []) => {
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
  const removal = entries.find((entry) => entry.removal)?.removal;
  if (removal) return { ...result, state: 'removed', tone: 'neutral', text: removal === 'left' ? 'Made in TEAMS, left there' : removal === 'confirm' ? 'Waiting for you to confirm removing it' : 'Removed from TEAMS' };
  const sends = [];
  if (ops.newGrades) sends.push(plural(ops.newGrades, 'new grade'));
  if (ops.corrections) sends.push(plural(ops.corrections, 'correction'));
  if (ops.clearScores) sends.push(plural(ops.clearScores, 'provisional score') + ' cleared');
  if (ops.setColumnDates) sends.push('a due date change');
  if (ops.setWeight) sends.push('#Count to 1');
  if (ops.createColumn) {
    const makes = `A sync makes the TEAMS assignment${ops.createColumn > 1 ? ` in ${ops.createColumn} sections` : ''}`;
    // Its grades go once the assignment exists; another section's may already have changes.
    const grades = counts.queued ? [...sends.filter((item) => !/new grade/.test(item)), plural(counts.queued, 'grade')] : sends;
    return { ...result, state: 'toSend', tone: 'primary', text: grades.length ? `${makes}, then sends: ${grades.join(', ')}` : makes };
  }
  if (sends.length) return { ...result, state: 'toSend', tone: 'primary', text: `A sync sends: ${sends.join(', ')}` };
  if (exceptions.length) return { ...result, state: 'decide', tone: 'warning', text: `${plural(exceptions.length, 'item')} ${exceptions.length === 1 ? 'needs' : 'need'} your decision` };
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
 *   targets    the class's current sync targets (buildTargets)
 *   labelFor   ({ studentId, sisStudentId }) => the student's name
 *
 * { read, unreadSections, lessons, grids }: one row per lesson section (its
 * state across sections, whether it is chosen, and how many of its grades
 * changed in MathMaster since the reading), and one grid per TEAMS section.
 */
export const buildTeamsMirrorView = ({ sections = [], selection = null, targets = [], labelFor = (row) => row.sisStudentId || '' } = {}) => {
  const chosenKeys = selection?.mode === 'chosen' ? new Set(selection.targetKeys || []) : null;
  const chosen = (targetKey) => !chosenKeys || chosenKeys.has(targetKey);
  const read = (sections || []).filter((section) => section.mirror);
  const byTarget = new Map();
  read.forEach((section) => section.mirror.lessons.forEach((lesson) => {
    if (!byTarget.has(lesson.targetKey)) byTarget.set(lesson.targetKey, []);
    byTarget.get(lesson.targetKey).push(lesson);
  }));
  const targetOf = new Map((targets || []).map((target) => [target.key, target]));
  const keys = [...new Set([...(targets || []).map((target) => target.key), ...byTarget.keys()])];
  const lessons = keys.map((targetKey) => {
    const entries = byTarget.get(targetKey) || [];
    const target = targetOf.get(targetKey) || null;
    // What MathMaster would send now, against what it would send then.
    const seen = new Map(entries.flatMap((entry) => (entry.cells || []).filter((cell) => cell[MATHMASTER] !== null).map((cell) => [text(cell[SIS]), cell[MATHMASTER]])));
    const changedSince = target && entries.length ? (target.rows || []).filter((row) => seen.get(text(row.sisStudentId)) !== row.grade).length : 0;
    const described = entries.length
      ? describeMirrorLesson(entries)
      : { state: 'unread', tone: 'neutral', text: 'Not read from TEAMS yet. Press Preview in the extension.', counts: {}, ops: {}, own: false, inTeams: 0, exceptions: 0 };
    return {
      targetKey,
      name: text(target?.name) || text(entries[0]?.name) || targetKey,
      dueDate: text(target?.dueDate) || text(entries[0]?.dueDate),
      current: Boolean(target),
      chosen: chosen(targetKey),
      changedSince,
      ...described,
    };
  }).sort((left, right) => (left.dueDate || '9').localeCompare(right.dueDate || '9') || left.name.localeCompare(right.name));
  const order = new Map(lessons.map((lesson, index) => [lesson.targetKey, index]));
  const grids = read.map((section) => {
    const columns = [...section.mirror.lessons].sort((left, right) => order.get(left.targetKey) - order.get(right.targetKey));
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
  return {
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
