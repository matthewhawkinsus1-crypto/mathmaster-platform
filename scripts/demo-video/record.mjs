#!/usr/bin/env node
/*
 * node scripts/demo-video/record.mjs <shot…|all> [--takes 1,2,3]
 *
 * Needs the demo school running on 127.0.0.1:8080 (npm run demo:school [-- --production]).
 * Writes demo-video/clips/<name>-take<N>.mp4 and demo-video/clips/<name>-take<N>.json (timings).
 */
import fs from 'node:fs';
import path from 'node:path';
import { launch, stopDisplay, newContext, startRecording, makeRandom, OUT } from './lib.mjs';
import * as shots from './shots.mjs';

const args = process.argv.slice(2);
const takesArg = args.indexOf('--takes');
const takes = takesArg >= 0 ? args[takesArg + 1].split(',').map(Number) : [1, 2, 3];
const wanted = args.filter((arg, index) => !arg.startsWith('--') && args[index - 1] !== '--takes');
// Each take is a little different: its own pace and its own small jitters.
const PACE = { 1: 1.0, 2: 1.18, 3: 0.88 };

const sequences = {
  shot1: ['shot1TeacherClass', 'shot1StudentBalance', 'shot1TeacherInspect'],
  shot2: ['shot2TeacherSteps'],
  shot3teks: ['shot3TeacherTeks'],
  shot3byteks: ['shot3TeacherByTeks'],
  shot3assign: ['shot3TeacherAssign'],
  shot3staar: ['shot3StudentStaar'],
  shot4: ['shot4StudentElimination', 'shot4Student3dPlanes'],
};
const names = wanted.includes('all') ? Object.keys(sequences) : wanted;
if (!names.length) { console.error(`usage: record.mjs <${Object.keys(sequences).join('|')}|all> [--takes 1,2,3]`); process.exit(2); }

const browser = await launch();
try {
  for (const name of names) {
    for (const take of takes) {
      const random = makeRandom(1000 * take + name.length * 7);
      const context = await newContext(browser);
      const notes = {};
      const written = [];
      const clip = async (clipName, crop, page) => {
        const recording = await startRecording(page, { label: `${clipName}-take${take}`, crop });
        return {
          async stop() {
            const result = await recording.stop({ name: `${clipName}-take${take}` });
            written.push(result.file);
            fs.writeFileSync(path.join(OUT, `${clipName}-take${take}.json`), JSON.stringify({ seconds: result.seconds, source: result.source, ...notes }, null, 1));
          },
        };
      };
      try {
        const state = { context, random, pace: PACE[take] || 1, clip, notes, state: {} };
        for (const step of sequences[name]) await shots[step](state);
        console.log(`${name} take ${take}: ${written.map((file) => path.basename(file)).join(', ')}; refused outside requests: ${context.blockedRequests.length}${context.blockedRequests.length ? ` ${JSON.stringify(context.blockedRequests)}` : ''}`);
      } catch (error) {
        console.error(`${name} take ${take} FAILED: ${error.stack || error}`);
        process.exitCode = 1;
      } finally {
        await context.close().catch(() => {});
      }
    }
  }
} finally {
  await browser.close().catch(() => {});
  stopDisplay();
}
