/** Count, median, the 5% and 95% marks, best and worst of a list of milliseconds, to one decimal. */
export const spread = (values) => {
  const sorted = [...values].sort((left, right) => left - right);
  const at = (share) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(share * sorted.length) - 1))];
  const round = (value) => (value === undefined ? null : Math.round(value * 10) / 10);
  const middle = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
  return { count: sorted.length, medianMs: round(middle), p5Ms: round(at(0.05)), p95Ms: round(at(0.95)), bestMs: round(sorted[0]), worstMs: round(sorted.at(-1)) };
};
