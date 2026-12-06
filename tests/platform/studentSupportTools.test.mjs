// The student's "Support tools": what they can use, in neutral words, with no
// need to know why they have it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { getStudentSupportPresentation, studentSupportTools } from '../../src/studentSupport.js';
import { buildSupportProjection } from '../../functions/shared/supportProfileModel.mjs';
import { region } from './helpers/sourceContract.mjs';
import { appFactorySeam, appFactorySource } from './helpers/appScreens.mjs';

const NOW = Date.parse('2026-09-30T15:00:00Z');
const profile = (accommodations, { status = 'active', modifications = [] } = {}) => buildSupportProjection({
  revisions: [{ id: 'r1', revisionId: 'r1', revision: 1, status, effectiveStart: '2026-08-17', inclusionStatus: false, accommodations, modifications }],
  todayKey: '2026-09-30',
});
const a = (id, params = {}) => ({ id, params, appliesTo: [] });

test('only student-facing tools appear, under their neutral names', () => {
  const tools = studentSupportTools(profile([
    a('text-to-speech'), a('calculator'), a('graph-paper'), a('extra-time', { dueDateExtension: { mode: 'school-days', value: 1 } }),
    a('check-for-understanding'), a('declutter-ui'),
  ], { modifications: [a('reduce-complexity')] }), { nowValue: NOW });
  assert.deepEqual(tools.tools.map((tool) => tool.label), ['Read aloud', 'Calculator', 'Graph paper']);
  const words = JSON.stringify(tools);
  assert.doesNotMatch(words, /\b(iep|504|mod|modif\w*|accommodat\w*|inclusion|extra time|special)\b/i);
});

test('teacher-attached materials are listed as links; none means nothing is shown', () => {
  const withLinks = studentSupportTools(profile([a('study-sheet', { resources: [{ label: 'Slope notes', url: 'https://docs.example.test/slope' }] })]), { nowValue: NOW });
  assert.deepEqual(withLinks.resources, [{ supportId: 'study-sheet', group: 'Study sheet', label: 'Slope notes', url: 'https://docs.example.test/slope' }]);
  assert.equal(withLinks.any, true);
  assert.equal(studentSupportTools(profile([a('study-sheet', { resources: [] })]), { nowValue: NOW }).any, false);
  // A link written straight to Firestore, around the editor's check, never renders.
  const smuggled = buildSupportProjection({
    revisions: [{ id: 'r1', revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17', inclusionStatus: false, modifications: [],
      accommodations: [{ id: 'study-sheet', appliesTo: [], params: { resources: [{ label: 'x', url: 'javascript:alert(1)' }, { label: 'y', url: 'http://plain.example.test' }] } }] }],
    todayKey: '2026-09-30',
  });
  assert.deepEqual(studentSupportTools(smuggled, { nowValue: NOW }).resources, []);
  assert.equal(studentSupportTools(profile([a('declutter-ui')]), { nowValue: NOW }).any, false, 'automatic supports need no tool');
  assert.equal(studentSupportTools(profile([a('text-to-speech')], { status: 'inactive' }), { nowValue: NOW }).any, false);
  assert.equal(studentSupportTools({}, { nowValue: NOW }).any, false);
});

