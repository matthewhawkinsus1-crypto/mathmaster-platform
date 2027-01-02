// ONE SETTINGS SURFACE IN BOTH TEACHER VIEWS: the Classic view's way into
// "How new lessons start" (docs/handoffs/lanes/teacher-settings-notes-helper.md,
// piece C). Off as shipped: the Classic view is then what it was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { CLASSIC_STARTING_VALUES, classicStartingValuesOn } from '../../functions/shared/teacherSettingsSurfaceSwitch.mjs';
import { TEACHING_SETTING_GROUPS } from '../../functions/shared/teachingSettings.mjs';
import { CLASSIC_STARTING_VALUES_WORDS } from '../../src/components/teacher/startingValues/classicStartingValuesWords.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
/** The part of a source from one marker up to the next (or the end). */
const between = (source, from, to) => {
  const start = source.indexOf(from);
  assert.notEqual(start, -1, `"${from}" is in the source`);
  const end = to ? source.indexOf(to, start + from.length) : -1;
  return source.slice(start, end === -1 ? undefined : end);
};

test('it ships off, and one word turns it on', () => {
  assert.equal(CLASSIC_STARTING_VALUES, false);
  assert.equal(classicStartingValuesOn(), false);
  globalThis.__CLASSIC_STARTING_VALUES__ = true;
  try {
    assert.equal(classicStartingValuesOn(), true);
    globalThis.__TEACHING_SETTINGS__ = false;
    assert.equal(classicStartingValuesOn(), false, 'it needs the starting values themselves');
  } finally {
    delete globalThis.__CLASSIC_STARTING_VALUES__;
    delete globalThis.__TEACHING_SETTINGS__;
  }
  const config = read('vite.config.js');
  assert.match(config, /^import \{ CLASSIC_STARTING_VALUES \} from '\.\/functions\/shared\/teacherSettingsSurfaceSwitch\.mjs'$/m);
  // The built site has the row only when both switches are on: the page behind it is the starting values' own.
  assert.match(config, /^\s*'globalThis\.__CLASSIC_STARTING_VALUES__': JSON\.stringify\(CLASSIC_STARTING_VALUES && TEACHING_SETTINGS\),$/m);
});

