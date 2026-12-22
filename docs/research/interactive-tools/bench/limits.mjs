/* node limits.mjs: how many WebGL drawings one page may hold, and what a page sees when WebGL is switched off. */
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
for (const args of [[], ['--disable-3d-apis'], ['--disable-gpu', '--disable-software-rasterizer']]) {
  const b = await chromium.launch({ channel: 'chromium', args }); const p = await b.newPage();
  console.log(JSON.stringify(args), JSON.stringify(await p.evaluate(async () => {
    const all = Array.from({ length: 24 }, () => { const c = document.createElement('canvas'); c.width = c.height = 64; const s = { lost: false, gl: null }; c.addEventListener('webglcontextlost', () => { s.lost = true; }); s.gl = c.getContext('webgl2'); return s; });
    await new Promise((r) => setTimeout(r, 500));
    const c2 = document.createElement('canvas').getContext('2d');
    return { asked: 24, given: all.filter((s) => s.gl).length, stillAlive: all.filter((s) => s.gl && !s.gl.isContextLost()).length, firstLost: all[0].lost, canvas2d: Boolean(c2) };
  }))); await b.close();
}
