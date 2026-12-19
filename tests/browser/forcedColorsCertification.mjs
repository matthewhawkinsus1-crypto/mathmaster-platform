/*
 * FORCED COLOURS CERTIFICATION: THE CERTIFIED SCENES UNDER WINDOWS' CONTRAST THEMES.
 *
 *   npx vite --config tests/browser/forcedColors.vite.config.mjs --host 127.0.0.1 --port 5198 --strictPort &   # stubbed standalone harnesses
 *   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &                                          # the real app, in memory
 *   node tests/browser/forcedColorsCertification.mjs      # exits 1 on any finding
 *
 *   AUDIT_ORIGIN (default http://127.0.0.1:5198: the stubbed harness server, as
 *   the accessibility certification needs it, under a cache of its own:
 *   forcedColors.vite.config.mjs), TEACHER_HARNESS_ORIGIN (default
 *   http://127.0.0.1:5188), ONLY=<screen id>[,...], VIEWPORT=<viewport id>[,...]
 *   (desktop, phone; empty is both: CI walks each in a job of its own),
 *   PLAYWRIGHT_MODULE /
 *   CHROMIUM_PATH, FORCED_COLORS_ARTIFACTS for report.json (default
 *   tests/browser/artifacts/forcedColors, git-ignored).
 *
 * WHY. Students with low vision use Windows' contrast themes on school laptops.
 * The browser then draws every page in the theme's system colours: no
 * background but Canvas, no box-shadow, no gradient. A filled button lost its
 * edge, the page a student was on looked like every other in the navigation,
 * and nothing checked it (src/theme/forcedColors.css gives these back).
 *
 * WHAT. Every certified scene (accessibilityCertification.mjs: the student
 * screens, the exam-practice chip, the teacher's) and the rounds' own screens,
 * a Graph Feature Rush and a Graph the Line round in the student's arena
 * (LIVE_CHALLENGE_ROUND_SCREENS, which the large-text runs measure), at
 * 1366x768 and 390x844 with touch, read under forced colours in a dark contrast
 * theme and in a light one by tests/browser/forcedColorsAudit.mjs, judged by
 * scripts/lib/forcedColors.mjs. A run that names no screen leaves out the Math
 * Tools Lab's 24 tools and the Work Views they open (`ownJob` screens), as the
 * certification does: the theme workflow reads them in a job of its own,
 * forced-colours-lab (ONLY=teacher-math-tools-lab,teacher-math-tools-lab-work-view
 * and the new teacher view's screens). It fails:
 *
 *   mm-forced-focus-not-drawn     a Tab stop that, focused as a keyboard focuses
 *                                 it, shows nothing (a box-shadow ring, a
 *                                 background, an outline set to none)
 *   mm-forced-state-colour-only   a selected, pressed, checked or current control
 *                                 that looks the same as one of its kind that is
 *                                 not (its state was only a colour or a background)
 *   mm-forced-edge-lost           a control whose edge was its fill, gradient or
 *                                 shadow and has no border or outline left
 *   mm-forced-math-colour-kept    a formula not drawn in the colour the theme
 *                                 gives the text around it (one the switch to
 *                                 the light theme left white on its white page)
 *   mm-forced-plane-paint         a coordinate plane not drawn in the theme's
 *                                 colours: its board not Canvas, a line, mark or
 *                                 word in a colour of its own, translucent, or
 *                                 under 3:1 against Canvas, or its focus ring
 *                                 not a colour of the theme
 *   mm-forced-drawing-paint       any other drawing that says something (a
 *                                 number line, a mapping diagram, the 3D model, a
 *                                 progress wheel, a line drawn over the page) not
 *                                 drawn in the theme's colours, judged as a plane
 *                                 is, and again with it or a part of it focused
 *
 * THE PLANES. The certified scenes show the shared plane in a tool (Graphing, and
 * the Math Tools Lab's), and no other kind of plane. So the walk also reads
 * every kind on one page (PLANE_SCREENS, forcedColorsPlanes.html, on the stubbed
 * server): the graph workspace with points placed and a curve drawn, a figure's
 * static graph with its dashed and vertical lines and shaded half-planes, Graph
 * Story's sketch, the Live Challenge rounds' graphs and a revealed line, and the
 * graphing calculator's board, each scene read for its planes alone.
 *
 * THE OTHER DRAWINGS. The Math Tools Lab shows the number line and the mapping
 * diagram (in each tool and its Work View), and no certified scene the rest. So
 * the walk reads every kind on a page of its own too (DRAWING_SCREENS,
 * forcedColorsDrawings.html): both number lines with their ends, rays and an end
 * being placed, the mapping diagram with its arrows, the 3D model with its
 * planes and their common point, My Math Path's mastery wheel at every level,
 * the CCMR readiness wheels in every state and a graph matched to a story, read
 * as the page opens and again with a domain value chosen and a wedge named; and
 * the mastery wheel in the app, on the student's My Math Path.
 *
 * THE CUES THAT ARE NOT COLOUR. What colour alone told apart has a cue of its
 * own now (WCAG 1.4.1), drawn on planes and wheels like any other part: the
 * names on lines and the constraints' rings, the wheels' fills and round marks,
 * Graph the Line's badge for a line drawn without the method. The walk reads
 * them on their page (CUE_SCREENS, colourAloneCues.html), as it opens and with
 * that line drawn.
 *
 * HOW. Chromium draws forced colours when Playwright emulates them, and a
 * contrast theme sets prefers-color-scheme from its Canvas, as Windows tells
 * Chromium: `forcedColors: 'active'` with `colorScheme` 'dark' stands for a dark
 * contrast theme, 'light' for a light one. Each screen is opened once per
 * viewport under forced colours on a device in its dark contrast theme, and each
 * scene is driven there as the certification drives it; then the scene is read,
 * the device is switched to its light contrast theme (a standalone harness,
 * which does not follow the device, is put in the light theme with it, as the
 * contrast review puts one in the dark, once the browser has drawn it in the
 * new contrast theme, the order in which the app follows the device), read
 * again, and switched back before the next scene is driven. Every formula on
 * screen is typeset before the switch and before each reading. The palette is
 * the device's, so the second reading is of the light theme throughout. A
 * reading focuses every Tab stop and blurs it again, so what focus opens and
 * leaves open (a phone's math keypad) is read by the next reading too.
 *
 * tests/browser/forcedColorsSelfTest.mjs shows each rule finding a planted
 * defect, and passing its fixed twin, on pages written there.
 *
 * NOTHING LEAVES LOCALHOST: every context aborts non-local requests.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { settleForAudit } from './accessibilityAudit.mjs';
import {
  CERTIFIED_SCREENS, LIVE_CHALLENGE_ROUND_SCREENS, SCREENS, STUBBED_PROBE, VIEWPORTS, newScreenContext, sceneLabel, sceneScope, screensToRun,
  servesStubbedServices,
} from './accessibilityCertification.mjs';
import { auditForcedColors, waitForFormulas } from './forcedColorsAudit.mjs';
import { drawLineWithoutMethod, openCues } from './colourAloneCues.mjs';
import { FORCED_COLORS_RULE_IDS } from '../../scripts/lib/forcedColors.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');

// The dark contrast theme first: the scene is driven in it, then read in both.
export const CONTRAST_THEMES = Object.freeze(['dark', 'light']);

// Every kind of coordinate plane, on the planes' page (forcedColorsPlanes.html): read for its planes alone (their
// tools' controls are the certified scenes'), the page and the calculator's board, which opens over it.
const PLANES_PAGE = '/tests/browser/forcedColorsPlanes.html';
const openPlanes = ({ query = '', ready }) => async (page, origins) => {
  await page.goto(`${origins.audit}${PLANES_PAGE}${query}`, { timeout: 180_000 });
  await page.locator(ready).first().waitFor({ timeout: 180_000 });
  await page.waitForTimeout(1500);
};
export const PLANE_SCREENS = Object.freeze([
  {
    id: 'coordinate-planes',
    harness: 'audit',
    include: '[data-plane-gallery] [data-mm-plane]',
    scenes: [{ id: null, run: openPlanes({ ready: '[data-plane-gallery="line-reveal"] [data-mm-plane]' }) }],
  },
  {
    id: 'graphing-calculator',
    harness: 'audit',
    include: '[data-graphing-board][data-mm-plane]',
    scenes: [{ id: null, run: openPlanes({ query: '?view=calculator', ready: '[data-graphing-board="ready"] svg' }) }],
  },
]);

// Every other drawing that says something, on the drawings' page (forcedColorsDrawings.html): read for its drawings
// alone, as the page opens and with a mapping's domain value chosen and a wedge of the wheel named in its hub (each
// reading reads them focused too, as it focuses every Tab stop in them).
const DRAWINGS_PAGE = '/tests/browser/forcedColorsDrawings.html';
const openDrawings = async (page, origins) => {
  await page.goto(`${origins.audit}${DRAWINGS_PAGE}`, { timeout: 180_000 });
  await page.locator('[data-drawing-gallery="scenario-match"] .graph-scenario-match-board').first().waitFor({ timeout: 180_000 });
  await page.locator('[data-drawing-gallery="three-planes"] [data-mm-drawing]').first().waitFor({ timeout: 180_000 });
  await page.waitForTimeout(1500);
};
const chooseOnDrawings = async (page) => {
  await page.locator('[data-drawing-gallery="mapping"] [data-domain-node]').last().evaluate((node) => node.dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await page.locator('[data-drawing-gallery="mastery-wheel"] [data-mm-drawing] g[role="button"]').nth(2).focus();
  await page.locator('[data-drawing-gallery="mapping"] [data-domain-node] [data-mm-plane-part="held"]').first().waitFor({ timeout: 10_000 });
  await page.waitForTimeout(600);
};
// And the mastery wheel where a student meets it, in the app: My Math Path's Mastery Overview (the certified
// my-math-path scene opens the Path, which shows no drawing), read for its drawings alone.
const myMathPath = SCREENS.find((screen) => screen.id === 'my-math-path');
const openMasteryOverview = async (page, origins, context) => {
  await myMathPath.scenes[0].run(page, origins, context);
  await page.locator('nav[aria-label="My Math Path navigation"] button').filter({ hasText: 'Mastery Overview' }).first().evaluate((button) => button.click());
  await page.locator('[data-mm-drawing] g[role="button"]').first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(900);
};
export const DRAWING_SCREENS = Object.freeze([
  {
    id: 'drawings',
    harness: 'audit',
    include: '[data-drawing-gallery] [data-mm-drawing]',
    scenes: [{ id: null, run: openDrawings }, { id: 'chosen', run: chooseOnDrawings }],
  },
  {
    id: 'my-math-path-wheel',
    harness: myMathPath.harness,
    schoolClock: myMathPath.schoolClock,
    open: myMathPath.open,
    include: '[data-mm-drawing]',
    scenes: [{ id: null, run: openMasteryOverview }],
  },
]);

// What colour alone told apart, and now something else does too (colourAloneCues.html, WCAG 1.4.1): the names on the
// planes' lines and the constraints' rings, the wheels' fills and round marks, and Graph the Line's badge for a line
// drawn without the method, which the planes' and drawings' pages do not draw. Read for its planes and drawings alone,
// as the page opens and with that line drawn (tests/browser/colourAloneCues.mjs reads it in the app's own themes).
export const CUE_SCREENS = Object.freeze([
  {
    id: 'colour-alone-cues',
    harness: 'audit',
    include: '[data-cue-scene] [data-mm-plane], [data-cue-scene] [data-mm-drawing]',
    scenes: [
      { id: null, run: (page, origins) => openCues(page, origins.audit, null) },
      { id: 'method', run: (page) => drawLineWithoutMethod(page) },
    ],
  },
]);

// What the walk reads: the certified screens, the rounds' own (the student's arena in a Graph Feature Rush and a
// Graph the Line round, the rounds' certified scenes that are not axe's: the large-text runs measure them), the
// planes', the other drawings' and the cues that are not colour.
export const WALKED_SCREENS = Object.freeze([...CERTIFIED_SCREENS, ...LIVE_CHALLENGE_ROUND_SCREENS, ...PLANE_SCREENS, ...DRAWING_SCREENS, ...CUE_SCREENS]);

/** The screens a run walks: those ONLY names, or every one of WALKED_SCREENS but those with a job of their own. */
export const screensToWalk = (only) => {
  const unknown = [...only].filter((id) => !WALKED_SCREENS.some((screen) => screen.id === id));
  if (unknown.length) throw new Error(`ONLY names unknown screen(s): ${unknown.join(', ')}`);
  return screensToRun(only, WALKED_SCREENS);
};

