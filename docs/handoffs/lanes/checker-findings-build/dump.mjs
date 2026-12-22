// Every typed box of every lesson, Path bank family (all variants) and both secure tests: the same answers graded with the trial changes off and on.
//   MM_ROOT=<trial tree> node sweep.mjs <shard> <shards> <out.jsonl>
import fs from 'node:fs';
const R=process.env.MM_ROOT; const [shard,shards,out]=[Number(process.argv[2]),Number(process.argv[3]),process.argv[4]];
globalThis.__T=new Set((process.env.TRIAL||'').split(',').filter(Boolean));
const imp=(f)=>import(`${R}/${f}`);
const src=await imp('scripts/lib/answerCheckerSurvey/sources.mjs'); const probes=await imp('scripts/lib/answerCheckerSurvey/probes.mjs'); const les=await imp('scripts/lib/answerCheckerSurvey/lessons.mjs');
const forms=await imp('src/platform/interaction/useAnswerFormRules.js'); await forms.loadAnswerForms();
const {pathEntryProblem}=await imp('src/platform/path/pathResponseEntry.js');
const mathPath=(await imp('functions/lib/mathPath.js')).default;
const FLAGS=['a9','a33','a29','a11','a13','b5','c8','c82','c2B','c84','c39'];
const text=(v)=>String(v??'');
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const NUM=/^-?\d+(?:\.\d+)?$/;
const comma=(t)=>t.replace(/(?<![\d.\w^{])(\d{4,})(?![\d.])/g,(m)=>m.replace(/\B(?=(\d{3})+$)/g,','));
const factorRad=(k)=>{ // (a+b√c)/d or a+b√c
  const s=k.replace(/\s/g,''); let m=/^\(?(-?\d+)([+-])(\d*)(√\d+|sqrt\(\d+\)|√\(\d+\))\)?(?:\/\(?(\d+)\)?)?$/.exec(s); let a,b,r,d;
  if(m){a=+m[1];b=(m[2]+(m[3]||1))*1;r=m[4];d=m[5];} else {m=/^\(?(-?\d*)(√\d+|sqrt\(\d+\)|√\(\d+\))([+-]\d+)\)?(?:\/\(?(\d+)\)?)?$/.exec(s); if(!m)return[]; b=m[1]===''?1:m[1]==='-'?-1:+m[1];r=m[2];a=+m[3];d=m[4];}
  const g=gcd(a,b); if(g<=1) return []; const c=(v)=>v===1?'':v===-1?'-':v; const f=(n)=>`${n}(${a/n}${b/n<0?'':'+'}${c(b/n)}${r})`; return d?[`${f(g)}/${d}`,`\\frac{${f(g)}}{${d}}`,`\\frac{${g}}{${d}}(${a/g}${b/g<0?'':'+'}${c(b/g)}${r})`,`${f(-g)}/${d}`,`${2*g}(${a/g}${b/g<0?'':'+'}${c(b/g)}${r})/${2*d}`,`${2*g}(${a/g}${b/g<0?'':'+'}${c(b/g)}${r})/${d}`]:[f(g)];
};
const segs=(p)=>[...text(p).matchAll(/\$([^$]+)\$/g)].map(m=>m[1].trim()).filter(s=>s.length<120);
const plainRel=(p)=>[...text(p).replace(/\$/g,' ').matchAll(/(?:^|[\s(:])((?:[\d\w.()+\-−*/^²³≤≥<>=]|\s(?=[+\-−*/<>=≤≥])|(?<=[+\-−*/<>=≤≥])\s)*[<>=≤≥](?:[\d\w.()+\-−*/^²³]|\s(?=[+\-−*/])|(?<=[+\-−*/<>=≤≥])\s)*)/g)].map(m=>m[1].trim().replace(/[.,]$/,'')).filter(s=>s.length>3&&s.length<120);
const entries=(key,field,prompt,otherKeys)=>{
  const k=text(key).trim(); const out=new Map(); const add=(kind,v)=>{v=text(v).trim(); if(v&&!out.has(v)) out.set(v,kind);};
  add('key',k);
  try{const letters=probes.keyLetters?.(text(prompt).replace(/[A-Za-z]{2,}/g,' '))||[]; for(const p of probes.typedProbes(k,{promptLetters:letters})) add(p.kind,p.value);}catch{}
  try{for(const p of probes.promptExpressionProbes(k,prompt)) add(p.kind,p.value);}catch{}
  for(const s of segs(prompt)) add('prompt-math',s.replace(/\\left|\\right/g,'')); for(const s of plainRel(prompt)) add('prompt-relation',s);
  for(const o of otherKeys) add('another-box-key',o);
  if(comma(k)!==k) add('grouped-editor',comma(k).replace(/,(?=\d{3})/g,'{,}'));add('whole-bracket',`(${k})`); add('whole-bracket-editor',`\\left(${k}\\right)`); if(comma(k)!==k) add('grouped-number',comma(k)); add('grouped-number-spaced',comma(k).replace(/,(?=\d{3})/g,', '));
  for(const f of factorRad(k)) add('factor-out',f);
  let m=/^\((.+)\)\/(\(?[\w^]+\)?)$/.exec(k.replace(/\s/g,'')); if(m){const[t]=[m[1]];const r=/^(.*?)((?:√|∛).+)$/.exec(t);if(r&&r[1]&&!/[+-]$/.test(r[1])) {add('fraction-in-brackets',`(${r[1]}/${m[2]})${r[2]}`);add('fraction-in-brackets-editor',`\\left(\\frac{${r[1]}}{${m[2]}}\\right)${r[2]}`);}}
  if(NUM.test(k)){const n=+k; const d=(k.split('.')[1]||'').length; const s=10**d;
    add('point-on-y',`(0,${k})`);add('point-on-x',`(${k},0)`);add('point-spaced',`(0, ${k})`);add('named',`x=${k}`);add('named-y',`y=${k}`);
    add('quotient',`${Number((n*6).toFixed(8))}/6`);add('quotient-editor',`\\frac{${Number((n*6).toFixed(8))}}{6}`);add('over-one',`${k}/1`);add('product',`${k}*1`);add('sum',`${n-1}+1`); if(d) {add('decimal-as-fraction',`${Math.round(n*s)}/${s}`); const g=gcd(Math.round(n*s),s); add('decimal-as-reduced',`${Math.round(n*s)/g}/${s/g}`);} add('doubled-decimals',`${k}${d?'':'.'}0`); add('double-negative',`-(${-n})`); if(n&&Number.isInteger(n)&&n%10===0){let e=0,q=n;while(q%10===0){q/=10;e++;}add('scientific',`${q}*10^${e}`);}
  }
  if((m=/^(-?\d+)\/(-?\d+)$/.exec(k))){add('unreduced',`${m[1]*2}/${m[2]*2}`);add('as-decimal',String(m[1]/m[2]));}
  if((m=/^([a-z])\s*(<=|>=|<|>|≤|≥)\s*(-?\d+(?:\.\d+)?)$/.exec(k))){const n=+m[3];add('bound-quotient',`${m[1]}${m[2]}${n*2}/2`);add('bound-sum',`${m[1]}${m[2]}${n-1}+1`);add('bound-fraction-editor',`${m[1]}${m[2]}\\frac{${n*2}}{2}`);add('decimal-zero',`${m[1]}${m[2]}${m[3]}.0`);add('coefficient-one',`1${m[1]}${m[2]}${m[3]}`);add('grouped-bound',`${m[1]}${m[2]}${comma(String(n))}`);const f={'<':'>','>':'<','<=':'>=','>=':'<=','≤':'≥','≥':'≤'}[m[2]];add('bound-first',`${n}${f}${m[1]}`);add('bracketed-bound',`${m[1]}${m[2]}(${n})`);}
  if(/\)\(|\)\^/.test(k)&&(m=/\(([a-z])\s*([+-])\s*(\d+)\)/.exec(k))) {const v=Number(m[2]+m[3]);add('factor-unfinished',k.replace(m[0],`(${m[1]}${v+1<0?'':'+'}${v+1}-1)`));add('factor-reversed',k.replace(m[0],`(${v}+${m[1]})`));add('factor-signed',k.replace(m[0],`(${m[1]}+(${v}))`));}
  if(/^y\s*=/.test(k)) add('named-f',k.replace(/^y/,'f(x)'));
  if(/=/.test(k)&&!/[a-z]/i.test(k)){const v=k.split('=');add('numeric-same',`${v[1]}=${v[1]}`);add('numeric-swapped',`${v[1]}=${v[0]}`);add('numeric-spaced',k.replace('=',' = '));}
  return out;
};
const rows=[];let answers=0,boxes=0,disagree=0,n=0;const totals={};
const compare=async(meta,value,kind,grade)=>{answers++;const r=await grade();if(r.disagree)disagree++;rows.push([meta.surface,meta.where,meta.q,meta.seat,meta.box,meta.key,kind,value,r.v,r.disagree||'']);};
const typedKey=(k)=>k!==''&&!/\{\{/.test(k);
const mine=()=>(n++%shards)===shard;
const surfaces=(process.env.SURFACES||'lesson,path,secure').split(',');
if(surfaces.includes('lesson')){const {items}=les.realLessonItems({seats:3});for(const it of items){if(!mine())continue;const q=it.question;const bs=les.typedBoxesOf(q);for(const b of bs){boxes++;const meta={surface:'lesson',where:it.lesson.split('/').pop().replace('.json',''),q:it.questionId,seat:it.seat,box:b.id,label:b.field.label,key:b.key,setting:b.field.gradingMode||b.field.equivalence||b.field.answerForm||b.field.inputProfile||null};
  totals[`lesson:${meta.setting}`]=(totals[`lesson:${meta.setting}`]||0)+1;
  for(const [value,kind] of entries(b.key,b.field,q.prompt,Object.values(b.others).filter(x=>x!==b.key&&typeof x==='string'&&x.length<60)))await compare(meta,value,kind,()=>{const s=les.screenVerdict(q,b,value);const part=s.graded.parts.find(p=>text(p.id)===text(b.id));const g=forms.withAnswerFormsApplied({answerFields:q.answerFields||[]},{parts:s.graded.parts,isCorrect:s.graded.isCorrect});const scr=g.parts.find(p=>text(p.id)===text(b.id))?.isCorrect===true?'right':'wrong';const srv=les.serverVerdict(q,s,b).verdict;const held=s.verdict==='refused';return{v:held?'held':scr,disagree:scr!==srv&&!held?`${scr}/${srv}`:null};});}}}
const pathLike=async(gen,surface)=>{for(const it of gen){if(!mine())continue;const q=it.question;if(!q)continue;const plan=await mathPath.buildIssuePlan(q);if(!plan.issuable||plan.privateGrading?.pathToolId)continue;const fs_=q.responseFields||[];const gf=plan.privateGrading.fields;
  for(const [i,f] of fs_.entries()){const g=gf[i];const key=text(g.expected);if(!typedKey(key)||text(f.inputProfile)==='choice'||f.choices?.length||(q.choices?.length&&!f.inputProfile))continue;boxes++;const st=g.equivalence||g.answerForm||f.inputProfile||null;totals[`${surface}:${st}`]=(totals[`${surface}:${st}`]||0)+1;const meta={surface,where:it.course,q:it.family,seat:`v${it.variant}d${it.draw}`,box:g.id,label:f.label,key,setting:st};
   for(const [value,kind] of entries(key,f,q.prompt,gf.filter((o,j)=>j!==i).map(o=>text(o.expected)).filter(x=>x.length<60)))await compare(meta,value,kind,async()=>{const r=await mathPath.gradeResponse({...plan.privateGrading,fields:[g]},{responses:{[g.id]:value}});const held=surface==='path'&&pathEntryProblem(f,value);return{v:held?'held':r.fieldResults[0].isCorrect?'right':'wrong'};});}}};
if(surfaces.includes('path'))await pathLike(src.pathItems({draws:3}),'path');
if(surfaces.includes('secure'))await pathLike(src.secureItems({draws:3}),'secure');
fs.writeFileSync(out,rows.map(r=>JSON.stringify(r)).join('\n')+'\n');fs.writeFileSync(out.replace('.jsonl','.counts.json'),JSON.stringify({answers,boxes,disagree,rows:rows.length,totals}));console.log(shard,{answers,boxes,disagree,rows:rows.length});
