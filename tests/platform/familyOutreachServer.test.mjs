// "Message a family": what the server reads and writes
// (functions/lib/familyOutreach.js), the SchoolStatus queue's second kind of
// message (functions/lib/familyMessageOutbox.js), and who may ask
// (exports.familyOutreach in functions/gradingFunctions.js).
//
// A Firestore stand-in holds one synthetic class. The extension's side of
// the protocol (claim, start, report) is played the way the real one runs it.
// Nothing here reaches SchoolStatus or a mailbox.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

import { at, contactsIn, messagesIn, outbox, queue, serverTimestamp, TEACHER, world } from './helpers/familyMessageWorld.mjs';
import { buildStudentTeamsGradesFixture } from './fixtures/classTeamsOutlook.mjs';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const require = createRequire(import.meta.url);
const lib = require('../../functions/lib/familyOutreach.js');

const CLASS = 'alg1-p1';
const CLASS_DATA = { name: 'Algebra I', period: 'Period 1', teacherOfRecord: TEACHER };
// The answer each student's own card gets (the fixture's Ada and Ben carry the
// same ids as this world's).
const loadPlan = async (studentId) => buildStudentTeamsGradesFixture({ studentId }) || { notInClass: true };
const school = (options) => {
  const db = world(options);
  db.store.set(`familyOutreachSettings/${TEACHER}`, { signName: 'Ms. Lane', tutoring: 'Tuesday, 4:15' });
  return db;
};
const drafted = (db, overrides = {}) => lib.draftOutreach({
  db, teacherEmail: TEACHER, classId: CLASS, classData: CLASS_DATA, studentIds: ['u-ada', 'u-ben'], purpose: 'plan', loadPlan, now: at('09:00', '2026-12-02'), ...overrides,
});
const textOf = (draft, draftId = 'draft-0001') => ({
  studentId: draft.studentId, draftId, purpose: 'plan', contactCategory: draft.contactCategory, subject: draft.drafts.text.subject, body: draft.drafts.text.body,
});
const send = (db, messages, nowMs = at('09:00')) => lib.sendOutreachTexts({ db, teacherEmail: TEACHER, classId: CLASS, classData: CLASS_DATA, messages, nowMs });
const extension = (db, runnerId = 'ext-runner-a') => ({
  claim: (nowMs) => outbox.claimNextFamilyMessage({ db, teacherEmail: TEACHER, runnerId, nowMs }),
  start: (message, nowMs) => outbox.startFamilyMessage({ db, teacherEmail: TEACHER, messageId: message.messageId, attemptId: message.attemptId, nowMs }),
  report: (message, outcome, nowMs, extra = {}) => outbox.reportFamilyMessage({ db, teacherEmail: TEACHER, messageId: message.messageId, attemptId: message.attemptId, outcome, nowMs, serverTimestamp, ...extra }),
});

/* ───────────────────────── drafting ───────────────────────── */

