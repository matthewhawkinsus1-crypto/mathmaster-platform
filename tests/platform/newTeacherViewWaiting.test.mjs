// THE NEW TEACHER VIEW: WHAT WAITS FOR THE TEACHER, AND WHAT MAY BE SAID OF IT
// (re-review of the stack with the switch on, 2026-12-08).
//
// Each test is a behaviour the re-review found broken; each fails on the code
// as it was (the pull request says which were run against it). Everything here
// is the new view's: nothing in it is reached with the switch off.
import test from 'node:test';
import assert from 'node:assert/strict';
import { queryFirestore } from './helpers/queryFirestore.mjs';
import { buildHomeJobs, buildNeedsYou, gradingWaiting, needsYouEmptyLine, NEEDS_YOU_KIND } from '../../src/platform/teacher/nextView/homeModel.js';
import { TEACHER_PLACES, placeForTab, tabLabel } from '../../src/platform/teacher/nextView/teacherPlaces.js';
import { saveNewTeacherView, startingNewTeacherView } from '../../src/platform/teacher/nextView/teacherViewPreference.js';
import { waitingQuestionsReport } from '../../src/platform/supports/waitingQuestions.js';

const TEACHER = 'teacher@school.test';
const CLASSES = [{ classId: 'c3', name: 'Algebra II — Period 3', period: 'Period 3' }];
const STUDENTS = [{ id: 's1', classId: 'c3', firstName: 'Avery', lastName: 'Adler' }, { id: 's2', classId: 'c3', firstName: 'Blake', lastName: 'Byrne' }];
const mine = (row) => ({ authorizedTeacherEmails: [TEACHER], classId: 'c3', ...row });
const NONE_ASKED = waitingQuestionsReport({ arrived: true, count: 0 });
const day = { inSession: [], next: null };

// An open review from October, then a week of attendance marks: more than the live list's 750.
const school = () => ({
  studentSupportEvents: [
    mine({ id: 'mark-old', kind: 'integrityReview', stage: 'teacherConfirmed', studentId: 's1', assignmentId: 'a1', assignmentTitle: 'Lesson 3', createdAt: '2026-10-02T15:00:00.000Z' }),
    mine({ id: 'mark-closed', kind: 'integrityReview', stage: 'teacherConfirmed', studentId: 's2', assignmentId: 'a1', createdAt: '2026-10-03T15:00:00.000Z' }),
    mine({ id: 'dismissal', kind: 'signalDismissed', stage: 'dismissed', studentId: 's2', assignmentId: 'a1', createdAt: '2026-10-04T15:00:00.000Z' }),
    mine({ id: 'owed-old', kind: 'parentFollowUp', stage: 'actionTaken', studentId: 's2', createdAt: '2026-10-05T15:00:00.000Z' }),
    ...Array.from({ length: 800 }, (_, index) => mine({ id: `att-${index}`, kind: 'liveAttendance', studentId: 's1', createdAt: `2026-12-0${1 + (index % 7)}T10:${String(index % 60).padStart(2, '0')}:00.000Z` })),
    { id: 'someone-elses', authorizedTeacherEmails: ['other@school.test'], kind: 'integrityReview', stage: 'teacherConfirmed', studentId: 's9', assignmentId: 'a9', createdAt: '2026-12-01T10:00:00.000Z' },
  ],
  parentContactLogs: [
    mine({ id: 'call-1', recordType: 'contact', studentId: 's1', occurredAt: '2026-11-01T15:00:00.000Z', followUpDate: '2026-11-15' }),
    mine({ id: 'call-2', recordType: 'contact', studentId: 's2', occurredAt: '2026-11-02T15:00:00.000Z', followUpDate: '2026-11-16' }),
    mine({ id: 'done-2', recordType: 'followUpResolution', parentContactId: 'call-2', studentId: 's2', occurredAt: '2026-11-17T15:00:00.000Z', followUpDate: null }),
    mine({ id: 'call-3', recordType: 'contact', studentId: 's1', occurredAt: '2026-11-03T15:00:00.000Z', followUpDate: null }),
  ],
});

