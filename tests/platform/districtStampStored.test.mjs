// A WRITE WITH A MERGE HANDS THE STAMP THE RECORD IT ALREADY HOLDS
// (gap 7 of the two-district rehearsal; piece 4 of
// docs/plans/2026-12-11-callers-district-design.md).
//
// A set with { merge: true } keeps a stored record's own fields, and the
// stamp would replace its district: that is how a sign-in moved a district B
// staff record into district A in the rehearsal. So every stamped write with a
// merge hands the stamp the stored record when the writer already holds it
// (`stamp(ref, data, { stored })`), and the stamp refuses one that names
// another district (functions/shared/districtTenancy.mjs stampDistrict).
//
// The lead's rule: a writer that holds no snapshot of the record it writes is
// LISTED here, by the reference it writes, and is NOT given a new read until
// the lead decides. A new merge write must either hand in what it holds or be
// added here, on purpose. Read as text (comments are not code), as
// tests/platform/districtStamping.test.mjs reads the writers.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/**
 * The merge writes that hold no snapshot of what they write, by file and the
 * reference written (whitespace collapsed), with how many there are. `under`:
 * a record under another record, which the stamp never stamps (nothing to
 * check). `none`: a district's record the writer has not read, with `who`
 * names whose record it is (the lead, 2026-12-11; read in each function):
 *   bulk      many people's records written in one roster pass       } what enforcement must
 *   named     one record the request names, behind the function's   } cover (the lead,
 *             own check                                              } 2026-12-11)
 *   own       the caller's own record (keyed by their uid or email, or made by the same call):
 *             left alone, a caller writing their own record is in their own district
 *   noCaller  a fixed-name settings document, or a write by a trigger or job: left alone,
 *             the request is in the district of the record or run that started it
 * (docs/plans/2026-12-11-callers-district-design.md, piece 4)
 * examSessions has one write of each of `named` and `own`; it is listed as
 * `named`, the wider of the two.
 */
const NOT_HELD = Object.freeze({
  "functions/accountsFunctions.js :: authLib.CREDENTIALS_COLLECTION": { count: 1, kind: 'none', who: 'named' },
  "functions/accountsFunctions.js :: CLASS_COLLECTION": { count: 1, kind: 'none', who: 'bulk' },
  "functions/accountsFunctions.js :: db.collection(spec.path(studentDoc.id)).doc(update.id)": { count: 1, kind: 'under' },
  "functions/accountsFunctions.js :: mergeRef": { count: 1, kind: 'none', who: 'named' },
  "functions/classroomFunctions.js :: authLib.ALIAS_COLLECTION": { count: 1, kind: 'none', who: 'named' },
  "functions/classroomFunctions.js :: \"classroomCourseMappings\"": { count: 1, kind: 'none', who: 'own' },
  "functions/classroomFunctions.js :: \"grades\"": { count: 2, kind: 'none', who: 'bulk' },
  "functions/classroomFunctions.js :: \"classroomRosterLinks\"": { count: 1, kind: 'none', who: 'bulk' },
  "functions/classroomFunctions.js :: \"classroomGradeSyncs\"": { count: 1, kind: 'none', who: 'noCaller' },
  "functions/classroomSectionEntry.js :: \"classroomGradeSyncs\"": { count: 1, kind: 'none', who: 'noCaller' },
  "functions/disciplineFunctions.js :: ref": { count: 1, kind: 'none', who: 'own' },
  "functions/disciplineFunctions.js :: \"disciplineSettings\"": { count: 1, kind: 'none', who: 'own' },
  "functions/entry.js :: LIVE_CHALLENGE_EXPERIENCE": { count: 1, kind: 'none', who: 'named' },
  "functions/entry.js :: record.privateRef": { count: 1, kind: 'under' },
  "functions/entry.js :: record.inviteRef": { count: 1, kind: 'none', who: 'bulk' },
  "functions/entry.js :: record.publicRef": { count: 1, kind: 'under' },
  "functions/gradingFunctions.js :: \"teamsSyncClasses\"": { count: 1, kind: 'none', who: 'bulk' }, // the scheduled publish writes every linked class (the lead, 2026-12-11)
  // A new move replaces the job of an earlier one, unread, and keeps only its list of teachers.
  "functions/lib/accessMoves.js :: ref": { count: 1, kind: 'none', who: 'bulk' },
  "functions/lib/classroomStudentCheckpoints.js :: stateRef": { count: 1, kind: 'none', who: 'noCaller' },
  "functions/lib/disciplineFormBatch.js :: \"disciplineStatus\"": { count: 1, kind: 'none', who: 'noCaller' },
  "functions/lib/familyMessageOutbox.js :: SETTINGS_PATH[0]": { count: 1, kind: 'none', who: 'noCaller' },
  "functions/lib/familyMessageOutbox.js :: guard": { count: 2, kind: 'none', who: 'own' },
  "functions/lib/familyOutreach.js :: SETTINGS": { count: 1, kind: 'none', who: 'own' },
  "functions/lib/teamsNoticeOutbox.js :: NOTICE_SETTINGS": { count: 1, kind: 'none', who: 'own' },
  "functions/liveChallengeFunctions.js :: roomRef": { count: 1, kind: 'none', who: 'own' },
  "functions/liveChallengeFunctions.js :: roomRef.collection(\"players\").doc(String(player.playerKey))": { count: 4, kind: 'under' },
  "functions/liveChallengeFunctions.js :: privateRef.collection(\"players\").doc(player.studentId)": { count: 2, kind: 'under' },
  "functions/liveChallengeFunctions.js :: liveChallengePlayerSummaryRef(roomRef, engine, item.studentId)": { count: 2, kind: 'under' },
  "functions/liveChallengeFunctions.js :: \"grades\"": { count: 1, kind: 'none', who: 'bulk' },
  "functions/liveChallengeFunctions.js :: diagnosticsRef": { count: 1, kind: 'under' },
  "functions/liveChallengeFunctions.js :: privatePlayerRef": { count: 5, kind: 'under' },
  "functions/liveChallengeFunctions.js :: publicPlayerRef": { count: 3, kind: 'under' },
  "functions/mathPathFunctions.js :: WEEKLY_PATH_CLASSROOM_CONFIG": { count: 1, kind: 'none', who: 'named' },
  "functions/mathPathFunctions.js :: progressRef": { count: 1, kind: 'under' },
  "functions/testCycleFunctions.js :: TEST_CYCLE_ANSWER_RELEASES": { count: 1, kind: 'none', who: 'named' },
  "functions/testCycleFunctions.js :: \"examSessions\"": { count: 2, kind: 'none', who: 'named' },
});

