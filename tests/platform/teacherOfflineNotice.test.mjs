// THE TEACHER'S OWN COMPUTER IS OFFLINE, AND THE SCREENS THAT SHOW WHO IS HERE SAY SO (polish row 669).
//
// A student whose last heartbeat is older than OFFLINE_AFTER_MS reads as disconnected. When it is the TEACHER whose
// internet dropped, every student ages out together and nothing said whose connection it was. One line now says so.
// The line in a browser, offline and back, in both teacher views: tests/browser/teacherWorkflow/
// teacherOfflineNoticeJourneys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const notice = read('src/components/teacher/TeacherOfflineNotice.jsx');

test('the line is on every screen that streams who is here: Home and Classes, usual view and new', () => {
  // The screens the presence listeners are open on (useTeacherPresence.js).
  assert.match(read('src/app/teacher/useTeacherPresence.js'), /\['home', 'classesWorkspace'\]\.includes\(teacherTab\)/, 'a third presence screen needs the line too');
  // Classes has two pages, the list of classes and one class's own page: the line is on each.
  for (const [file, pages] of [['src/TeacherHome.jsx', 1], ['src/ClassesWorkspace.jsx', 2], ['src/components/teacher/next/NewTeacherHome.jsx', 1]]) {
    const source = read(file);
    assert.equal((source.match(/<TeacherOfflineNotice \/>/g) || []).length, pages, `${file} shows it once on each of its pages`);
    assert.equal((source.match(/^ {2,4}return \(\n/gm) || []).length >= pages, true, file);
  }
});

test('it says whose connection it is, and promises nothing', () => {
  const words = notice.match(/TEACHER_OFFLINE_WORDS = '([^']+)'/)[1];
  assert.equal(words, 'This computer is offline. Who is here, and what each student is doing, may be out of date until the connection is back.');
  assert.doesNotMatch(words, /saved|lost|will|sorry|error/i);
});

test('it is shown only while the browser itself reports it is offline, never on a guess', () => {
  assert.match(notice, /navigator\.onLine === false/);
  assert.match(notice, /useSyncExternalStore\(subscribe, isOffline, \(\) => false\)/, 'and not on the server or before the browser can say');
  assert.match(notice, /addEventListener\('online', onChange\)/);
  assert.match(notice, /addEventListener\('offline', onChange\)/);
  assert.match(notice, /if \(!offline\) return null;/);
});

test('it is a status a screen reader hears, in the warning tone the teacher screens already use', () => {
  assert.match(notice, /className="tw-notice" data-tone="warning" data-teacher-offline role="status"/);
});

test('it changes no student\'s status: the rule that ages a quiet student is as it was', () => {
  const presence = read('src/livePresence.js');
  assert.match(presence, /export const OFFLINE_AFTER_MS = 75000;/);
  assert.doesNotMatch(presence, /navigator\.onLine|TeacherOfflineNotice/);
});
