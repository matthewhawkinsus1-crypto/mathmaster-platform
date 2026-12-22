// TOGETHER TESTER: one of the repository's own lessons as the Library's copy, stored exactly as Pre-Flight stores it.
import path from 'node:path'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { createServer } from 'vite';
import { db } from '../../../docs/handoffs/lanes/review-student-chromebook-day/rig/work.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const putInLibrary = async (file, { id = 'a-library', toolPolicy = null } = {}) => {
  const server = await createServer({ root: ROOT, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true } });
  try {
    const load = (one) => server.ssrLoadModule(one);
    const { parseAssignmentBlueprintText } = await load('/src/assignmentBlueprint.js');
    const { buildPreflightReviewedAssignmentV5 } = await load('/src/components/teacher/preflightV5Review.js');
    const { canonicalV5PersistencePatch } = await load('/src/platform/contract/storedAssignmentV5.js');
    const parsed = parseAssignmentBlueprintText(readFileSync(path.join(ROOT, file), 'utf8'));
    const stored = canonicalV5PersistencePatch(buildPreflightReviewedAssignmentV5(parsed.assignmentV5, {}));
    if (toolPolicy) stored.toolPolicy = { ...stored.toolPolicy, ...toolPolicy };
    const base = (await db.doc(`assignments/${id}`).get()).data() || {};
    const { questions: _dropped, ...rest } = base;
    await db.doc(`assignments/${id}`).set(JSON.parse(JSON.stringify({ ...stored, classIds: [], classPeriods: [], status: rest.status ?? 'published' })));
    return stored.title;
  } finally { await server.close(); }
};
