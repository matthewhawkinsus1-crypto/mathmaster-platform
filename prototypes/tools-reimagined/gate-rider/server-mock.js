// STAND-IN FOR THE SERVER. In the real tool this runs in a cloud function.
// It receives the track the student built: three roots and a stretch (in halves).
// It holds the facts each level asks for, and tests the track against them with
// whole-number arithmetic. There is no stored "right polynomial": any track that
// makes every fact true is correct.
const LEVELS = {
  'ride-1': [{ t: 'factor', at: -4 }, { t: 'factor', at: 1 }, { t: 'factor', at: 3 }, { t: 'rem', at: 0, r: 12 }],
  'ride-2': [{ t: 'factor', at: -2 }, { t: 'factor', at: 3 }, { t: 'rem', at: 1, r: -12 }, { t: 'rem', at: -1, r: 8 }],
  'ride-3': [{ t: 'touch', at: 2 }, { t: 'rem', at: -1, r: -9 }, { t: 'rem', at: 1, r: 1 }],
};
export async function grade({ level, a2, roots }) {
  await new Promise((r) => setTimeout(r, 180));
  const facts = LEVELS[level];
  const okShape = facts && Number.isInteger(a2) && a2 !== 0 && Math.abs(a2) <= 8 && Array.isArray(roots) && roots.length === 3
    && roots.every((r) => Number.isInteger(r) && Math.abs(r) <= 6);
  if (!okShape) return { ok: false, why: 'That is not a track this level can check.', missed: [] };
  const twiceP = (x) => a2 * roots.reduce((m, r) => m * (x - r), 1); // 2·p(x), a whole number
  const missed = [];
  facts.forEach((f, i) => {
    const pass = f.t === 'factor' ? twiceP(f.at) === 0
      : f.t === 'touch' ? roots.filter((r) => r === f.at).length >= 2
      : twiceP(f.at) === 2 * f.r;
    if (!pass) missed.push(i);
  });
  if (!missed.length) return { ok: true, why: 'Every gate cleared. Your polynomial makes every fact true.', missed };
  const f = facts[missed[0]];
  const why = f.t === 'factor' ? `(x ${f.at < 0 ? '+ ' + -f.at : '− ' + f.at}) is not a factor of your polynomial yet: the track is not on the ground at x = ${String(f.at).replace('-', '−')}.`
    : f.t === 'touch' ? `The track must touch the ground at x = ${f.at} and turn back. That takes the same factor twice.`
    : `Dividing by (x ${f.at < 0 ? '+ ' + -f.at : '− ' + f.at}) should leave ${String(f.r).replace('-', '−')}. So the track must be at height ${String(f.r).replace('-', '−')} when x = ${String(f.at).replace('-', '−')}.`;
  return { ok: false, why, missed };
}
