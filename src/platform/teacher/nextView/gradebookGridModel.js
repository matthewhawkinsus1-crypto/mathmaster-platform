/*
 * THE GRADEBOOK'S CLASS GRID (docs/plans/2026-12-07-teacher-view-redesign.md,
 * section 2; audit finding 8: the gradebook showed one assignment at a time,
 * so "how is this class doing?" took one click per assignment).
 *
 * One row per student, one column per assignment of the marking period, the
 * grade in each cell. READ-ONLY, and it computes nothing of its own: each
 * cell is `gradeOf(student, assignment)`, which the screen gives as the
 * platform's one presented grade (canonicalPresentedAssignmentGrade: teacher
 * override, Test Cycle recorded grade, Recovery, Practice Pass), the same
 * number the gradebook row and TEAMS show. No average is drawn: a class
 * average is a grading decision (categories, weights, drops) this grid does
 * not make; TEAMS has the average.
 *
 * Pure: no React, no Firebase.
 */
const list = (value) => (Array.isArray(value) ? value : []);

export const GRID_TONE = Object.freeze({ MISSING: 'missing', LOW: 'low', OK: 'ok', OPEN: 'open' });
export const PASSING = 70;

const dueOf = (assignment) => String(assignment?.dueAt || assignment?.dueDate || '');

/**
 * `assignments`: the class's, already limited to what the grid should show.
 * `hasRecords`: false while the roster holds summaries only (no grades yet):
 * every cell is then unknown, never "missing".
 * Returns `{ columns, rows, known }`; columns newest first.
 */
export const buildGradebookGrid = ({ students = [], assignments = [], gradeOf = () => null, nameOf = (student) => student?.id, hasRecords = true } = {}) => {
  const columns = list(assignments)
    .filter((assignment) => assignment?.id)
    .slice()
    .sort((a, b) => dueOf(b).localeCompare(dueOf(a)) || String(a.title || '').localeCompare(String(b.title || ''), undefined, { numeric: true }))
    .map((assignment) => ({ assignmentId: assignment.id, title: String(assignment.title || assignment.id), assignment }));
  const rows = list(students).filter((student) => student?.id).map((student) => {
    const cells = columns.map((column) => {
      if (!hasRecords) return { assignmentId: column.assignmentId, score: null, tone: GRID_TONE.MISSING, known: false };
      const raw = gradeOf(student, column.assignment);
      const score = raw === null || raw === undefined || !Number.isFinite(Number(raw)) ? null : Math.round(Number(raw));
      return {
        assignmentId: column.assignmentId,
        score,
        tone: score === null ? GRID_TONE.MISSING : score < PASSING ? GRID_TONE.LOW : GRID_TONE.OK,
        known: true,
      };
    });
    return {
      studentId: student.id,
      name: nameOf(student),
      student,
      cells,
      noGrade: cells.filter((cell) => cell.known && cell.score === null).length,
      below: cells.filter((cell) => cell.tone === GRID_TONE.LOW).length,
    };
  });
  return { columns: columns.map(({ assignmentId, title }) => ({ assignmentId, title })), rows, known: hasRecords };
};

/**
 * The grid with the work that is not due yet marked: its number is the score so far, so it is never drawn as
 * below passing (first-hour review, row 47: a red 12 ten minutes into class). Laid over the built grid, so a
 * lesson falling due asks for no grade again.
 */
export const markOpenWork = (grid, openIds = []) => {
  const open = new Set(openIds);
  if (!open.size) return grid;
  return {
    ...grid,
    rows: grid.rows.map((row) => {
      const cells = row.cells.map((cell) => (cell.score !== null && open.has(cell.assignmentId) ? { ...cell, tone: GRID_TONE.OPEN } : cell));
      return { ...row, cells, below: cells.filter((cell) => cell.tone === GRID_TONE.LOW).length };
    }),
  };
};

/** What a screen reader hears on a cell. */
export const gridCellLabel = ({ name, title, cell }) => (
  `${name}, ${title}: ${!cell.known ? 'not loaded' : cell.score === null ? 'no grade' : `${cell.score}%${cell.tone === GRID_TONE.OPEN ? ' so far, not due yet' : ''}`}`
);

/**
 * Arrow keys, Home and End on the grid: the cell focus moves to, or null when
 * the key does not move it. One cell is in the Tab order; the rest are
 * reached with the arrows (the grid pattern), so a class of 30 with 40
 * assignments is one Tab stop, not 1,200.
 */
export const gridKeyTarget = (key, { row, col }, { rows, cols }, { ctrl = false } = {}) => {
  if (rows <= 0 || cols <= 0) return null;
  const clamp = (value, max) => Math.min(Math.max(value, 0), max - 1);
  if (key === 'ArrowRight') return { row, col: clamp(col + 1, cols) };
  if (key === 'ArrowLeft') return { row, col: clamp(col - 1, cols) };
  if (key === 'ArrowDown') return { row: clamp(row + 1, rows), col };
  if (key === 'ArrowUp') return { row: clamp(row - 1, rows), col };
  if (key === 'Home') return { row: ctrl ? 0 : row, col: 0 };
  if (key === 'End') return { row: ctrl ? rows - 1 : row, col: cols - 1 };
  return null;
};
