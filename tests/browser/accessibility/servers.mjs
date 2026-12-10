/*
 * The two local servers the accessibility sweep reads, started by the sweep
 * itself and stopped when it ends.
 *
 *   app    the REAL App.jsx with every firebase/* import replaced by the
 *          in-memory fakes and the synthetic school (the teacher-workflow
 *          harness, through accessibilityAppHarness.vite.config.mjs). It
 *          cannot reach a Firebase project.
 *   audit  the standalone harness pages (secure exam, the question types, the
 *          math keypad) with the services stubbed
 *          (tests/browser/emulator/vite.config.mjs).
 *
 * TEACHER_HARNESS_ORIGIN / AUDIT_ORIGIN name servers that are already running
 * (as the certification's CI workflow starts them); then nothing is started.
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const repo = path.resolve(here, '../../..');

const freePort = () => new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once('error', reject);
  probe.listen(0, '127.0.0.1', () => { const { port } = probe.address(); probe.close(() => resolve(port)); });
});

const answers = async (url) => {
  try { return (await fetch(url)).ok; } catch { return false; }
};

const started = [];
const stopAll = () => { for (const child of started.splice(0)) { try { process.kill(-child.pid, 'SIGKILL'); } catch { /* gone */ } } };
let hooked = false;
const hook = () => {
  if (hooked) return;
  hooked = true;
  process.on('exit', stopAll);
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => { stopAll(); process.exit(signal === 'SIGINT' ? 130 : 143); });
};

const start = async ({ args, env = {}, probePath, port }) => {
  hook();
  const child = spawn('npx', ['vite', ...args], { cwd: repo, stdio: 'ignore', detached: true, env: { ...process.env, ...env } });
  child.unref();
  started.push(child);
  const origin = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 360; attempt += 1) {
    // eslint-disable-next-line no-await-in-loop
    if (await answers(`${origin}${probePath}`)) return origin;
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => { setTimeout(resolve, 500); });
  }
  throw new Error(`the server for ${probePath} did not start on ${origin}`);
};

const APP_PROBE = '/tests/browser/teacherWorkflow/index.html';
const AUDIT_PROBE = '/tests/browser/accessibilitySecureExam.html';

/** The origins of the two harness servers: the ones named in the environment, or new ones on free ports. */
export const startServers = async ({ log = () => {} } = {}) => {
  const origins = {};
  if (process.env.TEACHER_HARNESS_ORIGIN) origins.app = process.env.TEACHER_HARNESS_ORIGIN;
  else {
    const port = await freePort();
    log(`starting the in-memory app harness on 127.0.0.1:${port} …`);
    origins.app = await start({
      args: ['--config', 'tests/browser/accessibilityAppHarness.vite.config.mjs'],
      env: { TEACHER_HARNESS_PORT: String(port) },
      probePath: APP_PROBE,
      port,
    });
  }
  if (process.env.AUDIT_ORIGIN) origins.audit = process.env.AUDIT_ORIGIN;
  else {
    const port = await freePort();
    log(`starting the stubbed harness pages on 127.0.0.1:${port} …`);
    origins.audit = await start({
      args: ['--config', 'tests/browser/emulator/vite.config.mjs', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
      probePath: AUDIT_PROBE,
      port,
    });
  }
  return origins;
};

export const stopServers = stopAll;
