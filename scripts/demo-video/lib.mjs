/*
 * RECORDING HELPERS FOR THE DEMO-VIDEO CLIPS (demo-video/README.md).
 *
 * The demo school only (npm run demo:school, on 127.0.0.1): the page it opens
 * cannot reach any MathMaster project. Nothing here touches product code.
 *
 *  - a real (headed) Chromium runs on a virtual X display (Xvfb) at 2x pixel
 *    density: a 1280x720 page is drawn in 2560x1440 real pixels, which ffmpeg
 *    (x11grab) records at 30 fps. A whole-window clip is scaled down to
 *    1920x1080; a "tight" student clip crops the work region out of the
 *    2560x1440 picture first, so its text stays crisp;
 *  - a drawn arrow follows the mouse and ripples on a click (headless video
 *    shows no pointer);
 *  - every move of the mouse is a smooth eased path, every click has a short
 *    pause before and after, typing is at a person's pace.
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from '../../tests/browser/teacherWorkflow/schoolClock.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:8080';
export const HARNESS = '/tests/browser/teacherWorkflow/index.html';
export const FRESH = '?reset=1&fullClass=1&demo=1&questions=systems';
export const SAME = '?fullClass=1&demo=1&questions=systems';
export const asStudent = (id) => `&as=student&studentId=${id}`;
export const OUT = process.env.CLIP_OUT || path.join(ROOT, 'demo-video/clips');
export const WORK = process.env.CLIP_WORK || path.join(ROOT, '.demo-video-work');

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

// The virtual screen: the page's 1280x720 at 2x, plus room above it for the browser's own bar (cropped away).
const DISPLAY = process.env.DEMO_VIDEO_DISPLAY || ':97';
const SCALE = 2;
const SCREEN_W = 1280 * SCALE; const SCREEN_H = 3900;
let xvfb = null;
const startDisplay = async () => {
  if (xvfb) return;
  xvfb = spawn('Xvfb', [DISPLAY, '-screen', '0', `${SCREEN_W}x${SCREEN_H}x24`, '-nolisten', 'tcp'], { stdio: 'ignore' });
  await new Promise((resolve) => setTimeout(resolve, 1500));
};
export const stopDisplay = () => { if (xvfb) { xvfb.kill(); xvfb = null; } };

/** Chromium, headed, on the virtual display; returns { browser, top } (`top`: device pixels of browser bar above the page). */
export const launch = async ({ width = 1280, height = 720 } = {}) => {
  await startDisplay();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium',
    headless: false,
    env: { ...process.env, DISPLAY },
    args: ['--no-sandbox', '--hide-scrollbars', `--force-device-scale-factor=${SCALE}`, '--window-position=0,0',
      `--window-size=${width},${height + 87}`, '--disable-infobars', '--no-first-run', '--disable-background-networking',
      '--disable-component-update', '--disable-sync', '--disable-default-apps', '--disable-features=Translate,MediaRouter',
      '--no-default-browser-check', '--password-store=basic', '--use-mock-keychain'],
  });
  return browser;
};

// Small, repeatable variation between takes: a seeded pseudo-random in [0,1).
export const makeRandom = (seed) => {
  let state = (seed * 2654435761) >>> 0 || 1;
  return () => {
    state ^= state << 13; state >>>= 0; state ^= state >>> 17; state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
};

// ------------------------------------------------------------------ pointer
const POINTER_SCRIPT = () => {
  const install = () => {
    if (document.getElementById('mm-demo-pointer')) return;
    const style = document.createElement('style');
    style.textContent = `
      #mm-demo-pointer{position:fixed;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none}
      #mm-demo-pointer svg{position:absolute;left:-2px;top:-2px;width:30px;height:38px;filter:drop-shadow(1px 2px 2px rgba(0,0,0,.45))}
      .mm-demo-ripple{position:fixed;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;border:3px solid rgba(255,196,0,.95);background:rgba(255,196,0,.28);pointer-events:none;z-index:2147483646;animation:mmDemoRipple .55s ease-out forwards}
      @keyframes mmDemoRipple{from{transform:scale(.4);opacity:1}to{transform:scale(4.2);opacity:0}}`;
    document.documentElement.appendChild(style);
    const holder = document.createElement('div');
    holder.id = 'mm-demo-pointer';
    holder.innerHTML = '<svg viewBox="0 0 24 30"><path d="M2 2 L2 24 L8 18.5 L12.2 28 L16 26.3 L11.8 17 L20 17 Z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(holder);
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('mmDemoPointer')); } catch { /* none yet */ }
    const place = (x, y) => { holder.style.transform = `translate(${x}px, ${y}px)`; };
    place(saved ? saved.x : 40, saved ? saved.y : 40);
    window.addEventListener('mousemove', (event) => {
      place(event.clientX, event.clientY);
      try { sessionStorage.setItem('mmDemoPointer', JSON.stringify({ x: event.clientX, y: event.clientY })); } catch { /* fine */ }
    }, true);
    window.addEventListener('mousedown', (event) => {
      const ripple = document.createElement('div');
      ripple.className = 'mm-demo-ripple';
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      document.documentElement.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    }, true);
  };
  if (document.documentElement) install();
  else document.addEventListener('DOMContentLoaded', install);
  // The app may replace the document's children; put the pointer back.
  new MutationObserver(() => install()).observe(document, { childList: true, subtree: false });
};

