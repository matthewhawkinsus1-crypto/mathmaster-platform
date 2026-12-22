// THE LINKS TO THE PUBLIC PAGES: SIGN-IN AND THE STUDENT FOOTER
// (docs/handoffs/lanes/public-pages.md).
//
// A visitor looks for Privacy, Terms and Contact on the sign-in page before
// any account exists, and a student or a parent beside them looks at the foot
// of Home. Both sets of links are in the pages' one switch, and with it off
// each file must build to exactly what it was. That holds for one shape each,
// held here from the syntax tree:
//
// - LoginScreen.jsx: one conditional on the switch whose other branch is the
//   form expression itself, written twice (a child that folds to `null` would
//   stay in the built list of children);
// - BuildStamp.jsx: the stamp is `today`, and the one return is
//   `switch ? (links, then today) : today`;
// - both take the addresses from publicPagePaths.js (which imports nothing),
//   never from the slot, and draw all three pages from its list.
//
// tests/browser/publicPagesJourneys.mjs (O7, O8) draws them in a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { switchConditionals, switchMentions } from './helpers/publicPagesSwitchFold.mjs';

const root = new URL('../../', import.meta.url);
const raw = (file) => readFileSync(new URL(file, root), 'utf8');
const squash = (text) => text.replace(/\s+/g, ' ').trim();
const LOGIN = 'src/LoginScreen.jsx';
const STAMP = 'src/components/student/BuildStamp.jsx';
const FORM = "linking ? renderLinkForm() : role === 'student' ? renderStudentForm() : renderTeacherForm()";

const linksIn = (text) => {
  assert.match(text, /<nav aria-label="About MathMaster"/, 'the links are a navigation a screen reader can name');
  assert.match(text, /publicPageIds\(\)\.map\(\(page\) =>/, 'all three pages, from the one list');
  assert.match(text, /href=\{publicPagePath\(page\)\}/, 'each is a real link to its address');
  assert.match(text, /\{publicPageLabel\(page\)\}/, 'each shows its page\'s name');
};

test('the sign-in page draws the links after the form, in one conditional whose other branch is the form itself', () => {
  const { source, found } = switchConditionals(LOGIN);
  assert.equal(found.length, 1, 'one conditional in LoginScreen.jsx tests the switch');
  assert.equal(switchMentions(LOGIN).length, 1, 'and nothing else names it');
  const [node] = found;
  assert.equal(node.test.type, 'MemberExpression', 'the switch alone is the test');
  assert.equal(squash(source.slice(node.alternate.start, node.alternate.end)), FORM, 'off, the card ends with the form exactly as before');
  const on = squash(source.slice(node.consequent.start, node.consequent.end));
  assert.ok(on.startsWith(`<>{${FORM}}`), 'on, the same form comes first');
  linksIn(on);
  assert.match(on, /className="mm-login__link"/, 'they look and focus like the page\'s other links (LoginScreen.css, unchanged)');
  assert.doesNotMatch(on, /target=/, 'from sign-in a link opens in the same tab: nothing is in progress to lose');
});

test('the student footer draws the links above the build stamp, and off returns the stamp itself', () => {
  const { source, found } = switchConditionals(STAMP);
  assert.equal(found.length, 1, 'one conditional in BuildStamp.jsx tests the switch');
  assert.equal(switchMentions(STAMP).length, 1, 'and nothing else names it');
  const [node] = found;
  assert.equal(node.test.type, 'MemberExpression', 'the switch alone is the test');
  assert.equal(squash(source.slice(node.alternate.start, node.alternate.end)), 'today', 'off, the stamp is returned exactly as before');
  assert.match(source, /const today = \(\s*<p\s+data-mathmaster-build=\{stamp\.shortSha\}/, '`today` is the stamp itself, not a wrapper');
  assert.equal(source.match(/\breturn\b/g).length, 1, 'the function returns in one place');
  const on = squash(source.slice(node.consequent.start, node.consequent.end));
  linksIn(on);
  assert.ok(on.indexOf('</nav>') < on.indexOf('{today}'), 'the stamp stays the last line of the page');
  assert.match(on, /target="_blank" rel="noopener"/, 'a student\'s work stays open: the page opens beside it');
  assert.match(on, /aria-label=\{`\$\{publicPageLabel\(page\)\} \(opens in a new tab\)`\}/, 'and the link says so, starting with the words it shows');
});

test('both take the addresses from the file that imports nothing, never from the slot', () => {
  for (const file of [LOGIN, STAMP]) {
    const imports = raw(file).split('\n').filter((line) => /^import .*app\/public\//.test(line));
    assert.equal(imports.length, 1, `${file} imports one file of the public pages`);
    assert.match(imports[0], /^import \{ publicPageIds, publicPageLabel, publicPagePath \} from '.*\/app\/public\/publicPagePaths\.js';$/);
  }
});
