// REMOVING SEVERAL LESSONS FROM TEAMS IN ONE ACTION (the owner, 2026-12-02:
// "The delete should allow multiple to be selected first then able to remove
// many at 1 time"), and showing the change before the server answers without
// ever leaving the screen different from what the server holds.
//
// The server side is pure (functions/shared/teamsSyncServer.mjs), as is every
// word the screen shows (teamsSyncPanelModel.js); both are tested directly.
// The callable and the screen are pinned by region.

import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TEAMS_REMOVAL_BATCH_MAX,
  TEAMS_SYNC_LIMITS,
  TeamsSyncInputError,
  applyTeamsRemovalBatch,
  applyTeamsRemovalRequest,
  isTeamsRemovalBatch,
  normalizeTeamsRemovalBatchRequest,
  normalizeTeamsRemovalRequest,
} from '../../functions/shared/teamsSyncServer.mjs';
import {
  applyPendingTeamsOps,
  describeRemovalBatchFailure,
  describeRemovalBatchResult,
  describeTeamsRemovals,
  filterRemovalChoices,
  removableTeamsTargets,
  removalBatchConfirmation,
} from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';

const CLASS = 'c-alg1-p1';
const key = (lesson, part) => `${CLASS}__${lesson}__${part}`;
const WHO = { by: 'teacher@school.example', at: '2026-12-02T15:00:00.000Z' };

// ------------------------------------------------------------------ the server

test('a request for several lessons is told apart, checked, and limited', () => {
  assert.equal(isTeamsRemovalBatch({ targetKeys: [] }), true);
  assert.equal(isTeamsRemovalBatch({ targetKey: key('a', 'dol') }), false, 'one lesson, as the screen sent before, is still one lesson');
  assert.deepEqual(
    normalizeTeamsRemovalBatchRequest({ action: 'remove', targetKeys: [key('a', 'dol'), ` ${key('a', 'dol')} `, key('b', 'warmup')] }),
    { action: 'remove', targetKeys: [key('a', 'dol'), key('b', 'warmup')] },
    'a lesson named twice is one lesson',
  );
  assert.equal(normalizeTeamsRemovalBatchRequest({ action: 'restore', targetKeys: [key('a', 'dol')] }).action, 'restore');
  const refused = (input, words) => assert.throws(() => normalizeTeamsRemovalBatchRequest(input), (error) => error instanceof TeamsSyncInputError && words.test(error.message));
  refused({ action: 'remove', targetKeys: [] }, /at least one lesson/);
  refused({ action: 'delete', targetKeys: [key('a', 'dol')] }, /remove, confirm or restore/);
  refused({ action: 'confirm', targetKeys: [key('a', 'dol')], confirmGradeCount: 3 }, /one lesson at a time/);
  refused({ action: 'remove', targetKeys: Array.from({ length: TEAMS_REMOVAL_BATCH_MAX + 1 }, (_, index) => key(`l${index}`, 'dol')) }, new RegExp(`at most ${TEAMS_REMOVAL_BATCH_MAX}`));
});

test('several lessons are removed in one request, each recorded exactly as a single removal is', () => {
  const keys = [key('a', 'warmup'), key('a', 'dol'), key('b', 'practice')];
  const existing = { [key('z', 'dol')]: { requestedAt: '2026-11-20T10:00:00.000Z', requestedBy: 'teacher@school.example', confirmedGradeCount: 4 } };
  const { removals, results } = applyTeamsRemovalBatch(existing, { action: 'remove', targetKeys: keys }, CLASS, WHO);
  assert.deepEqual(results, keys.map((targetKey) => ({ targetKey, ok: true })));
  // The same record, lesson by lesson, as three single requests.
  const oneByOne = keys.reduce((current, targetKey) => applyTeamsRemovalRequest(current, normalizeTeamsRemovalRequest({ action: 'remove', targetKey }, CLASS), WHO), existing);
  assert.deepEqual(removals, oneByOne);
  // Who asked and when is on every one: the audit trail a single removal leaves.
  keys.forEach((targetKey) => assert.deepEqual(removals[targetKey], { requestedAt: WHO.at, requestedBy: WHO.by }));
  assert.deepEqual(removals[key('z', 'dol')], existing[key('z', 'dol')], 'a lesson removed earlier is untouched');
  assert.deepEqual(existing, { [key('z', 'dol')]: existing[key('z', 'dol')] }, 'pure: the stored map is not changed in place');
});