/** A browser context on the school clock (a school morning), with the pointer drawn in every page. */
export const newContext = async (browser) => {
  const context = await newSchoolContext(browser, { viewport: null });
  await context.addInitScript(POINTER_SCRIPT);
  // Nothing but the local demo school may be reached from a page: anything else is refused and counted.
  context.blockedRequests = [];
  await context.route((url) => !/^(http:\/\/127\.0\.0\.1:8080\/|data:|blob:|about:)/.test(url.href), (route) => {
    context.blockedRequests.push(route.request().url().slice(0, 100));
    return route.abort();
  });
  return context;
};

export const track = (page) => {
  const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text().slice(0, 200)); });
  page.on('pageerror', (error) => errors.push(`page error: ${String(error).slice(0, 200)}`));
  return errors;
};

// ------------------------------------------------------------------ person
export class Person {
  constructor(page, random, pace = 1) {
    this.page = page; this.random = random; this.pace = pace;
    this.x = 60; this.y = 60;
  }
  /** wait ms (a person's pause), scaled by this take's pace and varied a little. */
  async pause(ms) { await this.page.waitForTimeout(Math.round(ms * this.pace * (0.85 + this.random() * 0.3))); }
  async sync() {
    const saved = await this.page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('mmDemoPointer')); } catch { return null; } }).catch(() => null);
    if (saved) { this.x = saved.x; this.y = saved.y; }
  }
  /** an eased, slightly curved path from where the pointer is to (x, y). */
  async moveTo(x, y, { speed = 1.0 } = {}) {
    await this.sync();
    const { page } = this;
    const dx = x - this.x; const dy = y - this.y;
    const distance = Math.hypot(dx, dy);
    const duration = Math.min(1100, Math.max(380, (260 + distance * 0.9) / speed)) * this.pace * (0.9 + this.random() * 0.2);
    const bend = (this.random() - 0.5) * Math.min(120, distance * 0.25);
    const nx = distance ? -dy / distance : 0; const ny = distance ? dx / distance : 0;
    const steps = Math.max(12, Math.round(duration / 16));
    const startX = this.x; const startY = this.y;
    const began = Date.now();
    for (let index = 1; index <= steps; index += 1) {
      const t = index / steps;
      const eased = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
      const arc = Math.sin(Math.PI * eased) * bend;
      const px = startX + dx * eased + nx * arc;
      const py = startY + dy * eased + ny * arc;
      await page.mouse.move(px, py);
      const due = began + (duration * index) / steps;
      const wait = due - Date.now();
      if (wait > 2) await page.waitForTimeout(wait);
    }
    await page.mouse.move(x, y);
    this.x = x; this.y = y;
  }
  /** move to the locator along a smooth path, click it like a person, then settle. */
  async click(locator, { settle = 800, offset = null, speed = 1, force = false } = {}) {
    await locator.scrollIntoViewIfNeeded({ timeout: 15000 });
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    const box = await locator.boundingBox();
    if (!box) throw new Error('no box to click');
    const jitterX = (this.random() - 0.5) * Math.min(14, box.width * 0.3);
    const jitterY = (this.random() - 0.5) * Math.min(8, box.height * 0.3);
    const relX = offset ? offset.x : box.width / 2 + jitterX;
    const relY = offset ? offset.y : box.height / 2 + jitterY;
    await this.moveTo(box.x + relX, box.y + relY, { speed });
    await this.pause(180);
    await locator.click({ position: { x: relX, y: relY }, delay: 70, timeout: 15000, force });
    await this.pause(settle);
  }
  /** click the field, then type at a person's pace, key by key. */
  async type(locator, text, { settle = 700 } = {}) {
    await this.click(locator, { settle: 250 });
    for (const character of text) {
      await this.page.keyboard.type(character, { delay: 20 });
      await this.page.waitForTimeout(Math.round((120 + this.random() * 120) * this.pace));
    }
    await this.pause(settle);
  }
  /** a slow drag from (x1,y1) to (x2,y2) (3D planes turn this way). */
  async drag(x1, y1, x2, y2, { seconds = 2.4, bendY = 0 } = {}) {
    await this.moveTo(x1, y1);
    await this.pause(250);
    await this.page.mouse.down();
    const steps = Math.round((seconds * 1000 * this.pace) / 20);
    for (let index = 1; index <= steps; index += 1) {
      const t = index / steps;
      const eased = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
      await this.page.mouse.move(x1 + (x2 - x1) * eased, y1 + (y2 - y1) * eased + Math.sin(Math.PI * t) * bendY);
      await this.page.waitForTimeout(18);
    }
    await this.page.mouse.up();
    this.x = x2; this.y = y2;
    await this.pause(600);
  }
}