// A standalone harness does not follow the device: it is put in the theme the
// device is in, as the contrast review puts it (and the app puts itself).
const THEME_FROM_DEVICE = (scheme) => {
  document.documentElement.dataset.theme = scheme;
  document.documentElement.style.colorScheme = scheme;
  window.dispatchEvent(new CustomEvent('mathmasterthemechange', { detail: { theme: scheme } }));
};

// Two frames and a layout read: the page drawn as it stands now.
const DRAWN = () => new Promise((resolve) => {
  requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.getBoundingClientRect(); resolve(); }));
});

/**
 * The device switched to a contrast theme, the page following it, in the order
 * a device and the app keep: the browser draws the page in the new contrast
 * theme, and then the app, told by its media listener (src/theme/mathMasterTheme.js),
 * renames its own theme. A standalone harness is renamed here in that order,
 * once it is drawn. Renamed at once, as it was, whether the browser drew it in
 * between was the run's timing; drawn and renamed in one go, a formula that
 * keeps the page's own white after the app's switch (MathLive's
 * preserve-parent-color) followed the theme instead, and the walk's self-test
 * found nothing on its planted page under load.
 */
export const useContrastTheme = async (page, screen, scheme) => {
  await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme });
  if (screen.harness !== 'app') {
    await page.evaluate(DRAWN);
    await page.evaluate(THEME_FROM_DEVICE, scheme);
  }
  await page.evaluate(DRAWN);
};

