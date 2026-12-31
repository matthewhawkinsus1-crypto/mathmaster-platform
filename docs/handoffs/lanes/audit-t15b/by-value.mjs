// THE BY-VALUE TEST OF MOVING EXAMPLES, for an auditor. Reads files only; writes nothing, asks no network.
//
//   node by-value.mjs <tree with node_modules> <unit, as algebra1/module3-t1-l1> [students, 240]
//
// It shows each made-up student (120 assignments between them) the example the player would pick, and compares by VALUE,
// not by text: 24/24 is 1, y = 5x is y=5x, 2x + 14 is 2(x + 7). It reads every line of a step, the lines drawn, the
// problem and the answer. What it prints, with how many times:
//   KEY    a line has the value of an answer of the question it stands beside
//   MOVE   the words name a move (left 6, up 4) that is a right choice of that question
//   EXIT   a rule, an equation or one side of one is also in that student's exit ticket, in a question or in ANY choice
//   OTHER  the same, in another question of the lesson
// READ EACH LINE BY EYE. One side alone, a few times in 100, is chance. A whole rule or equation is not, and neither is
// anything that happens for every student. A plain number is only looked for under KEY, not under EXIT or OTHER.
// It does not see: words, pictures, tool questions (they hand over no answers), or answers it cannot read as mathematics.
import {readFileSync} from 'node:fs';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
const [,,tree,unit,N='240']=process.argv;const load=p=>import(pathToFileURL(join(tree,p)));
const {parseAssignmentBlueprintText}=await load('src/assignmentBlueprint.js');const {teacherWorksheetEntries}=await load('src/platform/resources/teacherAssignmentWorksheetExport.js');
const form=await load('src/platform/supports/workedExample/movingExamples/planForm.js');
const u=(await load(`src/platform/supports/workedExample/movingExamples/${unit}.js`)).default;
// Forms a person types: thousands with a comma (never inside a point), a mixed number, and roots with their small index.
const SMALL='⁰¹²³⁴⁵⁶⁷⁸⁹';
const typed=s=>{let t=String(s??'').replace(/−/g,'-').replace(/\{,\}/g,',').replace(/(?<![\d(,.])\d{1,3}(?:,\d{3})+(?![\d,.]*\d)(?!\))/g,m=>m.replace(/,/g,''))
 .replace(/(?<![\d./^{])(\d+)\s+(\d+)\/(\d+)(?![\d/])/g,'($1+$2/$3)').replace(/(?<![\d.}^{])(\d+)\s*\\d?frac\{(\d+)\}\{(\d+)\}/g,'($1+$2/$3)')
 .replace(/∛/g,'³√').replace(/∜/g,'⁴√').replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)√\s*(\((?:[^()]|\([^()]*\))*\)|-?\d+(?:\.\d+)?|[a-z](?:[²³⁴⁵⁶⁷⁸⁹]+)?)/gi,(m,n,x)=>root([...n].map(c=>SMALL.indexOf(c)).join(''),x))
 .replace(/\\sqrt\[(\d+)\]\{(-?\d+)\}/g,(m,n,x)=>root(n,x));return t};
// An odd root of a negative number is a number: taken out in front, because a power of it is not.
const root=(n,x)=>{const inside=x.replace(/^\((.*)\)$/,'$1');return n%2&&/^\s*-\s*\d+(\.\d+)?\s*$/.test(inside)?`(0-(${inside.replace('-','')})^(1/${n}))`:`(${inside})^(1/${n})`};
const flat=s=>{let t=typed(s).replace(/·|\\cdot|\\times/g,'*').replace(/²/g,'^2').replace(/³/g,'^3').replace(/⁻¹/g,'^-1').replace(/\^\{-1\}/g,'^-1').replace(/\^\{(\w)\}/g,'^$1').replace(/⁴/g,'^4').replace(/⁵/g,'^5').replace(/√\(([^()]*)\)/g,'sqrt($1)').replace(/√(\d+|[a-z])/g,'sqrt($1)').replace(/\\left|\\right|\\,|\\;|\\quad|\$/g,'').replace(/\\le(?![a-z])/g,'≤').replace(/\\ge(?![a-z])/g,'≥');
 for(let i=0;i<4;i++)t=t.replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g,'($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g,'sqrt($1)').replace(/\\sqrt\[(\d+)\]\{([^{}]*)\}/g,'($2)^(1/$1)').replace(/\^\{([^{}]{2,})\}/g,'^($1)');
 return t.replace(/\{([^{}]*)\}/g,'$1').replace(/[\s]/g,'').toLowerCase();};
