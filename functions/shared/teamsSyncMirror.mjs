// THE TEAMS GRADEBOOK MIRROR (Grade Export, owner 2026-11-30): what TEAMS
// showed for each lesson section the last time the extension read it, beside
// what MathMaster has and where each grade stands. A preview and a sync step
// both take it, so the teacher sees the gradebook before anything is sent and
// what has and has not reached TEAMS afterwards.
//
// It holds grades only for the lessons MathMaster sends and the students it
// sends them for. TEAMS's other assignments and students are not kept: the
// teacher's own assignments stay names and dates (teamsColumns).
//
// Pure: no Firestore, no clock. The callable stores one document per TEAMS
// section, replaced whole each time (gradingFunctions.js teamsSyncStep).

const text = (value) => String(value ?? '').trim();

export const TEAMS_MIRROR_VERSION = 1;

// A section's mirror is stored as one JSON string (one index entry, however
// many grades), under Firestore's 1 MiB document limit.
export const TEAMS_MIRROR_MAX_BYTES = 900000;

const countOps = (ops = []) => ops.reduce((counts, op) => {
  const name = op.type === 'importScores' ? (op.overwrite ? 'corrections' : 'newGrades') : op.type;
  const size = op.type === 'importScores' ? op.rows.length : (op.type === 'clearScores' ? op.sisStudentIds.length : 1);
  return { ...counts, [name]: (counts[name] || 0) + size };
}, {});

/**
 * { [sectionRef]: mirror } from one step's plans and read-backs.
 *
 * Each lesson section: where it is in TEAMS, what a sync would do (`ops`:
 * createColumn, newGrades, corrections, clearScores, setWeight,
 * setColumnDates, deleteColumn, each a count), and one entry per student:
 * [district ID, MathMaster student, status, in TEAMS, in MathMaster, why].
 * `unrouted` (on the first section) is the students no section could take.
 */
export const buildTeamsMirror = ({ plans = [], units = [], gradebooks = new Map(), sectionRefs = [], at = '' }) => {
  const unitOf = new Map(units.map((unit) => [unit.key, unit]));
  const unrouted = plans.filter((plan) => !plan.sectionRef).flatMap((plan) => plan.cells.map((cell) => ({
    targetKey: plan.targetKey || plan.key, sisStudentId: text(cell.sisStudentId), studentId: text(cell.studentId), status: cell.status, detail: cell.detail,
  })));
  return Object.fromEntries(sectionRefs.map((sectionRef, index) => {
    const gradebook = gradebooks.get(sectionRef) || {};
    const columnOf = new Map((gradebook.columns || []).map((column) => [column.id, column]));
    const lessons = plans.filter((plan) => plan.sectionRef === sectionRef).map((plan) => {
      const unit = unitOf.get(plan.key) || {};
      const column = plan.columnId ? columnOf.get(plan.columnId) || null : null;
      const inTeams = (column && gradebook.cells?.[column.id]) || {};
      const desired = new Map((unit.rows || []).map((row) => [text(row.sisStudentId), row.grade]));
      return {
        key: plan.key,
        targetKey: plan.targetKey || plan.key,
        name: text(unit.name),
        dueDate: text(unit.dueDate),
        category: text(unit.category),
        closed: unit.closed === true,
        columnId: column ? column.id : '',
        columnName: column ? text(column.name) : '',
        own: plan.columnSource === 'matched',
        count: column ? Number(column.weight) : null,
        // TEAMS's Extra Credit Only on that assignment: true, false, or null when not read.
        extraCredit: column && typeof column.extraCredit === 'boolean' ? column.extraCredit : null,
        ...(plan.removal ? { removal: plan.removal.state } : {}),
        ops: countOps(plan.ops),
        exceptions: (plan.exceptions || []).map((item) => ({ code: item.code, sis: text(item.sisStudentId) })),
        cells: (plan.cells || []).map((cell) => {
          const sis = text(cell.sisStudentId);
          const teams = inTeams[sis];
          return [sis, text(cell.studentId), cell.status, teams === undefined || teams === null ? '' : teams, desired.has(sis) ? desired.get(sis) : null, text(cell.detail)];
        }),
      };
    });
    return [sectionRef, { version: TEAMS_MIRROR_VERSION, sectionRef, readAt: at, lessons, ...(index === 0 && unrouted.length ? { unrouted } : {}) }];
  }));
};

/** A section's mirror as stored, or null when it is too large for a document. */
export const serializeTeamsMirror = (mirror) => {
  const json = JSON.stringify(mirror);
  return new TextEncoder().encode(json).length <= TEAMS_MIRROR_MAX_BYTES ? json : null;
};

/** A stored mirror, checked; null when it is missing, unreadable or an older shape. */
export const parseTeamsMirror = (json) => {
  try {
    const value = JSON.parse(text(json));
    return value && value.version === TEAMS_MIRROR_VERSION && Array.isArray(value.lessons) ? value : null;
  } catch {
    return null;
  }
};
