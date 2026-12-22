import { question, tryField } from './check.mjs';
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
const q = question('Algebra1_Thanksgiving_Packet', 'tg-u3-q4');
console.log('tg-u3-q4 tolerance', JSON.stringify(q).match(/"prediction[A-Za-z]*":[^,}]+/g));
let n = 0; const seats = [];
for (let s = 0; s < 1500; s += 1) { const x = question('Algebra1_DOL5_STAAR_Format_Practice', 'dol5-staar-q11', s); const m = [...x.prompt.matchAll(/(\d+) (?:notebooks?|binders?)/g)].map((y) => Number(y[1])); if (m.length >= 4 && m[0] * m[3] === m[1] * m[2]) { n += 1; seats.push(s); } }
console.log('q11 proportional draws', n, 'of 1500', seats.slice(0, 5));
const y = question('Algebra1_DOL5_STAAR_Format_Practice', 'dol5-staar-q11', seats[0]); console.log(y.prompt, '|', y.solutionReview.reasoning.join(' '));
const t = question('Algebra1_Thanksgiving_Packet', 'tg-u2-q2');
for (const [a, b] of [[-1, -15], [1, 15]]) for (const shape of [{ intervals: 0 }]) void shape;
console.log('u5-h1', tryField(question('Algebra1_Thanksgiving_Packet_Honors', 'tg-u5-h1'), 'intercept', '(0, -5)'));
console.log('u1-q3', JSON.stringify(question('Algebra1_Thanksgiving_Packet_Honors', 'tg-u1-q3').answerFields?.map((f) => [f.label, f.answer])));
void t; void gradeToolWork;
