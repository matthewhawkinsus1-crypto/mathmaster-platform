import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classTwin, classTwinQuestion } from '../../src/platform/admin/classTwin.js';
import { bellTimesToFix } from '../../src/platform/admin/bellTimesToFix.js';
import { CLASS_PERIODS, normalizeSchedule } from '../../src/assignmentLifecycle.js';

// Two mistakes that were saved without a word (polish walk, row 452): a second
// class with the name and period of one already here, and a period that starts
// and never ends.
const geometry = { classId: 'c1', name: 'Geometry', period: 'Period 2', teacherOfRecord: 'a@school.example', status: 'active' };

test('a second class of the same name and period is asked about, however it is typed', () => {
  assert.equal(classTwin({ classId: '', name: ' geometry ', period: 'Period 2' }, [geometry]), geometry);
  assert.match(classTwinQuestion(geometry).message, /“Geometry” is already here in Period 2, taught by a@school\.example\./);
  assert.match(classTwinQuestion({ ...geometry, teacherOfRecord: null }).message, /with no teacher yet\./);
});

test('nothing is asked for another period, another name, the class itself, an archived class or an empty name', () => {
  assert.equal(classTwin({ name: 'Geometry', period: 'Period 3' }, [geometry]), null);
  assert.equal(classTwin({ name: 'Geometry Honors', period: 'Period 2' }, [geometry]), null);
  assert.equal(classTwin({ classId: 'c1', name: 'Geometry', period: 'Period 2' }, [geometry]), null);
  assert.equal(classTwin({ name: 'Geometry', period: 'Period 2' }, [{ ...geometry, status: 'archived' }]), null);
  assert.equal(classTwin({ name: '', period: 'Period 2' }, [{ ...geometry, name: '' }]), null);
});

const withA = (times) => normalizeSchedule({ daySchedules: { A: { periods: { 'Period 2': times } }, B: { periods: {} } } });
const check = (schedule) => bellTimesToFix(schedule, '2026-10-06', CLASS_PERIODS);

test('a period that meets with half its times, or times out of order, is named', () => {
  assert.equal(check(withA({ enabled: true, start: '09:00', end: '' })), 'Not saved. Period 2 has no end time on A Day. Fix this, then save again.');
  assert.match(check(withA({ enabled: true, start: '', end: '09:50' })), /Period 2 has no start time on A Day\./);
  assert.match(check(withA({ enabled: true, start: '09:50', end: '09:00' })), /Period 2 needs an end time after its start time on A Day\./);
  assert.match(check(withA({ enabled: true, start: '09:00', end: '09:00' })), /after its start time/);
  const today = { ...withA({ enabled: true, start: '09:00', end: '' }), modifiedSchedules: { '2026-10-06': { periods: { 'Period 1': { enabled: true, start: '08:00' } } } } };
  assert.equal(check(today), 'Not saved. Period 2 has no end time on A Day. Period 1 has no end time in today’s special times. Fix these, then save again.');
});

// Each on its own, so that a list which leaves one of them out cannot pass.
test('half-filled times are refused on B Day, and in today’s special times', () => {
  const half = { enabled: true, start: '09:00', end: '' };
  const onB = normalizeSchedule({ daySchedules: { A: { periods: {} }, B: { periods: { 'Period 2': half } } } });
  assert.equal(check(onB), 'Not saved. Period 2 has no end time on B Day. Fix this, then save again.');
  const special = (date) => ({ ...normalizeSchedule(null), modifiedSchedules: { [date]: { periods: { 'Period 2': half } } } });
  assert.equal(check(special('2026-10-06')), 'Not saved. Period 2 has no end time in today’s special times. Fix this, then save again.');
  assert.equal(check(special('2026-10-07')), '', 'another day’s special times are not on this screen');
});

test('whole times, a period that does not meet, and an untouched schedule save as before', () => {
  assert.equal(check(withA({ enabled: true, start: '09:00', end: '09:50' })), '');
  assert.equal(check(withA({ enabled: true, start: '12:50', end: '13:40' })), '');
  assert.equal(check(withA({ enabled: false, start: '09:00', end: '' })), '');
  assert.equal(check(normalizeSchedule(null)), '');
});

test('both screens ask before they save', () => {
  const classes = readFileSync('src/components/admin/ClassesAdmin.jsx', 'utf8');
  const save = classes.slice(classes.indexOf('const saveDraft'), classes.indexOf('const removalKinds'));
  assert.match(save, /const twin = classTwin\(draft, classes\);\s+if \(twin && !\(await confirm\(classTwinQuestion\(twin\)\)\)\) return;[\s\S]*teacherAdmin\.saveClass\(draft\)/);
  const bells = readFileSync('src/components/teacher/ClassScheduleSettings.jsx', 'utf8');
  assert.match(bells, /if \(!refused\) onSave\?\.\(\);/);
  assert.match(bells, /<button type="button" onClick=\{save\}/);
  assert.equal(bells.split('onSave').length - 1, 2, 'the prop and the one guarded call');
});
