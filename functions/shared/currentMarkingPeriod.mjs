// WHICH MARKING PERIOD IS CURRENT, AND IS AN ASSIGNMENT IN IT? (server side)
//
// The rule is src/platform/student/gradingPeriods.js
// (normalizeGradingPeriodSettings, resolveAssignmentGradingPeriod), which the
// functions cannot import: Firebase uploads only functions/. It is restated
// here, small, and tests/platform/practicePassEligibilityPhase3.test.mjs holds
// the two equal over a matrix of settings and stamps.
//
// It is the rule the TEAMS sync publishes by (teamsSync.js
// buildTeamsSyncTargetsFromRecords `includeAssignment`): a lesson outside the
// current marking period is not sent to TEAMS at all. So "in the current
// marking period" is exactly "a Practice Pass here can reach TEAMS".
//
//   an assignment with no stamp      is in the current period (every
//                                    assignment made before marking periods)
//   an assignment stamped with one   is current only when that period is
//
// Pure. `settings` is the settings/gradingPeriods document.

const text = (value) => String(value ?? '').trim();

/** The id of the current marking period, or null when none is set up. */
export const currentMarkingPeriodId = (settings = null) => {
  const seen = new Set();
  const periods = (Array.isArray(settings?.periods) ? settings.periods : [])
    .map((period, index) => {
      const id = text(period?.id);
      const order = Number(period?.order);
      return id ? { id, label: text(period?.label) || id, order: Number.isFinite(order) ? order : index + 1, archived: period?.archived === true } : null;
    })
    .filter(Boolean)
    .filter((period) => (seen.has(period.id) ? false : Boolean(seen.add(period.id))))
    .sort((left, right) => left.order - right.order || left.label.localeCompare(right.label));
  const asked = text(settings?.currentPeriodId);
  const found = periods.find((period) => period.id === asked);
  // A current period that was deleted or archived does not stay current.
  if (found && !found.archived) return found.id;
  return periods.filter((period) => !period.archived).slice(-1)[0]?.id || null;
};

/** True when the assignment's grade belongs to the current marking period. */
export const assignmentInCurrentMarkingPeriod = (assignment = null, settings = null) => {
  const stamped = text(assignment?.gradingPeriod?.id);
  return !stamped || stamped === currentMarkingPeriodId(settings);
};
