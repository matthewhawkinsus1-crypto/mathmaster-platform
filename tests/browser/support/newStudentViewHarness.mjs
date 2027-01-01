// The harness of the new student view's browser checks: the teacher-workflow app with the build switch forced on, for
// these tests only (tests/browser/teacherWorkflow/newStudentView.vite.config.mjs). Started here on port 5289 unless
// NEW_STUDENT_VIEW_HARNESS_ORIGIN names a server, and stopped at the end, on a failure and on a signal.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from '../teacherWorkflow/schoolClock.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PORT = 5289;
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
export const arg = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) || null;

/** `args`: more of the browser's own launch settings, as a larger default text size. */
export const startNewStudentView = async ({ args = [] } = {}) => {
  const origin = process.env.NEW_STUDENT_VIEW_HARNESS_ORIGIN || `http://127.0.0.1:${PORT}`;
  if (!process.env.NEW_STUDENT_VIEW_HARNESS_ORIGIN) {
    const server = spawn('npx', ['vite', '--config', 'tests/browser/teacherWorkflow/newStudentView.vite.config.mjs', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
      cwd: repo, stdio: 'ignore', detached: true,
    });
    // The server is its own process group.
    process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
    for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
    let up = false;
    for (let attempt = 0; attempt < 240 && !up; attempt += 1) {
      try { up = (await fetch(`${origin}/tests/browser/teacherWorkflow/index.html`)).ok; } catch { /* not up yet */ }
      if (!up) await wait(500);
    }
    if (!up) { console.error(`the harness did not start on ${origin}`); process.exit(1); }
  }
  const { chromium } = await import('../guardedBrowser.mjs');
  const launchOptions = { args };
  if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
  else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(launchOptions);

  /** A student's page on the new view, or on today's (`today`): `params` are the fixture's own (p3StartMin, p3EndMin). Nothing leaves the machine. */
  const openStudent = async ({ studentId, params = {}, today = false, ...options }) => {
    const context = await newSchoolContext(browser, { colorScheme: 'light', reducedMotion: 'reduce', ...options });
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      return route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const url = (extra = {}) => `${origin}/tests/browser/teacherWorkflow/index.html?${new URLSearchParams({ as: 'student', studentId, ...(today ? { classic: '1' } : { studentView: 'new' }), ...params, ...extra })}`;
    const load = async (extra) => {
      // The first page waits for the harness to bundle the app.
      await page.goto(url(extra), { waitUntil: 'load', timeout: 180000 });
      await page.waitForSelector(today ? '.mm-student-nav' : '[data-student-frame-places] .sv-place', { timeout: 90000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(600);
    };
    await load({ reset: '1' });
    return { context, page, errors, reload: () => load({}) };
  };
  return { browser, origin, openStudent };
};
