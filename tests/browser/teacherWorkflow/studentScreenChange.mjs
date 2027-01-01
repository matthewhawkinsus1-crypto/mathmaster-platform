// SCREEN CHANGES, LANDMARKS AND THE PHONE NAV (student pass 3, NAV-3, NAV-13, NAV-15).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/studentScreenChange.mjs
//
//   (TEACHER_HARNESS_ORIGIN=<origin> if not http://127.0.0.1:5188;
//    PLAYWRIGHT_MODULE / CHROMIUM_PATH as for the other journeys;
//    VIEWPORTS=1366x768,390x844.)
//
// The real App.jsx with `firebase/*` replaced by the in-memory fakes — nothing
// can reach a Firebase project. At each viewport, signed in as Harper:
//
//   S1  Every nav destination, pressed with the keyboard (Enter), moves focus
//       to that screen's h1 (inside its one main landmark, or its only h1) and says the screen's
//       name in the shell's live region. On a phone the folded places are
//       reached through "More".
//   S2  See results → the result page, then browser Back → Assignments: the
//       same, both ways.
//   S3  The nav is one row (≤ 52px) on Home, Assignments and Grades at both
//       sizes; on a phone "More" unfolds the rest and Escape folds them.
//       Prints the heights and where the first assignment starts.
//   S4  No screen scrolls sideways.
//   S5  Home → "See results": the result page's Back reads "← Home" and goes
//       Home (NAV-9), where browser Back would have gone.
//   S6  Assignments: the search, the tab and the marking period survive View
//       Results → browser Back (NAV-21); opening Assignments afresh from the
//       nav starts clean (they live in that history entry, nothing else).
//   S7  A toast shown inside an assignment ("That question has moved") never
//       covers Submit / Check: the button is what a tap at its centre hits.
//       The notice appears with the workspace, never over Home or the loading
//       screen before it (wave-3 gate).
//   S8  A Classroom post for the exit ticket, tapped before it opens (NAV-22):
//       the student lands where they can work now and is told why ("Exit
//       ticket (DOL) is not open right now" / "The exit ticket opens at
//       11:35 AM — here is Classwork meanwhile.").
//
// Exit code 1 on any finding.

import { newSchoolContext } from './schoolClock.mjs';
import { NEW_VIEW, placeControl } from './studentView.mjs';

