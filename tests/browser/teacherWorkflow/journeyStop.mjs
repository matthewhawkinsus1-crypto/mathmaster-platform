// WHAT A STOPPED JOURNEY SAYS.
//
// A journey that stops on a Playwright call used to print the first line of
// the error and nothing else: "locator.click: Timeout 30000ms exceeded". That
// names neither the click nor the step. Everything needed was already there:
// Playwright's own call log names the locator and what kept it from acting,
// and the stack names the driver's line.
//
// describeStop turns the error into one line that says, in order: the step
// (the driver's nearest "// T3 ----" marker above the line, or failing that
// the last check written above it), the driver's file and line with the code
// on it, Playwright's headline, the locator it was waiting for, and the last
// things the call log says about why it could not act.
//
// keepStopPicture saves the screen as it stood and says where, or says why no
// picture could be taken. It changes no wait and no check.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ANSI = /\u001b\[[0-9;]*m/g;
const clean = (value) => String(value ?? '').replace(ANSI, '');
const squash = (value) => clean(value).replace(/\s+/g, ' ').trim();

/** Playwright's headline, the locator waited for, and why it could not act. */
export function callLogOf(error) {
  const lines = clean(error?.message ?? error).split('\n');
  const headline = squash(lines[0]) || 'no message';
  const start = lines.findIndex((line) => /^Call log:/.test(line.trim()));
  const log = start < 0 ? [] : lines.slice(start + 1).map((line) => line.trim().replace(/^-\s*/, '')).filter(Boolean);
  const waiting = log.find((line) => /^waiting for /.test(line) && !/^waiting for element to be /.test(line) && !/^waiting \d+ms$/.test(line));
  const waitingFor = waiting ? waiting.replace(/^waiting for /, '') : null;
  const resolved = log.find((line) => /^locator resolved to /.test(line)) || null;
  // What kept the action from happening: the lines that are neither the wait
  // itself nor the routine of a retry. The last ones are the state it ended in.
  const routine = /^(waiting for |waiting \d+ms$|\d+ × |attempting |retrying |scrolling into view|done scrolling|locator resolved to |element is visible, enabled and stable$)/;
  const reasons = [...new Set(log.filter((line) => !routine.test(line)))].slice(-3);
  return { headline, waitingFor, resolved: resolved ? resolved.replace(/^locator resolved to /, '') : null, reasons };
}

/** The driver's own line the error came from: the first stack frame in that file. */
export function driverFrame(error, driverFile) {
  const name = path.basename(driverFile);
  for (const line of clean(error?.stack).split('\n')) {
    const match = line.match(/\(?((?:file:\/\/)?[^()\s]*?)([^/\\()\s]+):(\d+):(\d+)\)?\s*$/);
    if (match && match[2] === name && /^\s*at /.test(line)) return { file: name, line: Number(match[3]), column: Number(match[4]) };
  }
  return null;
}

const MARKER = /^\s*\/\/\s*([A-Z][A-Za-z]*\d+[a-z]?)\s+-{3,}/;
const CHECK = /\bexpect\(\s*(['"`])([^'"`]+)\1/;

/** The step a line of a driver belongs to, and the code on that line. */
export function stepAt(source, lineNumber) {
  const lines = String(source).split('\n');
  const code = squash(lines[lineNumber - 1] ?? '');
  let lastCheck = null;
  for (let index = Math.min(lineNumber, lines.length) - 1; index >= 0; index -= 1) {
    const marker = lines[index].match(MARKER);
    if (marker) return { step: marker[1], how: 'marker', code };
    if (!lastCheck && index < lineNumber - 1) {
      const check = lines[index].match(CHECK);
      if (check) lastCheck = check[2];
    }
  }
  return lastCheck ? { step: lastCheck, how: 'last check', code } : { step: null, how: null, code };
}

const short = (text, limit) => (text.length > limit ? `${text.slice(0, limit - 1)}…` : text);

/** One line: step, driver line and code, headline, locator, why. `driver` is the driver's import.meta.url or path. */
export function describeStop(error, driver, { read = readFileSync } = {}) {
  const driverFile = String(driver).startsWith('file:') ? fileURLToPath(driver) : String(driver);
  const { headline, waitingFor, resolved, reasons } = callLogOf(error);
  const frame = driverFrame(error, driverFile);
  let where = `in ${path.basename(driverFile)} (the stack names no line of it)`;
  if (frame) {
    let found = { step: null, how: null, code: '' };
    try { found = stepAt(read(driverFile, 'utf8'), frame.line); } catch { /* the line number still stands */ }
    const step = found.step ? (found.how === 'marker' ? `in step ${found.step}` : `after the last check of ${found.step}`) : 'before any step';
    where = `${step}, at ${frame.file}:${frame.line}${found.code ? ` \`${short(found.code, 220)}\`` : ''}`;
  }
  const parts = [`stopped ${where}: ${headline}`];
  parts.push(waitingFor ? `waiting for ${short(waitingFor, 300)}` : 'the error names no locator');
  if (resolved) parts.push(`it resolved to ${short(resolved, 200)}`);
  if (reasons.length) parts.push(`last seen: ${short(reasons.join('; '), 400)}`);
  return parts.join(' | ');
}

/** Save the screen as it stood. Returns what to print: where the picture is, or why there is none. */
export async function keepStopPicture(page, file, { repo = null } = {}) {
  const shown = repo ? path.relative(repo, file).split(path.sep).join('/') : file;
  try {
    await page.screenshot({ path: file, fullPage: false, timeout: 15_000 });
    return `picture: ${shown}`;
  } catch (error) {
    return `no picture (${squash(clean(error?.message).split('\n')[0])})`;
  }
}
