// THE DATA MAP (docs/commercial/data-map.md): every collection, whose it is,
// whether it holds a student's personal data, and how long it is kept.
//
// Made from two things: the tenancy inventory (whose each collection is) and
// the notes in districtDataMapNotes.mjs (what each holds). This module only
// puts them together; `dataMapProblems` says what is missing.

import { createRequire } from 'node:module';

import {
  DISTRICT_SETTINGS_DOCS, PLATFORM_COLLECTION_REASONS, PLATFORM_SETTINGS_DOCS, TENANCY_COLLECTIONS, TENANCY_SCOPES,
} from '../../tests/platform/tenancy/tenancyInventory.mjs';
import {
  COLLECTION_DATA_NOTES, DEFAULT_DISTRICT_RETENTION, DEFAULT_PLATFORM_RETENTION, RETENTION_NOTES, STUDENT_DATA_KINDS,
} from './districtDataMapNotes.mjs';

// What a permanent student deletion keeps unless the district asks (the owner's deletion rule, group 3).
const { KEPT_RECORD_COLLECTIONS } = createRequire(import.meta.url)('../../functions/lib/studentKeptRecords.js');

export const DATA_MAP_FILE = 'docs/commercial/data-map.md';

const KIND_WORDS = Object.freeze({ name: 'name', ids: 'ID', work: 'work', grades: 'grades', messages: 'messages' });
const OWNER_WORDS = Object.freeze({
  [TENANCY_SCOPES.DISTRICT]: 'District',
  [TENANCY_SCOPES.UNDECIDED]: 'District (owner undecided: handled as a district\'s)',
  [TENANCY_SCOPES.DISTRICT_SETTINGS]: 'District, except the platform\'s own documents',
  [TENANCY_SCOPES.DISTRICT_RECORD]: 'District (its own record; the platform writes it)',
  [TENANCY_SCOPES.PLATFORM]: 'Platform',
});
const isText = (value) => typeof value === 'string' && value.trim() !== '';
const byName = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

/** Everything wrong with the notes against an inventory, as sentences; [] when the map can be made. */
export const dataMapProblems = ({ collections = TENANCY_COLLECTIONS, notes = COLLECTION_DATA_NOTES, retention = RETENTION_NOTES } = {}) => {
  const problems = [];
  Object.keys(collections).filter((name) => !Object.hasOwn(notes, name)).forEach((name) => problems.push(`"${name}" is in the tenancy inventory and has no entry in scripts/lib/districtDataMapNotes.mjs: say what it holds.`));
  Object.keys(notes).filter((name) => !Object.hasOwn(collections, name)).forEach((name) => problems.push(`"${name}" has an entry in scripts/lib/districtDataMapNotes.mjs and is not in the tenancy inventory: remove it, or rename it with the collection.`));
  Object.keys(retention).filter((name) => !Object.hasOwn(collections, name)).forEach((name) => problems.push(`"${name}" has a retention note and is not in the tenancy inventory.`));
  Object.entries(notes).forEach(([name, note]) => {
    if (!isText(note?.holds) || !isText(note?.keyedBy)) problems.push(`"${name}": the entry must say what a document holds and what its id is.`);
    if (!Array.isArray(note?.studentData) || note.studentData.some((kind) => !STUDENT_DATA_KINDS.includes(kind))) problems.push(`"${name}": studentData must be a list of ${STUDENT_DATA_KINDS.join(', ')}.`);
    else if (new Set(note.studentData).size !== note.studentData.length) problems.push(`"${name}": studentData repeats a kind.`);
    if (typeof note?.other !== 'string' || typeof note?.confirmed !== 'boolean') problems.push(`"${name}": the entry needs "other" (text, may be empty) and "confirmed" (true or false).`);
    // A platform collection is never exported or purged for a district, so it must hold no student's data.
    if (collections[name] === TENANCY_SCOPES.PLATFORM && Array.isArray(note?.studentData) && note.studentData.length) {
      problems.push(`"${name}" is a platform collection and its entry says it holds student data (${note.studentData.join(', ')}). A platform collection is left out of every district's export and deletion: either it is a district's, or the data must not be there.`);
    }
  });
  return problems;
};

