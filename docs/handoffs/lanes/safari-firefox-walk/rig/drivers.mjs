// Runs the repository's browser drivers on one engine, from the list CI runs.
//   ENGINE=webkit node drivers.mjs [name filter regexp] [out folder]
// Lanes run side by side; the demo-school drivers share one artifacts folder, so they are one lane.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { tree, work } from './where.mjs';
const [filter = '.', out = `${work}/drivers/${process.env.ENGINE || 'chromium'}`] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
// The commands, arguments and settings are CI's own (jobs.py). A driver CI runs in two ways is two rows.
const jobs = JSON.parse(execFileSync('python3', [`${import.meta.dirname}/jobs.py`, tree], { encoding: 'utf8' })).map((j) => ({ ...j, name: [j.file, ...j.args].join(' ') })).filter((j) => new RegExp(filter).test(j.name));
const kind = (j) => { if (j.server !== 'own') return j.server; const t = fs.readFileSync(`${tree}/${j.file}`, 'utf8'); return /5188/.test(t) ? 'school' : /5199/.test(t) && !/spawn\(/.test(t) ? 'plain' : 'own'; };
// A driver already passed in this folder is not run again.
const done = new Set((fs.existsSync(`${out}/results.tsv`) ? fs.readFileSync(`${out}/results.tsv`, 'utf8').split('\n') : []).filter((l) => l.startsWith('pass')).map((l) => l.split('\t')[2]));
const lanes = { school: [], plain: [], own: [] }; jobs.filter((j) => !done.has(j.name)).forEach((j) => lanes[kind(j)].push(j));
fs.writeFileSync(`${out}/not-run-own-server.txt`, lanes.own.map((j) => j.name).join('\n'));
console.log(Object.entries(lanes).map(([k, v]) => `${k} ${v.length}`).join(', '));
const run = (j) => new Promise((done) => {
  const warmed = spawnSync('node', [`${import.meta.dirname}/warm.mjs`, `AUDIT_ORIGIN=${process.env.OWN ? '' : `http://127.0.0.1:${j.audit}`}`, 'TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5188', j.file], { cwd: tree, stdio: 'inherit', env: { ...process.env, RIG_WARM_MARKS: `${work}/warmed-${process.pid}` } });
  if (warmed.status === 97) { fs.appendFileSync(`${out}/results.tsv`, `REFUSED: math fonts\t0\t${j.name}\tnot started\n`); return done(); }
  const id = j.name.replace('tests/browser/', '').replace('.mjs', '').replace(/[^\w.=-]+/g, '-'), began = Date.now(), notes = `${out}/${id}.notes`; fs.rmSync(notes, { force: true });
  const log = fs.openSync(`${out}/${id}.log`, 'w');
  const child = spawn('node', [j.file, ...j.args], { cwd: tree, stdio: ['ignore', log, log], detached: true, env: { ...process.env, TZ: 'UTC' /* as CI: warmupReopenDraft reads the machine's zone */, ...(fs.existsSync(`${tree}/tests/browser/support/ciFonts.conf`) ? { FONTCONFIG_FILE: `${tree}/tests/browser/support/ciFonts.conf` } : {}) /* and its fonts */, ...j.env, PLAYWRIGHT_MODULE: `${import.meta.dirname}/engine.mjs`, CHROMIUM_PATH: '/opt/pw-browsers/chromium', ...(process.env.OWN ? {} : { AUDIT_ORIGIN: `http://127.0.0.1:${j.audit}`, TEACHER_HARNESS_ORIGIN: 'http://127.0.0.1:5188' }), ENGINE_NOTES: notes, REQUEST_LOG: `${out}/requests.jsonl` } });
  let late = false; const timer = setTimeout(() => { late = true; try { process.kill(-child.pid, 'SIGKILL'); } catch { /* gone */ } }, Number(process.env.LIMIT_S || 600) * 1000);
  child.on('close', (code) => { clearTimeout(timer); fs.closeSync(log); const row = [late ? 'TIMEOUT' : code === 0 ? 'pass' : `FAIL ${code}`, ((Date.now() - began) / 1000).toFixed(0), j.name, [...new Set(fs.existsSync(notes) ? fs.readFileSync(notes, 'utf8').trim().split('\n') : ['no browser started'])].join('; ')].join('\t'); fs.appendFileSync(`${out}/results.tsv`, `${row}\n`); console.log(row); done(); });
});
const inTurn = async (queue) => { while (queue.length) await run(queue.shift()); };
if (process.env.OWN) { await inTurn(lanes.own); console.log('DONE own'); process.exit(0); } // drivers that start a server of their own, one at a time
if (process.env.ONE) { await inTurn([...lanes.plain, ...lanes.school]); console.log('DONE one at a time'); process.exit(0); } // on a small machine: side by side, some fail for want of memory
await Promise.all([inTurn(lanes.school), ...Array.from({ length: Number(process.env.PLAIN_LANES || 2) }, () => inTurn(lanes.plain))]);
console.log('DONE');
