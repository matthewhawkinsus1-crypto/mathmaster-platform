/*
 * GOOGLE CLASSROOM TOPICS NAMED BY WEEK.
 *
 * A teacher can file Classroom posts under "Week of Oct 12 – 16" (or
 * "Week of Oct 12 – 16 • Module 2 • Topic 2") instead of the folder's module
 * topic, so students can find an assignment by when they got it. The week is
 * the one students first see the post — its scheduled release, else when it
 * is published — Monday to Friday, read in the district's time zone (CF3).
 */
// The dates below are written as Central wall-clock times (new Date(y, m, d)),
// the district's zone; a test further down runs the device in another zone.
process.env.TZ = 'America/Chicago';

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { region, executableSource } from './helpers/sourceContract.mjs';
import { teacherControlsSeam, teacherControlsSource } from './helpers/appScreens.mjs';
import { execFileSync } from 'node:child_process';
import { districtSetting } from '../../src/platform/district/districtSettings.js';

const {
  CLASSROOM_TOPIC_STYLE_OPTIONS,
  CLASSROOM_TOPIC_STYLE_STORAGE_KEY,
  automaticClassroomTopicName,
  classroomPostWeekDate,
  classroomTopicNameFor,
  classroomWeekStart,
  readClassroomTopicStyle,
  saveClassroomTopicStyle,
  weekOfTopicLabel,
} = await import('../../src/platform/classroom/classroomTopicNaming.js');

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (relative) => fs.readFileSync(path.resolve(here, '../..', relative), 'utf8');

test('a week is named by its school days, Monday to Friday, whatever day inside it', () => {
  assert.equal(weekOfTopicLabel(new Date(2026, 9, 12, 0, 0)), 'Week of Oct 12 – 16'); // Monday
  assert.equal(weekOfTopicLabel(new Date(2026, 9, 15, 9, 30)), 'Week of Oct 12 – 16'); // Thursday
  assert.equal(weekOfTopicLabel(new Date(2026, 9, 17, 10)), 'Week of Oct 12 – 16', 'a Saturday belongs to the week just ended');
  assert.equal(weekOfTopicLabel(new Date(2026, 9, 18, 23, 59)), 'Week of Oct 12 – 16'); // Sunday night
  assert.equal(weekOfTopicLabel(new Date(2026, 9, 19, 0, 1)), 'Week of Oct 19 – 23'); // the next Monday
  assert.equal(weekOfTopicLabel(new Date(2026, 10, 18, 12)), 'Week of Nov 16 – 20', "the owner's own example");
  assert.equal(weekOfTopicLabel(new Date(2027, 0, 1, 12)), 'Week of Dec 28 – Jan 1', 'a week that starts in the old year: no year, both months');
  assert.equal(weekOfTopicLabel(new Date(2026, 10, 1, 12)), 'Week of Oct 26 – 30', 'Monday to Friday inside October, though Sunday is in November');
  assert.equal(weekOfTopicLabel(new Date(2026, 11, 2, 12)), 'Week of Nov 30 – Dec 4', 'a week whose school days cross a month');
  assert.equal(weekOfTopicLabel(new Date(2028, 1, 29, 12)), 'Week of Feb 28 – Mar 3', 'a leap year');
  assert.equal(weekOfTopicLabel(new Date(2027, 2, 14, 12)), 'Week of Mar 8 – 12', 'the Sunday clocks change');
  assert.equal(weekOfTopicLabel(new Date(2026, 9, 14, 12)), 'Week of Oct 12 – 16');
  assert.match(weekOfTopicLabel(new Date(2026, 9, 14, 12)), /^Week of Oct 12 \u2013 16$/, 'an en dash with a space each side');
  assert.equal(classroomWeekStart(new Date(2026, 9, 15, 9)).toISOString().slice(0, 10), '2026-10-12');
  assert.equal(classroomWeekStart('not a date'), null);
  assert.equal(weekOfTopicLabel(null), '');
});

test('the week is read in the teacher\'s time zone, not UTC', () => {
  // 04:30 UTC on Monday Oct 19 is 11:30 pm on Sunday Oct 18 in Chicago: a
  // Sunday-night release belongs to the week the class is in.
  const release = '2026-10-19T04:30:00.000Z';
  assert.equal(new Date(release).getUTCDay(), 1, 'UTC would call it Monday');
  assert.equal(weekOfTopicLabel(release), 'Week of Oct 12 – 16');
});

