/*
 * The goals screens' own check config (goalScreens.vite.config.mjs: student goals ON, Firebase replaced by a stand-in
 * the check answers) with GOAL CYCLES ON as well, for tests/browser/goalCycleJourney.mjs. The shipped switches are not
 * touched: the app's own vite.config.js reads both from the server's switches, where they are off.
 */
import { defineConfig } from 'vite';
import goalScreens from './goalScreens.vite.config.mjs';

export default defineConfig(async (env) => {
  const base = await goalScreens(env);
  return { ...base, cacheDir: `${base.cacheDir}-cycles`, define: { ...base.define, 'globalThis.__GOAL_CYCLES__': 'true' } };
});
