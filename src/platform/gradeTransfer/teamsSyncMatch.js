// MATCHING LESSONS TO THE TEACHER'S OWN TEAMS ASSIGNMENTS (Grade Export).
//
// Before the sync, the teacher entered grades in TEAMS by hand, under their
// own names: "1. Warm-up: Literal Equations", "4. DOL/ET: Nth Roots". The sync
// would otherwise create a second assignment for each of those lessons
// ("Literal Equations (M3 T1 L2) - Warm-Up") and count those grades twice
// (DeSoto's TEAMS, 2026-11-29: 16-20 such assignments per class).
//
// This proposes, per TEAMS section, which of the teacher's assignments each
// lesson section is. The teacher confirms or changes every pair in Grade
// Export before anything is used (setTeamsSyncMatches); nothing here writes.
//
// A proposal needs the same part of the lesson (Warm-Up, Classwork,
// Practice, DOL) and the lesson's name: every word of the TEAMS name's lesson
// part, other than common ones, must be in MathMaster's lesson title. Each
// TEAMS assignment goes to at most one lesson section; between equal names
// the closer date wins. A whole assignment (no part) is never proposed: its
// names say too little ("District M3 T1 Assessment" is not the make-up).

const text = (value) => String(value ?? '').trim();

export const TEAMS_MATCH_PARTS = Object.freeze(['Warm-Up', 'Classwork', 'Practice', 'DOL']);

// The part of a lesson a TEAMS name stands for, and the rest of the name.
const PART_PATTERNS = [
  ['Warm-Up', /\bwarm[\s-]*ups?\b/i],
  ['Classwork', /\bclass[\s-]*work\b/i],
  ['Practice', /\bpractice\b/i],
  ['DOL', /\bdol\b(\s*\/\s*e\.?t\.?\b)?|\bexit[\s-]*tickets?\b/i],
];

// Words that say nothing about which lesson it is.
const COMMON = new Set(['a', 'an', 'and', 'the', 'of', 'to', 'in', 'on', 'for', 'with', 'by', 'from', 'into', 'using', 'algebra', 'geometry', 'i', 'ii', 'iii', 'honors', 'regular', 'review', 'lesson', 'step']);

const singular = (word) => (word.endsWith('ies') && word.length > 4 ? `${word.slice(0, -3)}y` : (word.endsWith('s') && !word.endsWith('ss') && word.length > 3 ? word.slice(0, -1) : word));
// The words that name the lesson: lower case, singular, common ones left out.
const wordsOf = (value) => text(value).toLowerCase()
  .replace(/\([^)]*\)/g, ' ')
  .split(/[^a-z0-9]+/)
  .filter((word) => word && !COMMON.has(word))
  .map(singular)
  .filter((word) => !COMMON.has(word));

/** A TEAMS assignment's name, read as the teacher wrote it: its part and its lesson words. */
export const teamsColumnLesson = (name) => {
  const raw = text(name).replace(/^\s*\d+\s*[.)]?\s*/, '');
  const found = PART_PATTERNS.find(([, pattern]) => pattern.test(raw));
  const rest = found ? raw.replace(found[1], ' ') : raw;
  return { part: found ? found[0] : '', words: wordsOf(rest) };
};

/** A MathMaster sync target's name ("Title - Part", fitted to TEAMS's 64 characters). */
export const mathmasterLesson = (name) => {
  const raw = text(name);
  const match = /^(.*)\s-\s(Warm-Up|Classwork|Practice|DOL)$/.exec(raw);
  const title = (match ? match[1] : raw).replace(/\s~[0-9a-z]{4}$/, '');
  return { part: match ? match[2] : '', words: wordsOf(title) };
};

const dayNumber = (value) => {
  const parsed = Date.parse(`${text(value)}T00:00:00Z`);
  return Number.isFinite(parsed) ? Math.round(parsed / 86400000) : null;
};
const daysApart = (column, target) => {
  const columnDays = [column.dueDate, column.assignedDate].map(dayNumber).filter((n) => n !== null);
  const targetDays = [target.dueDate, target.assignedDate].map(dayNumber).filter((n) => n !== null);
  if (!columnDays.length || !targetDays.length) return 999;
  return Math.min(...columnDays.flatMap((a) => targetDays.map((b) => Math.abs(a - b))));
};

