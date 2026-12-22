// Solver Race: every inequality round, every unsolved step the grader takes today.
import fs from 'node:fs';const R=process.env.MM_ROOT;const race=await import(R+'/functions/shared/solverRace.mjs');const eq=await import(R+'/functions/shared/solverRaceEquivalence.mjs');
const P=await import(R+'/functions/shared/algebraicForm.mjs');
const out=[];let rounds=0;
for(const s of race.SOLVER_RACE_CATALOG)for(let d=0;d<40;d++){const q=race.generateSolverRaceQuestion(s,`b|${s.id}|${d}`);const t=JSON.stringify(q);if(!/<|>|≤|≥/.test(t))continue;rounds++;out.push([s.id,d,q]);}
if(process.argv[2]==='look'){console.log(rounds);console.log([...new Set(out.map(x=>x[0]))].join(' '));console.log(JSON.stringify(out[0][2],null,1).slice(0,1500));console.log(Object.keys(eq));}
export {out,eq};
