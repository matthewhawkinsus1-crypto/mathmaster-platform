// WHAT THE ADMINISTRATOR IS TOLD WHEN A DELETION LEFT THE STUDENT'S ID IN A NOTE.
//
// The administrators' log keeps its entries. A deletion takes the student's id out of every place that holds ids, but not
// out of what somebody wrote in an entry about someone else: there the same letters may be a name or a year. The server
// counts those entries (`auditTexts`, functions/lib/studentKeptRecords.js), and this says so.

/** A sentence to put after "were permanently deleted.", with its space; "" when nothing was left. */
export const wordsLeftInTheLog = (deleted, studentId) => {
  const count = Math.trunc(Number(deleted?.auditTexts) || 0);
  if (count < 1) return '';
  return count === 1
    ? ` One entry in the administrators' log is about something else and still has "${studentId}" in it. It was left alone, because it may be an ordinary word there.`
    : ` ${count} entries in the administrators' log are about something else and still have "${studentId}" in them. They were left alone, because it may be an ordinary word there.`;
};
