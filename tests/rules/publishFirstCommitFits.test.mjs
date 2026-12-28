import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import {
  LOOKUPS_ONE_COMMIT_CARRIES, MOST_CLASSES_IN_ONE_SAVE, classSaveSteps, publishFirstRooms,
} from '../../src/platform/authoring/assignmentClassSaves.js';

// A PUBLISH WRITES EVERY VERSION OF A LESSON IN ONE COMMIT, AND THE RULES MUST TAKE THAT COMMIT.
//
// The rules look up each class a lesson names, and a commit has a fixed number of lookups for everything in
// it. The app shares what one commit carries between the versions (src/platform/authoring/
// assignmentClassSaves.js publishFirstRooms) and adds the classes left over in later steps. Here the very
// commits it plans are sent to the rules, as the publish sends them (src/app/teacher/
// workspaceAssignmentActions.js: each version's lesson, and for a version with a modeling lab its private lab
// criteria naming that lesson), and then every later step, until each version has every class it asked for.
//
// Run against the rules as shipped and against the district draft, with district enforcement off and on: the
// app cannot know which is live, so the one count must fit them all. Synthetic identities only.

const DISTRICT = 'district-a';
const TEACHER = 'maker@example.test';
const version = (classCount, hasLab = false) => ({ classCount, hasLab });
const SHAPES = {
  'one version, nine classes, with a lab': [version(9, true)],
  'Standard and Honors, six classes each, with labs': [version(6, true), version(6, true)],
  'three versions, six classes each': [version(6), version(6), version(6)],
  'three versions, six classes each, with labs': [version(6, true), version(6, true), version(6, true)],
  'three versions, six classes each, one with a lab': [version(6, true), version(6), version(6)],
  'three versions with labs: one class, eight, eight': [version(1, true), version(8, true), version(8, true)],
  'four versions: two classes, nine, nine, none': [version(2), version(9), version(9), version(0)],
  'four versions, six classes each, with labs': [version(6, true), version(6, true), version(6, true), version(6, true)],
  'five versions, six classes each': [version(6), version(6), version(6), version(6), version(6)],
  'six versions, six classes each': [version(6), version(6), version(6), version(6), version(6), version(6)],
  'six versions, two classes each, with labs': [version(2, true), version(2, true), version(2, true), version(2, true), version(2, true), version(2, true)],
};

for (const [label, file, projectId] of [
  ['the rules as shipped', 'firestore.rules', 'mathmaster-publish-commit'],
  ['the district draft', 'firestore.rules.district-draft', 'mathmaster-publish-commit-draft'],
]) {
  let env;
  const teacher = () => env.authenticatedContext('uid-maker', { email_verified: true, role: 'teacher', email: TEACHER, district: DISTRICT }).firestore();
  const classIdsOf = (at, count) => Array.from({ length: count }, (_unused, index) => `v${at}c${index}`);
  const stored = async (path) => {
    let data;
    await env.withSecurityRulesDisabled(async (context) => { data = (await getDoc(doc(context.firestore(), path))).data(); });
    return data;
  };

  before(async () => {
    env = await initializeTestEnvironment({
      projectId,
      firestore: { rules: await readFile(new URL(`../../${file}`, import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
    });
  });
  after(() => env.cleanup());
  beforeEach(() => env.clearFirestore());

  for (const enforced of [false, true]) {
    const when = enforced ? 'district enforcement on' : 'as the switches are today';
    for (const [shape, versions] of Object.entries(SHAPES)) {
      test(`${label}, ${when}: the first commit the app plans is accepted, and so is every later step: ${shape}`, async () => {
        await env.withSecurityRulesDisabled(async (context) => {
          const admin = context.firestore();
          if (enforced) await setDoc(doc(admin, 'platformFlags/districtTenancy'), { enforced: true });
          for (const [at, entry] of versions.entries()) {
            for (const classId of classIdsOf(at, entry.classCount)) {
              // eslint-disable-next-line no-await-in-loop
              await setDoc(doc(admin, 'classes', classId), { teacherOfRecord: TEACHER, status: 'active', district: DISTRICT });
            }
          }
        });
        const rooms = publishFirstRooms(versions);
        const plans = versions.map((entry, at) => ({
          ...entry,
          at,
          steps: classSaveSteps({ storedClassIds: [], nextClassIds: classIdsOf(at, entry.classCount), firstRoom: rooms[at] }),
        }));
        // What the test believes the commit costs is what the app counted, and it is within what a commit carries.
        const cost = plans.reduce((sum, plan) => sum + plan.steps[0].length + 1 + (plan.hasLab ? 1 : 0), 0);
        assert.ok(cost <= LOOKUPS_ONE_COMMIT_CARRIES, `${cost}`);
        plans.forEach((plan) => assert.ok(plan.steps[0].length <= MOST_CLASSES_IN_ONE_SAVE));

        const db = teacher();
        const publish = writeBatch(db);
        plans.forEach((plan) => {
          publish.set(doc(db, `assignments/lesson-${plan.at}`), { title: 'Lesson', assignedClassIds: plan.steps[0], district: DISTRICT });
          if (plan.hasLab) {
            publish.set(doc(db, `modelingLabDefinitions/lab-${plan.at}`), { labId: `lab-${plan.at}`, assignmentId: `lesson-${plan.at}`, evaluation: { targetValue: 9 }, district: DISTRICT });
          }
        });
        await assertSucceeds(publish.commit());

        // The classes the commit did not carry, a step at a time, each lesson by its own saves.
        for (const plan of plans) {
          for (const step of plan.steps.slice(1)) {
            // eslint-disable-next-line no-await-in-loop
            await assertSucceeds(updateDoc(doc(db, `assignments/lesson-${plan.at}`), { assignedClassIds: step }));
          }
          // eslint-disable-next-line no-await-in-loop
          assert.deepEqual((await stored(`assignments/lesson-${plan.at}`)).assignedClassIds, classIdsOf(plan.at, plan.classCount));
          // eslint-disable-next-line no-await-in-loop
          if (plan.hasLab) assert.equal((await stored(`modelingLabDefinitions/lab-${plan.at}`)).assignmentId, `lesson-${plan.at}`);
        }
      });
    }
  }
}
