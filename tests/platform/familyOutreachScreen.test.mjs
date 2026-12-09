// "Message a family": the screen's own logic
// (src/platform/teacher/familyOutreachModel.js) and how the screen is wired
// (src/components/teacher/FamilyMessageCreator.jsx, read as text: node cannot
// import .jsx). docs/plans/2026-12-08-family-message-creator.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  bodyCheck, cardsFromDrafts, composeLink, filterRoster, messageStateView, newDraftId, outreachClasses, outreachRoster, planLine, readOutlookAverages,
  sendConfirm, textModeBanner,
} from '../../src/platform/teacher/familyOutreachModel.js';
// Added by the review of #760: read off the module, so that on code without
// them a test fails by itself.
import * as model from '../../src/platform/teacher/familyOutreachModel.js';
import { OUTREACH_DRAFT_ID } from '../../functions/shared/familyOutreach.mjs';
import { buildClassTeamsOutlookFixture } from './fixtures/classTeamsOutlook.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const screen = executableSource(read('src/components/teacher/FamilyMessageCreator.jsx'));
const center = executableSource(read('src/components/teacher/ParentContactCenter.jsx'));

const STUDENTS = [
  { id: 's2', classId: 'c1', firstName: 'Sam', lastName: 'Rivera' },
  { id: 's1', classId: 'c1', firstName: 'Jordan', lastName: 'Avery' },
  { id: 's3', classId: 'c2', firstName: 'Taylor', lastName: 'Brooks' },
];

test('the picker lists one class\'s students by name, and a typed name narrows it', () => {
  assert.deepEqual(outreachClasses([{ id: 'c1', name: 'Algebra I', period: 'Period 3' }, { name: 'no id' }]), [{ classId: 'c1', label: 'Period 3', name: 'Algebra I' }]);
  const roster = outreachRoster(STUDENTS, 'c1');
  assert.deepEqual(roster.map((entry) => entry.studentId), ['s1', 's2']);
  assert.deepEqual(filterRoster(roster, 'riv sam').map((entry) => entry.studentId), ['s2']);
  assert.equal(filterRoster(roster, '  ').length, 2);
});

test('"below passing" is read off the class Outlook\'s own rows: nothing is worked out in the browser', () => {
  const outlook = buildClassTeamsOutlookFixture();
  const { averages, below } = readOutlookAverages(outlook, 70);
  const expected = outlook.rows.filter((row) => row.average !== null && row.average < 70).map((row) => row.studentId);
  assert.ok(expected.length >= 3);
  assert.deepEqual(below.sort(), expected.sort());
  outlook.rows.filter((row) => row.average !== null).forEach((row) => assert.equal(averages.get(row.studentId), row.average));
  // A row with no average is never "below".
  assert.ok(outlook.rows.some((row) => row.average === null && !below.includes(row.studentId)));
  assert.deepEqual(readOutlookAverages({ rows: [], reason: 'This class is not linked to a TEAMS section yet.' }).reason, 'This class is not linked to a TEAMS section yet.');
});

test('the server\'s drafts become cards: one id per compose, the server\'s words kept for Reset, students it would not draft left out', () => {
  const answer = { purpose: 'plan', drafts: [
    { studentId: 's1', status: 'drafted', firstName: 'Jordan', contactCategory: 'failingGrade', plan: { available: true, average: 64, missing: 2, steps: [{ label: 'A', closes: '2026-12-11' }] }, drafts: { text: { subject: 'Jordan\'s plan', body: 'T' }, email: { subject: 'Jordan\'s plan', body: 'E' } } },
    { studentId: 's9', status: 'notInClass' },
  ] };
  let n = 0;
  const { cards, skipped } = cardsFromDrafts(answer, outreachRoster(STUDENTS, 'c1'), { makeId: () => `draft-000${n += 1}` });
  assert.equal(skipped, 1);
  assert.deepEqual(cards.map((card) => [card.studentId, card.name, card.status, card.draftId, card.bodies.text, card.bodies.email, card.server.text.body, card.contactCategory]), [['s1', 'Avery, Jordan', 'draft', 'draft-0001', 'T', 'E', 'T', 'failingGrade']]);
  assert.equal(planLine(cards[0].plan), 'Gradebook: 64 · 1 next step · 2 missing');
  assert.equal(planLine({ available: false, reason: 'Your class is not connected to TEAMS yet.' }), 'Your class is not connected to TEAMS yet.');
  // The id the screen makes is one the server takes.
  for (let index = 0; index < 20; index += 1) assert.match(newDraftId(), OUTREACH_DRAFT_ID);
  assert.notEqual(newDraftId(), newDraftId());
});