const homeFrom = (waiting, extra = {}) => {
  const needsYou = buildNeedsYou({ supportEvents: waiting.events, parentContacts: waiting.contacts, students: STUDENTS, classes: CLASSES });
  const said = { needsYou, questions: NONE_ASKED, reviews: waiting.status, reviewsComplete: waiting.eventsComplete, followUpsComplete: waiting.complete, ...extra };
  const jobs = buildHomeJobs({ day, ...said });
  const grading = gradingWaiting(said);
  return { needsYou, grading, card: (id) => jobs.find((job) => job.id === id), empty: needsYouEmptyLine({ needsYou, grading, academicCoverage: true, followUpsComplete: waiting.complete }) };
};

test('findings 3 and 10: an open integrity review older than the live list is read by its own query, with a limit and an honest "N+"', async () => {
  const { readWaiting, WAITING_EVENTS_LIMIT, WAITING_EVENT_KINDS } = await import('../../src/platform/teacher/nextView/waitingReads.js');
  const { waitingSources } = await import('../../src/platform/teacher/nextView/waitingModel.js');
  const data = school();
  // What the live list holds: the newest 750 events of every kind. The October review is not among them.
  const live = [...data.studentSupportEvents].filter((row) => row.authorizedTeacherEmails.includes(TEACHER)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 750);
  assert.equal(live.some((row) => row.id === 'mark-old'), false);
  assert.equal(buildNeedsYou({ supportEvents: live, students: STUDENTS, classes: CLASSES }).length, 0, 'counted from the live list, the review does not exist');

  const fs = queryFirestore(data);
  const read = await readWaiting({ db: {}, teacherEmail: ` ${TEACHER.toUpperCase()} `, fs });
  const home = homeFrom(waitingSources({ read: { status: 'ready', ...read }, liveEvents: live }));
  assert.deepEqual(home.needsYou.filter((row) => row.kind === NEEDS_YOU_KIND.INTEGRITY).map((row) => row.target), [{ assignmentId: 'a1', classId: 'c3', studentId: 's1' }]);
  assert.match(home.card('grading').line, /^1 integrity review/);
  assert.equal(home.card('grading').count, 1);

  // The query: this teacher's, the kinds that open or close a review or a follow-up, newest first, capped.
  const events = fs.queries.find((query) => query.name === 'studentSupportEvents');
  assert.deepEqual(events.constraints.find((entry) => entry.op === 'in').value, [...WAITING_EVENT_KINDS]);
  assert.equal(WAITING_EVENT_KINDS.includes('liveAttendance'), false, 'attendance marks are not read');
  assert.deepEqual(events.constraints.find((entry) => entry.kind === 'orderBy'), { kind: 'orderBy', field: 'createdAt', direction: 'desc' });
  assert.equal(events.constraints.find((entry) => entry.kind === 'limit').count, WAITING_EVENTS_LIMIT);
  assert.equal(read.events.length, 4);
  assert.equal(read.events.some((row) => row.id === 'someone-elses'), false);
  assert.equal(read.eventsComplete, true);

  // Cut at the limit: "N+", and none found is not "none".
  const cut = homeFrom(waitingSources({ read: { status: 'ready', ...read, eventsComplete: false } }));
  assert.match(cut.card('grading').line, /^1\+ integrity review/);
  const cutEmpty = homeFrom(waitingSources({ read: { status: 'ready', events: [], contacts: [], eventsComplete: false, contactsComplete: true } }));
  assert.doesNotMatch(cutEmpty.card('grading').line, /Nothing waiting/);
  assert.doesNotMatch(cutEmpty.empty, /Nothing is waiting|No integrity review, family follow-up/);

  // The index the events query needs is declared.
  const { readFileSync } = await import('node:fs');
  const indexes = JSON.parse(readFileSync(new URL('../../firestore.indexes.json', import.meta.url), 'utf8')).indexes;
  const declared = (group, fields) => indexes.some((index) => index.collectionGroup === group
    && JSON.stringify(index.fields.map((field) => [field.fieldPath, field.arrayConfig || field.order])) === JSON.stringify(fields));
  assert.ok(declared('studentSupportEvents', [['authorizedTeacherEmails', 'CONTAINS'], ['kind', 'ASCENDING'], ['createdAt', 'DESCENDING']]));
  assert.ok(declared('parentContactLogs', [['authorizedTeacherEmails', 'CONTAINS'], ['followUpDate', 'DESCENDING']]));
  assert.ok(declared('parentContactLogs', [['authorizedTeacherEmails', 'CONTAINS'], ['recordType', 'ASCENDING']]), 'the records that complete a follow-up');
});

