// Loaded before scripts/purge-students.mjs by test 42 alone: the rule itself, except that a real run's answer says one
// rewards job it deleted had held an award of a student outside the plan. The rule never does that: this makes the
// tool's last stop reachable, through the real tool. Emulator only: it refuses to load anywhere else.
import { createRequire } from 'node:module';

if (!process.env.FIRESTORE_EMULATOR_HOST || !/^demo-/.test(String(process.env.GCLOUD_PROJECT ?? ''))) {
  throw new Error('ruleSaysAnAwardWasLost.preload.mjs runs only inside the emulators, with a demo- project.');
}
const batch = createRequire(import.meta.url)('../../../functions/lib/studentDeletionBatch.js');
const { permanentlyDeleteStudents } = batch;
batch.permanentlyDeleteStudents = async (options) => {
  const answer = await permanentlyDeleteStudents(options);
  return options.dryRun ? answer : { ...answer, sharedDeleted: [...answer.sharedDeleted, { collection: 'liveChallengeAchievementJobs', holders: 3, holdersOutsideThePlan: 1 }] };
};