// ------------------------------------------------------------------ recording
/**
 * Record the virtual screen. `stop({ name, crop })` ends it and encodes a 1920x1080 H.264 MP4. `crop` is the
 * region of the page, in CSS pixels, that becomes the whole picture (omit it for the whole 1280x720 window).
 * The picture is 2560x1440 real pixels, so a crop at least 960x540 CSS pixels wide is not enlarged at all.
 */
export const startRecording = async (page, { label, crop = null }) => {
  await page.bringToFront();
  const geometry = await page.evaluate(() => ({ top: window.outerHeight - window.innerHeight, left: (window.outerWidth - window.innerWidth) / 2, w: innerWidth, h: innerHeight, dpr: devicePixelRatio }));
  if (geometry.w !== 1280 || geometry.dpr !== SCALE) throw new Error(`the window is not 1280 wide at 2x: ${JSON.stringify(geometry)}`);
  fs.mkdirSync(WORK, { recursive: true });
  const raw = path.join(WORK, `${label}-${Date.now()}.mkv`);
  // Only the wanted region of the screen is grabbed: the whole window, or the work (`crop`, in CSS pixels of the page).
  const region = crop
    ? { x: Math.round(crop.x * SCALE), y: Math.round(crop.y * SCALE), w: 2 * Math.round(crop.width * SCALE / 2), h: 2 * Math.round(crop.height * SCALE / 2) }
    : { x: 0, y: 0, w: geometry.w * SCALE, h: geometry.h * SCALE };
  const x = Math.round(geometry.left * SCALE) + region.x; const y = Math.round(geometry.top * SCALE) + region.y;
  const child = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-use_wallclock_as_timestamps', '1', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', '30',
    '-video_size', `${region.w}x${region.h}`, '-i', `${DISPLAY}+${x},${y}`,
    '-fps_mode', 'cfr', '-r', '30', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '12', '-pix_fmt', 'yuv420p', raw], { stdio: ['pipe', 'inherit', 'inherit'] });
  await new Promise((resolve) => setTimeout(resolve, 700));
  const startedAt = Date.now();
  return {
    raw,
    async stop({ name, outDir = OUT, trimStart = 0.5 }) {
      await page.waitForTimeout(400);
      child.stdin.write('q');
      await new Promise((resolve) => child.on('close', resolve));
      fs.mkdirSync(outDir, { recursive: true });
      const filter = 'scale=1920:1080:flags=lanczos,format=yuv420p';
      const file = path.join(outDir, `${name}.mp4`);
      execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(trimStart), '-i', raw, '-vf', filter, '-r', '30',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', file]);
      return { file, source: `${region.w}x${region.h}` };
    },
  };
};

export const openPage = async (context, urlPath, { settle = 1500 } = {}) => {
  const page = await context.newPage();
  const errors = track(page);
  await page.goto(`${ORIGIN}${urlPath}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(settle);
  return { page, errors };
};

/** Resize the (single) browser window so the page's viewport is 1280 x height CSS pixels. */
export const setViewportHeight = async (page, height) => {
  const session = await page.context().newCDPSession(page);
  const { windowId } = await session.send('Browser.getWindowForTarget');
  const chrome = await page.evaluate(() => window.outerHeight - window.innerHeight);
  await session.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal', left: 0, top: 0, width: 1280, height: height + chrome } });
  await page.waitForFunction((want) => innerHeight === want && innerWidth === 1280, height, { timeout: 10000 });
  await session.detach();
  await page.waitForTimeout(600);
};
