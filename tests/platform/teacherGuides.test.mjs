// TEACHER HELP: ITS SWITCH, THE OWNER'S CHECK, AND THE SHAPE OF A GUIDE
// (docs/plans/2026-12-22-built-in-ai-design.md, part B; decisions AI-5, AI-6).
//
// With the switch off the build must be byte for byte main's. That holds for
// these shapes of the fold and not for others that look the same (a folded `&&`
// inside the bar leaves its `false` behind), so the shapes are held here. The
// proof is still the build: each slice's report carries the two-build diff.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GUIDES, guideById } from '../../src/platform/teacher/guides/guides.js';
import { GUIDE_CHECKS } from '../../src/platform/teacher/guides/guideChecks.js';
import { guideScreen, guidesForScreen, shownGuides } from '../../src/platform/teacher/guides/guideShelf.js';
import { guideTokens, guideWords, liveNames } from '../../src/platform/teacher/guides/guideText.js';
import { TEACHER_GUIDES } from '../../src/platform/teacher/guides/teacherGuidesSwitch.js';
import { ALL_TEACHER_PLACES, TEACHER_PLACES, hasScreen } from '../../src/platform/teacher/nextView/teacherPlaces.js';

const root = new URL('../../', import.meta.url);
const raw = (file) => readFileSync(new URL(file, root), 'utf8');
const squash = (text) => text.replace(/\s+/g, ' ');
const SWITCH = 'globalThis.__TEACHER_GUIDES__';

// 'preview' shows unchecked guides, so it is for the owner's own machine; true needs every guide checked.
const mayShip = (value, checks) => value === false || (value === true && Object.values(checks).every(Boolean));

test('teacher help ships off, and cannot ship on with a guide the owner has not checked', () => {
  assert.equal(TEACHER_GUIDES, false, 'turning teacher help on is the owner\'s decision, asked by the integrator');
  assert.ok(mayShip(TEACHER_GUIDES, GUIDE_CHECKS));
  const checked = Object.fromEntries(GUIDES.map((guide) => [guide.id, '2027-01-08']));
  assert.equal(mayShip(true, checked), true);
  assert.equal(mayShip(true, { ...checked, 'reset-pin': null }), false);
  assert.equal(mayShip('preview', checked), false, 'the preview is never a release');
  const config = raw('vite.config.js');
  assert.match(config, /^import \{ TEACHER_GUIDES \} from '\.\/src\/platform\/teacher\/guides\/teacherGuidesSwitch\.js'$/m);
  assert.match(config, /^\s*'globalThis\.__TEACHER_GUIDES__': JSON\.stringify\(TEACHER_GUIDES\),$/m);
});

test('the owner\'s check has one line for each guide: a date or null', () => {
  assert.deepEqual(Object.keys(GUIDE_CHECKS), GUIDES.map((guide) => guide.id));
  Object.entries(GUIDE_CHECKS).forEach(([id, date]) => {
    if (date === null) return;
    assert.match(date, /^\d{4}-\d\d-\d\d$/, id);
    assert.ok(new Date(`${date}T12:00:00Z`).toISOString().startsWith(date), `${id}: ${date} is not a day`);
  });
});

