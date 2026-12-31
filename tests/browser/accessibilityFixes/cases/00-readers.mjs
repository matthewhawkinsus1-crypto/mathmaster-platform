/* The readers themselves, on pages whose answer is known: a case is worth nothing if its reader cannot see a fault. */
const page = (body) => `<!doctype html><body style="margin:0;background:#fff">${body}</body>`;

export default [
  {
    id: 'KIT', wcag: 'n/a', says: 'the contrast, tree and live-region readers find a planted fault',
    run: ({ withPage, tree, listen, heard }) => withPage({}, async (tab) => {
      await tab.goto('about:blank');
      await tab.setContent(page(`
        <button id="faint" style="outline:3px solid rgba(26,115,232,.35)">Faint</button>
        <button id="none" style="outline:none">None</button>
        <div style="background:#1a73e8"><button id="same" style="outline:3px solid #1a73e8">Same</button></div>
        <p id="words" style="color:#767676">Words</p>
        <h4 aria-level="2">A heading</h4>
        <div id="kept" role="status"></div><div id="place"></div>`));
      const read = await tab.evaluate(() => {
        const at = (id) => document.getElementById(id); // eslint-disable-line no-undef
        return [window.a11y.ring(at('faint')), window.a11y.ring(at('none')), window.a11y.ring(at('same')), window.a11y.words(at('words'))]; // eslint-disable-line no-undef
      });
      const heading = (await tree(tab)).find((node) => node.role === 'heading');
      await listen(tab);
      await tab.evaluate(() => {
        document.getElementById('kept').textContent = 'Kept'; // eslint-disable-line no-undef
        document.getElementById('place').innerHTML = '<div role="status">Arrived with its words</div>'; // eslint-disable-line no-undef
      });
      await tab.waitForTimeout(50);
      const said = await heard(tab);
      const ok = Math.abs(read[0] - 1.62) < 0.02 && read[1] === 1 && read[2] === 1 && Math.abs(read[3] - 4.54) < 0.02
        && heading?.name === 'A heading' && heading.level === 2 && said.join() === 'Kept';
      return [ok, `rings ${read.slice(0, 3).join(', ')}; words ${read[3]}; heading level ${heading?.level}; heard "${said.join(', ')}"`];
    }),
  },
];