test('the count under a draft: too long cannot be sent; an internal word is a warning, not a block', () => {
  // `lineBreak`, `otherStudent`, `blocked` and `block` (2026-12-08): what stops
  // a message from going is worked out in one place, for both ways of sending.
  assert.deepEqual(bodyCheck(' Hello. \r\n', 480), { length: 6, maxLength: 480, empty: false, over: false, lineBreak: false, otherStudent: null, blocked: false, block: '', count: '6 of 480', warning: '' });
  assert.deepEqual([bodyCheck('x'.repeat(481), 480).over, bodyCheck('x'.repeat(481), 480).blocked], [true, true]);
  assert.deepEqual([bodyCheck('   ', 480).empty, bodyCheck('   ', 480).blocked], [true, true]);
  const warned = bodyCheck('The #Count changed after the sync.', 480);
  assert.equal(warned.over, false);
  assert.equal(warned.warning, 'A family may not know: #Count, Sync.');
});

test('the email link carries the subject and the words, never a recipient, to the teacher\'s own mail', () => {
  const link = composeLink({ opensIn: 'outlookWeb', composeUrl: 'https://outlook.office.com/mail/deeplink/compose', subject: 'Jordan\'s plan', body: 'Hello,\n\nA & B = 100%?' });
  const url = new URL(link);
  assert.equal(`${url.origin}${url.pathname}`, 'https://outlook.office.com/mail/deeplink/compose');
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body']);
  assert.equal(url.searchParams.get('body'), 'Hello,\n\nA & B = 100%?');
  assert.equal(url.searchParams.get('subject'), 'Jordan\'s plan');
  assert.match(composeLink({ opensIn: 'mailto', composeUrl: 'https://outlook.office.com/x', subject: 'S', body: 'B' }), /^mailto:\?subject=S&body=B$/);
  // An address that is not https is never opened: the default mail app instead.
  assert.match(composeLink({ opensIn: 'outlookWeb', composeUrl: 'javascript:alert(1)', subject: 'S', body: 'B' }), /^mailto:\?/);
});

test('the one confirm names the families and says what test mode and live mean', () => {
  const cards = [{ name: 'Avery, Jordan' }, { name: 'Rivera, Sam' }];
  const live = sendConfirm({ cards, textMode: 'live', classLabel: 'Period 3' });
  assert.equal(live.title, 'Send 2 texts?');
  assert.equal(live.yes, 'Send 2 texts');
  assert.match(live.lines[0], /families of Avery, Jordan and Rivera, Sam \(Period 3\)/);
  assert.match(live.lines[2], /reaches real families/);
  assert.match(sendConfirm({ cards: cards.slice(0, 1), textMode: 'test' }).lines[2], /Test mode: only the test students/);
  assert.equal(sendConfirm({ cards: cards.slice(0, 1) }).title, 'Send 1 text?');
  assert.equal(textModeBanner('live'), null);
  assert.equal(textModeBanner('test').tone, 'warn');
  assert.match(textModeBanner('off').text, /turned off\. You can still send by email/);
});

test('where a queued text stands: a send that was not seen is the teacher\'s to settle, a sent one offers nothing', () => {
  assert.deepEqual(messageStateView({ state: 'unknown' }).actions, [{ id: 'markSent', label: 'It was sent' }, { id: 'requeue', label: 'Send again' }]);
  assert.deepEqual(messageStateView({ state: 'queued' }).actions, [{ id: 'cancel', label: 'Cancel' }]);
  assert.deepEqual(messageStateView({ state: 'sent' }), { state: 'sent', words: 'Sent', tone: 'ok', actions: [], inFlight: false });
  assert.deepEqual(messageStateView({ state: 'sending' }).actions, [], 'nothing can be done while it is being sent');
  assert.equal(messageStateView({ state: 'claimed' }).inFlight, true);
  assert.equal(messageStateView({ state: 'failed' }).actions[0].id, 'requeue');
});

/* ───────────────────────── the screen, as wired ───────────────────────── */

