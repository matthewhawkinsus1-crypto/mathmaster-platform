// THE SHARED QUESTION BANKS NO CLIENT WRITES (the pilot lane's finding; the
// lead, 2026-12-13; docs/plans/2026-12-13-shared-banks.md).
//
// pathQuestionBank is the platform's shared bank: the server reads it for
// every district's My Math Path questions and Live Challenge rounds. Any
// teacher could rewrite or delete a question or its answer for every student.
// No browser code writes it (changes go through releases and the root
// administrator's callables, with the Admin SDK), so no client writes it; a
// teacher still reads it, as the path simulator does
// (src/platform/path/pathBankSimulationService.js, the whole collection).
//
// examQuestionBank has no reader or writer anywhere (the preproduction reset
// only keeps it), and its records are answer keys: no client reads or writes
// it, the root administrator included.
//
// secureTestQuestions holds the secure Tests' questions with their answers.
// Only the server reads and writes it, so every client is refused, the root
// administrator included.
//
// Measured in the Firestore emulator by every kind of person, against
// today's firestore.rules and against the draft with its district switch off
// and on; the isolation tables hold the same; and src/ is checked for any
// write to either collection. Synthetic identities, its own projectIds.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, doc, getDoc, getDocs, setDoc, setLogLevel, updateDoc, writeBatch,
} from 'firebase/firestore';

import { DISTRICT_A, OPERATIONS, OUTCOMES, PERSONS, claimsFor } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';

const ROOT = new URL('../../', import.meta.url);
const PATH_BANK = 'pathQuestionBank';
const EXAM_BANK = 'examQuestionBank';
const SECURE_TESTS = 'secureTestQuestions';
const COLLECTIONS = [PATH_BANK, EXAM_BANK, SECURE_TESTS];
const SIGNED_IN = PERSONS.filter(({ claims }) => claims);
// The district administrator (slice R) reads the shared bank as a teacher does, by the teacher role, and writes it as a
// teacher does (never): the bank is the platform's, so slice R gives it platformAdminHere(), never adminHere().
const READERS_OF_THE_PATH_BANK = ['teacher', 'administrator', 'districtAdministrator', 'rootAdministrator'];

const outcomeOf = async (request) => {
  try {
    await request();
    return OUTCOMES.ALLOWED;
  } catch (error) {
    if (error?.code === 'permission-denied') return OUTCOMES.REFUSED;
    throw error;
  }
};

/** Every operation on both banks by every signed-in kind of person: { [collection]: { [op]: { [kind]: outcome } } }. */
const measure = async ({ projectId, rulesText, enforced }) => {
  const { host, port } = emulatorAddress();
  const env = await initializeTestEnvironment({ projectId, firestore: { rules: rulesText, host, port } });
  const table = {};
  try {
    await env.clearFirestore();
    const seed = () => env.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      // The shared bank carries no district (a platform record); the exam bank's record is district A's where stamped.
      await setDoc(doc(db, `${PATH_BANK}/q-1`), { alignmentKeys: ['texas:A.5A'], active: true, grading: { answer: '4' } });
      await setDoc(doc(db, `${EXAM_BANK}/e-1`), { examTypes: ['digitalSAT'], responseFields: [{ id: 'x', expected: 4 }], ...(enforced === undefined ? {} : { district: DISTRICT_A }) });
      await setDoc(doc(db, `${SECURE_TESTS}/s-1`), { alignmentKeys: ['texas:A.5A'], activityRole: 'test', grading: { answer: '4' } });
      if (enforced !== undefined) await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced });
    });
    for (const name of COLLECTIONS) {
      table[name] = Object.fromEntries(OPERATIONS.map((op) => [op, {}]));
      const id = { [PATH_BANK]: 'q-1', [EXAM_BANK]: 'e-1', [SECURE_TESTS]: 's-1' }[name];
      const stamp = enforced === undefined || name !== EXAM_BANK ? {} : { district: DISTRICT_A };
      for (const person of SIGNED_IN) {
        const db = env.authenticatedContext(person.uid, claimsFor(person, DISTRICT_A)).firestore();
        const ref = doc(db, `${name}/${id}`);
        const requests = {
          get: () => getDoc(ref),
          list: () => getDocs(collection(db, name)),
          create: () => setDoc(doc(db, `${name}/new-${person.kind}`), { prompt: '2 + 2', answer: '4', ...stamp }),
          update: () => updateDoc(ref, { 'grading.answer': '5' }),
          delete: () => deleteDoc(ref),
        };
        for (const op of OPERATIONS) {
          await seed();
          table[name][op][person.kind] = await outcomeOf(requests[op]);
        }
      }
    }
  } finally {
    await env.cleanup();
  }
  return table;
};

/** What the fix decides: the shared bank, read by teachers and administrators only; the exam bank and the secure Test questions, by nobody. Nothing written. */
const intended = () => ({
  [PATH_BANK]: Object.fromEntries(OPERATIONS.map((op) => [op, Object.fromEntries(SIGNED_IN.map(({ kind }) => [kind,
    ['get', 'list'].includes(op) && READERS_OF_THE_PATH_BANK.includes(kind) ? OUTCOMES.ALLOWED : OUTCOMES.REFUSED]))])),
  ...Object.fromEntries([EXAM_BANK, SECURE_TESTS].map((name) => [name,
    Object.fromEntries(OPERATIONS.map((op) => [op, Object.fromEntries(SIGNED_IN.map(({ kind }) => [kind, OUTCOMES.REFUSED]))]))])),
});