// value of a piece at three x,y,z,...: the same three values = the same expression
const PTS=[[1.37,2.11,.73],[-2.6,1.9,3.3],[.41,-1.7,2.2],[137.3,41.9,-23.1],[-151.7,-37.7,61.3]];
const val=p=>{let t=flat(p).replace(/^[a-z](\^-1)?\(x\)=/,'').replace(/\|([^|]+)\|/g,'abs($1)').replace(/\^/g,'**').replace(/(\d)(?=[a-z(])/g,'$1*').replace(/\)(?=[\d(a-z])/g,')*').replace(/(?<![a-z])([a-z])(?=\()/g,'$1*').replace(/\*\*-/g,'**(-1)*').replace(/(^|[(*/+-])-([\d.a-z]+)\*\*/g,'$1-1*$2**');
 t=t.replace(/abs/g,'A').replace(/sqrt/g,'S');if(!t||/[^0-9a-zAS+\-*/().]/.test(t))return null;
 t=t.replace(/([a-z])(?=[a-z\dAS(])/g,'$1*').replace(/[a-z]/g,c=>`L("${c}")`);try{const f=new Function('L','A','S',`return ${t}`);const r=PTS.map((a,i)=>f(c=>'xyz'.includes(c)?a['xyz'.indexOf(c)]:40*Math.sin((c.charCodeAt(0)-90)**2*(i+1)*.317+i),Math.abs,Math.sqrt));return r.filter(Number.isFinite).length>2?r.map(n=>Number.isFinite(n)?(Math.abs(n)<1e-12?0:n).toPrecision(9):'-').join():null;}catch{return null}};
const eq=p=>{const s=flat(p).split('=');if(s.length!==2)return null;const a=val(s[0]),b=val(s[1]);if(!a||!b)return null;
 // one letter: any two equations with the same answer would look alike, so the two sides themselves must match
 if(new Set(flat(p).replace(/abs|sqrt/g,'').match(/[a-z]/g)||[]).size<2)return 'S'+[a,b].sort().join('=');const d=a.split(',').map((n,i)=>n-b.split(',')[i]);if(d.some(n=>Math.abs(n)<1e-9))return null;return 'E'+d.slice(1).map(n=>n/d[0]).map(n=>n.toPrecision(7)).join();};
const id=p=>eq(p)||val(p);const pieces=s=>typed(s).replace(/\\begin\{[a-z]+\}(\{l\})?|\\end\{[a-z]+\}/g,',').split(/\\\\|\\text\{[^}]*\}|,|&|\\to|→| or | and |;|\\leftrightarrow|[≤≥<>]|\\le |\\ge |\\ne |\\overset\{\?\}\{=\}/).filter(t=>t.trim());
const memo=f=>{const m=new Map();return s=>{const k=String(s??'');if(!m.has(k))m.set(k,f(k));return m.get(k)}};
const idm=memo(p=>eq(p)||val(p));const all=memo(s=>pieces(s).flatMap(p=>{const e=flat(p).split('=');return e.length===2?[p,...e]:e.length>2?e:[p]}).map(p=>[flat(p),idm(p)]).filter(([,v])=>v));
const KEYS=/^(answer|acceptedAnswers|correct|expected)$/;const keysOf=q=>{const k=[];(function w(o,path){if(Array.isArray(o))return o.forEach(x=>w(x,path));if(!o||typeof o!=='object')return;for(const [n,v] of Object.entries(o)){if(/hint|solutionReview|scaffold|Rationale|example/i.test(n))continue;if(KEYS.test(n))[v].flat().forEach(x=>typeof x!=='object'&&typeof x!=='boolean'&&k.push([String(x),!!o.options]));else w(v)}})(q);return k};
// The mathematics in a text: between dollar signs, or, in plain words, each run of words that are mathematics.
const spoken=s=>{const t=typed(s);return /\$/.test(t)?[...t.matchAll(/\$([^$]+)\$/g)].map(m=>m[1]):t.split(/\s+/).map(w=>w.replace(/[.,;:?!]+$/,m=>' ;')).join(' ').split(' ').reduce((runs,w)=>{const ok=/^[-−+*/=·^|()[\]\d.²³⁻¹√⁰⁴⁵⁶⁷⁸⁹a-z]+$/i.test(w)&&!/[a-z]{2,}/i.test(w)&&!/^[aI]$/.test(w);if(ok)runs.at(-1).push(w);else runs.push([]);return runs},[[]]).filter(r=>r.length).map(r=>r.join(' '));};
// A rule: a letter and something done to it. A letter or a number alone is no rule, and 2x alone is everywhere.
const rule=t=>!/^[0-9a-f]{16}$/.test(t)&&/[a-z]/.test(t)&&/[-+/|^(]/.test(t.replace(/^-/,'').replace(/^[a-z](\^-1)?\([a-z]\)=/,''))&&!/^[a-z]=-?[\d.()/-]+$/.test(t)&&!/^[a-z](\^-1)?\([a-z]\)$/.test(t)&&!/^\([fgh][^)]*[fgh]\)\([a-z]\)$/.test(t)&&t.length>=3;
const DIR=/(up|down|left|right)\s*(\d+)/gi;const out=new Map();const note=(k)=>out.set(k,(out.get(k)||0)+1);let looks=0;
for(const [L,f] of Object.entries(u.lessons)){const v=parseAssignmentBlueprintText(readFileSync(join(tree,'teacher-import-jsons',f),'utf8')).assignmentV5;
 for(let i=1;i<=+N;i++){const qs=teacherWorksheetEntries({assignment:{...v,id:`as-${i%120}`},student:{id:`st-${i}`}}).printableEntries.map(({question})=>question);
  const dol=qs.filter(q=>/dol|exit/i.test(`${q.activityRole} ${q.sectionId} ${q.questionId.replace(/^dol2r/,'')}`));
  for(const c of new Set(u.plans.flatMap(p=>p.covers.filter(c=>c.startsWith(L+':'))))){const Q=qs.find(q=>q.questionId===c.slice(L.length+1));if(!Q)continue;looks++;
   const ex=form.movingExampleFor(Q,u.plans.filter(p=>p.covers.includes(c)));if(!ex)continue;
   const given=new Set([...String(ex.prompt).matchAll(/\$([^$]+)\$/g)].flatMap(m=>all(m[1])).map(([,v])=>v));
   const lines=ex.steps.flatMap(s=>[s.board?.before,s.board?.applied,s.board?.after]).flatMap(all).concat([...String(ex.answer).replace(/^([^$]*)$/,'$$$1$$').matchAll(/\$([^$]+)\$/g)].flatMap(m=>all(m[1])));
   const drawn=(u.plans.find(p=>p.id===ex.id).steps||[]).flatMap(s=>(s.plane?.lines||[]).map(l=>l.is||l)).flatMap(all);lines.push(...drawn);
   const asked=new Set(all([...String(Q.prompt).matchAll(/\$([^$]+)\$/g)].map(m=>m[1]).join(',')).map(([,v])=>v));
   for(const [key] of keysOf(Q)){if(/^[0-9a-f]{16}$/.test(key))continue;const kv=idm(key);if(!kv||given.has(kv)||asked.has(kv))continue;const h=lines.find(([,v])=>v===kv);if(h)note(`KEY ${ex.id} (${c}): ${key} <- ${h[0]}`);}
   const words=ex.steps.map(s=>s.board?.label+' '+s.why).join(' ')+' '+ex.answer;const say=new Set([...words.matchAll(/(\d+)[^.\d]{0,12}?\b(up|down|left|right)\b/gi)].map(m=>`${m[2]} ${m[1]}`.toLowerCase()));
   for(const [key] of keysOf(Q))for(const m of key.matchAll(DIR))if(say.has(`${m[1]} ${m[2]}`.toLowerCase()))note(`MOVE ${ex.id} (${c}): ${key}`);
   for(const d of qs.filter(d=>d!==Q)){const kind=dol.includes(d)?'EXIT':'OTHER';const texts=[];(function w(o){if(typeof o==='string'){if(!/^[0-9a-f]{16}$/.test(o))texts.push(o)}else if(Array.isArray(o))o.forEach(w);else if(o&&typeof o==='object')for(const [n,x] of Object.entries(o))if(!/hint|solutionReview|scaffold|Rationale|example|Id$|^id$|title/i.test(n))w(x)})(d);
    const dv=new Map(texts.flatMap(t=>spoken(t)).flatMap(all).filter(([t])=>rule(t)).map(([t,v])=>[v,t]));
    for(const [t,x] of [...lines,...[...String(ex.prompt).matchAll(/\$([^$]+)\$/g)].flatMap(m=>all(m[1]))])if(dv.has(x)&&rule(t))note(`${kind} ${ex.id} (${c}) = ${d.questionId}: ${dv.get(x)}`);}
  }}}
console.log(`== ${unit}: ${looks} looks`);[...out].sort((a,b)=>b[1]-a[1]).forEach(([k,n])=>console.log(`${n} x ${k}`));
