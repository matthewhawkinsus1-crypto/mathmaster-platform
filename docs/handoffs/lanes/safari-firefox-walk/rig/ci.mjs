/*
 * CI'S BROWSER CHECKS, RUN HERE, BEHIND THE SEAL.   node ci.mjs <checkout> [options]     (root; not through in.sh; no start.sh needed)
 *   --base origin/main   only what CI would run for this checkout's changes (the repository's own planner decides)
 *   --list               say what would run, and run nothing        --report   what has run on this exact state, and nothing else
 *   --only <regexp>      only jobs whose name, or a command in them, matches
 *   --nightly            as the nightly runs it (adds the three nightly jobs and the throttled steps)
 *   --shards 2           two jobs side by side (about 4 GB each; default 1)     --limit <minutes>  for one command (default: the job's own limit in CI)
 *   --still-window       NOT CI'S CONDITION. Each job a second time, beside its plain run, with a full screen the window does not take (README)
 * Results: $RIG_WORK/ci/<state>/, where <state> names the files as they are now, uncommitted ones too. Run it again and what
 * passed is not run again; change a file and everything is new. Your checkout is never written to: each job has a copy.
 */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync, spawn } from 'node:child_process'; import { readJobs } from './ci-jobs.mjs';
const rig = import.meta.dirname; const [where, ...rest] = process.argv.slice(2); const flag = (n) => rest.includes(n); const value = (n, d) => (rest.includes(n) ? rest[rest.indexOf(n) + 1] : d);
if (!where || where.startsWith('--')) { console.log(fs.readFileSync(import.meta.filename, 'utf8').split('*/')[0]); process.exit(2); }
const known = ['--base', '--list', '--report', '--only', '--nightly', '--shards', '--limit', '--still-window']; const odd = rest.find((a) => a.startsWith('--') && !known.includes(a)); if (odd) throw new Error(`no such option: ${odd}`);
const tree = fs.realpathSync(where); const work = path.resolve(process.env.RIG_WORK || '/tmp/mathmaster-rig'); fs.mkdirSync(`${work}/ci`, { recursive: true });
const git = (args, env = {}) => execFileSync('git', ['-C', tree, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, ...env } }).trim();
// The checkout's files as they are now, as a git tree. A throwaway index is used, so nothing is staged for you.
const index = `${work}/ci/index-${process.pid}`; fs.copyFileSync(path.resolve(tree, git(['rev-parse', '--git-path', 'index'])), index);
git(['add', '-A'], { GIT_INDEX_FILE: index }); const state = git(['write-tree'], { GIT_INDEX_FILE: index }); fs.rmSync(index); const head = git(['rev-parse', 'HEAD']);
const base = value('--base', null); const from = base && git(['merge-base', base, 'HEAD']); const files = base && git(['diff', '--name-only', '--no-renames', from, state]).split('\n').filter(Boolean);
const event = flag('--nightly') ? 'schedule' : base ? 'pull_request' : 'push';
const modules = fs.realpathSync(`${tree}/node_modules`), fmodules = fs.realpathSync(`${tree}/functions/node_modules`);
// A folder linked into itself (ln -s run twice) gives a page two copies of React, and every screen with a hook fails.
for (const at of [modules, fmodules]) if (fs.lstatSync(`${at}/node_modules`, { throwIfNoEntry: false })) { console.error(`REFUSED: ${at}/node_modules should not be there (usually a stray link to itself). It gives pages two copies of React. Look at it, take it away, and run this again.`); process.exit(97); }
const read = await readJobs({ tree, modules, event, files, baseSha: from || '' }); const { others } = read;
// The second run of a job is a job of its own, with a name, a folder and a result of its own: it can never stand in for the plain one.
const jobs = flag('--still-window') ? read.jobs.flatMap((j) => [j, { ...j, plain: j.name, name: `${j.name} STILL WINDOW, NOT CI`, pretend: 'stillwindow' }]) : read.jobs;
const only = new RegExp(value('--only', '.')); const chosen = jobs.filter((j) => j.runs && (only.test(j.name) || j.steps.some((s) => s.commands.some((c) => only.test(c)))));
// A name that matches nothing runs nothing, and that must not look like a pass. Each name between bars is asked for on its own ("a|b" with b misspelt ran only a).
if (flag('--only') && !flag('--list')) {
  const asked = value('--only', ''); const names = /[()[\]\\]/.test(asked) ? [asked] : asked.split('|'); const hit = (list, name) => list.some((j) => new RegExp(name).test(j.name) || j.steps.some((s) => s.commands.some((c) => new RegExp(name).test(c))));
  const missing = names.filter((name) => !name || !hit(chosen, name));
  if (missing.length) { for (const name of missing) console.error(name && hit(jobs, name) ? `REFUSED: "${name}" names a job CI would not run for this change (--list says why). Without --base it runs.` : `REFUSED: --only "${name}" matches no job and no command. A job's name holds its workflow's: --list shows them.`); console.error('Nothing was run.'); process.exit(2); }
}
const out = `${work}/ci/${state.slice(0, 12)}${event === 'schedule' ? '-nightly' : event === 'push' ? '-main' : ''}-cifonts`; /* results from before the runner drew in CI's fonts are not taken for these */ const folder = (j) => `${out}/${j.name.replace(/[^\w.-]+/g, '-')}`;
const rows = (file) => { try { return fs.readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map((l) => l.split('\t')); } catch { return []; } };
const status = (j) => { try { return fs.readFileSync(`${folder(j)}/exit`, 'utf8').trim(); } catch { return ''; } };
console.log(`checkout ${head.slice(0, 9)}, files as they are now ${state.slice(0, 12)}, as CI's ${event}${base ? `: ${files.length} file(s) changed since ${from.slice(0, 9)}` : ''}`);
console.log(`${chosen.length} browser job(s), ${chosen.flatMap((j) => j.steps.flatMap((s) => s.commands)).length} browser command(s), of ${read.jobs.length} job(s) in the workflows. Results: ${out}`);
if (others.length) console.log(`CI also runs, with no browser, so not here: ${others.join(', ')}`);
if (flag('--list')) { for (const j of jobs.filter((x) => chosen.includes(x) || (!base && only.test(x.name)))) { console.log(`\n${j.runs ? 'run ' : 'skip'} ${j.name}  [${j.why}]`); if (j.runs) for (const s of j.steps) for (const c of s.commands) console.log(`       node ${c}${holdsNightly(s) ? '   (nightly only)' : ''}`); } process.exit(0); }
function holdsNightly(s) { return event !== 'schedule' && /'schedule'/.test(String(s.if || '')); }
const report = () => {
  let bad = 0, waiting = 0; console.log('\nexit  seconds  command');
  for (const j of chosen) {
    const code = status(j); const last = new Map(rows(`${folder(j)}/commands.tsv`).map((r) => [`${r[0]} ${r[3]}`, r])); console.log(`\n${code === '' ? 'NOT RUN' : code === '0' ? 'PASS' : `FAIL ${code}`}  ${j.name}`);
    for (const [, r] of last) console.log(`${r[1].padStart(4)}  ${r[2].padStart(7)}  node ${r[3]}${r[1] === '124' ? '   OVER THE TIME LIMIT' : ''}${Number(r[4]) ? `   REACHED printed ${r[4]} time(s): see KNOWN-LOCAL-RESULTS.md` : ''}`);
    for (const r of rows(`${folder(j)}/steps.tsv`)) if (r[1] !== '0' && r[1] !== 'skipped' && !j.steps.find((s) => String(s.n) === r[0])?.commands.length) console.log(`${r[1].padStart(4)}  ${r[2].padStart(7)}  step: ${r[3]}`);
    if (code === '') waiting += 1; else if (code !== '0') { bad += 1; console.log(`      log: ${folder(j)}/log.txt`); }
  }
  console.log(`\n${chosen.length - bad - waiting} of ${chosen.length} job(s) pass, ${bad} fail, ${waiting} not run. Before you call a failure yours, read KNOWN-LOCAL-RESULTS.md beside ci.mjs.`); return bad + waiting;
};
if (flag('--report')) process.exit(report() ? 1 : 0);
const run = async (j) => {
  const dir = folder(j); fs.mkdirSync(`${dir}/logs`, { recursive: true });
  for (const d of ['tmp', 'layer', 'copy']) { fs.rmSync(`${dir}/${d}`, { recursive: true, force: true }); fs.mkdirSync(`${dir}/${d}`); }
  // What passed is not run again, unless a later step of the job judges what the command wrote: then the job is run whole.
  const old = rows(`${dir}/commands.tsv`); fs.rmSync(`${dir}/passed`, { force: true }); if (j.pure && old.length) fs.writeFileSync(`${dir}/passed`, `${old.filter((r) => r[1] === '0').map((r) => `${r[0]} ${r[3]}`).join('\n')}\n`);
  fs.rmSync(`${dir}/exit`, { force: true }); fs.writeFileSync(`${dir}/steps.tsv`, ''); fs.writeFileSync(`${dir}/job.json`, JSON.stringify({ ...j, limit: Number(value('--limit', j.minutes)) * 60 }));
  const common = path.resolve(tree, git(['rev-parse', '--git-common-dir'])); const copy = `${dir}/copy`; const inCopy = (...a) => execFileSync('git', ['-C', copy, ...a], { stdio: ['ignore', 'pipe', 'inherit'] });
  execFileSync('git', ['init', '-q', copy]); fs.writeFileSync(`${copy}/.git/objects/info/alternates`, `${common}/objects\n`); inCopy('update-ref', 'HEAD', head); inCopy('read-tree', '-u', '--reset', state); fs.writeFileSync(`${copy}/.git/objects/info/alternates`, '/mnt/git/objects\n');
  const began = Date.now(); console.log(`${new Date().toISOString().slice(11, 19)} start ${j.name}`); const log = fs.openSync(`${dir}/log.txt`, 'a'); fs.writeSync(log, `\n===== ${new Date().toISOString()} ${j.name} at ${state}\n`);
  const code = await new Promise((done) => { const child = spawn('setpriv', ['--pdeathsig', 'KILL', 'unshare', /* stop ci.mjs in any way and its jobs stop too */ '-n', '-m', '-p', '-f', '--mount-proc', '--kill-child', 'bash', `${rig}/ci-job.sh`, rig, work, dir, copy, modules, fmodules, common], { stdio: ['ignore', log, log] }); const timer = setTimeout(() => child.kill('SIGKILL'), Number(value('--limit', j.minutes)) * 60000 * 2 + 600000); child.on('close', (c, signal) => { clearTimeout(timer); done(c ?? signal); }); });
  fs.closeSync(log); fs.writeFileSync(`${dir}/exit`, String(code)); console.log(`${new Date().toISOString().slice(11, 19)} ${code === 0 ? 'PASS ' : `FAIL ${code}`} ${j.name} (${Math.round((Date.now() - began) / 1000)} s)`);
  if (fs.existsSync(`${copy}/tests/browser/artifacts`)) { fs.rmSync(`${dir}/artifacts`, { recursive: true, force: true }); fs.cpSync(`${copy}/tests/browser/artifacts`, `${dir}/artifacts`, { recursive: true }); }
  fs.rmSync(copy, { recursive: true, force: true }); fs.rmSync(`${dir}/layer`, { recursive: true, force: true });
};
const queue = chosen.filter((j) => status(j) !== '0'); console.log(`${queue.length} to run, ${chosen.length - queue.length} passed before on this exact state`);
await Promise.all(Array.from({ length: Number(value('--shards', 1)) }, async () => { while (queue.length) await run(queue.shift()); }));
process.exit(report() ? 1 : 0);
