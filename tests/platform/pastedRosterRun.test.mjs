// "PASTE A LIST": A RUN, DRIVEN THROUGH THE REAL DIALOG
// (docs/plans/2026-12-17-pasted-list-rostering-design.md).
//
// PastedRosterDialog.jsx is loaded through Vite with React replaced by the
// rerendering hook shim (helpers/rerenderingHookShim.mjs: state, effects and
// handlers as React runs them; children are plain elements) and
// src/auth/authService.js replaced by a stub that holds every
// createStudentAccount call until the test answers it
// (helpers/pastedRosterAuthStub.mjs). So each case sees exactly what was sent,
// in what order, how many at once, and what the person is shown.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { AUTH_STUB, startPastedRosterLoader } from './helpers/pastedRosterLoader.mjs';

let loader;
let shim;
let auth;
let Dialog;
let model;
let checkNewStudentAccount;

test.before(async () => {
  loader = await startPastedRosterLoader();
  shim = await loader.ssrLoadModule(RERENDERING_SHIM);
  auth = await loader.ssrLoadModule(AUTH_STUB);
  Dialog = (await loader.ssrLoadModule('/src/components/admin/PastedRosterDialog.jsx')).default;
  model = await loader.ssrLoadModule('/src/platform/admin/pastedRosterModel.js');
  ({ checkNewStudentAccount } = await loader.ssrLoadModule('/src/platform/admin/newStudentAccountInput.js'));
});
test.after(async () => { await loader?.close(); });

// ---------------------------------------------------------------------------
// Driving the dialog
// ---------------------------------------------------------------------------

const all = (node, match, found = []) => {
  if (!node || typeof node !== 'object') return found;
  if (Array.isArray(node)) { node.forEach((child) => all(child, match, found)); return found; }
  if ('props' in node && match(node)) found.push(node);
  all(node.props?.children, match, found);
  return found;
};
const textOf = (node) => {
  if (node === null || node === undefined || node === false || node === true) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return textOf(node.props?.children);
};
const byData = (view, key, value) => all(view.output, (node) => node.props?.[key] === value)[0] || null;
const action = (view, name) => byData(view, 'data-action', name);
const click = (view, name) => {
  const target = action(view, name);
  assert.ok(target, `the "${name}" button is drawn`);
  assert.notEqual(target.props.disabled, true, `the "${name}" button is enabled`);
  return target.props.onClick();
};
const rowStates = (view) => Object.fromEntries(all(view.output, (node) => node.props?.['data-row-key'])
  .map((row) => [row.props['data-row-key'], row.props['data-row-state']]));
const rowText = (view, key) => textOf(byData(view, 'data-row-key', key));
const phase = (view) => all(view.output, (node) => node.props?.['data-pasted-roster-phase'])[0]?.props['data-pasted-roster-phase'];
const counts = (view) => textOf(all(view.output, (node) => 'data-pasted-roster-counts' in (node.props || {}))[0]);
const settle = async () => { for (let index = 0; index < 5; index += 1) await new Promise((resolve) => setImmediate(resolve)); };

const CLASS = { classId: 'alg1-p2', name: 'Algebra I', period: 'Period 2', teacherOfRecord: 't@example.org' };
const refusal = (code, message) => Object.assign(new Error(message), { code: `functions/${code}` });

/** Open the dialog, paste, choose the class and preview. */
const open = (text, { students = [], onClose = () => {} } = {}) => {
  auth.resetCalls();
  const view = shim.mount(Dialog, { classes: [CLASS], students, checkNewStudentAccount, onClose });
  byData(view, 'data-field', 'class').props.onChange({ target: { value: CLASS.classId } });
  byData(view, 'data-field', 'rows').props.onChange({ target: { value: text } });
  click(view, 'preview');
  return view;
};
/** Preview → confirm → send. Returns the run's promise. */
const startRun = (view) => {
  click(view, 'review');
  assert.equal(auth.createCalls().length, 0, 'nothing is sent before Confirm');
  return click(view, 'confirm');
};
const answer = async (index, outcome) => {
  const call = auth.createCalls()[index];
  assert.ok(call, `call ${index + 1} was sent`);
  assert.equal(auth.inFlight().length, 1, 'one row at a time');
  if (outcome instanceof Error) call.reject(outcome);
  else call.resolve(outcome);
  await settle();
};
const created = (payload) => ({ ...payload, classPeriod: CLASS.period, assignedTeacherEmail: CLASS.teacherOfRecord, signInSetupRequired: true });

const THREE = '1500001\tJordan\tWilliams\n1500002\tAvery\tLee\n1500003\tSam\tPark';

// ---------------------------------------------------------------------------
// The cases
// ---------------------------------------------------------------------------