test('the Classic view shows it in Class settings, only behind the switch, and loads nothing until then', () => {
  const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
  const classesTab = between(workspace, "{teacherTab === 'classes' && !nv?.view && (", "{teacherTab === 'grades'");
  // The heading is untouched. On: the row for the class in hand, then the class settings. Off: the class settings alone, as they were.
  const shown = classesTab.match(/<h2 style=\{\{ marginTop: 0 \}\}>Class & Bell Schedule Settings<\/h2>\n(?:\s*\{\/\*[\s\S]*?\*\/\}\n)?\s*\{globalThis\.__CLASSIC_STARTING_VALUES__ \? \(([\s\S]*?)\) : ([^\n]*)\}\n/);
  assert.ok(shown, 'the row is drawn only behind the switch, straight under the heading');
  const [, on, off] = shown;
  const settings = '<ClassCourseSettings classPeriods={CLASS_PERIODS} courseProfiles={courseProfiles} assignments={assignments} onChange={handleUpdateCourseProfile} onSave={handleSaveCourseProfiles} saving={courseProfilesSaving} />';
  assert.equal(off, settings);
  // Only in the Classic view: the new view draws this same screen as its Schedule, and has the page one tab over.
  assert.equal(on.replace(/\s+/g, ' ').trim(), `<> {nv ? null : <Suspense fallback={null}><ClassicStartingValuesRow classes={classes} classId={activeClass?.classId || null} assignments={assignments} /></Suspense>} ${settings} </>`);
  // The row stands before the class and bell settings, so it is the first thing read.
  assert.ok(classesTab.indexOf('<ClassicStartingValuesRow') < classesTab.indexOf('<ClassCourseSettings'));
  // Nowhere else in the Classic workspace.
  assert.equal(workspace.split('<ClassicStartingValuesRow').length - 1, 1);

  // Its code, page and styles come only when the row is drawn; switched off, the build has no import of them.
  assert.match(workspace, /^const ClassicStartingValuesRow = globalThis\.__CLASSIC_STARTING_VALUES__ \? lazy\(\(\) => import\('\.\.\/\.\.\/components\/teacher\/startingValues\/ClassicStartingValuesRow\.jsx'\)\) : null;$/m);
  assert.doesNotMatch(workspace, /^import .*startingValues\//m);
  // One mention of the file, inside the lazy: nothing fetches it before the row is drawn.
  assert.equal(workspace.split('ClassicStartingValuesRow.jsx').length - 1, 1);
});

test('the row opens the one page both views share, for the class in hand', () => {
  const row = read('src/components/teacher/startingValues/ClassicStartingValuesRow.jsx');
  assert.match(row, /^import OpenStartingValues from '\.\/OpenStartingValues\.jsx';$/m);
  assert.match(row, /<OpenStartingValues classes=\{classes\} classId=\{classId\} assignments=\{assignments\}>\{WORDS\.button\}<\/OpenStartingValues>/);
  // The page itself still comes only when the button is pressed: the row imports the opener, its words and its styles.
  assert.deepEqual([...row.matchAll(/^import .*$/gm)].map((line) => line[0]), [
    "import OpenStartingValues from './OpenStartingValues.jsx';",
    "import { CLASSIC_STARTING_VALUES_WORDS as WORDS } from './classicStartingValuesWords.js';",
    "import './startingValues.css';",
  ]);
  assert.doesNotMatch(row, /import\(/);
  // It draws the words file, in order, and nothing else a teacher reads.
  assert.match(row, /<section aria-labelledby="classic-starting-values" [^>]*data-starting-values="classic"/);
  assert.match(row, /<h3 id="classic-starting-values" [^>]*>\{WORDS\.title\}<\/h3>\s*<p className="nls-text">\{WORDS\.does\}<\/p>\s*<p className="nls-text">\{WORDS\.studentsNotice\}<\/p>/);
  const drawn = row.slice(row.indexOf('return (') + 'return ('.length).replace(/\{WORDS\.\w+\}/g, '').replace(/<[^>]*>/g, '').replace(/[\s();}]/g, '');
  assert.equal(drawn, '', 'every word on the row comes from the words file');
  // The new view's row opens the very same component.
  assert.match(read('src/components/teacher/next/ClassSettingsWithStartingValues.jsx'), /^import OpenStartingValues from '\.\.\/startingValues\/OpenStartingValues\.jsx';$/m);
});

test('its words are plain: what it is, what it does, and what students will notice', () => {
  const { title, does, studentsNotice, button } = CLASSIC_STARTING_VALUES_WORDS;
  assert.equal(title, 'How new lessons start');
  assert.equal(button, 'Choose');
  for (const sentence of [does, studentsNotice]) assert.match(sentence, /^[A-Z][^.]*\.$/);
  // The exact sentences: a reworded line is read again by a person before it ships.
  assert.equal(does, 'Choose the due date, late work, sections, questions, and Warm-Up and exit ticket minutes a new lesson begins with, for one class or for all your classes.');
  assert.equal(studentsNotice, 'Students notice nothing until you give a new lesson, and a lesson you have already given does not change.');
  // It names what the page holds: a group added to the page is named here too.
  assert.equal(TEACHING_SETTING_GROUPS.length, 4, 'a new group of settings is named in the Classic row as well');
  for (const word of ['due', 'late', 'sections', 'questions', 'Warm-Up', 'exit ticket']) assert.ok(does.includes(word), word);
  assert.doesNotMatch(JSON.stringify(CLASSIC_STARTING_VALUES_WORDS), /—|\bAI\b/);
});
