/*
 * WHAT THE DECEMBER 2026 ACCESSIBILITY SWEEP FIXED STAYS FIXED
 * (docs/accessibility/2026-12-accessibility-audit.md; WCAG 1.3.1, 2.4.6, 2.4.11, 3.3.2, 4.1.2).
 *
 * The sweep (tests/browser/accessibility/sweep.mjs) read 172 scenes in a
 * browser and found, beside what axe-core's rules count: text fields a screen
 * reader could name only by a placeholder that goes when the teacher types;
 * table columns of buttons with an empty header; the sign-in PIN box named
 * "PIN Show"; screens whose headings went from level 1 to level 3; and, in
 * the new teacher view, no level-1 heading on a phone, controls that Tab left
 * under the bars that stay on screen, and an account menu that stayed open
 * over the page after Tab had left it.
 *
 * The sweep is run by hand, so nothing in CI would notice one coming back.
 * This file is that notice. Three of its checks are scans of the screens'
 * source (nothing here runs a browser), each with cases of its own to prove
 * it can fail; the rest read one rule or one handler where it does its work.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { declared, parseCss } from './helpers/cssRules.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (relative) => readFileSync(path.join(repo, relative), 'utf8');
const sourceFiles = (dir) => readdirSync(dir).flatMap((name) => {
  const file = path.join(dir, name);
  if (statSync(file).isDirectory()) return sourceFiles(file);
  return name.endsWith('.jsx') ? [file] : [];
});
const ALL_SCREENS = sourceFiles(path.join(repo, 'src')).filter((file) => !file.includes(`${path.sep}dev${path.sep}`));
const relative = (file) => path.relative(repo, file).split(path.sep).join('/');

/**
 * The opening tags named `names` in JSX source: { tag, attributes, line, start, end, selfClosing }.
 * A tag runs to the first `>` outside braces and quotes, so an arrow function
 * or a template literal in an attribute does not end it early.
 */
const openingTags = (source, names) => {
  const found = [];
  for (const match of source.matchAll(new RegExp(`<(${names})(?=[\\s>/])`, 'g'))) {
    let depth = 0;
    let quote = '';
    let index = match.index + match[0].length;
    for (; index < source.length; index += 1) {
      const char = source[index];
      if (quote) {
        if (char === '\\') index += 1;
        else if (char === quote) quote = '';
        continue;
      }
      if (char === '"' || char === "'" || char === '`') { quote = char; continue; }
      if (char === '{') { depth += 1; continue; }
      if (char === '}') { depth -= 1; continue; }
      if (depth === 0 && char === '>') break;
    }
    const attributes = source.slice(match.index + match[0].length, index);
    found.push({
      tag: match[1], attributes, start: match.index, end: index + 1,
      selfClosing: attributes.trimEnd().endsWith('/'),
      line: source.slice(0, match.index).split('\n').length,
    });
  }
  return found;
};
/**
 * A tag's own attributes: the names written at the top level of the tag, and whether it spreads an object in
 * (`{...props}`). What sits inside an attribute's value (`onChange={(event) => set({ ...state, id: 1 })}`) is the
 * value's, and names nothing on the tag.
 */
