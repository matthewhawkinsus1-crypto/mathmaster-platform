// THE TEAMS REPORT CARD COPY (owner 2026-12-05, "the long game").
//
// TEAMS's Section Report Card Grades page (/grading/SectionFinalGradesStartAction.do)
// holds each student's posted grades: MP1 MP2 MP3 EX1 S1 MP4 MP5 MP6 EX2 SM2 F.
// The extension reads it (read only) and posts what it read; this module checks
// that read and turns it into one stored copy per TEAMS section.
//
// THE COPY IS SERVER-ONLY. It lives beside the gradebook copy in
// teamsSyncClasses/{classId}/reportCard/*, which the Firestore rules close to
// every browser. A student's own row reaches them only through
// getMyTeamsGrades, which picks the one row under their own district ID.
//
// Only students under a "Scheduled Students" group are kept (as the gradebook
// copy), and only the columns TEAMS's header names that this module knows.
//
// Pure: no Firestore, no clock.

import { isValidDistrictStudentId } from './studentDistrictId.mjs';
import { REPORT_CARD_COLUMNS } from './teamsLongGame.mjs';

const text = (value) => String(value ?? '').trim();

export const TEAMS_REPORT_CARD_VERSION = 1;
export const TEAMS_REPORT_CARD_MAX_BYTES = 400000;
export const TEAMS_REPORT_CARD_LIMITS = Object.freeze({ sections: 3, students: 120 });

const KNOWN = new Set(REPORT_CARD_COLUMNS);
// TEAMS's word for the year column is "F"; the 2026-12-02 plan read "FIN".
const columnId = (label) => {
  const raw = text(label).toUpperCase().replace(/\s+/g, '');
  if (raw === 'FIN' || raw === 'FINAL') return 'F';
  if (raw === 'S2') return 'SM2';
  return KNOWN.has(raw) ? raw : '';
};

/** A cell: a number 0 to 110, a short code (I, NG…), or undefined for a blank. */
export const reportCardCell = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 && value <= 110 ? value : undefined;
  const raw = text(value);
  if (!raw) return undefined;
  if (/^\d{1,3}(?:\.\d+)?$/.test(raw)) {
    const n = Number(raw);
    return n <= 110 ? n : undefined;
  }
  return /^[A-Za-z]{1,4}$/.test(raw) ? raw.toUpperCase() : undefined;
};

const fail = (message) => { throw Object.assign(new Error(message), { code: 'invalid-argument' }); };

/**
 * One section's report card from what the extension sent:
 *   { headers: ['MP1', ...] (the header row, in its order),
 *     rows: [{ id, group, cells: [value per header] }] }
 * Throws (code 'invalid-argument') on anything that is not that shape.
 * Answers { columns, students: [{ sis, grades: { MP1: 90 } }], notes }.
 */
export const normalizeTeamsReportCard = (input, sectionRef) => {
  if (!input || typeof input !== 'object') fail(`The report card for ${sectionRef} is missing.`);
  const headers = Array.isArray(input.headers) ? input.headers.slice(0, 20).map(columnId) : [];
  if (!headers.some(Boolean)) fail(`The report card for ${sectionRef} shows none of MP1 to F.`);
  const seen = new Set();
  headers.forEach((id, index) => { if (id && seen.has(id)) headers[index] = ''; else if (id) seen.add(id); });
  const rows = Array.isArray(input.rows) ? input.rows : [];
  if (rows.length > TEAMS_REPORT_CARD_LIMITS.students * 2) fail('The report card has too many rows.');
  const notes = [];
  const students = [];
  const ids = new Set();
  let dropped = 0;
  rows.forEach((row) => {
    const sis = text(row?.id);
    if (!isValidDistrictStudentId(sis) || ids.has(sis)) return;
    if (text(row?.group) && !/^Scheduled Students\b/i.test(text(row.group))) { dropped += 1; return; }
    ids.add(sis);
    const grades = {};
    (Array.isArray(row?.cells) ? row.cells : []).forEach((value, index) => {
      const id = headers[index];
      const cell = id ? reportCardCell(value) : undefined;
      if (id && cell !== undefined) grades[id] = cell;
    });
    students.push({ sis, grades });
  });
  if (students.length > TEAMS_REPORT_CARD_LIMITS.students) fail('The report card has too many students.');
  if (dropped) notes.push(`${dropped} dropped student row(s) were left out.`);
  return { columns: REPORT_CARD_COLUMNS.filter((id) => seen.has(id)), students, notes };
};

/** The stored copy of one section's report card. */
export const buildTeamsReportCardCopy = ({ sectionRef, reportCard, at = '' }) => ({
  version: TEAMS_REPORT_CARD_VERSION,
  sectionRef: text(sectionRef),
  readAt: text(at),
  columns: reportCard.columns,
  students: reportCard.students,
});

export const serializeTeamsReportCardCopy = (copy) => {
  const json = JSON.stringify(copy);
  return new TextEncoder().encode(json).length <= TEAMS_REPORT_CARD_MAX_BYTES ? json : null;
};

export const parseTeamsReportCardCopy = (json) => {
  try {
    const value = JSON.parse(text(json));
    return value && value.version === TEAMS_REPORT_CARD_VERSION && Array.isArray(value.students) ? value : null;
  } catch {
    return null;
  }
};

/**
 * One student's row across the class's report-card copies: { row, asOf },
 * or null. A student on two sections' cards (an inclusion class) whose cells
 * disagree gets no row, as it cannot be said which is theirs.
 */
export const reportCardRowFor = (copies = [], sis) => {
  const id = text(sis);
  if (!id) return null;
  const found = (copies || [])
    .filter((entry) => entry?.copy)
    .flatMap(({ copy }) => (copy.students || []).filter((student) => text(student?.sis) === id).map((student) => ({ grades: student.grades || {}, readAt: text(copy.readAt) })));
  if (!found.length) return null;
  const row = {};
  for (const { grades } of found) {
    for (const [key, value] of Object.entries(grades)) {
      if (row[key] !== undefined && row[key] !== value) return null;
      row[key] = value;
    }
  }
  const asOf = found.map((entry) => entry.readAt).filter(Boolean).sort()[0] || '';
  return { row, asOf };
};