test('a lesson that cannot be taken does not stop the others, and the answer says which and why', () => {
  const keys = [key('a', 'warmup'), 'c-other-class__a__dol', key('b', 'practice'), 'not a key!'];
  const { removals, results } = applyTeamsRemovalBatch({}, { action: 'remove', targetKeys: keys }, CLASS, WHO);
  assert.deepEqual(results.map((result) => result.ok), [true, false, true, false]);
  assert.match(results[1].error, /does not belong to this class/);
  assert.match(results[3].error, /does not belong to this class/);
  assert.deepEqual(Object.keys(removals).sort(), [key('a', 'warmup'), key('b', 'practice')].sort(), 'only the lessons taken are recorded');
});

test('the class\'s limit is kept one lesson at a time: those over it are refused by name', () => {
  const full = Object.fromEntries(Array.from({ length: TEAMS_SYNC_LIMITS.targetSectionPairs - 1 }, (_, index) => [key(`old${index}`, 'dol'), { requestedAt: '2026-11-01T00:00:00.000Z' }]));
  const { removals, results } = applyTeamsRemovalBatch(full, { action: 'remove', targetKeys: [key('a', 'dol'), key('b', 'dol'), key('old0', 'dol')] }, CLASS, WHO);
  assert.deepEqual(results.map((result) => result.ok), [true, false, true], 'one more fits; the next does not; one already removed is not counted again');
  assert.match(results[1].error, /Too many lessons are removed/);
  assert.equal(Object.keys(removals).length, TEAMS_SYNC_LIMITS.targetSectionPairs);
});

test('several lessons are sent to TEAMS again in one request', () => {
  const removed = { [key('a', 'dol')]: { requestedAt: WHO.at }, [key('b', 'dol')]: { requestedAt: WHO.at }, [key('c', 'dol')]: { requestedAt: WHO.at } };
  const { removals, results } = applyTeamsRemovalBatch(removed, { action: 'restore', targetKeys: [key('a', 'dol'), key('b', 'dol')] }, CLASS, WHO);
  assert.deepEqual(Object.keys(removals), [key('c', 'dol')]);
  assert.ok(results.every((result) => result.ok));
});