const ownAttributes = (attributes) => {
  let top = '';
  let depth = 0;
  let quote = '';
  let spread = false;
  for (let index = 0; index < attributes.length; index += 1) {
    const char = attributes[index];
    if (quote) {
      if (char === '\\') index += 1;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'" || char === '`') { quote = char; continue; }
    if (char === '{') {
      if (depth === 0 && /^\s*\.\.\./.test(attributes.slice(index + 1))) spread = true;
      depth += 1;
      continue;
    }
    if (char === '}') { depth -= 1; continue; }
    if (depth === 0) top += char;
  }
  return { names: new Set([...top.matchAll(/([A-Za-z][\w-]*)\s*=/g)].map((match) => match[1])), spread };
};
const has = (attributes, name) => ownAttributes(attributes).names.has(name);
const spreads = (attributes) => ownAttributes(attributes).spread;

// ------------------------------------------------- 1. a placeholder is not a name
/**
 * Text fields whose only words for a screen reader are a placeholder: no
 * aria-label, no aria-labelledby, no id a <label htmlFor> could point at, not
 * inside a <label>, and no spread that could carry any of those.
 */
const placeholderOnlyFields = (source) => {
  const labels = [...source.matchAll(/<label(?=[\s>])|<\/label>/g)].map((match) => ({ at: match.index, open: match[0] !== '</label>' }));
  const insideLabel = (at) => labels.filter((label) => label.at < at).reduce((depth, label) => Math.max(0, depth + (label.open ? 1 : -1)), 0) > 0;
  return openingTags(source, 'input|textarea').filter(({ attributes, start }) => {
    if (!has(attributes, 'placeholder')) return false;
    if (/type\s*=\s*["'](hidden|checkbox|radio|file|range|color|submit|button)["']/.test(attributes)) return false;
    if (has(attributes, 'aria-label') || has(attributes, 'aria-labelledby') || has(attributes, 'id') || has(attributes, 'title')) return false;
    if (spreads(attributes)) return false;
    return !insideLabel(start);
  }).map(({ tag, line }) => ({ tag, line }));
};

test('the placeholder scan finds a field named only by its placeholder, and only that', () => {
  assert.deepEqual(placeholderOnlyFields('<input placeholder="Search" value={a} />'), [{ tag: 'input', line: 1 }]);
  assert.equal(placeholderOnlyFields('<textarea\n  placeholder={`Note for ${name}`}\n  onChange={(event) => set(event.target.value > 1)}\n/>').length, 1, 'a > inside braces does not end the tag');
  assert.equal(placeholderOnlyFields('<input placeholder="Search" aria-label="Search students" />').length, 0);
  assert.equal(placeholderOnlyFields('<input aria-labelledby="heading" placeholder="Search" />').length, 0);
  assert.equal(placeholderOnlyFields('<input id="search" placeholder="Search" />').length, 0, 'an id may be a label\'s target: not judged');
  assert.equal(placeholderOnlyFields('<label>Search <input placeholder="e.g. Adler" /></label>').length, 0, 'a field inside its label is named by it');
  assert.equal(placeholderOnlyFields('<label>A <input /></label><input placeholder="Search" />').length, 1, 'a label that has closed names nothing after it');
  assert.equal(placeholderOnlyFields('<input {...field} placeholder="Search" />').length, 0, 'a spread may carry the name: not judged');
  assert.equal(placeholderOnlyFields('<input placeholder="Reason" onChange={(event) => set((state) => ({ ...state, [id]: event.target.value }))} />').length, 1, 'a spread inside a handler is not a spread on the tag');
  assert.equal(placeholderOnlyFields('<input placeholder="Reason" style={{ id: 1, title: 2 }} data-x={`aria-label="no"`} />').length, 1, 'a name inside a value names nothing');
  assert.equal(placeholderOnlyFields('<input type="checkbox" placeholder="x" />').length, 0);
  assert.equal(placeholderOnlyFields('<input value={a} />').length, 0, 'a field with no placeholder is another rule\'s (axe: label)');
});

// The screens where the sweep found such fields in a browser (24 of them, 8 on Attendance History alone).
const FIXED_FIELD_SCREENS = [
  'src/components/teacher/StudentsRoster.jsx',
  'src/AssignmentLibraryBase.jsx',
  'src/components/teacher/PacingControls.jsx',
  'src/components/teacher/AttendanceHistoryPanel.jsx',
  'src/TexasStandardsDashboard.jsx',
  'src/LoginScreen.jsx',
];

test('the teacher screens the sweep fixed name every text field with more than a placeholder', () => {
  for (const file of FIXED_FIELD_SCREENS) {
    assert.deepEqual(placeholderOnlyFields(read(file)), [], `${file}: a text field is named only by its placeholder, which goes as soon as the teacher types. Give it an aria-label (or a <label>).`);
  }
});

// What the scan cannot judge, by file: a field whose <label> is drawn by a component around it (the Data Modeling
// Lab's `Field`), which the source of the field's own file does not show. A file not listed may have none; a listed
// file may have no more than its number, and one that drops below it must be lowered here so it cannot come back.
const UNSWEPT_PLACEHOLDER_ONLY = JSON.parse(read('tests/platform/fixtures/placeholderOnlyFields.json'));

test('no screen gains a text field named only by its placeholder', () => {
  const now = Object.fromEntries(ALL_SCREENS.map((file) => [relative(file), placeholderOnlyFields(readFileSync(file, 'utf8'))]).filter(([, found]) => found.length));
  for (const [file, found] of Object.entries(now)) {
    const allowed = UNSWEPT_PLACEHOLDER_ONLY[file] || 0;
    assert.ok(found.length <= allowed, `${file} has ${found.length} text field(s) named only by a placeholder (line ${found.map((entry) => entry.line).join(', ')}); ${allowed} allowed (tests/platform/fixtures/placeholderOnlyFields.json). Name the new one with an aria-label or a <label>.`);
  }
  for (const [file, allowed] of Object.entries(UNSWEPT_PLACEHOLDER_ONLY)) {
    assert.equal((now[file] || []).length, allowed, `${file} now has ${(now[file] || []).length} such field(s), fewer than the ${allowed} listed: lower its number in tests/platform/fixtures/placeholderOnlyFields.json so it cannot come back.`);
  }
});

// ---------------------------------------------------- 2. a column header says something
/** Header cells with nothing in them: `<th />`, `<th></th>`, `<th style={...}></th>`. */
const emptyHeaderCells = (source) => openingTags(source, 'th').filter(({ attributes, selfClosing, end }) => {
  if (has(attributes, 'aria-label') || has(attributes, 'aria-labelledby') || spreads(attributes)) return false;
  if (selfClosing) return true;
  return /^\s*<\/th>/.test(source.slice(end));
}).map(({ line }) => line);

test('the header scan finds an empty header cell, and only that', () => {
  assert.deepEqual(emptyHeaderCells('<tr><th>Student</th><th></th></tr>'), [1]);
  assert.deepEqual(emptyHeaderCells('<th style={{ padding: 8 }} />'), [1]);
  assert.deepEqual(emptyHeaderCells('<th\n  style={{ padding: 8 }}\n>\n  </th>'), [1]);
  assert.deepEqual(emptyHeaderCells('<th><span className="mm-visually-hidden">Actions</span></th>'), []);
  assert.deepEqual(emptyHeaderCells('<th aria-label="Actions" />'), []);
  assert.deepEqual(emptyHeaderCells('<th>{label}</th>'), []);
  assert.deepEqual(emptyHeaderCells('<thead></thead>'), [], 'a tag that merely starts like one');
});

test('no table in a screen has a header cell with nothing in it', () => {
  // A column of buttons (Open, Details, Confirm link) still needs a header: a screen reader reads the header with
  // every cell, and an empty one reads as "column 6". Words nobody sees go in a span.mm-visually-hidden.
  const found = ALL_SCREENS.flatMap((file) => emptyHeaderCells(readFileSync(file, 'utf8')).map((line) => `${relative(file)}:${line}`));
  assert.deepEqual(found, [], 'an empty <th>: give it words, visually hidden if the column needs none on screen (<span className="mm-visually-hidden">Actions</span>)');
});

test('the visually hidden class those headers use is read and not drawn', () => {
  const rules = parseCss(read('src/index.css'));
  assert.equal(declared(rules, '.mm-visually-hidden', 'position')?.value, 'absolute');
  assert.equal(declared(rules, '.mm-visually-hidden', 'width')?.value, '1px');
  // display: none or visibility: hidden would take the words from a screen reader too.
  assert.equal(declared(rules, '.mm-visually-hidden', 'display'), null);
  assert.equal(declared(rules, '.mm-visually-hidden', 'visibility'), null);
});

// ------------------------------------------------------------- 3. the sign-in PIN box
test('the sign-in PIN box is named by its own label, not by its label and the Show button', () => {
  // The <label> around the PIN box also holds the Show / Hide button, so the name a screen reader computed for the
  // box was "PIN Show". The box carries the label's own words, in both of the screen's modes.
  const source = executableSource(read('src/LoginScreen.jsx'));
  const pin = openingTags(source, 'input').find(({ attributes }) => /name\s*=\s*"passcode"/.test(attributes));
  assert.ok(pin, 'the PIN box (name="passcode") is drawn');
  const label = /aria-label=\{([^}]+)\}/.exec(pin.attributes)?.[1].replace(/\s+/g, ' ').trim();
  assert.ok(label, 'the PIN box has an aria-label');
  const field = region(source, '<label className="mm-login__field">\n          <span className="mm-login__label">{setupMode', 'name="passcode"', 'the PIN field');
  const visible = /<span className="mm-login__label">\{([^}]+)\}<\/span>/.exec(field)?.[1].replace(/\s+/g, ' ').trim();
  assert.equal(label, visible, 'the name a screen reader gets is the label a student sees (WCAG 2.5.3)');
});

// ------------------------------------------------------------------ 4. heading levels
/**
 * The level a screen reader is given for each heading in a file: the tag's
 * own, or its aria-level.
 */
const headingLevels = (source) => openingTags(source, 'h[1-6]').map(({ tag, attributes, line }) => {
  const stated = /aria-level=\{(\d)\}|aria-level="(\d)"/.exec(attributes);
  return { level: Number(stated ? (stated[1] || stated[2]) : tag.slice(1)), line };
});

test('the heading reader gives a tag\'s level, or its aria-level', () => {
  assert.deepEqual(headingLevels('<h3 style={heading}>A</h3><h3 aria-level={2} style={heading}>B</h3><h2 aria-level="4">C</h2>').map((entry) => entry.level), [3, 2, 4]);
});

// Screens whose own title is the page's level-1 heading (drawn by the workspace), and whose sections were level 3:
// a screen reader's heading list went 1, 3, 3, 3. Their section headings are level 2.
const SCREENS_UNDER_A_LEVEL_ONE = [
  'src/AssignmentIntakeBase.jsx',
  'src/components/teacher/PathSimulator.jsx',
  'src/components/teacher/WeeklyPathControls.jsx',
  'src/components/teacher/WeeklyPathExplainer.jsx',
  'src/components/teacher/PacingControls.jsx',
  'src/components/teacher/PathCoverageAudit.jsx',
];

test('the sections of a screen that sits under the page title are level 2, not level 3', () => {
  for (const file of SCREENS_UNDER_A_LEVEL_ONE) {
    const levels = headingLevels(read(file));
    assert.ok(levels.length > 0, `${file} draws headings`);
    assert.equal(levels[0].level, 2, `${file}:${levels[0].line}: its first heading must be level 2 (the page title above it is level 1), not ${levels[0].level}`);
    levels.forEach((entry, index) => {
      if (index) assert.ok(entry.level - levels[index - 1].level <= 1, `${file}:${entry.line} skips a heading level (${levels[index - 1].level} then ${entry.level})`);
    });
  }
});

/** The level a screen reader is given for the heading whose text holds `words`, or null when there is none. */
const headingHolding = (source, words) => {
  const found = openingTags(source, 'h[1-6]').find(({ tag, end }) => {
    const close = source.indexOf(`</${tag}>`, end);
    return close > -1 && source.slice(end, close).includes(words);
  });
  if (!found) return null;
  return headingLevels(source.slice(found.start, found.end))[0].level;
};

test('the heading finder reads the level of the heading that holds the words, and nothing else', () => {
  const source = '<h2>Other</h2><h3 aria-level={2} style={a}>Review {x}</h3><h4>Step</h4>';
  assert.equal(headingHolding(source, 'Review'), 2);
  assert.equal(headingHolding(source, 'Step'), 4);
  assert.equal(headingHolding(source, 'Missing'), null);
});

// The lesson review (Pre-Flight) opens as a dialog over a page whose title is level 1. Its own title was level 3,
// its steps 4 and the warnings inside them 5: a screen reader's list went 1, 3, 4, 5. One level up, everywhere in it.
test('the lesson review dialog starts at level 2 and goes down one level at a time', () => {
  const modal = read('src/components/teacher/LessonPreflightModal.jsx');
  assert.equal(headingHolding(modal, "'Review assignment'"), 2, 'the dialog\'s title is level 2 under the page\'s level 1');
  assert.equal(headingHolding(modal, 'PREFLIGHT_STEPS[index]?.label'), 3, 'each step\'s heading is one below the title');
  // These panels, all under Check, draw their heading at the level they are given: one below the step's heading, which a
  // phone does not draw, so one below the title there.
  for (const panel of ['ClassworkExampleCoveragePanel', 'NewAssignmentRulesPanel', 'RepresentationAudit']) {
    const tag = openingTags(modal, panel);
    assert.equal(tag.length, 1, `${panel} is drawn once`);
    const level = /headingLevel=\{isNarrow \? (\d) : (\d)\}/.exec(tag[0].attributes);
    assert.ok(level, `${panel} is given its heading level`);
    assert.deepEqual([Number(level[1]), Number(level[2])], [3, 4], `${panel}: level 3 on a phone (under the title), 4 on a laptop (under the step)`);
  }
  // A part of a step, drawn by a component of its own (only inside this dialog). RepresentationAudit was held here too
  // while it was in step 1, where no heading followed it; under Check, warnings do, so it is one of the panels above.
  for (const file of ['src/components/teacher/AdaptivePreview.jsx']) {
    const levels = headingLevels(read(file));
    assert.ok(levels.length > 0, `${file} draws a heading`);
    levels.forEach((entry) => assert.equal(entry.level, 3, `${file}:${entry.line}: a part of a step is level 3, not ${entry.level}`));
  }
});

// The Math Tools Lab's bench opens inside the teacher's workspace, under its level-2 "Math Tools Lab", and drew a
// level-1 title of its own: the page had two.
test('the Math Tools Lab leaves the page one level-1 heading', () => {
  const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
  const lab = workspace.indexOf('<MathToolsLab />');
  assert.ok(lab > -1, 'the workspace draws the bench');
  assert.equal(headingHolding(workspace.slice(workspace.lastIndexOf('<h', lab)), 'Math Tools Lab'), 2, 'under the workspace\'s level-2 heading');
  const bench = read('src/dev/MathToolsLab.jsx');
  assert.equal(headingHolding(bench, 'Math Tools Preview Bench'), 3, 'the bench\'s title is one below it');
  headingLevels(bench).forEach((entry) => assert.notEqual(entry.level, 1, `src/dev/MathToolsLab.jsx:${entry.line} is a second level-1 heading`));
});

// Landmarks (axe's advice, not WCAG failures, all fixed with attributes only): a dialog's own header is not a second
// banner; two landmarks in the Response Inspector had one name; the question's reference card was a complementary
// landmark inside the main content on a phone.
test('a drawer\'s header is not read as a second banner of the page', () => {
  for (const [file, marker] of [['src/components/teacher/AssignmentHub.jsx', 'tw-drawer__header'], ['src/components/teacher/StudentProfileDrawer.jsx', "padding: '18px 22px 14px'"]]) {
    const source = read(file);
    const header = openingTags(source, 'header').find(({ attributes }) => attributes.includes(marker));
    assert.ok(header, `${file} draws the dialog's header`);
    assert.match(header.attributes, /\brole="(none|presentation)"/, `${file}:${header.line}: a <header> inside a dialog is announced as the page's banner unless it is given no role`);
  }
});

