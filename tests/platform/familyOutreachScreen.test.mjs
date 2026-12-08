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
  assert.deepEqual(bodyCheck(' Hello. \r\n', 480), { length: 6, maxLength: 480, empty: false, over: false, count: '6 of 480', warning: '' });
  assert.equal(bodyCheck('x'.repeat(481), 480).over, true);
  assert.equal(bodyCheck('   ', 480).empty, true);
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
  const effect = region(screen, "import('../../platform/teacher/familyMessageBridge.js')", 'const inFlight');
  assert.match(effect, /undo = installFamilyMessageBridge\(createFamilyMessageBridge\(/);
  assert.match(effect, /return \(\) => \{ closed = true; undo\(\); \};/);
});

test('Parent Contact offers it as its own lazy view, and another screen can open it on one student', () => {
  assert.match(center, /const FamilyMessageCreator = lazy\(\(\) => import\('\.\/FamilyMessageCreator\.jsx'\)\)/);
  assert.match(center, /\['message', 'Message a family'\]/);
  assert.match(center, /if \(sourceAction\.intent === 'message'\) setView\('message'\)/);
  const view = region(center, "if (view === 'message')", "if (view === 'failureNotices')");
  assert.match(view, /<FamilyMessageCreator [^>]*classes=\{classes\} students=\{students\}/);
  assert.match(view, /initialStudentIds=\{sourceAction\?\.intent === 'message' \? \[String\(sourceAction\.studentId\)\] : null\}/);
});
