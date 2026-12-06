// THE TEAMS GRADEBOOK COPY (owner 2026-12-02): every assignment and grade
// one TEAMS section showed for its open marking period, and TEAMS's own
// average for each student, as the extension last read it.
//
// The mirror (teamsSyncMirror.mjs) keeps only the lessons MathMaster sends.
// The teacher asked for a second copy of the whole TEAMS ledger, because the
// TEAMS average is the grade that counts: their own assignments (a district
// test entered by hand) are kept here with their grades too. Each column
// says whether MathMaster writes it ('created'), it is the teacher's own
// assignment a lesson was matched to ('matched'), or MathMaster has nothing
// to do with it ('teams').
//
// Only scheduled students are kept (a dropped student is not on the section;
// teamsSyncServer.mjs normalizeTeamsReadback). Students are by district ID:
// the reader maps them to MathMaster students, and a district ID with no
// MathMaster student stays in the copy, because the copy is TEAMS's.
//
// Pure: no Firestore, no clock. The callable stores one document per TEAMS
// section, replaced whole each time (gradingFunctions.js teamsSyncStep).

const text = (value) => String(value ?? '').trim();
// A grade as TEAMS showed it: a number, or a code (EX, NG…). Digits that
// arrived as text are the number they spell, so a grade is never a code.
const gradeValue = (value) => (typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value.trim()) ? Number(value.trim()) : value);

export const TEAMS_COPY_VERSION = 1;

// A section's copy is stored as one JSON string, under Firestore's 1 MiB
// document limit (as the mirror).
export const TEAMS_COPY_MAX_BYTES = 900000;

export const TEAMS_COPY_SOURCE = Object.freeze({
  CREATED: 'created',
  MATCHED: 'matched',
  TEAMS: 'teams',
});

/**
 * One section's copy from its normalized read-back (normalizeTeamsReadback)
 * and the sync's plans, which say which column each lesson section writes to.
 *
 * Columns keep TEAMS's order. A cell TEAMS showed blank is left out, exactly
 * as TEAMS leaves it out of its average.
 */
export const buildTeamsGradebookCopy = ({ gradebook, plans = [], at = '' }) => {
  const sectionRef = text(gradebook?.sectionRef);
  const lessonOf = new Map();
  (plans || []).forEach((plan) => {
    const columnId = text(plan?.columnId);
    if (!columnId || text(plan?.sectionRef) !== sectionRef) return;
    // Two lesson sections in one TEAMS assignment cannot happen through the
    // sync; if it ever did, the column names neither rather than one at random.
    if (lessonOf.has(columnId)) { lessonOf.set(columnId, { ...lessonOf.get(columnId), lessonKey: '' }); return; }
    lessonOf.set(columnId, {
      lessonKey: text(plan.targetKey || plan.key),
      source: plan.columnSource === 'created' ? TEAMS_COPY_SOURCE.CREATED : TEAMS_COPY_SOURCE.MATCHED,
    });
  });
  const columns = (gradebook?.columns || []).map((column) => {
    const lesson = lessonOf.get(column.id) || null;
    return {
      id: column.id,
      name: text(column.name),
      category: text(column.category),
      markingPeriod: text(column.markingPeriod),
      assignedDate: text(column.assignedDate),
      dueDate: text(column.dueDate),
      count: Number(column.weight),
      max: Number.isFinite(column.max) ? column.max : null,
      // TEAMS's "Extra Credit Only" (extension 0.7.0 on): true or false as
      // read, null when it was not read. Every assignment, the teacher's own
      // included, so the student's card knows a hand-made extra credit one.
      extraCredit: typeof column.extraCredit === 'boolean' ? column.extraCredit : null,
      source: lesson ? lesson.source : TEAMS_COPY_SOURCE.TEAMS,
      lessonKey: lesson ? lesson.lessonKey : '',
    };
  });
  const averagesRead = Boolean(gradebook?.averages);
  const students = (gradebook?.roster || []).map(({ sisStudentId }) => {
    const sis = text(sisStudentId);
    const grades = {};
    columns.forEach((column) => {
      const value = gradebook.cells?.[column.id]?.[sis];
      if (value !== undefined && value !== null && value !== '') grades[column.id] = gradeValue(value);
    });
    const average = averagesRead ? gradebook.averages[sis] : undefined;
    return { sis, average: average === undefined ? null : gradeValue(average), grades };
  });
  return {
    version: TEAMS_COPY_VERSION,
    sectionRef,
    readAt: text(at),
    markingPeriod: text(gradebook?.markingPeriods?.[0]?.id),
    averagesRead,
    columns,
    students,
  };
};

/** Every read section's copy: { [sectionRef]: copy }, or null when none was read. */
export const buildTeamsGradebookCopies = ({ gradebooks = new Map(), plans = [], at = '' }) => (
  gradebooks.size
    ? Object.fromEntries([...gradebooks].map(([sectionRef, gradebook]) => [sectionRef, buildTeamsGradebookCopy({ gradebook: { ...gradebook, sectionRef }, plans, at })]))
    : null
);

/** A section's copy as stored, or null when it is too large for a document. */
export const serializeTeamsGradebookCopy = (copy) => {
  const json = JSON.stringify(copy);
  return new TextEncoder().encode(json).length <= TEAMS_COPY_MAX_BYTES ? json : null;
};

/** A stored copy, checked; null when it is missing, unreadable or another shape. */
export const parseTeamsGradebookCopy = (json) => {
  try {
    const value = JSON.parse(text(json));
    return value && value.version === TEAMS_COPY_VERSION && Array.isArray(value.columns) && Array.isArray(value.students) ? value : null;
  } catch {
    return null;
  }
};
