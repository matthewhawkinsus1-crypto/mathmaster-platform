// Prints a lesson question as a student gets it (seat 0): node print-question.mjs <lesson> <id> [seat]
import { authored, drawn } from './lib.mjs';
const [name, ids, seat = '0'] = process.argv.slice(2);
for (const id of ids.split(',')) {
  const q = drawn(authored(name, id), Number(seat));
  console.log(`\n${name} ${id} [${q.type}] ${q.prompt}`);
  for (const f of q.answerFields || []) console.log(`   ${f.id} | ${f.label} | ${JSON.stringify(f.options || '')} | key ${JSON.stringify(f.answer)} +${JSON.stringify(f.acceptedAnswers || [])} | mode ${f.gradingMode || '-'} profile ${f.inputProfile || '-'} form ${f.answerForm || '-'} tol ${f.numericTolerance ?? f.tolerance ?? '-'}/${f.relativeTolerance ?? '-'}${f.followThrough ? ' followThrough' : ''}`);
  if (!q.answerFields) console.log(JSON.stringify(q).slice(0, 1500));
}