/**
 * The viewports a run reads: those VIEWPORT names (`desktop`, `phone`), or every one. Each screen is opened afresh at
 * each viewport, so a run of one viewport reads exactly that viewport's half of a run of both: the theme workflow
 * walks each in a job of its own, side by side (tests/platform/forcedColors.test.mjs holds that together they read
 * every viewport).
 */
export const viewportsToWalk = (names) => {
  const unknown = [...names].filter((id) => !VIEWPORTS.some((viewport) => viewport.id === id));
  if (unknown.length) throw new Error(`VIEWPORT names unknown viewport(s): ${unknown.join(', ')}`);
  return names.size ? VIEWPORTS.filter((viewport) => names.has(viewport.id)) : [...VIEWPORTS];
};

const listOf = (value) => new Set(String(value || '').split(',').map((entry) => entry.trim()).filter(Boolean));

const main = async () => {
  const ONLY = listOf(process.env.ONLY);
  const screens = screensToWalk(ONLY);
  const viewports = viewportsToWalk(listOf(process.env.VIEWPORT));
  const origins = {
    app: process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188',
    audit: process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5198',
  };
  // The standalone scenes need the stubbed services (the secure exam never opens
  // on a plain server): say so, rather than report a scene that never opened.
  if (screens.some((screen) => screen.harness === 'audit')) {
    const probe = await fetch(`${origins.audit}${STUBBED_PROBE}`).then((response) => response.text()).catch(() => '');
    if (!servesStubbedServices(probe)) {
      throw new Error(`${origins.audit} is not the stubbed harness server: start tests/browser/forcedColors.vite.config.mjs there (see theme-certification.yml).`);
    }
  }
  const artifacts = process.env.FORCED_COLORS_ARTIFACTS || path.join(repo, 'tests/browser/artifacts/forcedColors');
  mkdirSync(artifacts, { recursive: true });

  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
  const launchOptions = {};
  if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
  else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(launchOptions);

  const results = [];
  const unreachable = [];
  const started = Date.now();
  for (const viewport of viewports) {
    for (const screen of screens) {
      const [first] = CONTRAST_THEMES;
      const context = await newScreenContext(browser, screen, {
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: Boolean(viewport.isMobile), hasTouch: Boolean(viewport.hasTouch),
        colorScheme: first, forcedColors: 'active', reducedMotion: 'reduce',
      });
      // A standalone harness in the dark theme before its first paint, as the
      // contrast review opens it on a dark device.
      if (screen.harness !== 'app') {
        await context.addInitScript((scheme) => {
          const apply = () => { document.documentElement.dataset.theme = scheme; document.documentElement.style.colorScheme = scheme; };
          if (document.documentElement) apply();
          else new MutationObserver((_, observer) => { if (document.documentElement) { apply(); observer.disconnect(); } }).observe(document, { childList: true });
        }, first);
      }
      await context.route('**/*', (route) => {
        const url = route.request().url();
        if (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
        return route.abort();
      });
      const page = await context.newPage();
      let firstScene = true;
      try {
        if (screen.open) await screen.open(page, origins);
      } catch (error) {
        unreachable.push(`${screen.id}|${viewport.id}: could not open: ${error.message.split('\n')[0]}`);
        await context.close();
        continue;
      }
      for (const scene of screen.scenes) {
        const label = sceneLabel(screen, scene);
        try {
          await scene.run(page, origins, { first: firstScene });
          firstScene = false;
          await settleForAudit(page);
        } catch (error) {
          unreachable.push(`${label}|${viewport.id}: could not reach the scene: ${error.message.split('\n')[0]}`);
          break;
        }
        const scope = sceneScope(screen, scene);
        // Every formula on screen typeset before the switch: one typeset after it is drawn afresh in the new theme,
        // and a formula that would keep the old one's colour passes (waitForFormulas). One never typeset fails here.
        try {
          await waitForFormulas(page, { include: scope.include, exclude: scope.exclude });
        } catch (error) {
          unreachable.push(`${label}|${viewport.id}: ${error.message.split('\n')[0]}`);
          continue;
        }
        for (const scheme of CONTRAST_THEMES) {
          await useContrastTheme(page, screen, scheme);
          const key = `${viewport.id}/${scheme}`;
          try {
            const result = await auditForcedColors(page, { name: label, viewport: key, include: scope.include, exclude: scope.exclude });
            results.push({ label, viewport: viewport.id, scheme, counts: result.counts, details: result.details, summary: result.summary });
            const total = Object.values(result.counts).reduce((sum, count) => sum + count, 0);
            console.log(`${total ? 'FAIL' : 'ok  '} ${label.padEnd(40)} ${viewport.id.padEnd(8)} ${scheme.padEnd(6)} ${result.summary.controls} controls, ${result.summary.statesCompared} states, ${result.summary.stops} stops, ${result.summary.formulas} formulas, ${result.summary.planes} planes (${result.summary.planeParts} parts), ${result.summary.drawings} drawings (${result.summary.drawingParts} parts)${total ? `: ${total} finding(s)` : ''}`);
          } catch (error) {
            unreachable.push(`${label}|${key}: the forced-colours reading failed: ${error.message.split('\n')[0]}`);
          }
        }
        // Back to the theme the next scene is driven in.
        await useContrastTheme(page, screen, first);
      }
      await context.close();
    }
  }
  await browser.close();

  const failures = results.filter((result) => Object.keys(result.counts).length);
  const report = {
    generatedBy: 'tests/browser/forcedColorsCertification.mjs',
    rules: FORCED_COLORS_RULE_IDS,
    viewports,
    contrastThemes: CONTRAST_THEMES,
    screens: screens.map((screen) => ({ id: screen.id, scenes: screen.scenes.map((scene) => sceneLabel(screen, scene)) })),
    unreachable,
    seconds: Math.round((Date.now() - started) / 1000),
    results,
  };
  writeFileSync(path.join(artifacts, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  const readings = results.length;
  console.log(`\n${readings} reading(s) of ${screens.reduce((sum, screen) => sum + screen.scenes.length, 0)} scene(s) at ${viewports.length} viewport(s) in ${CONTRAST_THEMES.length} contrast themes, ${report.seconds}s.`);
  if (failures.length) {
    console.error(`\n${failures.length} reading(s) under forced colours with findings (src/theme/forcedColors.css is where the platform gives back what forced colours take):`);
    for (const failure of failures) {
      for (const detail of Object.values(failure.details)) {
        console.error(`  ${failure.label}|${failure.viewport}|${failure.scheme} ${detail.ruleId}: ${detail.help}`);
        detail.examples.forEach((example) => console.error(`      ${example.target}\n        ${example.summary}`));
      }
    }
  }
  if (unreachable.length) {
    console.error(`\n${unreachable.length} scene(s) could not be read:\n  ${unreachable.join('\n  ')}`);
  }
  if (failures.length || unreachable.length) {
    console.error(`\nForced colours certification FAILED. Report: ${path.relative(repo, path.join(artifacts, 'report.json'))}`);
    process.exitCode = 1;
  } else {
    console.log(`Forced colours certification passed. Report: ${path.relative(repo, path.join(artifacts, 'report.json'))}`);
  }
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main();
}
