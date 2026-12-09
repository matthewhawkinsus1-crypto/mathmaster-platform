// A BROWSER EXTENSION FOR ONE DISTRICT, FROM ITS PROFILE.
//
// The checked-in extensions (extensions/<name>/) are written for the current
// district: its gradebook address is in the manifest (Chrome needs it there)
// and its name is in the wording a teacher reads. This turns one of them into
// the same extension for another district, without changing a checked-in
// file:
//
//   - everywhere, the reference district's gradebook and messaging addresses
//     and time zone become the target district's;
//   - in what a teacher reads and Chrome loads (code, HTML, the manifest), the
//     reference district's name becomes the target's;
//   - in comments, which record where and when a page was observed, the
//     reference district's name becomes "the reference district": the
//     observation was not made on the target's system, and must not say so.
//
// Built for the reference district itself it changes nothing: every file comes
// out byte for byte as it went in. Built for another, the result is checked
// before it is returned: if anything of the reference district is left, or the
// target has no connector the extension needs, it throws and nothing is
// written.
//
// PROVISIONAL (docs/plans/2026-12-08-district-platform-priorities.md):
//   - the word used for a district in wording is its profile name without the
//     words every district name shares ("ISD", "School District");
//   - README files are left out of a built extension (Chrome does not load
//     them, and they describe the reference district's setup).
//
// Pure: files in, files out. scripts/build-district-extension.mjs reads and
// writes the disk.

/** Which connectors each checked-in extension drives. A district without one of them has no use for that extension. */
export const EXTENSION_CONNECTORS = Object.freeze({
  mathmaster: Object.freeze({ gradebook: 'frontline-teams', messaging: 'schoolstatus' }),
  'teams-sync': Object.freeze({ gradebook: 'frontline-teams' }),
  'schoolstatus-messages': Object.freeze({ messaging: 'schoolstatus' }),
});
export const EXTENSION_NAMES = Object.freeze(Object.keys(EXTENSION_CONNECTORS));

const SHARED_NAME_WORDS = /^(?:isd|cisd|usd|sd|independent|consolidated|unified|public|school|schools|district|of|the)$/i;
const TEXT_FILE = /\.(?:js|mjs|cjs|json|html|css|txt)$/;
const HAS_LINE_COMMENTS = /\.(?:js|mjs|cjs|css)$/;
const LEFT_OUT = /\.md$/i;
const REFERENCE_WORDS = 'the reference district';

export class DistrictExtensionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DistrictExtensionError';
  }
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The word a district goes by in wording: its profile's `shortName`. A
 * profile without one falls back to its name without the words every
 * district name shares.
 */
export const districtWord = (profile) => String(profile?.shortName ?? '').trim()
  || String(profile?.name ?? '').split(/\s+/).filter((word) => word && !SHARED_NAME_WORDS.test(word)).join(' ');

const hostOf = (origin) => String(origin ?? '').replace(/^https?:\/\//, '').replace(/\/.*$/, '');

/**
 * What marks text as written for a district: the word it goes by, its id, and
 * the addresses that carry that word. An address every customer of a vendor
 * shares (a messaging service's one address) marks no district.
 */
export const districtMarks = (profile) => {
  const word = districtWord(profile);
  const letters = (text) => String(text).toLowerCase().replace(/[^a-z0-9]/g, '');
  const hosts = ['identity', 'rostering', 'gradebook', 'messaging', 'lms', 'lockdown'].map((slot) => hostOf(profile?.[slot]?.origin)).filter((host) => host && letters(word) && letters(host).includes(letters(word)));
  return [...new Set([...hosts, word, String(profile?.id ?? '')].filter(Boolean))];
};

const isCommentLine = (line) => /^\s*(?:\/\/|\/\*|\*)/.test(line);

/** One file's text for the target district. */
export const rewriteForDistrict = (path, text, { reference, target }) => {
  let out = String(text);
  const swap = (from, to) => {
    if (from && to && from !== to) out = out.split(from).join(to);
  };
  swap(hostOf(reference.gradebook?.origin), hostOf(target.gradebook?.origin));
  swap(hostOf(reference.messaging?.origin), hostOf(target.messaging?.origin));
  swap(reference.settings?.timeZone, target.settings?.timeZone);

  const from = districtWord(reference);
  const to = districtWord(target);
  if (from && to && from !== to) {
    const named = new RegExp(escape(from), 'g');
    out = out.split('\n').map((line) => line.replace(named, HAS_LINE_COMMENTS.test(path) && isCommentLine(line) ? REFERENCE_WORDS : to)).join('\n');
  }
  return out;
};

/**
 * Build one extension for a district.
 *
 *   extension  one of EXTENSION_NAMES
 *   files      Map(relative path -> Buffer or string): the checked-in extension
 *   reference  the profile the checked-in files were written for
 *   target     the profile to build for
 *
 * Answers Map(relative path -> Buffer). Throws DistrictExtensionError when the
 * target cannot use the extension, or when the result still carries the
 * reference district.
 */
export const buildDistrictExtension = ({ extension, files, reference, target }) => {
  const needs = EXTENSION_CONNECTORS[extension];
  if (!needs) throw new DistrictExtensionError(`There is no extension "${extension}". Choose one of: ${EXTENSION_NAMES.join(', ')}.`);
  if (!reference?.id || !target?.id) throw new DistrictExtensionError('Both the reference and the target district profile are needed.');
  Object.entries(needs).forEach(([slot, adapter]) => {
    const has = target[slot]?.adapter ?? 'none';
    if (has !== adapter) throw new DistrictExtensionError(`The ${extension} extension drives the ${adapter} ${slot} connector, and ${target.id} has ${has === 'none' ? `no ${slot} connector` : `"${has}"`}: there is nothing to build.`);
    if (!/^https:\/\/[a-z0-9.-]+$/.test(String(target[slot]?.origin ?? ''))) throw new DistrictExtensionError(`${target.id} has no https address for its ${slot} connector: Chrome needs it in the manifest.`);
  });
  if (!(files instanceof Map) || !files.has('manifest.json')) throw new DistrictExtensionError('The extension\'s files, with its manifest.json, are needed.');

  const same = reference.id === target.id;
  const built = new Map();
  [...files.keys()].sort().forEach((path) => {
    if (LEFT_OUT.test(path)) return;
    const bytes = Buffer.isBuffer(files.get(path)) ? files.get(path) : Buffer.from(String(files.get(path)), 'utf8');
    built.set(path, same || !TEXT_FILE.test(path) ? bytes : Buffer.from(rewriteForDistrict(path, bytes.toString('utf8'), { reference, target }), 'utf8'));
  });
  if (same) return built;

  // Fail closed: nothing of the reference district may be left.
  const marks = districtMarks(reference).filter((mark) => !districtMarks(target).includes(mark));
  const left = [];
  built.forEach((bytes, path) => {
    if (!TEXT_FILE.test(path)) return;
    const text = bytes.toString('utf8').toLowerCase();
    marks.filter((mark) => text.includes(mark.toLowerCase())).forEach((mark) => left.push(`${path} still says "${mark}"`));
  });
  if (left.length) throw new DistrictExtensionError(`The built extension still carries the reference district:\n  ${left.join('\n  ')}`);
  try {
    JSON.parse(built.get('manifest.json').toString('utf8'));
  } catch {
    throw new DistrictExtensionError('The built manifest.json is not valid JSON.');
  }
  return built;
};
