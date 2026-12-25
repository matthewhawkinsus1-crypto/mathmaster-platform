/**
 * What a student's own app takes from the classes' weekly settings: how many
 * sessions the week holds and the day it starts. The server checks a proposed
 * week against exactly these two (weeklySessionsForClass, weekStartsOn in
 * functions/shared/weeklyPathSlotAuthority.mjs), so a browser that does not
 * know them has its week refused. The other settings (due day, who selects,
 * college readiness) do not reach a student yet: a due day decides what counts
 * as late, and "You select every session" with nothing selected is an empty
 * week, so each is a decision of its own.
 */
export const weekShapeByClass = (goalsByClass) => Object.fromEntries(
  Object.entries(goalsByClass || {}).map(([classId, { sessions, weekStartsOn }]) => [classId, { sessions, weekStartsOn }]),
);