test("the week is read in the district's time zone, not the device's", () => {
  // The same release, on a device whose clock is in Kiritimati (UTC+14),
  // where it is already Monday afternoon: still the class's Sunday night.
  const script = [
    "const { weekOfTopicLabel } = await import(process.argv[1]);",
    "console.log(JSON.stringify([new Date('2026-10-19T04:30:00.000Z').getDay(), weekOfTopicLabel('2026-10-19T04:30:00.000Z'), weekOfTopicLabel('2026-10-19T04:30:00.000Z', { timeZone: 'Pacific/Kiritimati' })]));",
  ].join('\n');
  const module = new URL('../../src/platform/classroom/classroomTopicNaming.js', import.meta.url).href;
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', script, module], { env: { ...process.env, TZ: 'Pacific/Kiritimati' }, encoding: 'utf8' });
  assert.deepEqual(JSON.parse(out), [1, 'Week of Oct 12 – 16', 'Week of Oct 19 – 23'], 'the device calls it Monday; the district calls it Sunday');
  assert.equal(districtSetting('timeZone'), 'America/Chicago', 'the zone is the district profile\'s');
});

test('the week students first see the post: its scheduled release, else the publish moment — never the due date', () => {
  const now = new Date(2026, 9, 15, 10);
  assert.equal(weekOfTopicLabel(classroomPostWeekDate({ releaseAt: '2026-10-20T13:00:00.000Z', dueAt: '2026-10-30T13:00:00.000Z' }, now)), 'Week of Oct 19 – 23');
  assert.equal(weekOfTopicLabel(classroomPostWeekDate({ dueAt: '2026-10-30T13:00:00.000Z' }, now)), 'Week of Oct 12 – 16', 'a due date does not move the topic');
  assert.equal(weekOfTopicLabel(classroomPostWeekDate({ releaseAt: '' }, now)), 'Week of Oct 12 – 16');
  // Firestore Timestamp shapes.
  const seconds = Math.floor(new Date(2026, 9, 21, 8).getTime() / 1000);
  assert.equal(weekOfTopicLabel(classroomPostWeekDate({ releaseAt: { seconds } }, now)), 'Week of Oct 19 – 23');
  assert.equal(weekOfTopicLabel(classroomPostWeekDate({ releaseAt: { toDate: () => new Date(2026, 9, 27, 8) } }, now)), 'Week of Oct 26 – 30');
});

test('each style names the topic, and an unknown style keeps the folder topic', () => {
  const assignment = { releaseAt: '2026-10-13T14:00:00.000Z' };
  const moduleTopic = 'Module 2 • Topic 2';
  assert.equal(classroomTopicNameFor({ style: 'module', moduleTopic, assignment }), 'Module 2 • Topic 2');
  assert.equal(classroomTopicNameFor({ style: 'week', moduleTopic, assignment }), 'Week of Oct 12 – 16');
  assert.equal(classroomTopicNameFor({ style: 'weekModule', moduleTopic, assignment }), 'Week of Oct 12 – 16 • Module 2 • Topic 2');
  assert.equal(classroomTopicNameFor({ style: 'weekModule', moduleTopic: '  ', assignment }), 'Week of Oct 12 – 16');
  assert.equal(classroomTopicNameFor({ style: 'surprise', moduleTopic, assignment }), 'Module 2 • Topic 2');
  assert.deepEqual(CLASSROOM_TOPIC_STYLE_OPTIONS.map((option) => option.id), ['module', 'week', 'weekModule']);
});

test('automatic publishing: the module style is exactly the old behaviour; the week style always has a topic', () => {
  const now = new Date(2026, 9, 15, 10);
  const withTopic = { classroomPackage: { topic: { name: 'Module 2 • Topic 2' } } };
  assert.equal(automaticClassroomTopicName(withTopic, { style: 'module', now }), 'Module 2 • Topic 2');
  assert.equal(automaticClassroomTopicName({}, { style: 'module', now }), '', 'no folder topic and no week style: no topic, as before');
  assert.equal(automaticClassroomTopicName({}, { style: 'week', now }), 'Week of Oct 12 – 16');
  assert.equal(automaticClassroomTopicName(withTopic, { style: 'weekModule', now }), 'Week of Oct 12 – 16 • Module 2 • Topic 2');
});

test('the choice is remembered per browser, and storage failures fall back to the module style', () => {
  const store = new Map();
  globalThis.window = { localStorage: { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, String(value)) } };
  try {
    assert.equal(readClassroomTopicStyle(), 'module');
    saveClassroomTopicStyle('week');
    assert.equal(store.get(CLASSROOM_TOPIC_STYLE_STORAGE_KEY), 'week');
    assert.equal(readClassroomTopicStyle(), 'week');
    store.set(CLASSROOM_TOPIC_STYLE_STORAGE_KEY, 'nonsense');
    assert.equal(readClassroomTopicStyle(), 'module');
    globalThis.window = { localStorage: { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } } };
    assert.equal(readClassroomTopicStyle(), 'module');
    assert.doesNotThrow(() => saveClassroomTopicStyle('week'));
  } finally {
    delete globalThis.window;
  }
});

