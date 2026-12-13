/*
 * NAV-19 (student pass 3): every wait line a student reads says WHEN, in one
 * set of words (src/platform/student/studentWhen.js): "2:15 PM" today,
 * "Wed, Oct 21, 2:15 PM" another day, "Wed, Oct 21" for a class day — never a
 * stored key ("2026-10-21"), never "Not set", and never "at the scheduled
 * time" when the time is known.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  describeWhen, formatWhenDateKey, opensWhenPhrase, whenDateTimeText,
} from '../../src/platform/student/studentWhen.js';
import { describeTestCycleForStudent } from '../../src/platform/student/testCycleDiscovery.js';
import { describeSectionAccess } from '../../src/platform/student/assignmentNavigator.js';
import { SECTION_STATE, describeSectionWait } from '../../src/platform/student/lessonSections.js';
import { executableSource } from './helpers/sourceContract.mjs';
import { appFactorySource, appSurfaceSource } from './helpers/appScreens.mjs';

const NOW = new Date(2026, 9, 18, 13, 30).getTime(); // Sun, Oct 18 2026, 1:30 PM local
const TODAY_215 = new Date(2026, 9, 18, 14, 15).getTime();
const WED_215 = new Date(2026, 9, 21, 14, 15).getTime();
const DAY_RE = /^Wed, Oct 21, 2:15\s?PM$/;

test('NAV-19: one formatter — the time alone today, the day and time otherwise, the year only when it differs', () => {
  assert.deepEqual(describeWhen(TODAY_215, { nowValue: NOW }).sameDay, true);
  assert.match(describeWhen(TODAY_215, { nowValue: NOW }).text, /^2:15\s?PM$/);
  assert.match(describeWhen(WED_215, { nowValue: NOW }).text, DAY_RE);
  assert.match(describeWhen(new Date(2027, 0, 6, 9, 0).getTime(), { nowValue: NOW }).text, /2027/);
  assert.match(opensWhenPhrase(TODAY_215, { nowValue: NOW }), /^at 2:15\s?PM$/);
  assert.match(opensWhenPhrase(WED_215, { nowValue: NOW }), /^on Wed, Oct 21, 2:15\s?PM$/);
  assert.equal(opensWhenPhrase(null, { nowValue: NOW }), '');
  assert.equal(formatWhenDateKey('2026-10-21', { now: new Date(NOW) }), 'Wed, Oct 21');
  assert.equal(whenDateTimeText(undefined), '', 'no date is no words, never "Not set"');
  assert.match(whenDateTimeText({ toMillis: () => WED_215 }), /Wed, Oct 21/);
});

const cycle = { id: 'tc', title: 'Unit 3 Test', assessmentPolicy: { mode: 'testCycle' }, sections: [] };

test('NAV-19: a Test Cycle before release says when Review and Test open', () => {
  const later = describeTestCycleForStudent({ assignment: { ...cycle, releaseAt: WED_215 }, nowValue: NOW });
  assert.equal(later.key, 'opensLater');
  assert.match(later.detail, /^Review and Test open on Wed, Oct 21, 2:15\s?PM\.$/);
  assert.doesNotMatch(later.detail, /scheduled time/);
  const today = describeTestCycleForStudent({ assignment: { ...cycle, releaseAt: TODAY_215 }, nowValue: NOW });
  assert.match(today.detail, /^Review and Test open at 2:15\s?PM\.$/);
});

test('NAV-19: the navigator and Home wait lines name the day with its month, never a bare weekday or a key', () => {
  const access = describeSectionAccess({ role: 'warmup', label: 'Warm-Up', nowValue: NOW, warmupState: { enabled: true, status: 'waiting', opensAt: new Date(WED_215) } });
  assert.match(access.short, /^Opens Wed, Oct 21, 2:15\s?PM$/, 'another day carries its date (was "Opens Wed 2:15 PM")');
  const key = describeSectionAccess({ role: 'dol', label: 'the Exit ticket (DOL)', timedDol: true, nowValue: NOW, dolState: { enabled: true, status: 'notToday', instructionDateKey: '2026-10-21' } });
  assert.equal(key.short, 'Opens Wed, Oct 21');
  assert.equal(describeSectionWait({ label: 'DOL', state: SECTION_STATE.OPENS_LATER, opensOn: '2026-10-21' }, { nowValue: NOW }), 'DOL opens in class on Wed, Oct 21');
  assert.match(describeSectionWait({ label: 'DOL', state: SECTION_STATE.OPENS_LATER, opensAt: new Date(WED_215) }, { nowValue: NOW }), /^DOL opens Wed, Oct 21, 2:15\s?PM$/);
});

// The year is the caller's, not the machine's: the same lines read from an
// instant a year on carry 2026, so a formatter that looked at the clock instead
// of the instant it was given would fail one of the two on any day.
test('NAV-19: the navigator and Home wait lines take the year from the instant they are given', () => {
  const NEXT_YEAR = new Date(2027, 9, 18, 13, 30).getTime();
  const access = (nowValue) => describeSectionAccess({ role: 'warmup', label: 'Warm-Up', nowValue, warmupState: { enabled: true, status: 'waiting', opensAt: new Date(WED_215) } }).short;
  assert.match(access(NOW), /^Opens Wed, Oct 21, 2:15\s?PM$/);
  assert.match(access(NEXT_YEAR), /^Opens Wed, Oct 21, 2026, 2:15\s?PM$/);
  const classDay = (nowValue, instructionDateKey) => describeSectionAccess({ role: 'dol', label: 'the Exit ticket (DOL)', timedDol: true, nowValue, dolState: { enabled: true, status: 'notToday', instructionDateKey } });
  assert.equal(classDay(NOW, '2026-10-21').short, 'Opens Wed, Oct 21');
  assert.equal(classDay(new Date(2025, 9, 18, 13, 30).getTime(), '2026-10-21').short, 'Opens Wed, Oct 21, 2026');
  assert.equal(classDay(NOW, '2026-10-16').reason, 'The Exit ticket (DOL) was open in class on Fri, Oct 16. It is closed now.');
  assert.equal(classDay(NEXT_YEAR, '2026-10-16').reason, 'The Exit ticket (DOL) was open in class on Fri, Oct 16, 2026. It is closed now.');
  const wait = (nowValue, section) => describeSectionWait({ label: 'DOL', state: SECTION_STATE.OPENS_LATER, ...section }, { nowValue });
  assert.equal(wait(NOW, { opensOn: '2026-10-21' }), 'DOL opens in class on Wed, Oct 21');
  assert.equal(wait(NEXT_YEAR, { opensOn: '2026-10-21' }), 'DOL opens in class on Wed, Oct 21, 2026');
  assert.match(wait(NOW, { opensAt: new Date(WED_215) }), /^DOL opens Wed, Oct 21, 2:15\s?PM$/);
  assert.match(wait(NEXT_YEAR, { opensAt: new Date(WED_215) }), /^DOL opens Wed, Oct 21, 2026, 2:15\s?PM$/);
});

test('NAV-19: every student screen that prints an opening time uses the shared words', () => {
  const home = executableSource(readFileSync(new URL('../../src/components/student/StudentDashboardView.jsx', import.meta.url), 'utf8'));
  // The card behind earlier classwork: the shared formatter, and no clause when there is no date.
  assert.match(home, /const earlierWorkWaitLine = \(releaseAt\) => \{\s*const at = whenDateTimeText\(releaseAt\);\s*return at \?/);
  assert.match(home, /access\.open === false \? earlierWorkWaitLine\(assignment\.releaseAt\)/);
  assert.doesNotMatch(home, /or on \$\{formatDateTime/);
  const card = executableSource(readFileSync(new URL('../../src/components/student/TestCycleCard.jsx', import.meta.url), 'utf8'));
  // "Opens at 10:36 AM." today, "Opens on Wed, Oct 21, 2:15 PM." another day (review S4).
  assert.match(card, /Opens \{opensWhenPhrase\(availability\.opensAt\)\}\./);
  // Since the App split (slice 5) both notices are startAssignment's, in createStudentNavigation
  // (src/app/student/studentNavigation.js), which App calls once, by position: the import is there, with the calls.
  const navigation = executableSource(appFactorySource('createStudentNavigation'));
  assert.match(navigation, /import \{ whenDateTimeText \} from '\.\.\/\.\.\/platform\/student\/studentWhen\.js';/);
  assert.equal((navigation.match(/opensAtText: whenDateTimeText\(assignmentData\.releaseAt\)/g) || []).length, 2, 'both "not open yet" notices');
  // And the same two across App and every module its code moved into: none lost, none added elsewhere.
  assert.equal((executableSource(appSurfaceSource()).match(/opensAtText: whenDateTimeText\(assignmentData\.releaseAt\)/g) || []).length, 2, 'both "not open yet" notices');
});
