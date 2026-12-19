#!/usr/bin/env node
/*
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
const rulesText = readFileSync(path.join(root, 'firestore.rules'), 'utf8');
const lines = rulesText.split('\n');
const flagLine = lines.findIndex((line) => line.includes("return exists(flag) && get(flag).data.get('enforced', false) == true;")) + 1;
if (!flagLine) { console.error('districtEnforced() not found in firestore.rules'); process.exit(1); }
const flagColumn = lines[flagLine - 1].indexOf('exists(flag)') + 1;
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

const flagCount = async (host, projectId) => {
  const report = await (await fetch(`http://${host}/emulator/v1/projects/${projectId}:ruleCoverage`)).json();
  let total = 0;
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return;
    const at = node.sourcePosition;
    // The whole expression `exists(flag)`: its own line and column, in districtEnforced().
    // (The call is the node at its column whose argument, `flag`, is a child seven columns on.)
    const isCall = node.children?.some(({ sourcePosition: child }) => child?.line === flagLine && child.column === flagColumn + 'exists('.length);
    if (at && at.line === flagLine && at.column === flagColumn && node.values && isCall) {
      total += node.values.reduce((sum, { count }) => sum + Number(count), 0);
    }
    Object.values(node).forEach(walk);
  };
  walk(report.report);
  if (process.env.READ_COUNT_VERBOSE) console.error('flag count', total);
  return total;
};

const host = process.env.FIRESTORE_EMULATOR_HOST;
const [h, port] = host.split(':');
for (const [flagName, flag] of [['absent', undefined], ['off', false]]) {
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
        const before = await flagCount(host, projectId);
        let outcome = 'allowed';
        try {
          if (op === 'get') await getDoc(doc(db, target));
          else if (op === 'list') await getDocs(listQuery(db, entry.collectionPath(ctx), entry.list(ctx, who)));
          else if (op === 'create') await setDoc(doc(db, target), entry.create(ctx, who));
          else if (op === 'update') await updateDoc(doc(db, target), entry.update(ctx, who));
        } catch (error) { outcome = 'refused'; if (process.env.READ_COUNT_VERBOSE) console.error(collection, op, error.message); }
        const after = await flagCount(host, projectId);
        rows.push({ request: `${collection} ${op}`, outcome, readsFlag: after > before });
      }
    } finally {
      await env.cleanup();
    }
    const accepted = rows.filter(({ outcome }) => outcome === 'allowed');
    console.log(`\n## ${journey}, flag ${flagName}: ${rows.length} requests, ${accepted.length} accepted; ${accepted.filter((r) => r.readsFlag).length} of the accepted read the flag (${rows.filter((r) => r.readsFlag).length} of all)`);
    rows.forEach(({ request, outcome, readsFlag }) => console.log(`| ${request} | ${outcome} | ${readsFlag ? 'reads the flag' : 'does not'} |`));
  }
}
