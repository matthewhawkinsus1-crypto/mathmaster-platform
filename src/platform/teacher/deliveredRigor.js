// Apart from gradeEvidence.js, which every student's first load carries: only the Gradebook reads this.
// Each try is an event of its own, so questions are counted, not events: nine tries at six questions were "All 9 questions", over six.
const countQuestions = (events) => new Set(events.map((event) => (
  event?.source?.questionIndex ?? event?.questionSnapshot?.questionId ?? event
))).size;

/**
 * What one student was given, in the words a teacher would use.
 *
 * The per-student half of the same question. Returns null when the evidence
 * says nothing was adapted, because "you got what was assigned" needs no
 * explanation.
 */
export const describeDeliveredRigor = (events = [], assignmentId = null) => {
  const relevant = (Array.isArray(events) ? events : []).filter((event) => (
    !assignmentId || String(event?.source?.assignmentId || '') === String(assignmentId)
  ));
  const adapted = relevant.filter((event) => event?.questionSnapshot?.adapted);
  if (!relevant.length) return null;
  const total = countQuestions(relevant);
  if (!adapted.length) {
    return {
      adaptedCount: 0,
      total,
      // Only answered questions leave an event, so the sentence says so.
      summary: `The ${total} question${total === 1 ? '' : 's'} answered so far ${total === 1 ? 'was' : 'were'} delivered exactly as authored.`,
      reasons: [],
    };
  }
  // Reasons are deduplicated: five questions moved for the same reason is one
  // thing a teacher needs to read, not five.
  const reasons = [...new Set(adapted
    .map((event) => event?.adaptation?.reason)
    .filter(Boolean))];
  const adaptedCount = countQuestions(adapted);
  return {
    adaptedCount,
    total,
    summary: `${adaptedCount} of ${total} questions were adapted for this student. The assigned standard was preserved every time.`,
    reasons,
  };
};
