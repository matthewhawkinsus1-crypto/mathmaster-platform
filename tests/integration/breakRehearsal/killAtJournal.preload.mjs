// A PRELOAD FOR THE BREAK REHEARSAL ONLY: the purge tool's process is killed outright (SIGKILL, as a closed laptop
// or a dropped Cloud Shell does) at the moment it is about to record its first finished student in its journal:
// after the rule has deleted that student, roster row last, and before the journal says so. The audit's fault
// "a kill between the roster delete and the journal write".
// Emulator only: it refuses to load without the emulators and a demo- project.
import fs from 'node:fs';

if (!process.env.FIRESTORE_EMULATOR_HOST || !String(process.env.GCLOUD_PROJECT ?? '').startsWith('demo-')) {
  throw new Error('killAtJournal.preload.mjs runs only inside the emulators, with a demo- project.');
}
const JOURNAL = 'student-purge-journal.json';
let journalWrites = 0;
const renameSync = fs.renameSync;
fs.renameSync = function killedBeforeTheFirstFinishedStudent(from, to, ...rest) {
  // The first write of the journal is the empty one made before any deletion; the second records a finished student.
  if (String(to).endsWith(JOURNAL) && (journalWrites += 1) === 2) process.kill(process.pid, 'SIGKILL');
  return renameSync.call(this, from, to, ...rest);
};
