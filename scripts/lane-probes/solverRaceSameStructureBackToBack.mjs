// READ-ONLY PROBE: in one Solver Race, how often is a round the same STRUCTURE as the
// round before (same kind of equation, new numbers: "3x+5=20" then "4x-2=18")?
import '../lib/operatorLoadGuard.mjs';
import { planSolverRace, SOLVER_RACE_FOCUS, SOLVER_RACE_DIFFICULTIES } from '../../functions/shared/solverRace.mjs';
const structureOf = (q) => q.familyId;
const rows = [];
for (const roundCount of [10, 20]) for (const focus of SOLVER_RACE_FOCUS) for (const difficulty of SOLVER_RACE_DIFFICULTIES) {
  let pairs = 0, same = 0, longest = 0; let example = '';
  for (let s = 0; s < 200; s += 1) {
    const plan = planSolverRace({ roundCount, focus, difficulty, seed: `s${s}` });
    let run = 1;
    for (let i = 1; i < plan.length; i += 1) {
      pairs += 1;
      if (structureOf(plan[i]) === structureOf(plan[i - 1])) { same += 1; run += 1; } else run = 1;
      longest = Math.max(longest, run);
    }
    if (s === 0) example = plan.slice(0, 6).map((q) => q.equation).join(' | ');
  }
  rows.push({ roundCount, focus, difficulty, 'sameStructureAsPrevious%': +(100 * same / pairs).toFixed(1), longestRunSameStructure: longest, first6: example });
}
console.table(rows.filter((r) => r['sameStructureAsPrevious%'] > 0 || r.focus === 'mixed'));
