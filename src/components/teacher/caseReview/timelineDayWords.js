/*
 * WHAT HAPPENED ON A DAY, IN A FEW WORDS, FOR ITS CLOSED BAR ON THE TIMELINE.
 *
 * Over twenty days the Timeline shows each day closed. A closed bar said only
 * the date and "1 event", so a whole marking period read as a column of dates.
 * It now names the day's first event, and how many more there are. The words
 * are the event's own label, as its open row shows it: nothing is worked out.
 */
export const dayInFewWords = (dayEntries = []) => {
  const labels = dayEntries.map((entry) => String(entry?.label || '').trim()).filter(Boolean);
  if (!labels.length) return '';
  const more = dayEntries.length - 1;
  return more > 0 ? `${labels[0]}, and ${more} more` : labels[0];
};
