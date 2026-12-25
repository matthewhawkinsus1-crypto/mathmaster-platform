/*
 * THE SERVER'S MASTERY RECORD ON THE TEACHER'S TEKS DASHBOARD (the owner,
 * 2026-12-11; F4 of docs/plans/2026-12-11-my-path-journey.md).
 *
 * studentMasteryProfiles is what the server keeps per TEKS expectation from
 * every evidence event it receives: My Math Path practice, released Test Cycle
 * answers and graded assignment work (the mastery trigger,
 * functions/mathPathFunctions.js updateMyMathPathMasteryFromEvidence). It keeps
 * no per-answer source, so it is shown as what it is, its own labelled source
 * beside the dashboard's assignment evidence, and never folded into the
 * assignment numbers a teacher already knows. A student with Path work and no
 * assignment work reads as having a record, not as "no evidence".
 *
 * Pure: the dashboard and the tests read the same rows.
 */
// The short name, for a cell and a marker; the label, exactly what it is, for headings, notes and every export header
// (the lead, 2026-12-11: "the server's combined record (My Path, released tests, graded assignment evidence)").
export const SERVER_RECORD_NAME = 'MathMaster record';
// The matrix box says which work the second number counts, so its two numbers do not read as two verdicts on one thing.
export const SERVER_RECORD_CELL_NAME = 'With My Path and tests';
export const SERVER_RECORD_SOURCES = 'My Path, released tests, graded assignment evidence';
export const SERVER_RECORD_LABEL = `${SERVER_RECORD_NAME} (${SERVER_RECORD_SOURCES})`;
export const SERVER_RECORD_NOTE = `${SERVER_RECORD_LABEL}: the server's combined record. It can differ from the assignment column because it counts more kinds of work, and it is never combined with it.`;

const num = (value) => (Number.isFinite(Number(value)) && value !== null && value !== '' ? Number(value) : null);

/** { studentId: { teksCode: { estimate, status, items } } } from studentMasteryProfiles documents ({ id, profiles }). */
export const serverRecordsByStudentId = (documents = []) => Object.fromEntries((Array.isArray(documents) ? documents : [])
  .map((doc) => [String(doc?.studentId || doc?.id || ''), Object.fromEntries(Object.entries(doc?.profiles || {})
    .map(([code, profile]) => [code, {
      estimate: num(profile?.mastery?.estimate),
      status: profile?.mastery?.status || null,
      items: num(profile?.accumulator?.eligibleEvents) ?? 0,
    }])
    .filter(([, entry]) => entry.estimate !== null))])
  .filter(([studentId, codes]) => studentId && Object.keys(codes).length));

/** One student's record for one standard, or null. */
export const serverRecordFor = (records, studentId, code) => records?.[studentId]?.[code] || null;

/** The standards the record holds for these students, within `keep` (a code → boolean, e.g. "in this course"). */
export const serverRecordCodes = (records, studentIds = [], keep = () => true) => [...new Set(studentIds
  .flatMap((id) => Object.keys(records?.[id] || {})))].filter((code) => keep(code)).sort();

/** The words a cell shows under the assignment evidence. */
export const serverRecordCellText = (record) => (record ? `${Math.round(record.estimate)}%${record.status ? ` · ${record.status}` : ''}` : null);

/** The export's columns for one student and standard: estimate, status, items (blank where there is no record). */
export const SERVER_RECORD_EXPORT_HEADERS = Object.freeze([`${SERVER_RECORD_LABEL} estimate`, `${SERVER_RECORD_LABEL} status`, `${SERVER_RECORD_LABEL} items`]);
export const serverRecordExportCells = (record) => (record ? [Math.round(record.estimate), record.status || '', record.items] : ['', '', '']);