test('nothing is sent from the paste, the preview or the confirm step; Back returns to the preview', async () => {
  const view = open(THREE);
  assert.equal(phase(view), 'preview');
  assert.deepEqual(rowStates(view), { 'line-1': 'ready', 'line-2': 'ready', 'line-3': 'ready' });
  click(view, 'review');
  assert.equal(phase(view), 'confirm');
  assert.match(textOf(all(view.output, (node) => 'data-pasted-roster-confirm' in (node.props || {}))[0]), /Create 3 student accounts in Algebra I · Period 2 · t@example\.org\? They are created one at a time\./);
  assert.doesNotMatch(textOf(view.output), /name of a student already/, 'no namesake, no warning');
  click(view, 'back');
  assert.equal(phase(view), 'preview');
  await settle();
  assert.equal(auth.createCalls().length, 0);
});

test('success: one call per row, in order, one at a time, with exactly the single form\'s fields; progress shown', async () => {
  const view = open(THREE);
  const run = startRun(view);
  assert.match(counts(view), /Sending 1 of 3/);
  for (let index = 0; index < 3; index += 1) {
    await answer(index, created(auth.createCalls()[index].payload));
    if (index < 2) assert.match(counts(view), new RegExp(`Sending ${index + 2} of 3`), 'progress ("2 of 3") while running');
  }
  await run;
  assert.deepEqual(auth.createCalls().map((call) => call.payload), [
    { studentId: '1500001', firstName: 'Jordan', lastName: 'Williams', classId: CLASS.classId },
    { studentId: '1500002', firstName: 'Avery', lastName: 'Lee', classId: CLASS.classId },
    { studentId: '1500003', firstName: 'Sam', lastName: 'Park', classId: CLASS.classId },
  ], 'the same object the single form passes: no district, teacher email or period added');
  assert.equal(phase(view), 'finished');
  assert.deepEqual(rowStates(view), { 'line-1': 'created', 'line-2': 'created', 'line-3': 'created' });
  assert.match(rowText(view, 'line-1'), /Created — Williams, Jordan · ID 1500001 is ready for sign-in setup\./);
  assert.match(counts(view), /3 accounts created, 0 refused/);
  assert.equal(action(view, 'copy'), null, 'nothing left over to copy');
});

test('refusal: the server\'s reason is shown on the row, and an already-exists refusal is "refused", never "unknown"', async () => {
  // A stale list: the preview did not know 1500002 exists. The server decides.
  const view = open(THREE);
  const run = startRun(view);
  await answer(0, refusal('invalid-argument', 'New student accounts must use the district SIS student ID (digits only).'));
  await answer(1, refusal('already-exists', 'That student ID already exists in MathMaster. Refresh the account list before creating it again.'));
  await answer(2, refusal('failed-precondition', "That class's teacher of record is not an active MathMaster teacher."));
  await run;
  assert.deepEqual(rowStates(view), { 'line-1': 'refused', 'line-2': 'refused', 'line-3': 'refused' });
  assert.match(rowText(view, 'line-1'), /Refused — New student accounts must use the district SIS student ID/);
  assert.match(rowText(view, 'line-2'), /Refused — That student ID already exists in MathMaster/);
  assert.equal(all(view.output, (node) => 'data-pasted-roster-unknown' in (node.props || {})).length, 0, 'no unknown-outcome warning');
  assert.equal(auth.createCalls().length, 3, 'a refusal stops nothing and is not retried');
});