test('draft: one message per student for both ways of sending, with that student\'s own plan, and nothing is written', async () => {
  const db = school();
  const before = JSON.stringify([...db.store]);
  const answer = await drafted(db);
  assert.equal(JSON.stringify([...db.store]), before, 'a draft writes nothing');
  assert.deepEqual(answer.drafts.map((draft) => [draft.studentId, draft.status, draft.contactCategory]), [['u-ada', 'drafted', 'failingGrade'], ['u-ben', 'drafted', 'academics']]);
  const [ada, ben] = answer.drafts;
  const card = buildStudentTeamsGradesFixture({ studentId: 'u-ada' }).classes[0];
  // The steps beside the draft are the card's own, in its order.
  assert.deepEqual(ada.plan.steps.map((step) => step.closes), card.paths.impact.map((key) => card.moves.find((move) => move.key === key).closes));
  assert.equal(ada.plan.average, card.average);
  assert.deepEqual(Object.keys(ada.drafts), ['text', 'email']);
  assert.match(ada.drafts.text.body, /^Hello from Ms\. Lane \(Algebra I\)\. Ada's grade is 60 as of Tue, Dec 1\./);
  // A text is one line; the steps beside it carry the card's due dates.
  assert.doesNotMatch(ada.drafts.text.body, /[\n\r]/);
  assert.deepEqual(ada.plan.steps.map((step) => step.due), card.paths.impact.map((key) => card.moves.find((move) => move.key === key).due));
  assert.ok(ada.plan.steps.some((step) => /^due \w{3}, Dec \d+$/.test(step.when)));
  assert.match(ada.drafts.text.body, /Tutoring: Tuesday, 4:15\./);
  assert.ok(ada.drafts.text.body.length <= 480);
  assert.match(ada.drafts.email.body, /Thank you,\nMs\. Lane$/);
  assert.doesNotMatch(`${ada.drafts.text.body}${ada.drafts.email.body}`, /Ben|Ortiz|Lovelace|1500101/);
  assert.doesNotMatch(ben.drafts.text.body, /Ada/);
});

test('draft: a student who is not in the class gets the same answer whether or not they exist, and no plan is loaded for them', async () => {
  const db = school();
  db.store.set('grades/u-zed', { classId: 'other-class', firstName: 'Zed', lastName: 'Quill', sisStudentId: '1500999' });
  const asked = [];
  const answer = await drafted(db, { studentIds: ['u-zed', 'u-nobody', 'u-ada'], loadPlan: async (id) => { asked.push(id); return loadPlan(id); } });
  assert.deepEqual(answer.drafts.map((draft) => [draft.studentId, draft.status]), [['u-zed', 'notInClass'], ['u-nobody', 'notInClass'], ['u-ada', 'drafted']]);
  assert.deepEqual(Object.keys(answer.drafts[0]), ['studentId', 'status']);
  assert.deepEqual(asked, ['u-ada']);
});

test('draft: with no plan to show, or one that fails to load, the message is still drafted and the screen is told why', async () => {
  const db = school();
  const reason = 'Your class is not connected to TEAMS yet.';
  const none = (await drafted(db, { studentIds: ['u-ada'], loadPlan: async () => ({ classes: [], reason }) })).drafts[0];
  // F4: the student's card says it in the student's voice; the teacher is told in theirs.
  assert.deepEqual([none.plan.available, none.plan.reason], [false, 'This class is not linked to the gradebook yet, so there is no plan to add.']);
  assert.doesNotMatch(JSON.stringify(none), /Your class|\byour\b/i, 'the student\'s sentence is nowhere in the answer');
  assert.ok(!none.drafts.text.body.includes(none.plan.reason) && !none.drafts.email.body.includes('TEAMS'));
  // A reason this code has never seen may be in the student's voice: it is not passed on.
  const unknown = (await drafted(db, { studentIds: ['u-ada'], loadPlan: async () => ({ classes: [], reason: 'Your teacher is still deciding.' }) })).drafts[0];
  assert.equal(unknown.plan.reason, 'There is no gradebook plan for this student right now.');
  const failed = (await drafted(db, { studentIds: ['u-ada'], loadPlan: async () => { throw new Error('boom'); } })).drafts[0];
  assert.equal(failed.status, 'drafted');
  assert.match(failed.plan.reason, /could not be loaded/);
  assert.doesNotMatch(failed.drafts.text.body, /boom|could not/);
});

test('F7: one student\'s card that cannot be worded costs that student the plan, never the batch', async () => {
  const db = school({ testDistrictIds: ['1500101', '1500102'] });
  const card = (studentId) => buildStudentTeamsGradesFixture({ studentId });
  // Ada's card says when it was read with something that is not a time.
  const badTime = async (studentId) => (studentId === 'u-ada' ? { classes: [{ ...card(studentId).classes[0], asOf: 'soon' }] } : card(studentId));
  const answer = await drafted(db, { loadPlan: badTime });
  assert.deepEqual(answer.drafts.map((draft) => [draft.studentId, draft.status]), [['u-ada', 'drafted'], ['u-ben', 'drafted']]);
  assert.match(answer.drafts[0].drafts.text.body, /Ada's grade is 60\. Ada can still raise it\. Next steps: /, 'the plan is still there, said without a day');
  assert.match(answer.drafts[1].drafts.text.body, /Ben's grade is 90 as of Tue, Dec 1\./);
  // Ada's card cannot be read at all: Ada is drafted without the plan, and Ben as ever.
  const broken = async (studentId) => (studentId === 'u-ada' ? { classes: [{ get moves() { throw new RangeError('Invalid time value'); } }] } : card(studentId));
  const second = await drafted(db, { loadPlan: broken });
  assert.deepEqual(second.drafts.map((draft) => [draft.studentId, draft.status, draft.plan.available]), [['u-ada', 'drafted', false], ['u-ben', 'drafted', true]]);
  assert.match(second.drafts[0].plan.reason, /could not be read just now/);
  assert.match(second.drafts[0].drafts.text.body, /^Hello from Ms\. Lane \(Algebra I\)\. Please have Ada see me/);
});

test('draft: a purpose, a student and a batch size are required', async () => {
  const db = school();
  await assert.rejects(drafted(db, { purpose: 'gossip' }), /Choose what the message is for/);
  await assert.rejects(drafted(db, { studentIds: [] }), /at least one student/);
  await assert.rejects(drafted(db, { studentIds: Array.from({ length: 41 }, (_, index) => `u-${index}`) }), /at most 40 students/);
});

/* ───────────────────────── a text: the SchoolStatus queue ───────────────────────── */

test('off: nothing is queued. Test mode: only the test student is, with the teacher\'s own words', async () => {
  const { drafts } = await drafted(school());
  await assert.rejects(send(school({ mode: null }), drafts.map((draft) => textOf(draft))), /not turned on yet/);
  const db = school();
  const edited = { ...textOf(drafts[0]), body: `${drafts[0].drafts.text.body} Thank you!` };
  const { mode, results } = await send(db, [edited, textOf(drafts[1])]);
  assert.equal(mode, 'test');
  assert.deepEqual(results.map((entry) => [entry.studentId, entry.status]), [['u-ada', 'queued'], ['u-ben', 'testModeSkipped']]);
  const [message] = messagesIn(db);
  assert.equal(message.kind, 'outreach');
  assert.equal(message.body, edited.body, 'exactly what the teacher approved');
  assert.deepEqual([message.state, message.mode, message.sisStudentId, message.studentName, message.contactCategory, message.purpose], ['queued', 'test', '1500101', 'Ada Lovelace', 'failingGrade', 'plan']);
  assert.match(message.id, /^[0-9a-f]{32}_1$/);
  assert.equal(contactsIn(db).length, 0, 'nothing is logged until SchoolStatus confirms it');
});

test('pressing Send twice is one message, and a family with a message on its way is not queued a second', async () => {
  const db = school();
  const { drafts } = await drafted(db);
  await send(db, [textOf(drafts[0])]);
  assert.equal((await send(db, [textOf(drafts[0])])).results[0].status, 'alreadyQueued');
  const second = (await send(db, [textOf(drafts[0], 'draft-0002')])).results[0];
  assert.equal(second.status, 'inFlight');
  assert.match(second.reason, /still on its way/);
  assert.equal(second.blockedBy, messagesIn(db)[0].id, 'which message is in the way');
  assert.equal(messagesIn(db).length, 1);
});

/*
 * F6 (review of #759). The stand-in's transactions run at the same moment and
 * conflict as Firestore's do (helpers/familyMessageWorld.mjs): a document one
 * read and another wrote aborts the later commit and runs it again; a new
 * document that merely matches a query one ran does not. So this fails for a
 * queue that only looks for a message on its way (checked: with
 * `await transaction.get(guard)` taken out of queueOutreachFamilyMessages,
 * both Sends are queued and this test fails).
 */
test('two Sends at the same moment, from two composes, queue one text for the family, not two', async () => {
  const { drafts } = await drafted(school());
  let db;
  // Whichever of the two commits first.
  for (const commitOrder of ['firstReady', 'lastReady']) {
    db = school();
    db.commitOrder = commitOrder;
    // eslint-disable-next-line no-await-in-loop
    const [left, right] = await Promise.all([send(db, [textOf(drafts[0], 'draft-000A')]), send(db, [textOf(drafts[0], 'draft-000B')])]);
    assert.deepEqual([left.results[0].status, right.results[0].status].sort(), ['inFlight', 'queued'], commitOrder);
    assert.equal(messagesIn(db).length, 1, commitOrder);
    assert.ok(db.conflicts >= 1, 'the two really did overlap: the loser was run again and then saw the winner\'s message');
  }
  // The teacher's settings share the guard's document and are not lost to it.
  assert.equal((await lib.openOutreach({ db, teacherEmail: TEACHER, nowMs: at('09:10') })).settings.signName, 'Ms. Lane');
});

test('F6: the stand-in\'s transactions overlap and conflict as Firestore\'s do, so a test of "at the same moment" can fail', async () => {
  const db = school();
  const doc = (id) => db.collection('scratch').doc(id);
  // Two read-then-write transactions on one document: neither is lost.
  const add = () => db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(doc('counter'));
    transaction.set(doc('counter'), { n: (snapshot.exists ? snapshot.data().n : 0) + 1 });
  });
  await Promise.all([add(), add(), add()]);
  assert.equal(db.store.get('scratch/counter').n, 3);
  assert.ok(db.conflicts >= 2, 'they overlapped; the later commits were run again');
  // "Look, then create" WITHOUT a shared document: both look before either
  // writes, and a new document matching the other's query is no conflict.
  // Both create. This is the hole a guard document closes.
  const before = db.conflicts;
  const lookThenCreate = (id) => db.runTransaction(async (transaction) => {
    const found = await transaction.get(db.collection('scratch').where('family', '==', 'f1'));
    if (found.docs.length) return 'blocked';
    transaction.create(doc(id), { family: 'f1' });
    return 'created';
  });
  assert.deepEqual(await Promise.all([lookThenCreate('m1'), lookThenCreate('m2')]), ['created', 'created']);
  assert.equal(db.conflicts, before);
  // A transaction that throws keeps nothing, and one whose create meets an existing document fails.
  await assert.rejects(db.runTransaction(async (transaction) => { transaction.set(doc('half'), { n: 1 }); throw new Error('stop'); }), /stop/);
  assert.equal(db.store.has('scratch/half'), false);
  await assert.rejects(db.runTransaction(async (transaction) => { transaction.set(doc('half'), { n: 1 }); transaction.create(doc('m1'), {}); }), /ALREADY_EXISTS/);
  assert.equal(db.store.has('scratch/half'), false, 'all of a commit or none of it');
});

test('F5: "Send again" passes the same check as a new text, in the same transaction, even at the same moment as a new Send', async () => {
  const db = school();
  const { drafts } = await drafted(db);
  const ext = extension(db);
  // The first text fails (the extension says it certainly did not go).
  await send(db, [textOf(drafts[0], 'draft-000A')]);
  const first = (await ext.claim(at('09:05'))).message;
  await ext.report(first, 'failed', at('09:06'), { reason: 'No guardian can get a text.' });
  const again = (nowMs = at('09:30')) => outbox.resolveFamilyMessage({ db, teacherEmail: TEACHER, messageId: first.messageId, action: 'requeue', nowMs, serverTimestamp });
  // The teacher drafts and sends a new one; "Send again" on the old one is now refused.
  assert.equal((await send(db, [textOf(drafts[0], 'draft-000B')], at('09:10'))).results[0].status, 'queued');
  await assert.rejects(again(), (error) => error.name === 'FamilyMessageError' && /still on its way/.test(error.message));
  assert.deepEqual(messagesIn(db).map((message) => message.state).sort(), ['failed', 'queued']);
  // Cancel the new one: now the old one can go again, and then it is the one in the way.
  const newer = messagesIn(db).find((message) => message.state === 'queued');
  await outbox.resolveFamilyMessage({ db, teacherEmail: TEACHER, messageId: newer.id, action: 'cancel', nowMs: at('09:20'), serverTimestamp });
  assert.equal((await again()).state, 'queued');
  assert.equal((await send(db, [textOf(drafts[0], 'draft-000C')], at('09:40'))).results[0].status, 'inFlight');
  // At the same moment: "Send again" on one failed text and Send on a new
  // draft. One text, not two, whichever of them commits first. (Checked: with
  // the guard read taken out of resolveFamilyMessage, the order in which the
  // new Send commits first queues both.)
  for (const commitOrder of ['firstReady', 'lastReady']) {
    const race = school();
    // eslint-disable-next-line no-await-in-loop
    await send(race, [textOf(drafts[0], 'draft-000A')]);
    // eslint-disable-next-line no-await-in-loop
    const failed = (await extension(race).claim(at('09:05'))).message;
    // eslint-disable-next-line no-await-in-loop
    await extension(race).report(failed, 'failed', at('09:06'), { reason: 'No guardian can get a text.' });
    race.commitOrder = commitOrder;
    // eslint-disable-next-line no-await-in-loop
    const [requeued, sent] = await Promise.allSettled([
      outbox.resolveFamilyMessage({ db: race, teacherEmail: TEACHER, messageId: failed.messageId, action: 'requeue', nowMs: at('09:30'), serverTimestamp }),
      send(race, [textOf(drafts[0], 'draft-000B')], at('09:30')),
    ]);
    const queuedNow = messagesIn(race).filter((message) => message.state === 'queued');
    assert.equal(queuedNow.length, 1, `${commitOrder}: one text on its way to the family`);
    assert.ok(
      (requeued.status === 'fulfilled' && sent.value.results[0].status === 'inFlight') || (requeued.status === 'rejected' && sent.value.results[0].status === 'queued'),
      `${commitOrder}: whichever went first, the other was refused`,
    );
    assert.ok(race.conflicts >= 1, `${commitOrder}: they overlapped`);
  }
});

test('F3: a queued text nobody sent for 3 days no longer blocks the family, and a text that may have gone is listed with what blocks until it is settled', async () => {
  const db = school();
  const { drafts } = await drafted(db);
  // Queued on Nov 30 and never sent (the extension was never run).
  await send(db, [textOf(drafts[0], 'draft-000A')], at('09:00', '2026-11-30'));
  assert.equal((await send(db, [textOf(drafts[0], 'draft-000B')], at('09:00', '2026-12-02'))).results[0].status, 'inFlight', 'within 3 days it is still on its way');
  const later = await send(db, [textOf(drafts[0], 'draft-000C')], at('09:01', '2026-12-03'));
  assert.equal(later.results[0].status, 'queued', 'past 3 days nothing will send the old one, so it does not hold the family');
  // A text whose Send was pressed and not seen, 12 days ago: it still blocks...
  const old = school();
  await send(old, [textOf(drafts[0], 'draft-000A')], at('09:00', '2026-11-30'));
  const ext = extension(old);
  const { message } = await ext.claim(at('09:05', '2026-11-30'));
  await ext.start(message, at('09:06', '2026-11-30'));
  await ext.report(message, 'unknown', at('09:07', '2026-11-30'));
  const nowMs = at('09:00', '2026-12-12');
  const refused = (await send(old, [textOf(drafts[0], 'draft-000B')], nowMs)).results[0];
  assert.equal(refused.status, 'inFlight');
  assert.match(refused.reason, /may or may not have been sent.*"It was sent" or "Send again"/);
  // ...and it is on the screen's list (which goes back as far as the check does), so it can be settled.
  const opened = await lib.openOutreach({ db: old, teacherEmail: TEACHER, nowMs });
  assert.equal(opened.messagesDays, 18);
  assert.deepEqual(opened.messages.map((entry) => [entry.id, entry.state]), [[refused.blockedBy, 'unknown']]);
  await outbox.resolveFamilyMessage({ db: old, teacherEmail: TEACHER, messageId: refused.blockedBy, action: 'markSent', nowMs, serverTimestamp });
  assert.equal((await send(old, [textOf(drafts[0], 'draft-000B')], nowMs)).results[0].status, 'queued', 'settled: the family can be texted again');
  // The extension is told how many wait in Parent Contact, not on the Discipline Tracker.
  const status = school();
  await send(status, [textOf(drafts[0], 'draft-000A')]);
  const two = extension(status);
  const claimed = (await two.claim(at('09:05'))).message;
  assert.equal(claimed.kind, 'outreach');
  await two.start(claimed, at('09:06'));
  await two.report(claimed, 'unknown', at('09:07'));
  const counts = await outbox.familyMessageStatus({ db: status, teacherEmail: TEACHER, nowMs: at('09:10') });
  assert.deepEqual([counts.needsTeacher, counts.needsTeacherOutreach], [1, 1]);
});

test('F7: while a text is on its way the screen asks only for those messages, and is given only the caller\'s own', async () => {
  const db = school({ testDistrictIds: ['1500101', '1500102'] });
  const { drafts } = await drafted(db);
  const { results } = await send(db, drafts.map((draft) => textOf(draft)));
  const [adaId, benId] = results.map((entry) => entry.messageId);
  db.store.set(`familyMessages/${'f'.repeat(32)}_1`, { ...db.store.get(`familyMessages/${adaId}`), teacherOfRecord: 'someone.else@example.org' });
  const reads = [];
  const getAll = db.getAll;
  db.getAll = async (...refs) => { reads.push(...refs.map((entry) => entry.path).filter(Boolean)); return getAll(...refs); };
  const listed = [];
  const collection = db.collection;
  db.collection = (name) => ({ ...collection(name), where: (...args) => { listed.push(name); return collection(name).where(...args); } });
  const answer = await lib.outreachMessageStates({ db, teacherEmail: TEACHER, messageIds: [adaId, `${'f'.repeat(32)}_1`, 'not-an-id', adaId], nowMs: at('09:02') });
  assert.equal(answer.textMode, 'test');
  assert.deepEqual(answer.messages.map((entry) => [entry.id, entry.state]), [[adaId, 'queued']]);
  assert.deepEqual(reads, [
    `familyMessages/${adaId}`, `familyMessages/${'f'.repeat(32)}_1`, 'grades/u-ada', 'classes/alg1-p1',
  ], 'one read per message asked for, and who teaches that student now');
  assert.deepEqual(listed, [], 'the teacher\'s whole list is not read');
  assert.ok(benId && !JSON.stringify(answer).includes(benId));
  assert.deepEqual((await lib.outreachMessageStates({ db, teacherEmail: TEACHER, messageIds: [], nowMs: at('09:02') })).messages, []);
});

test('claim → start → sent: the queue\'s own path, one Parent Contact with the words that went', async () => {
  const db = school();
  const { drafts } = await drafted(db);
  const sent = textOf(drafts[0]);
  await send(db, [sent]);
  const ext = extension(db);
  const { message } = await ext.claim(at('09:05'));
  assert.equal(message.body, sent.body);
  assert.equal(message.studentName, 'Ada Lovelace', 'for the extension\'s check that SchoolStatus opened the right student');
  assert.equal((await ext.claim(at('09:05'))).message, null);
  await ext.start(message, at('09:06'));
  assert.equal((await ext.report(message, 'sent', at('09:06'), { confirmation: { recipientCount: 2, channel: 'text' } })).state, 'sent');
  const [contact] = contactsIn(db);
  assert.equal(contactsIn(db).length, 1);
  assert.deepEqual([contact.studentId, contact.method, contact.category, contact.outcome], ['u-ada', 'text', 'failingGrade', 'Family message sent (test mode)']);
  assert.ok(contact.notes.startsWith('TEST MESSAGE. Sent through SchoolStatus by the MathMaster extension.\n'));
  assert.ok(contact.notes.endsWith(sent.body), 'what was sent');
  assert.equal(contact.occurredAt, new Date(at('09:06')).toISOString());
  assert.deepEqual(contact.authorizedTeacherEmails, [TEACHER]);
  // Never again, and a new message may now be sent.
  assert.equal((await ext.claim(at('09:30'))).message, null);
  assert.equal((await send(db, [textOf(drafts[0], 'draft-0002')], at('09:40'))).results[0].status, 'queued');
});

test('a send whose result was not seen is the teacher\'s to settle, as for any queued message', async () => {
  const db = school();
  const { drafts } = await drafted(db);
  await send(db, [textOf(drafts[0])]);
  const ext = extension(db);
  const { message } = await ext.claim(at('09:05'));
  await ext.start(message, at('09:06'));
  await ext.report(message, 'unknown', at('09:07'));
  assert.equal(contactsIn(db).length, 0);
  const settled = await outbox.resolveFamilyMessage({ db, teacherEmail: TEACHER, messageId: message.messageId, action: 'markSent', nowMs: at('09:20'), serverTimestamp });
  assert.deepEqual([settled.state, settled.kind], ['sent', 'outreach']);
  assert.match(contactsIn(db)[0].notes, /the teacher confirmed it there/);
});

test('a message that names another student, or is too long, is not queued; the others still are', async () => {
  const db = school({ testDistrictIds: ['1500101', '1500102'] });
  const { drafts } = await drafted(db);
  const { results } = await send(db, [
    { ...textOf(drafts[0]), body: 'Ada sat with Ben Ortiz, who was also late.' },
    textOf(drafts[1]),
  ]);
  assert.deepEqual(results.map((entry) => [entry.studentId, entry.status]), [['u-ben', 'queued'], ['u-ada', 'refused']]);
  assert.match(results[1].reason, /names another student/);
  // F2: by first name alone too, in any case; the teacher is told which student.
  const byFirstName = (await send(db, [{ ...textOf(drafts[0]), body: 'Ada sat with ben, who was also late.' }])).results[0];
  assert.deepEqual([byFirstName.status, /\(Ben Ortiz\)/.test(byFirstName.reason)], ['refused', true]);
  // F1: a line break an edit put back in is refused on the server.
  const twoLines = (await send(db, [{ ...textOf(drafts[0]), body: `${drafts[0].drafts.text.body}\nThank you!` }])).results[0];
  assert.deepEqual([twoLines.status, /one line/.test(twoLines.reason)], ['refused', true]);
  // The name the teacher signs with is not a classmate's, even when a classmate has it.
  db.store.set('grades/u-lane', { classId: CLASS, firstName: 'Carmen', lastName: 'Diaz', sisStudentId: '1500103' });
  db.store.set(`familyOutreachSettings/${TEACHER}`, { signName: 'Ms. Carmen', tutoring: '' });
  assert.equal((await send(db, [{ ...textOf(drafts[0], 'draft-0009'), body: 'Hello from Ms. Carmen. Ada did well.' }])).results[0].status, 'queued');
  db.store.delete('grades/u-lane');
  await outbox.resolveFamilyMessage({ db, teacherEmail: TEACHER, messageId: messagesIn(db).find((message) => message.studentId === 'u-ada').id, action: 'cancel', nowMs: at('09:01'), serverTimestamp });
  assert.equal((await send(db, [{ ...textOf(drafts[0]), body: 'x'.repeat(481) }])).results[0].status, 'refused');
  assert.equal((await send(db, [{ ...textOf(drafts[0]), draftId: '' }])).results[0].status, 'refused');
  assert.deepEqual(messagesIn(db).filter((message) => message.state === 'queued').map((message) => message.studentId), ['u-ben']);
  // Nothing with a line break is ever stored in the queue, whoever calls it.
  const direct = await outbox.queueOutreachFamilyMessages({ db, teacherEmail: TEACHER, classId: CLASS, classData: CLASS_DATA, nowMs: at('09:02'), items: [{ studentId: 'u-ada', draftId: 'draft-0010', purpose: 'note', contactCategory: 'other', subject: 'A note', body: 'One.\u2028Two.' }] });
  assert.deepEqual(direct.results.map((entry) => entry.status), ['refused']);
  assert.ok(messagesIn(db).every((message) => !/[\n\r\u2028\u2029]/.test(message.body)));
  db.store.set('grades/u-zed', { classId: 'other-class', firstName: 'Zed', lastName: 'Quill', sisStudentId: '1500101' });
  assert.equal((await send(db, [{ ...textOf(drafts[0]), studentId: 'u-zed', body: 'Hello. Please reply with any questions.' }])).results[0].status, 'notOnRoster');
  // A student of another class, with a message about a student of this one: never queued.
  assert.notEqual((await send(db, [{ ...textOf(drafts[0]), studentId: 'u-zed' }])).results[0].status, 'queued');
});

test('the Discipline Tracker never lists a "Message a family" text as its own; the extension\'s count has both', async () => {
  const db = school();
  await queue(db);
  const { drafts } = await drafted(db);
  await send(db, [textOf(drafts[0])]);
  const range = { db, teacherEmail: TEACHER, fromDateKey: '2026-11-01', toDateKey: '2026-12-31', nowMs: at('09:10') };
  assert.deepEqual((await outbox.listFamilyMessages(range)).map((message) => message.kind), ['discipline']);
  assert.deepEqual((await outbox.listFamilyMessages({ ...range, kind: 'outreach' })).map((message) => message.purpose), ['plan']);
  assert.equal((await outbox.familyMessageStatus({ db, teacherEmail: TEACHER, nowMs: at('09:10') })).queued, 2);
  // A discipline message's contact is as it always was.
  const ext = extension(db);
  const first = (await ext.claim(at('09:11'))).message;
  await ext.start(first, at('09:12'));
  await ext.report(first, 'sent', at('09:12'));
  assert.deepEqual([contactsIn(db)[0].category, contactsIn(db)[0].outcome], ['behavior', 'Discipline message sent (test mode)']);
  assert.doesNotMatch(contactsIn(db)[0].notes, /\n/);
});

test('open: the teacher\'s settings, the district\'s choices, the switch (never the test list) and the recent messages', async () => {
  const db = school();
  const { drafts } = await drafted(db);
  await send(db, [textOf(drafts[0])]);
  const opened = await lib.openOutreach({ db, teacherEmail: TEACHER, nowMs: at('09:10') });
  assert.deepEqual(opened.settings, { signName: 'Ms. Lane', tutoring: 'Tuesday, 4:15', emailOpensIn: 'outlookWeb' });
  assert.equal(opened.textMode, 'test');
  assert.doesNotMatch(JSON.stringify(opened), /1500101/);
  assert.deepEqual(opened.district.channels.map((channel) => [channel.id, channel.maxLength]), [['text', 480], ['email', 1500]]);
  assert.deepEqual(opened.messages.map((message) => [message.studentId, message.state, message.kind]), [['u-ada', 'queued', 'outreach']]);
  const saved = await lib.saveOutreachSettings({ db, teacherEmail: TEACHER, input: { signName: 'Mx. Lane', tutoring: '', emailOpensIn: 'mailto' }, nowMs: at('09:11') });
  assert.deepEqual(saved, { signName: 'Mx. Lane', tutoring: '', emailOpensIn: 'mailto' });
  assert.equal((await lib.openOutreach({ db, teacherEmail: TEACHER, nowMs: at('09:12') })).settings.emailOpensIn, 'mailto');
});

/* ───────────────────────── an email: the teacher sends it, then says so ───────────────────────── */

test('logEmail: one Parent Contact with the words that went, written once however often it is pressed', async () => {
  const db = school({ mode: null });
  const { drafts } = await drafted(db);
  const email = { studentId: 'u-ada', draftId: 'draft-0001', purpose: 'plan', contactCategory: drafts[0].contactCategory, subject: drafts[0].drafts.email.subject, body: drafts[0].drafts.email.body };
  const log = (overrides = {}) => lib.logOutreachEmail({ db, teacherEmail: TEACHER, classId: CLASS, classData: CLASS_DATA, nowMs: at('10:00'), serverTimestamp, ...email, ...overrides });
  const first = await log();
  assert.equal(first.logged, true);
  assert.match(first.parentContactId, /^familyEmail_[0-9a-f]{32}$/);
  assert.deepEqual(await log({ nowMs: at('10:05') }), { studentId: 'u-ada', parentContactId: first.parentContactId, logged: false, alreadyLogged: true });
  const [contact] = contactsIn(db);
  assert.equal(contactsIn(db).length, 1);
  assert.deepEqual([contact.method, contact.category, contact.outcome, contact.studentName, contact.classPeriod], ['email', 'failingGrade', 'Family message sent', 'Ada Lovelace', 'Period 1']);
  assert.ok(contact.notes.includes(`Subject: ${email.subject}\n${email.body}`));
  assert.equal(contact.occurredAt, new Date(at('10:00')).toISOString());
  assert.equal(contact.createdAtServer, 'SERVER_TIME');
  // Email needs no SchoolStatus switch (it is off here), but the same checks.
  await assert.rejects(log({ studentId: 'u-nobody' }), /not in this class/);
  await assert.rejects(log({ draftId: 'draft-0003', body: 'x'.repeat(1501) }), /The most is 1500/);
  assert.equal(contactsIn(db).length, 1);
  assert.equal('flagged' in first, false);
  /*
   * F2: "I sent it" for an email that names another student. The email has
   * already gone, so the contact IS recorded (refusing would leave a sent
   * email with no record), marked for a second look.
   */
  const flagged = await log({ draftId: 'draft-0003', body: 'Hello. Ada sat with Ben today.' });
  assert.deepEqual([flagged.logged, flagged.flagged, flagged.otherStudentName], [true, 'namesAnotherStudent', 'Ben Ortiz']);
  const marked = contactsIn(db).find((entry) => entry.id === flagged.parentContactId);
  assert.equal(marked.outcome, 'Family message sent (check: it may name another student)');
  assert.ok(marked.notes.startsWith('CHECK THIS EMAIL: it may name another student of the class. Sent from the teacher\'s own email'));
  assert.ok(marked.notes.endsWith('Hello. Ada sat with Ben today.'), 'with the words that went');
  assert.deepEqual(Object.keys(marked).sort(), Object.keys(contact).sort(), 'the fields a contact has, no more');
  assert.equal(contactsIn(db).length, 2);
});

test('with no sign-off saved, the teacher\'s account name (what the draft signs with) is not read as a classmate\'s, for a text or an email', async () => {
  const db = world({ testDistrictIds: ['1500101', '1500102'] });
  db.store.set('grades/u-sam', { classId: CLASS, firstName: 'Jordan', lastName: 'Smith', sisStudentId: '1500103' });
  const fallbackName = 'Jordan Hawkins';
  const { drafts } = await drafted(db, { fallbackName });
  assert.match(drafts[0].drafts.text.body, /Jordan Hawkins/, 'the draft signs with the account name');
  const sent = await lib.sendOutreachTexts({ db, teacherEmail: TEACHER, classId: CLASS, classData: CLASS_DATA, fallbackName, nowMs: at('09:00'), messages: [textOf(drafts[0])] });
  assert.equal(sent.results[0].status, 'queued', sent.results[0].reason);
  const email = { studentId: 'u-ada', draftId: 'draft-0002', purpose: 'plan', contactCategory: drafts[0].contactCategory, subject: drafts[0].drafts.email.subject, body: drafts[0].drafts.email.body };
  const logged = await lib.logOutreachEmail({ db, teacherEmail: TEACHER, classId: CLASS, classData: CLASS_DATA, fallbackName, nowMs: at('10:00'), serverTimestamp, ...email });
  assert.deepEqual([logged.logged, 'flagged' in logged], [true, false]);
  // The classmate's own first name is still caught when it is not the teacher's.
  const other = await lib.sendOutreachTexts({ db, teacherEmail: TEACHER, classId: CLASS, classData: CLASS_DATA, fallbackName: 'Ms. Lane', nowMs: at('09:05'), messages: [{ ...textOf(drafts[1], 'draft-0003'), body: 'Hello. Ben sat with Jordan today.' }] });
  assert.equal(other.results[0].status, 'refused');
});

/* ───────────────────────── who may ask ───────────────────────── */

const callable = executableSource(functionsDeclaration('familyOutreach'));

test('the callable checks the teacher, then that the caller is the class\'s teacher of record, before any student is read', () => {
  const teacher = callable.indexOf('await requireTeacher(request)');
  const classRead = callable.indexOf('db.collection(CLASS_COLLECTION).doc(classId).get()');
  const refusal = callable.indexOf('String(classData.teacherOfRecord || "").trim().toLowerCase() !== email');
  assert.ok(teacher > 0 && classRead > teacher && refusal > classRead);
  ['familyOutreachLib.draftOutreach(', 'familyOutreachLib.sendOutreachTexts(', 'familyOutreachLib.logOutreachEmail('].forEach((call) => {
    assert.ok(callable.indexOf(call) > refusal, `${call} runs only after the teacher-of-record check`);
  });
  // No root-administrator way around it: the message goes out under the teacher's own name.
  assert.doesNotMatch(callable, /rootAdmin/i);
});

test('the plan in a draft is loaded by "View as student", Late Pass steps included: the student\'s own card', () => {
  const loader = callable.slice(callable.indexOf('const loadPlan ='), callable.indexOf('return familyOutreachCall(() => familyOutreachLib.draftOutreach('));
  assert.match(loader, /classTeamsOutlookLib\.getStudentTeamsGrades\(\{/);
  assert.match(loader, /\blatePassSteps\b/);
  assert.match(loader, /cache: myTeamsGradesCache/);
  // No what-if: the plan is what stands, not what someone typed.
  assert.match(loader, /data: \{\}/);
});

test('nothing in "Message a family" sends, grades or writes outside its three collections', () => {
  const source = executableSource(require('node:fs').readFileSync(new URL('../../functions/lib/familyOutreach.js', import.meta.url), 'utf8'));
  const written = [...source.matchAll(/collection\((?:"([A-Za-z]+)"|([A-Z_]+))\)(?=\.doc\([^)]*\)\)?[;,]?\s*(?:\.set|;)|\.doc\(contactId\))/g)].map((match) => match[1] || match[2]);
  assert.deepEqual([...new Set(written)].sort(), ['SETTINGS', 'parentContactLogs']);
  assert.doesNotMatch(source, /fetch\(|nodemailer|sendMail|https?:\/\//);
  assert.doesNotMatch(source, /collection\("(teamsSync\w*|assignments|gradeTransfer\w*)"\)/);
});

// A DISTRICT IS DESCRIBED ONCE (priorities item 5d): the server builds the
// outreach profile from the district's own profile.
test('open: the district\'s choices come from its district profile', async () => {
  const { buildDistrictProfile, resolveDistrictProfile } = await import('../../functions/shared/districtProfile.mjs');
  const { DEFAULT_DISTRICT_OUTREACH, districtOutreachForScreen } = await import('../../functions/shared/familyOutreachDistrict.mjs');
  const db = school();
  // The current district: what the screen has always been sent.
  const current = await lib.openOutreach({ db, teacherEmail: TEACHER, nowMs: at('09:10') });
  assert.deepEqual(current.district, { ...districtOutreachForScreen(DEFAULT_DISTRICT_OUTREACH), channels: current.district.channels });
  // The text channel carries the name of the district's messaging system, from its connector.
  assert.deepEqual(current.district.channels.map((channel) => [channel.id, channel.label, channel.maxLength]), [['text', 'Text (SchoolStatus)', 480], ['email', 'Email (Outlook)', 1500]]);
  assert.deepEqual([current.district.timeZone, current.district.passing], [resolveDistrictProfile().settings.timeZone, resolveDistrictProfile().settings.passingScore]);
  // Another district, stood in for the one the server serves.
  const north = buildDistrictProfile('north-district', {
    messaging: { adapter: 'schoolstatus' },
    settings: { timeZone: 'America/New_York', passingScore: 60, familyGradebookName: 'Family Access' },
    features: { familyMessaging: true },
  });
  const restore = lib.standInDistrictProfileForTest(north);
  try {
    const opened = await lib.openOutreach({ db, teacherEmail: TEACHER, nowMs: at('09:10') });
    assert.deepEqual([opened.district.timeZone, opened.district.passing], ['America/New_York', 60]);
    assert.deepEqual(opened.district.channels.map((channel) => [channel.id, channel.label]), [['text', 'Text (SchoolStatus)'], ['email', 'Email (Outlook)']]);
  } finally {
    restore();
  }
  // The stand-in ends: the current district's again.
  assert.equal((await lib.openOutreach({ db, teacherEmail: TEACHER, nowMs: at('09:10') })).district.timeZone, DEFAULT_DISTRICT_OUTREACH.timeZone);
});
