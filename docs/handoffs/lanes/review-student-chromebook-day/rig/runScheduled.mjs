// Runs one of the product's scheduled handlers against the emulator, as the scheduler would.
//   node runScheduled.mjs <exported function name>
import { createRequire } from 'node:module';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'; process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
process.env.GCLOUD_PROJECT = 'demo-chromebook-day'; process.env.GOOGLE_CLOUD_PROJECT = 'demo-chromebook-day';
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: 'demo-chromebook-day' });
const require = createRequire(new URL('../../../../../functions/package.json', import.meta.url));
const fns = require('./platformEntry.js');
const fn = fns[process.argv[2]];
if (!fn) { console.log(Object.keys(fns).filter((k) => fns[k].__endpoint?.scheduleTrigger).join('\n')); process.exit(1); }
await fn.run({ scheduleTime: new Date().toISOString(), jobName: 'lane' }); console.log('ran'); process.exit(0);
