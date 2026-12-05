// The top of "My TEAMS grade" (MyTeamsGrade.jsx), rendered through Vite SSR.
//
// A teacher could not find the what-if with a student: it was at the very
// bottom of the card, under every TEAMS grade (25 to 36 of them). And tapping
// a grade's name or score did nothing, where TEAMS opens it. Three things a
// student now sees:
//
//   1. "What if I earn…" right under the projected average, opening the same
//      what-if in place (the tool still loads only when opened), and no
//      second copy at the bottom. The older grade-by-grade what-if, where the
//      server sends no sandbox warning, sits in the same spot.
//   2. A grade with something to open is one button over its name and score
//      that does its first action, named for it ("Open 1. Warm-up…, 92 out
//      of 100"). Nothing to press inside it; the buttons under the grade
//      stay. A grade with nothing to open stays text. "Hide grade" hides the
//      score in its name too.
//   3. "1 grade can be locked in." near the top, with a button that shows
//      those grades; nothing when none can.
//
// Pressing, focus and the lazy load are driven in a browser
// (tests/browser/teacherWorkflow/teamsGradeJourneys.mjs, "top").
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { TEAMS_FILTER, buildTeamsGradebook } from '../../src/platform/student/teamsGradebookModel.js';
import { buildTeamsNextSteps } from '../../src/platform/student/teamsNextStepsModel.js';
import { TEAMS_FIXTURE_NOW, buildMyTeamsGradesFixture, buildNoAverageTeamsFixture } from './fixtures/myTeamsGrades.mjs';
import { buildMyTeamsStepsFixture } from './fixtures/myTeamsSteps.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const NOW = new Date(TEAMS_FIXTURE_NOW);
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const classOf = (payload = buildMyTeamsGradesFixture()) => normalizeMyTeamsGrades(payload).classes[0];
const gradebookFor = (payload) => buildTeamsGradebook(classOf(payload), { now: NOW });
const handlers = { onAction: () => {}, onWhatIf: async () => null, onReload: () => {} };
const itemMarkup = (markup, key) => {
  const start = markup.indexOf(`<article data-teams-item="${key}"`);
  assert.notEqual(start, -1, `${key} is drawn`);
  return markup.slice(start, markup.indexOf('</article>', start));
};
const at = (markup, needle) => {
  const index = markup.indexOf(needle);
  assert.notEqual(index, -1, `${needle} is drawn`);
  return index;
};

const withCard = async (run) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: MyTeamsGrade } = await server.ssrLoadModule('/src/components/student/MyTeamsGrade.jsx');
    await run((props) => renderToStaticMarkup(React.createElement(MyTeamsGrade, { ...handlers, ...props })));
  } finally {
    await server.close();
  }
};

/* ------------------------------------------------- 1. what-if up top */

test('the what-if is right under the projected average, once, for the tool and for the older grade-by-grade one', async () => {
  await withCard(async (render) => {
    // The server that sends next steps and the sandbox warning: the door to the tool.
    const steps = classOf(buildMyTeamsStepsFixture());
    assert.ok(steps.next.sandboxWarning, 'the fixture is the newer answer');
    const door = render({ gradebook: buildTeamsGradebook(steps, { now: NOW }), classGrades: steps, nextSteps: buildTeamsNextSteps(steps, { now: NOW }) });
    // The older answer (no sandbox warning): the grade-by-grade what-if.
    const older = render({ gradebook: gradebookFor() });

    for (const [name, markup] of [['tool', door], ['grade-by-grade', older]]) {
      assert.equal([...markup.matchAll(/<section data-teams-what-if="true"/g)].length, 1, `${name}: one what-if, none at the bottom`);
      const whatIf = at(markup, '<section data-teams-what-if="true"');
      assert.ok(at(markup, 'data-teams-projected') < whatIf, `${name}: under the projected average`);
      assert.ok(whatIf < at(markup, 'data-teams-reload'), `${name}: above Check again`);
      assert.ok(whatIf < at(markup, 'data-teams-filter='), `${name}: above the filters and every grade`);
      assert.ok(whatIf < markup.indexOf('<article data-teams-item='), `${name}: above the first grade`);
      // In the top card, with the average: nothing but the card's own close
      // between the projected average and the what-if.
      const between = markup.slice(at(markup, 'data-teams-projected'), whatIf);
      assert.doesNotMatch(between, /<section|data-teams-step|data-teams-filter/, `${name}: directly under it`);
      // A clearly labelled button, folded until pressed, saying what it gets them.
      assert.match(markup, /<button type="button" aria-expanded="false" aria-controls="[^"]+" data-teams-what-if-open="true" style="[^"]*min-height:44px[^"]*"><span[^>]*><span>What if I earn…<\/span><span[^>]*>See what your average could be\.<\/span><\/span>/, name);
    }
    // The next steps stay under the top card, after the what-if.
    assert.ok(at(door, '<section data-teams-what-if="true"') < at(door, 'data-teams-step'), 'next steps after the what-if');
    // Nothing of the tool until it is opened.
    assert.doesNotMatch(door, /data-teams-what-if-tool|<input/);

    // Where the server withholds the projected average there is no projected
    // box: the older what-if still sits at the top of the card, before the filters.
    const noProjection = buildMyTeamsGradesFixture();
    noProjection.classes[0].projected.shown = false;
    const plain = render({ gradebook: gradebookFor(noProjection) });
    assert.doesNotMatch(plain, /data-teams-projected/);
    assert.ok(at(plain, 'data-teams-average') < at(plain, '<section data-teams-what-if="true"') && at(plain, '<section data-teams-what-if="true"') < at(plain, 'data-teams-filter='));
    // No TEAMS average at all: no what-if (as before).
    assert.doesNotMatch(render({ gradebook: gradebookFor(buildNoAverageTeamsFixture()) }), /data-teams-what-if/);
  });

  // The same what-if: the tool, lazy-loaded with the server's sandbox warning; the older one as it was.
  const card = executableSource(read('src/components/student/MyTeamsGrade.jsx'));
  assert.match(card, /const TeamsWhatIfTool = lazy\(\(\) => import\('\.\/TeamsWhatIfTool\.jsx'\)\);/);
  assert.doesNotMatch(card, /^import [^;]*TeamsWhatIfTool[^;]*;$/m, 'never a static import: it stays out of the first load');
  assert.match(card, /<TeamsWhatIfTool classGrades=\{classGrades\} sandboxWarning=\{classGrades\.next\.sandboxWarning\} onWhatIf=\{onWhatIf\} \/>/);
  assert.equal([...card.matchAll(/<TeamsWhatIfDoor /g)].length, 1);
  assert.equal([...card.matchAll(/<TeamsWhatIf gradebook=/g)].length, 1);
});

