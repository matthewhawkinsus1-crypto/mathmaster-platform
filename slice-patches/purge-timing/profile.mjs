// Emulator and made-up data only. TREE=<checkout> N=<students> DELAY=<ms per round trip> node profile.mjs
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { Readable } from 'node:stream'; import path from 'node:path'; import crypto from 'node:crypto';
const TREE = process.env.TREE; const N = Number(process.env.N || 10); const DELAY = Number(process.env.DELAY || 5); const SCALE = Number(process.env.SCALE || 1);
if (!process.env.FIRESTORE_EMULATOR_HOST || !/^demo-/.test(process.env.GCLOUD_PROJECT)) throw new Error('emulator only');
const require = createRequire(path.join(TREE, 'functions/index.js'));
const { initializeApp } = require('firebase-admin/app'); const { getFirestore, Firestore } = require('firebase-admin/firestore'); const { getAuth } = require('firebase-admin/auth');
initializeApp({ projectId: process.env.GCLOUD_PROJECT }); const db = getFirestore(); const auth = getAuth();
const SEED = JSON.parse(fs.readFileSync(path.join(TREE, 'tests/integration/studentDeletion/studentDeletionSeed.json')));
// STAY students added after the N deleted ones, with STAYSCALE of a semester's records: what the check has to read afterwards.
const STAY = Number(process.env.STAY || 0); const STAYSCALE = Number(process.env.STAYSCALE || SCALE); const PART = process.env.PART;
const pad = (k) => String(k).padStart(3, '0'); const sid = (k) => `zz-probe-7${pad(k)}`;
const rename = (k) => (t) => t.replace(/zz-probe-7731/g, sid(k)).replace(/(pk|g)-zzprobe7731/g, `$1-zzprobe7${pad(k)}`).replace(/Quillon/g, `Quillon${pad(k)}`).replace(/quillon/g, `quillon${pad(k)}`).replace(/Vantress/g, `Vantress${pad(k)}`).replace(/vantress/g, `vantress${pad(k)}`).replace(/990077311/g, `9900${pad(k)}11`).replace(/zzp-/g, `zzp${pad(k)}-`).replace(/h[0-9a-f]{20}/g, (h) => `${h}w${k}`).replace(/x[0-9a-f]{12}/g, (h) => `${h}w${k}`).replace(/JOBHASH32|JOBSENT32|BATCH_UUID|SECTION_REF|SHA40|TEACHER_UID/g, (h) => `${h}_w${k}`);
// How many of each a busy student has after a semester (a guess, said as one).
const MANY = { 'grades/evidenceEvents': 250, 'grades/scratchpads': 60, 'grades/attemptSignals': 90, 'grades/engagementMinutes': 80, 'grades/responseDetail': 90, 'grades/misconceptionEvidence': 40, 'examSessions/items': 20, pathSubmissions: 120, pathSessions: 40, studentAnswerHistory: 250, masteryEvidenceApplications: 120, studentSubmissionReceipts: 60, classPointTransactions: 40, studentWorkspaceDrafts: 20, studentResponseCheckpoints: 20, classroomGradeSyncs: 40 };
const stamp = (data) => data;
const seed = async () => {
  const after = PART === 'stay';
  if (!after) {
  await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${process.env.GCLOUD_PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/emulator/v1/projects/${process.env.GCLOUD_PROJECT}/accounts`, { method: 'DELETE' });
  }
  const docs = new Map();
  const from = after ? N : 0; const to = after ? N + STAY : N;
  for (let k = from; k < to; k += 1) for (const [p, { data, collection }] of Object.entries(SEED)) {
    if (PART && collection === 'outsideIds') continue; // nothing writes these yet, and the deletion leaves them
    const r = rename(k); const place = r(p); const text = r(JSON.stringify(data));
    if (!docs.has(place)) docs.set(place, JSON.parse(text));
    for (let m = 1; m < Math.round((MANY[collection] || 1) * (k < N ? SCALE : STAYSCALE)); m += 1) docs.set(`${place}-m${m}`, JSON.parse(text));
  }
  if (!after) for (let a = 0; a < 200; a += 1) docs.set(`assignments/other-${a}`, { title: `Lesson ${a}` });
  // Rewards jobs whole classes share, and one an outsider is in.
  if (!after) for (let j = 0; j < 12; j += 1) { const ids = Array.from({ length: N }, (_, k) => sid(k)).filter((_, k) => (k + j) % 2 === 0).concat(j === 0 ? ['zz-outsider'] : []); docs.set(`liveChallengeAchievementJobs/shared-${j}`, { roomId: `shared-${j}`, awards: ids.map((id) => ({ id: `a-${id}`, studentId: id })), awardsCount: ids.length, studentIds: ids, status: 'completed' }); }
  // Games a class of 25 played, earlier than anybody's invite, everything a game writes; and an administrators' log.
  const GAMES = after ? 0 : Number(process.env.GAMES || 0);
  for (let g = 0; g < GAMES; g += 1) { const room = `game-${g}`; const at = `liveChallengeRooms/${room}`; const who = Array.from({ length: Math.min(25, N) }, (_, i) => (g * 7 + i) % N); const key = (k) => `pk-${room}-${pad(k)}`;
    const rows = who.map((k, i) => ({ playerKey: key(k), alias: `Quillon${pad(k)} Vantress${pad(k)}`, rank: i + 1, score: 100 - i })); const named = rows.map((row, i) => ({ ...row, studentId: sid(who[i]) }));
    docs.set(at, { classId: 'c', playerDisplayMode: 'fullName', status: 'finished' }); for (let q = 0; q < 5; q += 1) { docs.set(`${at}/rounds/${q}`, { standings: rows }); docs.set(`${at}/hostRounds/${q}`, { standings: rows }); docs.set(`liveChallengePrivate/${room}/rounds/${q}`, { standings: named }); }
    docs.set(`${at}/standings/current`, { top: rows, digest: 'x' }); docs.set(`liveChallengeMatchResults/${room}`, { roomId: room, standings: named, studentIds: who.map(sid) }); docs.set(`liveChallengeReports/${room}`, { roomId: room, players: named, studentIds: who.map(sid) });
    who.forEach((k) => { docs.set(`${at}/players/${key(k)}`, { alias: 'x' }); docs.set(`${at}/diagnostics/${key(k)}`, { quality: 'good' }); docs.set(`${at}/playerSummaries/${sid(k)}`, { playerKey: key(k) }); docs.set(`liveChallengePrivate/${room}/players/${sid(k)}`, { playerKey: key(k) }); }); }
  for (let a = 0; a < GAMES * 10; a += 1) docs.set(`adminAuditLog/log-${a}`, { action: 'student_class_assigned', target: sid(a % N), details: { classId: 'c' }, actorUid: 'x' });
  const all = [...docs]; for (let i = 0; i < all.length; i += 400) { const b = db.batch(); all.slice(i, i + 400).forEach(([p, d]) => b.set(db.doc(p), stamp(d))); await b.commit(); }
  for (let k = from; k < to; k += 1) { await auth.createUser({ uid: `student:${sid(k).toUpperCase()}` }); await auth.createUser({ uid: rename(k)('g-zzprobe7731'), email: rename(k)('quillon.vantress@student.example.test') }); }
  // What lies under each record, from what was seeded. The emulator reads everything it holds to answer this one, so at
  // this size it, and not the deletion, would be what is timed. Only the names are answered from here: every record
  // under them is read and deleted in the database. INDEX=0 asks the database (the small set was compared that way).
  keep(docs.keys()); if (PART) fs[after ? 'appendFileSync' : 'writeFileSync'](`${process.env.OUT}.names`, `${[...docs.keys()].join('\n')}\n`);
  return docs.size;
};
const keep = (names) => { for (const p of names) { const bits = p.split('/'); if (!inside.has(bits[0])) inside.set(bits[0], new Set()); inside.get(bits[0]).add(bits[1]); for (let i = 2; i < bits.length; i += 2) { const at = bits.slice(0, i).join('/'); if (!under.has(at)) under.set(at, new Set()); under.get(at).add(bits[i]); const col = `${at}/${bits[i]}`; if (!inside.has(col)) inside.set(col, new Set()); inside.get(col).add(bits[i + 1]); } } };
// A recursive delete asks for the names of everything under a record. A real database reads that range of keys; the
// emulator goes through all it holds (3 to 12 seconds each at 284,619 records). Answered from what was seeded too.
const below = (at) => [...(under.get(at) || [])].flatMap((name) => [...(inside.get(`${at}/${name}`) || [])].flatMap((id) => [`${at}/${name}/${id}`, ...below(`${at}/${name}/${id}`)]));
const descendants = (parent, at) => { const readTime = { seconds: Math.floor(Date.now() / 1000), nanos: 0 }; const root = String(parent).split('/documents/')[0]; asked += 1;
  const names = below(at); return Readable.from([...names.map((name) => ({ document: { name: `${root}/documents/${name}`, fields: {}, createTime: readTime, updateTime: readTime }, readTime })), { readTime }], { objectMode: true }); };
let asked = 0; const inside = new Map();
const under = new Map(); const INDEX = process.env.INDEX !== '0';
const total = PART === 'check' ? 0 : await seed(); if (PART === 'check') {
  // What is there now: the names seeded, and any document made since, that the database says exist.
  const names = new Set(fs.readFileSync(`${process.env.OUT}.names`, 'utf8').split('\n').filter(Boolean)); for (const top of await db.listCollections()) (await top.select().get()).docs.forEach((d) => names.add(d.ref.path));
  const all = [...names]; const there = []; for (let i = 0; i < all.length; i += 1000) (await db.getAll(...all.slice(i, i + 1000).map((p) => db.doc(p)), { fieldMask: [] })).forEach((d) => { if (d.exists) there.push(d.ref.path); });
  keep(there); console.log(`seeded for the check: ${there.length} documents are there`);
} else console.log(`seeded ${total}`); if (PART === 'stay') process.exit(0);
let stage = 'gate'; const seen = {}; let on = false;
const stages = require('./lib/studentDeletionStages.js'); const real = stages.deletionStage; stages.deletionStage = (name) => { stage = name; mark(); return real(name); };
const times = {}; let last = 0, lastStage = 'gate'; const mark = () => { const now = performance.now(); times[lastStage] = (times[lastStage] || 0) + now - last; last = now; lastStage = stage; };
const F = Object.getPrototypeOf(db); const wait = () => new Promise((r) => setTimeout(r, DELAY));
for (const m of ['request', 'requestStream']) { const orig = F[m]; F[m] = async function (name, ...rest) { if (on) { const key = `${stage}|${name}`; seen[key] = (seen[key] || 0) + 1; await wait(); } if (INDEX && name === 'listCollectionIds') { const at = String(rest[0].parent).split('/documents/')[1]; if (at) return [...(under.get(at) || [])].sort(); } if (INDEX && on && PART === 'check' && name === 'listDocuments') { // The emulator reads all it holds for this one too. 300 names a page.
      const at = String(rest[0].parent).split('/documents')[1].slice(1); const ids = [...(inside.get(at ? `${at}/${rest[0].collectionId}` : rest[0].collectionId) || [])].sort(); for (let page = 300; page < ids.length; page += 300) { seen[`${stage}|${name}`] += 1; await wait(); } return ids.map((id) => ({ name: `${rest[0].parent}/${rest[0].collectionId}/${id}` })); }
    if (INDEX && on && name === 'runQuery') { const from = rest[1].structuredQuery?.from?.[0]; const at = String(rest[1].parent).split('/documents/')[1]; if (at && from?.allDescendants && !from.collectionId && at.split('/').length % 2 === 0) return descendants(rest[1].parent, at); } return orig.call(this, name, ...rest); }; }
const { permanentlyDeleteStudents } = require('./lib/studentDeletionBatch.js');
const ids = Array.from({ length: N }, (_, k) => sid(k));
// PART=make: the tool's own plan and run (no time added). PART=stay: then the students who stay (the emulator is slow with
// them there from the start; the check reads the same database either way). PART=check: its --verify, in a process of its own, DELAY added.
if (PART) {
  const { runStudentPurge, verifyStudentPurge } = await import(path.join(TREE, 'scripts/lib/studentPurge.mjs')); const { withEachDistrict } = require('./lib/districtRequest.js'); const { findStudentTraces } = require('./lib/studentTraces.js');
  const { rowsTiedToNobody } = require('./lib/studentLiveChallengeErasure.js'); const { resolveDistrictProfile } = await import(path.join(TREE, 'functions/shared/districtProfile.mjs'));
  const t0 = performance.now(); setInterval(() => fs.writeFileSync(`${process.env.OUT}.progress`, `${((performance.now() - t0) / 60000).toFixed(1)} min ${JSON.stringify(seen)}\n`), 20000).unref();
  const base = { db, auth, permanentlyDeleteStudents, rowsTiedToNobody, runInDistrict: (district, work) => withEachDistrict('purge-timing', async () => [district], () => work())(), actor: { uid: 'operator-tool:purge-students', email: 'operator@example.test' }, project: process.env.GCLOUD_PROJECT, district: resolveDistrictProfile().id, assumeCurrent: true, studentIds: ids, outDir: `${process.env.OUT}.plan` };
  const memory = () => fs.readFileSync('/proc/self/status', 'utf8').match(/VmHWM:\s+(\d+)/)[1] / 1024 | 0; const timed = async (what, work) => { const t = performance.now(); const before = memory(); on = PART === 'check'; const r = await work(); on = false; console.log(`## ${what}: ${((performance.now() - t) / 1000).toFixed(1)} s, ${Object.values(seen).reduce((a, b) => a + b, 0)} calls; memory at most ${memory()} MB (${before} MB before it began)`); return r; };
  if (PART === 'make') {
    const plan = await timed('MAKE plan', () => runStudentPurge({ ...base, deleteKeptRecords: true })); fs.writeFileSync(`${process.env.OUT}.sha`, plan.planSha256);
    const run = await timed('MAKE run', () => runStudentPurge({ ...base, deleteKeptRecords: true, execute: true, plan: plan.planSha256, operator: 'Made Up Operator', managedExport: 'projects/demo/operations/made-up', keptRecordsTyped: `DELETE KEPT RECORDS OF ${ids.length} STUDENTS` })); console.log(`done ${run.outcome}, ${run.finishedStudents} of ${run.planned}`);
  } else {
    const checked = await timed(`CHECK of ${N} deleted, ${STAY} staying`, () => verifyStudentPurge({ ...base, findStudentTraces, plan: fs.readFileSync(`${process.env.OUT}.sha`, 'utf8') })); checked.lines.forEach((l) => console.log(`done ${l.status} ${l.number}. ${l.check}: ${l.why.slice(0, 300)}`)); console.log('done', JSON.stringify(seen));
  }
  process.exit(0);
}
const go = async (dryRun) => { for (const o of [seen, times]) Object.keys(o).forEach((k) => delete o[k]); stage = 'gate'; lastStage = 'gate'; on = true; const t = last = performance.now();
  const r = await permanentlyDeleteStudents({ db, auth, actor: { uid: 'x', email: 'x@example.test' }, studentIds: ids, deleteKeptRecords: true, dryRun }); mark(); on = false; const ms = performance.now() - t;
  const bad = r.results.filter((x) => !['done', 'planned'].includes(x.status)); if (bad.length) console.log('BAD', JSON.stringify(bad[0]));
  const byStage = {}; for (const [k, n] of Object.entries(seen)) { const [s, m] = k.split('|'); byStage[s] ??= { calls: 0 }; byStage[s].calls += n; byStage[s][m] = n; }
  console.log(`\n## ${dryRun ? 'PLAN' : 'RUN'} ${N} students, ${total} documents: ${(ms / 1000).toFixed(1)} s, ${Object.values(seen).reduce((a, b) => a + b, 0)} round trips (${Math.round(Object.values(seen).reduce((a, b) => a + b, 0) / N)} a student)`);
  for (const [s, v] of Object.entries(byStage).sort((a, b) => (times[b[0]] || 0) - (times[a[0]] || 0))) console.log(`${s.padEnd(26)} ${((times[s] || 0) / 1000).toFixed(1).padStart(7)} s  ${JSON.stringify(v)}`);
  return r; };
const everything = async () => { const out = {}; const names = (await db.listCollections()).map((c) => c.id); const groups = new Set(names); 
  const walk = async (c) => { for (const ref of await c.listDocuments()) { const s = await ref.get(); if (s.exists) out[ref.path] = s.data(); await Promise.all((await ref.listCollections()).map(walk)); } }; await Promise.all(names.map((n) => walk(db.collection(n)))); return out; };
const began = performance.now(); setInterval(() => fs.writeFileSync(`${process.env.OUT || './purge-timing'}.progress`, `${((performance.now() - began) / 60000).toFixed(1)} min, ${Object.values(seen).reduce((a, b) => a + b, 0)} calls in this pass, now ${stage}\n`), 20000).unref();
const run0 = process.env.ONLYRUN === '1'; const dry = run0 ? null : await go(true); const run = await go(false); console.log(`asked what lies under a record: ${asked}`); if (run0) { console.log(`done ${run.results.filter((r) => r.status === 'done').length}, roster left ${(await db.collection('grades').count().get()).data().count}`); process.exit(0); }
const sorted = (o) => JSON.stringify(Object.entries(o).sort()); const same = ['deleted', 'rewritten'].every((g) => sorted(dry.byCollection[g]) === sorted(run.byCollection[g]));
console.log('plan = run:', same);
if (process.env.OUT) { const left = await everything(); const receipts = run.results.map((r) => r.receipt); const text = (v) => JSON.stringify(v, (key, val) => (val && val._seconds !== undefined ? 'time' : (val && val.by === 'student deletion' ? { ...val, atMs: 0 } : val))).replace(/deleted-student:([0-9a-f]{16})/g, (m, r) => `of-${receipts.indexOf(r)}`).replace(/"digest":"[^"]*"/g, '"digest":0').replace(/[0-9a-f]{16}/g, (m) => (receipts.includes(m) ? `r${receipts.indexOf(m)}` : m)); const rows = Object.entries(left).map(([p, d]) => `${p.startsWith('adminAuditLog/') && d.action === 'student_permanently_deleted' ? 'AUDIT' : p} ${text(d)}`).sort();
  const ordered = (v) => (Array.isArray(v) ? v.map(ordered) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, ordered(x)])) : v);
  fs.writeFileSync(process.env.OUT, JSON.stringify(ordered({ dry: { byCollection: dry.byCollection, totals: dry.totals, results: dry.results }, run: { byCollection: run.byCollection, totals: run.totals, sharedDeleted: run.sharedDeleted.map((row) => JSON.stringify(row)).sort(), results: run.results.map(({ receipt, ...r }) => r) }, rows: rows.map((row) => (row.startsWith('AUDIT ') ? `AUDIT ${JSON.stringify(ordered(JSON.parse(row.slice(6))))}` : row)) }), null, 1)); }
process.exit(0);