/** How well a TEAMS assignment's name fits a lesson section, or null when it does not. */
export const teamsMatchScore = (column, target) => {
  const teams = teamsColumnLesson(column.name);
  const lesson = mathmasterLesson(target.name);
  if (!teams.part || teams.part !== lesson.part || !teams.words.length) return null;
  const lessonWords = new Set(lesson.words);
  const shared = teams.words.filter((word) => lessonWords.has(word));
  if (shared.length !== teams.words.length) return null;
  return { covered: shared.length / Math.max(1, lesson.words.length), days: daysApart(column, target) };
};

const ledgerKeyOf = (targetKey, sectionRef) => `${targetKey}@${sectionRef}`;

/**
 * The matching table for one class: per linked TEAMS section, one row per
 * lesson section, with the saved match, a proposal, or neither.
 *
 *   targets      Grade Transfer's sync targets for the class (buildTargets)
 *   sections     the class's linked TEAMS sections ([{ sectionRef }])
 *   teamsColumns { [sectionRef]: { readAt, columns } } as the server kept them
 *   matches      { [ledgerKey]: { columnId } } saved by the teacher
 *   columnMap    { [ledgerKey]: columnId } lesson sections the sync already writes
 *   reviewed     the teacher has saved this class's matches before: nothing is
 *                proposed again, so a pair they turned down does not come back
 *
 * Each row: { key, targetKey, sectionRef, lesson, part, dueDate, closed,
 * synced (columnId the sync already uses, or ''), choice (columnId or ''),
 * proposed (true when choice is a new proposal, not a saved match) }.
 */
export const teamsMatchTable = ({ targets = [], sections = [], teamsColumns = {}, matches = {}, columnMap = {}, reviewed = false } = {}) => (sections || []).map(({ sectionRef }) => {
  const read = teamsColumns?.[sectionRef] || null;
  const columns = read?.columns || [];
  const byId = new Map(columns.map((column) => [column.id, column]));
  const taken = new Set(Object.entries(columnMap || {}).filter(([key]) => key.endsWith(`@${sectionRef}`)).map(([, id]) => id));
  const rows = (targets || []).map((target) => {
    const key = ledgerKeyOf(target.key, sectionRef);
    const synced = text(columnMap?.[key]);
    const saved = text(matches?.[key]?.columnId);
    return {
      key, targetKey: target.key, sectionRef, lesson: target.name, part: mathmasterLesson(target.name).part,
      dueDate: text(target.dueDate), assignedDate: text(target.assignedDate), closed: target.closed === true,
      synced, choice: synced ? '' : (byId.has(saved) ? saved : ''), proposed: false,
    };
  });
  // Saved matches hold their columns; proposals take from what is left.
  rows.forEach((row) => { if (row.choice) taken.add(row.choice); });
  const candidates = [];
  rows.forEach((row, index) => {
    if (reviewed || row.synced || row.choice) return;
    const target = targets[index];
    columns.forEach((column) => {
      if (taken.has(column.id)) return;
      const score = teamsMatchScore(column, target);
      if (score) candidates.push({ index, columnId: column.id, ...score });
    });
  });
  candidates.sort((a, b) => (b.covered - a.covered) || (a.days - b.days) || (a.index - b.index));
  const placed = new Set();
  for (const candidate of candidates) {
    if (placed.has(candidate.index) || taken.has(candidate.columnId)) continue;
    rows[candidate.index].choice = candidate.columnId;
    rows[candidate.index].proposed = true;
    placed.add(candidate.index);
    taken.add(candidate.columnId);
  }
  return { sectionRef, readAt: read?.readAt || null, columns, rows };
});

/** What Save sends: every lesson section of every section, matched or not. */
export const teamsMatchPayload = (table = [], choices = {}) => table.flatMap((section) => section.rows
  .filter((row) => !row.synced)
  .map((row) => {
    const chosen = Object.prototype.hasOwnProperty.call(choices, row.key) ? text(choices[row.key]) : row.choice;
    return { targetKey: row.targetKey, sectionRef: row.sectionRef, columnId: chosen || null };
  }));

/** Two lessons given the same TEAMS assignment, by section: [{ sectionRef, columnId, keys }]. */
export const teamsMatchConflicts = (table = [], choices = {}) => table.flatMap((section) => {
  const byColumn = new Map();
  section.rows.forEach((row) => {
    const chosen = row.synced ? '' : (Object.prototype.hasOwnProperty.call(choices, row.key) ? text(choices[row.key]) : row.choice);
    if (!chosen) return;
    byColumn.set(chosen, [...(byColumn.get(chosen) || []), row.key]);
  });
  return [...byColumn].filter(([, keys]) => keys.length > 1).map(([columnId, keys]) => ({ sectionRef: section.sectionRef, columnId, keys }));
});