test('mixed: a refusal and an unknown outcome in the middle; later rows are still sent, no ID twice, and the leftover holds only the failures', async () => {
  const view = open('1500001\tJordan\tWilliams\n1500002\tAvery\tLee\n1500003\tSam\tPark\n1500004\tAna\tRuiz');
  const run = startRun(view);
  await answer(0, created(auth.createCalls()[0].payload));
  await answer(1, refusal('already-exists', 'That student ID already exists in MathMaster. Refresh the account list before creating it again.'));
  await answer(2, refusal('unavailable', 'unavailable'));
  await answer(3, created(auth.createCalls()[3].payload));
  await run;
  const ids = auth.createCalls().map((call) => call.payload.studentId);
  assert.deepEqual(ids, ['1500001', '1500002', '1500003', '1500004'], 'every row once, none again');
  assert.deepEqual(rowStates(view), { 'line-1': 'created', 'line-2': 'refused', 'line-3': 'unknown', 'line-4': 'created' });
  assert.match(rowText(view, 'line-3'), /Outcome unknown — Outcome unknown: the account may exist/);
  assert.match(textOf(all(view.output, (node) => 'data-pasted-roster-unknown' in (node.props || {}))[0]), /1 row has an unknown outcome: the account may exist/);
  assert.match(counts(view), /2 accounts created, 1 refused, 1 with an unknown outcome/);
  // What can be copied or downloaded: the two rows not created, nothing else.
  assert.equal(byData(view, 'data-field', 'leftover').props.value, '1500002\tAvery\tLee\n1500003\tSam\tPark');
  const leftover = model.rowsNotCreated(
    model.previewPastedRoster({ rows: model.parsePastedRoster('1500001\tJordan\tWilliams\n1500002\tAvery\tLee\n1500003\tSam\tPark\n1500004\tAna\tRuiz').rows, classId: CLASS.classId, classes: [CLASS], students: [], checkNewStudentAccount }),
    { 'line-1': { state: 'created' }, 'line-2': { state: 'refused', error: refusal('already-exists', 'That student ID already exists in MathMaster.') }, 'line-3': { state: 'unknown' }, 'line-4': { state: 'created' } },
    auth.describeAuthError,
  );
  const csv = model.rowsNotCreatedCsv(leftover);
  assert.equal(csv.split('\r\n').length, 3, 'a header and the two failures');
  assert.match(csv, /^District\/SIS student ID,First name,Last name,Result,Reason,As pasted\r\n1500002,Avery,Lee,Refused,That student ID already exists in MathMaster\.,1500002\tAvery\tLee\r\n1500003,Sam,Park,Outcome unknown,.*,1500003\tSam\tPark$/);
  assert.doesNotMatch(csv, /PIN|passcode|password|token|signInSetupRequired|teacher/i, 'no secret and no field the screen does not show');
  assert.ok(action(view, 'copy') && action(view, 'download'), 'copy and download are offered');
});

test('close mid-run: no row is sent after the one in flight; the screen says what was created and what was NOT sent; a second Close closes', async () => {
  const closed = [];
  const view = open('1500001\tJordan\tWilliams\n1500002\tAvery\tLee\n1500003\tSam\tPark\n1500004\tAna\tRuiz', { onClose: (summary) => closed.push(summary) });
  const run = startRun(view);
  await answer(0, created(auth.createCalls()[0].payload));
  // Row 2 is in flight. Close (as Escape would) asks the loop to stop.
  click(view, 'close');
  assert.equal(phase(view), 'stopping');
  assert.equal(closed.length, 0, 'not closed while a row is in flight');
  assert.equal(action(view, 'close').props.disabled, true);
  await answer(1, created(auth.createCalls()[1].payload));
  assert.equal(auth.createCalls().length, 2, 'rows 3 and 4 were never sent');
  await run;
  assert.equal(phase(view), 'stopped');
  assert.deepEqual(rowStates(view), { 'line-1': 'created', 'line-2': 'created', 'line-3': 'notSent', 'line-4': 'notSent' });
  assert.match(textOf(all(view.output, (node) => 'data-pasted-roster-stopped' in (node.props || {}))[0]), /Stopped\. 2 accounts were created .*2 ready rows were not sent/);
  assert.equal(byData(view, 'data-field', 'leftover').props.value, '1500003\tSam\tPark\n1500004\tAna\tRuiz');
  click(view, 'close');
  assert.deepEqual(closed, [{ created: 2, answered: 2 }]);
});

test('leaving the screen another way mid-run sends nothing further', async () => {
  const view = open(THREE);
  const run = startRun(view);
  view.unmount();
  await answer(0, created(auth.createCalls()[0].payload));
  assert.equal(auth.createCalls().length, 1, 'nothing sent after the screen left');
  await run;
});

test('duplicates: rows blocked in the preview never reach the server; the confirm says how many will not be sent', async () => {
  const students = [{ studentId: '1500009', classId: CLASS.classId, classPeriod: CLASS.period, sisStudentId: '1500009' }];
  const view = open('1500001\tJordan\tWilliams\n1500002\tAvery\tLee\n1500001\tJordan\tWilliams\n1500009\tAna\tRuiz', { students });
  assert.deepEqual(rowStates(view), { 'line-1': 'blocked', 'line-2': 'ready', 'line-3': 'blocked', 'line-4': 'blocked' });
  assert.match(rowText(view, 'line-1'), /more than once in the paste \(lines 1, 3\)/);
  assert.match(rowText(view, 'line-4'), /Already in this class\./);
  const run = startRun(view);
  await answer(0, created(auth.createCalls()[0].payload));
  await run;
  assert.deepEqual(auth.createCalls().map((call) => call.payload.studentId), ['1500002']);
  assert.match(counts(view), /1 account created, 0 refused, 0 with an unknown outcome, 3 rows not sent/);
});

