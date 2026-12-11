// TARGET SIZE NEXT TO A BAR PINNED TO THE SCREEN: the shared reading
// (support/targetSize.mjs) run in a real browser on small fixture pages.
//
// 2026-12-10: on a phone, Families → Failure notices was reported crowded
// because the page was read at the top, where the new view's bottom rail sat
// over its first two rows. The reading now judges a page target where some
// scroll position shows it, against what is pinned to the screen. This proves,
// in a 390×844 touch browser, that the rows of such a page pass, and that a
// target that really is crowded still fails: by a neighbour on the page, by a
// neighbour in the bar, and under a bar the page cannot scroll it clear of.
//
//   node tests/browser/targetSizePinnedBar.mjs
//
// No server: each fixture is set as the page's content. Exits 1 on a failure.
import { collectTargetBoxes, smallTargetsOf } from './support/targetSize.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';

const STYLE = `
  body { margin: 0; font: 16px/1.45 sans-serif; }
  .bar { position: fixed; left: 0; right: 0; bottom: 0; height: 70px; display: flex; justify-content: center; gap: 0; background: #eee; }
  .bar button { width: 77px; height: 60px; }
  .row { display: grid; grid-template-columns: auto 1fr; gap: 12px; align-items: center; padding: 10px 4px 41px; }
  .row input { width: 20px; height: 20px; margin: 0; }
  .row label { display: block; width: 260px; }
`;
// Rows of a tick box and its name (the name is 23px tall at this text size), as on Failure notices.
const rows = (count, top) => `<div style="height:${top}px"></div>${Array.from({ length: count }, (_, index) => `
  <div class="row"><input type="checkbox" id="r${index}"><label for="r${index}">Student ${index + 1}</label></div>`).join('')}`;
const bar = (inner = '<button>Home</button><button>Grading</button><button>More</button>') => `<nav class="bar">${inner}</nav>`;

const FIXTURES = [
  {
    id: 'rows-under-the-bar-at-the-top',
    expect: { failing: 0, crowdedWhereRead: 1 },
    // The first rows sit under the bar at scroll 0; the page scrolls them clear, with room below the last row.
    html: `${rows(3, 760)}<div style="height:400px"></div>${bar()}`,
  },
  {
    id: 'a-page-that-cannot-scroll-clear',
    expect: { failingAtLeast: 1 },
    // One row, the page exactly the screen's height: the row is only ever seen under the bar.
    html: `<div style="height:844px;overflow:hidden">${rows(1, 760)}</div>${bar()}`,
  },
  {
    id: 'crowded-on-the-page',
    expect: { failingAtLeast: 2 },
    // Two 20px buttons 2px apart, in the page, well clear of the bar.
    html: `<div style="height:200px"></div><button style="width:20px;height:20px;padding:0">a</button><button style="width:20px;height:20px;padding:0;margin-left:2px">b</button><div style="height:1200px"></div>${bar()}`,
  },
  {
    id: 'crowded-in-the-bar',
    expect: { failingAtLeast: 2 },
    // Two 20px buttons side by side in the pinned bar.
    html: `<div style="height:1600px"></div>${bar('<button style="width:20px;height:20px;padding:0">x</button><button style="width:20px;height:20px;padding:0">y</button>')}`,
  },
];

const browser = await chromium.launch(launchOptions);
const failures = [];
try {
  for (const fixture of FIXTURES) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>${STYLE}</style></head><body>${fixture.html}</body></html>`);
    const boxes = await page.evaluate(collectTargetBoxes, { rootSelector: 'body' });
    const result = smallTargetsOf(boxes);
    const names = result.failing.map((target) => target.name);
    const pinnedCount = boxes.filter((target) => target.fixed).length;
    const { expect } = fixture;
    let fine = pinnedCount > 0 || fixture.id === 'crowded-on-the-page';
    if ('failing' in expect) fine = fine && result.failing.length === expect.failing;
    if ('failingAtLeast' in expect) fine = fine && result.failing.length >= expect.failingAtLeast;
    if (expect.names) fine = fine && expect.names.every((name) => names.includes(name));
    if ('crowdedWhereRead' in expect) {
      // Read as if the page could not scroll: the rows under the bar must fail, or the fixture proves nothing.
      const asRead = smallTargetsOf(boxes.map((target) => (target.fixed ? { ...target, view: { ...target.view, maxScrollY: target.view.scrollY } } : target)));
      fine = fine && asRead.failing.length >= expect.crowdedWhereRead;
    }
    console.log(`${fine ? 'ok  ' : 'FAIL'} ${fixture.id.padEnd(34)} measured=${result.measured} pinned=${pinnedCount} under24=${result.undersized} bySpacing=${result.bySpacing} failing=${result.failing.length} ${JSON.stringify(names)}`);
    if (!fine) failures.push(`${fixture.id}: expected ${JSON.stringify(expect)}, got failing ${JSON.stringify(names)} (pinned targets read: ${pinnedCount})`);
    await context.close();
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.error(`targetSizePinnedBar: ${failures.length} failure(s)\n - ${failures.join('\n - ')}`);
  process.exit(1);
}
console.log(`targetSizePinnedBar: ${FIXTURES.length} fixtures as expected.`);
