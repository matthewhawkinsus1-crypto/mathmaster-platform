// Playwright for this repository's own browser drivers (PLAYWRIGHT_MODULE=<this file>), with every outside host cut off:
// no proxy, and no host but this machine is found. It refuses to hand the browser over until real hosts are refused.
import { guard } from './block.mjs';

const real = await import('/opt/node22/lib/node_modules/playwright/index.mjs');
const CUT = ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE localhost'];
const HOSTS = ['https://identitytoolkit.googleapis.com/v1/projects', 'https://firestore.googleapis.com/v1/projects/none', 'https://us-central1-none.cloudfunctions.net/none'];
export const chromium = {
  launch: async (options = {}) => {
    const browser = await real.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', ...options, args: [...(options.args || []), ...CUT] });
    const page = await browser.newPage();
    for (const host of HOSTS) if (await page.evaluate((url) => fetch(url, { mode: 'no-cors' }).then(() => true, () => false), host)) { await browser.close(); throw new Error(`${host} was reached: nothing is run`); }
    await page.close();
    console.log(`block seen working: ${HOSTS.length} of ${HOSTS.length} real hosts refused`);
    // And each page's requests to any other host are aborted and written down (block.mjs).
    const open = browser.newContext.bind(browser);
    browser.newContext = async (...given) => { const context = await open(...given); await guard(context, process.env.BLOCK_LOG || '/tmp/polish-top-twenty-blocked.jsonl'); return context; };
    return browser;
  },
};
export default { ...real, chromium };
