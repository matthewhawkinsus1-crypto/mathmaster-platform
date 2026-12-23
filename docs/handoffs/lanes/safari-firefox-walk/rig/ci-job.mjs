// Inside a job's own sealed machine (ci-job.sh): prove the locks, then do the job's steps as the workflow writes them.
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { fill, holds } from './ci-expression.mjs';
const job = JSON.parse(fs.readFileSync('/mnt/job/job.json', 'utf8')); const log = (line) => fs.appendFileSync('/mnt/job/steps.tsv', `${line}\n`);
// THE PROOF. This network refused an outside address a moment ago (sealed.sh). Now a page: refused, logged, and online.
process.env.REQUEST_LOG = '/mnt/job/logs/browser.jsonl'; const { chromium } = await import('./engine.mjs');
fs.appendFileSync(process.env.REQUEST_LOG, ''); const browser = await chromium.launch({ args: ['--no-sandbox'] }); const page = await browser.newPage();
const tried = await page.evaluate(async () => ({ out: await fetch('https://control.example/job', { mode: 'no-cors' }).then(() => true, () => false), online: navigator.onLine })); await browser.close();
if (tried.out || !tried.online || !/control\.example\/job/.test(fs.readFileSync(process.env.REQUEST_LOG, 'utf8'))) { console.log(`REFUSED: the page block is not proved (${JSON.stringify(tried)}). No step was run.`); process.exit(97); }
console.log('[rig] sealed network and page block proved'); if (job.pretend) console.log(`[rig] NOT CI'S CONDITION: the browser is made to pretend: ${job.pretend}`);
const base = { ...process.env, PATH: `/mnt/rig/ci-node:${process.env.PATH}`, RIG_NODE: process.execPath, RIG_LIMIT: String(job.limit), TZ: job.zone, CI: 'true', GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: job.context.github.event_name, RUNNER_TEMP: '/tmp', GITHUB_WORKSPACE: '/mnt/copy', GITHUB_ENV: '/tmp/github-env', GITHUB_OUTPUT: '/tmp/github-output', GITHUB_STEP_SUMMARY: '/tmp/github-summary' };
// CI draws system-ui and sans-serif in DejaVu Sans; this container has Inter, which is narrower, so words that wrap or clip on CI fit here.
// The checkout's own file (tests/browser/support/ciFonts.conf) puts that right.
const fonts = '/mnt/copy/tests/browser/support/ciFonts.conf'; if (fs.existsSync(fonts)) base.FONTCONFIG_FILE = fonts;
const drawn = ['system-ui', 'sans-serif'].map((f) => spawnSync('fc-match', ['-f', '%{family[0]}', f], { env: base, encoding: 'utf8' }).stdout); console.log(`[rig] system-ui and sans-serif are drawn in: ${drawn.join(', ')}`);
if (drawn.some((f) => f !== 'DejaVu Sans')) { console.log("REFUSED: these are not CI's fonts, so no layout check would mean what it means on CI. No step was run."); process.exit(97); }
if (fs.existsSync('/mnt/job/passed')) base.RIG_PASSED = '/mnt/job/passed';
for (const f of ['env', 'output', 'summary']) fs.writeFileSync(`/tmp/github-${f}`, '');
let failed = false;
for (const step of job.steps) {
  if (!holds(step.if, job.context, failed)) { log(`${step.n}\tskipped\t0\t${step.name}`); console.log(`[rig] step skipped: ${step.name}`); continue; }
  fs.writeFileSync('/tmp/rig-step.sh', step.run); const began = Date.now(); console.log(`\n[rig] step ${step.n}: ${step.name} (clock: ${step.env.TZ || job.zone})`);
  const env = { ...base, ...step.env, PLAYWRIGHT_MODULE: '/mnt/rig/engine.mjs', CHROMIUM_PATH: '/opt/pw-browsers/chromium', ENGINE_NOTES: '/mnt/job/engine-notes.txt', RIG_STEP: String(step.n), PRETEND: job.pretend || '' }; if (step.env.NODE_OPTIONS) env.NODE_OPTIONS = `${step.env.NODE_OPTIONS} ${base.NODE_OPTIONS}`;
  const flags = step.shell === 'bash' ? ['--noprofile', '--norc', '-eo', 'pipefail'] : ['-e']; // GitHub's own two ways
  const code = spawnSync('bash', [...flags, '/tmp/rig-step.sh'], { cwd: `/mnt/copy/${step.dir}`, env, stdio: 'inherit' }).status ?? 'killed';
  log(`${step.n}\t${code}\t${Math.round((Date.now() - began) / 1000)}\t${step.name}`); if (code !== 0 && !step.soft) failed = true;
  if (fs.readFileSync('/tmp/github-env', 'utf8').trim()) { console.log('REFUSED: a step wrote GITHUB_ENV, which this runner does not carry on; teach ci-job.mjs'); failed = true; break; }
}
process.exit(failed ? 1 : 0);