test('the Response Inspector\'s table region is named apart from the section around it', () => {
  const section = /<section aria-labelledby="inspector-fields"><h3 id="inspector-fields">([^<]+)<\/h3>/.exec(read('src/components/teacher/StudentResponseInspector.jsx'));
  assert.ok(section, 'the Field Comparison section is named by its heading');
  const region = openingTags(read('src/components/teacher/ResponseInspectorFieldView.jsx'), 'div').find(({ attributes }) => /role="region"/.test(attributes));
  assert.ok(region, 'the table scrolls in a region of its own');
  const name = /aria-label="([^"]+)"/.exec(region.attributes)?.[1] || '';
  assert.ok(name, 'and the region is named');
  assert.notEqual(name.trim().toLowerCase(), section[1].trim().toLowerCase(), 'two landmarks with one name cannot be told apart in a screen reader\'s list');
});

test('the reference card is a named region, which may sit inside the main content', () => {
  const card = openingTags(read('src/ReferenceInfoCard.jsx'), 'aside|section|div').find(({ attributes }) => attributes.includes('mathmaster-reference-info-card'));
  assert.ok(card, 'the card is drawn');
  if (card.tag === 'aside') assert.match(card.attributes, /\brole="region"/, 'an <aside> inside <main> cannot be a complementary landmark of its own');
  assert.match(card.attributes, /aria-label="Information you need for this question"/, 'a region is a landmark only with a name');
});