test('findings 1 and 7: Home counts the family follow-ups Families → Contact lists, a date on a Parent Contact record and an old one alike', async () => {
  const { readWaiting } = await import('../../src/platform/teacher/nextView/waitingReads.js');
  const { openFollowUps, waitingSources } = await import('../../src/platform/teacher/nextView/waitingModel.js');
  const read = await readWaiting({ db: {}, teacherEmail: TEACHER, fs: queryFirestore(school()) });
  const waiting = waitingSources({ read: { status: 'ready', ...read } });
  assert.deepEqual(read.contacts.map((row) => [row.id, row.followUpCompleted]), [['call-2', true], ['call-1', false]], 'only records with a date, each with whether it was completed');

  // The rule: the Action Center's open parent follow-ups. One dated on a contact (call-1), one raised in October (owed-old).
  const owed = openFollowUps({ events: waiting.events, contacts: waiting.contacts, students: STUDENTS, classes: CLASSES });
  assert.deepEqual(owed.map((item) => item.sourceId).sort(), ['call-1', 'owed-old']);
  const home = homeFrom(waiting);
  assert.equal(home.needsYou.filter((row) => row.kind === NEEDS_YOU_KIND.FAMILY).length, owed.length, 'Home and Families → Contact count with one rule');
  assert.equal(home.card('families').line, '2 follow-ups');
  assert.equal(home.card('families').count, 2);

  // The sentence names family follow-ups only because they were read: with the dated one unread it was false.
  const nothing = homeFrom(waitingSources({ read: { status: 'ready', events: [], contacts: [], eventsComplete: true, contactsComplete: true } }));
  assert.equal(nothing.empty, 'Nothing is waiting for you.');
  const dated = homeFrom(waitingSources({ read: { status: 'ready', events: [], contacts: read.contacts, eventsComplete: true, contactsComplete: true } }));
  assert.equal(dated.empty, null, 'a dated follow-up is a row, so nothing is said to be clear');
  assert.equal(dated.card('families').line, '1 follow-up');
  const cut = homeFrom(waitingSources({ read: { status: 'ready', events: [], contacts: read.contacts, eventsComplete: true, contactsComplete: false } }));
  assert.equal(cut.card('families').line, '1+ follow-up');
});

test('findings 2 and 3: the Grading card opens To review, with something waiting or with nothing, and the tab is named "To review"', () => {
  const card = (needsYou) => buildHomeJobs({ day, needsYou, questions: NONE_ASKED }).find((job) => job.id === 'grading');
  assert.deepEqual(card([]).target, { tab: 'actionCenter', allClasses: true });
  assert.deepEqual(card([{ kind: NEEDS_YOU_KIND.INTEGRITY }]).target, { tab: 'actionCenter', allClasses: true });
  assert.equal(tabLabel('actionCenter'), 'To review');
  assert.equal(placeForTab('actionCenter').id, 'grading', 'the card is Grading\'s, and so is the screen it opens');
  assert.equal(TEACHER_PLACES.flatMap((place) => place.tabs).some((entry) => entry.label === 'To do'), false);
});

