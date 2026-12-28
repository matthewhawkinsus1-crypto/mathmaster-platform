// EVERY OUTSIDE SERVICE THE PROGRAM NAMES, FOUND BY READING THE CODE.
//
// A district's privacy agreement asks for the list of outside services that
// receive its data (docs/commercial/subprocessors-and-data-flows.md). A list
// kept by hand goes stale the day someone adds a `fetch`. This module reads
// the program files, finds every outside address, SDK and extension host
// permission they name, and sorts each into a service from the catalogue
// below. An address no catalogue entry claims is UNCLASSIFIED, and
// tests/platform/outboundServices.test.mjs fails until someone says what it
// is: an outside service cannot be added without being written down.
//
// READ-ONLY. Nothing here writes a file, opens a network connection or
// imports program code that does. It reads text.
//
// WHAT IT CANNOT KNOW: what data goes to a service. That is read by a person
// and written, with file and line, in the document above. This module only
// guarantees the document's list of services is complete.
//
// No district is named here (tests/platform/districtNameGuard.test.mjs). A
// district's own systems (its gradebook, its messaging system) are recognised
// from the hosts in its profile, which the caller passes in.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { join, relative, sep } from 'node:path';

/** The program trees a browser or the backend runs. Tooling (scripts/, tests/) is not program. */
export const OUTBOUND_SCAN_ROOTS = Object.freeze(['functions', 'functions-path-admin', 'src', 'extensions', 'public', 'index.html']);

const SCANNED_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.jsx', '.json', '.html', '.css', '.svg']);
const SKIPPED_DIRECTORIES = new Set(['node_modules', '.git', 'dist']);
// A lockfile names the package registry thousands of times; it is install
// tooling, not something the running program contacts.
const SKIPPED_FILES = new Set(['package-lock.json']);
// Copies a build step makes of files that are scanned where they live
// (functions/shared is synced into the Path control plane before a deploy).
// They are not checked in, so counting them would make the report depend on
// whether a build has run.
const SKIPPED_PATHS = new Set(['functions-path-admin/vendor']);

/**
 * How a service relates to data.
 *   receivesData  the running program sends or reads data there
 *   userOpens     the program builds a link or drives a tab the signed-in person
 *                 opens in their own browser, under their own account there
 *   own           the platform's own addresses
 *   reference     named in a comment, a namespace, an example or a citation;
 *                 never contacted
 */
export const SERVICE_KINDS = Object.freeze(['receivesData', 'userOpens', 'own', 'reference']);

/**
 * The catalogue. `hosts` are exact host names or `*.suffix`; `sdk` are module
 * specifiers (exact, or a prefix ending in `/`). Order matters only for
 * overlapping patterns: the first entry that matches wins.
 */
