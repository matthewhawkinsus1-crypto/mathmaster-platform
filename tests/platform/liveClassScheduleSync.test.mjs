import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { appFactorySource } from './helpers/appScreens.mjs';
import { sharedSettingsPath } from '../../functions/shared/sharedSettingsDocs.mjs';

const app = fs.readFileSync('src/App.jsx', 'utf8');

test('signed-in clients subscribe to live class schedule changes', () => {
  const start = app.indexOf('const liveScheduleSessionUid');
  const end = app.indexOf('const fetchCourseProfiles', start);
  assert.ok(start >= 0 && end > start, 'live class schedule subscription block must exist');
  const block = app.slice(start, end);

  assert.match(block, /auth\.status !== 'ready'/);
  // A live listener on settings/classSchedule, through the shared settings accessor (settings design, step 1).
  assert.match(block, /watchSharedSetting\(\s*db,\s*'classSchedule',/);
  assert.deepEqual(sharedSettingsPath('classSchedule'), ['settings', 'classSchedule']);
  assert.match(block, /normalizeSchedule\(snapshot\.exists\(\) \? snapshot\.data\(\) : DEFAULT_CLASS_SCHEDULE\)/);
  assert.match(block, /setClassSchedule\(value\)/);
  assert.match(block, /setNow\(Date\.now\(\)\)/);
  assert.match(block, /return unsubscribe/);
});

test('student pack-up message remains final-five-minutes only', () => {
  // Since the App split the pack-up line is drawn by createStudentShellViews
  // (src/app/student/studentShellViews.jsx), which App calls once, by position.
  const shell = appFactorySource('createStudentShellViews');
  const start = shell.indexOf('const renderStudentPackUpNotice');
  const end = shell.indexOf('const renderStudentWarmupBanner', start);
  assert.ok(start >= 0 && end > start, 'student pack-up line block must exist');
  const block = shell.slice(start, end);

  assert.match(block, /minutesBeforeEnd: 5/);
  assert.match(block, /if \(packUp\.status !== 'active'\) return null/);
  // NAV-24: a slim line, not a full-width shout; it still says to pack up.
  assert.match(block, /Pack up and return your device\./);
  assert.doesNotMatch(block, /Return technology at/i);
  assert.doesNotMatch(block, /scheduled return/i);
  assert.doesNotMatch(block, /pack up early/i);
});

console.log('liveClassScheduleSync.test.mjs: all assertions passed');