test('a header in another order: the screen says so, shows no row and offers no way to create', () => {
  const view = open('Student ID\tLast name\tFirst name\n1500001\tWilliams\tJordan');
  assert.match(textOf(view.output), /The header row reads "Student ID · Last name · First name"\. The columns must be/);
  assert.deepEqual(rowStates(view), {});
  assert.equal(action(view, 'review')?.props.disabled, true);
});

test('a header row that is left out is shown on the screen with its line number', () => {
  const view = open('Student ID\tFirst name\tLast name\n1500001\tJordan\tWilliams');
  assert.match(textOf(view.output), /Header row \(line 1\), not sent: Student ID · First name · Last name/);
});

test('with no header row, the preview heads its columns with what each is read as', () => {
  const view = open('1500001\tWilliams\tJordan');
  const headings = all(view.output, (node) => node.type === 'th').map(textOf);
  assert.deepEqual(headings, ['Line', 'District/SIS student ID', 'First name', 'Last name', 'Result']);
});

test('a namesake on the roster is shown on the row and counted before Confirm, and the row is still sent', async () => {
  const view = open('1500900\tJordan\tWilliams', { students: [{ studentId: '1500100', sisStudentId: '1500100', firstName: 'Jordan', lastName: 'Williams' }] });
  assert.match(rowText(view, 'line-1'), /Ready — A student with this name is already in MathMaster \(ID 1500100\)/);
  click(view, 'review');
  assert.match(textOf(all(view.output, (node) => 'data-pasted-roster-confirm' in (node.props || {}))[0]), /1 ready row has the name of a student already in MathMaster/);
  click(view, 'back');
  const run = startRun(view);
  await answer(0, created(auth.createCalls()[0].payload));
  await run;
  assert.equal(rowStates(view)['line-1'], 'created');
  assert.doesNotMatch(rowText(view, 'line-1'), /already in MathMaster/);
});

test('a paste with no ready row cannot be confirmed', () => {
  const view = open('1500001\tJordan\n15-002\tAvery\tLee');
  assert.equal(action(view, 'review').props.disabled, true);
});

test('a double click on Confirm starts one run: both clicks in the same tick, one call per row', async () => {
  const view = open(THREE);
  click(view, 'review');
  // Both clicks reach the handler drawn before the first one is redrawn.
  const confirm = action(view, 'confirm').props.onClick;
  const first = confirm();
  const second = confirm();
  assert.equal(auth.createCalls().length, 1, 'one row in flight, from one run');
  for (let index = 0; index < 3; index += 1) await answer(index, created(auth.createCalls()[index].payload));
  await Promise.all([first, second]);
  assert.deepEqual(auth.createCalls().map((call) => call.payload.studentId), ['1500001', '1500002', '1500003'], 'each row sent once');
  assert.equal(phase(view), 'finished');
});

test('the rows are frozen at Confirm: a roster refreshed during or after the run cannot relabel a created row', async () => {
  const view = open(THREE);
  const run = startRun(view);
  await answer(0, created(auth.createCalls()[0].payload));
  // The account list is refreshed and now lists the student just created.
  const refreshed = [{ studentId: '1500001', classId: CLASS.classId, sisStudentId: '1500001' }, { studentId: '1500003', classId: CLASS.classId, sisStudentId: '1500003' }];
  view.update({ classes: [CLASS], students: refreshed, checkNewStudentAccount, onClose: () => {} });
  assert.equal(rowStates(view)['line-1'], 'created', 'still created, not "Already in this class"');
  await answer(1, created(auth.createCalls()[1].payload));
  // Row 3 was ready at Confirm: it is still sent, and the server decides.
  await answer(2, refusal('already-exists', 'That student ID already exists in MathMaster. Refresh the account list before creating it again.'));
  await run;
  assert.deepEqual(rowStates(view), { 'line-1': 'created', 'line-2': 'created', 'line-3': 'refused' });
  view.update({ classes: [CLASS], students: [...refreshed, { studentId: '1500002', classId: CLASS.classId, sisStudentId: '1500002' }], checkNewStudentAccount, onClose: () => {} });
  assert.deepEqual(rowStates(view), { 'line-1': 'created', 'line-2': 'created', 'line-3': 'refused' }, 'after the run too');
  assert.match(counts(view), /2 accounts created, 1 refused/);
});

test('before Confirm the preview follows the roster (it is a preview, not a snapshot)', () => {
  const view = open(THREE);
  view.update({ classes: [CLASS], students: [{ studentId: '1500002', classId: CLASS.classId, sisStudentId: '1500002' }], checkNewStudentAccount, onClose: () => {} });
  assert.equal(rowStates(view)['line-2'], 'blocked');
});
