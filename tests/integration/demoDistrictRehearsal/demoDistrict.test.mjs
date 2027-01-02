// THE DEMO DISTRICT, SET UP, USED AND TAKEN AWAY AGAIN, ON THE EMULATORS ONLY
// (docs/plans/2026-12-26-demo-district-rehearsal.md says what each step showed).
//
//   npm run test:demo-district-rehearsal:emulator
//
// The whole path the company walks after district separation (releases R1 to R7) is on: the first district as it will
// stand that day, the demo district's record from its profile file, its people from the people tool, a sign-in of each
// kind, an assignment made, answered and graded, a Live Challenge, a report, what each district can see of the other,
// and the way back the same day. The operator's tools run as an operator types them, and the callables are called the
// way a browser calls them. The later releases' switches are read as on by laterSwitchesOn.mjs, here and in every tool;
// the database rules are the two-district ones (firestore.rules), with the flag on.
//
// Everything is measured as it is. Where a piece is missing, the test holds what happens today and the page lists it as
// a gap: the day it is closed, that line fails and is turned round, with the page.
//
// Made-up people on reserved domains. Nothing here can reach a real project.
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

import { signInWithCustomToken, signInWithEmailAndPassword } from 'firebase/auth';
import { collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, query, setDoc, updateDoc, where } from 'firebase/firestore';

// Before anything reads a switch, so these are imported after it.
await import('./laterSwitchesOn.mjs');
const { adminAuth, browser, db, refusalOf, repo, shutdown, signedIn } = await import('../callableBoundaries/callableHost.mjs');
const { DISTRICT_TENANCY } = await import('../../../functions/shared/districtTenancy.mjs');
const { CURRENT_DISTRICT_ID } = await import('../../../functions/shared/districtProfileData.mjs');
const { buildSubmissionEnvelope } = await import('../../../functions/shared/submissionEnvelope.mjs');
const { resolvePeriodWindow } = await import('../../../functions/shared/classSchedule.mjs');
const { liveChallengeEligible } = await import('../../../functions/shared/liveChallenge.mjs');
const { standInRoleSwitchesForTest } = await import('../../../functions/shared/platformRoles.mjs');
const { BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT } = await import('../../../src/platform/district/browserCarriesDistrict.js');

const requireFunctions = createRequire(path.join(repo, 'functions/package.json'));
const authLib = requireFunctions('./lib/auth.js');
const mathPath = requireFunctions('./lib/mathPath.js');
const { clearDistrictRecordCache } = requireFunctions('./lib/districtRecords.js');
const { runWithDistrictRequest } = requireFunctions('./lib/districtGuard.js');
const { getSharedSetting } = requireFunctions('./lib/sharedSettings.js');

const PROJECT = process.env.GCLOUD_PROJECT;
const FIRESTORE = process.env.FIRESTORE_EMULATOR_HOST;
const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST;
assert.match(PROJECT, /^demo-/, 'a demo- project only');

const ONE = CURRENT_DISTRICT_ID;
const DEMO = 'mathmaster-demo';
const DOMAIN = 'demo.example.org';
const HERE = 'tests/integration/demoDistrictRehearsal';
const PASSWORD = 'emulator-only-password';
const D1 = Object.freeze({
  teacher: 'teacher.one@district-one.example', classId: 'one-class-1', students: ['123456', '123457'], assignment: 'one-assignment-1', pin: '1357',
});

/** The settings a teacher's screens save. At settings/{name} they are district one's alone; every other district has its own. */
const SHARED = ['classSchedule', 'courseProfiles', 'gradingPeriods', 'assignmentFolders', 'classPacing', 'weeklyPathGoals', 'skillOverrides'];

/* ---- helpers ------------------------------------------------------------ */

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-district-rehearsal-'));
fs.chmodSync(work, 0o700);
let outCount = 0;
const newOut = (name) => path.join(work, `${name}-${outCount += 1}`);
const privateFile = (name, text) => {
  const file = path.join(work, name);
  fs.writeFileSync(file, text, { mode: 0o600 });
  return file;
};

const ledger = [];
const saw = (step, observed) => { ledger.push({ step, observed }); };
const timings = [];
/** A tool run as an operator types it, timed. The later switches and the made-up administrator are read there too. */
const tool = (script, args) => {
  const started = Date.now();
  const run = spawnSync(process.execPath, [`scripts/${script}.mjs`, ...args], {
    cwd: repo, encoding: 'utf8',
    env: { ...process.env, NODE_OPTIONS: `--import ${repo}/${HERE}/laterSwitchesOn.mjs --import ${repo}/tests/support/standInAdministrator.mjs` },
  });
  timings.push({ command: `${script} ${args.join(' ')}`.replaceAll(work, '<private>'), exit: run.status, ms: Date.now() - started });
  if (process.env.DEMO_REHEARSAL_PRINT) console.log(`\n$ node scripts/${script}.mjs ${args.join(' ')}\n[exit ${run.status}, ${Date.now() - started} ms]\n${run.stdout}${run.stderr}`.replaceAll(work, '<private>'));
  return run;
};
const printed = (run) => `${run.stdout}\n${run.stderr}`;
const ok = (run) => { assert.equal(run.status, 0, printed(run)); return run; };
const fingerprint = (run) => /FINGERPRINT[^:]*: ([0-9a-f]{16})/.exec(run.stdout)?.[1] ?? assert.fail(printed(run));
const OPERATOR = ['--operator', 'Rehearsal Operator'];

/** A record's data as text with its keys in order, so two reads of the same record compare equal. */
const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object' && typeof value.toDate === 'function') return JSON.stringify(value.toDate().toISOString());
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value) ?? 'undefined';
};
const everything = async () => {
  const found = {};
  const walk = async (ref) => {
    await Promise.all((await ref.listDocuments()).map(async (docRef) => {
      const snapshot = await docRef.get();
      if (snapshot.exists) found[docRef.path] = { data: snapshot.data(), text: canonical(snapshot.data()) };
      await Promise.all((await docRef.listCollections()).map(walk));
    }));
  };
  await Promise.all((await db.listCollections()).map(walk));
  return found;
};
/** Every sign-in account, whole but for its last sign-in and refresh times, which move by themselves. */
const accounts = async () => Object.fromEntries((await adminAuth.listUsers(1000)).users.map((user) => {
  const { metadata: { lastSignInTime, lastRefreshTime, ...metadata } = {}, ...record } = user.toJSON();
  return [user.uid, canonical({ ...record, metadata })];
}));
const topOf = (docPath) => docPath.split('/').slice(0, 2).join('/');
/** The demo district's records: its own record, every top-level record that says it, and what is under one. */
const demoPaths = (all) => Object.keys(all).filter((docPath) => docPath.startsWith(`districts/${DEMO}`) || all[docPath].data.district === DEMO || all[topOf(docPath)]?.data.district === DEMO);
const notDemo = (all) => {
  const demo = new Set(demoPaths(all));
  return Object.fromEntries(Object.entries(all).filter(([docPath]) => !demo.has(docPath)).map(([docPath, entry]) => [docPath, entry.text]));
};
const changed = (before, now) => [...new Set([...Object.keys(before), ...Object.keys(now)])].filter((key) => before[key] !== now[key]).sort();
const countsOf = (paths) => paths.reduce((counts, docPath) => {
  const name = docPath.split('/').filter((_, index) => index % 2 === 0).join('/');
  return { ...counts, [name]: (counts[name] ?? 0) + 1 };
}, {});

/** The Firestore client of a signed-in browser, under the rules. */
const firestoreOf = (client) => {
  const firestore = getFirestore(client.app);
  const [host, port] = FIRESTORE.split(':');
  connectFirestoreEmulator(firestore, host, Number(port));
  return firestore;
};
/** What a browser's read, list or write came to, in a word. */
const outcomeOf = async (promise) => {
  try {
    const answer = await promise;
    if (answer?.docs) return `read ${answer.size}`;
    if (typeof answer?.exists === 'function') return answer.exists() ? 'read' : 'read (no record)';
    return 'done';
  } catch (error) {
    return `refused (${String(error.code ?? error.message).replace('functions/', '')})`;
  }
};
const callOutcome = async (who, name, data) => {
  const refusal = await refusalOf(who.call(name, data));
  return refusal ? `refused (${refusal.code.replace('functions/', '')}: ${refusal.message})` : 'accepted';
};
const pinSignIn = async (label, studentId, passcode, classCode = null) => {
  const client = browser(label);
  const answer = await client.call('studentSignIn', { studentId, passcode, ...(classCode ? { classCode } : {}) });
  const credential = await signInWithCustomToken(client.auth, answer.token);
  const { claims } = await credential.user.getIdTokenResult();
  return { ...client, user: credential.user, claims, studentId };
};
/**
 * Somebody types a student ID nobody has, with a class code nobody gave out. The server counts the guess with no district,
 * on purpose: no district's record, so from here on it must stay as it is, beside district one's.
 */
