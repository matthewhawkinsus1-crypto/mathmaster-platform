// #613: the TEAMS sync callables only authorize, load and store; every rule
// lives in the pure shared modules (teamsSyncServer.mjs, teamsSyncEngine.mjs),
// which tests/platform/teamsSyncServer.test.mjs proves. These contracts pin
// what the pure modules cannot: that each callable checks the teacher of
// record before reading or writing, that a step's read-modify-write is one
// transaction, and that the three collections stay server-only.

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const CALLABLES = ['setTeamsSyncSections', 'publishTeamsSyncTargets', 'teamsSyncStep', 'getTeamsSyncState', 'setTeamsSyncRemoval', 'setTeamsSyncMatches', 'setTeamsSyncSelection', 'getTeamsSyncMirror', 'saveTeamsSyncMakeupRule', 'setTeamsSyncRoute'];
// A make-up is saved by one function, which both of its callables only call
// (setTeamsSyncMakeupRule, and the older setTeamsSyncMakeup: a link only).
const MAKEUP_CALLABLES = ['setTeamsSyncMakeupRule', 'setTeamsSyncMakeup'];
const body = (name) => executableSource(functionsDeclaration(name));

test('every TEAMS sync callable checks the teacher of record before it touches a collection', () => {
  for (const name of MAKEUP_CALLABLES) {
    const source = body(name);
    assert.match(source, /saveTeamsSyncMakeupRule\(request, /, `${name} saves through the one checked function`);
    assert.doesNotMatch(source, /\.collection\(|getFirestore\(/, `${name} touches no collection itself`);
  }
  for (const name of CALLABLES) {
    const source = body(name);
    const teacher = source.indexOf('await requireTeacher(request)');
    const authority = source.indexOf('await gradeTransferClassAuthority(db, request, request.data?.classId)');
    // A callable touches TEAMS sync state itself, or through the one shared
    // write (writeTeamsSyncTargets); either way only after the check.
    const firstCollection = [source.indexOf('.collection("teamsSync'), source.indexOf('writeTeamsSyncTargets(')]
      .filter((index) => index >= 0).sort((a, b) => a - b)[0] ?? -1;
    assert.ok(teacher >= 0, `${name} requires a teacher`);
    assert.ok(authority > teacher, `${name} checks the teacher of record`);
    assert.ok(firstCollection > authority, `${name} reads or writes TEAMS sync state only after the authority check`);
    // The class id used afterwards is the one the authority check returned.
    const afterCheck = source.slice(authority + 'await gradeTransferClassAuthority(db, request, request.data?.classId)'.length);
    assert.doesNotMatch(afterCheck, /request\.data\??\.classId/, `${name} uses only the class id the authority check returned`);
  }
});

test('the gradebook mirror and copy are written in the step\'s transaction, per section, and read back only for the class\'s own sections', () => {
  const step = body('teamsSyncStep');
  const inside = step.slice(step.indexOf('db.runTransaction(async (transaction) =>'));
  assert.match(
    inside,
    /writeTeamsSyncMirror\(\{ transaction, module, classRef, classId: authority\.classId, mirror: result\.mirror, preview: dryRun \}\);\s*writeTeamsGradebookCopies\(\{ transaction, module, classRef, classId: authority\.classId, copies: result\.copies, preview: dryRun \}\);\s*if \(!result\.changed\)/,
    'a preview and a step alike keep both, before the unchanged answer returns',
  );
  const write = body('writeTeamsSyncMirror');
  assert.match(write, /transaction\.set\(teamsSyncMirrorDoc\(classRef, classId, sectionRef\), \{/);
  assert.match(write, /mirror: json \|\| "", tooLarge: !json/, 'a section too large to store says so');
  const copies = body('writeTeamsGradebookCopies');
  assert.match(copies, /transaction\.set\(teamsGradebookCopyDoc\(classRef, classId, sectionRef\), \{/);
  assert.match(copies, /copy: json \|\| "", tooLarge: !json/, 'a copy too large to store says so');
  // Server-only: under teamsSyncClasses, which no client may read.
  assert.match(readFileSync(new URL('../../functions/gradingFunctions.js', import.meta.url), 'utf8'), /const teamsGradebookCopyDoc = \(classRef, classId, sectionRef\) => classRef\.collection\("gradebook"\)\.doc\(teamsSyncDocId\(classId, sectionRef\)\);/);
  const read = body('getTeamsSyncMirror');
  assert.match(read, /db\.getAll\(\.\.\.sections\.flatMap\(\(entry\) => \[\s*teamsSyncMirrorDoc\(classRef, authority\.classId, entry\.sectionRef\),\s*teamsGradebookCopyDoc\(classRef, authority\.classId, entry\.sectionRef\),\s*\]\)\)/);
  assert.match(read, /copy: snapshots\[index \* 2 \+ 1\]\?\.exists \? module\.parseTeamsGradebookCopy\(snapshots\[index \* 2 \+ 1\]\.data\(\)\?\.copy\) : null/);
  // Which students are left in it: tests/integration/studentsTaughtNow.test.mjs.
  assert.match(read, /gradebook: forCaller\[index\]\.copy/);
  // A section unlinked from the class loses its mirror and its copy.
  const unlink = body('setTeamsSyncSections');
  assert.match(unlink, /transaction\.delete\(teamsSyncMirrorDoc\(ref, authority\.classId, entry\.sectionRef\)\);/);
  assert.match(unlink, /transaction\.delete\(teamsGradebookCopyDoc\(ref, authority\.classId, entry\.sectionRef\)\);/);
});

test('a choice of lessons replaces the class\'s whole choice', () => {
  const source = body('setTeamsSyncSelection');
  assert.match(source, /transaction\.update\(ref, \{ selection: teamsSyncPlain\(saved\) \}\);/);
  assert.doesNotMatch(source, /transaction\.set\([^;]*selection[^;]*merge: true/, 'a merge would keep an unchecked lesson');
});

test('a sync step reads, plans and writes inside one transaction', () => {
  const source = body('teamsSyncStep');
  const transaction = source.indexOf('db.runTransaction(async (transaction) =>');
  assert.ok(transaction > 0);
  const inside = source.slice(transaction);
  assert.match(inside, /transaction\.get\(classRef\)/, 'the lease is read inside the transaction');
  assert.match(inside, /transaction\.getAll\(\.\.\.refs\)/, 'the ledger is read inside the transaction');
  assert.match(inside, /module\.teamsSyncStep\(/, 'the pure step decides');
  assert.match(inside, /unattended: request\.data\?\.unattended === true,/, 'only a literal true marks a run nobody is watching');
  assert.match(inside, /module\.changedTeamsLedgerKeys\(ledger, result\.ledger\)/, 'only changed entries are written');
  // A dry run or a busy answer never touches the ledger or the lease. A dry
  // run (Preview) keeps only the TEAMS assignments it read, names and dates,
  // so Grade Export can match lessons to them before any sync.
  const unchanged = region(inside, 'if (!result.changed) {', 'return result.response;', 'the unchanged answer');
  assert.doesNotMatch(unchanged, /teamsSyncLedger|issued|lastStep|stepCounter/, 'nothing but what TEAMS showed is written');
  assert.match(unchanged, /if \(result\.teamsColumns\) \{[\s\S]*transaction\.update\(classRef, \{ teamsColumns: teamsSyncPlain\(result\.teamsColumns\) \}\);/);
  assert.equal((unchanged.match(/transaction\.(set|update)\(/g) || []).length, 2, 'one class-document write (and its timestamp), nothing else');
  assert.doesNotMatch(inside, /\bbatch\(\)/, 'no write outside the transaction');
  // The last step is replaced whole: a merge would keep fields it no longer
  // has (chosen, notChosen, unknownColumns), and Grade Export reads them.
  const merged = region(inside, 'transaction.set(classRef, {\n      ...teamsSyncPlain({', '{ merge: true });', 'the merged class write');
  assert.doesNotMatch(merged, /lastStep/);
  assert.match(inside, /transaction\.update\(classRef, teamsSyncPlain\(\{\s*lastStep: result\.classState\.lastStep,/);
});

test('published grades are checked against the class roster on the server, by the button and the schedule alike', () => {
  const write = body('writeTeamsSyncTargets');
  assert.match(write, /collection\("grades"\)\.where\("classId", "==", classId\)/);
  // ...and against every student the teacher holds: a district ID two of
  // them carry is left out of the index, so no grade is stored under it.
  assert.match(write, /collection\("grades"\)\.where\("assignedTeacherEmail", "==", rosterEmail\)\.select\(\.\.\.withDistrictField\(\["sisStudentId", "mergedInto"\], walkDistrict\)\)/);
  // ...reading whether each was combined into another account, which holds no
  // district ID (teamsRosterIndex skips it), in the class and on the roster.
  assert.match(write, /collection\("grades"\)\.where\("classId", "==", classId\)\.select\(\.\.\.withDistrictField\(\["sisStudentId", "mergedInto"\], walkDistrict\)\)/);
  assert.match(write, /module\.teamsRosterIndex\(recordsOf\(members\), \{ sharedWith: recordsOf\(teacherRoster\) \}\)/);
  assert.match(write, /module\.normalizeTeamsTargets\(\{[\s\S]*roster,/);
  // Only changed targets are rewritten.
  assert.match(write, /const changed = targets\.filter\(\(target\) => stored\.get\(teamsSyncDocId\(classId, target\.key\)\) !== JSON\.stringify\(teamsSyncPlain\(target\)\)\);/);
  assert.match(write, /\.\.\.changed\.map\(\(target\) => \(batch\) => batch\.set\(/);
  // The button passes the class the authority check returned.
  assert.match(body('publishTeamsSyncTargets'), /writeTeamsSyncTargets\(\{\s*db, module, classId: authority\.classId, email: authority\.email, teacherOfRecord: authority\.classData\.teacherOfRecord,/);
  // The schedule writes through the same function, never its own.
  const schedule = body('publishTeamsSyncTargetsOnSchedule');
  assert.match(schedule, /publish: \(\{ classId, email, targetsInput, publishedBy \}\) => writeTeamsSyncTargets\(\{ db, module, classId, email, targetsInput, publishedBy, walkDistrict \}\)/);
  assert.doesNotMatch(schedule, /collection\("teamsSync/, 'no write of its own');
});

test('the TEAMS sync collections are server-only in the rules', () => {
  const rules = readFileSync('firestore.rules', 'utf8');
  for (const collection of ['teamsSyncClasses', 'teamsSyncTargets', 'teamsSyncLedger']) {
    assert.match(rules, new RegExp(`match /${collection}/\\{[A-Za-z]+\\} \\{ allow read, write: if false; \\}`), collection);
  }
});

test('a one-time send leaves the saved choice alone, and a step keeps it until its lesson is done', () => {
  const source = body('setTeamsSyncSelection');
  const once = source.slice(source.indexOf('if (request.data && Object.prototype.hasOwnProperty.call(request.data, "sendOnce"))'), source.indexOf('const selection = teamsSyncInput(module, () => module.normalizeTeamsSelectionRequest'));
  assert.ok(once.length > 0, 'the send-once branch comes before the choice is read');
  assert.match(once, /transaction\.update\(ref, \{ sendOnce: sendOnce \? teamsSyncPlain\(sendOnce\) : null \}\);/);
  assert.doesNotMatch(once, /transaction\.(update|set)\(ref, \{[^}]*selection/, 'the saved choice is not written');
  assert.match(once, /return \{ classId: authority\.classId, selection: module\.teamsSelectionState\(selection\), sendOnce: module\.activeTeamsSendOnce\(sendOnce, now\) \};/);
  assert.match(once, /until: new Date\(now \+ module\.TEAMS_SEND_ONCE_MS\)\.toISOString\(\)/);
  assert.match(body('teamsSyncStep'), /sendOnce: result\.classState\.sendOnce \|\| null,/);
});

test('a make-up must be one of the class\'s own assignments, read inside the transaction', () => {
  // Since make-up rules (2026-12-03) a make-up is a rule with one option, and
  // every option is read and checked (tests/platform/teamsMakeupRules.test.mjs
  // holds the rest of the callable).
  const source = body('saveTeamsSyncMakeupRule');
  const inside = source.slice(source.indexOf('db.runTransaction(async (transaction) =>'));
  assert.match(inside, /transaction\.get\(db\.collection\("assignments"\)\.doc\(option\.assignmentId\)\)/);
  assert.match(inside, /if \(!assignment \|\| !classIds\.includes\(authority\.classId\)\) \{\s*throw new HttpsError\("failed-precondition"/);
  assert.ok(inside.indexOf('classIds.includes(authority.classId)') < inside.indexOf('transaction.update(ref,'), 'checked before anything is written');
  assert.match(inside, /transaction\.update\(ref, \{ makeupRules: teamsSyncPlain\(next\.makeupRules\), makeups: teamsSyncPlain\(next\.makeups\) \}\);/);
  assert.match(body('getTeamsSyncMirror'), /makeups: module\.teamsMakeupLinkState\(classState\),/, 'returned without who set it');
});
