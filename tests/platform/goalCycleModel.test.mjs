// THE TEACHER'S GOAL CYCLE SCREEN: ITS WORDS (src/components/teacher/goals/goalCycleModel.js). Pure.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as model from '../../src/components/teacher/goals/goalCycleModel.js';
import { cycleSettingsList, defaultCycleSettings, applyCycleSettingChanges } from '../../functions/shared/goalCycles.mjs';
import { validateConference } from '../../functions/shared/goalConferring.mjs';

const list = cycleSettingsList();
const defaults = defaultCycleSettings();

test('every setting the server lists has a value in words, for every value it may take', () => {
  for (const setting of list) {
    const values = setting.type === 'yesNo' ? [true, false] : setting.values;
    const words = values.map((value) => model.settingValueWords(setting, value));
    assert.equal(new Set(words).size, values.length, `${setting.key}: each value reads differently`);
    for (const word of words) assert.match(word, /^[A-Z0-9]/, `${setting.key}: ${word}`);
  }
  const summary = model.settingsSummary(list, defaults);
  assert.deepEqual(summary.map((entry) => entry.key), list.map((setting) => setting.key));
  for (const entry of summary) assert.ok(entry.label && entry.value, entry.key);
});

test('what is sent is only what changed, and the server accepts it', () => {
  assert.deepEqual(model.settingChanges(list, defaults, defaults), []);
  const weeks = list.find((setting) => setting.key === 'weeks');
  const other = weeks.values.find((value) => value !== defaults.weeks);
  const after = { ...defaults, weeks: other, conferenceNotes: !defaults.conferenceNotes };
  const changes = model.settingChanges(list, defaults, after);
  assert.deepEqual(changes, [{ key: 'weeks', value: other }, { key: 'conferenceNotes', value: !defaults.conferenceNotes }]);
  assert.equal(applyCycleSettingChanges(defaults, changes).ok, true);
});

test('a set of kinds never goes empty, and keeps the server\'s order', () => {
  const kinds = list.find((setting) => setting.key === 'kinds');
  const [first, second] = kinds.values;
  assert.deepEqual(model.toggledSet(kinds, [first], first), [first], 'the last one stays');
  assert.deepEqual(model.toggledSet(kinds, [second], first), [first, second]);
  assert.deepEqual(model.toggledSet(kinds, [first, second], first), [second]);
});

const progress = {
  cycle: { id: 'c1', number: 2, state: 'running', startsAt: Date.UTC(2026, 0, 12, 6), endsAt: Date.UTC(2026, 1, 9, 6), settings: defaults },
  studentsInClass: 3,
  students: [
    { studentId: 's1', name: 'Ava Made-Up', goals: [
      { kind: 'onTime', aim: 'all', status: 'ended', endedBy: 'teacher', setAt: 1, figure: { kind: 'onTime', due: 2, onTime: 1 }, conferences: [{ at: Date.UTC(2026, 0, 14, 18), agreed: 'newGoal' }], lookBack: null },
      { kind: 'testScore', aim: 80, status: 'active', setAt: 2, figure: { kind: 'testScore', score: null }, conferences: [{ at: Date.UTC(2026, 0, 20, 18), agreed: 'keepGoing' }], lookBack: null },
    ] },
    { studentId: 's2', name: '', goals: [{ kind: 'pathWeeks', aim: 'all', status: 'ended', setAt: 3, figure: { kind: 'pathWeeks', weeks: 4, hit: 4 }, conferences: [], lookBack: { helped: 'a', gotInTheWay: 'b', next: 'c' } }] },
    { studentId: 's3', name: 'Ben Made-Up', goals: [] },
  ],
  goalsOfStudentsNotInClass: 0, incomplete: false,
};

test('a row is the student\'s newest goal, with what has happened on it; only a running goal can be conferred on', () => {
  const [ava, unnamed, ben] = progress.students.map(model.studentRow);
  assert.equal(ava.goal, 'Score 80 or more on my next Test');
  assert.equal(ava.figure, 'No Test has been given back yet.');
  assert.match(ava.conferred, /\(2 in all\)$/);
  assert.equal(ava.earlier, '1 earlier goal in this cycle');
  assert.equal(ava.mayConfer, true);
  assert.equal(unnamed.name, 'No name on file');
  assert.equal(unnamed.lookedBack, 'Yes');
  assert.equal(unnamed.mayConfer, false);
  assert.deepEqual([ben.goal, ben.figure, ben.conferred, ben.lookedBack, ben.mayConfer], ['No goal yet', '', 'Not yet', 'No', false]);
});

test('the lines above the rows count what is there, in plain words, and say nothing of why', () => {
  const lines = model.totalsLines(progress);
  assert.deepEqual(lines, ['2 of 3 students have set a goal.', '2 conferences with 1 student.', '1 student has looked back.']);
  assert.deepEqual(model.totalsLines({ ...progress, studentsInClass: 1, students: [progress.students[2]] }), ['0 of 1 student have set a goal.', 'No conferences yet.', 'No look backs yet.']);
  assert.match(model.cycleHeading(progress.cycle), /^Goal cycle 2: started .+\. Last day .+\.$/);
  assert.match(model.cycleHeading({ ...progress.cycle, state: 'ended' }), /It has ended\.$/);
  const everything = [...lines, model.START_HELP, model.CLOSE_HELP, model.NO_CYCLE_RUNNING, model.RECORD_NOT_SAVED, model.NOTE_IS_YOURS].join(' ');
  assert.doesNotMatch(everything, /because|caused|thanks to|led to|improved|growth|rating|rank/i);
});

test('the conference form sends only what is whole, and the server accepts what it sends', () => {
  assert.equal(model.conferenceRequest({ agreed: null }, { notesOn: true }), null);
  assert.equal(model.conferenceRequest({ agreed: 'changePlan', when: 'feelStuck' }, { notesOn: true }), null);
  const kept = model.conferenceRequest({ agreed: 'keepGoing', when: 'feelStuck', will: 'askMyTeacher', note: '  Talked about the next Test.  ' }, { notesOn: true });
  assert.deepEqual(kept, { agreed: 'keepGoing', note: 'Talked about the next Test.' });
  const plan = model.conferenceRequest({ agreed: 'changePlan', when: 'feelStuck', will: 'askMyTeacher', note: 'x' }, { notesOn: false });
  assert.deepEqual(plan, { agreed: 'changePlan', plan: { when: 'feelStuck', will: 'askMyTeacher' } }, 'no note where notes are off');
  assert.equal(validateConference(kept, { notesOn: true }).ok, true);
  assert.equal(validateConference(plan, { notesOn: false }).ok, true);
});

test('the saved text has a plain file name, and the screen keeps nothing on the device', () => {
  assert.equal(model.recordFileName('Goal cycle 2: Period 3 / Algebra I'), 'goal-cycle-2-period-3-algebra-i.txt');
  assert.equal(model.recordFileName('***'), 'goal-cycle.txt');
  const screen = readFileSync(new URL('../../src/components/teacher/goals/ClassGoalCycle.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(screen, /localStorage|sessionStorage|indexedDB|document\.cookie/);
  assert.match(screen, /const \[include, setInclude\] = useState\('no'\);/, 'students are left out until the teacher chooses');
});