const mistypedId = async (label, studentId) => {
  const place = `authThrottle/student_${studentId}`;
  assert.match(await outcomeOf(pinSignIn(label, studentId, '4826', 'ZZZZZZ')), /^refused/);
  const counter = (await everything())[place];
  assert.ok(counter, 'the guess is counted');
  assert.equal(Object.hasOwn(counter.data, 'district'), false, 'with no district');
  S.oneBefore[place] = counter.text;
  S.guesses = [...(S.guesses ?? []), place];
  return place;
};
const signInAgain = async (label, email) => {
  const client = browser(label);
  const credential = await signInWithEmailAndPassword(client.auth, email, PASSWORD);
  const refusal = await refusalOf(client.call('resolveSignedInRole', {}));
  await credential.user.getIdToken(true);
  return { ...client, user: credential.user, claims: (await credential.user.getIdTokenResult()).claims, refusal };
};

const QUESTIONS = [['2x+1', 'Solve y - 1 = 2x for y'], ['x+5', 'Solve y - 5 = x for y']];
const assignmentBody = ({ title, teacher, classId, at = Date.now() }) => ({
  title, assignment: { title, courseId: 'algebra1' }, schemaVersion: 5, status: 'published', activityRole: 'lesson',
  teacherEmail: teacher, ownerEmail: teacher, assignedClassIds: [classId],
  releaseAt: new Date(at - 86_400_000).toISOString(), dueAt: new Date(at + 86_400_000).toISOString(), lateDueAt: new Date(at + 172_800_000).toISOString(),
  sections: [{ id: 'classwork-1', role: 'classwork', title: 'Classwork', questions: QUESTIONS.map(([answer, prompt], index) => ({
    questionId: `rq${index}`, id: `rq${index}`, type: 'literal', activityRole: 'classwork', prompt, solveFor: 'y', acceptedAnswers: [answer],
  })) }],
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
});
const envelope = (studentId, assignmentId, questionIndex, value) => buildSubmissionEnvelope({
  actionId: `${studentId}-${assignmentId.slice(0, 8)}-${questionIndex}`, kind: 'ordinarySubmission', studentId, assignmentId, questionIndex,
  questionId: `rq${questionIndex}`, activityRole: 'classwork', previousTotalAttempts: 0,
  record: { totalAttempts: 1, attemptCount: 1, status: 'attempted' }, response: { kind: 'scalar', type: 'literal', value, fields: [] }, hasClassworkGrade: true,
});

/* ---- a whole Live Challenge game ----------------------------------------- */

const STANDARD = 'REHEARSAL1';
const SUFFIX = '--rehearsal';
const bankOfChoices = async () => {
  const bank = [];
  const folder = path.join(repo, 'functions/seeds/pathQuestionBank');
  for (const file of fs.readdirSync(folder).filter((name) => name.endsWith('.json'))) {
    const parsed = JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8'));
    for (const item of (Array.isArray(parsed) ? parsed : (parsed.documents || []))) {
      if (String(item.courseId || 'algebra1') !== 'algebra1' || !item.alignmentKeys?.length) continue;
      const made = await mathPath.instantiateQuestion(item, `rehearsal|${item.id}`);
      if (!made?.question || !liveChallengeEligible(made.question) || !mathPath.isChoiceOnlyPathQuestion(made.question)) continue;
      if ((await mathPath.buildIssuePlan(made.question)).issuable) bank.push(item);
      if (bank.length >= 4) return bank;
    }
  }
  return bank;
};
const roomOf = async (roomId) => (await db.doc(`liveChallengeRooms/${roomId}`).get()).data();
const rightAnswer = async (roomId, roundIndex, correct) => {
  const state = (await db.doc(`liveChallengePrivate/${roomId}`).get()).data();
  const id = state.questionIds[roundIndex];
  const authored = state.roundQuestions?.[roundIndex] || (await db.doc(`pathQuestionBank/${id}`).get()).data();
  const plan = await mathPath.buildIssuePlan((await mathPath.instantiateQuestion(authored, `challenge|${roomId}|${roundIndex}|${id}`)).question);
  return { responses: Object.fromEntries(plan.privateGrading.fields.map((field) => [field.id, correct ? field.expected : '__not-an-answer__'])) };
};
const playGame = async (teacher, classId, students) => {
  const { roomId } = await teacher.call('createLiveChallenge', { classId, courseId: 'algebra1', standardCode: STANDARD, questionStyle: 'noTools', roundCount: 2, roundSeconds: 120, secondChanceMode: 'off' });
  for (const student of students) await student.call('joinLiveChallenge', { roomId });
  await teacher.call('startLiveChallenge', { roomId });
  for (let round = 0; round < 2; round += 1) {
    const open = await roomOf(roomId);
    await new Promise((resolve) => { setTimeout(resolve, Math.max(0, (open.startsAt?.toMillis?.() ?? 0) - Date.now() + 25)); });
    for (const [index, student] of students.entries()) {
      const room = await roomOf(roomId);
      await student.call('submitLiveChallengeResponse', {
        roomId, roundIndex: room.currentRound, roundVersion: room.roundVersion, roundToken: room.roundToken, submissionId: `${roomId}-${student.studentId}-${round}`,
        humanElapsedMs: 2_000, responsePayload: await rightAnswer(roomId, room.currentRound, index === 0),
      });
    }
    const room = await roomOf(roomId);
    await teacher.call('closeLiveChallengeRound', { roomId, expectedRoundIndex: room.currentRound, expectedRoundVersion: room.roundVersion });
    if (round === 0) {
      const now = await roomOf(roomId);
      await teacher.call('advanceLiveChallenge', { roomId, expectedRoundIndex: now.currentRound, expectedRoundVersion: now.roundVersion });
    }
  }
  await teacher.call('finishLiveChallenge', { roomId });
  return roomId;
};

const S = {};
after(async () => {
  console.log(`\nREHEARSAL LEDGER\n${ledger.map((entry) => `- ${entry.step}: ${JSON.stringify(entry.observed, null, 1)}`).join('\n')}`);
  console.log(`\nCOMMANDS, IN ORDER\n${timings.map((entry) => `- [exit ${entry.exit}, ${(entry.ms / 1000).toFixed(1)} s] ${entry.command}`).join('\n')}`);
  fs.rmSync(work, { recursive: true, force: true });
  await shutdown();
});

/* ---- 0. district one, the day before -------------------------------------- */

