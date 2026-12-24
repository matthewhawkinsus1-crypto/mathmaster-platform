// node lessons-out.mjs <old checkout> <new checkout> [built folder of the new one] : are the lessons the owner took out gone from the made school?
// By title anywhere, and by their questions' own words under any title (read from the old checkout's school). Shows titles, places and counts.
// "Solving Linear Equations" is also a skill of My Math Path. In the Path's own places, with nothing else of a lesson there, it is counted apart (lanes lead, 24 December 2026).
process.env.TZ = 'America/Chicago'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const [before, after, built] = process.argv.slice(2).map((one) => path.resolve(one));
const OUT = [/solving linear equations/i, /remainder\s*(&|&amp;|\\u0026|and)\s*factor theorems?/i, /3\s*(×|x|\\u00d7|by)\s*3 systems:|planes (&|&amp;|\\u0026|and) elimination/i];
const make = async (tree, video) => { const at = (f) => `${tree}/tests/browser/teacherWorkflow/${f}`; const { makePreviewSchool } = await import(at('demoWork/school.mjs')); return (await makePreviewSchool({ now: Date.parse('2026-12-16T17:00:00Z') })).school; };
const prompts = (value) => (Array.isArray(value) ? value.flatMap(prompts) : value && typeof value === 'object' ? Object.entries(value).flatMap(([k, v]) => (k === 'prompt' && typeof v === 'string' ? [v] : prompts(v))) : []);
const lessons = (school) => Object.entries(school).filter(([key]) => /^assignments\/[^/]+$/.test(key));
const old = await make(before); const gone = lessons(old).filter(([, { title }]) => OUT.some((one) => one.test(title)));
const words = [...new Set(gone.flatMap(([, lesson]) => prompts(lesson)))].filter((text) => text.length > 24); const ids = gone.map(([key]) => key.split('/')[1]);
console.log('taken from the old school:', gone.map(([, { title }]) => title).join(' | ') || 'none', `(${words.length} questions)`);
const SKILL = /^(made|built) school, (weeklyPath|mathPath|pathSession|grades\/(weeklyPath|path|mathPath))|^built pathSkillLabels/; let named = 0;
let bad = 0; const look = (name, text) => { const t = OUT.map((one) => (text.match(new RegExp(one, 'gi')) || []).length); const q = words.filter((one) => text.includes(one) || text.includes(JSON.stringify(one).slice(1, -1))).length; const i = ids.filter((id) => text.includes(id)).length; if (t[0] && !t[1] && !t[2] && !q && !i && SKILL.test(name)) { named += t[0]; console.log(`skill name only, no lesson content: ${name}, ${t[0]}`); } else if (t.some(Boolean) || q || i) { bad += 1; console.log(`FOUND ${name}: titles ${t.join('/')}, questions ${q}, lesson ids ${i}`); } };
const each = (which, held) => { const by = new Map(); Object.entries(held).forEach(([key, data]) => { const kind = key.split('/').filter((_, n) => n % 2 === 0).join('/'); by.set(kind, `${by.get(kind) || ''}${key}${JSON.stringify(data)}\n`); }); by.forEach((text, kind) => look(`${which} school, ${kind}`, text)); };
const school = await make(after); each('made', school);
console.log('lessons now:', lessons(school).map(([key, { title }]) => `${title} [${key.split('/')[1]}]`).join(' | '));
if (built) { const all = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(`${dir}/${e.name}`) : [`${dir}/${e.name}`])); all(built).filter((f) => /\.(js|html|json|gz)$/.test(f)).forEach((f) => { if (!f.endsWith('.gz')) return look(`built ${path.basename(f)}`, fs.readFileSync(f).toString()); const held = JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString()); return each('built', held.school || held); }); }
console.log(`the skill's name, alone: ${named}`); console.log(bad ? `${bad} places still hold them` : 'none of them is there'); process.exit(bad ? 1 : 0);
