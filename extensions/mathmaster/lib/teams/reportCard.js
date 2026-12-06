// What the extension read from TEAMS's Report Card page (teamsPage.js
// readReportCard), as MathMaster's server takes it
// (functions/shared/teamsReportCardCopy.mjs normalizeTeamsReportCard):
//
//   { headers: ['MP1', 'MP2', ...]  the header row, in TEAMS's order,
//     rows: [{ id, group, cells: [value per header] }] }
//
// Group label rows ("All", "Scheduled Students With Ownership", …) name the
// group of the rows under them and are not sent. A row whose grades did not
// line up with the header is left out and counted, never shifted. Only the
// Local ID and the grades are sent: no names.
//
// Pure: no DOM, no chrome.*.

const text = (value) => String(value ?? '').trim();
const DISTRICT_ID = /^\d{1,20}$/;
const KNOWN = new Set(['MP1', 'MP2', 'MP3', 'EX1', 'S1', 'MP4', 'MP5', 'MP6', 'EX2', 'SM2', 'F']);

export const buildTeamsReportCard = (raw) => {
  const headers = (raw?.headers || []).map((value) => text(value).replace(/\s+/g, ' '));
  if (!headers.some((value) => KNOWN.has(value.toUpperCase()))) throw new Error('The TEAMS report card shows none of MP1 to F.');
  const notes = [];
  const rows = [];
  let group = '';
  let skipped = 0;
  for (const row of raw?.rows || []) {
    if (row && row.label !== undefined) { group = text(row.label); continue; }
    const id = text(row?.id);
    if (!DISTRICT_ID.test(id) || !Array.isArray(row?.cells) || row.cells.length !== headers.length) { skipped += 1; continue; }
    rows.push({ id, group, cells: row.cells.map(text) });
  }
  if (skipped) notes.push(`${skipped} report-card row(s) had no usable Local ID or did not line up with the header, and were left out.`);
  const missing = [...KNOWN].filter((id) => !headers.map((h) => h.toUpperCase()).includes(id));
  if (missing.length) notes.push(`The report card shows no ${missing.join(', ')} column.`);
  return { reportCard: { headers, rows }, notes };
};
