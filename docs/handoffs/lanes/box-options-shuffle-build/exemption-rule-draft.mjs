// The exemption rule of the design, as a draft, run over the output of count-boxes.mjs --json=FILE.
//   node exemption-rule-draft.mjs FILE OUT.tsv
import fs from 'fs';const b=JSON.parse(fs.readFileSync(process.argv[2]));
const n=s=>s.toLowerCase().trim().replace(/[.$]+$/,'').replace(/\s+/g,' ');
const WORD=new Set(['yes','no','true','false']);const REL=new Set(['<','≤','>','≥','=','≠']);
const CLOSE=/^(all|none|any|both|neither) of (the above|these|them|those)$|^(both|neither)( [a-z]+)?$/;
const cnt=s=>{const m=n(s).match(/^(?:exactly )?(no|zero|one|two|three|infinitely many)\b/);return m?{no:0,zero:0,one:1,two:2,three:3,'infinitely many':99}[m[1]]:null};
const kind=o=>{const l=o.map(n);
 if(l.every(x=>WORD.has(x)))return 'yes/no';
 if(l.length===2&&l[1].replace(/^not (a |an )?/,'')===l[0]&&l[1]!==l[0])return 'X / not X';
 if(l.every(x=>REL.has(x)))return 'relation symbols';
 if(l.every(x=>/^[a-z]$/.test(x))&&[...l].sort().join()===l.join())return 'letters a-z';
 const c=o.map(cnt);if(c.length>2&&c.every((v,i)=>v!==null&&(i===0||v>c[i-1])))return 'count scale';
 if(l.some(x=>CLOSE.test(x)))return 'closing option';
 return 'shuffle'};
const m={};for(const x of b){const k=kind(x.options);(m[k]??={});m[k][x.bank]=(m[k][x.bank]||0)+1;(m[k].places??={})[x.places]=(m[k].places[x.places]||0)+1;(m[k].fam??=new Set()).add(x.id)}
for(const k in m){m[k].fam=m[k].fam.size}
console.log(JSON.stringify(Object.fromEntries(Object.entries(m).map(([k,v])=>[k,{boxes:b.filter(x=>kind(x.options)===k).length,families:v.fam}]))));
// Every exempt box, one line per family and box: rule, bank, family, box, versions, options.
const rows=new Map();for(const x of b){const k=kind(x.options);if(k==='shuffle')continue;const r=[k,x.bank,x.id,x.box,x.options.join(' | ')].join('\t');rows.set(r,(rows.get(r)||0)+1)}
fs.writeFileSync(process.argv[3],'rule\tbank\tfamily\tbox\toptions\tversions\n'+[...rows].sort().map(([r,n])=>r+'\t'+n).join('\n')+'\n');
