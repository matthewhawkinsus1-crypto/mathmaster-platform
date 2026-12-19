// A reader for the part of YAML that this repository's workflow files use, and
// nothing else (scripts/run-ci-plan-locally.mjs reads them with it).
//
// What it reads: block mappings and block sequences by indentation; `- key: value`
// items; plain, 'single' and "double" quoted scalars; one-line flow lists and
// maps (`[1, 2]`, `{ name: solves, only: "a,b" }`); block scalars (`|`, `>` and
// their `-` / `+` forms); comments; a plain scalar continued on more indented
// lines. What it does not read: anchors, tags, multiple documents, complex keys,
// a flow list or map that spans lines. It refuses what it does not understand
// (a YamlError naming the line) instead of guessing, because a runner that
// silently skipped a step would be worse than none.
//
// `true` and `false` become booleans, whole numbers become numbers, `null`, `~`
// and an empty value become null; everything else stays text, `${{ ... }}`
// expressions included (they are the evaluator's business, ciLocalPlan.mjs).

export class YamlError extends Error {
  constructor(message, line) {
    super(line ? `${message} (line ${line})` : message);
    this.name = 'YamlError';
  }
}

const isBlank = (line) => /^\s*(#.*)?$/.test(line);
const indentOf = (line) => line.match(/^ */)[0].length;

/** `text` without a trailing ` # comment`, leaving quoted text and a `#` inside a word alone. */
const withoutComment = (text) => {
  let quote = null;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quote) {
      if (quote === '"' && char === '\\') index += 1;
      else if (char === quote) {
        if (quote === "'" && text[index + 1] === "'") index += 1;
        else quote = null;
      }
    } else if ((char === '"' || char === "'") && (index === 0 || /[\s[{,:(]/.test(text[index - 1]))) {
      quote = char;
    } else if (char === '#' && (index === 0 || /\s/.test(text[index - 1]))) {
      return text.slice(0, index).trimEnd();
    }
  }
  return text.trimEnd();
};

/** One scalar or one-line flow collection, from its text. */
const readValue = (raw, line) => {
  const text = raw.trim();
  if (text === '' || text === '~' || text === 'null') return null;
  if (text[0] === '"') {
    try {
      return JSON.parse(text);
    } catch {
      throw new YamlError(`a double-quoted value this reader cannot read: ${text.slice(0, 60)}`, line);
    }
  }
  if (text[0] === "'") {
    if (!/'$/.test(text) || text.length < 2) throw new YamlError(`a single-quoted value that does not end on its line: ${text.slice(0, 60)}`, line);
    return text.slice(1, -1).replace(/''/g, "'");
  }
  if (text[0] === '[' || text[0] === '{') return readFlow(text, line);
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
  return text;
};

/** A one-line flow list or map: `[a, b]`, `{ k: v, k2: "x" }`, nested. */
const readFlow = (text, line) => {
  let at = 0;
  const skip = () => { while (at < text.length && /\s/.test(text[at])) at += 1; };
  const item = (stops) => {
    skip();
    if (text[at] === '[' || text[at] === '{') return collection();
    if (text[at] === '"' || text[at] === "'") {
      const quote = text[at];
      let end = at + 1;
      while (end < text.length && text[end] !== quote) end += text[end] === '\\' && quote === '"' ? 2 : 1;
      if (end >= text.length) throw new YamlError(`an unterminated quote in ${text.slice(0, 60)}`, line);
      const value = readValue(text.slice(at, end + 1), line);
      at = end + 1;
      return value;
    }
    let end = at;
    while (end < text.length && !stops.includes(text[end])) end += 1;
    const value = readValue(text.slice(at, end), line);
    at = end;
    return value;
  };
  const collection = () => {
    const open = text[at];
    at += 1;
    if (open === '[') {
      const list = [];
      skip();
      while (text[at] !== ']') {
        if (at >= text.length) throw new YamlError(`a flow list that does not close: ${text.slice(0, 60)}`, line);
        list.push(item(',]'));
        skip();
        if (text[at] === ',') at += 1;
        skip();
      }
      at += 1;
      return list;
    }
    const map = {};
    skip();
    while (text[at] !== '}') {
      if (at >= text.length) throw new YamlError(`a flow map that does not close: ${text.slice(0, 60)}`, line);
      const key = item(':,}');
      skip();
      if (text[at] !== ':') throw new YamlError(`a flow map entry with no colon: ${text.slice(0, 60)}`, line);
      at += 1;
      map[String(key)] = item(',}');
      skip();
      if (text[at] === ',') at += 1;
      skip();
    }
    at += 1;
    return map;
  };
  const value = collection();
  skip();
  if (at < text.length) throw new YamlError(`text after a flow collection: ${text.slice(at, at + 40)}`, line);
  return value;
};

/** The key and the rest of a `key: rest` line, or null if the line is not one. */
const splitKey = (content) => {
  const match = content.match(/^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s:#'"[{][^:]*?)\s*:(?:\s+(.*))?$/);
  if (!match) return null;
  const key = match[1];
  return { key: key[0] === '"' || key[0] === "'" ? readValue(key, 0) : key, rest: match[2] ?? '' };
};

export const parseYaml = (text) => {
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
  let at = 0;
  const skipBlank = () => { while (at < lines.length && isBlank(lines[at])) at += 1; };

  /** The lines of a block scalar whose key sits at `parentIndent`, folded or kept as its header says. */
  const blockScalar = (header, parentIndent) => {
    const style = header[0];
    const chomp = header.includes('-') ? 'strip' : header.includes('+') ? 'keep' : 'clip';
    const body = [];
    while (at < lines.length && (lines[at].trim() === '' || indentOf(lines[at]) > parentIndent)) {
      body.push(lines[at]);
      at += 1;
    }
    const first = body.find((line) => line.trim() !== '');
    const indent = first ? indentOf(first) : 0;
    const dedented = body.map((line) => (line.trim() === '' ? '' : line.slice(indent)));
    let end = dedented.length;
    while (end > 0 && dedented[end - 1] === '') end -= 1;
    const trailing = dedented.length - end;
    let content;
    if (style === '>') {
      // Lines join with a space; each blank line between two of them is one line break.
      let breaks = 0;
      content = '';
      dedented.slice(0, end).forEach((line) => {
        if (line === '') { breaks += 1; return; }
        if (content) content += breaks > 0 ? '\n'.repeat(breaks) : ' ';
        breaks = 0;
        content += line;
      });
    } else {
      content = dedented.slice(0, end).join('\n');
    }
    if (end === 0) return '';
    if (chomp === 'strip') return content;
    if (chomp === 'keep') return `${content}\n${'\n'.repeat(trailing)}`;
    return `${content}\n`;
  };

  /** A value that sits after `key:` on its own line, or in the lines below it. */
  const valueAfterKey = (rest, keyIndent, number) => {
    const inline = withoutComment(rest);
    if (inline !== '') {
      if (/^[|>][-+]?\d*$/.test(inline)) return blockScalar(inline, keyIndent);
      // A plain or quoted scalar continued on more indented lines.
      let joined = inline;
      let end = at;
      while (end < lines.length && (isBlank(lines[end]) || indentOf(lines[end]) > keyIndent)) {
        if (!isBlank(lines[end])) {
          if (joined[0] === '[' || joined[0] === '{') throw new YamlError('a flow collection that spans lines', end + 1);
          joined = `${joined} ${withoutComment(lines[end].trim())}`;
        }
        end += 1;
      }
      at = end;
      return readValue(joined, number);
    }
    skipBlank();
    if (at >= lines.length) return null;
    const next = lines[at];
    const nextIndent = indentOf(next);
    if (nextIndent > keyIndent) return block(nextIndent);
    if (nextIndent === keyIndent && /^-(\s|$)/.test(next.trim())) return block(nextIndent);
    return null;
  };

  const mapping = (indent) => {
    const map = {};
    for (;;) {
      skipBlank();
      if (at >= lines.length || indentOf(lines[at]) !== indent) break;
      const content = withoutComment(lines[at].slice(indent));
      if (/^-(\s|$)/.test(content)) break;
      const entry = splitKey(content);
      if (!entry) throw new YamlError(`not a "key: value" line: ${content.slice(0, 60)}`, at + 1);
      const number = at + 1;
      at += 1;
      map[entry.key] = valueAfterKey(entry.rest, indent, number);
    }
    return map;
  };

  const sequence = (indent) => {
    const items = [];
    for (;;) {
      skipBlank();
      if (at >= lines.length || indentOf(lines[at]) !== indent) break;
      const content = withoutComment(lines[at].slice(indent));
      if (!/^-(\s|$)/.test(content)) break;
      const after = content.slice(1);
      const rest = after.replace(/^ +/, '');
      if (rest === '') {
        at += 1;
        skipBlank();
        items.push(at < lines.length && indentOf(lines[at]) > indent ? block(indentOf(lines[at])) : null);
        continue;
      }
      // `- key: value` is a mapping whose first key sits after the dash: rewrite the line as that mapping's own.
      const offset = indent + 1 + (after.length - rest.length);
      lines[at] = ' '.repeat(offset) + lines[at].slice(indent + 1 + (after.length - rest.length));
      items.push(block(offset));
    }
    return items;
  };

  const block = (indent) => {
    skipBlank();
    if (at >= lines.length) return null;
    const content = withoutComment(lines[at].slice(indentOf(lines[at])));
    if (/^-(\s|$)/.test(content)) return sequence(indent);
    if (splitKey(content)) return mapping(indent);
    const number = at + 1;
    at += 1;
    return readValue(content, number);
  };

  skipBlank();
  const result = at < lines.length ? block(indentOf(lines[at])) : null;
  skipBlank();
  if (at < lines.length) throw new YamlError(`text this reader could not place: ${lines[at].trim().slice(0, 60)}`, at + 1);
  return result;
};