test('App.jsx: automatic publishing sends the resolved topic to BOTH posts, from the resolver the teacher kit carries', async () => {
  const app = read('src/App.jsx');
  // Only a teacher publishes to Classroom: the resolver comes with the teacher
  // kit (src/app/teacher/teacherKit.js), never with a student's first load.
  // The kit now also carries the teacher's control factories, which import
  // Firebase, so node can no longer load it: that it hands on this very
  // resolver is read from its re-export (a re-export is the same binding).
  // Since CF3 the kit hands on a loader instead, so the resolver (and its
  // week-name code) is loaded when a post is made, not on teacher Home's first
  // load; the loaded module re-exports this very resolver.
  const kit = executableSource(read('src/app/teacher/teacherKit.js'));
  assert.match(kit, /^export const loadClassroomTopicNaming = \(\) => import\('\.\/classroomTopicNamingKit\.js'\);$/m);
  assert.doesNotMatch(kit, /classroomTopicNaming\.js|automaticClassroomTopicName/, 'the kit does not load the resolver itself');
  const namingKit = executableSource(read('src/app/teacher/classroomTopicNamingKit.js'));
  assert.match(namingKit, /^export \{ automaticClassroomTopicName \} from '\.\.\/\.\.\/platform\/classroom\/classroomTopicNaming\.js';$/m);
  assert.equal((namingKit.match(/\bautomaticClassroomTopicName\b/g) || []).length, 1, 'the loaded module names one resolver');
  assert.doesNotMatch(app, /from '\.\/platform\/classroom\/classroomTopicNaming\.js'/);
  // Since the App split automatic publishing is createClassroomPublishingControls',
  // which App calls through the teacher kit and hands requireTeacherKit and the
  // teacher (the helper holds App's arguments to the factory's parameters).
  const publishing = teacherControlsSource('createClassroomPublishingControls');
  for (const input of ['requireTeacherKit', 'user']) {
    assert.ok(teacherControlsSeam('createClassroomPublishingControls').parameters.includes(input), `the controls are handed ${input}`);
  }
  const publish = executableSource(region(publishing, 'const autoPublishAssignmentPackageToClassroom = async', 'const summary = response?.summary', 'automatic Classroom publish'));
  // The name is built from the teacher's saved style, read first (TT07: a
  // second device names topics the same way); the resolver still names it.
  assert.match(publish, /const \{ [\w, ]*loadClassroomTopicNaming[\w, ]* \} = requireTeacherKit\(\);/);
  assert.match(publish, /const \{ automaticClassroomTopicName, teacherClassroomTopicStyle \} = await loadClassroomTopicNaming\(\);\s*const topicStyle = await teacherClassroomTopicStyle\(\{ db, uid: user\?\.uid \}\);\s*const topicName = automaticClassroomTopicName\(assignment, \{ style: topicStyle \}\);/);
  const material = region(publish, 'publishClassroomMaterial({', '});', 'materials post');
  const post = region(publish, 'publishAssignmentToClassrooms({', '});', 'assignment post');
  for (const [name, call] of [['materials post', material], ['assignment post', post]]) {
    assert.match(call, /^\s*topicName,\s*$/m, `the ${name} sends the resolved topic`);
    assert.doesNotMatch(call, /topic\?\.name/, `the ${name} does not bypass the resolver`);
  }
});

test('Classroom Manager: the topic follows the chosen style, and the choice is saved', () => {
  const manager = read('src/ClassroomManagerV2.jsx');
  assert.match(manager, /from '\.\/platform\/classroom\/classroomTopicNaming\.js';/);
  const selection = executableSource(region(manager, 'useEffect(() => {\n    if (!selectedAssignment) return;', '}, [selectedAssignment?.id', 'assignment selection'));
  assert.match(selection, /setTopicName\(topicForAssignment\(selectedAssignment, topicStyle\)\)/);
  const picker = executableSource(region(manager, 'id="classroom-topic-style"', '</select>', 'topic style picker'));
  // Saved for the teacher (and in this browser) — teacherTopicStyle.js, TT07.
  assert.match(picker, /chooseTeacherTopicStyle\(\{ db, uid: teacherUid, style: next \}\)/);
  assert.match(picker, /setTopicName\(topicForAssignment\(selectedAssignment, next\)\)/);
  assert.match(manager, /useState\(readClassroomTopicStyle\)/);
});
