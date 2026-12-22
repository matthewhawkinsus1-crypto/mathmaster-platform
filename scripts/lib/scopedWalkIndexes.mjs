/*
 * THE SEVEN INDEXES THE SCOPED WALKS NEED (readiness line 25, scripts/lib/districtReadiness.mjs).
 *
 * With scopeJobWalks on, seven scheduled jobs ask for their own district's records in a range of dates. Each
 * such query needs a composite index, district first (firestore.indexes.json). A walk whose index is missing,
 * or still building, fails with FAILED_PRECONDITION, in the function's log only. The readiness tool reads no
 * index itself: the operator hands it the project's own list, as JSON, and this judges that list.
 *
 * PURE. The list is Google's (the Index resources that `gcloud firestore indexes composite list --format=json`
 * prints): each entry's `name` ends ".../collectionGroups/<collection>/indexes/<id>", with `queryScope`,
 * `fields` (each a `fieldPath` with an `order` or an `arrayConfig`; Google adds `__name__` last) and `state`.
 */

/** The seven, as firestore.indexes.json declares them (tests/platform/scopedWalkIndexes.test.mjs holds that), with the job each serves. */
export const SCOPED_WALK_INDEXES = Object.freeze([
  Object.freeze({ collectionGroup: 'studentResponseCheckpoints', fields: Object.freeze(['district', 'status', 'candidateFinalizeAt']), job: 'finalizeStudentResponseCheckpoints' }),
  Object.freeze({ collectionGroup: 'classroomPushQueue', fields: Object.freeze(['district', 'notBefore']), job: 'drainClassroomPushQueue' }),
  Object.freeze({ collectionGroup: 'examSessions', fields: Object.freeze(['district', 'autoFinalizeAt']), job: 'finalizeAbandonedSecureExams' }),
  Object.freeze({ collectionGroup: 'liveChallengePrivate', fields: Object.freeze(['district', 'serverSweepDueAt']), job: 'closeOverdueLiveChallengeRounds' }),
  Object.freeze({ collectionGroup: 'presence', fields: Object.freeze(['district', 'updatedAt']), job: 'expireStaleStudentPresence' }),
  Object.freeze({ collectionGroup: 'liveSpotlightFrames', fields: Object.freeze(['district', 'expiresAt']), job: 'deleteExpiredStudentSpotlightFrames' }),
  Object.freeze({ collectionGroup: 'askTeacherQuestions', fields: Object.freeze(['district', 'updatedAt']), job: 'expireAskTeacherQuestions' }),
]);

const collectionOf = (name) => /\/collectionGroups\/([^/]+)\/indexes\/[^/]+$/.exec(String(name ?? ''))?.[1] ?? null;
const ascendingFields = (fields) => (Array.isArray(fields) ? fields : [])
  .filter((field) => field?.fieldPath !== '__name__')
  .map((field) => (field?.order === 'ASCENDING' && typeof field.fieldPath === 'string' ? field.fieldPath : null));

/**
 * The project's list judged. Returns { readable, missing, building }:
 *   readable  false when what was handed in is not such a list (then the other two are empty)
 *   missing   the collections of the seven with no such index in the list
 *   building  the collections whose index is there and not yet READY, each with the state it is in
 */
export const judgeScopedWalkIndexes = (listed) => {
  if (!Array.isArray(listed) || listed.some((entry) => !entry || typeof entry !== 'object' || collectionOf(entry.name) === null)) {
    return { readable: false, missing: [], building: [] };
  }
  const missing = [];
  const building = [];
  for (const wanted of SCOPED_WALK_INDEXES) {
    const same = listed.filter((entry) => collectionOf(entry.name) === wanted.collectionGroup
      && entry.queryScope === 'COLLECTION'
      && JSON.stringify(ascendingFields(entry.fields)) === JSON.stringify(wanted.fields));
    if (!same.length) missing.push(wanted.collectionGroup);
    else if (!same.some((entry) => entry.state === 'READY')) building.push({ collectionGroup: wanted.collectionGroup, state: String(same[0].state ?? 'not said') });
  }
  return { readable: true, missing, building };
};
