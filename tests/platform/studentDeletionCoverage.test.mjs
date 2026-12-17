// EVERY DISTRICT COLLECTION IS EITHER SEEDED IN THE STUDENT-DELETION SUITE OR SAID TO
// HOLD NOTHING ABOUT ONE STUDENT (the owner's deletion rule, 2026-12-12).
//
// tests/integration/studentDeletion seeds a made-up student in every collection the
// code writes about one student, runs the real permanentlyDeleteStudent and lists
// every trace left. A collection it does not seed, it cannot see. So a new
// collection (the pilot snapshot store, a new log) fails here until it is either
// seeded there, in the shape its writer gives it, or listed below with the reason
// it holds nothing about one student. The tenancy inventory already makes every new
// collection be listed somewhere; this makes the deletion suite see it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { TENANCY_COLLECTIONS, TENANCY_SCOPES } from './tenancy/tenancyInventory.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SEED = JSON.parse(fs.readFileSync(path.join(repoRoot, 'tests/integration/studentDeletion/studentDeletionSeed.json'), 'utf8'));

/** District collections that hold nothing about one student, each with why (read from its writer). */
export const HOLDS_NO_ONE_STUDENT = Object.freeze({
  "assignmentAiAudit": "teacher authoring audit; teacher ids only",
  "assignmentAiUsage": "a teacher's rate-limit counters",
  "assignmentAuthoringDrafts": "a teacher's draft assignment",
  "assignmentCcmrHydrationAudit": "a teacher's audit; counts only",
  "assignmentDeletionLog": "counts of what a deleted assignment removed",
  "assignmentKeys": "answer keys by question",
  "assignmentPlatformIssues": "an assignment question's problem",
  "assignmentQuestionReviews": "a teacher's review notes",
  "assignmentRepairAudits": "an assignment revision audit",
  "assignmentRepairHistory": "an assignment's changed questions",
  "assignmentReviewScreenshots": "a teacher's preview screenshot",
  "assignmentVersionEvents": "a count of affected students only",
  "classJoinCodes": "a class code",
  "classPointIdempotencyKeys": "a hashed key with no id in it, deleted through the student's own transactions",
  "classRewardCatalogs": "a teacher's reward list",
  "classes": "class metadata",
  "classroomCourseMappings": "a class-to-course mapping",
  "classroomLinks": "a publication to Classroom",
  "classroomMaterialLinks": "Classroom material ids",
  "classroomReconcileRuns": "per-student counts under a hashed key; counts only",
  "districts": "the district's own record",
  "districts/settings": "the district's shared settings",
  "districts/pilots": "a pilot's dates, class ids and target (PILOT_RECORD_FIELDS); no student",
  "districts/pilots/weeks": "counts of 10 or more only; a class-week that does not print stores only that (D8, F4 of the pilot report design; tests/platform/pilotReport.test.mjs, the class of 1)",
  "examQuestionBank": "question content",
  "familyOutreachSettings": "a teacher's outreach settings",
  "latePassClassPolicies": "a class's late-pass policy",
  "liveChallengeClassMemory": "class totals only",
  "liveChallengeDryRuns": "a teacher's preview",
  "liveChallengeExperience": "room settings",
  "liveChallengePrivate": "room-level server state",
  "liveChallengeRooms": "room-level public state",
  "liveChallengeRooms/solutions": "worked solutions and class-level facts",
  "liveChallengeTeacherActive": "a teacher's active-room pointer",
  "modelingLabDefinitions": "a lab definition",
  "hallPassOutbox": "nothing writes it yet: a neutral pass record waits here only once a district connects a hall pass system, and the collection joins the deletion's list with that connector (the restroom pass design, 8.3)",
  "oauthStates": "a teacher's OAuth state",
  "restroomPassBoards": "a class's live line: random tokens and an out-count, no student id (functions/lib/restroomPassStore.js boardFrom)",
  "restroomPassClassPolicies": "a class's restroom pass settings",
  "restroomPassShares": "an administrator's share of one class's history with a teacher; no student",
  "schools": "a district's school records: name, campus number, grades (no student)",
  "secureTestManifests": "a test blueprint",
  "settings": "shared settings",
  "weeklyPathClassWeekGoals": "a class's weekly goal as a week opened",
  "teacherDirectory": "a teacher's directory entry",
  "teacherIntegrations": "a teacher's integrations",
  "teacherPreferences": "a teacher's preferences",
  "teamsNoticeSettings": "a teacher's notice text",
  "testCycleClassSittings": "a class sitting's times",
  "walkthroughSessions": "a teacher's walkthrough pace",
  "weeklyPathClassroomConfig": "a class's weekly Path settings",
});

test('every district collection is seeded in the student-deletion suite or said to hold nothing about one student', () => {
  const districtCollections = Object.entries(TENANCY_COLLECTIONS).filter(([, scope]) => scope !== TENANCY_SCOPES.PLATFORM).map(([name]) => name).sort();
  const seeded = new Set(Object.values(SEED).map((entry) => entry.collection));
  assert.ok(districtCollections.length >= 140 && seeded.size >= 100, `${districtCollections.length} district collections, ${seeded.size} seeded`);
  const neither = districtCollections.filter((name) => !seeded.has(name) && !Object.hasOwn(HOLDS_NO_ONE_STUDENT, name));
  assert.deepEqual(neither, [], 'a district collection the deletion suite cannot see: seed one record of it (tests/integration/studentDeletion/studentDeletionSeed.json), or list it above with why it holds nothing about one student');
  const both = districtCollections.filter((name) => seeded.has(name) && Object.hasOwn(HOLDS_NO_ONE_STUDENT, name));
  assert.deepEqual(both, [], 'seeded and said to hold nothing: one of them is wrong');
  const unknown = [...seeded, ...Object.keys(HOLDS_NO_ONE_STUDENT)].filter((name) => !districtCollections.includes(name));
  assert.deepEqual([...new Set(unknown)], [], 'a name that is not a district collection of the inventory');
});
