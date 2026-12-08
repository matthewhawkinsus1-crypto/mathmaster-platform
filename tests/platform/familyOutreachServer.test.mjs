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
  assert.match(ada.drafts.text.body, /^Hello from Ms\. Lane \(Algebra I\)\. Ada's grade is 60 right now\./);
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
  assert.deepEqual([none.plan.available, none.plan.reason], [false, reason]);
  assert.ok(!none.drafts.text.body.includes(reason) && !none.drafts.email.body.includes('TEAMS'));
  const failed = (await drafted(db, { studentIds: ['u-ada'], loadPlan: async () => { throw new Error('boom'); } })).drafts[0];
  assert.equal(failed.status, 'drafted');
  assert.match(failed.plan.reason, /could not be loaded/);
  assert.doesNotMatch(failed.drafts.text.body, /boom|could not/);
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
  const edited = { ...textOf(drafts[0]), body: `${drafts[0].drafts.text.body}\nThank you!` };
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
  assert.equal(messagesIn(db).length, 1);
});

test('two Sends at the same moment, from two composes, queue one text for the family, not two', async () => {
  const db = school();
  const { drafts } = await drafted(db);
  const [left, right] = await Promise.all([send(db, [textOf(drafts[0], 'draft-000A')]), send(db, [textOf(drafts[0], 'draft-000B')])]);
  assert.deepEqual([left.results[0].status, right.results[0].status].sort(), ['inFlight', 'queued']);
  assert.equal(messagesIn(db).length, 1);
  // The teacher's settings share the guard's document and are not lost to it.
  assert.equal((await lib.openOutreach({ db, teacherEmail: TEACHER, nowMs: at('09:10') })).settings.signName, 'Ms. Lane');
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
  assert.equal((await send(db, [{ ...textOf(drafts[0]), body: 'x'.repeat(481) }])).results[0].status, 'refused');
  assert.equal((await send(db, [{ ...textOf(drafts[0]), draftId: '' }])).results[0].status, 'refused');
  assert.deepEqual(messagesIn(db).map((message) => message.studentId), ['u-ben']);
  db.store.set('grades/u-zed', { classId: 'other-class', firstName: 'Zed', lastName: 'Quill', sisStudentId: '1500101' });
  assert.equal((await send(db, [{ ...textOf(drafts[0]), studentId: 'u-zed' }])).results[0].status, 'notOnRoster');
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
  await assert.rejects(log({ draftId: 'draft-0003', body: 'About Ben Ortiz.' }), /names another student/);
  await assert.rejects(log({ draftId: 'draft-0003', body: 'x'.repeat(1501) }), /The most is 1500/);
  assert.equal(contactsIn(db).length, 1);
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