export const SERVICE_CATALOGUE = Object.freeze([
  {
    id: 'firebase-storage',
    name: 'Cloud Storage for Firebase (Google)',
    kind: 'receivesData',
    purpose: 'Holds the lesson-notes PDFs a teacher generates for Google Classroom.',
    hosts: ['firebasestorage.googleapis.com', '*.firebasestorage.app'],
    sdk: ['firebase-admin/storage'],
  },
  {
    id: 'gemini',
    name: 'Google Gemini API (generativelanguage.googleapis.com)',
    kind: 'receivesData',
    purpose: 'AI repair of Honors-depth assignment content, asked for by a teacher.',
    hosts: ['generativelanguage.googleapis.com'],
    sdk: [],
  },
  {
    id: 'anthropic',
    name: 'Anthropic API (Claude)',
    kind: 'receivesData',
    purpose: 'NOT IN USE: built, and switched off by two locks. Switched on, it answers every AI request a teacher makes, in place of OpenAI and Gemini.',
    hosts: ['api.anthropic.com'],
    sdk: ['@anthropic-ai/sdk'],
  },
  {
    id: 'openai',
    name: 'OpenAI API',
    kind: 'receivesData',
    purpose: 'AI authoring and repair of assignment content, asked for by a teacher.',
    hosts: ['api.openai.com'],
    sdk: [],
  },
  {
    id: 'google-classroom-drive',
    name: 'Google Classroom and Google Drive APIs (a teacher\'s own Google account)',
    kind: 'receivesData',
    purpose: 'Posts assignments, materials and grades to the teacher\'s Classroom courses; reads their rosters; saves lesson files to their Drive.',
    hosts: ['www.googleapis.com', 'classroom.googleapis.com', 'oauth2.googleapis.com', 'accounts.google.com'],
    sdk: ['googleapis', 'googleapis/'],
  },
  {
    id: 'google-forms',
    name: 'Google Forms (a district\'s own form)',
    kind: 'receivesData',
    purpose: 'The discipline tracker files each incident on the district\'s own Google Form.',
    hosts: ['docs.google.com'],
    sdk: [],
  },
  {
    id: 'firebase',
    name: 'Firebase and Google Cloud (Authentication, Firestore, Cloud Functions, Hosting, Secret Manager)',
    kind: 'receivesData',
    purpose: 'Where the platform runs and where every record is stored.',
    hosts: ['*.firebaseapp.com', '*.cloudfunctions.net', '*.run.app', '*.firebaseio.com', 'firestore.googleapis.com', 'identitytoolkit.googleapis.com', 'securetoken.googleapis.com'],
    sdk: ['firebase/', 'firebase-admin', 'firebase-admin/', 'firebase-functions', 'firebase-functions/'],
  },
  {
    id: 'microsoft-outlook',
    name: 'Microsoft Outlook on the web (the teacher\'s own mailbox)',
    kind: 'userOpens',
    purpose: 'A filled-in email draft the teacher opens, reviews and sends from their own school mail.',
    hosts: ['outlook.office.com'],
    sdk: [],
  },
  {
    id: 'platform-hosting',
    name: 'MathMaster\'s own web addresses',
    kind: 'own',
    purpose: 'The site itself.',
    hosts: ['app.mathmasterlearning.org', '*.web.app'],
    sdk: [],
  },
  {
    id: 'test-publisher-links',
    name: 'Links to test publishers\' public pages',
    kind: 'reference',
    purpose: 'Source citations in test-preparation content. Nothing is sent.',
    hosts: ['accuplacer.collegeboard.org', 'satsuite.collegeboard.org', 'www.act.org', 'www.officialasvab.com'],
    sdk: [],
  },
  {
    id: 'not-contacted',
    name: 'Names that are not contacted',
    kind: 'reference',
    purpose: 'XML namespaces, example addresses in messages, and links in comments.',
    hosts: ['www.w3.org', 'purl.org', 'gradebook.example.org', '*.example.org', '*.example.com', 'github.com', 'mathjs.org', 'developer.chrome.com', 'developers.google.com', 'firebase.google.com', 'cloud.google.com', 'support.google.com'],
    sdk: [],
  },
]);