/** The rows of the map, in the order of the collection's path. */
export const dataMapRows = ({ collections = TENANCY_COLLECTIONS, notes = COLLECTION_DATA_NOTES, retention = RETENTION_NOTES } = {}) => Object.keys(collections).sort(byName).map((name) => {
  const scope = collections[name];
  const note = notes[name];
  return {
    collection: name,
    scope,
    owner: OWNER_WORDS[scope] ?? scope,
    holds: note.holds,
    keyedBy: note.keyedBy,
    studentData: STUDENT_DATA_KINDS.filter((kind) => note.studentData.includes(kind)),
    other: note.other,
    confirmed: note.confirmed,
    retention: retention[name] ?? (scope === TENANCY_SCOPES.PLATFORM ? DEFAULT_PLATFORM_RETENTION : DEFAULT_DISTRICT_RETENTION),
    inExport: scope !== TENANCY_SCOPES.PLATFORM,
  };
});

const cell = (text) => String(text).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const studentDataCell = (row) => (row.studentData.length ? row.studentData.map((kind) => KIND_WORDS[kind]).join(', ') : 'none');
const table = (rows) => [
  '| Collection | What one record is | Student data | Other personal or sensitive data | Kept how long |',
  '| --- | --- | --- | --- | --- |',
  ...rows.map((row) => `| \`${row.collection}\`${row.confirmed ? '' : ' (to confirm)'} | ${cell(row.holds)} Record id: ${cell(row.keyedBy)}. | ${studentDataCell(row)} | ${cell(row.other) || 'none'} | ${cell(row.retention)} |`),
];