test('finding 9: an answer from the device\'s cache is not an answer: nothing is said to be clear before the server has confirmed it', async () => {
  const { confirmedQuestions, waitingSources } = await import('../../src/platform/teacher/nextView/waitingModel.js');
  const { readWaiting, readWaitingQuestionCount } = await import('../../src/platform/teacher/nextView/waitingReads.js');
  // The questions panel's first list (it may be the cache's) says none wait.
  const cached = waitingQuestionsReport({ arrived: true, count: 0 });
  const unconfirmed = gradingWaiting({ needsYou: [], questions: confirmedQuestions(cached, { status: 'loading' }) });
  assert.equal(unconfirmed.status, 'loading');
  assert.equal(unconfirmed.nothingWaiting, false);
  assert.doesNotMatch(unconfirmed.line, /Nothing waiting/);
  const confirmed = gradingWaiting({ needsYou: [], questions: confirmedQuestions(cached, { status: 'ready', count: 0 }) });
  assert.equal(confirmed.line, 'Nothing waiting');
  // After the confirmation the live list is the newer of the two.
  assert.equal(confirmedQuestions(waitingQuestionsReport({ arrived: true, count: 2 }), { status: 'ready', count: 0 }).count, 2);
  assert.equal(confirmedQuestions(cached, { status: 'failed' }).status, 'failed');
  assert.equal(confirmedQuestions(null, { status: 'ready', count: 0 }).status, 'loading');
  // The server's own count: this teacher's open questions, capped as the panel's list is.
  const asked = queryFirestore({ askTeacherQuestions: [
    { id: 'q1', teacherEmail: TEACHER, status: 'open' }, { id: 'q2', teacherEmail: TEACHER, status: 'open' },
    { id: 'q3', teacherEmail: TEACHER, status: 'answered' }, { id: 'q4', teacherEmail: 'other@school.test', status: 'open' },
  ] });
  assert.equal(await readWaitingQuestionCount({ db: {}, teacherEmail: TEACHER, fs: asked }), 2);
  await assert.rejects(() => readWaitingQuestionCount({ db: {}, teacherEmail: '', fs: asked }), /signed-in teacher/, 'no teacher: a failure at once, not a wait');
  await assert.rejects(() => readWaitingQuestionCount({ db: {}, teacherEmail: TEACHER, fs: queryFirestore({}, { offline: true }) }), /from server/);
  // It is the panel's own query (written again so the panel's store stays out of a file of its own on a student's page).
  const { readFileSync } = await import('node:fs');
  const store = readFileSync(new URL('../../src/platform/supports/askTeacherStore.js', import.meta.url), 'utf8');
  assert.match(store, /collection\(db, TEACHER_QUESTION_COLLECTION\),\s*where\('teacherEmail', '==', teacherEmail\),\s*where\('status', '==', QUESTION_STATUS\.OPEN\),\s*limit\(TEACHER_QUESTIONS_SHOWN\),/);
  assert.deepEqual(asked.queries[0].constraints.map((entry) => [entry.kind, entry.field || entry.count, entry.op || '']), [['where', 'teacherEmail', '=='], ['where', 'status', '=='], ['limit', 100, '']]);

  // The reviews and follow-ups: while the server has not answered, the live list (perhaps the cache's) counts for nothing.
  const waiting = waitingSources({ read: { status: 'loading' }, liveEvents: [], liveContacts: [] });
  assert.equal(waiting.status, 'loading');
  assert.equal(waiting.complete, false);
  assert.doesNotMatch(homeFrom(waiting).card('grading').line, /Nothing waiting/);
  // The read asks the server and nothing else: with no connection it fails, it does not answer from a cache.
  const offline = queryFirestore(school(), { offline: true });
  await assert.rejects(() => readWaiting({ db: {}, teacherEmail: TEACHER, fs: offline }), /from server/);
  await assert.rejects(() => readWaiting({ db: {}, teacherEmail: '', fs: offline }), /signed-in teacher/);
  const failed = homeFrom(waitingSources({ read: { status: 'failed' } }));
  assert.equal(failed.card('grading').line, 'Reviews could not be read');
  assert.equal(failed.card('families').line, 'Follow-ups could not be read');
});

test('Home counts the questions live with the panel\'s own query, and says of them what the panel would', async () => {
  const { WAITING, questionsReport } = await import('../../src/platform/teacher/nextView/waitingModel.js');
  const { watchWaitingQuestions, readWaitingQuestionCount } = await import('../../src/platform/teacher/nextView/waitingReads.js');
  const { WAITING: PANELS } = await import('../../src/platform/supports/waitingQuestions.js');
  assert.deepEqual(WAITING, PANELS);
  for (const count of [0, 1, 99, 100]) assert.deepEqual(questionsReport({ count, shown: 100 }), waitingQuestionsReport({ arrived: true, count }));
  assert.deepEqual(questionsReport(), waitingQuestionsReport({ unavailable: true }));

  const questions = [{ id: 'q1', teacherEmail: 'other@school.test', status: 'open' }];
  const fs = queryFirestore({ askTeacherQuestions: questions });
  const said = [];
  const stop = watchWaitingQuestions({ db: {}, teacherEmail: TEACHER, onReport: (report) => said.push(report), fs });
  await new Promise(setImmediate);
  assert.deepEqual(said, [{ status: 'ready', count: 0, more: false }], 'another teacher\'s question is not counted');
  questions.push({ id: 'q2', teacherEmail: TEACHER, status: 'open' });
  await fs.changed();
  assert.equal(said.at(-1).count, 1, 'one that arrives while Home is open');
  await readWaitingQuestionCount({ db: {}, teacherEmail: TEACHER, fs });
  assert.deepEqual(fs.queries[0], fs.queries.at(-1), 'one query, so Firestore reads it once for all who listen');
  fs.state.offline = true;
  await fs.changed();
  assert.equal(said.at(-1).status, 'failed', 'never "none"');
  stop();
  assert.equal(fs.listening(), 0);
  assert.equal(typeof watchWaitingQuestions({ db: {}, teacherEmail: '', onReport: () => assert.fail('no teacher: nothing to count'), fs }), 'function');
});

