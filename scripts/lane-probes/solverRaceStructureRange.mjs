// READ-ONLY PROBE: how many different equations each Solver Race structure can ever produce.
import '../lib/operatorLoadGuard.mjs';
import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../functions/shared/solverRace.mjs';
const rows = SOLVER_RACE_CATALOG.map((s) => {
  const seen = new Set(); let example;
  for (let i = 0; i < 20000; i += 1) { const q = generateSolverRaceQuestion(s, `probe-${i}`); seen.add(q.equation.replace(/\s+/g, '')); if (i === 7) example = q.equation; }
  return { structure: s.id.replace('solverRace_', ''), band: s.difficultyBand, distinctEver: seen.size, example };
});
console.table(rows);