/**
 * A KNOWN LIMIT (the lead, 2026-12-11). This test reads text: it sees that a write hands the stamp a variable,
 * not that the variable holds the record being written. Where a test runs the writer, the hand-in is proven
 * with the switch on (the class migration: tests/platform/districtStampStoredMigration.test.mjs). For the two
 * writes of a teacher's Classroom connection (functions/lib/classroom.js migrateLegacyTokensToTeacher and
 * markConnectionProblem) the snapshot comes from their caller (getStoredTokens' own read; getConnectionHealth's
 * `integration`), and that is checked by reading only: the fake database has no transactions, and the health
 * check needs a fake Classroom API.
 */
const SKIP = new Set(['functions/lib/districtStamp.js']);
const files = () => {
  const found = [];
  const walk = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(c?js|mjs)$/.test(entry.name)) found.push(path.relative(repoRoot, full));
    }
  };
  walk(path.join(repoRoot, 'functions'));
  return found.filter((file) => !SKIP.has(file)).sort();
};

/** The text from `open` (just after an opening parenthesis) to its closing parenthesis. */
const closing = (code, open) => {
  let depth = 1;
  let index = open;
  while (depth > 0 && index < code.length) {
    const char = code[index];
    if (char === '"' || char === "'" || char === '`') {
      for (index += 1; index < code.length && code[index] !== char; index += 1) if (code[index] === '\\') index += 1;
    } else if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    index += 1;
  }
  return index;
};
/** The first argument of a call's text (up to the first comma at depth zero). */
const firstArgument = (args) => {
  let depth = 0;
  for (let index = 0; index < args.length; index += 1) {
    const char = args[index];
    if ('([{'.includes(char)) depth += 1;
    else if (')]}'.includes(char)) depth -= 1;
    else if (char === ',' && depth === 0) return args.slice(0, index);
  }
  return args;
};

/**
 * The calls that write a record with set's options: a reference's or a
 * transaction's or batch's `.set(`, and the shared settings documents'
 * `setSharedSetting(db, name, value, options)` (functions/lib/sharedSettings.js),
 * which hands its options to a `.set(` this reader cannot see from the caller.
 */
