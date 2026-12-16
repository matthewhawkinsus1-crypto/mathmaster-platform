// THE MASTERY READERS MEASUREMENT, THE REAL TOOL AGAINST A SEEDED EMULATOR
// (scripts/report-mastery-readers-v5.mjs; the owner's yes, 2026-12-15).
//
// The seeded district (tests/platform/helpers/masteryReadersFixture.mjs): a
// class with a lesson of each shape whose three students the roster shows as
// "Establishing Baseline" before and after; a class where one student leaves
// it and one is placed by period; two classes sharing a period; students in no
// class; and the period course setting that makes one period Honors. The real tool, in its own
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
import {
  ASSIGNMENTS, CLASSES, GRADES, SETTINGS, STUDENT_EMAIL, STUDENT_NAMES,
} from '../platform/helpers/masteryReadersFixture.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PROJECT = 'demo-mastery-readers-report';
const WORLD = {
  ...Object.fromEntries(Object.entries(CLASSES).map(([id, data]) => [`classes/${id}`, data])),
  ...Object.fromEntries(Object.entries(ASSIGNMENTS).map(([id, data]) => [`assignments/${id}`, data])),
  ...Object.fromEntries(Object.entries(GRADES).map(([id, data]) => [`grades/${id}`, data])),
  ...Object.fromEntries(Object.entries(SETTINGS).map(([id, data]) => [`settings/${id}`, data])),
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

test('the tool prints the exact figures: the badge the roster draws, the older profile, evidence, skills, the students in no class, the Honors period; nothing of any student', () => {
  const run = tool(['--project', PROJECT]);
  assert.equal(run.status, 0, run.all);
  assert.match(run.stderr, /Backend: the EMULATORS/, 'it says which backend it is on');
  const text = run.stdout;
  assert.match(text, /^What figures \(a\), \(a2\), \(b\), \(c\) and \(d\) would show if today's lessons carried their questions — READ ONLY/, 'the first line names the figures it prints');
  assert.match(text, /District \(5 classes measured\)\n {2}students: 5\n/);
  assert.match(text, /lessons: 3 saved today with sections only \(the readers see no questions\), 1 with an old flat copy \(read in its old form\), 1 older flat lessons/);
  assert.match(text, /\(a\) Students roster and Weekly Path badge: 1 students' badge would change; "Establishing Baseline": 4 stay in it, 1 leave it, 0 enter it, 0 past it before and after/);
  assert.match(text, /\(a2\) TEKS & Mastery level \(older profile\): unchanged 2, up 0, down 1, newlyRated 2, noLongerRated 0; My Math Path question difficulty band: unchanged 4, lower 1, higher 0; 4 students' per-skill bands differ/);
  assert.match(text, /\(b\) evidence rows: 4 before, 21 after; 4 students with more, 0 with fewer/);
  assert.match(text, /\(c\) My Path skills from lessons: 2 before, 7 after \(summed over lessons\); 3 lessons gain skills; 4 students' skill lists differ/);
  assert.match(text, /students in no class \(no class of their own, and their period is not one active class's alone\): 2; 1 share a period with two or more classes, 1 have a period no active class has/);
  // The audit's case: all three of class-1 are "Establishing Baseline" on the roster, before and after.
  assert.match(text, /Class class-1\n[\s\S]*?\(a\) badges before: Establishing Baseline 3; after: Establishing Baseline 3/);
  assert.match(text, /Class class-3\n[\s\S]*?\(a\) badges before: Establishing Baseline 2; after: Establishing Baseline 1, On Level \/ Masters 1/);
  assert.match(text, /Honors period Period 2 \(its course setting says Honors; 2 lessons given to it, the 10 most recent counted\)\n {2}\(d\) Honors balance: 1 questions \(core 1, prerequisite 0, CCMR 0\) before; 3 questions \(core 3, prerequisite 0, CCMR 0\) after/);
  assert.doesNotMatch(text, /Honors period Period 3/, 'class-3 says Honors on its own record; its period\'s course setting does not');
  for (const secret of [...Object.keys(GRADES), ...STUDENT_NAMES, STUDENT_EMAIL, 'teacher.one@example.test']) {
    assert.ok(!run.all.includes(secret), `${secret} is printed nowhere`);
  }
  assert.doesNotMatch(text, /INCOMPLETE/);
  assert.match(text, /Reads made: about \d+\./);
  assert.match(text, /Nothing was written to the database\./);
});

test('one class first: --class measures that class only, its students placed by class and by period', () => {
  const run = tool(['--project', PROJECT, '--class', 'class-3']);
  assert.equal(run.status, 0, run.all);
  assert.match(run.stdout, /District \(1 class measured\)\n {2}students: 2\n/);
  assert.doesNotMatch(run.stdout, /Class class-1\b/);
  assert.match(run.stdout, /students in no class: not counted with --class/);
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
    assert.equal(rows.length, 5);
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
