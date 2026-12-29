// EVERY ACTION WRITTEN IN THE ADMINISTRATORS' LOG IS KNOWN TO BE ABOUT A STUDENT, OR NOT.
//
// A student's deletion takes the student out of the log's entries by their target. A class may have the very id a
// student has, so an entry whose target is no student is never taken for the student's (functions/lib/studentKeptRecords.js
// TARGET_IS_NO_STUDENT). A new action has to be put on one side or the other here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const { TARGET_IS_NO_STUDENT } = createRequire(import.meta.url)('../../functions/lib/studentKeptRecords.js');

/** The target is a student's id, `<studentId>__<assignmentId>`, or a deletion's receipt; `outsideIdLinked` and the script's entries have none. */
const ABOUT_A_STUDENT = [
  'outsideIdLinked', 'sis_student_id_set', 'student_account_created', 'student_account_deactivated', 'student_account_reactivated', 'student_accounts_combined',
  'student_class_assigned', 'student_google_linked', 'student_google_unlinked', 'student_name_set', 'student_permanently_deleted', 'student_persistence_hold_resolved', 'student_pin_reset', 'student_pin_set', 'student_removed_from_class', 'student_teacher_assignment_changed',
];

const filesUnder = (folder) => fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
  if (entry.name === 'node_modules') return [];
  const place = `${folder}/${entry.name}`;
  if (entry.isDirectory()) return filesUnder(place);
  return /\.m?js$/.test(entry.name) ? [place] : [];
});

/** The actions a source writes: the third argument of writeAdminAudit, and the `action:` of an entry beside a target or key. */
const actionsIn = (source) => {
  const words = (text) => [...text.matchAll(/["'`]([A-Za-z]+(?:_[a-z]+)*_?)(?:\$\{[^}]*\})?["'`]/g)].map((match) => match[1]);
  return [
    ...[...source.matchAll(/writeAdminAudit\(\s*[^,]+(?:\([^)]*\))?,\s*(?:\{[\s\S]*?\}|\w+),\s*([^,]+),/g)].flatMap((match) => words(match[1])),
    ...[...source.matchAll(/\baction: (["'][A-Za-z_]+["']),\s*(?:target|key)\b/g)].flatMap((match) => words(match[1])),
    ...[...source.matchAll(/\baudit\(actor, ([^,]+),/g)].flatMap((match) => words(match[1])),
  ];
};

test('every action the code writes in the log is on one side: its target is a student, or never one', () => {
  const written = new Set(['functions', 'scripts'].flatMap(filesUnder).flatMap((file) => actionsIn(fs.readFileSync(path.join(root, file), 'utf8'))).filter((action) => action !== 'purge'));
  assert.ok(written.size >= 35, `found only ${[...written]}`);
  const unknown = [...written].filter((action) => ABOUT_A_STUDENT.includes(action) === TARGET_IS_NO_STUDENT.test(action));
  assert.deepEqual(unknown, [], 'put each new action in ABOUT_A_STUDENT, or in TARGET_IS_NO_STUDENT');
  assert.deepEqual(ABOUT_A_STUDENT.filter((action) => !written.has(action)), [], 'an action nothing writes any more');
});
