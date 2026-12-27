// A PRELOAD FOR THE PURGE SUITE ONLY: the name repair stops after MATCH_REPAIR_STOP_AFTER matches, either as a killed
// process (MATCH_REPAIR_STOP=die) or as a lost connection (fail). Emulator only.
import { createRequire } from 'node:module';

if (!process.env.FIRESTORE_EMULATOR_HOST || !/^demo-/.test(String(process.env.GCLOUD_PROJECT ?? ''))) {
  throw new Error('stopTheNameRepair.preload.mjs runs only inside the emulators, with a demo- project.');
}
const { Firestore } = createRequire(new URL('../../../functions/index.js', import.meta.url))('firebase-admin/firestore');
const runTransaction = Firestore.prototype.runTransaction;
let started = 0;
Firestore.prototype.runTransaction = function stopPartWay(...args) {
  if ((started += 1) > Number(process.env.MATCH_REPAIR_STOP_AFTER)) {
    if (process.env.MATCH_REPAIR_STOP === 'die') process.exit(137);
    return Promise.reject(new Error('made to fail: the connection was lost'));
  }
  return runTransaction.apply(this, args);
};