/* ------------------------------------------ 2. tap a grade to open it */

test('a grade with something to open is one button over its name and score; the buttons under it stay; nothing nests', async () => {
  await withCard(async (render) => {
    const gradebook = { ...gradebookFor(), defaultFilter: TEAMS_FILTER.ALL };
    const markup = render({ gradebook, onRequestSend: async () => ({ ok: true }) });

    for (const item of gradebook.items) {
      const row = itemMarkup(markup, item.key);
      const open = row.match(/<button type="button" data-teams-open="([^"]+)" aria-label="([^"]+)"[^>]*>([\s\S]*?)<\/button>/);
      if (!item.actions.length) {
        assert.equal(open, null, `${item.key}: nothing to open, plain text`);
        assert.match(row, /<h4[^>]*>[^<]+<\/h4>/, `${item.key}: its name is still the heading`);
        continue;
      }
      assert.ok(open, `${item.key}: the name and score are a button`);
      assert.equal(open[1], item.actions[0].id, `${item.key}: it does the first action`);
      assert.equal(open[2].replace(/&#x27;/g, "'").replace(/&amp;/g, '&'), item.open.label, `${item.key}: named for what it opens`);
      // Inside the heading, so the grade is still a heading; only spans inside.
      assert.match(row, new RegExp(`^<article[^>]*><h4[^>]*><button type="button" data-teams-open="${item.actions[0].id}"`));
      assert.doesNotMatch(open[3], /<(button|a|input|select|div|p|h\d)\b/, `${item.key}: nothing interactive or block-level inside it`);
      assert.ok(text(open[3]).startsWith(item.name), `${item.key}: it shows the name`);
      if (item.scoreText) assert.match(open[3], /data-teams-score/, `${item.key}: and the score`);
      assert.match(row, /data-teams-open="[^"]+"[^>]*style="[^"]*min-height:44px/, `${item.key}: a 44px target`);
      // The buttons under it are all still there, each its own button.
      assert.deepEqual([...row.matchAll(/data-teams-action="([^"]+)"/g)].map((match) => match[1]), item.actions.map((action) => action.id), item.key);
      // "Lock it in" stays its own button, outside the row button.
      if (item.send?.button) assert.ok(row.indexOf('data-teams-send-button') > row.indexOf('</button>'), `${item.key}: Lock it in is separate`);
    }
    // A worked example: the words a screen reader hears.
    assert.match(itemMarkup(markup, 'col-daily-2'), /aria-label="Exit ticket Recovery: 2\. Exit ticket: Two-step equations, 60 out of 100"/);
    assert.match(itemMarkup(markup, 'col-daily-4'), /aria-label="Open the reopened work: 4\. Practice: Slope from two points, Missing"/);

    // "Hide grade": exactly as today on the row (the dots), and no number in the button's name.
    const hidden = render({ gradebook, hidden: true });
    for (const item of gradebook.items.filter((entry) => entry.open)) {
      const row = itemMarkup(hidden, item.key);
      const label = row.match(/data-teams-open="[^"]+" aria-label="([^"]+)"/)[1];
      assert.equal(label.replace(/&#x27;/g, "'").replace(/&amp;/g, '&'), item.open.hiddenLabel, item.key);
      if (typeof item.scoreText === 'string' && /^\d/.test(item.scoreText)) assert.ok(!text(row).includes(` ${item.scoreText} `) && !label.includes(item.scoreText.split('.')[0] + ' out of'), item.key);
    }
    assert.doesNotMatch(text(hidden), /\d+ out of 100/);

    // No way to open (no handler): no row button, as no buttons before.
    assert.doesNotMatch(render({ gradebook, onAction: null }), /data-teams-open/);
  });

  // The press is the item's first action, through the same handler as its button.
  const card = executableSource(read('src/components/student/MyTeamsGrade.jsx'));
  const row = region(card, 'function TeamsGradeItem(', '\n}\n', 'TeamsGradeItem');
  assert.match(row, /const open = item\.open && onAction \? item\.open : null;/);
  assert.match(row, /aria-label=\{hidden \? open\.hiddenLabel : open\.label\}\s*onClick=\{\(\) => onAction\(open\.action, item\)\}/);
});

/* ---------------------------------------------- 3. the lock-in line */

test('"1 grade can be locked in." near the top, with a button to show it; nothing when none can, or when it cannot be asked for here', async () => {
  await withCard(async (render) => {
    const send = { onRequestSend: async () => ({ ok: true }) };
    const markup = render({ gradebook: gradebookFor(), ...send });
    const line = markup.slice(at(markup, '<div data-teams-lock-in-line'), markup.indexOf('</div>', at(markup, '<div data-teams-lock-in-line')));
    assert.equal(text(line), '1 grade can be locked in. Locking in asks your teacher to send it to TEAMS next. It does not change your grade. Show it');
    assert.match(line, /<button type="button" data-teams-lock-in-show="true" style="[^"]*min-height:44px/);
    // Under the what-if, above Check again and the grades.
    assert.ok(at(markup, '<section data-teams-what-if="true"') < at(markup, 'data-teams-lock-in-line'));
    assert.ok(at(markup, 'data-teams-lock-in-line') < at(markup, 'data-teams-reload') && at(markup, 'data-teams-lock-in-line') < at(markup, 'data-teams-filter='));
    // Its list: one more filter, only while some grade can be locked in.
    assert.match(markup, /<button type="button" data-teams-filter="lockIn" aria-pressed="false"[^>]*>Ready to lock in · 1<\/button>/);

    // None can be: no line, no filter.
    const none = render({ gradebook: gradebookFor(buildMyTeamsGradesFixture({ sendRequests: false })), ...send });
    assert.doesNotMatch(none, /data-teams-lock-in|lockIn|can be locked in/);
    // Cannot be asked for from here (no handler, so no "Lock it in" buttons): no line, no filter.
    const unasked = render({ gradebook: gradebookFor() });
    assert.doesNotMatch(unasked, /data-teams-lock-in|data-teams-filter="lockIn"|can be locked in/);
  });

  // "Show it": the list shows them, and the keyboard goes to the first one's "Lock it in".
  const card = executableSource(read('src/components/student/MyTeamsGrade.jsx'));
  assert.match(card, /const showLockIn = \(\) => \{ chooseFilter\(TEAMS_FILTER\.LOCK_IN\); setFindLockIn\(\(count\) => count \+ 1\); \};/);
  // Opening the list remembers the grades it showed, for this class; the list
  // keeps them while it is open, so locking one in does not pull it (and the
  // keyboard) out of the list. (Driven in teamsGradeJourneys.mjs "top".)
  assert.match(card, /setLockInShown\(id === TEAMS_FILTER\.LOCK_IN \? \{ classId: gradebook\.classId, keys: gradebook\.items\.filter\(\(item\) => item\.canLockIn\)\.map\(\(item\) => item\.key\) \} : null\);/);
  assert.match(card, /const groups = teamsItemsFor\(gradebook, activeFilter, \{ lockInKeys: heldKeys \}\);/);
  assert.match(card, /<TeamsLockInLine lockIn=\{lockIn\} onShow=\{showLockIn\} \/>/);
  const effect = region(card, 'useEffect(() => {', '}, [findLockIn]);', 'the focus effect');
  assert.match(effect, /list\.current\?\.querySelector\('\[data-teams-send-button\]:not\(\[aria-disabled="true"\]\)'\)/);
  assert.match(effect, /first\?\.focus\(\{ focusVisible: true \}\);/);
  // The count is the model's (the server's canRequest); the card decides nothing.
  assert.match(card, /const lockIn = onRequestSend \? gradebook\.lockIn : null;/);
  assert.doesNotMatch(card, /canRequest/);
});
