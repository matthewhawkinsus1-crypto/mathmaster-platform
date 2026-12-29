// THE REAL-RULES BROWSER HARNESS CANNOT REACH A REAL PROJECT, AND RUNS ON THE RULES THAT SHIP.
//
// tests/browser/realRules/ signs a real browser in to the real app, against emulators, under the repository's own
// firestore.rules (npm run test:real-rules-browser:emulator). It is the one browser harness with a real sign-in,
// so what stands between it and a real project is held here:
//
//   - its stand-in for the app's Firebase modules loads only under a demo- project id, with both emulators on this
//     machine, from a page served by this machine, and names no real project;
//   - its script starts the Firestore and Auth emulators of the root firebase.json (the one that pairs Firestore
//     with firestore.rules) under a demo- project id;
//   - the school it opens loads firestore.rules unless a journey names another file, and refuses to start without
//     the emulators or under any other project id.
//
// That its dev server replaces BOTH Firebase modules, however they are imported, is asserted through Vite itself in
// harnessModuleSwap.test.mjs (FIREBASE_SWAPPING_CONFIGS). The journey itself runs in the emulators, not here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { executableSource } from './helpers/sourceContract.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(path.join(repo, file), 'utf8');
const standIn = executableSource(read('tests/browser/emulator/firebaseRealRules.js'));
const school = executableSource(read('tests/browser/realRules/realRulesSchool.mjs'));

test('the stand-in loads only under a demo- project, on emulators and a page of this machine, and names no real project', () => {
  assert.match(standIn, /if \(!String\(place\.project \|\| ''\)\.startsWith\('demo-'\)\) throw new Error\(/);
  assert.match(standIn, /const LOCAL = \/\^\(127\\\.0\\\.0\\\.1\|localhost\):\\d\+\$\/;/);
  assert.match(standIn, /for \(const name of \['firestore', 'auth'\]\) \{\s*if \(!LOCAL\.test\(String\(place\[name\] \|\| ''\)\)\) throw new Error\(/);
  assert.match(standIn, /if \(!LOCAL\.test\(window\.location\.host\)\) throw new Error\(/);
  // Every service is connected to an emulator before it is exported for use.
  assert.match(standIn, /connectAuthEmulator\(auth, `http:\/\/\$\{place\.auth\}`/);
  assert.match(standIn, /connectFirestoreEmulator\(db, firestoreHost, Number\(firestorePort\)\)/);
  assert.match(standIn, /connectFunctionsEmulator\(functions, window\.location\.hostname, Number\(window\.location\.port\)\)/);
  assert.match(standIn, /initializeApp\(\{ projectId: place\.project, apiKey: 'emulator-only', authDomain: place\.auth \}\)/);
  const production = read('src/firebaseApp.js');
  for (const value of [...production.matchAll(/(?:apiKey|authDomain|projectId|storageBucket|messagingSenderId|appId): '([^']+)'/g)].map((match) => match[1])) {
    for (const file of ['tests/browser/emulator/firebaseRealRules.js', 'tests/browser/realRules/realRulesSchool.mjs', 'tests/browser/realRules/vite.config.mjs', 'tests/browser/realRules/studentLessonJourney.mjs']) {
      assert.ok(!read(file).includes(value), `${file} names the production project's ${value}`);
    }
  }
});

test('the script runs the root configuration\'s Firestore and Auth emulators under a demo- project', () => {
  const { scripts } = JSON.parse(read('package.json'));
  assert.equal(
    scripts['test:real-rules-browser:emulator'],
    'firebase emulators:exec --only firestore,auth --project demo-real-rules-browser "node tests/browser/realRules/studentLessonJourney.mjs"',
  );
  // No --config: the root firebase.json, whose Firestore emulator is paired with the rules that deploy.
  assert.equal(JSON.parse(read('firebase.json')).firestore.rules, 'firestore.rules');
});

test('the school loads firestore.rules unless told otherwise, and will not start outside the emulators', () => {
  assert.match(school, /export async function openRealRulesSchool\(\{ rulesFile = 'firestore\.rules', /);
  assert.match(school, /await loadRules\(rulesFile\);/);
  assert.match(school, /content: readFileSync\(path\.join\(repo, file\), 'utf8'\)/);
  assert.match(school, /assert\.match\(PROJECT, \/\^demo-\/,/);
  assert.match(school, /assert\.ok\(FIRESTORE && AUTH,/);
  // Nothing leaves the machine from a journey's page.
  assert.match(school, /if \(hostname === '127\.0\.0\.1' \|\| hostname === 'localhost'\) return route\.continue\(\);\s*seen\.blocked\.push\(route\.request\(\)\.url\(\)\);\s*return route\.abort\(\);/);
});
