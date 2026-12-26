/**
 * One student's answer history as their TEACHER sees it: the records that count
 * and the Quiz and Test ones that still wait for the release
 * (functions/lib/heldResults.js), newest first. A waiting one says
 * `waitsForRelease`. One in both lists was released while they were being read:
 * it counts, and is listed once.
 */
export const teacherHistory = ({ waiting = [], counted = [], maxEvents }) => [...new Map([
  ...waiting.map((event) => ({ ...event, waitsForRelease: true })),
  ...counted,
].map((event) => [event.eventKey, event])).values()]
  .sort((a, b) => (Number(b.occurredAt) || 0) - (Number(a.occurredAt) || 0))
  .slice(0, maxEvents);
