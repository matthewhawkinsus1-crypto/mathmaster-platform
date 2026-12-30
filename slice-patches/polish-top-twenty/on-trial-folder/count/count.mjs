// The JS and CSS a page really fetches, gzip, a second and a half after its heading and 30 s after opening. Runs only through the sealed rig's in.sh.
//   BUILDS='before=<dir>,after=<dir>' RIG_ENGINE=<rig>/engine.mjs TREE=<checkout> bash <rig>/in.sh node count.mjs
// Each <dir>: OUT_DIR=<dir> SOURCEMAP=off npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs
const { chromium } = await import(process.env.RIG_ENGINE);
import { spawn } from 'node:child_process'; import { readFileSync, existsSync } from 'node:fs'; import path from 'node:path'; import { gzipSync } from 'node:zlib';
const tree=process.env.TREE; const builds=process.env.BUILDS.split(',').map((one,at)=>[...one.split('='),5611+at]);
const kids = builds.map(([,d,p]) => spawn('node',[tree+'/scripts/serve-static-spa.mjs',d,String(p)],{stdio:'inherit',cwd:tree}));
await new Promise((r)=>setTimeout(r,2500));
const b = await chromium.launch(); const pages=[['sign-in','?reset=1&signedOut=1'],['student Home','?reset=1&as=student'],['teacher Home, usual view','?reset=1'],['teacher Home, new view','?reset=1',1]];
const out={};
for (const [name,q,nv] of pages) for (const [label,dir,port] of builds) {
  const c = await b.newContext({viewport:{width:1366,height:768}}); if (nv) await c.addInitScript(()=>{try{localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid','on')}catch{}});
  const p = await c.newPage(); const got=new Set(); let err=0; p.on('pageerror',()=>err++);
  p.on('requestfinished',(r)=>{const u=new URL(r.url()); if(Number(u.port)===port && /\.(js|css)$/.test(u.pathname)) got.add(u.pathname)});
  const size=()=>[...got].reduce((n,f)=>{const file=path.join(dir,decodeURIComponent(f)); return existsSync(file)?n+gzipSync(readFileSync(file),{level:9}).length:n},0);
  const t0=Date.now(); await p.goto('http://127.0.0.1:'+port+'/tests/browser/teacherWorkflow/index.html'+q,{waitUntil:'load'});
  await p.locator('h1,h2').first().waitFor({timeout:20000}); await p.waitForTimeout(1500); const early=[size(),got.size]; await p.waitForTimeout(Math.max(0,30000-(Date.now()-t0)));
  const head=(await p.locator('h1,h2').first().innerText()).slice(0,40); const nav=await p.locator('.tn-tabs, nav[aria-label="Teacher places"]').count();
  out[name+label]=new Set([...got].map((f)=>path.basename(f).replace(/-[\w-]{8}\./,'.')));
  console.log(name,'|',label,'| 1.5s after heading',...early,'| 30 s',size(),got.size,'| heading:',head,'| newview',nav,'errors',err);
  if(label!=='before'){const A=out[name+'before'],B=out[name+label];console.log('    more:',[...B].filter(x=>!A.has(x)).join(' ')||'-',' fewer:',[...A].filter(x=>!B.has(x)).join(' ')||'-')}
  await c.close();
}
await b.close(); kids.forEach((k)=>k.kill());
