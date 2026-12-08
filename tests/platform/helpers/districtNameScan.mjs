// Where a district is named in program code. Used by
// districtNameGuard.test.mjs; kept apart so the scan itself can be tested
// against text that must and must not be caught.

import { readFileSync, readdirSync } from 'node:fs';

const ROOT = new URL('../../../', import.meta.url);

/** The roots that hold program code, and what is never scanned inside them. */
export const SCANNED_ROOTS = Object.freeze(['src', 'functions', 'functions-path-admin', 'extensions', 'scripts']);
const SKIPPED_DIRECTORIES = new Set(['node_modules', 'dist', 'vendor', 'seeds', '.firebase']);
const CODE_FILE = /\.(?:js|jsx|mjs|cjs|ts|tsx|json|html|css)$/;
const HAS_COMMENTS = /\.(?:js|jsx|mjs|cjs|ts|tsx)$/;
const SKIPPED_FILES = new Set(['package-lock.json']);

/** Words in a district's name that are not the district. */
const GENERIC_NAME_WORDS = new Set(['isd', 'cisd', 'usd', 'school', 'schools', 'district', 'independent', 'unified', 'public', 'county', 'city', 'the', 'of']);

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * What names a district, from the profile data itself: the distinctive words
 * of its name, its id, and every host or domain its profile holds. So a
 * second district is guarded the day its profile is added, with no list to
 * remember to extend.
 */
export const districtNamePattern = (data) => {
  const words = new Set();
  Object.entries(data).forEach(([id, profile]) => {
    words.add(id.toLowerCase());
    String(profile?.name || '').toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length >= 4 && !GENERIC_NAME_WORDS.has(word)).forEach((word) => words.add(word));
    const hosts = [
      ...Object.values(profile || {}).map((section) => section?.origin).filter(Boolean).map((origin) => String(origin).replace(/^https?:\/\//, '')),
      ...(profile?.identity?.allowedEmailDomains || []),
    ];
    hosts.forEach((host) => words.add(String(host).toLowerCase()));
  });
  // A host that belongs to a vendor every district shares (a messaging
  // service's one address) names no district: only hosts that carry a
  // district's own word are kept, with the words themselves.
  const nameWords = [...words].filter((word) => !word.includes('.'));
  const kept = [...words].filter((word) => !word.includes('.') || nameWords.some((name) => word.includes(name)));
  // One pattern, longest first: "tx-desoto" is one mention, not two.
  return new RegExp(kept.sort((a, b) => b.length - a.length).map(escape).join('|'), 'gi');
};

/** How many times the text names a district. */
export const countDistrictNames = (text, pattern) => [...String(text).matchAll(pattern)].length;

const walk = (relative, found = []) => {
  readdirSync(new URL(`${relative}/`, ROOT), { withFileTypes: true }).forEach((entry) => {
    const path = `${relative}/${entry.name}`;
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRECTORIES.has(entry.name)) walk(path, found);
    } else if (CODE_FILE.test(entry.name) && !SKIPPED_FILES.has(entry.name)) found.push(path);
  });
  return found;
};

/**
 * JavaScript with its comments blanked, strings kept.
 *
 * sourceContract.mjs executableSource is not used here on purpose: it reads
 * the slash-star inside a string such as 'https://host/*' as the start of a
 * comment and drops everything to the next star-slash, which in the browser
 * extensions is exactly the lines that name a district's host. This walks the
 * text instead, so a string is never mistaken for a comment. A regular
 * expression literal is recognised by what comes before it.
 */
export const withoutComments = (source) => {
  const text = String(source ?? '');
  let out = '';
  let index = 0;
  let lastCode = '';
  const REGEX_MAY_FOLLOW = '(,=:[!&|?{};+-*%<>~^';
  while (index < text.length) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '/' && next === '/') {
      while (index < text.length && text[index] !== '\n') index += 1;
    } else if (char === '/' && next === '*') {
      const end = text.indexOf('*/', index + 2);
      const stop = end === -1 ? text.length : end + 2;
      out += text.slice(index, stop).replace(/[^\n]/g, ' ');
      index = stop;
    } else if (char === '\'' || char === '"' || char === '`') {
      let end = index + 1;
      while (end < text.length && text[end] !== char) end += text[end] === '\\' ? 2 : 1;
      out += text.slice(index, end + 1);
      index = end + 1;
      lastCode = char;
    } else if (char === '/' && (lastCode === '' || REGEX_MAY_FOLLOW.includes(lastCode))) {
      let end = index + 1;
      let inClass = false;
      while (end < text.length && text[end] !== '\n' && (inClass || text[end] !== '/')) {
        if (text[end] === '\\') end += 1;
        else if (text[end] === '[') inClass = true;
        else if (text[end] === ']') inClass = false;
        end += 1;
      }
      out += text.slice(index, end + 1);
      index = end + 1;
      lastCode = '/';
    } else {
      out += char;
      if (!/\s/.test(char)) lastCode = char;
      index += 1;
    }
  }
  return out;
};

/** The program text of a file: its code without comments (JSON, HTML and CSS whole). */
export const programText = (path, source) => (HAS_COMMENTS.test(path) ? withoutComments(source) : source);

// Read and stripped once per run: three scans walk the same files.
const texts = new Map();
const textOf = (path) => {
  if (!texts.has(path)) texts.set(path, programText(path, readFileSync(new URL(path, ROOT), 'utf8')));
  return texts.get(path);
};

/** { [path]: count } for every scanned file that names a district in its program text. */
export const scanDistrictNames = (pattern, { roots = SCANNED_ROOTS } = {}) => {
  const counts = {};
  roots.flatMap((root) => walk(root)).forEach((path) => {
    const count = countDistrictNames(textOf(path), pattern);
    if (count) counts[path] = count;
  });
  return counts;
};