test('the help is reached only through the folds that leave nothing behind', () => {
  const bar = raw('src/components/teacher/next/TeacherTopBar.jsx');
  const find = raw('src/components/teacher/TeacherQuickSearch.jsx');
  const code = (source) => source.split('\n').map((line) => line.trim()).filter((line) => line.includes(SWITCH) && !line.startsWith('//'));
  assert.deepEqual(code(bar), [
    `const TeacherHelp = ${SWITCH} ? lazy(() => import('../guides/TeacherHelp.jsx')) : null;`,
    `return ${SWITCH}`,
  ]);
  assert.ok(squash(bar).includes(`return ${SWITCH} ? <>{bar}<Suspense fallback={null}><TeacherHelp activeTab={activeTab} activeView={activeView} onOpenScreen={openTab} /></Suspense></> : bar; }`), 'the bar has one folded return, last');
  assert.deepEqual(code(find), [
    `if (${SWITCH}) KIND_TONE.guide = { bg: 'var(--mm-primary-soft)', fg: 'var(--mm-primary-text)', label: 'Guide' };`,
    `const results = ${SWITCH} ? withGuides(found, useGuidesInFind(query, open && withScreens)) : found;`,
    `if (${SWITCH} && result.open) result.open();`,
    `{${SWITCH} && tone.label ? tone.label : kindLabel(result.kind)}`,
  ]);
  const others = readdirSync(new URL('src', root), { recursive: true })
    .map((file) => `src/${file}`.replaceAll('\\', '/'))
    .filter((file) => /\.(jsx?|mjs)$/.test(file) && !/\/guides\//.test(file) && !['src/components/teacher/next/TeacherTopBar.jsx', 'src/components/teacher/TeacherQuickSearch.jsx'].includes(file))
    .filter((file) => /__TEACHER_GUIDES__|teacher\/guides\/|\/guides\/(TeacherHelp|useGuidesInFind|openHelp)/.test(raw(file)));
  assert.deepEqual(others, [], 'nothing else in the app reaches the help');
});

test('a guide the owner has not checked says so, first thing', () => {
  assert.match(squash(raw('src/components/teacher/guides/TeacherHelpPanel.jsx')), /<article className="tg-guide" data-guide=\{guide\.id\}> \{!checked && <p className="tg-mark">Draft\. /);
});

test('every guide has what a teacher in a hurry needs, in short sentences', () => {
  assert.equal(new Set(GUIDES.map((guide) => guide.id)).size, GUIDES.length);
  GUIDES.forEach((guide) => {
    assert.match(guide.id, /^[a-z]+(-[a-z]+)*$/);
    ['title', 'also', 'needs', 'after', 'usual'].forEach((field) => assert.ok(guide[field]?.trim(), `${guide.id} has no ${field}`));
    assert.ok(guide.steps.length >= 3 && guide.steps.length <= 7, `${guide.id}: ${guide.steps.length} steps`);
    assert.ok(guide.wrong.length >= 2, `${guide.id}: what to do when it goes wrong`);
    guide.steps.forEach((step, index) => assert.ok(step.text && step.shows && !guideTokens(step.shows).length, `${guide.id}, step ${index + 1}`));
    const texts = [guide.needs, guide.after, guide.usual, ...guide.steps.map((step) => step.text), ...guide.wrong.flatMap((entry) => [entry.see, entry.fix])].map(guideWords);
    texts.flatMap((text) => text.split(/(?<=[.?!])\s+/)).forEach((sentence) => {
      assert.ok(sentence.split(/\s+/).length <= 22, `${guide.id}: too long: "${sentence}"`);
      assert.doesNotMatch(sentence, /—|;/, `${guide.id}: two sentences, not one: "${sentence}"`);
    });
    guide.for.forEach((key) => { const [tabId, view = null] = key.split(':'); assert.ok(hasScreen(tabId, view, ALL_TEACHER_PLACES), `${guide.id}: no screen ${key}`); });
  });
});

test('one picture for each step, and no picture without a step', () => {
  const pictures = readdirSync(new URL('src/components/teacher/guides/pictures', root)).sort();
  assert.deepEqual(pictures, GUIDES.flatMap((guide) => guide.steps.map((_step, index) => `${guide.id}-${index + 1}.webp`)).sort(),
    'take them again: node tests/browser/teacherGuides/walk.mjs --pictures');
});

test('the pictures show the places and screens by the names they have today', () => {
  const taken = JSON.parse(raw('src/platform/teacher/guides/pictureNames.json'));
  assert.deepEqual(Object.fromEntries(GUIDES.map((guide) => [guide.id, taken[guide.id]])), Object.fromEntries(GUIDES.map((guide) => [guide.id, liveNames(guide)])),
    'a place or screen was renamed: the guides already say its new name, and their pictures show the old one. Take them again: node tests/browser/teacherGuides/walk.mjs --pictures');
});

test('a teacher sees only guides the owner has checked, and only for screens the district has', () => {
  const none = Object.fromEntries(GUIDES.map((guide) => [guide.id, null]));
  assert.deepEqual(shownGuides(false), []);
  assert.deepEqual(shownGuides(undefined), []);
  assert.deepEqual(shownGuides(true, { checks: none }), [], 'not one unchecked guide');
  assert.deepEqual(shownGuides(true, { checks: { ...none, 'reset-pin': '2027-01-08' } }).map((guide) => guide.id), ['reset-pin']);
  assert.equal(shownGuides('preview', { checks: none }).length, GUIDES.length);
  const noGradebook = TEACHER_PLACES.map((place) => ({ ...place, tabs: place.tabs.filter((tab) => tab.key !== 'gradeTransfer:differences') }));
  assert.ok(!shownGuides('preview', { places: noGradebook }).some((guide) => guide.id === 'send-to-teams'), 'a district with no gradebook sync has no guide to it');
});

test('the screen that is open offers its own guides first', () => {
  assert.deepEqual(guidesForScreen(GUIDES, 'access').map((guide) => guide.id), ['first-sign-in', 'reset-pin']);
  assert.equal(guidesForScreen(GUIDES, 'gradeTransfer')[0].id, 'send-to-teams');
  assert.deepEqual(guidesForScreen(GUIDES, 'no-such-screen'), []);
  GUIDES.forEach((guide) => assert.ok(guidesForScreen(GUIDES, guideScreen(guide).tabId, guideScreen(guide).view).includes(guide), guide.id));
  assert.equal(guideById('gone') ?? null, null);
});
