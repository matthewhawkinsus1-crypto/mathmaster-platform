import {readFileSync,writeFileSync} from 'node:fs'; import {spawn} from 'node:child_process'; import path from 'node:path';
const [,,f,...trees]=process.argv; const q=JSON.parse(readFileSync(f)); let survived=0;
await Promise.all(trees.map(async t=>{ for(let m;(m=q.shift());){ const p=path.resolve(t,m.file),src=readFileSync(p,'utf8'); if(src.split(m.find).length!==2){console.log('BAD',m.id,src.split(m.find).length-1);continue}
 writeFileSync(p,src.replace(m.find,()=>m.replace)); let out=''; const c=await new Promise(r=>{const k=spawn('timeout',['900','node','--test','--test-reporter=tap',...m.tests.map(x=>`tests/platform/${x}`)],{cwd:path.resolve(t)});k.stdout.on('data',d=>out+=d);k.stderr.on('data',d=>out+=d);k.on('close',r)}); writeFileSync(p,src);
 const red=[...out.matchAll(/^not ok \d+ - (.*)$/gm)].map(x=>x[1].slice(0,90)); if(!c)survived++; console.log(c===124?'TIMEOUT':c?'RED ':'GREEN (survived)',m.id,'|',red.join(' ; ')); } })); console.log('survived',survived);
