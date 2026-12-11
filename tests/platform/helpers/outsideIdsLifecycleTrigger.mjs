// WHEN THE OUTSIDE-IDS LIFECYCLE CHECKS MUST PASS (design O8,
// docs/plans/2026-12-10-outside-ids-lookup-design.md). Pure: it reads the
// backend's source files and the store's switch, and decides.
//
// The checks are ON when another backend file calls the store's write
// (`linkOutsideId`), or the lookup switch (functions/lib/outsideIdStore.js
// OUTSIDE_ID_SWITCHES.lookup) is on. The trigger was narrowed by the lead on
// 2026-12-11: the store itself names the collection ahead of any caller.
// Used by tests/platform/outsideIdsLifecycle.test.mjs (the trigger) and
// tests/integration/outsideIds/outsideIdsLifecycle.test.mjs (the two runs).

import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './sourceContract.mjs';

const require = createRequire(import.meta.url);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const OUTSIDE_ID_STORE_FILE = 'functions/lib/outsideIdStore.js';

/** The backend files, as written, comments left out. */
export const backendSources = (root = repo) => Object.fromEntries(['functions', 'functions/lib', 'functions/shared']
  .flatMap((directory) => readdirSync(path.join(root, directory)).filter((name) => /\.(?:js|mjs|cjs)$/.test(name)).map((name) => `${directory}/${name}`))
  .map((file) => [file, executableSource(readFileSync(path.join(root, file), 'utf8'))]));

/** Whether the lifecycle checks must pass. Answers { on, why, callers }. */
export const lifecycleTrigger = ({ sources, switches }) => {
  const callers = Object.entries(sources)
    .filter(([file, source]) => file !== OUTSIDE_ID_STORE_FILE && /\blinkOutsideId\s*\(/.test(source))
    .map(([file]) => file)
    .sort();
  const why = [];
  if (callers.length) why.push(`the store's write is called by ${callers.join(', ')}`);
  if (switches?.lookup === true) why.push('the lookup switch is on');
  return { on: why.length > 0, why, callers };
};

/**
 * The trigger as this checkout has it. OUTSIDE_IDS_LIFECYCLE_FORCE_ON=1 forces
 * it on: a test-only override, so that the emulator run can show, today, that
 * the checks are red for the reason they exist.
 */
export const currentLifecycleTrigger = (environment = process.env) => {
  const found = lifecycleTrigger({ sources: backendSources(), switches: require(`../../../${OUTSIDE_ID_STORE_FILE}`).OUTSIDE_ID_SWITCHES });
  if (environment.OUTSIDE_IDS_LIFECYCLE_FORCE_ON === '1') return { ...found, on: true, why: [...found.why, 'forced on (OUTSIDE_IDS_LIFECYCLE_FORCE_ON=1, a test-only override)'] };
  return found;
};