test('texts are queued only from the confirm dialog\'s own button', () => {
  // The Send button under the drafts opens the confirm; it does not send.
  const sendBar = region(screen, 'mm-outreach__send', 'mm-outreach__recent');
  assert.match(sendBar, /onClick=\{\(\) => setConfirming\(/);
  assert.doesNotMatch(sendBar, /sendTexts/);
  const dialog = screen.slice(screen.indexOf('{confirming && <div'));
  assert.match(dialog, /<Dialog role="alertdialog"/);
  assert.match(dialog, /onClick=\{sendTexts\}/);
  // And the store's sendTexts is called in exactly one place, with what is on the cards.
  assert.equal(screen.split('.sendTexts(').length - 1, 1);
  assert.match(region(screen, 'const sendTexts = async', 'const openEmail'), /const batch = confirming\?\.cards \|\| \[\];/);
});

test('an email is recorded only by "I sent it"; "I did not send it" records nothing', () => {
  assert.equal(screen.split('.logEmail(').length - 1, 1);
  const open = region(screen, 'const openEmail = (card) =>', 'const copy =');
  assert.doesNotMatch(open, /logEmail/);
  assert.match(open, /status: 'opened'/);
  const notSent = region(screen, 'const notSent = (card) =>', 'const resolve =');
  assert.doesNotMatch(notSent, /storeApi|logEmail/);
  assert.match(screen, /onClick=\{\(\) => logEmail\(card\)\}[^>]*>I sent it</);
});

test('a family whose text was refused can still be emailed, and drafts asked for before a class change are dropped', () => {
  // (Review of #760.) In test mode most texts are refused; those cards keep their words and offer email.
  assert.match(screen, /channel === OUTREACH_CHANNEL\.EMAIL && \(card\.status === 'draft' \|\| card\.status === 'refused'\) && <button[^>]*onClick=\{\(\) => openEmail\(card\)\}/);
  assert.match(region(screen, 'const changeClass = (id) =>', 'const toggle'), /draftRequest\.current \+= 1;/);
  const draft = region(screen, 'const draft = useCallback', 'const autoDrafted');
  assert.ok(draft.indexOf('if (request !== draftRequest.current) return;') > draft.indexOf('.draft({'));
  assert.ok(draft.indexOf('if (request !== draftRequest.current) return;') < draft.indexOf('setCards(next)'));
});

test('the browser works out no grade: the screen imports no grading or TEAMS model, and drafts come from the server', () => {
  const imports = [...read('src/components/teacher/FamilyMessageCreator.jsx').matchAll(/from '([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(imports, ['react', '../../platform/teacher/familyOutreachModel.js', '../../ui/Dialog.jsx']);
  const modelImports = [...read('src/platform/teacher/familyOutreachModel.js').matchAll(/from '([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(modelImports, ['../../../functions/shared/familyOutreach.mjs', '../studentName.js']);
  assert.match(region(screen, 'const draft = useCallback', 'const autoDrafted'), /\.draft\(\{ classId, studentIds: ids, purpose, includePlan: addPlan \}\)/);
});

test('the extension\'s bridge is installed while the screen is open, and taken down when it closes', () => {
  const effect = region(screen, "import('../../platform/teacher/familyMessageBridge.js')", 'const messagesRef');
  assert.match(effect, /undo = installFamilyMessageBridge\(createFamilyMessageBridge\(/);
  assert.match(effect, /return \(\) => \{ closed = true; undo\(\); \};/);
});

test('Parent Contact offers it as its own lazy view, and another screen can open it on one student', () => {
  assert.match(center, /const FamilyMessageCreator = lazy\(\(\) => import\('\.\/FamilyMessageCreator\.jsx'\)\)/);
  assert.match(center, /\['message', 'Message a family'\]/);
  assert.match(center, /if \(sourceAction\.intent === 'message'\) setView\('message'\)/);
  // Ends where the Failure notices view starts (which also asks its district switch).
  const view = region(center, "if (view === 'message')", "if (view === 'failureNotices'");
  assert.match(view, /<FamilyMessageCreator [^>]*classes=\{classes\} students=\{students\}/);
  assert.match(view, /initialStudentIds=\{sourceAction\?\.intent === 'message' \? \[String\(sourceAction\.studentId\)\] : null\}/);
});

/* ───────────────────────── review of #759 / #760 ───────────────────────── */

const CLASS_STUDENTS = STUDENTS.filter((entry) => entry.classId === 'c1');
const checkFor = (body, overrides = {}) => bodyCheck(body, 480, { channel: 'text', studentId: 's1', roster: CLASS_STUDENTS, ignore: ['Ms. Lane', 'Period 3'], ...overrides });

test('F1: a line break typed or pasted into a text becomes a space; one that is still there stops the text', () => {
  assert.equal(model.textBodyEdit('Hello.\nJordan did well.\r\n\r\nThank you. '), 'Hello. Jordan did well. Thank you. ');
  assert.equal(model.textBodyEdit('One.   Two.'), 'One. Two.');
  assert.equal(model.textBodyEdit('typing a space '), 'typing a space ', 'the space being typed is kept');
  const broken = checkFor('Hello.\nJordan did well.');
  assert.deepEqual([broken.lineBreak, broken.blocked], [true, true]);
  assert.match(broken.block, /one line/);
  // An email keeps its lines.
  assert.equal(checkFor('Hello,\n\nJordan did well.', { channel: 'email' }).blocked, false);
  // Wired: every edit of a text goes through it, and an email's does not.
  assert.match(region(screen, 'const editBody =', 'const reset ='), /\[channel\]: channel === OUTREACH_CHANNEL\.TEXT \? textBodyEdit\(value\) : value/);
});

test('F2: another student\'s name is found in the browser, before Outlook opens or a text is queued, and the teacher is told which student', () => {
  const named = checkFor('Jordan sat with sam.');
  assert.deepEqual(named.otherStudent, { studentId: 's2', name: 'Sam Rivera' });
  assert.equal(named.blocked, true);
  assert.match(named.block, /names another student of this class \(Sam Rivera\).*only their own child/);
  assert.equal(checkFor('Jordan did well. From Ms. Lane, Period 3.').blocked, false);
  // The email's subject is read too.
  assert.equal(checkFor('Hello.', { channel: 'email', subject: 'Jordan and Sam' }).otherStudent.studentId, 's2');
  assert.equal(checkFor('Hello.', { channel: 'email', subject: 'Jordan\'s plan' }).blocked, false);
  // A student of another class is no one's classmate here.
  assert.equal(checkFor('Jordan and Taylor.').blocked, false);
  // With no roster given (an older caller) the other checks still run.
  assert.equal(bodyCheck('Jordan sat with Sam.', 480).blocked, false);
});

test('F2: Open in Outlook and Send are both held back by that check; "I sent it" still records', () => {
  // One check for every card, made with the class's own student records.
  const check = region(screen, 'const checkOf = (card) =>', 'const sendable');
  assert.match(check, /bodyCheck\(card\.bodies\[channel\], limit, \{/);
  assert.match(check, /channel, subject: card\.subject, studentId: card\.studentId, roster: classStudents/);
  assert.match(check, /ignore: \[settings\.signName/);
  assert.match(screen, /const classStudents = useMemo\(\(\) => students\.filter\(\(entry\) => String\(entry\?\.classId \?\? ''\) === String\(classId\)\)/);
  // Texts: a blocked card is not in the batch the confirm is opened with.
  assert.match(screen, /const sendable = drafts\.filter\(\(card\) => !checkOf\(card\)\.blocked\);/);
  // Email: the button is off, and the press itself checks before any window opens.
  assert.match(screen, /onClick=\{\(\) => openEmail\(card\)\} disabled=\{check\.blocked\}>Open in/);
  const open = region(screen, 'const openEmail = (card) =>', 'const copy =');
  const guard = open.indexOf('if (check.blocked) {');
  assert.ok(guard > 0 && guard < open.indexOf('composeLink('), 'checked before the link is made');
  assert.ok(guard < open.indexOf('window.open('), 'and before the window opens');
  assert.match(open.slice(guard, open.indexOf('composeLink(')), /return;/);
  // Once Outlook is open, neither the words nor the subject can change under the check.
  assert.match(screen, /<label>Subject<input[^>]*disabled=\{!editable\}/);
  assert.match(screen, /const editable = card\.status === 'draft' \|\| card\.status === 'refused';/);
  // The teacher sees why, by name.
  assert.match(screen, /\(check\.lineBreak \|\| check\.otherStudent\) && <p role="alert"[^>]*>\{check\.block\}<\/p>/);
  // "I sent it" is not held back: the email has gone. A marked record says so.
  const log = region(screen, 'const logEmail = async (card) =>', 'const notSent');
  assert.doesNotMatch(log, /checkOf|blocked/);
  assert.match(log, /answer\?\.flagged \? `Recorded in Parent Contacts as an email, marked to check/);
});

test('F3: a text that may have gone is listed first with the Discipline Tracker\'s own two buttons, and the screen says what it holds back', () => {
  const view = messageStateView({ state: 'unknown' });
  assert.equal(view.needsTeacher, true);
  assert.equal(view.words, 'Check SchoolStatus');
  // The same two choices, in the same words, as the Discipline Tracker offers.
  const tracker = read('src/components/teacher/DisciplineTracker.jsx');
  view.actions.forEach((action) => assert.match(tracker, new RegExp(`resolveMessage\\(familyMessage, '${action.id}'\\)\\}>${action.label}<`), `${action.id}: ${action.label}`));
  assert.deepEqual(view.actions.map((action) => action.id).sort(), ['markSent', 'requeue']);
  const messages = [{ id: 'a', state: 'sent' }, { id: 'b', state: 'unknown' }, { id: 'c', state: 'queued' }, { id: 'd', state: 'unknown' }];
  assert.deepEqual(model.messagesForList(messages).map((message) => message.id), ['b', 'd', 'a', 'c']);
  assert.match(model.settleNotice(messages), /^2 texts may or may not have been sent\. Look in SchoolStatus, then choose "It was sent" or "Send again" for each below\. Until then, no new text goes to those families\.$/);
  assert.match(model.settleNotice([{ id: 'b', state: 'unknown' }]), /^1 text may .* for it below\. Until then, no new text goes to that family\.$/);
  assert.equal(model.settleNotice([{ id: 'a', state: 'sent' }, { id: 'c', state: 'queued' }]), '');
  // A queued text past its 3 days: nothing will send it, it holds nothing back, and it is not waited on.
  const expired = messageStateView({ state: 'queued', expired: true });
  assert.deepEqual([expired.words, expired.tone, expired.inFlight, expired.actions.map((action) => action.id)], ['Not sent: it waited more than 3 days', 'bad', false, ['cancel']]);
  // Wired: the list is as long as the server says its check looks back, with the notice above it.
  const list = screen.slice(screen.indexOf('id="outreach-recent"'));
  assert.match(list, /Texts from the last \{opened\?\.messagesDays \|\| 18\} days/);
  assert.match(list, /\{toSettle && <p role="status"[^>]*>\{toSettle\}<\/p>\}/);
  assert.match(list, /\{listed\.map\(\(message\) =>/);
  assert.match(list, /view\.actions\.map\(\(action\) => <button[^>]*onClick=\{\(\) => resolve\(message, action\.id\)\}>\{action\.label\}<\/button>\)/);
  // A text the server would not queue says why in the server's own words (which earlier text to settle).
  assert.match(region(screen, 'const sendTexts = async', 'const openEmail'), /result\.status === 'refused' \|\| result\.status === 'inFlight' \? result\.reason : ''/);
});

test('F5: the confirm says when a text already went to that family', () => {
  const sentAt = Date.parse('2026-12-07T15:30:00Z');
  const messages = [
    { id: 'm1', studentId: 's1', state: 'sent', sentAtMs: Date.parse('2026-12-01T15:30:00Z') },
    { id: 'm2', studentId: 's1', state: 'sent', sentAtMs: sentAt },
    { id: 'm3', studentId: 's2', state: 'failed', sentAtMs: null },
    { id: 'm4', studentId: 's2', state: 'cancelled' },
  ];
  const jordan = { studentId: 's1', name: 'Avery, Jordan' };
  const sam = { studentId: 's2', name: 'Rivera, Sam' };
  const one = sendConfirm({ cards: [jordan], textMode: 'live', messages, timeZone: 'America/Chicago' });
  assert.deepEqual(one.already, ['A text went to this family on Mon, Dec 7.'], 'the latest one, as a weekday and a date');
  assert.equal(one.lines[1], 'A text went to this family on Mon, Dec 7.');
  assert.match(one.lines.at(-1), /reaches real families/);
  const two = sendConfirm({ cards: [sam, jordan], textMode: 'live', messages, timeZone: 'America/Chicago' });
  assert.deepEqual(two.already, ['A text went to the family of Avery, Jordan on Mon, Dec 7.'], 'a text that failed or was cancelled did not go');
  assert.deepEqual(sendConfirm({ cards: [sam], textMode: 'live', messages }).already, []);
  // The day is the district's, not UTC's: 03:30 UTC on Dec 8 is the evening of Dec 7 in Chicago.
  assert.equal(model.textDay(Date.parse('2026-12-08T03:30:00Z'), 'America/Chicago'), 'Mon, Dec 7');
  assert.equal(model.textDay(Date.parse('2026-12-08T03:30:00Z'), 'Mars/Olympus').length > 0, true, 'an unknown zone still says a day');
  assert.equal(model.textDay(null), '');
  // Many families: the first six by name, the rest counted.
  const many = Array.from({ length: 9 }, (_, index) => ({ studentId: `x${index}`, name: `Student ${index}` }));
  const all = sendConfirm({ cards: many, textMode: 'live', messages: many.map((card) => ({ studentId: card.studentId, state: 'sent', sentAtMs: sentAt })), timeZone: 'America/Chicago' });
  assert.equal(all.already.length, 7);
  assert.match(all.already.at(-1), /also went to 3 more of these families/);
  // Wired: the confirm is built with the texts on the screen and the district's time zone.
  assert.match(region(screen, 'mm-outreach__send', 'mm-outreach__recent'), /sendConfirm\(\{ cards: sendable, textMode, classLabel, messages, timeZone: listTimeZone \}\)/);
});

// Timers, visibility and the calls made, for the polling: a clock the test moves.
const fakePage = () => {
  const page = { now: 0, visibleNow: true, timers: [], listeners: [], polls: [] };
  const next = () => page.timers.filter((timer) => !timer.cleared && !timer.ran).sort((left, right) => left.at - right.at)[0];
  return Object.assign(page, {
    options: (poll = async () => {}) => ({
      poll: async () => { page.polls.push(page.now); await poll(); },
      visible: () => page.visibleNow,
      onVisibility: (listener) => { page.listeners.push(listener); return () => { page.listeners = page.listeners.filter((entry) => entry !== listener); }; },
      setTimer: (run, ms) => { const timer = { run, at: page.now + ms }; page.timers.push(timer); return timer; },
      clearTimer: (timer) => { timer.cleared = true; },
    }),
    pending: () => page.timers.filter((timer) => !timer.cleared && !timer.ran).length,
    // Move the clock, running each timer when its time comes.
    advance: async (ms) => {
      const until = page.now + ms;
      for (let timer = next(); timer && timer.at <= until; timer = next()) {
        page.now = timer.at;
        timer.ran = true;
        // eslint-disable-next-line no-await-in-loop
        await timer.run();
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => { setImmediate(resolve); });
      }
      page.now = until;
    },
    show: async (visible) => { page.visibleNow = visible; page.listeners.forEach((listener) => listener()); await new Promise((resolve) => { setImmediate(resolve); }); },
  });
};

test('F7: while a text is on its way the screen looks again after 5 s, then 15 s, then every 60 s, and never while hidden', async () => {
  assert.deepEqual([0, 1, 2, 3, 50].map((looks) => model.pollDelay(looks)), [5000, 15000, 60000, 60000, 60000]);
  const page = fakePage();
  const stop = model.startOutreachPolling(page.options());
  await page.advance(4999);
  assert.deepEqual(page.polls, []);
  await page.advance(5 * 60 * 1000);
  assert.deepEqual(page.polls.slice(0, 5), [5000, 20000, 80000, 140000, 200000]);
  assert.ok(page.polls.length <= 7, 'a minute apart from then on: about 6 looks in 5 minutes, where every 5 seconds was 60');
  // Hidden: no look, and no timer left running.
  const before = page.polls.length;
  await page.show(false);
  assert.equal(page.pending(), 0);
  await page.advance(30 * 60 * 1000);
  assert.equal(page.polls.length, before, 'a hidden tab asks nothing');
  // Shown again: one look at once, then 5 s, 15 s, 60 s from the start.
  await page.show(true);
  assert.equal(page.polls.length, before + 1);
  const shownAt = page.now;
  await page.advance(21000);
  assert.deepEqual(page.polls.slice(before + 1).map((at) => at - shownAt), [5000, 20000]);
  // Stopped: nothing more, ever, and the page is no longer listened to.
  stop();
  const after = page.polls.length;
  await page.advance(10 * 60 * 1000);
  await page.show(true);
  assert.deepEqual([page.polls.length, page.pending(), page.listeners.length], [after, 0, 0]);
  // Started on a hidden page: nothing until it is shown. A look that fails does not end the looking.
  const hidden = fakePage();
  hidden.visibleNow = false;
  model.startOutreachPolling(hidden.options(async () => { throw new Error('offline'); }));
  await hidden.advance(60000);
  assert.deepEqual(hidden.polls, []);
  await hidden.show(true);
  await hidden.advance(5000);
  assert.equal(hidden.polls.length, 2);
});

test('F7: the screen polls only while a text is on its way, and each look asks for those texts only', () => {
  const messages = [{ id: 'a', state: 'sent' }, { id: 'b', state: 'queued' }, { id: 'c', state: 'sending' }, { id: 'd', state: 'unknown' }, { id: 'e', state: 'queued', expired: true }, { id: 'f', state: 'failed' }];
  assert.deepEqual(model.messagesToWatch(messages), ['b', 'c']);
  assert.equal(model.inFlightKey(messages), 'b:queued,c:sending');
  // Nothing on its way: nothing to watch, so the screen starts no timer.
  assert.equal(model.inFlightKey(messages.filter((message) => !['b', 'c'].includes(message.id))), '');
  assert.deepEqual(model.messagesToWatch([]), []);
  // An answer replaces only the texts it is about.
  assert.deepEqual(model.mergeMessages(messages, [{ id: 'b', state: 'sent' }, { id: 'zz', state: 'queued' }]).map((message) => `${message.id}:${message.state}`), ['a:sent', 'b:sent', 'c:sending', 'd:unknown', 'e:queued', 'f:failed']);

  // Wired. No fixed interval anywhere.
  assert.doesNotMatch(screen, /setInterval/);
  const effect = region(screen, 'const watching = inFlightKey(messages);', 'const draftRequest');
  assert.match(effect, /if \(!watching\) return undefined;/, 'nothing on its way: no timer');
  assert.ok(effect.indexOf('if (!watching) return undefined;') < effect.indexOf('startOutreachPolling({'));
  assert.match(effect, /return startOutreachPolling\(\{/, 'and it is stopped when the effect is');
  assert.match(effect, /visible: \(\) => document\.visibilityState === 'visible'/);
  assert.match(effect, /document\.addEventListener\('visibilitychange', listener\); return \(\) => document\.removeEventListener\('visibilitychange', listener\);/);
  assert.match(effect, /\}, \[watching, lookAgain\]\);/);
  // Each look: the watched texts by id, never `open` (which reads the teacher's whole list).
  const look = region(screen, 'const lookAgain = useCallback', 'const lookAgainRef');
  assert.match(look, /const messageIds = messagesToWatch\(messagesRef\.current\);\s*if \(!messageIds\.length\) return;/);
  assert.match(look, /\.messageStates\(\{ messageIds \}\)/);
  assert.doesNotMatch(look, /\.open\(/);
  assert.match(read('src/platform/teacher/familyOutreachStore.js'), /export const messageStates = \(\{ messageIds \}\) => outreach\('messages', \{ messageIds \}\);/);
});

test('F7: a student the server could not draft for is counted apart from one who is not in the class', () => {
  const answer = { purpose: 'plan', drafts: [
    { studentId: 's1', status: 'drafted', firstName: 'Jordan', drafts: { text: { subject: 'S', body: 'T' }, email: { subject: 'S', body: 'E' } } },
    { studentId: 's2', status: 'failed' },
    { studentId: 's9', status: 'notInClass' },
  ] };
  const { cards, skipped, failed } = cardsFromDrafts(answer, outreachRoster(STUDENTS, 'c1'));
  assert.deepEqual([cards.length, skipped, failed], [1, 1, 1]);
  assert.match(region(screen, 'const draft = useCallback', 'const autoDrafted'), /could not be drafted just now/);
});

test('F4: the screen says "due dates", and shows the teacher the reason there is no plan as the server words it', () => {
  assert.doesNotMatch(screen, /the day each (step )?closes/);
  assert.match(screen, /next steps, with their due dates/);
  // The server's sentence is the teacher's own (familyOutreach.mjs TEACHER_PLAN_REASONS); the screen adds nothing to it.
  assert.equal(planLine({ available: false, reason: 'This class is not linked to the gradebook yet, so there is no plan to add.' }), 'This class is not linked to the gradebook yet, so there is no plan to add.');
});
