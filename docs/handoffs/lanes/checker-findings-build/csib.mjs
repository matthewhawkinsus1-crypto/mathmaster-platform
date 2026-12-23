// The rewritten one-letter inequality reader against main's own text of it.
import fs from 'node:fs';const [A,B]=[process.argv[2],process.argv[3]];
const load=async(root,tag)=>{const p=`${root}/functions/shared/answerEquivalence.mjs`;const q=`${root}/functions/shared/__csi_${tag}.mjs`;fs.writeFileSync(q,fs.readFileSync(p,'utf8')+'\nexport const __csi = canonicalSimpleInequality;\n');try{return (await import(q)).__csi;}finally{fs.unlinkSync(q);}};
const a=await load(A,'a'),b=await load(B,'b');
let state=7;const rnd=(n)=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n;};const pick=(l)=>l[rnd(l.length)];
const T=['x','y','V(t)','f(x)','m','xy','2x','1x','4','-3','2.5','-0.5','.5','5.','1/2','\\frac{1}{2}','','(x)','(4)','x+1','∞','1,250','x(2)','V(tt)','+4','--4','X'];const O=['<','>','<=','>=','≤','≥','\\le ','\\ge ','\\leq','\\lt ','=','!=','=<','<<','≠',' < ',' >= '];
let n=0,read=0,diff=0,comma=0;const check=(v)=>{n++;const bare=(r)=>r&&{...r,constraints:r.constraints.map(({side,...c})=>c)};const p=JSON.stringify(bare(a(v))),q=JSON.stringify(b(v));if(p!=='null')read++;if(p!==q){if(/\d,\d{3}/.test(v)){comma++;return;}diff++;if(diff<9)console.log(JSON.stringify(v),p,q);}};
for(const x of T)for(const o of O)for(const y of T){check(x+o+y);check(`(${x+o+y})`);}
for(let i=0;i<200000;i++)check(pick(T)+pick(O)+pick(T)+pick(O)+pick(T)+(rnd(6)?'':pick(O)+pick(T)));
for(let i=0;i<4;i++)for(const l of fs.readFileSync(`${process.env.D}/m${i}.jsonl`,'utf8').split('\n'))if(l){const r=JSON.parse(l);if(/[<>≤≥]|\\[lg]/.test(r[7]))check(r[7]);}
console.log({compared:n,readAsAnInequality:read,different:diff,differentByTheComma:comma});
