// node records.mjs <tree> <out.json|-> [grep]: hash of every made-up school's records, at a fixed clock
import crypto from 'node:crypto'; import fs from 'node:fs';
const tree=process.argv[2], S=process.argv[3]; globalThis.window={location:{search:S}};
const now=Date.parse('2026-12-16T17:00:00Z'); const RD=Date; globalThis.Date=new Proxy(RD,{construct:(t,a,n)=>Reflect.construct(t,a.length?a:[now],n),get:(t,k)=>k==='now'?()=>now:Reflect.get(t,k)}); let r=1; Math.random=()=>((r=r*16807%2147483647)/2147483647);
const {buildTeacherWorkflowFixture:b}=await import(tree+'/tests/browser/teacherWorkflow/fixture.js');
const f=b({now,Timestamp:{fromMillis:ms=>({__ts:ms,toMillis:()=>ms})},params:new URLSearchParams(S)});
const seen=new WeakSet; const j=JSON.stringify(f);
console.log(crypto.createHash('sha256').update(j).digest('hex'),Object.keys(f).length,j.length,S||'(plain)');
if(process.argv[4]) fs.writeFileSync(process.argv[4],JSON.stringify(f,null,1));
