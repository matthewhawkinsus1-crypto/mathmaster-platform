/*
 * EVERY GUIDE, WALKED ON THE REAL SCREEN, WITH MADE-UP PEOPLE.
 *
 *   npx vite --config tests/browser/teacherGuides/vite.config.mjs      (port 5190)
 *   node tests/browser/teacherGuides/walk.mjs                every guide, in the new teacher view
 *   node tests/browser/teacherGuides/walk.mjs reset-pin      one guide
 *   node tests/browser/teacherGuides/walk.mjs --usual        in the usual view, which each guide says is the same but for the menu
 *   node tests/browser/teacherGuides/walk.mjs --pictures     and takes the guides' pictures again
 *
 * What holds: every name a step says is visible on the screen at that step (or
 * appears as the step is done), and is what gets pressed; every step of every
 * guide is walked and rings one thing; and no page asks for anything outside this machine.
 * How each step is walked is in walks.mjs. Exits 1 when a guide is wrong.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { newSchoolContext } from '../teacherWorkflow/schoolClock.mjs';
import { GUIDES } from '../../../src/platform/teacher/guides/guides.js';
import { GUIDE_NAMES } from '../../../src/platform/teacher/guides/guideNames.js';
import { guideName, guideTokens, liveNames } from '../../../src/platform/teacher/guides/guideText.js';
import { TROUBLES, WALKS } from './walks.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const args = process.argv.slice(2);
const USUAL = args.includes('--usual');
const PICTURES = args.includes('--pictures') && !USUAL;
const only = args.filter((arg) => !arg.startsWith('--'));
const base = process.env.TEACHER_GUIDES_URL || `http://127.0.0.1:${process.env.TEACHER_GUIDES_PORT || 5190}`;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const pictureFolder = path.join(root, 'src/components/teacher/guides/pictures');
const sampleLesson = readFileSync(path.join(root, 'SAMPLE_AUTHORING_INTENT_V5.json'), 'utf8');
const USUAL_MENU = { access: 'usual.access', classes: 'usual.schedule', library: 'usual.library', assignments: 'usual.assignments', classesWorkspace: 'usual.classes', grades: 'usual.grades', parentContacts: 'usual.families', gradeTransfer: 'usual.teams' };
// A picture is a piece of a small laptop's screen, sharp enough to open at full size.
const PICTURE = { width: 600, height: 360, scale: 1.5 };

const namesFile = path.join(root, 'src/platform/teacher/guides/pictureNames.json');
const pictureNames = JSON.parse(readFileSync(namesFile, 'utf8'));

const browser = await chromium.launch();
const failures = [];
const outside = new Set();
mkdirSync(pictureFolder, { recursive: true });

const settle = async (page) => {
  let last = '';
  let since = Date.now();
  const start = Date.now();
  while (Date.now() - start < 12000) {
    // eslint-disable-next-line no-await-in-loop
    const now = await page.evaluate(() => document.body.innerText);
    if (now !== last) { last = now; since = Date.now(); } else if (Date.now() - since > 500 && !/(Loading|Opening|Checking|Drafting|Saving|Building)[^.\n]{0,40}…/.test(now)) break;
    // eslint-disable-next-line no-await-in-loop
    await page.waitForTimeout(100);
  }
};

// Are these words anywhere a teacher can see: as text, a box's label or its hint?
const visible = (page, words) => page.evaluate((wanted) => {
  const tidy = (text) => String(text || '').replace(/\s+/g, ' ');
  const seen = (element) => { const box = element.getBoundingClientRect(); return box.width > 1 && box.height > 1 && getComputedStyle(element).visibility !== 'hidden'; };
  if (tidy(document.body.innerText).toLowerCase().includes(wanted.toLowerCase())) return true;
  return [...document.querySelectorAll('[placeholder],[aria-label],option')].some((element) => (
    seen(element.tagName === 'OPTION' ? element.parentElement : element)
    && [element.getAttribute('placeholder'), element.getAttribute('aria-label'), element.tagName === 'OPTION' ? element.textContent : ''].some((text) => tidy(text).trim() === wanted)));
}, words);

const walkGuide = async (guide) => {
  const context = await newSchoolContext(browser, { viewport: { width: PICTURES ? 1024 : 1366, height: 768 }, deviceScaleFactor: PICTURES ? PICTURE.scale : 1 });
  await context.addInitScript(({ usual }) => {
    if (!usual) localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on');
    window.open = (url) => { (window.__opened = window.__opened || []).push(url); return null; };
  }, { usual: USUAL });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || /^(data|blob):/.test(url)) return route.continue();
    if (!/fonts\.(googleapis|gstatic)\.com/.test(url)) outside.add(`${guide.id}: ${url.slice(0, 120)}`);
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror', (error) => failures.push(`${guide.id}: the page failed: ${error.message}`));

  let rang = 0;
  let waiting = [];
  let step = 0;
  const look = async () => {
    const left = [];
    for (const token of waiting) if (!(await visible(page, guideName(token)))) left.push(token); // eslint-disable-line no-await-in-loop
    waiting = left;
  };
  const scene = async (query) => {
    await page.goto(`${base}/tests/browser/teacherWorkflow/index.html?${query.includes('signedOut') ? '' : 'reset=1'}${query}`);
    if (query.includes('signedOut')) await page.locator('.mm-login__title').first().waitFor({ timeout: 45000 });
    else await page.locator('main').first().waitFor({ timeout: 45000 });
    await settle(page);
  };
  const button = (token) => {
    const words = guideName(token).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['"]/g, '.'); // a quote in a filter's pattern breaks the selector
    const dialog = page.locator('[role=dialog]:visible, [role=alertdialog]:visible').last();
    const find = (within) => within.locator('button:visible, summary:visible').filter({ hasText: new RegExp(`^[^\\p{L}\\p{N}+]*${words}`, 'u') });
    return find(dialog).or(find(page.locator('main'))).or(find(page.locator('.mm-login, #root')).filter({ hasNot: page.locator('nav') }));
  };
  const press = async (token, { on = null } = {}) => {
    const dialogUp = await page.locator('[role=dialog]:visible, [role=alertdialog]:visible').count();
    const target = on || (dialogUp ? button(token).last() : button(token).first());
    await target.click();
    await settle(page);
    await look();
  };
  const fill = async (token, value) => {
    const words = guideName(token);
    const label = page.getByLabel(words).first();
    const box = (await label.count()) ? label : page.getByPlaceholder(words).first();
    await box.fill(value);
    await look();
  };
  const classBox = () => (USUAL ? page.locator('main button[aria-haspopup]').first() : page.locator('.tn-class'));
  const tools = {
    page, button, press, fill, scene, classBox, look,
    settle: () => settle(page),
    go: async (place, screen) => {
      if (USUAL) {
        await page.locator('nav').first().getByRole('button', { name: new RegExp(`${guideName(USUAL_MENU[screen]).replace('&', '\\&')}$`) }).first().click();
        // The usual view has no places: only the screen's name differs, and the guide says so.
        waiting = waiting.filter((token) => !/^(place|screen)\./.test(token));
        await settle(page);
        if (screen === 'gradeTransfer') await page.locator('main summary', { hasText: guideName('usual.sync') }).click();
        if (screen === 'classesWorkspace' && await page.getByRole('button', { name: /Algebra II — Period 3/ }).last().isVisible().catch(() => false) && !(await page.getByText(/^Today's schedule:/).count())) {
          await page.locator('main').getByRole('button', { name: /Algebra II — Period 3|Open class/ }).first().click();
        }
      } else {
        await page.locator('nav[aria-label="Teacher places"]').getByRole('button', { name: guideName(`place.${place}`), exact: true }).click();
        await look();
        await page.locator('nav.tn-tabs').getByRole('button', { name: guideName(`screen.${screen}`), exact: true }).click();
      }
      await settle(page);
      await look();
    },
    chooseClass: async (name) => {
      if (USUAL) { if (name) { await classBox().click(); await page.locator('[role=listbox][aria-label=Class] button', { hasText: new RegExp(`^${name}`) }).first().click(); } waiting = waiting.filter((token) => token !== 'bar.allClasses'); }
      else await page.locator('.tn-class select').selectOption({ label: name || guideName('bar.allClasses') });
      await settle(page);
    },
    // A lesson the Library can give out: the fixture's own have no standards on them.
    prepareLesson: async () => {
      await page.evaluate((json) => { Object.defineProperty(navigator, 'clipboard', { value: { readText: async () => json, writeText: async () => {} }, configurable: true }); }, sampleLesson);
      if (USUAL) await page.locator('nav').first().getByRole('button', { name: /Assignments$/ }).click();
      else { await page.locator('nav[aria-label="Teacher places"]').getByRole('button', { name: 'Plan', exact: true }).click(); }
      await page.locator('main summary', { hasText: 'Create and Assign' }).click();
      await page.getByRole('button', { name: /Paste AI Assignment/ }).click();
      await page.getByRole('button', { name: /Save to Library/ }).last().click();
      await settle(page);
    },
    fillTimes: async (within) => { await page.locator(within).getByLabel('Period 3 start time').fill('10:00'); await page.locator(within).getByLabel('Period 3 end time').fill('10:40'); await settle(page); },
    // What the screen says when it is done.
    says: async (words) => { await page.getByText(words).first().waitFor({ timeout: 12000 }); await settle(page); },
    ring: async (target, { at = 'middle' } = {}) => {
      rang += 1;
      await target.scrollIntoViewIfNeeded();
      await target.evaluate((element) => {
        const box = element.getBoundingClientRect();
        if (box.top < 90 || box.bottom > innerHeight - 40) element.scrollIntoView({ block: box.height > innerHeight - 200 ? 'start' : 'center' });
      });
      await page.waitForTimeout(150);
      await look();
      // A message in the corner is closed first, as a teacher would: it must not cover what the ring is round.
      if (PICTURES) for (const close of (await page.locator('.mm-toast__close').all()).reverse()) await close.click({ timeout: 1000 }).catch(() => {}); // eslint-disable-line no-await-in-loop
      const box = await target.boundingBox();
      if (!box || box.width < 4) throw new Error('there is nothing to put a ring round');
      if (!PICTURES) return;
      const view = page.viewportSize();
      const clamp = (value, max) => Math.max(0, Math.min(Math.round(value), max));
      const middleY = at === 'top' ? box.y + PICTURE.height / 2 - 24 : at === 'bottom' ? box.y + box.height - PICTURE.height / 2 + 70 : box.y + box.height / 2;
      const middleX = box.width > PICTURE.width ? box.x + PICTURE.width / 2 - 24 : box.x + box.width / 2;
      const clip = { x: clamp(middleX - PICTURE.width / 2, view.width - PICTURE.width), y: clamp(middleY - PICTURE.height / 2, view.height - PICTURE.height), width: PICTURE.width, height: PICTURE.height };
      await page.evaluate(({ x, y, width, height }) => {
        const ring = document.createElement('div');
        ring.id = 'guide-ring';
        ring.style.cssText = `position:fixed;z-index:2147483647;pointer-events:none;left:${x}px;top:${y}px;width:${width}px;height:${height}px;border:4px solid #d93025;border-radius:12px;box-shadow:0 0 0 2px #fff;box-sizing:border-box`;
        document.body.append(ring);
      }, (() => {
        // The ring stays inside the picture when the thing itself is wider or taller.
        const x = Math.max(box.x - 6, clip.x + 6);
        const y = Math.max(box.y - 6, clip.y + 6);
        return { x, y, width: Math.min(box.x + box.width + 6, clip.x + clip.width - 6) - x, height: Math.min(box.y + box.height + 6, clip.y + clip.height - 6) - y };
      })());
      const png = await page.screenshot({ clip, animations: 'disabled' });
      await page.evaluate(() => document.getElementById('guide-ring')?.remove());
      const webp = await page.evaluate(async (data) => {
        const image = new Image();
        image.src = `data:image/png;base64,${data}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width; canvas.height = image.height;
        canvas.getContext('2d').drawImage(image, 0, 0);
        return canvas.toDataURL('image/webp', 0.8).split(',')[1];
      }, png.toString('base64'));
      writeFileSync(path.join(pictureFolder, `${guide.id}-${step + 1}.webp`), Buffer.from(webp, 'base64'));
    },
  };

  try {
    await scene('');
    const walk = WALKS[guide.id] || [];
    if (walk.length !== guide.steps.length) throw new Error(`the guide has ${guide.steps.length} steps and the walk has ${walk.length}`);
    for (step = 0; step < walk.length; step += 1) {
      waiting = guideTokens(guide.steps[step].text).filter((token) => !(USUAL && /^(place|screen|bar)\./.test(token)));
      rang = 0;
      /* eslint-disable no-await-in-loop */
      await walk[step](tools);
      await settle(page);
      await look();
      /* eslint-enable no-await-in-loop */
      if (waiting.length) failures.push(`${guide.id}, step ${step + 1}: the screen does not say ${waiting.map((token) => `"${guideName(token)}"`).join(', ')}`);
      if (rang !== 1) failures.push(`${guide.id}, step ${step + 1}: ${rang} pictures, not one`);
    }
    for (const [key, trouble] of Object.entries(TROUBLES).filter(([id]) => id.startsWith(`${guide.id} `))) {
      const entry = guide.wrong[Number(key.split(' ')[1]) - 1];
      /* eslint-disable no-await-in-loop */
      await scene('');
      waiting = guideTokens(`${entry.see} ${entry.fix}`).filter((token) => !(USUAL && /^(place|screen|bar)\./.test(token)));
      await trouble(tools);
      await look();
      /* eslint-enable no-await-in-loop */
      if (waiting.length) failures.push(`${key}, "${entry.see}": the screen does not say ${waiting.map((token) => `"${guideName(token)}"`).join(', ')}`);
    }
    if (PICTURES) pictureNames[guide.id] = liveNames(guide);
    console.log(`ok   ${guide.id}: ${walk.length} steps`);
  } catch (error) {
    failures.push(`${guide.id}, step ${step + 1}: ${error.message.split('\n').slice(0, 3).join(' ')}`);
    if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, `fail-${guide.id}.png`) });
    console.log(`FAIL ${guide.id}, step ${step + 1}`);
  }
  await context.close();
};

const queue = GUIDES.filter((guide) => !only.length || only.includes(guide.id));
const count = queue.length;
await Promise.all(Array.from({ length: Number(process.env.WALKERS || 3) }, async () => { while (queue.length) await walkGuide(queue.shift()); }));
await browser.close();
if (PICTURES) writeFileSync(namesFile, `${JSON.stringify(pictureNames, null, 1)}\n`);
if (outside.size) failures.push(`asked for something outside this machine: ${[...outside].join('; ')}`);
failures.forEach((failure) => console.log(`  - ${failure}`));
console.log(`${count} guides in the ${USUAL ? 'usual' : 'new'} view, ${Object.keys(GUIDE_NAMES).length} names, ${failures.length} problems.`);
process.exit(failures.length ? 1 : 0);