let todaysRules;
let draftRules;
const measured = {};

before(async () => {
  setLogLevel('silent');
  todaysRules = await readFile(new URL('firestore.rules', ROOT), 'utf8');
  draftRules = await readFile(new URL('firestore.rules.district-draft', ROOT), 'utf8');
  measured.today = await measure({ projectId: 'mathmaster-shared-banks-today', rulesText: todaysRules, enforced: undefined });
  measured.draftOff = await measure({ projectId: 'mathmaster-shared-banks-draft-off', rulesText: draftRules, enforced: false });
  measured.draftOn = await measure({ projectId: 'mathmaster-shared-banks-draft-on', rulesText: draftRules, enforced: true });
});

after(() => {});

test('today: a teacher, an administrator and the root administrator read the shared bank; nobody writes it; nobody reads or writes the exam bank or the secure Test questions', () => {
  assert.deepEqual(measured.today, intended());
});

test('the district administrator reads and writes all three exactly as a teacher does', () => {
  for (const run of ['today', 'draftOff', 'draftOn']) {
    for (const name of COLLECTIONS) {
      for (const op of OPERATIONS) assert.equal(measured[run][name][op].districtAdministrator, measured[run][name][op].teacher, `${run} ${name} ${op}`);
    }
  }
});

test('the draft decides the same, with its district switch off and on', () => {
  assert.deepEqual(measured.draftOff, intended());
  assert.deepEqual(measured.draftOn, intended());
});

test('the path simulator\'s read, the whole shared bank, is a teacher\'s still', async () => {
  // pathBankSimulationService.js: getDocs(collection(db, 'pathQuestionBank')) from a teacher's sign-in.
  assert.equal(measured.today[PATH_BANK].list.teacher, OUTCOMES.ALLOWED);
  // A batch writing the bank, as a browser could try, is refused whole.
  const { host, port } = emulatorAddress();
  const env = await initializeTestEnvironment({ projectId: 'mathmaster-shared-banks-batch', firestore: { rules: todaysRules, host, port } });
  try {
    await env.clearFirestore();
    const teacher = PERSONS.find(({ kind }) => kind === 'teacher');
    const db = env.authenticatedContext(teacher.uid, claimsFor(teacher, DISTRICT_A)).firestore();
    const batch = writeBatch(db);
    batch.set(doc(db, `${PATH_BANK}/q-batch`), { prompt: '2 + 2', answer: '5' });
    assert.equal(await outcomeOf(() => batch.commit()), OUTCOMES.REFUSED);
  } finally {
    await env.cleanup();
  }
});

test('the isolation tables say the same of all three, in every column', async () => {
  for (const file of ['districtIsolationMatrix.expected.json', 'districtIsolationMatrix.enforced.expected.json']) {
    const table = JSON.parse(await readFile(new URL(`tests/rules/${file}`, ROOT), 'utf8'));
    const open = [];
    for (const name of COLLECTIONS) {
      for (const op of OPERATIONS) {
        for (const [kind, columns] of Object.entries(table.collections[name][op])) {
          for (const [column, outcome] of Object.entries(columns)) {
            const mayRead = name === PATH_BANK && ['get', 'list'].includes(op) && READERS_OF_THE_PATH_BANK.includes(kind);
            if (outcome !== OUTCOMES.REFUSED && !mayRead) open.push(`${file} ${name} ${op} ${kind} ${column}: ${outcome}`);
          }
        }
      }
    }
    assert.deepEqual(open, []);
  }
});

// ---- no browser code writes either bank ----

const withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:"'`\\])\/\/[^\n]*/g, '$1');

const sourceFiles = async (dir) => {
  const found = [];
  for (const name of await readdir(dir)) {
    const full = join(dir, name);
    if ((await stat(full)).isDirectory()) found.push(...await sourceFiles(full));
    else if (/\.(jsx?|mjs|tsx?)$/.test(name)) found.push(full);
  }
  return found;
};

test('src/ names any of the three only to read the shared one and to label the reset screen', async () => {
  const srcDir = new URL('src/', ROOT).pathname;
  const naming = [];
  for (const file of await sourceFiles(srcDir)) {
    const code = withoutComments(await readFile(file, 'utf8'));
    for (const name of COLLECTIONS) {
      if (new RegExp(`['"\`]${name}['"\`]|\\b${name}\\s*:`).test(code)) naming.push(`${file.slice(srcDir.length)} ${name}`);
    }
  }
  // pathBankSimulationService.js reads the whole bank (getDocs); PreproductionReset.jsx only labels the
  // collections the server's reset keeps. Anything else naming one of them is a new reader or writer to review here.
  assert.deepEqual(naming.sort(), [
    'components/admin/PreproductionReset.jsx examQuestionBank',
    'components/admin/PreproductionReset.jsx pathQuestionBank',
    'components/admin/PreproductionReset.jsx secureTestQuestions',
    'platform/path/pathBankSimulationService.js pathQuestionBank',
  ]);
  const simulator = withoutComments(await readFile(join(srcDir, 'platform/path/pathBankSimulationService.js'), 'utf8'));
  assert.doesNotMatch(simulator, /\b(setDoc|addDoc|updateDoc|deleteDoc|writeBatch|runTransaction)\b/);
});
