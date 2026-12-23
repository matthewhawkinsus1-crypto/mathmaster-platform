// Runs the repository's browser drivers on one engine, from the list CI runs.
//   ENGINE=webkit node drivers.mjs [name filter regexp] [out folder]
// Lanes run side by side; the demo-school drivers share one artifacts folder, so they are one lane.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { tree, work } from './where.mjs';
const [filter = '.', out = `${work}/drivers/${process.env.ENGINE || 'chromium'}`] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const flows = fs.readdirSync(`${tree}/.github/workflows`).map((f) => fs.readFileSync(`${tree}/.github/workflows/${f}`, 'utf8')).join('\n');
const jobs = [...new Map([...flows.matchAll(/node (tests\/browser\/[\w/.-]+\.mjs)((?: --?[\w=,.-]+)*)/g)].map((m) => [m[1], { file: m[1], args: m[2].includes('shard') ? [] : m[2].trim().split(' ').filter((a) => a && a !== '--write') }])).values()].filter((j) => new RegExp(filter).test(j.file));
const kind = (j) => { const t = fs.readFileSync(`${tree}/${j.file}`, 'utf8'); return /5188/.test(t) ? 'school' : /5199/.test(t) && !/spawn\(/.test(t) ? 'plain' : 'own'; };
// A driver already passed in this folder is not run again.
const done = new Set((fs.existsSync(`${out}/results.tsv`) ? fs.readFileSync(`${out}/results.tsv`, 'utf8').split('\n') : []).filter((l) => l.startsWith('pass')).map((l) => l.split('\t')[2]));
const lanes = { school: [], plain: [], own: [] }; jobs.filter((j) => !done.has(j.file)).forEach((j) => lanes[kind(j)].push(j));
fs.writeFileSync(`${out}/not-run-own-server.txt`, lanes.own.map((j) => j.file).join('\n'));
console.log(Object.entries(lanes).map(([k, v]) => `${k} ${v.length}`).join(', '));
const run = (j) => new Promise((done) => {
  const id = j.file.replace('tests/browser/', '').replace(/\//g, '-').replace('.mjs', ''), began = Date.now(), notes = `${out}/${id}.notes`; fs.rmSync(notes, { force: true });
  const log = fs.openSync(`${out}/${id}.log`, 'w');
  const child = spawn('node', [j.file, ...j.args], { cwd: tree, stdio: ['ignore', log, log], detached: true, env: { ...process.env, PLAYWRIGHT_MODULE: `${import.meta.dirname}/engine.mjs`, CHROMIUM_PATH: '/opt/pw-browsers/chromium', ...(process.env.OWN ? {} : { AUDIT_ORIGIN: 'http://127.0.0.1:5199', TEACHER_HARNESS_ORIGIN: 'http://127.0.0.1:5188' }), ENGINE_NOTES: notes, REQUEST_LOG: `${out}/requests.jsonl` } });
  let late = false; const timer = setTimeout(() => { late = true; try { process.kill(-child.pid, 'SIGKILL'); } catch { /* gone */ } }, Number(process.env.LIMIT_S || 600) * 1000);
  child.on('close', (code) => { clearTimeout(timer); fs.closeSync(log); const row = [late ? 'TIMEOUT' : code === 0 ? 'pass' : `FAIL ${code}`, ((Date.now() - began) / 1000).toFixed(0), j.file, [...new Set(fs.existsSync(notes) ? fs.readFileSync(notes, 'utf8').trim().split('\n') : ['no browser started'])].join('; ')].join('\t'); fs.appendFileSync(`${out}/results.tsv`, `${row}\n`); console.log(row); done(); });
});
const inTurn = async (queue) => { while (queue.length) await run(queue.shift()); };
if (process.env.OWN) { await inTurn(lanes.own); console.log('DONE own'); process.exit(0); } // drivers that start a server of their own, one at a time
await Promise.all([inTurn(lanes.school), ...Array.from({ length: Number(process.env.PLAIN_LANES || 2) }, () => inTurn(lanes.plain))]);
console.log('DONE');