/** The whole page, as text. The same inventory and notes always give the same page. */
export const renderDataMap = (options = {}) => {
  const problems = dataMapProblems(options);
  if (problems.length) throw new Error(`The data map cannot be made:\n${problems.map((problem) => `  - ${problem}`).join('\n')}`);
  const rows = dataMapRows(options);
  const district = rows.filter((row) => row.inExport);
  const platform = rows.filter((row) => !row.inExport);
  const withStudentData = district.filter((row) => row.studentData.length);
  const count = (kind) => district.filter((row) => row.studentData.includes(kind)).length;
  const reasons = options.platformReasons ?? PLATFORM_COLLECTION_REASONS;
  return [
    '# Data map: what MathMaster stores, and whose it is',
    '',
    '<!-- GENERATED by scripts/generate-district-data-map.mjs from the tenancy inventory and scripts/lib/districtDataMapNotes.mjs. Do not edit by hand: change the notes and run the script. -->',
    '',
    'This page lists every collection (a kind of record) in the MathMaster database. For each one it says whose it is, what one record is, which kinds of a student\'s personal data it holds, and how long it is kept. It is written for a district\'s privacy review and is kept in step with the code by a test.',
    '',
    '## Summary',
    '',
    `- **${rows.length} collections** in all: **${district.length} belong to a district** and **${platform.length} belong to the platform**.`,
    `- **${withStudentData.length} of the district's collections hold a student's personal data.** By kind: a student's name or email in ${count('name')}; a student identifier in ${count('ids')}; student work or activity in ${count('work')}; grades, scores or points in ${count('grades')}; messages or free-text notes in ${count('messages')}.`,
    '- **No platform collection holds a student\'s personal data.** A test fails if that stops being true.',
    '- A district\'s collections are what a district export contains and what a district deletion removes. The platform\'s are in neither. See [data-export-and-deletion.md](data-export-and-deletion.md).',
    '',
    '## How to read the tables',
    '',
    '- **Student data** uses five words. *name*: a student\'s name or email address. *ID*: a student identifier (the platform\'s student id, the district\'s student number, or a Google account id), including when it is the record\'s own id. *work*: answers, drafts, scratch work, or a record of what the student did. *grades*: scores, grades, mastery levels or points. *messages*: free text written by or about a student or a family.',
    '- A name written as `parent/child` is a set of records kept under each record of the parent, and belongs to whoever the parent belongs to.',
    '- **(to confirm)** after a name means the description was read from the security rules or a code comment, not from the code that writes the record. It errs on the side of saying data is present.',
    '- **Kept how long** says what the software does today. It is not a promise to a district; the agreement with the district is.',
    '',
    `## A district's collections (${district.length})`,
    '',
    ...table(district),
    '',
    `The \`settings\` collection is mostly a district's: its documents ${DISTRICT_SETTINGS_DOCS.map((name) => `\`${name}\``).join(', ')} are the district's own. Its document ${PLATFORM_SETTINGS_DOCS.map((name) => `\`${name}\``).join(', ')} is the platform's and is in no district's export or deletion.`,
    '',
    `## The platform's collections (${platform.length})`,
    '',
    'The same for every district. Never part of a district\'s export or deletion.',
    '',
    '| Collection | What one record is | Why no district owns it | Student data | Other personal data | Kept how long |',
    '| --- | --- | --- | --- | --- | --- |',
    ...platform.map((row) => `| \`${row.collection}\`${row.confirmed ? '' : ' (to confirm)'} | ${cell(row.holds)} | ${cell(reasons[row.collection.split('/')[0]] ?? '')} | ${studentDataCell(row)} | ${cell(row.other) || 'none'} | ${cell(row.retention)} |`),
    '',
    '## What is stored outside the database',
    '',
    'These are not database records, so they are not in the tables above, and a district export or deletion does not reach them. Each is covered in [data-export-and-deletion.md](data-export-and-deletion.md).',
    '',
    '- **Sign-in accounts.** Each student who signs in with an ID and PIN, and each person who signs in with Google, has a sign-in account with the hosting provider (Firebase Authentication). A student\'s account id contains the student\'s id.',
    '- **Stored files.** Lesson-notes PDFs a teacher publishes to Google Classroom are kept as files (Cloud Storage). They are teacher content.',
    '- **The district\'s own systems.** Grades posted to Google Classroom or the district gradebook, and messages sent to families, are held by those systems once sent.',
    '- **A student\'s own device.** Unsent answers and drafts wait in the browser on the student\'s device until they are sent.',
    '- **Outside AI services.** When a teacher uses AI authoring, the teacher\'s prompt is sent to the AI provider. Student records are not.',
    '- **Database backups and server logs.** Kept by the hosting provider\'s settings.',
    '',
    '## When one student is deleted',
    '',
    'A district can ask MathMaster to delete one student. The rule is the owner\'s, of 2026-12-12; what is left behind is measured in `tests/integration/studentDeletion` (see docs/plans/2026-12-11-student-deletion-trace.md).',
    '',
    '- **Deleted:** the student\'s sign-in accounts, roster record, work, grades, mastery, Path, supports, Live Challenge and reward records, and what their work produced (Test Cycle records and plans, late-pass uses, queued grade pushes, weekly Path goals). Their entry inside records that are not theirs alone (pending Classroom checkpoints, sync records, Test Cycle operations and answer releases, the gradebook-sync copies, family-messaging test lists) is taken out. Where a number a teacher or a class saw counts them (Live Challenge standings, grade exports, TEAMS notices, principal reports), their entry stays only as "A deleted student", with no name, id, grade or answer, so the number stays true. (In an old Live Challenge, a row that no record ties to a student is left as it was, and the purge counts it.) A teacher can notice two things: an email to families through TEAMS that had not been sent yet and included the student is cancelled, as if the teacher had cancelled it (sending it again goes to the other students); and downloading a past grade file again leaves out the deleted student\'s line, because their grade is gone (the history still counts them).',
    `- **Kept, unless the district asks:** ${KEPT_RECORD_COLLECTIONS.map((name) => `\`${name}\``).join(', ')} (with \`studentAccountMerges/parts\`). These are records about the student a district may be required to keep: contact with the family, messages sent to the family, conduct records, account merges, and the administrators' audit log. A deletion that keeps them says so, with a count for each, in its result and its audit entry. The audit entries stay with the student taken out of them, always; the others are deleted when the district asks for them too, and with all of the district's records when its contract ends (the district purge).`,
    '- **Not reachable by MathMaster:** grades and rosters in Google Classroom, values entered in the district\'s gradebook (Frontline TEAMS) and messaging system (SchoolStatus), responses in the district\'s Google Form, database backups until they expire, log lines until they expire, and files a teacher downloaded. The district is told: "MathMaster has deleted this student\'s account and records. Copies held in your other systems (Google Classroom, your gradebook, your messaging system, your conduct form) are deleted there; MathMaster\'s backups and logs expire on their own schedule."',
    '',
  ].join('\n');
};
