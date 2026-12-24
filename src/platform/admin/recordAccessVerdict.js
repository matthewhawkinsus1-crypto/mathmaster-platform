/**
 * What the "Evidence & mastery access" check says once it has run
 * (Administration, Classes; backfillRecordAuthorization).
 *
 * Two different things can be left to do, and each has its own next step: a
 * class with no teacher of record, and records the button beside this sentence
 * has not updated yet. It used to name the first for both.
 */
export const recordAccessVerdict = (report) => {
  if (report?.readyForScopedChildRules) return 'Every record can be opened by the right teacher. The scoped evidence and mastery rules are safe to deploy.';
  const noTeacher = report?.studentsWithNoTeacher?.length || 0;
  const records = report?.dryRun ? Number(report?.recordsUpdated) || 0 : 0;
  const update = `${records} record${records === 1 ? ' needs' : 's need'} updating. Press “Backfill record access”.`;
  if (!noTeacher) return `Not ready yet: ${update}`;
  return `Not ready yet: ${noTeacher} active student${noTeacher === 1 ? ' is' : 's are'} in a class with no teacher. Give each class a teacher, then run this again.${records ? ` Also, ${update}` : ''}`;
};
