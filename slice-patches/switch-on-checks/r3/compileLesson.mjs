import { readFileSync, writeFileSync } from 'node:fs';
const wt = '/tmp/claude-0/s/014434138360/scratchpad/wt-r3';
const { compileTeacherImport } = await import(`${wt}/scripts/check-teacher-import.mjs`);
const c = compileTeacherImport(readFileSync(`${wt}/teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review.json`, 'utf8'));
if (!c.model.isValid) { console.error(c.model.errors); process.exit(1); }
writeFileSync(new URL('./lessonV5.json', import.meta.url), JSON.stringify(c.model.assignmentV5));
console.log('ok', c.model.assignmentV5.assignment?.title, JSON.stringify(c.model.assignmentV5).length);