test('graph paper reaches the scratchpad only for a student entitled to it', () => {
  assert.equal(getStudentSupportPresentation({ accommodations: ['graph-paper'] }).graphPaper, true);
  assert.equal(getStudentSupportPresentation({ accommodations: ['text-to-speech'] }).graphPaper, false);
  const engine = readFileSync(new URL('../../src/QuestionEngine.jsx', import.meta.url), 'utf8');
  // The STAAR screen's Graph/Draw is graph paper for every student on it, as
  // the test's is (STAAR mode, staarShell.test.mjs): a tool of that screen,
  // not the support. Anywhere else, only a student entitled to it; and only
  // that student's opening is recorded as the support used (below).
  assert.match(engine, /gridBackground=\{supportPresentation\.graphPaper === true \|\| hostToolbar\}/);
  assert.match(engine, /const hostToolbar = presentation === 'staar';/);
  const open = region(engine, 'const openScratchpad = async () => {', '\n  };', 'openScratchpad');
  assert.match(open, /if \(supportPresentation\.graphPaper\) reportSupportEvidence\('graph-paper', 'used'\);/);
  const overlay = readFileSync(new URL('../../src/ScratchpadOverlay.jsx', import.meta.url), 'utf8');
  const redraw = region(overlay, 'const redraw = () => {', 'strokes.forEach', 'redraw');
  assert.match(redraw, /if \(gridBackground\) \{/);
});

test('the panel is for real student work only, and an opened link is a recorded use', () => {
  // Since the App split (slice 7) createAssignmentWorkspaceView draws the panel
  // (src/app/student/assignmentWorkspaceView.jsx), so the import is its own.
  const app = appFactorySource('createAssignmentWorkspaceView');
  assert.match(app, /import StudentSupportTools from '\.\.\/\.\.\/components\/student\/StudentSupportTools\.jsx';/);
  // The recorder is still App's; the view is handed it by name.
  assert.ok(appFactorySeam('createAssignmentWorkspaceView').parameters.includes('recordStudentSupportEvidence'));
  assert.match(readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8'), /^ {2}const recordStudentSupportEvidence = \(\{$/m);
  const mount = region(app, '{!preview && user?.role === \'student\' && (\n                <StudentSupportTools', '/>', 'Support tools mount');
  assert.match(mount, /onResourceOpened=\{\(supportId\) => \{ (?:notePlatformLinkOpened\(\); )?recordStudentSupportEvidence\(\{ supportId, eventType: 'used'/);
  const panel = readFileSync(new URL('../../src/components/student/StudentSupportTools.jsx', import.meta.url), 'utf8');
  assert.match(panel, /rel="noopener noreferrer"/);
  assert.match(panel, /onClick=\{\(\) => onResourceOpened\?\.\(resource\.supportId\)\}/);
  assert.match(panel, /if \(!any\) return null;/);
});

// Top-level @media blocks of a stylesheet, found by brace matching.
const mediaBlocks = (css) => {
  const blocks = [];
  let at = css.indexOf('@media');
  while (at !== -1) {
    const open = css.indexOf('{', at);
    let depth = 1;
    let index = open + 1;
    while (depth > 0 && index < css.length) {
      if (css[index] === '{') depth += 1;
      if (css[index] === '}') depth -= 1;
      index += 1;
    }
    blocks.push({ query: css.slice(at, open).trim(), body: css.slice(open + 1, index - 1) });
    at = css.indexOf('@media', index);
  }
  return blocks;
};

// Pass 3: the navigator starts compact on every size, so the panel no longer
// rides in its expanded half (a phone would only reach it behind "Show
// progress"). It is in the chip's panel, and the chip is always there for a
// student where the header is hidden (tests/browser/teacherWorkflow/
// assignmentChromeJourneys.mjs opens it on a 390×844 phone).
test('where the assignment header is hidden, the same panel is behind the always-present chip', () => {
  // The navigator is drawn by createAssignmentWorkspaceView since the App split (slice 7).
  const app = appFactorySource('createAssignmentWorkspaceView');
  const nav = region(app, 'className={`mathmaster-assignment-unified-nav', '</nav>', 'assignment navigator');
  assert.match(app, /const assignmentChipShown = !preview && user\?\.role === 'student';/);
  assert.match(nav, /\{assignmentChipShown && \(\s*<button/);
  const chipPanel = region(nav, '<div id="mathmaster-assignment-status-panel"', '</div>\n            )}', 'the chip panel');
  assert.doesNotMatch(nav, /\{!assignmentNavigationCollapsed && !preview && user\?\.role === 'student' && \(\s*<StudentSupportTools/, 'not only in the expanded navigator');
  const narrow = region(chipPanel, "{!preview && user?.role === 'student' && (", '/>', 'narrow Support tools mount');
  assert.match(narrow, /<StudentSupportTools\s+className="mathmaster-narrow-support-tools"/);
  assert.match(narrow, /onResourceOpened=\{\(supportId\) => \{ (?:notePlatformLinkOpened\(\); )?recordStudentSupportEvidence\(\{ supportId, eventType: 'used'/);
  const panel = readFileSync(new URL('../../src/components/student/StudentSupportTools.jsx', import.meta.url), 'utf8');
  assert.match(panel, /className=\{`mathmaster-support-tools\$\{className \? ` \$\{className\}` : ''\}`\}/);

  const stylesheets = ['../../src/App.css', '../../src/components/student/MathToolMobileLayout.css']
    .map((file) => readFileSync(new URL(file, import.meta.url), 'utf8'));
  assert.match(stylesheets[0], /^\.mathmaster-narrow-support-tools \{\n {2}display: none;\n\}/m, 'hidden wherever the header shows');
  // The chip and its panel show exactly where the header is hidden.
  const chipShows = /\.mathmaster-assignment-screen \.mathmaster-assignment-status-chip \{\s*display: block;/;
  const hidesHeader = /\.mathmaster-assignment-screen \.mathmaster-assignment-header[^{]*\{\s*display: none/;
  const showsPanel = /\.mathmaster-assignment-screen \.mathmaster-narrow-support-tools \{\s*display: block;/;
  const headerless = stylesheets.flatMap(mediaBlocks).filter((block) => hidesHeader.test(block.body));
  assert.ok(headerless.length >= 2, 'phone portrait and short landscape both hide the header');
  headerless.forEach((block) => assert.match(block.body, showsPanel, `${block.query} hides the header, so it must show the panel`));
  const chipBlocks = stylesheets.flatMap(mediaBlocks).filter((block) => chipShows.test(block.body));
  assert.ok(chipBlocks.length >= 1, 'a stylesheet shows the chip');
  headerless.forEach((block) => assert.ok(
    chipBlocks.some((chip) => block.query.split(/,\s*/).every((part) => chip.query.includes(part.replace('@media ', '').trim())) || chip.query === block.query),
    `${block.query} hides the header, so the chip must show there`,
  ));
});
