// A PRELOAD FOR THE PURGE SUITE ONLY (the audit's purge pass, P1): the process dies the moment the journal would record
// the first student the rule finished: after the rule deleted that student (the roster row last), before the journal
// says so. As a killed process: exit, nothing else written. Emulator only.
import fs from 'node:fs';

if (!process.env.FIRESTORE_EMULATOR_HOST || !/^demo-/.test(String(process.env.GCLOUD_PROJECT ?? ''))) {
  throw new Error('dieBeforeTheJournal.preload.mjs runs only inside the emulators, with a demo- project.');
}
const renameSync = fs.renameSync;
let journalWrites = 0;
fs.renameSync = function dieAtTheFirstStudent(from, to, ...rest) {
  // The journal is written once when the run starts, then once per student finished.
  if (String(to).endsWith('student-purge-journal.json') && (journalWrites += 1) === 2) process.exit(137);
  return renameSync.call(this, from, to, ...rest);
};
