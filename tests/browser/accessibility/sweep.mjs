/*
 * THE ACCESSIBILITY SWEEP: every main screen, for a synthetic student and a
 * synthetic teacher, read by axe-core and by script, in the light and dark
 * themes, at a laptop's size and a phone's.
 *
 *   node tests/browser/accessibility/sweep.mjs                    # everything (about 40 minutes)
 *   node tests/browser/accessibility/sweep.mjs --core             # the main screens only
 *   node tests/browser/accessibility/sweep.mjs --only=sign-in,teacher-new-home
 *   node tests/browser/accessibility/sweep.mjs --group=student    # student | teacher-classic | teacher-new
 *   ... --themes=light --viewports=desktop --no-keyboard --out=<folder>
 *
 * It starts its own two local servers (servers.mjs) and stops them when it
 * ends: the real app with every Firebase import replaced by in-memory fakes
 * and a synthetic school, and the standalone harness pages with stubbed
 * services. Every browser context refuses any request that is not to
 * localhost, so nothing can reach a real project.
 *
 * ON EVERY SCENE (scenes.mjs), at each size, in each theme:
 *   axe       the WCAG 2.0 / 2.1 A and AA rules; and axe's "best-practice"
 *             rules, kept apart as advice.
 *   structure language, title, headings, landmarks, text alternatives of
 *             graphs, pictures and math boxes, announcing regions, timers and
 *             dialogs (checks.mjs).
 *   keyboard  the certification's Tab walk (accessibilityKeyboardReach.mjs):
 *             every control reached, none a trap, every stop named and showing
 *             focus, none under another layer; in a modal dialog, focus held
 *             inside. Light theme only: the walk does not depend on colour.
 *
 * IT WRITES findings.json (every finding, every scene) and report.md (the same,
 * to read) into tests/browser/artifacts/accessibility-sweep/ (git-ignored), or
 * the folder --out names.
 *
 * IT IS NOT A CI CHECK. It reports and exits 0 whatever it finds (1 only when
 * it could not run). The accessibility certification
 * (accessibilityCertification.mjs) is the ratchet CI holds; this sweep is the
 * wider, hand-run measurement behind docs/accessibility/.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { AXE_VERSION, settleForAudit } from '../accessibilityAudit.mjs';
import { auditKeyboardReach } from '../accessibilityKeyboardReach.mjs';
import { newSchoolContext } from '../teacherWorkflow/schoolClock.mjs';
import { WCAG_TAGS } from '../../../scripts/lib/accessibilityRatchet.mjs';
import { readStructure, runAxe } from './checks.mjs';
import { writeReport } from './report.mjs';
import { NOT_COVERED, sceneLabel, SWEEP_SCREENS } from './scenes.mjs';
import { repo, startServers, stopServers } from './servers.mjs';

const arg = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const flag = (name) => process.argv.includes(`--${name}`);
const listArg = (name, fallback) => (arg(name) ? arg(name).split(',').map((entry) => entry.trim()).filter(Boolean) : fallback);

const VIEWPORTS = {
  desktop: { id: 'desktop', width: 1366, height: 768 },
  phone: { id: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true },
};
const THEMES = ['light', 'dark'];

const only = new Set(listArg('only', []));
const group = arg('group');
const viewports = listArg('viewports', Object.keys(VIEWPORTS)).map((id) => VIEWPORTS[id] || (() => { throw new Error(`--viewports: unknown "${id}" (desktop, phone)`); })());
const themes = listArg('themes', THEMES);
const withKeyboard = !flag('no-keyboard');
const outDir = path.resolve(arg('out') || path.join(repo, 'tests/browser/artifacts/accessibility-sweep'));
const concurrency = Math.max(1, Number(arg('jobs')) || 4);

const unknown = [...only].filter((id) => !SWEEP_SCREENS.some((screen) => screen.id === id));
if (unknown.length) {
  console.error(`--only names unknown screen(s): ${unknown.join(', ')}\nknown: ${SWEEP_SCREENS.map((screen) => screen.id).join(', ')}`);
  process.exit(1);
}
const screens = SWEEP_SCREENS.filter((screen) => (only.size ? only.has(screen.id) : (!flag('core') || screen.core) && (!group || screen.group === group)));

const applyTheme = (page, theme) => page.evaluate((value) => {
  // The app resolves its theme from the system setting (theme/mathMasterTheme.js), which the context emulates; the
  // standalone harness pages do not install the theme, so it is set here as the app would.
  document.documentElement.dataset.theme = value;
  document.documentElement.style.colorScheme = value;
}, theme);

const newContext = async (browser, screen, viewport, theme, counters) => {
  const options = {
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: Boolean(viewport.isMobile),
    hasTouch: Boolean(viewport.hasTouch),
    colorScheme: theme,
    reducedMotion: 'reduce',
  };
  const context = screen.schoolClock ? await newSchoolContext(browser, options) : await browser.newContext(options);
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    counters.blocked += 1;
    return route.abort();
  });
  return context;
};

const firstLine = (error) => String(error?.message || error).split('\n')[0].slice(0, 240);

const auditScene = async (page, screen, scene, viewport, theme) => {
  const label = sceneLabel(screen, scene);
  const include = scene.include ?? screen.include ?? null;
  const exclude = scene.exclude ?? screen.exclude ?? null;
  await settleForAudit(page);
  await applyTheme(page, theme);
  // A standalone harness page's <html>, title and landmarks are the test page's, not the product's.
  const axe = await runAxe(page, { include, exclude, pageLevel: screen.harness === 'app' });
  const structure = await readStructure(page, { include });
  let keyboard = null;
  const walk = withKeyboard && theme === 'light' && (scene.keyboard ?? screen.keyboard ?? true) !== false;
  if (walk) {
    try {
      const reach = await auditKeyboardReach(page, { name: label, viewport: viewport.id, include: [].concat(include || [])[0] || null });
      keyboard = {
        summary: reach.summary,
        findings: Object.values(reach.details).map((detail) => {
          // The walk keeps an example (HTML, what was wrong) for the first few targets only.
          const example = (target) => detail.examples.find((entry) => entry.target === target);
          return {
            rule: detail.ruleId, impact: detail.impact, help: detail.help, helpUrl: detail.helpUrl, criteria: [],
            nodes: detail.targets.map((target) => ({ target, html: example(target)?.html || '', summary: example(target)?.summary || '' })),
          };
        }),
      };
    } catch (error) {
      keyboard = { error: firstLine(error), findings: [] };
    }
  }
  // What a screen says it need not answer for (a wrapper that is the test page's, named with its reason in scenes.mjs).
  const ignored = new Set(screen.ignoreRules || []);
  for (const list of ['violations', 'advice']) axe[list] = axe[list].filter((entry) => !ignored.has(entry.rule));
  // What the walk reports and the product does on purpose is kept, apart, with its reason.
  const byDesign = [];
  if (keyboard && screen.byDesign) {
    for (const finding of keyboard.findings) if (screen.byDesign[finding.rule]) byDesign.push({ ...finding, reason: screen.byDesign[finding.rule] });
    keyboard.findings = keyboard.findings.filter((finding) => !screen.byDesign[finding.rule]);
  }
  return {
    label, screen: screen.id, scene: scene.id, group: screen.group, core: Boolean(screen.core), viewport: viewport.id, theme, status: 'audited',
    // A whole page of the real app: its language, title, landmarks and first heading are the product's to answer for.
    wholePage: screen.harness === 'app' && !include,
    title: structure.title, ...axe, structure, keyboard, byDesign,
  };
};

const runScreen = async (browser, origins, screen, viewport, theme, counters) => {
  const results = [];
  const unreachable = (scene, error) => results.push({
    label: sceneLabel(screen, scene), screen: screen.id, scene: scene.id, group: screen.group, core: Boolean(screen.core),
    viewport: viewport.id, theme, status: 'not-reached', reason: firstLine(error),
  });
  const openPage = async () => {
    const context = await newContext(browser, screen, viewport, theme, counters);
    const page = await context.newPage();
    return { context, page };
  };
  if (screen.independentScenes) {
    for (const scene of screen.scenes) {
      const { context, page } = await openPage();
      try {
        await scene.run(page, origins, { first: true });
        results.push(await auditScene(page, screen, scene, viewport, theme));
      } catch (error) {
        unreachable(scene, error);
      }
      await context.close();
    }
    return results;
  }
  const { context, page } = await openPage();
  try {
    if (screen.open) await screen.open(page, origins);
  } catch (error) {
    screen.scenes.forEach((scene) => unreachable(scene, new Error(`the screen did not open: ${firstLine(error)}`)));
    await context.close();
    return results;
  }
  let first = true;
  let broken = null;
  for (const scene of screen.scenes) {
    if (broken) { unreachable(scene, new Error(`not tried: an earlier scene of this screen could not be reached (${broken})`)); continue; }
    try {
      await scene.run(page, origins, { first });
      first = false;
      results.push(await auditScene(page, screen, scene, viewport, theme));
    } catch (error) {
      unreachable(scene, error);
      broken = sceneLabel(screen, scene);
    }
  }
  await context.close();
  return results;
};

const main = async () => {
  const started = Date.now();
  const origins = await startServers({ log: (line) => console.log(line) });
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
  const launchOptions = {};
  if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
  else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(launchOptions);
  const counters = { blocked: 0 };

  // One job is one screen at one size in one theme, on a page of its own.
  const jobs = [];
  for (const viewport of viewports) for (const theme of themes) for (const screen of screens) jobs.push({ viewport, theme, screen });
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next];
      next += 1;
      const found = await runScreen(browser, origins, job.screen, job.viewport, job.theme, counters);
      results.push(...found);
      for (const result of found) {
        const count = result.status === 'audited' ? result.violations.reduce((sum, entry) => sum + entry.nodes.length, 0) + (result.keyboard?.findings || []).reduce((sum, entry) => sum + entry.nodes.length, 0) : null;
        console.log(`${result.status === 'audited' ? (count ? 'found' : 'clean') : 'NOT REACHED'} ${result.label.padEnd(46)} ${result.viewport.padEnd(8)} ${result.theme.padEnd(6)} ${count == null ? result.reason : `${count} failing element(s)`}`);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker));
  await browser.close();
  stopServers();

  const order = new Map(screens.flatMap((screen) => screen.scenes.map((scene) => sceneLabel(screen, scene))).map((label, index) => [label, index]));
  results.sort((a, b) => (order.get(a.label) - order.get(b.label)) || a.viewport.localeCompare(b.viewport) || a.theme.localeCompare(b.theme));

  let commit = null;
  try { commit = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim(); } catch { /* not a checkout */ }
  let dirty = null;
  try { dirty = execFileSync('git', ['status', '--porcelain', '--', 'src'], { cwd: repo, encoding: 'utf8' }).trim().length > 0; } catch { /* not a checkout */ }
  const findings = {
    meta: {
      date: new Date().toISOString().slice(0, 10),
      commit,
      sourceChangedSinceCommit: dirty,
      axeVersion: AXE_VERSION,
      wcagTags: [...WCAG_TAGS],
      browser: 'Chromium (Playwright)',
      viewports,
      themes,
      keyboardWalk: withKeyboard ? 'light theme, each size' : 'not run',
      partial: only.size || flag('core') || group ? { only: [...only], core: flag('core'), group } : null,
      scenes: [...order.keys()].length,
      minutes: Number(((Date.now() - started) / 60000).toFixed(1)),
      blockedNonLocalRequests: counters.blocked,
    },
    notCovered: NOT_COVERED,
    results,
  };
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'findings.json'), `${JSON.stringify(findings, null, 1)}\n`);
  const summary = writeReport(findings, path.join(outDir, 'report.md'));
  console.log(`\n${summary.line}`);
  console.log(`Wrote ${path.relative(repo, path.join(outDir, 'findings.json'))} and ${path.relative(repo, path.join(outDir, 'report.md'))}`);
};

try {
  await main();
} catch (error) {
  stopServers();
  console.error(`The sweep could not run: ${error.stack || error}`);
  process.exit(1);
}
