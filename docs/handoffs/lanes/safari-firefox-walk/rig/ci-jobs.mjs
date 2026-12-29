// The jobs CI runs that open a browser, read from a checkout's own .github/workflows/, each matrix entry a job of its own.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { evaluate, fill, holds } from './ci-expression.mjs';
const COMMAND = String.raw`node ((?:tests\/browser\/[\w/.-]+\.mjs|scripts\/certify-interactive-capabilities\.mjs)[^\n"&|;>]*)`; const BROWSER = new RegExp(COMMAND);
const HANDLED = /^(actions\/(checkout|upload-artifact|cache|setup-node|setup-java)(\/\w+)?@|\.\/\.github\/actions\/setup$)/;
export const readJobs = async ({ tree, modules, event, files = null, baseSha = '' }) => {
  const yaml = createRequire(`${modules}/`)('js-yaml'); const dir = path.join(tree, '.github/workflows');
  const read = (name) => yaml.load(fs.readFileSync(path.join(dir, name), 'utf8'));
  const { ciPlan } = await import(pathToFileURL(path.join(tree, 'scripts/lib/ciAreas.mjs')).href);
  const plan = ciPlan({ event, files }); // the repository's own planner
  const scripts = JSON.parse(fs.readFileSync(path.join(tree, 'package.json'), 'utf8')).scripts;
  const spell = (run, deep = 0) => (deep > 3 ? run : run.replace(/npm run ([\w:-]+)/g, (m, s) => (scripts[s] ? spell(scripts[s], deep + 1) : m)));
  const jobs = [], others = [];
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.yml')).sort()) {
    const area = file.replace('.yml', ''); const flow = read(file); if (!(area in plan.areas)) continue; // not called by ci.yml: queue, issue and nightly helpers
    for (const [id, job] of Object.entries(flow.jobs || {})) {
      const browser = (job.steps || []).some((s) => BROWSER.test(spell(String(s.run || ''))));
      const context = { github: { event_name: event, event: { pull_request: { base: { sha: baseSha } } }, run_id: 'rig', ref: 'refs/rig', job: id, repository: 'rig/rig' }, inputs: { only: plan.only[area] || '', tier: '' }, runner: { temp: '/tmp', os: 'Linux' }, needs: {}, steps: {}, vars: {}, env: {} };
      // The clock of the machine CI gives the job: GitHub's Ubuntu machines run on UTC. A TZ the workflow sets wins over it, step by step.
      if (browser && !/^ubuntu-/.test(String(job['runs-on']))) throw new Error(`${file} ${id}: runs on ${job['runs-on']}, whose clock this runner does not know; teach ci-jobs.mjs`);
      const runs = plan.areas[area] && holds(job.if, context, false);
      if (!browser) { if (runs) others.push(`${area}/${id}`); continue; }
      const matrix = job.strategy?.matrix || {}; if (matrix.include || matrix.exclude) throw new Error(`${file} ${id}: a matrix with include or exclude is not handled; teach ci-jobs.mjs`);
      let entries = [{}]; for (const [key, raw] of Object.entries(matrix)) { const values = fill(raw, context); entries = entries.flatMap((e) => values.map((v) => ({ ...e, [key]: v }))); }
      for (const entry of entries) {
        const at = { ...context, matrix: entry }; const label = Object.values(entry).map((v) => v?.name ?? v).join('-');
        const steps = job.steps.map((s, n) => {
          if (s.uses) { if (!HANDLED.test(s.uses)) throw new Error(`${file} ${id}: "uses: ${s.uses}" is not handled; teach ci-jobs.mjs`); return null; }
          if (/^npm (--prefix functions )?ci\s*$/.test(s.run)) return null; // the packages are already here
          const step = { n, name: s.name || s.run.split('\n')[0].slice(0, 80), if: s.if, shell: s.shell || '', dir: s['working-directory'] || '', soft: Boolean(s['continue-on-error']), run: String(fill(s.run, at)), env: Object.fromEntries(Object.entries({ ...flow.env, ...job.env, ...s.env }).map(([k, v]) => [k, String(fill(v, at) ?? '')])) };
          step.commands = [...spell(step.run).matchAll(new RegExp(COMMAND, 'g'))].map((m) => m[1].trim());
          step.server = /&\s*\n/.test(step.run) && /exit 0/.test(step.run); return step;
        }).filter(Boolean);
        jobs.push({ name: `${area}/${id}${label ? `/${label}` : ''}`, runs, why: plan.areas[area] ? (runs ? plan.why[area] : `not on ${event}`) : plan.why[area], minutes: job['timeout-minutes'] || 60, zone: 'UTC', context: at, steps, pure: steps.every((s) => s.server || s.commands.length) });
      }
    }
  }
  return { jobs, others };
};
export { evaluate, holds };
