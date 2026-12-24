import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const readRequired = (file) => {
  assert.equal(existsSync(file), true, `${file} must exist for Live Challenge Option B`);
  return readFileSync(file, 'utf8');
};

test('Cloud Functions preserves the additive Live Challenge experience wrapper through the platform entry', () => {
  const pkg = JSON.parse(readFileSync('functions/package.json', 'utf8'));
  assert.equal(pkg.main, 'platformEntry.js');

  const platformEntry = readRequired('functions/platformEntry.js');
  assert.match(platformEntry, /require\(['"]\.\/entry\.js['"]\)/);
  assert.match(platformEntry, /Object\.assign\(exports,\s*base\)/);

  const entry = readRequired('functions/entry.js');
  assert.match(entry, /require\(['"]\.\/index\.js['"]\)/);
  assert.match(entry, /configureLiveChallengeExperience/);
  assert.match(entry, /getLiveChallengeExperience/);
});

test('the existing backend remains re-exported instead of being replaced', () => {
  const entry = readRequired('functions/entry.js');
  assert.match(entry, /Object\.assign\(exports,\s*base\)/);
  assert.doesNotMatch(entry, /delete\s+base\./);
});

test('the teacher experience exposes scoring, identity, audio and question-library controls', () => {
  const teacher = readFileSync('src/components/liveChallenge/LiveChallengeTeacher.jsx', 'utf8');
  assert.match(teacher, /LiveChallengeAudioDirector/);
  assert.match(teacher, /ChallengeQuestionLibrary/);
  assert.match(teacher, /speedInfluencePercent/);
  assert.match(teacher, /playerDisplayMode/);
  // JSX may encode the literal ampersand as &amp;; both render the same heading.
  assert.match(teacher, /Scoring\s*(?:&|&amp;)\s*Competition/i);
  assert.match(teacher, /Music/);
  assert.match(teacher, /Announcer/);
  // No Effects slider since 22 December 2026 (owner, Q157): the teacher's screen
  // plays music and the announcer only, and says where effects play.
  assert.match(teacher, /Sound effects play on students/);
  assert.match(teacher, /Mute All/i);
});

test('Teacher Choice is persisted while it is still pending, before any lobby exists', () => {
  const teacher = readFileSync('src/components/liveChallenge/LiveChallengeTeacher.jsx', 'utf8');
  assert.match(teacher, /changeWarmupDeliveryMode/);
  assert.match(teacher, /setWarmupChallengeDelivery\(warmupAssignmentId,[\s\S]*deliveryMode:\s*nextMode[\s\S]*teacherDecision:\s*null/);
  assert.match(teacher, /onChange=\{\(event\)\s*=>\s*changeWarmupDeliveryMode\(event\.target\.value\)\}/);
});

test('the question library reuses the secure Path importer', () => {
  const library = readRequired('src/components/liveChallenge/ChallengeQuestionLibrary.jsx');
  assert.match(library, /seedPathQuestionBank/);
  assert.match(library, /Upload JSON/i);
  assert.match(library, /Import from assignment/i);
  assert.match(library, /Paste \/ create JSON/i);
  assert.doesNotMatch(library, /disabled[^>]*>\s*Generate/i);
});

test('the Dark Arena audio director is host-side and uses the committed V6 pack', () => {
  const audio = readRequired('src/platform/liveChallenge/liveChallengeAudio.js');
  assert.match(audio, /live-challenge\/v6\/live-challenge-audio-manifest-v6\.json/);
  assert.match(audio, /new_leader\.wav/);
  assert.match(audio, /2000/);
  const student = readFileSync('src/components/liveChallenge/LiveChallengeStudent.jsx', 'utf8');
  assert.doesNotMatch(student, /LiveChallengeAudioDirector/);
});

test('service exposes experience callables without duplicating score logic in the browser', () => {
  const service = readFileSync('src/platform/liveChallenge/liveChallengeService.js', 'utf8');
  assert.match(service, /configureLiveChallengeExperience/);
  assert.match(service, /getLiveChallengeExperience/);
  assert.doesNotMatch(service, /speedBonus\s*=|pointsAwarded\s*=/);
});

test('configured speed is scored at submit, where the round is marked as adjusted', () => {
  // Speed influence used to be bolted on after the mature scorer returned: a
  // wrapper in entry.js rescaled the speed bonus, and a Firestore trigger
  // retried it. The room's scoring strategy now applies it inside the submit
  // transaction, so the number a student is shown is the number the
  // leaderboard stores, with nothing left to reconcile afterwards.
  const entry = readRequired('functions/entry.js');
  assert.doesNotMatch(entry, /exports\.submitLiveChallengeResponse\s*=/, 'a second scorer around submit would pay speed twice');
  const server = functionsBackendSource();
  const submit = topLevelDeclaration(server, 'exports.submitLiveChallengeResponse');
  assert.match(submit, /finalScore = strategy\.scoreResponse\(\{[^}]*speedInfluencePercent,/);
  // The marker is not needed by anything in this repository any more. It STAYS
  // while the retired trigger is still deployed in production: that trigger
  // reads it, and a write without it would be rescaled (see the note in entry.js).
  assert.match(submit, /experienceSpeedAdjustedRound: submittedRound,\s*experienceSpeedAdjustment: 0,/);
});

test('the legacy speed trigger is retired: nothing in the deployable surface rescales a player write', () => {
  // LC23. A Firestore trigger on every private-player write that returned at
  // once for every write the current code makes (the round's marker, above).
  const entry = executableSource(readRequired('functions/entry.js'));
  assert.doesNotMatch(entry, /adjustLiveChallengeExperienceScore|applyExperienceSpeedAdjustment/);

  // What a release deploys is what the real entry point exports.
  const { functions } = listDeployableFunctions();
  assert.ok(functions.length > 150, 'the real entry point was loaded');
  assert.equal(functions.some((fn) => fn.name === 'adjustLiveChallengeExperienceScore'), false);
  for (const name of ['configureLiveChallengeExperience', 'getLiveChallengeExperience', 'submitLiveChallengeResponse']) {
    assert.ok(functions.some((fn) => fn.name === name), `${name} is still deployed`);
  }
  // And no Firestore trigger the entry point exports listens to a Live
  // Challenge document, whichever file defines it. (This used to be "entry.js
  // defines no Firestore trigger"; the D10 answer-key shadow on
  // assignments/{assignmentId} lives there now, and touches no player score.)
  const documentOf = (fn) => String(fn.__endpoint.eventTrigger.eventFilterPathPatterns?.document
    || fn.__endpoint.eventTrigger.eventFilters?.document || '');
  const triggers = Object.entries(createRequire(import.meta.url)('../../functions/platformEntry.js'))
    .filter(([, fn]) => fn?.__endpoint?.eventTrigger && documentOf(fn));
  assert.ok(triggers.length >= 5, `${triggers.length} Firestore triggers are deployed`);
  assert.deepEqual(triggers.filter(([, fn]) => /liveChallenge/i.test(documentOf(fn))).map(([name]) => name), []);
});

test('Warm-Up waiting is a focused overlay, not a contradictory panel above standard work', () => {
  const gate = readFileSync('src/components/liveChallenge/WarmupChallengeGate.jsx', 'utf8');
  assert.match(gate, /position:\s*['"]fixed['"]/);
  assert.match(gate, /teacher_choice_pending/);
  assert.match(gate, /standard Warm-Up/i);
});
