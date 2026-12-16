// A PRELOAD FOR THE PURGE SUITE ONLY (the audit's purge pass, P1): the process dies the moment the journal would record
// the first student the rule finished (or the one STUDENT_PURGE_DIE_AT_JOURNAL_WRITE names): after the rule deleted that student (the roster row last), before the journal
// says so. As a killed process: exit, nothing else written. Emulator only.
import fs from 'node:fs';

if (!process.env.FIRESTORE_EMULATOR_HOST || !/^demo-/.test(String(process.env.GCLOUD_PROJECT ?? ''))) {
  throw new Error('dieBeforeTheJournal.preload.mjs runs only inside the emulators, with a demo- project.');
}
const renameSync = fs.renameSync;
let journalWrites = 0;
// The journal write to die at: 2 (the default) is the first student's, 3 the second's (the break rehearsal's KG19).
const dieAt = Number(process.env.STUDENT_PURGE_DIE_AT_JOURNAL_WRITE ?? 2);
fs.renameSync = function dieAtTheFirstStudent(from, to, ...rest) {
  // The journal is written once when the run starts, then once per student finished.
  if (String(to).endsWith('student-purge-journal.json') && (journalWrites += 1) === dieAt) process.exit(137);
  return renameSync.call(this, from, to, ...rest);
};

// Or (STUDENT_PURGE_DIE_BEFORE_THE_JOURNAL_IS_REMOVED=1): the process dies after the receipt is written and before the
// journal is removed (the audit's fourth pass, A). The journal writes above are left alone then.
if (process.env.STUDENT_PURGE_DIE_BEFORE_THE_JOURNAL_IS_REMOVED === '1') {
  fs.renameSync = renameSync;
  const rmSync = fs.rmSync;
  fs.rmSync = function dieBeforeTheJournalIsRemoved(target, ...rest) {
    if (String(target).endsWith('student-purge-journal.json')) process.exit(137);
    return rmSync.call(this, target, ...rest);
  };
}