const { chromium } = await import('../guardedBrowser.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const VIEWPORTS = (process.env.VIEWPORTS || '1366x768,390x844')
  .split(',').map((entry) => entry.split('x').map(Number)).map(([width, height]) => ({ width, height }));
// With questions the student app renders (fixture.js `?questions=real`): in the default lesson, `freeResponse`, the
// question S7 and S8 open was QuestionEngine's "This question could not be displayed".
const asStudent = 'as=student&studentId=910001&questions=real';

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const findings = [];
const expect = (step, condition, detail) => {
  if (!condition) findings.push(`${step}: ${detail}`);
  return condition;
};

const NAV = NEW_VIEW ? '[data-student-frame-places]' : 'nav[aria-label="Student navigation"]';
const MORE = NEW_VIEW ? '[data-place="more"]' : 'button.mm-student-nav__more';
// A phone's places: today's one row over the page; the new view's bar at its foot, an icon over each word.
const NAV_TALLEST = NEW_VIEW ? 64 : 52;
const SEARCH = NEW_VIEW ? '#svn-search' : '#assignments-search';
const PERIOD = NEW_VIEW ? '#svn-period' : '#assignments-period';
const UNFOLD = NEW_VIEW ? '[aria-controls="svn-filters"]' : 'button.mm-assignments-filters__toggle';
// What opens an assignment's page (its results) from a list: "See results" today; on the new view its row, a phone's whole and a laptop's "Open".
const toResults = (page) => (NEW_VIEW
  ? page.locator('[data-student-next] [data-next-row]:is(button), [data-student-next] button[aria-label^="Open "]:not([aria-label^="Open Re"]):not([aria-label*="Math Path"])')
  : page.getByRole('button', { name: 'See results' })).filter({ visible: true }).first();
// Destination label → the screen's name as said (the document title without the suffix).
const DESTINATIONS = [
  { label: 'Grades', said: 'Grades' },
  { label: 'Assignments', said: 'Assignments' },
  { label: 'My Rewards', said: 'My Rewards' },
  { label: 'My Math Path', said: 'My Math Path' },
  { label: 'Tests & Exams', said: 'Tests & Exams' },
  { label: 'Home', said: 'Home' },
];

const screenState = (page) => page.evaluate((navSelector) => {
  const active = document.activeElement;
  const visible = (element) => element.getClientRects().length > 0;
  const nav = [...document.querySelectorAll(navSelector)].find(visible);
  return {
    focusTag: active?.tagName || null,
    focusText: (active?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
    focusInMain: Boolean(active?.closest('main')),
    said: document.querySelector('[data-screen-announcement]')?.textContent || '',
    mains: [...document.querySelectorAll('main, [role="main"]')].length,
    h1s: [...document.querySelectorAll('h1')].filter(visible).length,
    navHeight: nav ? Math.round(nav.getBoundingClientRect().height) : null,
    scrollWidth: document.documentElement.scrollWidth,
    width: document.documentElement.clientWidth,
  };
}, NAV);

// The screen settles: focus on an h1 and the name said, or 4 s.
const settled = async (page, said) => {
  await page.waitForFunction((expected) => document.activeElement?.tagName === 'H1'
    && document.querySelector('[data-screen-announcement]')?.textContent === expected, said, { timeout: 4000 }).catch(() => {});
  return screenState(page);
};

const checkScreen = (step, state, said) => {
  // Inside main — or the screen's only h1 (My Math Path draws its h1 in the
  // header above its main, myMathPathLandmarks.js).
  expect(step, state.focusTag === 'H1' && (state.focusInMain || state.h1s === 1), `focus is on ${state.focusTag} "${state.focusText}", not the screen's h1`);
  expect(step, state.said === said, `the live region said "${state.said}", not "${said}"`);
  expect(step, state.mains === 1, `${state.mains} main landmarks`);
  expect(step, state.h1s >= 1, 'no visible h1');
  expect(step, state.scrollWidth <= state.width + 1, `scrolls sideways: ${state.scrollWidth} > ${state.width}`);
};

const pressDestination = async (page, label, phone) => {
  if (NEW_VIEW) {
    await (await placeControl(page, label)).focus();
    await page.keyboard.press('Enter');
    return;
  }
  const nav = page.locator(NAV).filter({ visible: true }).first();
  let button = nav.locator('a', { hasText: label }).first();
  if (phone && !(await button.isVisible())) {
    const more = nav.locator('button.mm-student-nav__more');
    await more.focus();
    await page.keyboard.press('Enter');
    await button.waitFor({ state: 'visible', timeout: 3000 });
    // Opening More moves focus to its first place (one frame later): let it land.
    await page.waitForFunction(() => document.activeElement?.classList.contains('mm-student-nav__folded'), null, { timeout: 3000 }).catch(() => {});
  }
  button = nav.locator('a', { hasText: label }).first();
  await button.focus();
  await page.keyboard.press('Enter');
};

const measures = [];
for (const viewport of VIEWPORTS) {
  const tag = `${viewport.width}x${viewport.height}`;
  const phone = viewport.width <= 640;
  const context = await newSchoolContext(browser, { viewport, isMobile: phone, hasTouch: phone });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${ORIGIN}/?reset=1&${asStudent}`, { timeout: 180_000 });
  if (NEW_VIEW) await page.locator('[data-student-next="home"] button:visible').first().waitFor({ timeout: 120_000 });
  else await page.getByText(/Welcome, /).first().waitFor({ timeout: 120_000 });
  await page.waitForTimeout(800);

  // S1 — every destination, by keyboard.
  for (const destination of DESTINATIONS) {
    await pressDestination(page, destination.label, phone);
    const state = await settled(page, destination.said);
    checkScreen(`S1 ${tag} ${destination.label}`, state, destination.said);
  }

  // S3 — one row, and More on a phone.
  const heights = {};
  for (const destination of ['Home', 'Assignments', 'Grades']) {
    await pressDestination(page, destination, phone);
    await settled(page, destination);
    const state = await screenState(page);
    heights[destination] = state.navHeight;
    expect(`S3 ${tag} ${destination}`, state.navHeight !== null && ((NEW_VIEW && !phone) || state.navHeight <= NAV_TALLEST), `the nav is ${state.navHeight}px tall (more than one row)`);
    if (destination === 'Assignments') {
      heights.firstAssignmentTop = await page.evaluate(() => {
        const row = document.querySelector('main article');
        return row ? Math.round(row.getBoundingClientRect().top + window.scrollY) : null;
      });
    }
  }
  measures.push(`${tag}: nav ${JSON.stringify(heights)}`);
  if (phone) {
    const nav = page.locator(NAV).filter({ visible: true }).first();
    const more = nav.locator(MORE);
    // The new view's More is a sheet over the page, its places outside the bar.
    const folded = NEW_VIEW ? page.locator('[data-place="rewards"]').first() : nav.locator('a', { hasText: 'My Rewards' });
    expect(`S3 ${tag}`, await more.isVisible(), 'no More button on a phone');
    expect(`S3 ${tag}`, !(await folded.isVisible()), 'My Rewards is not folded on a phone');
    await more.focus();
    await page.keyboard.press('Enter');
    expect(`S3 ${tag}`, (await more.getAttribute('aria-expanded')) === 'true', 'More did not expand');
    expect(`S3 ${tag}`, await folded.isVisible(), 'More did not show My Rewards');
    await page.keyboard.press('Escape');
    expect(`S3 ${tag}`, (await more.getAttribute('aria-expanded')) === 'false', 'Escape did not fold More');
    expect(`S3 ${tag}`, await page.evaluate((selector) => document.activeElement?.matches(selector), MORE), 'Escape did not return focus to More');
  } else {
    expect(`S3 ${tag}`, !(await page.locator(`${NAV} ${MORE}`).first().isVisible()), 'More is drawn on a laptop');
  }

  // S2 — the result page and browser Back.
  await pressDestination(page, 'Assignments', phone);
  await settled(page, 'Assignments');
  const viewResults = toResults(page);
  if (expect(`S2 ${tag}`, await viewResults.count(), 'no See results on Assignments')) {
    await viewResults.focus();
    await page.keyboard.press('Enter');
    const result = await settled(page, 'Assignment result');
    checkScreen(`S2 ${tag} result`, result, 'Assignment result');
    await page.goBack();
    const back = await settled(page, 'Assignments');
    checkScreen(`S2 ${tag} Back`, back, 'Assignments');
  }

  // S5 — a result opened from Home goes back to Home.
  await pressDestination(page, 'Home', phone);
  await settled(page, 'Home');
  // (The new Home has no Finished group: its rows open the same page.)
  const finished = page.getByRole('button', { name: /Finished/ }).filter({ visible: true }).first();
  if (NEW_VIEW || expect(`S5 ${tag}`, await finished.count(), 'no Finished group on Home')) {
    if (!NEW_VIEW && (await finished.getAttribute('aria-expanded')) === 'false') await finished.click();
    const seeResults = toResults(page);
    if (expect(`S5 ${tag}`, await seeResults.count(), 'no See results on Home')) {
      await seeResults.click();
      await settled(page, 'Assignment result');
      const back = NEW_VIEW ? page.locator('button.sv-up:visible, .sv-crumbs__link:visible').first() : page.locator('main button').filter({ hasText: /^← / }).first();
      expect(`S5 ${tag}`, (await back.innerText()).trim() === (NEW_VIEW ? 'Home' : '← Home'), `the result page's Back reads "${(await back.innerText()).trim()}"`);
      await back.click();
      const home = await settled(page, 'Home');
      checkScreen(`S5 ${tag} ← Home`, home, 'Home');
    }
  }

  // S6 — Assignments keeps its search, tab and marking period across View
  // Results and Back, and a fresh visit starts clean.
  await pressDestination(page, 'Assignments', phone);
  await settled(page, 'Assignments');
  const toggle = page.locator(UNFOLD);
  if (await toggle.isVisible()) await toggle.click();
  // Typing in the search reports a finding instead of throwing (a timeout used
  // to end the run with no message, review N4). On a phone an empty search
  // folds the filters: unfold them first.
  const fillSearch = async (value) => {
    const box = page.locator(SEARCH);
    if (!(await box.isVisible().catch(() => false)) && await toggle.isVisible().catch(() => false)) await toggle.click().catch(() => {});
    return box.fill(value, { timeout: 5000 }).then(() => true, (error) => {
      expect(`S6 ${tag}`, false, `could not type ${JSON.stringify(value)} in the search: ${String(error?.message || error).split('\n')[0]}`);
      return false;
    });
  };
  // What a filter holds now. (The new view's phone draws none until it is unfolded, or while a search is on.)
  const held = async (selector) => {
    const box = page.locator(selector);
    if (NEW_VIEW && !(await box.count()) && await toggle.isVisible()) await toggle.click();
    return box.inputValue({ timeout: 5000 }).catch(() => null);
  };
  // A marking period other than the one shown, and a tab other than Active.
  const period = page.locator(PERIOD);
  const periodValues = await period.locator('option').evaluateAll((options) => options.map((option) => option.value));
  const startPeriod = await period.inputValue();
  const chosenPeriod = periodValues.find((value) => value !== startPeriod) || startPeriod;
  await period.selectOption(chosenPeriod);
  const tabs = page.getByRole('tab');
  const tabCount = await tabs.count();
  let chosenTab = null;
  if (expect(`S6 ${tag}`, tabCount > 1, `${tabCount} category tabs`)) {
    // Arrow keys move between the tabs (NAV-23).
    await page.getByRole('tab', { selected: true }).focus();
    await page.keyboard.press('ArrowRight');
    chosenTab = await page.getByRole('tab', { selected: true }).innerText();
    const focusedTab = await page.evaluate(() => {
      const active = document.activeElement;
      const where = `${active?.tagName || 'nothing'}${active?.id ? `#${active.id}` : ''}${active?.getAttribute?.('role') ? ` [${active.getAttribute('role')}]` : ''}`;
      return { ok: active?.getAttribute('role') === 'tab' && active.getAttribute('aria-selected') === 'true', where };
    });
    expect(`S6 ${tag}`, focusedTab.ok, `ArrowRight did not select and focus the next tab (focus is on ${focusedTab.where})`);
    const panel = await page.evaluate(() => {
      const tab = document.querySelector('[role="tab"][aria-selected="true"]');
      const panelNode = tab && document.getElementById(tab.getAttribute('aria-controls'));
      return { role: panelNode?.getAttribute('role'), labelledBy: panelNode?.getAttribute('aria-labelledby'), tabId: tab?.id };
    });
    expect(`S6 ${tag}`, panel.role === 'tabpanel' && panel.labelledBy === panel.tabId, `the tab's panel: ${JSON.stringify(panel)}`);
  }
  await fillSearch('Elimination');
  await page.waitForTimeout(200);
  const resultsButton = toResults(page);
  if (expect(`S6 ${tag}`, await resultsButton.count(), 'no See results after searching')) {
    await resultsButton.click();
    await settled(page, 'Assignment result');
    await page.goBack();
    await settled(page, 'Assignments');
    const kept = await held(SEARCH);
    expect(`S6 ${tag}`, kept === 'Elimination', `the search came back as ${JSON.stringify(kept)}`);
    const keptPeriod = await held(PERIOD);
    expect(`S6 ${tag}`, keptPeriod === chosenPeriod, `the marking period came back as ${JSON.stringify(keptPeriod)}, not ${JSON.stringify(chosenPeriod)}`);
    // The tabs return once the search is cleared, on the tab that was chosen.
    await fillSearch('');
    await page.waitForTimeout(200);
    if (chosenTab) {
      const keptTab = await page.getByRole('tab', { selected: true }).innerText().catch(() => null);
      expect(`S6 ${tag}`, keptTab === chosenTab, `the tab came back as ${JSON.stringify(keptTab)}, not ${JSON.stringify(chosenTab)}`);
    }
    // A fresh visit from the nav starts clean. (On a phone, an empty search
    // folds the filters again: unfold them to type.)
    await fillSearch('Elimination');
    await page.waitForTimeout(200);
    await pressDestination(page, 'Home', phone);
    await settled(page, 'Home');
    await pressDestination(page, 'Assignments', phone);
    await settled(page, 'Assignments');
    const fresh = await held(SEARCH);
    expect(`S6 ${tag}`, fresh === '', `a fresh visit from the nav kept the search ${JSON.stringify(fresh)}`);
    const freshPeriod = await held(PERIOD);
    expect(`S6 ${tag}`, freshPeriod === startPeriod, `a fresh visit kept the marking period ${JSON.stringify(freshPeriod)}`);
    // …and stays clean through See results → Back, untouched: the old view
    // was left in its own entry, not carried into the ones after it.
    const freshResults = toResults(page);
    if (expect(`S6 ${tag}`, await freshResults.count(), 'no See results on a fresh visit')) {
      await freshResults.click();
      await settled(page, 'Assignment result');
      await page.goBack();
      await settled(page, 'Assignments');
      const after = await held(SEARCH);
      expect(`S6 ${tag}`, after === '', `Back onto the fresh visit brought back the search ${JSON.stringify(after)}`);
    }
  }

  // S7 — a toast over the workspace leaves the action bar pressable.
  await page.goto(`${ORIGIN}/assignments/a-today/classwork/99?${asStudent}`);
  const toast = page.locator('.mm-toast').filter({ hasText: 'That question has moved' }).first();
  // Watch, from the first paint, whether the notice ever shows without the
  // workspace (its sticky navigator) under it.
  const early = page.waitForFunction(() => {
    const shown = [...document.querySelectorAll('.mm-toast')].some((node) => /That question has moved/.test(node.textContent || ''));
    if (!shown) return false;
    return { workspace: Boolean(document.querySelector('.mathmaster-assignment-unified-nav')), home: /Welcome, /.test(document.body.innerText) || Boolean(document.querySelector('[data-student-next="home"]')?.getClientRects().length) };
  }, null, { timeout: 60_000, polling: 50 }).then((handle) => handle.jsonValue(), () => null);
  if (expect(`S7 ${tag}`, await toast.waitFor({ timeout: 60_000 }).then(() => true, () => false), 'no "That question has moved" toast')) {
    const first = await early;
    expect(`S7 ${tag}`, first?.workspace === true && first?.home === false, `the notice first showed without the workspace under it: ${JSON.stringify(first)}`);
    // Measure once the workspace's action bar is there, while the notice (10 s) still shows.
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((button) => {
      if (!button.getClientRects().length || !/^(Submit|Check)\b/.test((button.innerText || '').trim())) return false;
      const box = button.getBoundingClientRect();
      return box.bottom > 0 && box.top < window.innerHeight;
    }), null, { timeout: 20_000 }).catch(() => {});
    await page.waitForTimeout(300);
    expect(`S7 ${tag}`, await toast.isVisible(), 'the notice was gone before the workspace opened, so nothing was measured');
    const hit = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll('button')].filter((button) => button.getClientRects().length
        && /^(Submit|Check)\b/.test((button.innerText || '').trim()));
      const button = buttons.find((candidate) => {
        const box = candidate.getBoundingClientRect();
        return box.bottom > 0 && box.top < window.innerHeight;
      });
      if (!button) return { found: false };
      const box = button.getBoundingClientRect();
      const at = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return { found: true, label: button.innerText.trim(), hits: Boolean(at && (at === button || button.contains(at))), covering: at?.closest('.mm-toast') ? 'toast' : at?.tagName };
    });
    if (expect(`S7 ${tag}`, hit.found, 'no Submit or Check button on screen')) {
      expect(`S7 ${tag}`, hit.hits, `a tap on "${hit.label}" lands on ${hit.covering}, not the button`);
    }
  }

  // S8 — a Classroom DOL post before the DOL opens says why it opened Classwork.
  await page.goto(`${ORIGIN}/?launch=a-today&classroomSection=dol&${asStudent}`);
  const detour = page.locator('.mm-toast').filter({ hasText: /Exit ticket \(DOL\) is not open right now/ }).first();
  if (expect(`S8 ${tag}`, await detour.waitFor({ timeout: 60_000 }).then(() => true, () => false), 'a Classroom DOL link before the DOL opens said nothing')) {
    const text = (await detour.innerText()).replace(/\s+/g, ' ');
    expect(`S8 ${tag}`, /The exit ticket opens at \d{1,2}:\d{2}\s?[AP]M — here is (Classwork|Practice|the Warm-Up) meanwhile\./.test(text), `the notice reads "${text}"`);
    await page.waitForFunction(() => /\/assignments\/a-today\/(classwork|practice|warmup)\//.test(location.pathname), null, { timeout: 20_000 }).catch(() => {});
    expect(`S8 ${tag}`, /\/assignments\/a-today\/(classwork|practice|warmup)\//.test(new URL(page.url()).pathname), `landed on ${new URL(page.url()).pathname}`);
  }

  expect(`${tag}`, errors.length === 0, `page errors: ${errors.join(' | ')}`);
  await context.close();
}
await browser.close();

measures.forEach((line) => console.log(line));
if (findings.length) {
  console.log(`\n${findings.length} finding(s):`);
  findings.forEach((finding) => console.log(`  - ${finding}`));
  process.exit(1);
}
console.log('\nScreen changes, landmarks and the phone nav: all checks passed.');
