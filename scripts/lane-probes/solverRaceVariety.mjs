// READ-ONLY PROBE (lane challenge-step-algebra-design). Measures how varied the
// equations of Live Challenge step algebra (Solver Race) are.
// In Solver Race every student in a room is dealt the same equation each round
// (one plan per room, from the room's seed), so "per student" = "per room".
// A class session is simulated as back-to-back races (new room, new seed).
// Usage: node scripts/lane-probes/solverRaceVariety.mjs [path-to-solverRace.mjs]
import '../lib/operatorLoadGuard.mjs';
import { pathToFileURL } from 'node:url';
const modulePath = process.argv[2] ? pathToFileURL(process.argv[2]).href : '../../functions/shared/solverRace.mjs';
const { planSolverRace, SOLVER_RACE_FOCUS, SOLVER_RACE_DIFFICULTIES } = await import(modulePath);

const norm = (q) => String(q.equation).replace(/\s+/g, '');
const ROUNDS = 20;           // a race's maximum
const RACES_PER_CLASS = 10;  // 200 draws for a class
const CLASSES = 30;          // 30 simulated class sessions (seeds)

const rows = [];
for (const focus of SOLVER_RACE_FOCUS) {
  for (const difficulty of SOLVER_RACE_DIFFICULTIES) {
    let draws = 0, immediate = 0, within5 = 0, withinRaceRepeat = 0, distinctSum = 0, failures = 0;
    const global = new Set();
    for (let c = 0; c < CLASSES; c += 1) {
      const seq = [];
      for (let r = 0; r < RACES_PER_CLASS; r += 1) {
        let plan;
        try { plan = planSolverRace({ roundCount: ROUNDS, focus, difficulty, seed: `class${c}-race${r}` }); }
        catch { failures += 1; continue; }
        const keys = plan.map(norm);
        withinRaceRepeat += keys.length - new Set(keys).size;
        seq.push(...keys);
      }
      draws += seq.length;
      seq.forEach((k, i) => {
        global.add(k);
        if (i > 0 && seq[i - 1] === k) immediate += 1;
        if (seq.slice(Math.max(0, i - 5), i).includes(k)) within5 += 1;
      });
      distinctSum += new Set(seq).size;
    }
    rows.push({
      focus, difficulty, drawsPerClass: draws / CLASSES,
      distinctPerClass: +(distinctSum / CLASSES).toFixed(1),
      'immediateRepeat%': +(100 * immediate / draws).toFixed(2),
      'repeatWithin5%': +(100 * within5 / draws).toFixed(2),
      repeatsInsideOneRace: withinRaceRepeat,
      distinctAllClasses: global.size, planFailures: failures,
    });
  }
}
console.table(rows);
