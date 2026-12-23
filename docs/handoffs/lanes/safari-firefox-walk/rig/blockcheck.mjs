// The block, shown to hold in this engine on a blank local page. Exit 1 if anything gets through or nothing is logged.
import fs from 'node:fs'; import { chromium, engineName } from './engine.mjs';
const log = process.env.REQUEST_LOG; if (log) fs.rmSync(log, { force: true });
const b = await chromium.launch(); const p = await b.newPage(); await p.goto('http://127.0.0.1:5420/mathmaster-icon.svg'); let through = 0; const hosts = ['identitytoolkit.googleapis.com', 'firestore.googleapis.com', 'securetoken.googleapis.com', 'firebasestorage.googleapis.com', 'apis.google.com', 'us-central1-none.cloudfunctions.net'];
for (const h of hosts) if (await p.evaluate((u) => fetch(u, { mode: 'no-cors' }).then(() => true, () => false), `https://${h}/`)) { through += 1; console.log('REACHED', h); }
const logged = log && fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').length : 0; console.log(`${engineName} ${b.version()}: ${hosts.length - through} of ${hosts.length} refused, ${logged} logged, online ${await p.evaluate(() => navigator.onLine)}`); await b.close(); process.exit(through || logged < hosts.length ? 1 : 0);
