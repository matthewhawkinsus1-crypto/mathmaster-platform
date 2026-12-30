// Shows that only the spelling moved in what `assignmentAverageSecureAtMost.test.mjs` fingerprints.
//   node fingerprint-proof.mjs <checkout before the pair> <checkout after the pair>   (each with node_modules)
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const words = async (dir) => {
  const load = (path) => import(pathToFileURL(resolve(dir, path)).href);
  const f = await load('tests/platform/fixtures/masteryTwoRecordStudents.mjs');
  const readers = await f.loadTwoRecordReaders(load);
  return f.twoRecordStudents().map((spec) => {
    const made = f.makeStudent(readers, spec);
    return JSON.stringify([made.serverProfiles, f.readersSay(readers, made)]);
  }).join('');
};
const sha = (text) => createHash('sha256').update(text).digest('hex');
const [before, after] = [await words(process.argv[2]), await words(process.argv[3])];
const sentences = {};
for (const [found] of before.matchAll(/"[^"]*practis[^"]*"/gi)) sentences[found] = (sentences[found] || 0) + 1;
const same = before.replace(/(practi)s(e|ing)/gi, '$1c$2') === after;
console.log({ before: sha(before), after: sha(after), sentences, 'before, with only the spelling changed, is after': same });
process.exit(same ? 0 : 1);
