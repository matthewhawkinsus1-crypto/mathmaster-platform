// CONTINUE WITH GOOGLE, WITH THE WINDOW ALLOWED AND WITH IT REFUSED.
//
//   npm run test:google-sign-in-browser:emulator
//
// The real app, its own sign-in screen, Firebase's own sign-in code, real tokens
// and the real callables (realRulesSchool.mjs):
//
//   1  the window opens: a student linked to their Google account reaches Home,
//      with an old two-hour Classroom mark left in the browser too
//   2  Chrome's own pop-up blocker refuses it, for a student and for a teacher:
//      they are told at once, on the same page, and nobody is sent to Google
//   3  a browser that keeps nothing for Google's window: a student is pointed to their ID and
//      PIN, and gets in with them
//   4  the account is switched off while it signs in: the person is told
//
// WHAT IS NOT REAL: Google. No request leaves this machine, so the script Firebase
// loads from apis.google.com is a stand-in (GOOGLE_SCRIPT), and the journey, not a
// person in Google's window, hands back the account chosen. The Auth emulator then
// makes the account and its token as it does for its own window.
//
// Exit code 1 on any finding.
import { PIN, newSchoolPage, openRealRulesSchool, probe } from './realRulesSchool.mjs';
import { CLASSROOM_STUDENT_SESSION_EXPIRES_KEY } from '../../../src/auth/classroomSession.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const STUDENT = '910001';
const TOLD_BLOCKED = /blocked the Google sign-in window.*Allow pop-ups/;

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

/* The part of Google's script that Firebase uses: it opens a frame that answers and passes on what the sign-in window
   says. `window.__google.choose(event)` is that window's answer; `keeps`, whether the browser lets the frame keep anything. */
const GOOGLE_SCRIPT = `(() => {
  const heard = {};
  const frame = {
    restyle: async () => {}, ping: async () => {},
    register: (name, hear) => { heard[name] = hear; },
    send: (name, _message, answer) => { try { answer([{ [name]: window.__google.keeps }]); } catch { /* Firebase throws here once it has its answer */ } },
  };
  window.__google = { keeps: true, choose: (event) => heard.authEvent({ type: 'authEvent', authEvent: event }) };
  window.gapi = {
    load: (_name, { callback }) => callback(),
    iframes: { CROSS_ORIGIN_IFRAMES_FILTER: {}, Iframe: function Iframe() {}, getContext: () => ({ open: (_options, opened) => opened(frame) }) },
  };
  window[new URL(document.currentScript.src).searchParams.get('onload')]();
})();`;

const school = await openRealRulesSchool({ pinStudents: [STUDENT] });
// Playwright turns Chrome's pop-up blocker off, and its small headless browser has none; a school's Chrome has it on.
const launch = { channel: 'chromium', args: ['--no-sandbox'], ignoreDefaultArgs: ['--disable-popup-blocking'] };
if (process.env.CHROMIUM_PATH) { delete launch.channel; launch.executablePath = process.env.CHROMIUM_PATH; }
const browser = await chromium.launch(launch);

