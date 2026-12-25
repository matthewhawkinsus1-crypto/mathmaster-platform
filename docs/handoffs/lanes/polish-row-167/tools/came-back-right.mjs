const { chromium } = await import(process.env.PLAYWRIGHT_MODULE); const b=await chromium.launch({args:['--no-sandbox']});
const lum=(c)=>c.match(/[\d.]+/g).slice(0,3).map(v=>(v/=255)<=0.03928?v/12.92:((v+0.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[0.2126,0.7152,0.0722][i],0);
for (const theme of ['light','dark']) for (const st of ['correct','expired']) {
  const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,colorScheme:theme}); const p=await c.newPage();
  await p.route('**/feedbackTeachesMain.jsx*',async r=>{const a=await r.fetch();let t=await a.text();const n=t.replace(/status:\s*(['"])expired\1/,`status: "${st}"`);if(n===t&&st!=='expired')console.log('FAIL nothing swapped');await r.fulfill({response:a,body:n});});
  await p.goto(`${process.env.O}/tests/browser/feedbackTeaches.html?q=multi&role=practice&closed=1&run=g${theme}${st}`,{waitUntil:'networkidle'}); await p.evaluate(t=>{document.documentElement.dataset.theme=t},theme); await p.waitForTimeout(700);
  const e=p.locator('.mathmaster-closed-verdict'); if(!await e.count()){console.log('FAIL',theme,st,'no chip');continue;}
  const s=await e.evaluate(x=>{const g=getComputedStyle(x),r=x.getBoundingClientRect();return{t:x.textContent,c:g.color,b:g.backgroundColor,e:g.borderColor,top:r.top}}); const [x,y]=[lum(s.c),lum(s.b)].sort((q,w)=>w-q); console.log('ok',theme,st,JSON.stringify(s),((x+.05)/(y+.05)).toFixed(2)); await p.screenshot({path:`${process.env.OUT}/green-${theme}-${st}.png`}); await c.close(); }
await b.close();
