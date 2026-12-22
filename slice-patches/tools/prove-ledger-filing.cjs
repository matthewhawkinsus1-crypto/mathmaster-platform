const {execFileSync}=require("child_process"); const fs=require("fs"); const [M, mergesFile, prsRe]=process.argv.slice(2);
const git=(...a)=>execFileSync("git",a,{encoding:"utf8",maxBuffer:1<<27});
const merges=Object.fromEntries(fs.readFileSync(mergesFile,"utf8").trim().split("\n").map(l=>l.split(" ")).map(([pr,m])=>[m,pr]));
let bytes=0, attr=0, n=0; const bad=[]; const perPr={};
const cache=new Map(); const addsOf=(c,rec)=>{ const k=c+rec; if(!cache.has(k)) cache.set(k,new Set(git("show","--first-parent","--format=",c,"--",rec).split("\n").filter(l=>l.startsWith("+")&&!l.startsWith("+++")).map(l=>l.slice(1).replace(/,$/,"")))); return cache.get(k); };
for (const f of fs.readdirSync("docs/plans/switch-ledger/on-main").filter(f=>new RegExp(`^pr(${prsRe})\\.json$`).test(f)).sort()) {
  const pr=f.match(/\d+/)[0]; const j=JSON.parse(fs.readFileSync("docs/plans/switch-ledger/on-main/"+f,"utf8"));
  for (const [src,entries] of Object.entries(j.files)) {
    const rec=`docs/plans/switch-ledger/${src}.json`; const live=git("show",`${M}:${rec}`).split("\n").map(l=>l.replace(/,$/,""));
    const touching=git("log","--first-parent","--reverse","--format=%H",M,"--",rec).trim().split("\n").filter(Boolean);
    for (const e of entries) { n++; const line=JSON.stringify(e);
      if (live.includes(line)) bytes++; else bad.push(`not byte-identical: ${f} ${e.key}`);
      const introducing=touching.find(c=>addsOf(c,rec).has(line));
      if (merges[introducing]===pr) { attr++; perPr[pr]=(perPr[pr]||0)+1; } else bad.push(`attribution: ${f} ${src} ${e.key} -> ${introducing&&introducing.slice(0,9)} (#${merges[introducing]})`);
    } } }
console.log("moved rows", n, "| byte-identical:", bytes, "| attributed:", attr, "| problems:", bad.length); console.log(JSON.stringify(perPr)); bad.forEach(b=>console.log("  ",b));