try {
  await school.seed();
  const link = (email) => school.db.doc(`studentDirectory/${email}`).set({ email, studentId: STUDENT });

  const during = async (name, run) => {
    console.log(`\n== ${name}`);
    const { context, page } = await newSchoolPage(browser);
    const windows = [];
    const left = [];
    try {
      await page.route('https://apis.google.com/**', (route) => route.fulfill({ contentType: 'text/javascript', body: GOOGLE_SCRIPT }));
      // The sign-in window's own page: blank. What is asked of it is in its address.
      await context.route('**/emulator/auth/handler?**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>Google</title>' }));
      context.on('page', (opened) => windows.push(opened));
      page.on('framenavigated', (frame) => { if (frame === page.mainFrame() && !frame.url().startsWith(`${school.origin}/`)) left.push(frame.url().split('?')[0]); });
      await page.goto(`${school.origin}/`, { timeout: 180_000 });
      await page.locator('.mm-login__google').waitFor({ timeout: 180_000 });
      await run({ context, page, windows, left });
      check(left.length === 0, 'the page itself never left MathMaster', left.join(' '));
      check(page.realRules.pageErrors.length === 0, 'no error on the page', page.realRules.pageErrors.slice(0, 3).join(' | '));
    } catch (error) {
      check(false, `${name}: ran to its end`, String(error?.message || error).slice(0, 400));
    } finally { await context.close(); }
  };
  const message = async (page) => {
    const alert = page.locator('.mm-login__alert--error');
    await alert.waitFor({ timeout: 15_000 }).catch(() => {});
    return (await alert.allInnerTexts()).join(' ').replace(/\s+/g, ' ');
  };
  /** A person presses the button and chooses `email` in Google's window. */
  const chooseInWindow = async ({ context, page }, email) => {
    const opened = context.waitForEvent('page', { timeout: 30_000 });
    await page.locator('.mm-login__google').click();
    const popup = await opened;
    await popup.waitForURL(/\/emulator\/auth\/handler\?/, { timeout: 30_000 });
    const asked = new URL(popup.url());
    check(asked.searchParams.get('providerId') === 'google.com', 'a window opens for Google');
    const account = encodeURIComponent(JSON.stringify({ sub: `google-${email}`, email, email_verified: true, name: 'Made Up' }));
    await page.evaluate((event) => window.__google.choose(event), {
      type: asked.searchParams.get('authType'), eventId: asked.searchParams.get('eventId'),
      urlResponse: `${asked.origin}${asked.pathname}?providerId=google.com&id_token=${account}`,
      sessionId: 'not used by the emulator', postBody: '', tenantId: null, error: null,
    });
  };
  /** The button pressed by a script, with no person's click behind it: what Chrome's blocker refuses. Anything Playwright
      asks of the page counts as a person's click, so nothing is asked until the browser has had time to answer. */
  const pressWithNoPerson = async (page) => {
    await page.evaluate(() => new Promise((done) => {
      const button = document.querySelector('.mm-login__google');
      const wait = () => (navigator.userActivation.isActive ? setTimeout(wait, 100) : done(button.click()));
      wait();
    }));
    await new Promise((done) => { setTimeout(done, 4000); });
  };
  const home = (page) => page.locator('section[aria-labelledby="what-now-heading"]').first();

  await during('1. the window opens', async (here) => {
    const { page } = here;
    const email = 'made.up.one@students.example';
    await link(email);
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [CLASSROOM_STUDENT_SESSION_EXPIRES_KEY, '1000']);
    await chooseInWindow(here, email);
    await home(page).waitFor({ timeout: 60_000 }).catch(() => {});
    check(await home(page).isVisible(), 'the student is at Home on the first try', (await message(page)) || '');
  });

  for (const who of ['student', 'teacher']) {
    await during(`2. the pop-up blocker refuses it: a ${who}`, async ({ page, windows }) => {
      await page.locator('.mm-login__roles button', { hasText: who === 'teacher' ? 'Teacher' : 'Student' }).click();
      await pressWithNoPerson(page);
      const said = await message(page);
      check(windows.length === 0, 'no window opened: the blocker is on');
      check(TOLD_BLOCKED.test(said), 'they are told the window was blocked and what to do', said || '(nothing)');
      check(await page.locator('.mm-login__google').isEnabled(), 'and can press again');
      check(await probe(page, 'signedInAs') === null, 'nobody is signed in');
    });
  }

  await during('3. a browser that keeps nothing for Google\'s window', async ({ page }) => {
    // Google's script is loaded at the first press: set as it arrives.
    await page.route('https://apis.google.com/**', (route) => route.fulfill({ contentType: 'text/javascript', body: `${GOOGLE_SCRIPT.replace('keeps: true', 'keeps: false')}` }));
    await page.locator('.mm-login__google').click();
    const said = await message(page);
    check(/student ID and PIN/.test(said), 'a student is pointed to their ID and PIN', said || '(nothing)');
    await page.getByPlaceholder('e.g. S1042').first().fill(STUDENT);
    await page.getByLabel('PIN', { exact: true }).fill(PIN);
    await page.locator('.mm-login__submit').first().click();
    await home(page).waitFor({ timeout: 60_000 }).catch(() => {});
    check(await home(page).isVisible(), 'and gets in with them');
  });

  await during('4. the account is switched off while it signs in', async (here) => {
    const { page } = here;
    const email = 'made.up.two@students.example';
    await link(email);
    await page.route(/\/resolveSignedInRole$/, async (route) => {
      if (route.request().method() !== 'POST') return route.fallback();
      const answer = await route.fetch();
      const { uid } = await school.adminAuth.getUserByEmail(email);
      await school.adminAuth.updateUser(uid, { disabled: true });
      return route.fulfill({ response: answer });
    });
    await chooseInWindow(here, email);
    const said = await message(page);
    check(/has been disabled/.test(said), 'they are told, not left at a silent sign-in screen', said || '(nothing)');
    check(await probe(page, 'signedInAs') === null, 'nobody is signed in');
  });
} catch (error) {
  check(false, 'the journey ran to its end', String(error?.stack || error));
} finally {
  await browser.close();
  await school.close();
}

console.log(failures.length ? `\n${failures.length} finding(s):\n${failures.map((line) => `  - ${line}`).join('\n')}` : '\nContinue with Google signs in, or says why not.');
process.exit(failures.length ? 1 : 0);