test('0. the switches of R2 to R7 read on here, and district one is stamped, signed in and under the two-district rules', async () => {
  assert.deepEqual([BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT], [true, true]);
  assert.deepEqual(Object.entries(DISTRICT_TENANCY).filter(([, value]) => value !== true).map(([name]) => name).sort(), ['refuseInactiveDistrict']);
  await fetch(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`http://${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
  const rules = await fetch(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}:securityRules`, {
    method: 'PUT', body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: fs.readFileSync(path.join(repo, 'firestore.rules'), 'utf8') }] } }),
  });
  assert.equal(rules.status, 200, await rules.text());

  const at = new Date('2026-12-01T15:00:00Z');
  const stamped = (record) => ({ ...record, district: ONE });
  const batch = db.batch();
  const put = (docPath, record) => batch.set(db.doc(docPath), record);
  put(`teacherDirectory/${ROOT_ADMIN_EMAIL}`, stamped({ email: ROOT_ADMIN_EMAIL, active: true, accessLevel: 'rootAdmin' }));
  put(`teacherDirectory/${D1.teacher}`, stamped({ email: D1.teacher, active: true, accessLevel: 'teacher', updatedAt: at }));
  put(`classes/${D1.classId}`, stamped({ name: 'District one algebra', course: 'algebra1', courseLevel: 'standard', period: '1', status: 'active', teacherOfRecord: D1.teacher }));
  put(`assignments/${D1.assignment}`, stamped({ ...assignmentBody({ title: 'District one lesson', teacher: D1.teacher, classId: D1.classId }), publishedAt: at }));
  D1.students.forEach((id, index) => {
    put(`grades/${id}`, stamped({ firstName: 'Uno', lastName: `Oneson${index}`, displayName: `Uno Oneson${index}`, status: 'active', classId: D1.classId, classPeriod: '1', assignedTeacherEmail: D1.teacher, gradesByAssignment: {}, assignmentActivity: { [D1.assignment]: { totalTimeSeconds: 1800 } } }));
    put(`studentAliases/${id}`, stamped({ key: id, studentId: id }));
    put(`studentCredentials/${id}`, stamped({ studentIdKey: id, ...authLib.hashPasscode(D1.pin), resetRequired: false }));
  });
  for (const item of await bankOfChoices()) put(`pathQuestionBank/${item.id}${SUFFIX}`, { ...item, id: `${item.id}${SUFFIX}`, courseId: 'algebra1', active: true, alignmentKeys: [...item.alignmentKeys, `texas:${STANDARD}`] });
  // The settings the whole deployment shares, as district one's teachers keep them.
  for (const name of SHARED) put(`settings/${name}`, { keptBy: 'district one' });
  put('settings/serverGrading', { enabled: true });
  put('disciplineStatus/teamsNotices', { mode: 'on' });
  await batch.commit();
});