test('the callable takes several lessons in one transaction, as the teacher of record, and logs every one', () => {
  const callable = topLevelDeclaration(functionsBackendSource(), 'exports.setTeamsSyncRemoval');
  // The same authority as a single removal, before anything is read.
  assert.ok(callable.indexOf('await requireTeacher(request)') < callable.indexOf('gradeTransferClassAuthority(db, request, request.data?.classId)'));
  assert.ok(callable.indexOf('gradeTransferClassAuthority(') < callable.indexOf('module.isTeamsRemovalBatch(request.data)'), 'the class is authorized before either form is read');
  const batch = region(callable, 'if (module.isTeamsRemovalBatch(request.data)) {', 'const removalRequest =', 'the several-lessons form');
  assert.match(batch, /module\.normalizeTeamsRemovalBatchRequest\(request\.data \|\| \{\}\)/);
  assert.match(batch, /db\.runTransaction\(async \(transaction\) => \{[\s\S]*module\.applyTeamsRemovalBatch\(existing\.removals \|\| \{\}, batch, authority\.classId, \{\s*by: authority\.email, at: new Date\(\)\.toISOString\(\),/, 'applied to what is stored now, inside the transaction, with who and when');
  assert.match(batch, /if \(applied\.results\.some\(\(result\) => result\.ok\)\) \{[\s\S]*transaction\.update\(ref, \{ removals: teamsSyncPlain\(applied\.removals\) \}\);/, 'written only when a lesson was taken');
  assert.match(batch, /logger\.info\("TEAMS sync removal", \{[\s\S]*by: authority\.email, action: batch\.action,[\s\S]*targetKeys:[\s\S]*refused:/, 'the log names every lesson taken and every one refused');
  assert.match(batch, /return \{ classId: authority\.classId, removals: outcome\.removals, results: outcome\.results \};/);
  // One lesson, as an older screen still sends it, is handled as before.
  const single = callable.slice(callable.indexOf('const removalRequest ='));
  assert.match(single, /module\.normalizeTeamsRemovalRequest\(request\.data \|\| \{\}, authority\.classId\)/);
  assert.match(single, /return \{ classId: authority\.classId, removals \};/);
});

// ------------------------------------------------------------------ what the screen shows

const TARGETS = [
  { key: key('nth', 'classwork'), name: 'Nth Roots - Classwork' },
  { key: key('nth', 'dol'), name: 'Nth Roots - DOL' },
  { key: key('radicals', 'warmup'), name: 'Radicals - Warm-Up' },
  { key: key('slope', 'practice'), name: 'Slope - Practice' },
];
const item = (target) => ({ key: target.key, name: target.name });

test('a change is shown the moment it is made, marked as saving, without touching what the server said', () => {
  const server = {
    sections: [{ sectionRef: '15001/01' }],
    removals: { [TARGETS[3].key]: { requestedAt: '2026-11-18T10:00:00Z' } },
    lastStep: { at: '2026-11-18T12:00:00Z', removals: [{ targetKey: TARGETS[3].key, sectionRef: '15001/01', state: 'confirm', gradeCount: 6 }] },
  };
  const frozen = structuredClone(server);
  assert.equal(applyPendingTeamsOps(server, []), server, 'nothing waiting: the screen is the server\'s word');
  assert.equal(applyPendingTeamsOps(null, [{ kind: 'remove', targetKeys: ['x'] }]), null, 'nothing is shown before the class has been read');

  const removing = applyPendingTeamsOps(server, [{ kind: 'remove', targetKeys: [TARGETS[0].key, TARGETS[1].key], at: '2026-12-02T15:00:00Z' }]);
  assert.deepEqual(removableTeamsTargets(removing, TARGETS).map((target) => target.key), [TARGETS[2].key], 'they leave the checklist at once');
  const shown = describeTeamsRemovals(removing, TARGETS);
  assert.deepEqual(shown.map((entry) => [entry.lesson, entry.pending, entry.lines[0].text]), [
    ['Nth Roots - Classwork', true, 'Saving…'],
    ['Nth Roots - DOL', true, 'Saving…'],
    ['Slope - Practice', false, 'Has grades in TEAMS. Confirm below before it is removed.'],
  ]);
  assert.equal(shown[0].done, false, 'a lesson still being saved is never called removed');

  const restoring = applyPendingTeamsOps(server, [{ kind: 'restore', targetKeys: [TARGETS[3].key] }]);
  assert.deepEqual(describeTeamsRemovals(restoring, TARGETS), []);
  assert.equal(removableTeamsTargets(restoring, TARGETS).length, 4);

  const confirming = applyPendingTeamsOps(server, [{ kind: 'confirm', targetKey: TARGETS[3].key, confirmGradeCount: 6 }]);
  assert.equal(describeTeamsRemovals(confirming, TARGETS)[0].pending, true);

  // Several changes, oldest first: remove two, then send one of them again.
  const both = applyPendingTeamsOps(server, [
    { kind: 'remove', targetKeys: [TARGETS[0].key, TARGETS[1].key], at: '2026-12-02T15:00:00Z' },
    { kind: 'restore', targetKeys: [TARGETS[0].key] },
  ]);
  assert.deepEqual(Object.keys(both.removals).sort(), [TARGETS[1].key, TARGETS[3].key].sort());
  assert.deepEqual(server, frozen, 'what the server said is never changed in place');
});

test('when the change is dropped, the screen is exactly what the server holds', () => {
  const server = { sections: [{ sectionRef: '15001/01' }], removals: {}, lastStep: null };
  const op = { kind: 'remove', targetKeys: [TARGETS[0].key], at: '2026-12-02T15:00:00Z' };
  assert.equal(describeTeamsRemovals(applyPendingTeamsOps(server, [op]), TARGETS).length, 1);
  // The save failed: the change is dropped and nothing of it is left.
  assert.equal(applyPendingTeamsOps(server, []), server);
  assert.deepEqual(removableTeamsTargets(applyPendingTeamsOps(server, []), TARGETS).length, 4);
  // The save worked: the server's own record replaces the "Saving…" one.
  const answered = { ...server, removals: { [TARGETS[0].key]: { requestedAt: '2026-12-02T15:00:01Z', requestedBy: 'teacher@school.example' } } };
  const [settled] = describeTeamsRemovals(applyPendingTeamsOps(answered, []), TARGETS);
  assert.equal(settled.pending, false);
  assert.equal(settled.lines[0].text, 'Waiting for the next sync in your TEAMS tab.');
});

test('one question names every lesson before anything is removed', () => {
  const asked = removalBatchConfirmation(TARGETS.slice(0, 3).map(item), 'Algebra I - 1');
  assert.equal(asked.title, 'Remove 3 lessons from TEAMS for Algebra I - 1?');
  assert.deepEqual(asked.names, ['Nth Roots - Classwork', 'Nth Roots - DOL', 'Radicals - Warm-Up']);
  assert.equal(asked.confirmLabel, 'Yes, remove 3 from TEAMS');
  assert.match(asked.detail, /stay in MathMaster/);
  assert.match(asked.detail, /TEAMS's own Delete/);
  assert.equal(removalBatchConfirmation([item(TARGETS[0])]).title, 'Remove 1 lesson from TEAMS for this class?');
});

test('the answer says what was removed, and names each lesson that was not beside its reason', () => {
  const requested = TARGETS.slice(0, 3).map(item);
  const all = describeRemovalBatchResult({ requested, results: requested.map((entry) => ({ targetKey: entry.key, ok: true })) });
  assert.equal(all.tone, 'success');
  assert.match(all.text, /^3 lessons marked to remove from TEAMS\. They stay in MathMaster\./);
  assert.deepEqual(all.failed, []);
  assert.deepEqual(all.doneKeys, requested.map((entry) => entry.key));

  const some = describeRemovalBatchResult({ requested, results: [
    { targetKey: requested[0].key, ok: true },
    { targetKey: requested[1].key, ok: false, error: 'Too many lessons are removed from TEAMS for this class.' },
    { targetKey: requested[2].key, ok: true },
  ] });
  assert.equal(some.tone, 'warning');
  assert.match(some.text, /^2 lessons marked to remove from TEAMS\./);
  assert.match(some.text, /One was not removed: Nth Roots - DOL \(Too many lessons are removed from TEAMS for this class\.\)\. Still ticked below\.$/);
  assert.deepEqual(some.failed.map((entry) => entry.key), [requested[1].key], 'the screen ticks it again');

  const none = describeRemovalBatchResult({ requested, results: requested.map((entry) => ({ targetKey: entry.key, ok: false, error: 'That lesson does not belong to this class.' })) });
  assert.equal(none.tone, 'danger');
  assert.match(none.text, /^3 were not removed: /);
  assert.equal(none.failed.length, 3);

  // A lesson the answer does not mention is never taken as removed.
  const silent = describeRemovalBatchResult({ requested, results: [{ targetKey: requested[0].key, ok: true }] });
  assert.deepEqual(silent.doneKeys, [requested[0].key]);
  assert.deepEqual(silent.failed.map((entry) => entry.key), [requested[1].key, requested[2].key]);
  assert.match(silent.text, /The server did not answer for this lesson/);
  // An older server answers with no `results` at all: nothing is assumed.
  assert.equal(describeRemovalBatchResult({ requested, results: undefined }).failed.length, 3);

  const again = describeRemovalBatchResult({ action: 'restore', requested: [requested[0]], results: [{ targetKey: requested[0].key, ok: true }] });
  assert.equal(again.text, '1 lesson sent to TEAMS again. The extension creates its TEAMS assignment on its next sync.');
});

test('a save the server never answered says nothing was saved, and what to do', () => {
  const requested = TARGETS.slice(0, 2).map(item);
  const failure = describeRemovalBatchFailure({ requested, error: new Error('unavailable: The server could not be reached.') });
  assert.equal(failure.tone, 'danger');
  assert.equal(failure.text, 'Not saved: unavailable: The server could not be reached.. 2 lessons were not removed. Still ticked below: press Remove to try again.');
  assert.deepEqual(failure.failed.map((entry) => entry.key), requested.map((entry) => entry.key));
  assert.deepEqual(failure.doneKeys, []);
  assert.match(describeRemovalBatchFailure({ action: 'restore', requested: [requested[0]], error: new Error('offline') }).text, /Nth Roots - Classwork was not sent to TEAMS again\. Try again\.$/);
  assert.match(describeRemovalBatchFailure({ action: 'confirm', requested: [requested[0]], error: null }).text, /^Not saved: the server could not be reached\. Nth Roots - Classwork was not confirmed\./);
});

test('the checklist finds lessons by any words of the name', () => {
  const choices = TARGETS.map(item);
  assert.equal(filterRemovalChoices(choices, ''), choices);
  assert.deepEqual(filterRemovalChoices(choices, 'nth').map((choice) => choice.name), ['Nth Roots - Classwork', 'Nth Roots - DOL']);
  assert.deepEqual(filterRemovalChoices(choices, ' DOL  roots ').map((choice) => choice.name), ['Nth Roots - DOL']);
  assert.deepEqual(filterRemovalChoices(choices, 'quadratics'), []);
});

// ------------------------------------------------------------------ the screen's wiring

const card = () => executableSource(componentSource('src/components/teacher/TeamsSyncClassCard.jsx'));
const list = () => executableSource(componentSource('src/components/teacher/TeamsRemovalList.jsx'));

test('nothing is removed until the one question is answered, and all the ticked lessons go in one request', () => {
  const source = list();
  // The Remove button only asks.
  assert.match(source, /disabled=\{!chosen\.length\} onClick=\{\(\) => setAsking\(true\)\} data-teams-remove-many/);
  const dialog = region(source, '{question && (', '\n      )}', 'the question');
  assert.match(dialog, /<Dialog [^>]*onClose=\{\(\) => setAsking\(false\)\}[^>]*aria-labelledby=\{titleId\}/, 'the one accessible dialog: focus trapped, Escape cancels');
  assert.match(dialog, /question\.names\.map\(/, 'every lesson is named');
  assert.match(dialog, /onClick=\{\(\) => setAsking\(false\)\} data-autofocus>Cancel</, 'focus starts on the answer that changes nothing');
  assert.match(dialog, /onClick=\{\(\) => \{ setAsking\(false\); onRemove\(chosen\); \}\}/, 'only "Yes" removes, and it sends every ticked lesson together');
  assert.equal(source.match(/onRemove\(/g).length, 1, 'there is no other way to remove');
  // Only lessons still in the list are asked about.
  assert.match(source, /const chosen = useMemo\(\(\) => removable\.filter\(\(item\) => ticked\.has\(item\.key\)\), \[removable, ticked\]\);/);

  const change = region(card(), 'const changeRemovals = useCallback((change) => {', '}, [classId, inTurn, read]);', 'changeRemovals');
  assert.match(change, /await setTeamsSyncRemovals\(\{ classId, action: kind, targetKeys \}\)/, 'one request for all of them');
});

test('the server\'s answer replaces what was shown; a refusal or a failure is named, ticked again, and the class is read again', () => {
  const change = region(card(), 'const changeRemovals = useCallback((change) => {', '}, [classId, inTurn, read]);', 'changeRemovals');
  // Shown at once.
  assert.ok(change.indexOf('setPending((current) => [...current, op])') < change.indexOf('inTurn(async () => {'), 'shown before the request is sent');
  // The server's own removals are what is shown from its answer on.
  assert.match(change, /setServer\(\(current\) => \(current \? \{ \.\.\.current, removals: answer\.removals \|\| \{\} \} : current\)\);/);
  assert.match(change, /const outcome = describeRemovalBatchResult\(\{ action: kind, requested: items, results: answer\.results \}\);\s*setNotice\(\{ tone: outcome\.tone, text: outcome\.text \}\);\s*tickAgain\(outcome\.failed\);/);
  const failure = region(change, '} catch (error) {', '} finally {', 'a save that failed');
  assert.match(failure, /describeRemovalBatchFailure\(\{ action: kind, requested: items, error \}\)/);
  assert.match(failure, /setNotice\(\{ tone: outcome\.tone, text: outcome\.text \}\);\s*tickAgain\(outcome\.failed\);/);
  assert.match(failure, /await read\(\);/, 'the class is read again, so the screen is what the server has');
  // The change is dropped whatever happened: nothing is left showing "Saving…".
  assert.match(change, /\} finally \{\s*if \(alive\.current\) setPending\(\(current\) => current\.filter\(\(item\) => item !== op\)\);/);
  // What the screen shows is always the server's word with the waiting changes over it.
  assert.match(card(), /const state = useMemo\(\(\) => applyPendingTeamsOps\(server, pending\), \[server, pending\]\);/);
  // One request at a time, in the order asked: an older answer cannot land on a newer one.
  assert.match(region(card(), 'const inTurn = useCallback((run) => {', '}, []);', 'inTurn'), /const next = queue\.current\.then\(run, run\);/);
});
