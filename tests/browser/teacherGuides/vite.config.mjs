/*
 * The teacher-workflow harness (../teacherWorkflow/vite.config.mjs, the real
 * app with in-memory fakes) with teacher help built in, for the guide walk
 * (walk.mjs) and the help panel's checks (panel.mjs). Test only: the app's own
 * vite.config.js defines the switch from
 * src/platform/teacher/guides/teacherGuidesSwitch.js, which stays false.
 *
 * 'preview' shows every guide, checked by the owner or not, and says which.
 *
 *   npx vite --config tests/browser/teacherGuides/vite.config.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import base from '../teacherWorkflow/vite.config.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

export default {
  ...base,
  define: { ...base.define, 'globalThis.__TEACHER_GUIDES__': JSON.stringify('preview') },
  resolve: { alias: base.resolve.alias.map((entry) => (String(entry.find).includes('functions') ? { ...entry, replacement: path.join(here, 'guideFunctions.js') } : entry)) },
  cacheDir: `${base.cacheDir}-guides`,
  server: { ...base.server, port: Number(process.env.TEACHER_GUIDES_PORT || 5190) },
};
