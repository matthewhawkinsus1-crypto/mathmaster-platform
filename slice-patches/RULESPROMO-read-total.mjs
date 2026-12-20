#!/usr/bin/env node
/*
 * EVERY DOCUMENT THE RULES READ, PER REQUEST (a copy of RULESPROMO-read-count.mjs, extended for the owner's billed-read
 * question). Usage as below, with an optional second argument: a rules file to measure instead of firestore.rules.
 * A document here is one distinct get()/exists() path per request, a let variable resolved to its path; Google bills
 * each document once per request. The original header follows.
 *
 * THE FLAG'S EXTRA READ, MEASURED (the rules promotion's gate; the proposal's section 5).
 *
 *   firebase emulators:exec --only firestore --project demo-rules-read-count \
 *     "node <this file> <repository root>"
 *
 * Emulator only (refuses without FIRESTORE_EMULATOR_HOST; made-up project ids). For two journeys built from the
 * isolation matrix's own requests (a student working on an assignment; a teacher's session), sends each request as
 * district A's own person and reads the emulator's rules-coverage report before and after it: a request "reads the
 * flag" when the rules evaluated `exists(flag)` in districtEnforced() while deciding it. Google bills one read for each
 * document the rules read for a request (a document read twice in one request is billed once), so the requests that
 * read the flag are the journey's extra billed reads. Run with the flag absent and with it written `enforced: false`.
 * Prints a table; writes nothing.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(process.argv[2] ?? '.');
if (!process.env.FIRESTORE_EMULATOR_HOST) { console.error('Run inside the Firestore emulator.'); process.exit(2); }
const load = (file) => import(pathToFileURL(path.join(root, file)).href);
// Run from a file at the repository's root (copy it there), so that these resolve to the repository's own packages.
const { initializeTestEnvironment } = await import('@firebase/rules-unit-testing');
const { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where, setLogLevel } = await import('firebase/firestore');
// As the isolation runner builds a list (its own listQuery, not exported).
const listQuery = (db, collectionPath, constraints) => query(collection(db, collectionPath), ...constraints.map(([field, op, value]) => where(field, op, value)));
const { TENANCY_COLLECTIONS } = await load('tests/platform/tenancy/tenancyInventory.mjs');
const { ASKERS, DISTRICT_A, buildIsolationMatrix, claimsFor, stampedWorld, whoIs } = await load('tests/rules/helpers/districtIsolationMatrix.mjs');
const { runContext } = await load('tests/rules/helpers/districtIsolationRunner.mjs');
const { ISOLATION_SEEDS, WORLD } = await load('tests/rules/helpers/districtIsolationSeeds.mjs');

setLogLevel('silent');
const rulesFile = process.argv[3] ? path.resolve(process.argv[3]) : path.join(root, 'firestore.rules');
const rulesText = readFileSync(rulesFile, 'utf8');
const lines = rulesText.split('\n');
// Every get( and exists( call site in the rules, with its argument's text (one document per distinct text, per request).
const argAt = (line, column) => {
  const text = lines[line - 1]; let i = text.indexOf('(', column - 1); let depth = 0; let out = '';
  for (let l = line - 1; l < lines.length; l += 1, i = 0) {
    const t = lines[l];
    for (; i < t.length; i += 1) { const c = t[i]; if (c === '(') depth += 1; if (c === ')') depth -= 1; out += c; if (depth === 0) return out.replace(/\s+/g, ''); }
  }
  return out;
};
const resolveArg = (line, column) => {
  const arg = argAt(line, column);
  const bare = arg.match(/^\(([A-Za-z_]\w*)\)$/);
  if (!bare) return arg;
  for (let l = line - 1; l >= 0; l -= 1) {
    const m = lines[l].match(new RegExp(`\\blet\\s+${bare[1]}\\s*=\\s*([^;]+);`));
    if (m) return `(${m[1].replace(/\s+/g, '')})`;
  }
  return arg;
};
const isCallAt = (line, column) => /^(get|exists)\(/.test(lines[line - 1].slice(column - 1));
const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });

const JOURNEYS = {
  'a student working on an assignment': [
    ['assignments', 'list'], ['assignments', 'get'], ['grades', 'get'],
    ['studentResponseCheckpoints', 'get'], ['studentResponseCheckpoints', 'create'], ['studentResponseCheckpoints', 'update'],
    ['studentWorkspaceDrafts', 'get'], ['studentWorkspaceDrafts', 'create'], ['studentWorkspaceDrafts', 'update'],
    ['presence', 'create'], ['presence', 'update'], ['askTeacherQuestions', 'create'], ['askTeacherQuestions', 'list'],
  ].map(([p, op]) => ['student', p, op]),
  "a teacher's session": [
    ['classes', 'list'], ['classes', 'get'], ['grades', 'list'], ['grades', 'get'], ['grades', 'update'],
    ['assignments', 'list'], ['assignments', 'create'], ['assignments', 'update'], ['presence', 'get'],
    ['askTeacherQuestions', 'list'], ['askTeacherQuestions', 'update'], ['studentResponseCheckpoints', 'list'],
  ].map(([p, op]) => ['teacher', p, op]),
};

const siteCounts = async (host, projectId) => {
  const report = await (await fetch(`http://${host}/emulator/v1/projects/${projectId}:ruleCoverage`)).json();
  const counts = new Map();
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return;
    const at = node.sourcePosition;
    if (at && node.values && isCallAt(at.line, at.column)) {
      const key = `${at.line}:${at.column}`;
      counts.set(key, Math.max(counts.get(key) ?? 0, node.values.reduce((sum, { count }) => sum + Number(count), 0)));
    }
    Object.values(node).forEach(walk);
  };
  walk(report.report);
  return counts;
};
const host = process.env.FIRESTORE_EMULATOR_HOST;
const [h, port] = host.split(':');
for (const [flagName, flag] of (process.env.FLAGS === 'absent' ? [['absent', undefined]] : [['absent', undefined], ['off', false]])) {
  for (const [journey, steps] of Object.entries(JOURNEYS)) {
    const projectId = `demo-rules-read-count-${flagName}-${journey.replace(/[^a-z]+/g, '-')}`.slice(0, 60).replace(/-$/, '');
    const env = await initializeTestEnvironment({ projectId, firestore: { rules: rulesText, host: h, port: Number(port) } });
    const rows = [];
    try {
      await env.clearFirestore();
      for (const [kind, collection, op] of steps) {
        const entry = matrix.collections.find((candidate) => candidate.path === collection);
        const asker = ASKERS.find(({ column, person }) => column === 'districtA' && person.kind === kind);
        const who = whoIs(asker.person, DISTRICT_A);
        const ctx = runContext();
        const target = entry.docPath(ctx);
        await env.withSecurityRulesDisabled(async (context) => {
          const admin = context.firestore();
          for (const [p, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(admin, p), data);
          if (flag !== undefined) await setDoc(doc(admin, 'platformFlags/districtTenancy'), { enforced: flag });
          if (op !== 'create') await setDoc(doc(admin, target), entry.seed(ctx));
        });
        const db = env.authenticatedContext(asker.person.uid, claimsFor(asker.person, DISTRICT_A)).firestore();
        const before = await siteCounts(host, projectId);
        let outcome = 'allowed';
        try {
          if (op === 'get') await getDoc(doc(db, target));
          else if (op === 'list') await getDocs(listQuery(db, entry.collectionPath(ctx), entry.list(ctx, who)));
          else if (op === 'create') await setDoc(doc(db, target), entry.create(ctx, who));
          else if (op === 'update') await updateDoc(doc(db, target), entry.update(ctx, who));
        } catch (error) { outcome = 'refused'; if (process.env.READ_COUNT_VERBOSE) console.error(collection, op, error.message); }
        const after = await siteCounts(host, projectId);
        const docs = new Set();
        for (const [key, count] of after) if (count > (before.get(key) ?? 0)) { const [l, c] = key.split(':').map(Number); docs.add(resolveArg(l, c)); }
        rows.push({ request: `${collection} ${op}`, outcome, reads: docs.size, readsFlag: [...docs].some((d) => d.includes('platformFlags/districtTenancy')), docs: [...docs] });
      }
    } finally {
      await env.cleanup();
    }
    const total = rows.reduce((s, r) => s + r.reads, 0);
    console.log(`\n## ${journey}, flag ${flagName}, ${path.basename(rulesFile)}: ${rows.length} requests, ${rows.filter((r) => r.outcome === 'allowed').length} accepted; documents the rules read: ${total} in all; ${rows.filter((r) => r.readsFlag).length} requests read the flag`);
    rows.forEach(({ request, outcome, reads, readsFlag, docs }) => console.log(`| ${request} | ${outcome} | ${reads} | ${readsFlag ? 'flag' : ''} | ${process.env.READ_DOCS ? docs.join(' ') : ''} |`));
  }
}
