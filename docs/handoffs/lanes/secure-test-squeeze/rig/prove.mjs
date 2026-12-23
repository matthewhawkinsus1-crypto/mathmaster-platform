// Before any page of the app: a real Firebase host refused from a page (handler and host rules) and from Node.
import fs from 'node:fs';
import { openLocalOnly } from './localOnly.mjs';
const log = process.env.REQUEST_LOG || '/tmp/local-rig-proof.jsonl'; fs.writeFileSync(log, '');
const HOSTS = ['https://firestore.googleapis.com/', 'https://identitytoolkit.googleapis.com/v1/projects', 'https://securetoken.googleapis.com/v1/token', 'https://us-central1-none.cloudfunctions.net/none', 'https://firebasestorage.googleapis.com/v0/b'];
let through = 0;
for (const url of HOSTS) { const got = await fetch(url).then(() => 'REACHED', (e) => `refused (${e.cause?.code || e.message})`); if (got === 'REACHED') through += 1; console.log('node', got, url); }
const rig = await openLocalOnly({ log });
const page = await rig.newPage();
for (const url of HOSTS) { const got = await page.evaluate((u) => fetch(u, { mode: 'no-cors' }).then(() => 'REACHED', (e) => `refused (${e.message})`), url); if (got === 'REACHED') through += 1; console.log('page', got, url); }
await rig.close();
console.log(through ? 'BLOCK FAILED' : 'block holds');
process.exit(through ? 1 : 0);