test('finding 11: a read that is only slow says "still loading"; "could not be read" is said only of a read that failed', async () => {
  const { WAITING_SLOW_MS, waitingWord, waitingSources } = await import('../../src/platform/teacher/nextView/waitingModel.js');
  assert.equal(WAITING_SLOW_MS, 12000);
  assert.deepEqual([waitingWord('loading', false), waitingWord('loading', true), waitingWord('ready', true), waitingWord('failed', true)], ['Checking…', 'Still loading…', '', '']);
  const slowHome = homeFrom(waitingSources({ read: { status: 'loading' } }), { slow: true, questions: { status: 'loading' }, questionsSlow: true });
  assert.equal(slowHome.grading.status, 'loading', 'twelve seconds do not make a failure');
  assert.equal(slowHome.card('grading').line, 'Reviews: still loading… · Questions: still loading…');
  assert.equal(slowHome.card('families').line, 'Still loading…');
  assert.doesNotMatch(`${slowHome.card('grading').line} ${slowHome.card('families').line}`, /could not be read/);
  const early = homeFrom(waitingSources({ read: { status: 'loading' } }));
  assert.equal(early.card('grading').line, 'Checking reviews…');

  // The hook that watches the clock: it reports the wait, and leaves the status alone.
  const { startRerenderingLoader, RERENDERING_SHIM } = await import('./helpers/rerenderingComponent.mjs');
  const loader = await startRerenderingLoader();
  try {
    const useWaitedTooLong = (await loader.ssrLoadModule('/src/components/teacher/next/useWaitedTooLong.js')).default;
    const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
    const Probe = ({ status }) => ({ type: 'probe', props: { slow: useWaitedTooLong(status, 20), status } });
    const view = mount(Probe, { status: 'loading' });
    assert.equal(view.output.props.slow, false);
    await new Promise((resolve) => setTimeout(resolve, 60));
    assert.deepEqual(view.output.props, { slow: true, status: 'loading' });
  } finally {
    await loader.close();
  }
});

test('?classic=1 is taken out of the address once it has been applied, so the next reload keeps the teacher\'s choice', async () => {
  const { withoutClassic } = await import('../../src/platform/teacher/nextView/teacherViewPreference.js');
  assert.deepEqual(['?classic=1', '?classic', '?tab=grades&classic=1', '?classic=1&tab=grades', '?a=1&classic=true&b=2', '?tab=grades', ''].map(withoutClassic),
    ['', '', '?tab=grades', '?tab=grades', '?a=1&b=2', '?tab=grades', '']);
  const map = new Map();
  const storage = { getItem: (key) => (map.has(key) ? map.get(key) : null), setItem: (key, value) => map.set(key, value), removeItem: (key) => map.delete(key) };
  // The address bar, as the browser holds it.
  const address = { search: '?classic=1&tab=grades' };
  const start = (uid) => startingNewTeacherView(uid, { search: address.search, storage, replace: (next) => { address.search = next; } });
  saveNewTeacherView('teacher-a', true, storage);
  assert.equal(start(''), false, 'before the teacher is known: classic, and the parameter stays');
  assert.equal(address.search, '?classic=1&tab=grades');
  assert.equal(start('teacher-a'), false);
  assert.equal(address.search, '?tab=grades', 'applied: gone from the address');
  // The teacher turns the new view on again and reloads: it stays on.
  saveNewTeacherView('teacher-a', true, storage);
  assert.equal(start('teacher-a'), true);
});
