p='tests/browser/teacherWorkflow/stepAlgebraOperandDraftJourneys.mjs'; t=open(p).read()
a="  await context.addInitScript(installOperandWatch);"; assert t.count(a)==1
t=t.replace(a,a+"""
  await context.addInitScript(() => { window.__sh = []; let was = ''; let sizes = new Map();
    const step = () => { const b = [...document.querySelectorAll('button')].find((x) => /Divide by/.test(x.getAttribute('aria-label') || '')); 
      if (b) { const top = Math.round(b.getBoundingClientRect().top); const now = new Map(); document.querySelectorAll('#root *').forEach((e) => { const r = e.getBoundingClientRect(); if (r.height && r.top < 460) now.set(e, Math.round(r.height)); });
        if (String(top) !== was) { const grew = []; now.forEach((h, e) => { const o = sizes.get(e); if (o === undefined || o !== h) grew.push(`${e.tagName}.${String(e.className?.baseVal ?? e.className).slice(0, 50)}${[...e.attributes].filter((x) => /^data-/.test(x.name)).map((x) => `[${x.name}]`).slice(0, 2).join('')} ${o ?? 'new'}>${h}`); });
          window.__sh.push([Math.round(performance.now()), `top ${was} to ${top} scrollY ${Math.round(scrollY)}`, was ? grew.slice(0, 30) : []]); was = String(top); } sizes = now; }
      requestAnimationFrame(step); }; requestAnimationFrame(step); });""")
a="  const after = await board(page);"; assert t.count(a)==1
t=t.replace(a,"  console.log('SH', await page.evaluate(() => JSON.stringify(window.__sh, null, 1)));\n"+a)
open('tests/browser/teacherWorkflow/zz-op.mjs','w').write(t)