const URL_PATTERN = /https?:\/\/[^\s'"`<>)\\,;\]|]+/g;
// A statement that loads a module: `import … from 'x'`, `} from 'x'`,
// `import 'x'`, `export … from 'x'`, `require('x')`, `import('x')`. The word
// "from" inside a sentence is not one, so `from` must follow an import or
// export on the same line, or a closing brace.
const IMPORT_PATTERN = /(?:^\s*(?:import|export)\b[^'"\n]*?\bfrom\s*|^\s*\}\s*from\s*|^\s*import\s*|\brequire\(\s*|\bimport\(\s*)(['"])([^'"\n]+)\1/g;
const PACKAGE_NAME = /^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+(?:\/[A-Za-z0-9._/-]+)?$/;
const NODE_BUILTINS = new Set(builtinModules);

/** The host of a URL as written. A templated part (`${project}`) becomes `*`. */
export const hostOfUrlText = (urlText) => {
  const afterScheme = String(urlText).replace(/^https?:\/\//, '');
  let host = '';
  let depth = 0;
  for (const character of afterScheme) {
    if (depth === 0 && (character === '/' || character === '?' || character === '#' || character === ':')) break;
    if (character === '{') depth += 1;
    if (character === '}') depth = Math.max(0, depth - 1);
    host += character;
  }
  host = host.replace(/\$\{[^}]*\}/g, '*').replace(/[.]+$/, '').toLowerCase();
  if (!host || host === '*' || !host.includes('.')) return null;
  return host;
};

/** Every outside address in a text: [{ host, line }]. */
export const addressesIn = (text) => {
  const found = [];
  String(text).split('\n').forEach((lineText, index) => {
    for (const match of lineText.matchAll(URL_PATTERN)) {
      const host = hostOfUrlText(match[0]);
      if (host) found.push({ host, line: index + 1 });
    }
  });
  return found;
};

/** Every package a text imports (not relative paths, not node: built-ins): [{ specifier, line }]. */
export const packageImportsIn = (text) => {
  const found = [];
  String(text).split('\n').forEach((lineText, index) => {
    for (const match of lineText.matchAll(IMPORT_PATTERN)) {
      const specifier = match[2];
      if (specifier.startsWith('.') || specifier.startsWith('/') || specifier.startsWith('node:')) continue;
      if (!PACKAGE_NAME.test(specifier) || NODE_BUILTINS.has(specifier.split('/')[0])) continue;
      found.push({ specifier, line: index + 1 });
    }
  });
  return found;
};

/** The host patterns a Chrome extension manifest asks for: [{ host }]. */
export const manifestHostsIn = (text) => {
  let manifest;
  try {
    manifest = JSON.parse(text);
  } catch {
    return [];
  }
  if (!manifest || typeof manifest !== 'object' || !('manifest_version' in manifest)) return [];
  const patterns = [
    ...(Array.isArray(manifest.host_permissions) ? manifest.host_permissions : []),
    ...(Array.isArray(manifest.content_scripts) ? manifest.content_scripts.flatMap((script) => script?.matches || []) : []),
  ];
  return patterns.map((pattern) => hostOfUrlText(String(pattern).replace(/^\*:\/\//, 'https://'))).filter(Boolean).map((host) => ({ host }));
};

const hostMatches = (host, pattern) => (
  pattern.startsWith('*.') ? host === pattern.slice(2) || host.endsWith(pattern.slice(1)) : host === pattern
);
const sdkMatches = (specifier, pattern) => (
  pattern.endsWith('/') ? specifier.startsWith(pattern) : specifier === pattern
);

/**
 * A district's own outside systems, from its profile: [{ id, name, kind,
 * purpose, hosts }]. `profiles` is a map of resolved district profiles; only the slot
 * name, the adapter id and the origin are read.
 */
export const districtConnectorServices = (profiles = {}) => {
  const bySlot = new Map();
  for (const profile of Object.values(profiles || {})) {
    for (const [slot, value] of Object.entries(profile || {})) {
      if (!value || typeof value !== 'object' || typeof value.origin !== 'string') continue;
      const host = hostOfUrlText(value.origin);
      if (!host) continue;
      const key = `${slot}:${value.adapter || 'connector'}`;
      if (!bySlot.has(key)) {
        bySlot.set(key, {
          id: `district-${slot}-${value.adapter || 'connector'}`,
          name: `A district's own ${slot} system (connector "${value.adapter || 'unnamed'}")`,
          kind: 'userOpens',
          purpose: `Reached only through the teacher's own signed-in browser tab, by the browser extension, for the district's ${slot} connector.`,
          hosts: [],
          sdk: [],
        });
      }
      const service = bySlot.get(key);
      if (!service.hosts.includes(host)) service.hosts.push(host);
    }
  }
  return [...bySlot.values()];
};

/** The service an address belongs to, or null. District connectors are checked first. */
export const serviceForHost = (host, catalogue = SERVICE_CATALOGUE) => (
  catalogue.find((service) => service.hosts.some((pattern) => hostMatches(host, pattern))) || null
);
export const serviceForSdk = (specifier, catalogue = SERVICE_CATALOGUE) => (
  catalogue.find((service) => (service.sdk || []).some((pattern) => sdkMatches(specifier, pattern))) || null
);

const walk = (root, path, out) => {
  let stats;
  try {
    stats = statSync(path);
  } catch {
    return;
  }
  if (stats.isDirectory()) {
    for (const name of readdirSync(path).sort()) {
      if (SKIPPED_DIRECTORIES.has(name)) continue;
      if (SKIPPED_PATHS.has(relative(root, join(path, name)).split(sep).join('/'))) continue;
      walk(root, join(path, name), out);
    }
    return;
  }
  const name = path.split(sep).pop();
  if (SKIPPED_FILES.has(name)) return;
  const extension = name.includes('.') ? name.slice(name.lastIndexOf('.')) : '';
  if (!SCANNED_EXTENSIONS.has(extension)) return;
  out.push(relative(root, path).split(sep).join('/'));
};

/** The program files under the scan roots, as repo-relative paths. */
export const programFiles = (repoRoot, roots = OUTBOUND_SCAN_ROOTS) => {
  const out = [];
  for (const root of roots) walk(repoRoot, join(repoRoot, root), out);
  return out;
};

/**
 * Scan texts ({ path: text }) against a catalogue. Returns
 *   services      [{ ...service, evidence: [{ file, line, via, what }] }] for services that were found
 *   unclassified  [{ host, file, line }] addresses nothing claims
 *   otherPackages [{ specifier, files }] imported packages that are not an outside service
 */
export const scanTexts = (texts, { catalogue = SERVICE_CATALOGUE } = {}) => {
  const evidence = new Map(catalogue.map((service) => [service.id, []]));
  const unclassified = [];
  const otherPackages = new Map();

  for (const [file, text] of Object.entries(texts)) {
    const note = (host, line, via) => {
      const service = serviceForHost(host, catalogue);
      if (service) evidence.get(service.id).push({ file, line, via, what: host });
      else unclassified.push({ host, file, line });
    };
    const written = addressesIn(text);
    for (const { host, line } of written) note(host, line, 'address');
    if (file.endsWith('manifest.json')) {
      // A permission written as a full https address was found above, with its
      // line. This adds the ones written another way (`*://host/*`).
      const seen = new Set(written.map((item) => item.host));
      for (const { host } of manifestHostsIn(text)) {
        if (!seen.has(host)) note(host, null, 'extension permission');
      }
    }
    if (/\.(?:js|mjs|cjs|jsx)$/.test(file)) {
      for (const { specifier, line } of packageImportsIn(text)) {
        const service = serviceForSdk(specifier, catalogue);
        if (service) {
          evidence.get(service.id).push({ file, line, via: 'sdk', what: specifier });
        } else {
          const name = specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0];
          if (!otherPackages.has(name)) otherPackages.set(name, new Set());
          otherPackages.get(name).add(file);
        }
      }
    }
  }

  return {
    services: catalogue
      .map((service) => ({ ...service, evidence: evidence.get(service.id) }))
      .filter((service) => service.evidence.length > 0),
    unclassified,
    otherPackages: [...otherPackages.entries()]
      .map(([specifier, files]) => ({ specifier, files: [...files].sort() }))
      .sort((left, right) => left.specifier.localeCompare(right.specifier)),
  };
};

/** Read the program files of a checkout and scan them. */
export const scanRepository = (repoRoot, { profiles = {}, catalogue = SERVICE_CATALOGUE } = {}) => {
  const texts = {};
  for (const file of programFiles(repoRoot)) texts[file] = readFileSync(join(repoRoot, file), 'utf8');
  return scanTexts(texts, { catalogue: [...districtConnectorServices(profiles), ...catalogue] });
};

/** The names of the secrets the backend declares (names only; a value is never in the repository). */
export const declaredSecretNames = (texts) => {
  const names = new Set();
  for (const text of Object.values(texts)) {
    for (const match of String(text).matchAll(/defineSecret\(\s*(['"])([A-Z0-9_]+)\1\s*\)/g)) names.add(match[2]);
  }
  return [...names].sort();
};

const KIND_HEADINGS = Object.freeze({
  receivesData: 'Services the running program sends data to or reads data from',
  userOpens: 'Services reached only through the signed-in person\'s own browser tab',
  own: 'The platform\'s own addresses',
  reference: 'Named in the code but never contacted',
});

const compactEvidence = (evidence, limit) => {
  const byFile = new Map();
  for (const item of evidence) {
    if (!byFile.has(item.file)) byFile.set(item.file, new Set());
    if (item.line != null) byFile.get(item.file).add(item.line);
  }
  const files = [...byFile.entries()].sort(([left], [right]) => left.localeCompare(right));
  const shown = files.slice(0, limit).map(([file, lines]) => {
    const sorted = [...lines].sort((left, right) => left - right);
    const listed = sorted.slice(0, 6).join(', ') + (sorted.length > 6 ? ', …' : '');
    return sorted.length ? `\`${file}:${listed}\`` : `\`${file}\``;
  });
  if (files.length > limit) shown.push(`and ${files.length - limit} more file${files.length - limit === 1 ? '' : 's'}`);
  return shown;
};

/** The scan as a Markdown report. `commit` and `date` are printed as given. */
export const renderMarkdown = (scan, { commit = '', date = '', secretNames = [], evidenceLimit = 12 } = {}) => {
  const lines = [
    '# Outside services named in the program code',
    '',
    `Generated by \`node scripts/list-outbound-services.mjs\`${commit ? ` at commit \`${commit}\`` : ''}${date ? ` on ${date}` : ''}. Do not edit by hand: run the script again.`,
    '',
    'This is a list of where the code points, with the file and line of each mention. It does not say what data is sent: that is in `docs/commercial/subprocessors-and-data-flows.md`.',
    '',
  ];
  for (const kind of SERVICE_KINDS) {
    const services = scan.services.filter((service) => service.kind === kind);
    if (!services.length) continue;
    lines.push(`## ${KIND_HEADINGS[kind]}`, '');
    for (const service of services) {
      const hosts = [...new Set(service.evidence.filter((item) => item.via !== 'sdk').map((item) => item.what))].sort();
      const sdks = [...new Set(service.evidence.filter((item) => item.via === 'sdk').map((item) => item.what))].sort();
      lines.push(`### ${service.name}`, '', service.purpose, '');
      if (hosts.length) lines.push(`- Addresses: ${hosts.map((host) => `\`${host}\``).join(', ')}`);
      if (sdks.length) lines.push(`- SDK modules: ${sdks.map((sdk) => `\`${sdk}\``).join(', ')}`);
      lines.push(`- Mentioned in ${new Set(service.evidence.map((item) => item.file)).size} file(s): ${compactEvidence(service.evidence, evidenceLimit).join('; ')}`, '');
    }
  }
  lines.push('## Unclassified addresses', '');
  if (scan.unclassified.length) {
    lines.push('**These must be classified in `scripts/lib/outboundServices.mjs` before release.**', '');
    for (const item of scan.unclassified) lines.push(`- \`${item.host}\` at \`${item.file}${item.line ? `:${item.line}` : ''}\``);
  } else {
    lines.push('None. Every address in the program code belongs to a service above.');
  }
  lines.push('', '## Other packages the program imports', '', 'Libraries that run inside the platform and contact nothing by themselves (checked by reading how each is used, not by this script).', '');
  for (const item of scan.otherPackages) lines.push(`- \`${item.specifier}\` (${item.files.length} file${item.files.length === 1 ? '' : 's'})`);
  if (secretNames.length) {
    lines.push('', '## Secrets the backend declares (names only)', '', 'Values are held in Google Cloud Secret Manager and are never in the repository.', '');
    for (const name of secretNames) lines.push(`- \`${name}\``);
  }
  return `${lines.join('\n')}\n`;
};
