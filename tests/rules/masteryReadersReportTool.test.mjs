// THE MASTERY READERS MEASUREMENT, THE REAL TOOL AGAINST A SEEDED EMULATOR
// (scripts/report-mastery-readers-v5.mjs; the owner's yes, 2026-12-15).
//
// The seeded district (tests/platform/helpers/masteryReadersFixture.mjs): one
// class with a lesson saved today (sections only), one saved as V5 over an
// older lesson (an old flat copy), and an older flat lesson, three students;
// and an Honors class sharing today's lesson. The real tool, in its own
// process, prints the exact figures; prints no student's name, id or email;
// writes nothing (every seeded document reads back as it was); with --class
// measures one class; with --out writes one private file outside the
// repository; and refuses the mix-ups every operator tool refuses.
// tests/platform/masteryReadersReport.test.mjs holds the logic against a
// database that throws on any write. The emulator only, made-up project ids,
// synthetic identities.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, setLogLevel } from 'firebase/firestore';

import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';
import { ASSIGNMENTS, CLASSES, GRADES, STUDENT_EMAIL, STUDENT_NAME } from '../platform/helpers/masteryReadersFixture.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PROJECT = 'demo-mastery-readers-report';
const WORLD = {
  ...Object.fromEntries(Object.entries(CLASSES).map(([id, data]) => [`classes/${id}`, data])),
  ...Object.fromEntries(Object.entries(ASSIGNMENTS).map(([id, data]) => [`assignments/${id}`, data])),
  ...Object.fromEntries(Object.entries(GRADES).map(([id, data]) => [`grades/${id}`, data])),
};

let env;

const tool = (args, environment = { FIRESTORE_EMULATOR_HOST: process.env.FIRESTORE_EMULATOR_HOST }) => {
  const run = spawnSync(process.execPath, ['scripts/report-mastery-readers-v5.mjs', ...args], {
    cwd: ROOT, encoding: 'utf8', timeout: 60000, env: { PATH: process.env.PATH, HOME: process.env.HOME, ...environment },
  });
  return { ...run, all: `${run.stdout}\n${run.stderr}` };
};

const readWorld = async () => {
  let world;
  await env.withSecurityRulesDisabled(async (context) => {
    world = Object.fromEntries(await Promise.all(Object.keys(WORLD).map(async (at) => {
      const snapshot = await getDoc(doc(context.firestore(), at));
      return [at, snapshot.exists() ? snapshot.data() : null];
    })));
  });
  return world;
};

before(async () => {
  setLogLevel('silent');
  const { host, port } = emulatorAddress();
  env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { rules: 'rules_version = \'2\'; service cloud.firestore { match /databases/{d}/documents { match /{p=**} { allow read, write: if false; } } }', host, port } });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    await Promise.all(Object.entries(WORLD).map(([at, data]) => setDoc(doc(context.firestore(), at), data)));
  });
});

after(async () => {
  await env?.clearFirestore();
  await env?.cleanup();
});

test('the tool prints the exact figures: each lesson shape, the four readers before and after, and nothing of any student', () => {
  const run = tool(['--project', PROJECT]);
  assert.equal(run.status, 0, run.all);
  assert.match(run.stderr, /Backend: the EMULATORS/, 'it says which backend it is on');
  const text = run.stdout;
  assert.match(text, /District \(2 classes measured\)/);
  assert.match(text, /students: 3/);
  assert.match(text, /lessons: 2 saved today with sections only \(the readers see no questions\), 1 with an old flat copy \(read in its old form\), 1 older flat lessons/);
  assert.match(text, /\(a\) teacher mastery badge: unchanged 1, up 0, down 1, newlyRated 1, noLongerRated 0/);
  assert.match(text, /\(b\) evidence rows: 3 before, 7 after; 2 students with more, 0 with fewer/);
  assert.match(text, /\(c\) My Path skills from lessons: 2 before, 3 after \(summed over lessons\); 1 lessons gain skills; 3 students' skill lists differ/);
  assert.match(text, /Class class-h \(Honors\)/);
  assert.match(text, /\(d\) Honors balance: 0 questions \(core 0, prerequisite 0, CCMR 0\) before; 2 questions/);
  for (const secret of [...Object.keys(GRADES), STUDENT_NAME, STUDENT_EMAIL, 'Bartholomew Oxley', 'Cordelia Vantwest', 'teacher.one@example.test']) {
    assert.ok(!run.all.includes(secret), `${secret} is printed nowhere`);
  }
  assert.doesNotMatch(text, /INCOMPLETE/);
  assert.match(text, /Nothing was written to the database\./);
});

test('one class first: --class measures that class only', () => {
  const run = tool(['--project', PROJECT, '--class', 'class-h']);
  assert.equal(run.status, 0, run.all);
  assert.match(run.stdout, /District \(1 class measured\)/);
  assert.doesNotMatch(run.stdout, /Class class-1\b/);
});

test('--out: one private file of per-student rows, outside the repository', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'mastery-readers-tool-'));
  try {
    const out = path.join(base, 'rows');
    const run = tool(['--project', PROJECT, '--out', out]);
    assert.equal(run.status, 0, run.all);
    assert.deepEqual(fs.readdirSync(out), ['mastery-readers-per-student.json']);
    assert.equal(fs.statSync(path.join(out, 'mastery-readers-per-student.json')).mode & 0o777, 0o600);
    const { rows } = JSON.parse(fs.readFileSync(path.join(out, 'mastery-readers-per-student.json'), 'utf8'));
    assert.equal(rows.length, 3);
    assert.ok(!run.stdout.includes('student-7731'), 'the file holds the ids; the screen does not');
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('it writes nothing: every seeded document reads back as it was', async () => {
  tool(['--project', PROJECT]);
  assert.deepEqual(await readWorld(), WORLD);
});

test('it refuses the mix-ups the one opener refuses, before anything opens', () => {
  const real = tool(['--project', 'mathmaster-real-project']);
  assert.equal(real.status, 2, real.all);
  assert.match(real.stderr, /must be a demo- project/, 'an emulator variable with a real project');
  const away = tool(['--project', PROJECT], { FIRESTORE_EMULATOR_HOST: 'firestore.example.test:8080' });
  assert.equal(away.status, 2, away.all);
  assert.match(away.stderr, /not this machine/);
  const bare = tool(['--project', PROJECT], {});
  assert.equal(bare.status, 2, bare.all);
  assert.match(bare.stderr, /exists only in the emulators/);
});