const SET_CALL = /\.set\(|\bsetSharedSetting\(/g;

/** Every stamped set with a merge in the backend: { file, ref, handsStored }. */
export const mergeWrites = (sources = Object.fromEntries(files().map((file) => [file, executableSource(fs.readFileSync(path.join(repoRoot, file), 'utf8'))]))) => {
  const writes = [];
  for (const [file, code] of Object.entries(sources)) {
    for (const match of code.matchAll(SET_CALL)) {
      const end = closing(code, match.index + match[0].length);
      const call = code.slice(match.index, end);
      if (!/\b(?:stamp|districtStamp|memberStamp)\s*\(/.test(call) || !/merge:\s*true|mergeFields:/.test(call)) continue;
      // Named by the place the stamp is given (its first argument): the record written.
      const stampAt = call.search(/\b(?:stamp|districtStamp|memberStamp)\s*\(/);
      const stampArgs = call.slice(call.indexOf('(', stampAt) + 1);
      const ref = firstArgument(stampArgs).replace(/\s+/g, ' ').trim();
      writes.push({ file, ref, handsStored: /\{\s*stored:\s*[\w.]+\s*\}/.test(call) });
    }
  }
  return writes;
};

test('every stamped write with a merge hands the stamp the stored record it holds, or is listed here as holding none', () => {
  const writes = mergeWrites();
  const notHeld = {};
  writes.filter((write) => !write.handsStored).forEach(({ file, ref }) => {
    const key = `${file} :: ${ref}`;
    notHeld[key] = (notHeld[key] || 0) + 1;
  });
  const listed = Object.fromEntries(Object.entries(NOT_HELD).map(([key, { count }]) => [key, count]));
  assert.deepEqual(notHeld, listed, 'a merge write that holds the stored record hands it in; one that holds none is listed, on purpose');
  console.log(`Stamped merge writes: ${writes.length}; handing in the stored record: ${writes.filter((write) => write.handsStored).length}; listed as holding none: ${writes.length - writes.filter((write) => write.handsStored).length}.`);
});

test('each listed record the writer has not read says whose it is', () => {
  const WHO = new Set(['own', 'bulk', 'named', 'noCaller']);
  const unnamed = Object.entries(NOT_HELD).filter(([, entry]) => entry.kind === 'none' && !WHO.has(entry.who)).map(([key]) => key);
  assert.deepEqual(unnamed, []);
  const counts = {};
  Object.values(NOT_HELD).filter((entry) => entry.kind === 'none').forEach((entry) => { counts[entry.who] = (counts[entry.who] || 0) + entry.count; });
  console.log(`Records not read, by whose: ${JSON.stringify(counts)}.`);
});

test('the scan sees a merge write, one that hands in what it holds, and is not fooled by a comment', () => {
  const sources = {
    'made-up.js': [
      'await ref.set(stamp(ref, { a: 1 }), { merge: true });',
      'transaction.set(ref, stamp(ref, { a: 1 }, { stored: snapshot }), { merge: true });',
      'batch.set(ref, stamp(ref, { a: 1 }));',
      executableSource('// ref.set(stamp(ref, {}), { merge: true })\n'),
    ].join('\n'),
  };
  assert.deepEqual(mergeWrites(sources), [
    { file: 'made-up.js', ref: 'ref', handsStored: false },
    { file: 'made-up.js', ref: 'ref', handsStored: true },
  ]);
});

test('the scan sees a merge write that goes through setSharedSetting or names mergeFields, and one without a merge is not counted', () => {
  const sources = {
    'made-up.js': [
      'await setSharedSetting(db, "familyMessaging", stamp(SETTINGS_PATH[0], { a: 1 }), { merge: true });',
      'await setSharedSetting(db, "familyMessaging", stamp(SETTINGS_PATH[0], { a: 1 }, { stored: snapshot }), { merge: true });',
      'await setSharedSetting(db, "teamsNotices", stamp(SWITCH_PATH[0], record));',
      'transaction.set(diagnosticsRef, districtStamp(diagnosticsRef, fields), { mergeFields: Object.keys(fields) });',
    ].join('\n'),
  };
  assert.deepEqual(mergeWrites(sources), [
    { file: 'made-up.js', ref: 'SETTINGS_PATH[0]', handsStored: false },
    { file: 'made-up.js', ref: 'SETTINGS_PATH[0]', handsStored: true },
    { file: 'made-up.js', ref: 'diagnosticsRef', handsStored: false },
  ]);
});
