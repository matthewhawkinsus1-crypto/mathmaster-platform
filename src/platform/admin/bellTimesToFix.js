const problemWith = ({ enabled, start, end } = {}) => {
  if (!enabled || (!start && !end)) return null;
  if (!end) return 'has no end time';
  if (!start) return 'has no start time';
  // "HH:MM", 24-hour, zero-padded (an <input type="time">'s value), so text order is time order.
  return end > start ? null : 'needs an end time after its start time';
};

/**
 * What to put right before bell times are saved, in words, or '' when there is
 * nothing. A period that meets with half its times was saved as if all were
 * well, and then no Warm-Up or DOL opened for it.
 */
export const bellTimesToFix = (schedule, todayKey, periods = []) => {
  const days = [
    ['on A Day', schedule?.daySchedules?.A?.periods],
    ['on B Day', schedule?.daySchedules?.B?.periods],
    ['in today’s special times', schedule?.modifiedSchedules?.[todayKey]?.periods],
  ];
  const found = days.flatMap(([day, times]) => periods.flatMap((period) => {
    const problem = problemWith(times?.[period]);
    return problem ? [`${period} ${problem} ${day}.`] : [];
  }));
  return found.length ? `Not saved. ${found.join(' ')} Fix ${found.length === 1 ? 'this' : 'these'}, then save again.` : '';
};
