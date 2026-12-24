// The MathMaster extension under both teacher views: it needs nothing of a
// MathMaster page but the functions on its window, and every screen it names,
// it names as each view does.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { callFamilyBridge } from '../../extensions/mathmaster/lib/chromeTabs.js';
import { NEW_VIEW, PLACES } from '../../extensions/mathmaster/lib/mathmasterPlaces.js';
import { ALL_TEACHER_PLACES } from '../../src/platform/teacher/nextView/teacherPlaces.js';

const ROOT = 'extensions/mathmaster';
const files = readdirSync(ROOT, { recursive: true }).map((name) => name.replaceAll('\\', '/')).filter((name) => /\.(js|html)$/.test(name));
const read = (file) => readFileSync(`${ROOT}/${file}`, 'utf8');

test('each place named for the new view is one the new view has, under that name', () => {
  for (const [what, path] of Object.entries(NEW_VIEW)) {
    const [placeLabel, tabLabel, view] = path.split(' → ');
    const place = ALL_TEACHER_PLACES.find((entry) => entry.label === placeLabel);
    assert.ok(place, `${what}: the new view has a place called ${placeLabel}`);
    const tab = place.tabs.find((entry) => entry.label === tabLabel);
    assert.ok(tab, `${what}: ${placeLabel} has a screen called ${tabLabel}`);
    if (view) assert.ok(tab.keywords.includes(view.toLowerCase()), `${what}: ${view} is on ${tabLabel}`);
  }
  // The screen with the tool, not only a screen that exists.
  const teams = ALL_TEACHER_PLACES.find((entry) => entry.label === 'TEAMS').tabs;
  const holding = (words) => teams.filter((entry) => entry.keywords.includes(words)).map((entry) => `TEAMS → ${entry.label}`);
  assert.deepEqual(holding('match lessons'), [NEW_VIEW.matchLessons]);
  assert.deepEqual(holding('choose lessons'), [NEW_VIEW.chooseLessons]);
});

test('every sentence that sends a teacher to a screen names it in both views', async () => {
  const before = globalThis.chrome;
  globalThis.chrome = { scripting: { executeScript: async () => [{ result: { missing: true } }] } };
  try {
    await assert.rejects(callFamilyBridge(1)('status'), (error) => {
      for (const name of ['Discipline Tracker', NEW_VIEW.discipline, 'Parent Contact → Message a family', NEW_VIEW.message]) {
        assert.ok(error.message.includes(name), `"${error.message}" says ${name}`);
      }
      return true;
    });
  } finally {
    globalThis.chrome = before;
  }

  // The page's own lines take the names from the list. Its fixed lines say them, for the words that must stay as they
  // are: the last automatic run's line, and the files kept the same as the two older extensions'.
  const panel = read('panel.js');
  assert.doesNotMatch(panel, /open Grade Export →|Open Grade Export to send|\(Discipline Tracker → /i, 'no line of the page names the classic screen alone');
  for (const key of Object.keys(PLACES)) {
    assert.ok(`${panel}${read('lib/chromeTabs.js')}`.includes(`\${PLACES.${key}}`), `${key} is used`);
  }
  const page = read('panel.html').replace(/<[^>]+>/g, '').replaceAll('&amp;', '&');
  for (const name of ['gradeExport', 'matchLessons', 'discipline', 'message']) assert.ok(page.includes(NEW_VIEW[name]), `the page says ${NEW_VIEW[name]}`);
});

test('it asks MathMaster for its functions only: no selector, no address of a screen, so neither view can break it', () => {
  // What runs in a MathMaster tab is one function, bridgeCall's, and it reads window[key] and nothing else.
  const tabs = read('lib/chromeTabs.js');
  const start = tabs.indexOf('const bridgeCall');
  const bridge = tabs.slice(start, tabs.indexOf('};\n', tabs.indexOf('return result?.value;', start)));
  assert.ok(start > 0 && bridge.includes('window[key]'));
  assert.doesNotMatch(bridge, /document|location|querySelector/);
  // And no file names an address inside MathMaster: only the two sites.
  for (const file of files) {
    for (const [, path] of read(file).matchAll(/https:\/\/(?:mathmaster-aleks\.web\.app|app\.mathmasterlearning\.org)(\/[^'"`\s]*)/g)) {
      assert.equal(path, '/*', `${file} names a MathMaster screen's address`);
    }
  }
  assert.ok(files.length > 15, 'every file was read');
});