// The sign-in screen's only level-1 heading is in its brand panel, which a phone or tablet does not draw. display: none
// took the heading from screen readers too; the panel is clipped to nothing instead (the lead's decision 1, 2026-12-10).
test('on a phone the sign-in screen keeps its level-1 heading for a screen reader', () => {
  const NARROW = '(max-width: 900px)';
  const rules = parseCss(read('src/LoginScreen.css'));
  assert.notEqual(declared(rules, '.mm-login__brand', 'display', { media: NARROW })?.value, 'none', 'display: none hides the heading from a screen reader too');
  assert.equal(declared(rules, '.mm-login__brand', 'visibility', { media: NARROW }), null);
  assert.equal(declared(rules, '.mm-login__brand', 'position', { media: NARROW })?.value, 'absolute', 'out of the one-column grid, so nothing on screen moves');
  assert.equal(declared(rules, '.mm-login__brand', 'width', { media: NARROW })?.value, '1px');
  assert.equal(declared(rules, '.mm-login__brand', 'height', { media: NARROW })?.value, '1px');
  assert.equal(declared(rules, '.mm-login__brand', 'overflow', { media: NARROW })?.value, 'hidden');
  assert.match(declared(rules, '.mm-login__brand', 'clip', { media: NARROW })?.value || '', /^rect\(0/);
  const login = read('src/LoginScreen.jsx');
  const brand = region(login, '<aside className="mm-login__brand">', '</aside>', 'the brand panel');
  assert.match(brand, /<h1 className="mm-login__headline">/, 'the panel holds the level-1 heading');
  assert.doesNotMatch(brand, /<(button|a|input|select|textarea)\b|tabIndex/, 'and no control, so a panel nobody sees adds no Tab stop');
});

// The Complex Plane Lab's readouts were the only WCAG failure the sweep still found: in the dark theme its blue (3.7:1)
// and purple (3.3:1) value labels were under the 4.5:1 text needs. The owner said yes (2026-12-10) to the theme's own
// lighter blue and purple in the dark theme only, arrows and points with them.
const contrast = (a, b) => {
  const lum = (hex) => {
    const [r, g, b2] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('the contrast reader gives the ratios WCAG gives', () => {
  assert.equal(Math.round(contrast('#000000', '#ffffff') * 10) / 10, 21);
  assert.equal(Math.round(contrast('#1a73e8', '#ffffff') * 100) / 100, 4.51);
});

test('in the dark theme the Complex Plane Lab draws its blue and purple values light enough to read', () => {
  const source = read('src/tools/complexPlane/ComplexPlaneLab.jsx');
  const map = /export const DARK_PLANE_COLORS = Object\.freeze\(\{ '(#[0-9a-f]{6})': '(#[0-9a-f]{6})', '(#[0-9a-f]{6})': '(#[0-9a-f]{6})', '(#[0-9a-f]{6})': '(#[0-9a-f]{6})', '(#[0-9a-f]{6})': '(#[0-9a-f]{6})' \}\);/.exec(source);
  assert.ok(map, 'the four colours and what the dark theme draws them as');
  assert.deepEqual([map[1], map[3], map[5], map[7]], ['#1a73e8', '#8a3ffc', '#d93025', '#137333'], 'the blue, the purple, the red and the green: every colour the lab draws a value in');
  // Against every dark surface the readout can sit on (tokens.css, the dark theme's block).
  const tokens = readFileSync(path.join(repo, 'src/theme/tokens.css'), 'utf8');
  const dark = tokens.slice(tokens.indexOf(":root[data-theme='dark']"));
  const surfaces = ['--mm-page-bg', '--mm-surface', '--mm-surface-sunken', '--mm-surface-muted'].map((name) => new RegExp(`${name}: (#[0-9a-f]{6});`).exec(dark)?.[1]);
  assert.ok(surfaces.every(Boolean), 'the dark surfaces are read');
  for (const [from, to] of [[map[1], map[2]], [map[3], map[4]], [map[5], map[6]], [map[7], map[8]]]) {
    for (const surface of surfaces) {
      assert.ok(contrast(to, surface) >= 4.5, `${to} (for ${from}) on ${surface}: ${contrast(to, surface).toFixed(2)}:1, under 4.5:1`);
    }
  }
  // Only the dark theme changes them; the light theme keeps its own.
  assert.match(source, /export const planeColor = \(color, theme\) => \(theme === 'dark' && DARK_PLANE_COLORS\[color\]\) \|\| color;/);
  // One colour for a value's readout, its point and its arrow, so they still match.
  const visual = region(source, 'function ComplexVisual(', '\n}\n', 'the plane and its readouts');
  assert.match(visual, /color: planeColor\(item\.color \|\| \[[^\]]+\]\[index % 4\], theme\),/);
  assert.match(visual, /fill: item\.color/, 'the point');
  assert.match(visual, /stroke=\{item\.color\}/, 'the arrow');
  assert.match(visual, /style=\{\{ color: item\.color, fontWeight: 800 \}\}/, 'the readout');
  assert.match(visual, /const theme = usePageTheme\(\);/, 'and the theme followed as it changes');
});

// On a phone the mastery matrix shared a grid row with the selected student's card, which kept its 280px: the matrix
// was left about 2px wide, out of sight, with each of its ~28 names still a Tab stop. The two now wrap: side by side
// where the matrix keeps 200px or more, the card under it otherwise. The card was up to 370px, which cut the matrix's
// second standard on a laptop (polish walk row 664); it is 280px. standardsPageJourneys.mjs measures both at five widths.
test('the mastery matrix is never squeezed out of sight beside the student card', () => {
  const source = read('src/TexasStandardsDashboard.jsx');
  const matrix = openingTags(source, 'div').find(({ attributes }) => attributes.includes('aria-label="Student mastery matrix"'));
  assert.ok(matrix, 'the matrix region');
  const row = source.slice(source.lastIndexOf('<div style={{', matrix.start), matrix.start);
  assert.match(row, /display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'flex-start'/, 'a row that wraps, not a grid with a fixed column');
  assert.doesNotMatch(row, /gridTemplateColumns/);
  assert.match(matrix.attributes, /flex: '1 1 200px', minWidth: 0/, 'the matrix takes what is left, and wraps rather than go under 200px');
  const card = openingTags(source, 'aside').find(({ start }) => start > matrix.start);
  assert.ok(card, 'the student card after it');
  assert.match(card.attributes, /flex: '0 1 280px', minWidth: 'min\(100%, 280px\)', boxSizing: 'border-box'/, 'the card at 280px, never under it');
});

// The new view at 200% text: the rail was 76px whatever the text size, and cut "Grading", "TEAMS", "Families" and
// "Students" on every screen of a laptop. It is 76 CSS px at the default size (--mm-px), and grows with the text.
test('the new view\'s rail grows with the text, and is 76px at the default size', () => {
  const rules = parseCss(read('src/components/teacher/next/teacherNext.css'));
  assert.equal(declared(rules, '.tn-rail', 'width', { media: null })?.value, 'calc(76 * var(--mm-px))');
  assert.equal(declared(rules, '.tn-rail', 'flex', { media: null })?.value, '0 0 calc(76 * var(--mm-px))');
  assert.match(read('src/index.css'), /--mm-px: calc\(1rem \/ 18\);/, '--mm-px is one CSS pixel at the default text size, and grows with it');
});

// Pointer targets under 24px with no room around them (WCAG 2.2 2.5.8), on five screens of the new view, measured
// 2026-12-10: each is at least 24px tall now. The classic view draws the same components and gains the same.
test('the small controls the target-size run found are at least 24px tall', () => {
  const live = read('src/components/liveChallenge/LiveChallengeTeacher.jsx');
  assert.match(live, /<input type="range" min="0" max="1" step="0\.01"[\s\S]{0,240}?style=\{\{ display: 'block', width: '100%', minHeight: 24 \}\} \/>/, 'Live Challenge\'s mix sliders');
  const library = read('src/AssignmentLibraryBase.jsx');
  assert.match(library, /style=\{\{ width: 22, minHeight: 24, border: 0,/, 'the folder tree\'s expand button');
  assert.match(library, /flex: 1,\s*minHeight: 24,\s*textAlign: 'left',/, 'the folder tree\'s folder button');
  assert.match(read('src/components/teacher/AttendanceHistoryPanel.jsx'), /onClick=\{\(\) => setExpandedStudentId\(expanded \? null : id\)\} style=\{\{ \.\.\.smallButtonStyle, minHeight: 24,/, 'Attendance\'s "Show history"');
  const teks = read('src/TexasStandardsDashboard.jsx');
  // These two were pinned to an inline minHeight of 24. They wear the teacher screens' shared classes now, so the
  // height is the class's, and it is read from the sheet: still at least 24px, and 34px as it stands.
  const shared = parseCss(read('src/components/teacher/teacherWorkspace.css'));
  for (const [pattern, selector, what] of [
    [/className="tw-chip" aria-pressed=\{view === key\} onClick=\{\(\) => setView\(key\)\} style=\{\{ (?!.*[hH]eight)/, '.tw-chip', 'the TEKS views\' buttons'],
    [/aria-label="Class" className="tw-select" style=\{\{ marginLeft: 'auto' \}\}>/, '.tw-select', 'the class selector'],
  ]) {
    assert.match(teks, pattern, what);
    const height = Number.parseFloat(declared(shared, selector, 'min-height')?.value);
    assert.ok(height >= 24, `${what}: ${selector} is ${height}px tall at least`);
  }
  assert.match(teks, /style=\{\{ minHeight: 24, padding: 0, border: 0, background: 'transparent', color: 'inherit', font: 'inherit',/, 'a student\'s name in the matrix');
  const notices = parseCss(read('src/components/teacher/teamsFailureNotices.css'));
  assert.equal(declared(notices, '.mm-notices__message input', 'min-height')?.value, '24px', 'the notice\'s subject box');
  // And at 200% text on a phone Failure notices ran past the screen's edge: its two kind buttons did not wrap, and the
  // grid's one column grew to hold them. The column may shrink and the buttons wrap; at 100% nothing moves.
  assert.equal(declared(notices, '.mm-notices', 'grid-template-columns')?.value, 'minmax(0, 1fr)');
  assert.equal(declared(notices, '.mm-notices__kinds', 'flex-wrap')?.value, 'wrap');
});

// ------------------------------------------------------------- 5. the new teacher view
const NEW_VIEW_SHEET = 'src/components/teacher/next/teacherNext.css';
const PHONE = '(max-width: 760px)';
const px = (value) => Number(/(-?\d+(?:\.\d+)?)px/.exec(String(value ?? ''))?.[1] ?? NaN);

test('on a phone the new teacher view keeps its level-1 heading for a screen reader', () => {
  // The place's name ("Grading") is the page's only level-1 heading. On a phone it is not drawn; display: none took
  // it from screen readers as well, and every screen of the view had no level-1 heading there.
  const rules = parseCss(read(NEW_VIEW_SHEET));
  assert.equal(declared(rules, '.tn-top__place', 'display', { media: PHONE }), null, 'display: none hides the heading from a screen reader too');
  assert.equal(declared(rules, '.tn-top__place', 'visibility', { media: PHONE }), null);
  assert.equal(declared(rules, '.tn-top__place', 'position', { media: PHONE })?.value, 'absolute', 'taken out of the bar\'s row, as before');
  assert.equal(declared(rules, '.tn-top__place', 'width', { media: PHONE })?.value, '1px');
  assert.match(declared(rules, '.tn-top__place', 'clip', { media: PHONE })?.value || '', /^rect\(0/);
  assert.match(read('src/components/teacher/next/TeacherTopBar.jsx'), /<h1 className="tn-top__place">\{place\.label\}<\/h1>/, 'and it is a level-1 heading');
});

test('the new teacher view scrolls a focused control clear of its top bar, and on a phone of its rail', () => {
  // Tab scrolls a control just into view, which on a phone is under the rail fixed to the foot of the screen (72 of
  // the sweep's 74 covered controls) and, scrolling up, under the sticky top bar. scroll-padding is where the
  // browser stops; it must be at least as tall as what it clears.
  const rules = parseCss(read(NEW_VIEW_SHEET));
  const view = "html[data-teacher-view='new']";
  // `media: null`: the rule that sits in no media query, which is the laptop's.
  const top = px(declared(rules, view, 'scroll-padding-top', { media: null })?.value);
  const barMinHeight = px(declared(rules, '.tn-top', 'min-height')?.value);
  assert.ok(top >= barMinHeight, `scroll-padding-top (${top}px) clears the top bar (at least ${barMinHeight}px tall)`);
  const bottom = declared(rules, view, 'scroll-padding-bottom', { media: PHONE })?.value || '';
  const railItem = px(declared(rules, '.tn-rail__item', 'min-height', { media: PHONE })?.value);
  assert.equal(declared(rules, '.tn-rail', 'position', { media: PHONE })?.value, 'fixed', 'the rail is fixed to the foot of a phone\'s screen');
  assert.ok(px(bottom) >= railItem + 8, `scroll-padding-bottom (${bottom}) clears the rail (its items are ${railItem}px, with its padding)`);
  assert.match(bottom, /env\(safe-area-inset-bottom\)/, 'and the phone\'s own inset, which the rail adds to its height');
  assert.ok(px(declared(rules, view, 'scroll-padding-top', { media: PHONE })?.value) >= top, 'the phone\'s top bar wraps to two rows: at least the laptop\'s room');
});

// Under a contrast theme the system's button edge (src/theme/forcedColors.css) reaches every rail item but "More", a
// <summary>; the forced-colours walk found it with no edge on every phone screen of the view. The owner said yes to the
// same edge for it (2026-12-10). Only under forced colours: nothing is drawn differently in any other theme.
test('under a contrast theme the new view\'s rail "More" keeps an edge, as every other rail item does', () => {
  const rules = parseCss(read(NEW_VIEW_SHEET));
  const forced = '(forced-colors: active)';
  assert.equal(declared(rules, '.tn-rail__more > summary', 'outline', { media: forced })?.value, '1px solid ButtonText', 'the system button edge');
  assert.equal(declared(rules, '.tn-rail__more > summary', 'outline-offset', { media: forced })?.value, '-1px', 'inset by its own width, so nothing moves');
  assert.equal(declared(rules, '.tn-rail__more > summary', 'outline', { media: null }), null, 'and no edge outside a contrast theme');
  assert.equal(declared(rules, '.tn-rail__more > summary', 'outline', { media: PHONE }), null);
  // The focus ring still wins when "More" has focus: it is the more specific rule.
  assert.match(declared(rules, '.tn-rail__item:focus-visible', 'outline')?.value || '', /^3px solid/);
  assert.match(read('src/components/teacher/next/TeacherRail.jsx'), /<details[^>]*className="tn-rail__more"[^>]*>\s*<summary className="tn-rail__item"/, '"More" is a summary of the rail\'s details');
});

test('the new teacher view\'s account menu closes when focus leaves it', () => {
  // Escape and a press outside closed it; Tab did not, and the open menu lay over the controls focus moved on to.
  const source = executableSource(read('src/components/teacher/next/TeacherTopBar.jsx'));
  const effect = region(source, 'const close = (event) => {', '}, []);', 'the menu\'s closing effect');
  const listened = /const events = \[([^\]]+)\]/.exec(effect)?.[1].replace(/['"\s]/g, '').split(',') || [];
  assert.ok(listened.includes('focusin'), 'the menu listens for focus moving');
  assert.ok(listened.includes('keydown') && listened.includes('pointerdown'), 'as well as Escape and a press outside');
  assert.match(effect, /events\.forEach\(\(name\) => window\.addEventListener\(name, close\)\)/);
  assert.match(effect, /events\.forEach\(\(name\) => window\.removeEventListener\(name, close\)\)/, 'and stops listening when the bar is gone');
  // Focus (or a press) inside the menu keeps it open; only a key press inside is judged further (Escape).
  assert.match(effect, /if \(event\.type !== 'keydown' && menu\.contains\(event\.target\)\) return;\s*menu\.open = false;/);
  // Focus is sent back to the menu's button only for Escape: on Tab it must stay where Tab put it.
  assert.match(effect, /if \(event\.type === 'keydown'\) menu\.querySelector\('summary'\)\?\.focus\(\);/);
});

// ------------------------------------------------------------- 6. the assignment hub
test('the assignment hub keeps focus when "Show progress" is replaced by the grades it asked for', () => {
  // The button takes itself away once the grades show. Focus fell to the page behind the hub (a modal), and a
  // screen-reader user was left nowhere. It lands on the section's heading, and only if focus was in fact dropped.
  const source = executableSource(read('src/components/teacher/AssignmentHub.jsx'));
  const load = region(source, 'const loadGrades = async () => {', '} catch (error) {', 'loadGrades, to its catch');
  const afterLoaded = load.slice(load.indexOf('await onLoadClassGrades(key)'));
  assert.match(afterLoaded, /if \(document\.activeElement === document\.body\) document\.getElementById\('assignment-hub-progress'\)\?\.focus\(\);/, 'after the grades arrive, focus that fell to the page goes to the progress heading');
  const heading = openingTags(source, 'h3').find(({ attributes }) => /id="assignment-hub-progress"/.test(attributes));
  assert.ok(heading, 'the progress section has its heading');
  assert.ok(/tabIndex=\{-1\}/.test(heading.attributes), 'a heading takes focus only with tabindex="-1" (it does not join the Tab order)');
});


// A name only a screen reader reads (.mm-visually-hidden, position: absolute) inside a header cell of a table that
// scrolls sideways in its own box must be placed by that cell. With no positioned ancestor it is placed by the page,
// outside the scrolling box: on a 390px phone the Students page and the Google Classroom roster then scrolled sideways
// (document 608 and 602px wide, 2026-12-11). Each such cell is position: relative.
test('a header cell holding a visually hidden name is positioned, so the name stays inside its scrolling table', () => {
  const cells = [];
  for (const file of ALL_SCREENS) {
    const source = readFileSync(file, 'utf8');
    for (const cell of openingTags(source, 'th')) {
      const inside = source.slice(cell.end, source.indexOf('</th>', cell.end));
      if (!/className="mm-visually-hidden"/.test(inside)) continue;
      cells.push(`${relative(file)}:${cell.line}`);
      assert.match(cell.attributes, /position: 'relative'/, `${relative(file)}:${cell.line}: the <th> holding a visually hidden name is position: 'relative'`);
    }
  }
  assert.ok(cells.length >= 8, `the eight header cells were found (${cells.length}: ${cells.join(', ')})`);
});
