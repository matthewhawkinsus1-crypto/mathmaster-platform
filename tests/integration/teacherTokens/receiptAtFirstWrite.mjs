// A preload for sealTeacherTokens.test.mjs: at the seal tool's FIRST write to
// Firestore it notes, in SEAL_RECEIPT_LOG, what the receipt file says at that
// moment (or that there is none), so the test can prove the receipt exists,
// as "pending", before anything is sealed: a run cut off there still leaves
// its record.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const functionsRequire = createRequire(new URL('../../../functions/index.js', import.meta.url));
const { Transaction } = functionsRequire('@google-cloud/firestore');
const receiptFile = process.env.SEAL_RECEIPT_WATCH;
const log = process.env.SEAL_RECEIPT_LOG;
let noted = false;
const original = Transaction.prototype.update;
Transaction.prototype.update = function update(...args) {
  if (!noted && receiptFile && log) {
    noted = true;
    const status = fs.existsSync(receiptFile) ? JSON.parse(fs.readFileSync(receiptFile, 'utf8')).status : 'no receipt';
    fs.writeFileSync(log, status);
  }
  return Reflect.apply(original, this, args);
};
