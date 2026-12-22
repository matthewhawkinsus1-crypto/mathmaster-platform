/*
 * The places lane's time-to-home.mjs (6bbfe2266) with one more moment, `work`: the first piece of work a student can start
 * ("Unit 4 Test") is on screen. `name` waits for a Recovery that today's Home shows early only as an old line in "What changed".
 * Its second build is the harness's production config with globalThis.__NEW_STUDENT_VIEW__ defined as 'true'. RAW=<file> keeps every run.
 *
 * Time until the student's Home is drawn, today against new. From the repository root, on a quiet machine:
 *
 *   SOURCEMAP=off OUT_DIR=/tmp/h/today npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs
 *   SOURCEMAP=off OUT_DIR=/tmp/h/new npx vite build --config slice-patches/time-to-home.config.mjs
 *   node slice-patches/time-to-home.mjs today=/tmp/h/today,new=/tmp/h/new 9 cpu      (PHONE=1 for 390 wide; cpu,net adds 5 Mbps and 60 ms)
 *
 * A name that starts with "new" opens the new view. The first run of each is thrown away. Processor slowed four times.
 * name: the first assignment is on screen. counts: "Second chances" is, the last part. frame: the menu is. opening: the waiting screen.
 */
import {createRequire} from 'node:module';
import http from 'node:http';import {readFileSync,existsSync,statSync,writeFileSync} from 'node:fs';import {gzipSync} from 'node:zlib';import {extname} from 'node:path';
import { newSchoolContext } from '../tests/browser/teacherWorkflow/schoolClock.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
const cache=new Map();const serve=(dir)=>new Promise(r=>{const s=http.createServer((q,a)=>{let f=dir+decodeURIComponent(q.url.split('?')[0]);if(!existsSync(f)||!statSync(f).isFile())f=dir+'/tests/browser/teacherWorkflow/index.html';let b=cache.get(f);if(!b){const raw=readFileSync(f);b=extname(f)==='.woff2'?{b:raw}:{b:gzipSync(raw,{level:9}),z:1};cache.set(f,b)}a.writeHead(200,{'content-type':T[extname(f)]||'application/octet-stream',...(b.z?{'content-encoding':'gzip'}:{})});a.end(b.b)});s.listen(0,'127.0.0.1',()=>r(s))});
const D=process.argv[2].split(',').map(x=>x.split('='));const RUNS=+process.argv[3]||3;const NET={cpu:null,net:{offline:false,latency:60,downloadThroughput:5e6/8,uploadThroughput:1e6/8}};
const browser=await chromium.launch();const servers={};for(const[k,d]of D)servers[k]=await serve(d);
const out={};
for(const net of (process.argv[4]||'cpu,net').split(','))for(let i=0;i<=RUNS;i++)for(const [k] of D){
 const c=await newSchoolContext(browser,process.env.PHONE?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3}:{viewport:{width:1366,height:768}});const p=await c.newPage();
 await p.route(/^(?!http:\/\/127)/,r=>r.request().url().startsWith('data:')||r.request().url().startsWith('blob:')?r.continue():r.abort());
 const cdp=await c.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});if(NET[net])await cdp.send('Network.emulateNetworkConditions',NET[net]);
 await p.addInitScript(()=>{const t=window.__t={};const M={h1:()=>[...document.querySelectorAll('h1')].some(e=>e.checkVisibility()),frame:()=>document.querySelector('.sv-rail,.sv-bar'),opening:()=>/Opening Home|Loading/.test(document.body?.innerText||''),name:()=>(document.body?.innerText||'').includes('Linear Relationships — DOL Recovery Check'),button:()=>[...document.querySelectorAll('button')].some(e=>/^Open Recovery\b/.test(e.innerText.trim())&&e.checkVisibility()),work:()=>/Unit 4 Test — Linear Functions/.test(document.body?.innerText||''),counts:()=>/Second chances/.test(document.body?.innerText||'')};const see=()=>{for(const k in M)if(!t[k]&&M[k]())t[k]=Math.round(performance.now());requestAnimationFrame(see)};requestAnimationFrame(see)});
 const url=`http://127.0.0.1:${servers[k].address().port}/?reset=1&as=student&studentId=910975&recovery=p0&innerScreens=1${k.startsWith('new')?'&studentView=new':''}`;
 await p.goto(url,{waitUntil:'commit'});
 await p.waitForFunction(()=>window.__t.name&&window.__t.counts,null,{timeout:60000});await p.waitForTimeout(1500);const t=await p.evaluate(()=>window.__t);if(i>0)(out[net+' '+k]??=[]).push(t);await c.close();}
for(const[k,a]of Object.entries(out)){const md=x=>{const v=a.map(t=>t[x]||0).sort((p,q)=>p-q);return v[v.length>>1]};console.log(k.padEnd(14),['work','frame','opening','name','counts'].map(x=>x+' '+md(x)+' ['+a.map(t=>t[x]||'-').join(' ')+']').join('  '))}
writeFileSync(process.env.RAW||"/dev/null",JSON.stringify(out));await browser.close();process.exit(0)