test('1. district one\'s own record, the count, the readiness report and the rules\' flag, with the real tools', async () => {
  const dry = ok(tool('write-district-record', ['--project', PROJECT]));
  const count1 = newOut('count');
  tool('backfill-district', ['--count-all', '--project', PROJECT, '--district', ONE, '--out', `${count1}.json`]);
  ok(tool('write-district-record', ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--plan', fingerprint(dry), ...OPERATOR, '--out', newOut('record-one')]));
  // District one's people sign in: R2 gives each account its district.
  S.root = await signedIn({ label: 'root', email: ROOT_ADMIN_EMAIL });
  S.teacher1 = await signedIn({ label: 'teacher-1', email: D1.teacher });
  S.student1 = await pinSignIn('student-1', D1.students[0], D1.pin);
  assert.deepEqual([S.root.claims.district, S.teacher1.claims.district, S.student1.claims.district], [ONE, ONE, ONE]);
  const readiness = tool('district-readiness', ['--district', ONE, '--project', PROJECT, '--expect', 'issueDistrictClaim=true', '--json']);
  const file = privateFile('readiness-one.json', readiness.stdout);
  const report = JSON.parse(readiness.stdout);
  saw('1 readiness before the flag', report.lines.filter((line) => line.status !== 'ready').map((line) => `${line.number} ${line.topic}: ${line.status}: ${line.why.slice(0, 160)}`));
  const flagDry = ok(tool('set-district-rules-flag', ['--project', PROJECT, '--district', ONE, '--readiness', file]));
  ok(tool('set-district-rules-flag', ['--project', PROJECT, '--district', ONE, '--readiness', file, '--execute', '--confirm-project', PROJECT, '--plan', fingerprint(flagDry), ...OPERATOR, '--out', newOut('flag'), '--i-understand-this-writes']));
  const flag = (await db.doc('platformFlags/districtTenancy').get()).data();
  assert.deepEqual([flag.enforced, flag.sharedSettingsDistrict], [true, ONE], 'the shared settings are district one\'s, by name');
  // District one's copy of the shared settings. The tool takes it only while district one's record is the only one.
  const copy = ['--project', PROJECT, '--district', ONE];
  const copyDry = ok(tool('copy-district-settings', copy));
  ok(tool('copy-district-settings', ['--execute', ...copy, '--confirm-project', PROJECT, '--plan', /--plan ([0-9a-f]+)|ingerprint:? ([0-9a-f]+)/.exec(copyDry.stdout).slice(1).find(Boolean), ...OPERATOR, '--out', newOut('settings-copy')]));
});

/* ---- DO 1. the profile file and the record -------------------------------- */

test('2. the demo district\'s profile file and its record: dry run, refused without a fresh count, then written', async () => {
  S.oneBefore = notDemo(await everything());
  S.accountsBefore = await accounts();
  const profile = privateFile('demo-district.json', fs.readFileSync(path.join(repo, HERE, 'demo-district.profile.json'), 'utf8'));
  ok(tool('district-readiness', ['--district', ONE, '--project', PROJECT, '--expect', 'enforced=true']));
  // Before the record exists, readiness for the demo district itself says what is missing.
  const none = tool('district-readiness', ['--profile', profile, '--project', PROJECT]);
  saw('2 readiness of the demo district before its record', { exit: none.status, notReady: none.stdout.split('\n').filter((line) => /NOT READY/.test(line)).map((line) => line.slice(0, 200)) });
  const dry = ok(tool('write-district-record', ['--profile', profile, '--project', PROJECT]));
  assert.equal((await db.doc(`districts/${DEMO}`).get()).exists, false, 'the dry run wrote nothing');
  const write = ['--profile', profile, '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--plan', fingerprint(dry), ...OPERATOR];
  const without = tool('write-district-record', [...write, '--out', newOut('record-demo')]);
  assert.notEqual(without.status, 0);
  saw('2 the record without a count', printed(without).split('\n').filter((line) => /completeness|refus/i.test(line)).slice(0, 3));
  const count = `${newOut('count')}.json`;
  ok(tool('backfill-district', ['--count-all', '--project', PROJECT, '--district', ONE, '--out', count]));
  ok(tool('write-district-record', [...write, '--completeness', count, '--out', newOut('record-demo')]));
  const record = (await db.doc(`districts/${DEMO}`).get()).data();
  assert.deepEqual([record.status, record.demo, record.retention.purgeAfterEndDays], ['active', true, 0]);
  const late = tool('copy-district-settings', ['--project', PROJECT, '--district', ONE]);
  saw('2 the settings copy once the demo record exists', { exit: late.status, says: printed(late).split('\n').filter((line) => /REFUSE|only one|other district/i.test(line)).slice(0, 4) });
  // The names a teacher of the demo would see for the tools it does not have, and what is on that the file did not name.
  saw('2 the record', { features: record.features, connectors: record.connectors });
  clearDistrictRecordCache();
});

/* ---- DO 2. its people ------------------------------------------------------ */

const inputOf = (over = {}) => ({
  kind: 'mathmaster-demo-people-input', district: DEMO, teachers: [`one@${DOMAIN}`, `two@${DOMAIN}`],
  classes: [
    { name: 'Demo Algebra I', course: 'algebra1', courseLevel: 'standard', period: '1', teacher: `one@${DOMAIN}`, students: 3 },
    { name: 'Demo Algebra II', course: 'algebra2', courseLevel: 'standard', period: '2', teacher: `two@${DOMAIN}`, students: 2 },
  ], ...over,
});
const readinessFile = (name) => privateFile(name, tool('district-readiness', ['--district', ONE, '--project', PROJECT, '--expect', 'enforced=true', '--json']).stdout);

test('3. its teachers, classes and made-up students, with the people tool as an operator types it', async () => {
  const input = privateFile('demo-people.json', JSON.stringify(inputOf(), null, 2));
  const common = ['--input', input, '--project', PROJECT, '--confirm-project', PROJECT, '--operator-email', 'operator@example.org', '--readiness', readinessFile('readiness-people.json')];
  const dry = ok(tool('write-demo-people', [...common, '--out', newOut('people-plan')]));
  const confirm = /WRITE \d+ DEMO PEOPLE TO mathmaster-demo/.exec(dry.stdout)?.[0];
  ok(tool('write-demo-people', [...common, '--out', newOut('people-run'), '--execute', '--plan', fingerprint(dry), ...OPERATOR, '--confirm', confirm]));
  const all = await everything();
  const demo = demoPaths(all);
  S.classes = demo.filter((docPath) => /^classes\/[^/]+$/.test(docPath)).map((docPath) => ({ id: docPath.split('/')[1], ...all[docPath].data })).sort((a, b) => a.period.localeCompare(b.period));
  S.students = demo.filter((docPath) => /^grades\/[^/]+$/.test(docPath)).map((docPath) => ({ id: docPath.split('/')[1], ...all[docPath].data })).sort((a, b) => a.id.localeCompare(b.id));
  assert.deepEqual([S.classes.length, S.students.length], [2, 5]);
  // Its own settings, all seven; and the server, asked for the demo district, reads them and never district one's.
  assert.deepEqual(Object.keys(all).filter((docPath) => docPath.startsWith(`districts/${DEMO}/settings/`)).sort(), [...SHARED, 'policy'].sort().map((name) => `districts/${DEMO}/settings/${name}`));
  const readFor = async (district) => Object.fromEntries(await Promise.all(SHARED.map(async (name) => [name, (await runWithDistrictRequest({ district, name: 'rehearsal' }, () => getSharedSetting(db, name))).data()])));
  const [demoReads, oneReads] = [await readFor(DEMO), await readFor(ONE)];
  for (const name of SHARED) assert.deepEqual([demoReads[name], oneReads[name]], [all[`districts/${DEMO}/settings/${name}`].data, { keptBy: 'district one' }], name);
  const bell = resolvePeriodWindow({ schedule: demoReads.classSchedule, classPeriod: S.classes[0].period, nowValue: Date.parse('2027-01-15T18:00:00Z'), timeZone: 'America/Chicago' });
  saw('3 its own settings', { firstBell: [bell.startMs, bell.endMs].map((ms) => new Date(ms).toISOString()), markingPeriod: demoReads.gradingPeriods.currentPeriodId, folders: demoReads.assignmentFolders.paths });
  // A second run, to add one more teacher and class a week later.
  const more = privateFile('demo-people-more.json', JSON.stringify(inputOf({
    teachers: [`three@${DOMAIN}`], classes: [{ name: 'Demo Algebra I B', course: 'algebra1', courseLevel: 'standard', period: '3', teacher: `three@${DOMAIN}`, students: 2 }],
  })));
  const again = tool('write-demo-people', ['--input', more, ...common.slice(2), '--out', newOut('people-more')]);
  assert.notEqual(again.status, 0, 'without --add it is refused');
  // With --add: the new teacher, their class and students, numbered on. Then, unused, taken back.
  const before = demoPaths(await everything());
  const adding = ['--input', more, ...common.slice(2), '--add'];
  const addDry = ok(tool('write-demo-people', [...adding, '--out', newOut('add-dry')]));
  const addOut = newOut('add');
  ok(tool('write-demo-people', [...adding, '--execute', '--plan', fingerprint(addDry), ...OPERATOR, '--confirm', /--confirm "([^"]+)"/.exec(addDry.stdout)[1], '--out', addOut]));
  const grown = demoPaths(await everything()).filter((docPath) => !before.includes(docPath) && !docPath.startsWith('adminAuditLog/'));
  assert.deepEqual(grown.sort(), [`classes/${DEMO}-class-3`, 'grades/900000005', 'grades/900000006', 'studentAliases/900000005', 'studentAliases/900000006', `teacherDirectory/three@${DOMAIN}`]);
  const undoDry = ok(tool('undo-demo-people', ['--run', addOut, '--project', PROJECT]));
  ok(tool('undo-demo-people', ['--run', addOut, '--project', PROJECT, '--execute', '--confirm-project', PROJECT, '--plan', fingerprint(undoDry), '--operator-email', 'operator@example.org', ...OPERATOR,
    '--confirm', /--confirm "([^"]+)"/.exec(undoDry.stdout)[1], '--out', newOut('add-undone')]));
  assert.deepEqual(demoPaths(await everything()).filter((docPath) => !docPath.startsWith('adminAuditLog/')).sort(), before.filter((docPath) => !docPath.startsWith('adminAuditLog/')).sort());
  saw('3 people added later, and taken back', { added: addDry.stdout.trim().split('\n').slice(-1), undone: undoDry.stdout.trim().split('\n').slice(-1) });
  saw('3 people', { confirm, collections: countsOf(demo), names: S.students.map((entry) => `${entry.id} ${entry.displayName ?? `${entry.firstName} ${entry.lastName}`}`), addingLater: { exit: again.status, says: printed(again).split('\n').filter((line) => /already|taken|refus/i.test(line)).slice(0, 8) } });
});

/* ---- DO 3. signing in ------------------------------------------------------ */

test('4. sign-in: a teacher, a student with a class code and PIN, and an administrator of the demo district', async () => {
  S.demo1 = await signedIn({ label: 'demo-1', email: `one@${DOMAIN}` });
  S.demo2 = await signedIn({ label: 'demo-2', email: `two@${DOMAIN}` });
  assert.deepEqual([S.demo1.claims.role, S.demo1.claims.district], ['teacher', DEMO]);
  const { classes } = await S.demo1.call('listClasses', {});
  const { code } = await S.demo1.call('issueClassJoinCode', { classId: S.classes[0].id });
  const inClass = S.students.filter((entry) => entry.classId === S.classes[0].id);
  S.kids = [];
  for (const [index, entry] of inClass.entries()) S.kids.push(await pinSignIn(`demo-kid-${index}`, entry.id, '4826', code));
  assert.deepEqual([S.kids[0].claims.role, S.kids[0].claims.district], ['student', DEMO]);
  const back = await pinSignIn('demo-kid-again', inClass[0].id, '4826');
  // Someone on the demo domain with no staff record, and someone of district one's code on a demo student.
  const stranger = await signedIn({ label: 'demo-stranger', email: `nobody@${DOMAIN}` });
  saw('4 sign-in', {
    teacher: S.demo1.role, teacherSees: classes.map((entry) => entry.name), student: S.kids[0].claims, secondSignInWithoutCode: back.claims.studentId === inClass[0].id,
    onTheDomainWithNoRecord: stranger.role,
  });
  assert.deepEqual(changed(S.oneBefore, notDemo(await everything())), []);
  await mistypedId('demo-mistyped', '900099999');
});

test('5. an administrator of the demo district: what is there today', async () => {
  const demoClass = S.classes[1].id;
  const demoKid = S.students.find((entry) => entry.classId === demoClass).id;
  const adminActs = (email) => [
    ['listClasses', {}], ['listSignInAccess', {}], ['listAdminAuditLog', {}],
    ['saveClass', { classId: demoClass, name: 'Demo Algebra II, renamed' }],
    ['createStudentAccount', { studentId: '900000555', firstName: 'Nova', lastName: 'Newcomb', classId: demoClass }],
    ['setStudentClass', { studentId: demoKid, classId: S.classes[0].id }],
    ['resetStudentPasscode', { studentId: demoKid }],
    ['setTeacherAccess', { email, active: true }],
  ];
  // (a) The first administrator written by hand on a staff record, as the roles design has it, with main as it is.
  const boss = `principal@${DOMAIN}`;
  await db.doc(`teacherDirectory/${boss}`).set({ email: boss, active: true, accessLevel: 'teacher', roles: ['districtAdmin'], district: DEMO });
  S.boss = await signedIn({ label: 'demo-boss', email: boss });
  const plain = { claims: S.boss.claims };
  for (const [name, data] of adminActs(`later@${DOMAIN}`)) plain[name] = await callOutcome(S.boss, name, data);
  saw('5a a staff record that says districtAdmin, main as it is', plain);
  // (b) The same with the role switch stood in as on.
  const restore = standInRoleSwitchesForTest({ issueRoleClaims: true });
  try {
    S.boss = await signInAgain('demo-boss-label', boss);
    const labelled = { claims: S.boss.claims };
    for (const [name, data] of adminActs(`later@${DOMAIN}`)) labelled[name] = await callOutcome(S.boss, name, data);
    saw('5b the same with ROLE_SWITCHES.issueRoleClaims on', labelled);
  } finally { restore(); }
  // (c) District one's root administrator, the only administrator the program knows, on the demo district's people.
  const before = await everything();
  const accountsBefore = await accounts();
  const root = {};
  for (const [name, data] of [...adminActs(`later@${DOMAIN}`), ['setTeacherAccess', { email: `two@${DOMAIN}`, active: false }], ['setTeacherAccess', { email: `two@${DOMAIN}`, active: true }]]) {
    root[`${name}${data.email ? ` ${data.email} ${data.active}` : ''}`] = await callOutcome(S.root, name, data);
    if (data.active === false) {
      const two = await adminAuth.getUser(S.demo2.uid);
      root.teacherTwoAfterTheRefusal = { disabled: two.disabled, claims: two.customClaims, hisNextCall: await callOutcome(S.demo2, 'listClasses', {}) };
    }
  }
  const now = await everything();
  root.changed = [...new Set([...Object.keys(before), ...Object.keys(now)])].filter((docPath) => before[docPath]?.text !== now[docPath]?.text)
    .map((docPath) => `${docPath} (district ${now[docPath]?.data.district ?? 'none'})`);
  root.accountsChanged = changed(accountsBefore, await accounts()).map((uid) => (uid === S.demo2.uid ? 'the demo teacher two' : uid));
  const { events } = await S.root.call('listAdminAuditLog', { limit: 100 });
  root.demoLinesInHisAuditList = events.filter((event) => canonical(event).includes(DOMAIN) || /90000\d{4}/.test(canonical(event))).length;
  root.auditLines = events.length;
  saw('5c the first district\'s root administrator on the demo district', root);
  // Put back what the root administrator's attempts left, so the rest is measured on a clean demo district.
  for (const docPath of Object.keys(now).filter((name) => !before[name])) await db.doc(docPath).delete();
  await adminAuth.updateUser(S.demo2.uid, { disabled: false });
  await adminAuth.setCustomUserClaims(S.demo2.uid, { role: 'teacher', district: DEMO });
  S.demo2 = { ...(await signInAgain('demo-2-again', `two@${DOMAIN}`)), uid: S.demo2.uid };
  assert.equal(S.demo2.refusal, null);
  // Pinned: what is so today. No administrator of the demo: every administrator's act is refused, the label or not.
  const adminOnly = ['listAdminAuditLog', 'saveClass', 'createStudentAccount', 'setStudentClass', 'setTeacherAccess'];
  for (const name of adminOnly) assert.match(plain[name], /restricted to the MathMaster root administrator/, name);
  // District one's administrator is held to district one (functions/lib/administratorDistrict.js): refused before anything is written.
  for (const name of ['saveClass', 'createStudentAccount', 'setStudentClass', 'resetStudentPasscode', `setTeacherAccess two@${DOMAIN} false`]) {
    assert.match(root[name], /That record belongs to another district/, name);
  }
  assert.deepEqual([root.accountsChanged, root.demoLinesInHisAuditList], [[], 1], 'the one line is his own act below');
  // The administrator-only callables the sweep has no control for: refused for whose record it is, and nothing written.
  const texts = (all) => Object.fromEntries(Object.entries(all).map(([docPath, entry]) => [docPath, entry.text]));
  const kept = texts(await everything());
  for (const [name, data] of [
    ['assignStudentToTeacher', { studentId: demoKid, teacherEmail: D1.teacher }], ['combineStudentAccounts', { keepStudentId: D1.students[0], retireStudentId: demoKid }],
    ['permanentlyDeleteStudent', { studentId: demoKid }], ['setAssignmentRepairerAccess', { email: `two@${DOMAIN}`, enabled: true }],
    ['setClassStatus', { classId: demoClass, status: 'archived' }], ['setStudentAccountStatus', { studentId: demoKid, status: 'disabled' }],
  ]) assert.match(await callOutcome(S.root, name, data), /That record belongs to another district/, name);
  assert.deepEqual(changed(kept, texts(await everything())), []);
  // What is left (the page's table): an address nobody has yet says no district, so his new staff record is district one's.
  assert.deepEqual(root.changed.filter((line) => !line.startsWith('adminAuditLog/')), [`teacherDirectory/later@${DOMAIN} (district ${ONE})`]);
});

/* ---- DO 4. an assignment, a game, a report --------------------------------- */

test('6. an assignment made in the browser, answered by its students, graded, and changed by the teacher', async () => {
  const [teacher] = [S.demo1];
  const files = firestoreOf(teacher);
  S.files1 = files;
  const body = assignmentBody({ title: 'Demo lesson', teacher: teacher.email, classId: S.classes[0].id });
  const rows = {
    withoutADistrict: await outcomeOf(setDoc(doc(files, 'assignments/demo-lesson-x'), body)),
    withDistrictOne: await outcomeOf(setDoc(doc(files, 'assignments/demo-lesson-y'), { ...body, district: ONE })),
    withItsOwn: await outcomeOf(setDoc(doc(files, 'assignments/demo-lesson-1'), { ...body, district: DEMO })),
  };
  assert.equal(rows.withItsOwn, 'done');
  const [first, second, third] = S.kids;
  const answered = await first.call('ingestStudentSubmissions', { submissions: [envelope(first.studentId, 'demo-lesson-1', 0, '2x+1'), envelope(first.studentId, 'demo-lesson-1', 1, 'x+5')] });
  await second.call('ingestStudentSubmissions', { submissions: [envelope(second.studentId, 'demo-lesson-1', 0, '2x+1'), envelope(second.studentId, 'demo-lesson-1', 1, '7')] });
  // Each question's credit, as the server graded it.
  const gradeOf = async (id) => Object.values((await db.doc(`grades/${id}`).get()).data().gradesByAssignment?.['demo-lesson-1'] ?? {}).map((question) => question.bestPartialCredit);
  rows.receipts = answered.receipts.map((receipt) => receipt.disposition);
  rows.grades = { first: await gradeOf(first.studentId), second: await gradeOf(second.studentId) };
  rows.teacherOverride = await callOutcome(teacher, 'overrideStudentAssignmentGrade', {
    studentId: third.studentId, assignmentId: 'demo-lesson-1', action: 'issueZero', reasonCode: 'cellPhoneUse', note: 'Rehearsal.',
    academicIntegrityConsequence: { scope: 'assignment', teacherConfirmed: true, incidentReason: 'cellPhoneUse', participantRole: 'individual' },
  });
  rows.responseGrade = await callOutcome(teacher, 'overrideStudentResponseGrade', { studentId: second.studentId, assignmentId: 'demo-lesson-1', questionIndex: 1, action: 'grantFullCredit', reason: 'Equivalent answer accepted by teacher' });
  saw('6 assignment', rows);
  assert.deepEqual([rows.withoutADistrict, rows.withDistrictOne], ['refused (permission-denied)', 'refused (permission-denied)']);
  assert.deepEqual(rows.grades, { first: [100, 100], second: [100, 0] });
  assert.deepEqual([rows.receipts, rows.teacherOverride, rows.responseGrade], [['accepted', 'accepted'], 'accepted', 'accepted']);
  assert.deepEqual(changed(S.oneBefore, notDemo(await everything())), []);
});

test('7. a whole Live Challenge of the demo class', async () => {
  const started = Date.now();
  S.room = await playGame(S.demo1, S.classes[0].id, S.kids);
  const recap = await S.kids[0].call('getLiveChallengeMatchRecap', { roomId: S.room });
  const all = await everything();
  const left = Object.keys(all).filter((docPath) => docPath.startsWith('liveChallenge') && docPath.split('/').length === 2);
  assert.deepEqual(left.filter((docPath) => all[docPath].data.district !== DEMO), [], 'every record of the game says the demo district');
  saw('7 live challenge', { seconds: (Date.now() - started) / 1000, right: recap.self.correctCount, records: countsOf(left) });
  assert.deepEqual(changed(S.oneBefore, notDemo(all)), []);
});

test('8. the teacher\'s lists and reports', async () => {
  const [classId, files] = [S.classes[0].id, S.files1];
  const mine = (name, field, value) => query(collection(files, name), where(field, '==', value), where('district', '==', DEMO));
  const rows = {
    gradebookList: await outcomeOf(getDocs(mine('grades', 'assignedTeacherEmail', S.demo1.email))),
    assignmentsList: await outcomeOf(getDocs(query(collection(files, 'assignments'), where('district', '==', DEMO)))),
    matchReport: await outcomeOf(getDoc(doc(files, `liveChallengeReports/${S.room}`))),
  };
  const day = new Date();
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  const monday = day.toISOString().slice(0, 10);
  for (const [name, data] of [
    ['getAssignmentEvidenceSummary', { assignmentId: 'demo-lesson-1' }], ['listClassTechniqueStages', { classId, assignmentId: 'demo-lesson-1' }],
    ['getTeacherWeeklyPathCompletions', { classId, weekKey: monday }], ['getLatePassClassSummary', { classId }], ['getTestItemAnalysis', { assignmentId: 'demo-lesson-1' }],
    ['loadStudentCaseEvidence', { studentId: S.kids[0].studentId, assignmentIds: ['demo-lesson-1'], fromMs: Date.now() - 86_400_000, toMs: Date.now() }], ['getClassTeamsOutlook', { classId }], ['getStudentTeamsGrades', { classId, studentId: S.kids[0].studentId }],
    ['listDisciplineIncidents', { classId }], ['listGoogleCourses', {}], ['authorAssignmentWithAI', { prompt: 'Slope' }],
  ]) rows[name] = await callOutcome(S.demo1, name, data);
  saw('8 reports', rows);
  const off = ['getTestItemAnalysis', 'getClassTeamsOutlook', 'getStudentTeamsGrades', 'listDisciplineIncidents', 'listGoogleCourses', 'authorAssignmentWithAI'];
  for (const name of off) assert.match(rows[name], /This is not turned on for your district/, name);
  for (const name of ['getAssignmentEvidenceSummary', 'getTeacherWeeklyPathCompletions', 'getLatePassClassSummary', 'loadStudentCaseEvidence']) assert.equal(rows[name], 'accepted', name);
});

/* ---- DO 5. neither district sees the other --------------------------------- */

test('9. nothing of district one in the demo, or the reverse: the callables, the lists, the reads and the writes', async () => {
  const people = {
    'demo teacher': [S.demo1, ONE], 'demo student': [S.kids[0], ONE], 'district one teacher': [S.teacher1, DEMO], 'district one student': [S.student1, DEMO], 'district one root administrator': [S.root, DEMO],
  };
  const target = {
    [ONE]: { student: D1.students[0], classId: D1.classId, assignment: D1.assignment, teacher: D1.teacher, words: ['Oneson', D1.teacher, 'District one'] },
    [DEMO]: { student: S.kids[1].studentId, classId: S.classes[0].id, assignment: 'demo-lesson-1', teacher: S.demo1.email, words: [DOMAIN, 'Demo Algebra', 'Demo lesson', ...S.students.map((entry) => entry.id)] },
  };
  const before = await everything();
  const rows = {};
  for (const [who, [person, other]] of Object.entries(people)) {
    const t = target[other];
    const files = person === S.demo1 ? S.files1 : firestoreOf(person);
    const row = { rules: {}, callables: {} };
    for (const docPath of [`grades/${t.student}`, `classes/${t.classId}`, `assignments/${t.assignment}`, `teacherDirectory/${t.teacher}`, `districts/${other}`, `studentAliases/${t.student}`]) row.rules[`read ${docPath.split('/')[0]}`] = await outcomeOf(getDoc(doc(files, docPath)));
    for (const name of ['grades', 'classes', 'assignments', 'teacherDirectory', 'adminAuditLog', 'liveChallengeRooms']) {
      row.rules[`list all ${name}`] = await outcomeOf(getDocs(collection(files, name)));
      row.rules[`list ${name} of the other`] = await outcomeOf(getDocs(query(collection(files, name), where('district', '==', other))));
    }
    row.rules['change the other\'s assignment'] = await outcomeOf(updateDoc(doc(files, `assignments/${t.assignment}`), { title: 'Changed' }));
    row.rules['write into the other district'] = await outcomeOf(setDoc(doc(files, `assignments/crossed-${Object.keys(rows).length}`), { ...assignmentBody({ title: 'Crossed', teacher: person.email ?? t.teacher, classId: t.classId }), district: other }));
    for (const [name, data] of [
      ['listClasses', {}], ['listSignInAccess', {}], ['listAdminAuditLog', { limit: 100 }], ['listClassJoinCodes', {}], ['issueClassJoinCode', { classId: t.classId }],
      ['resetStudentPasscode', { studentId: t.student }], ['getAssignmentEvidenceSummary', { assignmentId: t.assignment }], ['loadStudentCaseEvidence', { studentId: t.student, assignmentIds: [t.assignment], fromMs: Date.now() - 86_400_000, toMs: Date.now() }],
      ['overrideStudentResponseGrade', { studentId: t.student, assignmentId: t.assignment, questionIndex: 0, action: 'grantFullCredit', reason: 'Equivalent answer accepted by teacher' }],
      ['createLiveChallenge', { classId: t.classId, courseId: 'algebra1', standardCode: STANDARD, questionStyle: 'noTools', roundCount: 2, roundSeconds: 60, secondChanceMode: 'off' }],
      ['getLatePassClassSummary', { classId: t.classId }],
      ...(other === DEMO ? [['getLiveChallengeMatchRecap', { roomId: S.room }], ['getLiveChallengeHostRoster', { roomId: S.room }]] : []),
      ...(person.studentId ? [['ingestStudentSubmissions', { submissions: [envelope(person.studentId, t.assignment, 0, '2x+1')] }]] : []),
    ]) {
      let answer = null;
      try { answer = await person.call(name, data); } catch (error) { row.callables[name] = `refused (${String(error.code).replace('functions/', '')})`; }
      if (answer) row.callables[name] = t.words.some((word) => JSON.stringify(answer).includes(word)) ? 'ANSWERED WITH THE OTHER DISTRICT\'S RECORDS' : `answered, nothing of the other's${answer.receipts ? ` (${answer.receipts.map((receipt) => `${receipt.disposition} ${receipt.reason ?? ''}`)})` : ''}`;
    }
    rows[who] = row;
  }
  rows['demo teacher'].sharedSettings = {};
  // Its own copies: read by its teachers and students, saved by its teachers, refused to everybody of district one.
  const own = `districts/${DEMO}/settings`;
  const [demoKid, teacherOfOne] = [firestoreOf(S.kids[0]), firestoreOf(S.teacher1)];
  rows['demo teacher'].ownSettings = {};
  for (const name of SHARED) {
    const kept = before[`${own}/${name}`].data;
    const answers = [];
    for (const files of [S.files1, demoKid, teacherOfOne]) answers.push(await outcomeOf(getDoc(doc(files, `${own}/${name}`))), await outcomeOf(setDoc(doc(files, `${own}/${name}`), kept)));
    rows['demo teacher'].ownSettings[name] = answers.join(', ');
  }
  for (const name of SHARED) rows['demo teacher'].sharedSettings[name] = `${await outcomeOf(getDoc(doc(S.files1, `settings/${name}`)))}, ${await outcomeOf(setDoc(doc(S.files1, `settings/${name}`), { keptBy: 'the demo' }))}`;
  const now = await everything();
  const moved = [...new Set([...Object.keys(before), ...Object.keys(now)])].filter((docPath) => before[docPath]?.text !== now[docPath]?.text);
  saw('9 isolation', { ...rows, recordsThatMoved: moved.map((docPath) => `${docPath}: district ${before[docPath]?.data.district ?? 'none'} to ${now[docPath]?.data.district ?? 'none'}`) });
  // Pinned: nobody of one district reaches a record of the other, the root administrator of district one included.
  for (const [who, row] of Object.entries(rows)) {
    for (const [asked, answer] of Object.entries(row.rules)) assert.match(answer, /^refused/, `${who}: ${asked}`);
    for (const [name, answer] of Object.entries(row.callables)) assert.doesNotMatch(answer, /OTHER DISTRICT'S/, `${who}: ${name}`);
  }
  // A demo teacher neither reads nor changes district one's settings (the two-district rules).
  for (const [name, answer] of Object.entries(rows['demo teacher'].sharedSettings)) assert.equal(answer, 'refused (permission-denied), refused (permission-denied)', name);
  for (const [name, answer] of Object.entries(rows['demo teacher'].ownSettings)) assert.equal(answer, ['read', 'done', 'read', ...Array(3).fill('refused (permission-denied)')].join(', '), name);
  assert.deepEqual(moved, []);
  // Put back what the root administrator changed, so the way back is measured on a sound demo district.
  for (const docPath of moved) await (before[docPath] ? db.doc(docPath).set(before[docPath].data) : db.doc(docPath).delete());
});

/* ---- DO 6. the way back ---------------------------------------------------- */

const leftovers = async (label) => {
  // What people still signed in can do, with refuseInactiveDistrict off, as the owner's Q88 leaves it.
  clearDistrictRecordCache();
  const [teacher, kid] = [S.demo1, S.kids[0]];
  const body = { ...assignmentBody({ title: 'After the end', teacher: teacher.email, classId: S.classes[0].id }), district: DEMO };
  const rows = {
    teacherCallable: await callOutcome(teacher, 'listClasses', {}), teacherAsksItsRole: await callOutcome(teacher, 'resolveSignedInRole', {}),
    studentCallable: await callOutcome(kid, 'getStudentRewards', { studentId: kid.studentId, classId: S.classes[0].id }),
    browserReadsClass: await outcomeOf(getDoc(doc(S.files1, `classes/${S.classes[0].id}`))),
    browserWritesAssignment: await outcomeOf(setDoc(doc(S.files1, `assignments/after-${label}`), body)),
    newPinSignIn: await outcomeOf(pinSignIn(`late-${label}`, kid.studentId, '4826')),
    newTeacherSignIn: await outcomeOf(signInAgain(`late-t-${label}`, teacher.email).then((again) => { if (again.refusal) throw again.refusal; return again; })),
    districtOneTeacher: await callOutcome(S.teacher1, 'listClasses', {}),
  };
  return rows;
};
const mark = (extra, name) => {
  const base = ['--project', PROJECT, '--district', DEMO, ...extra];
  const dry = ok(tool('mark-district-ended', base));
  const out = newOut(name);
  ok(tool('mark-district-ended', [...base, '--execute', '--confirm-project', PROJECT, '--plan', fingerprint(dry), ...OPERATOR, '--out', out, '--i-understand-this-writes']));
  return out;
};
const wayBack = async (today) => {
  const markOut = mark(['--ended-at', today], 'ended');
  const exportDir = newOut('export');
  const steps = {};
  if (!S.measuredEnd) {
    S.measuredEnd = true;
    steps.afterTheEndMark = await leftovers('end');
  }
  // Beside the mistyped IDs the export is complete, says what it left, and has none of them in it.
  const exported = ok(tool('export-district-data', ['--district', DEMO, '--execute', '--project', PROJECT, '--out', exportDir, ...OPERATOR]));
  const manifest = JSON.parse(fs.readFileSync(path.join(exportDir, 'manifest.json'), 'utf8'));
  assert.equal(manifest.complete, true, printed(exported));
  const left = manifest.skipped.filter((entry) => entry.reason === 'no-district-on-record-by-design').map((entry) => [entry.collection, entry.documents]);
  assert.deepEqual(left, [['authThrottle', S.guesses.length]]);
  assert.match(exported.stdout, new RegExp(`authThrottle: ${S.guesses.length} record\\(s\\) with no district, left where they are`));
  ok(tool('verify-district-export', [exportDir]));
  ok(tool('purge-district-data', ['--district', DEMO, '--export', exportDir, '--project', PROJECT]));
  const certificateDir = newOut('purged');
  const purged = ok(tool('purge-district-data', ['--district', DEMO, '--export', exportDir, '--execute', '--project', PROJECT, '--i-understand-this-deletes', ...OPERATOR, '--out', certificateDir]));
  const certificate = JSON.parse(fs.readFileSync(path.join(certificateDir, 'deletion-certificate.json'), 'utf8'));
  assert.deepEqual(certificate.leftAsNobodys.map((entry) => [entry.collection, entry.documents]), left, 'the certificate names what was left');
  ok(tool('purge-district-accounts', ['--district', DEMO, '--export', exportDir, '--project', PROJECT]));
  const args = ['--district', DEMO, '--export', exportDir, '--execute', '--project', PROJECT, '--bucket', `${PROJECT}.appspot.com`, '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', ...OPERATOR, '--out', newOut('accounts')];
  const planning = ok(tool('purge-district-accounts', args));
  const gone = ok(tool('purge-district-accounts', [...args, '--plan', /--plan ([0-9a-f]{64})/.exec(planning.stdout)[1]]));
  const kept = await everything();
  for (const place of S.guesses) assert.equal(kept[place]?.text, S.oneBefore[place], `${place} is as it was after both deletions`);
  return { ...steps, markOut, besideTheGuesses: { complete: manifest.complete, left }, purged: purged.stdout.trim().split('\n')[0], accounts: gone.stdout.trim().split('\n')[0] };
};

test('10. the way back, the same day: nothing of the demo is left and district one is byte for byte as it was', async () => {
  const today = new Date().toISOString().slice(0, 10);
  const started = Date.now();
  const { markOut, ...result } = await wayBack(today);
  S.markOut = markOut;
  const all = await everything();
  const accountsNow = await accounts();
  const strangers = Object.keys(accountsNow).filter((uid) => !Object.hasOwn(S.accountsBefore, uid));
  saw('10 way back', {
    ...result, seconds: (Date.now() - started) / 1000, left: demoPaths(all), districtOneChanged: changed(S.oneBefore, notDemo(all)),
    accountsOfOneChanged: Object.keys(S.accountsBefore).filter((uid) => S.accountsBefore[uid] !== accountsNow[uid]),
    accountsLeft: await Promise.all(strangers.map(async (uid) => (await adminAuth.getUser(uid)).email ?? uid)),
  });
  assert.deepEqual(changed(S.oneBefore, notDemo(all)), []);
  assert.deepEqual(demoPaths(all).sort(), [`districts/${DEMO}`, `districts/${DEMO}/settings/policy`]);
  // Pinned: between the end mark and the token's end an open browser still reads and writes (refuseInactiveDistrict is off, Q88).
  assert.deepEqual([result.afterTheEndMark.browserWritesAssignment, result.afterTheEndMark.newTeacherSignIn, result.afterTheEndMark.districtOneTeacher], ['done', 'refused (permission-denied)', 'accepted']);
  // Tokens are good for up to an hour after the accounts are gone.
  const after = await leftovers('purge');
  const later = await everything();
  saw('10 people still signed in after both purges', { ...after, recordsTheyLeft: demoPaths(later).filter((docPath) => !docPath.startsWith('districts/')), others: changed(S.oneBefore, notDemo(later)) });
});

test('11. what was written after the purge is cleared by the same steps again, and the emptied district is opened and filled again', async () => {
  const today = new Date().toISOString().slice(0, 10);
  const exportDir = newOut('export');
  ok(tool('export-district-data', ['--district', DEMO, '--execute', '--project', PROJECT, '--out', exportDir, ...OPERATOR]));
  const purged = ok(tool('purge-district-data', ['--district', DEMO, '--export', exportDir, '--execute', '--project', PROJECT, '--i-understand-this-deletes', ...OPERATOR, '--out', newOut('purged')]));
  assert.deepEqual(demoPaths(await everything()).filter((docPath) => !docPath.startsWith('districts/')), []);
  const receipt = fs.readdirSync(S.markOut).find((name) => name.endsWith('.json'));
  mark(['--undo', '--receipt', path.join(S.markOut, receipt)], 'unended');
  const input = privateFile('demo-people-again.json', JSON.stringify(inputOf()));
  const common = ['--input', input, '--project', PROJECT, '--confirm-project', PROJECT, '--operator-email', 'operator@example.org', '--readiness', readinessFile('readiness-again.json')];
  const dry = ok(tool('write-demo-people', [...common, '--out', newOut('people-plan')]));
  ok(tool('write-demo-people', [...common, '--out', newOut('people-run'), '--execute', '--plan', fingerprint(dry), ...OPERATOR, '--confirm', 'WRITE 7 DEMO PEOPLE TO mathmaster-demo']));
  clearDistrictRecordCache();
  const again = await signedIn({ label: 'demo-1-again', email: `one@${DOMAIN}` });
  assert.equal(again.claims.district, DEMO);
  S.markOut = (await wayBack(today)).markOut;
  const all = await everything();
  assert.deepEqual(changed(S.oneBefore, notDemo(all)), []);
  assert.deepEqual(demoPaths(all).sort(), [`districts/${DEMO}`, `districts/${DEMO}/settings/policy`]);
  saw('11 again', { secondPurge: purged.stdout.trim().split('\n')[0], refilledAndEmptied: true });
});

/* ---- between two visiting groups (the owner's Q595 and Q596) ----------------- */

test('12. two groups in one week, 6 teachers, 6 classes and 60 students: emptied between them, the second finds nothing of the first', async () => {
  const today = new Date().toISOString().slice(0, 10);
  const firstRun = fs.readFileSync(path.join(repo, HERE, 'demo-people.first-run.json'), 'utf8');
  const input = privateFile('first-run.json', firstRun);
  // A second set of teacher addresses (one.b@ and so on), everything else the same.
  const otherSet = privateFile('other-set.json', firstRun.replaceAll(`@${DOMAIN}`, `.b@${DOMAIN}`));
  /** Opens the ended, empty demo and writes its people, as the page's steps 4 and 5 between groups. */
  const open = async (label, file = input) => {
    mark(['--undo', '--receipt', path.join(S.markOut, fs.readdirSync(S.markOut).find((name) => name.endsWith('.json')))], 'unended');
    const common = ['--input', file, '--project', PROJECT, '--confirm-project', PROJECT, '--operator-email', 'operator@example.org', '--readiness', readinessFile(`readiness-${label}.json`)];
    const dry = ok(tool('write-demo-people', [...common, '--out', newOut('people-plan')]));
    ok(tool('write-demo-people', [...common, '--out', newOut('people-run'), '--execute', '--plan', fingerprint(dry), ...OPERATOR, '--confirm', /WRITE \d+ DEMO PEOPLE TO mathmaster-demo/.exec(dry.stdout)[0]]));
    clearDistrictRecordCache();
    const all = await everything();
    return Object.fromEntries(demoPaths(all).filter((docPath) => docPath !== `districts/${DEMO}`).map((docPath) => [docPath, all[docPath].text.replace(/"\d{4}-\d\d-\d\dT[\d:.]+Z"/g, '"a time"')]));
  };
  const started = Date.now();
  const first = await open('group-one');
  const counts = countsOf(Object.keys(first));
  assert.deepEqual([counts.teacherDirectory, counts.classes, counts.grades], [6, 6, 60]);
  const classId = `${DEMO}-class-1`;
  const kidId = Object.keys(first).find((docPath) => /^grades\/[^/]+$/.test(docPath) && first[docPath].includes(`"${classId}"`)).split('/')[1];

  // Group one uses it: a lesson, an answer, a PIN of a student's own, a changed bell schedule.
  const one = await signedIn({ label: 'group-one-teacher', email: `one@${DOMAIN}` });
  const { code } = await one.call('issueClassJoinCode', { classId });
  const kid = await pinSignIn('group-one-kid', kidId, '4826', code);
  const files = firestoreOf(one);
  const lesson = { ...assignmentBody({ title: 'Group one lesson', teacher: one.email, classId }), district: DEMO };
  assert.equal(await outcomeOf(setDoc(doc(files, 'assignments/group-one-lesson'), lesson)), 'done');
  await kid.call('ingestStudentSubmissions', { submissions: [envelope(kidId, 'group-one-lesson', 0, '2x+1')] });
  await db.doc(`districts/${DEMO}/settings/classSchedule`).set({ changedBy: 'group one' });
  await mistypedId('group-one-mistyped', '900088888');

  // Emptied. A browser still open saves one more lesson; the hour later run clears it.
  const { markOut } = await wayBack(today);
  S.markOut = markOut;
  assert.equal(await outcomeOf(setDoc(doc(files, 'assignments/group-one-late'), lesson)), 'done', 'for up to an hour an open browser still saves');
  const accountsGone = await outcomeOf(one.auth.currentUser.getIdToken(true));
  assert.match(accountsGone, /^refused/, 'and it is never given another hour');
  const exportDir = newOut('export');
  ok(tool('export-district-data', ['--district', DEMO, '--execute', '--project', PROJECT, '--out', exportDir, ...OPERATOR]));
  ok(tool('verify-district-export', [exportDir]));
  ok(tool('purge-district-data', ['--district', DEMO, '--export', exportDir, '--project', PROJECT]));
  ok(tool('purge-district-data', ['--district', DEMO, '--export', exportDir, '--execute', '--project', PROJECT, '--i-understand-this-deletes', ...OPERATOR, '--out', newOut('purged')]));
  const emptied = await everything();
  assert.deepEqual(demoPaths(emptied).sort(), [`districts/${DEMO}`, `districts/${DEMO}/settings/policy`]);
  assert.deepEqual(changed(S.oneBefore, notDemo(emptied)), []);

  // Filled again from the same file: the same records, whatever group one changed.
  const second = await open('group-two');
  assert.deepEqual(changed(first, second), []);
  const two = await signedIn({ label: 'group-two-teacher', email: `one@${DOMAIN}` });
  const lessons = await getDocs(query(collection(firestoreOf(two), 'assignments'), where('district', '==', DEMO)));
  assert.equal(lessons.size, 0, 'no lesson of group one');
  const oldPin = await outcomeOf(pinSignIn('group-one-kid-again', kidId, '4826'));
  assert.match(oldPin, /^refused/, 'group one\'s PIN opens nothing');
  const oldCode = await outcomeOf(pinSignIn('group-one-code-again', kidId, '4826', code));
  assert.match(oldCode, /^refused/, 'nor does its class code');
  const { code: newCode } = await two.call('issueClassJoinCode', { classId });
  const newKid = await pinSignIn('group-two-kid', kidId, '7391', newCode);
  assert.equal(newKid.claims.district, DEMO);
  // The sample lessons are loaded again by a teacher's own save, and a student of the new group answers one.
  const again = { ...assignmentBody({ title: 'A sample lesson, loaded again', teacher: two.email, classId }), district: DEMO };
  assert.equal(await outcomeOf(setDoc(doc(firestoreOf(two), 'assignments/group-two-lesson'), again)), 'done');
  await newKid.call('ingestStudentSubmissions', { submissions: [envelope(kidId, 'group-two-lesson', 0, '2x+1')] });
  // Whoever still knows a teacher's password is let in again at the same address: ending the sessions does not stop that.
  const samePassword = await signInAgain('group-one-teacher-again', `one@${DOMAIN}`);
  assert.equal(samePassword.refusal, null);
  assert.equal(samePassword.claims.district, DEMO);
  // Why the hour comes before filling again, not after: group one's open browser would read group two's people.
  const openBrowser = await outcomeOf(getDoc(doc(files, `grades/${kidId}`)));

  S.markOut = (await wayBack(today)).markOut;

  // Filled with the other set: a visitor of group two still has the old password, and it opens nothing.
  await open('group-three', otherSet);
  const three = await signedIn({ label: 'group-three-teacher', email: `one.b@${DOMAIN}` });
  assert.equal(three.claims.district, DEMO);
  await adminAuth.createUser({ email: `one@${DOMAIN}`, emailVerified: true, password: PASSWORD });
  const stranger = await signInAgain('group-two-teacher-again', `one@${DOMAIN}`);
  assert.equal(stranger.claims.role, undefined, 'no role');
  const strangerReads = await outcomeOf(getDoc(doc(firestoreOf(stranger), `grades/${kidId}`)));
  assert.match(strangerReads, /^refused/);

  S.markOut = (await wayBack(today)).markOut;
  await adminAuth.deleteUser(stranger.user.uid);
  const all = await everything();
  assert.deepEqual(changed(S.oneBefore, notDemo(all)), []);
  assert.deepEqual(demoPaths(all).sort(), [`districts/${DEMO}`, `districts/${DEMO}/settings/policy`]);
  const accountsNow = await accounts();
  assert.deepEqual(Object.keys(S.accountsBefore).filter((uid) => S.accountsBefore[uid] !== accountsNow[uid]), []);
  saw('12 two groups', { seconds: (Date.now() - started) / 1000, counts, oldPin, oldCode, accountsGone, groupOneBrowserWithinTheHourReadsGroupTwo: openBrowser, oldAddressAfterTheOtherSet: strangerReads });
});
