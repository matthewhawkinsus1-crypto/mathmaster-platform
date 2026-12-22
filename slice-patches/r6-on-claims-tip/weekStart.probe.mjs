// Which week the weekly Path grades job publishes for a class, by the day the class's week starts, at three moments:
// Monday 4 January 2027 07:00 (the scheduled run), Sunday 10 January 15:00 (a by-hand run), Monday 11 January 07:00.
// Pure functions of functions/shared/weeklyPathGrade.mjs; nothing is read or written. Run from the repository root:
//   node slice-patches/r6-on-claims-tip/weekStart.probe.mjs
import { closedWeekKeyFor, scheduledPublishAt, weeklyGradeMoment } from '../../functions/shared/weeklyPathGrade.mjs';
const at = (iso) => Date.parse(iso); // America/Chicago is UTC-6 in January
const mon4 = at('2027-01-04T13:00:00Z'), sun10 = at('2027-01-10T21:00:00Z'), mon11 = at('2027-01-11T13:00:00Z');
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const rows = days.map((name, weekStartsOn) => {
  const byHand = closedWeekKeyFor(sun10, weekStartsOn);
  const before = closedWeekKeyFor(mon4, weekStartsOn);
  const after = closedWeekKeyFor(mon11, weekStartsOn);
  const firstPublishByHand = byHand !== before;
  return {
    weekStartsOn: name,
    publishedMon4: before,
    byHandSun10: byHand,
    publishedMon11: after,
    byHandIs: firstPublishByHand ? 'FIRST publish of this week (Monday 11 would have been)' : 'second run of the week Monday 4 published',
    gradedAsOfByHand: new Date(weeklyGradeMoment({ weekKey: byHand, weekStartsOn, now: sun10 })).toISOString(),
    gradedAsOfIfLeftToMonday: new Date(weeklyGradeMoment({ weekKey: byHand, weekStartsOn, now: mon11 })).toISOString(),
    scheduledFor: new Date(scheduledPublishAt(byHand, weekStartsOn)).toISOString(),
    sameWeekAsMon11: byHand === after,
  };
});
console.log(JSON.stringify(rows, null, 1));
