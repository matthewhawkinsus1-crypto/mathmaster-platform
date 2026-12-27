"use strict";

/**
 * THE TEXT OF A LESSON PDF, READ ON THE SERVER (docs/plans/2026-12-17-platform-ai-proposal.md, A2 step 1).
 *
 * pdfjs-dist 4.10.38 (Apache-2.0, pinned exactly in functions/package.json), loaded only here, only when a draft is
 * made, so no other function's load changes. A teacher's file is untrusted input, so:
 *   - the byte size is checked BEFORE the library is loaded or touched, and the PDF header is checked before parsing;
 *   - the page count is read from the document and checked BEFORE any page is read (a file that claims thousands of
 *     pages is refused having read none);
 *   - the library is told not to evaluate anything (no eval, no fonts loaded, no range requests, no worker, no
 *     network), and a whole read has a time limit;
 *   - every stream is checked before the library sees the file: a single FlateDecode is inflated up to a limit, a
 *     chain of filters or any other expanding filter is refused, so a small file that holds gigabytes is refused
 *     (the library is never loaded for it);
 *   - each page's text and the whole text have size limits, so a hostile file cannot make a huge request;
 *   - a file with no text layer (a scan, a picture) is refused plainly; nothing is guessed from pixels.
 * It reads no database and calls no provider. Every refusal is a LessonPdfError with a plain sentence.
 */

const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const zlib = require("node:zlib");

class LessonPdfError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "LessonPdfError";
    this.code = code;
  }
}

const LIMITS = Object.freeze({
  maxBytes: 10 * 1024 * 1024,
  maxPages: 10,
  maxCharsPerPage: 12000,
  maxTotalChars: 60000,
  readTimeoutMs: 20000,
  // The read runs in a child process of its own that is killed when its memory passes this or its time passes childTimeoutMs, so
  // whatever a file does inside the library, it cannot take the function down with it.
  maxChildRssBytes: 384 * 1024 * 1024,
  childTimeoutMs: 40000,
  // A compressed stream may not expand past this, nor all of them together past the total: a small file that holds
  // gigabytes (a "zip bomb" in a PDF's own compression) is refused before the library inflates any of it.
  maxStreamExpandedBytes: 24 * 1024 * 1024,
  maxTotalExpandedBytes: 96 * 1024 * 1024,
});

const IMAGE_FILTERS = new Set(["DCTDecode", "JPXDecode", "CCITTFaxDecode", "JBIG2Decode"]);
const NAME = "[^\\s\\0\\/\\[\\]<>()%]+";
const FILTER_ENTRY = new RegExp(`\\/Filter[\\s\\0]*(\\[[^\\]]*\\]|\\/${NAME}|\\d+[\\s\\0]+\\d+[\\s\\0]+R)`, "g");

/**
 * The text of the objects since the last stream, read the way the library would: comments dropped, and a name's #xx
 * escapes decoded (so /F#69lter is /Filter). Nothing here trusts where an object starts or ends, because a hostile file
 * chooses that; every /Filter entry in the stretch counts, not only the one nearest.
 */
const readableRegion = (buffer, from, to) => buffer.toString("latin1", from, to)
  .replace(/%[^\r\n]*/g, "")
  .replace(/#([0-9A-Fa-f]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

/**
 * Before the library sees the file, every stream is one of three things, or the file is refused. No filter. Exactly one
 * FlateDecode, which is inflated here up to the limits (a stream that expands past them is a bomb). Exactly one image
 * filter, which text extraction never decodes. Anything else (a chain of filters such as two FlateDecodes, which the
 * library would decode in full; LZW, RunLength, ASCII85, ASCIIHex, Crypt; a filter named by reference) is refused, because
 * only a single FlateDecode can be measured here. The inflating starts at the stream's data and runs to the end of its own
 * compressed data, wherever the file says it ends (so a false "endstream" or a wrong /Length does not shorten it).
 * A file that holds gigabytes in a small space is refused and the library is never loaded.
 */
function assertNoExpansionBomb(bytes, limits) {
  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  const refuseFile = () => refuse("unreadable", "That PDF is not a normal lesson file and cannot be read. Save it again as a PDF from the program that made it.");
  let total = 0;
  let at = 0;
  for (let guard = 0; guard < 200000; guard += 1) {
    const open = buffer.indexOf("stream", at, "latin1");
    if (open === -1) break;
    // A stream's data starts after "stream" and one line break; the word "endstream" also contains "stream".
    if (buffer.toString("latin1", Math.max(0, open - 3), open) === "end") { at = open + 6; continue; }
    const region = readableRegion(buffer, Math.max(at, open - 65536), open);
    let flate = false;
    for (const [, entry] of region.matchAll(FILTER_ENTRY)) {
      if (/^\d/.test(entry)) refuseFile();
      const names = [...entry.matchAll(new RegExp(`\\/(${NAME})`, "g"))].map(([, name]) => name);
      if (names.length !== 1) refuseFile();
      if (names[0] === "FlateDecode") flate = true;
      else if (!IMAGE_FILTERS.has(names[0])) refuseFile();
    }
    let start = open + 6;
    if (buffer[start] === 0x0d) start += 1;
    if (buffer[start] === 0x0a) start += 1;
    const end = buffer.indexOf("endstream", start, "latin1");
    at = end === -1 ? start : end + 9;
    if (!flate) continue;
    try {
      total += zlib.inflateSync(buffer.subarray(start), { maxOutputLength: limits.maxStreamExpandedBytes, finishFlush: zlib.constants.Z_SYNC_FLUSH }).length;
    } catch (error) {
      if (error?.code === "ERR_BUFFER_TOO_LARGE") refuseFile();
      // Not a deflate stream after all, or damaged: the library decides what to do with it.
    }
    if (total > limits.maxTotalExpandedBytes) refuseFile();
    if (end === -1) break;
  }
}

const defaultLoader = async () => import("pdfjs-dist/legacy/build/pdf.mjs");
let pdfjsLoader = defaultLoader;

const refuse = (code, message) => { throw new LessonPdfError(code, message); };
const withTimeout = (promise, ms, onTimeout) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(onTimeout()), ms);
  promise.then((value) => { clearTimeout(timer); resolve(value); }, (error) => { clearTimeout(timer); reject(error); });
});

/**
 * Reads the text of each page. Returns { pageCount, pages: [{ page, text }] } with page numbers from 1.
 * Throws LessonPdfError: too-large, not-a-pdf, too-many-pages, unreadable, no-text-layer, too-slow.
 */
/** The checks that need no library: a PDF, not empty, not too large. */
function precheck(bytes, limits) {
  if (!bytes || typeof bytes.length !== "number") refuse("not-a-pdf", "That file is not a PDF.");
  if (bytes.length === 0) refuse("not-a-pdf", "That file is empty.");
  if (bytes.length > limits.maxBytes) refuse("too-large", `That file is larger than ${Math.round(limits.maxBytes / (1024 * 1024))} MB.`);
  const head = Buffer.from(bytes.subarray ? bytes.subarray(0, 1024) : bytes.slice(0, 1024)).toString("latin1");
  if (!head.includes("%PDF-")) refuse("not-a-pdf", "That file is not a PDF.");
}

/**
 * Reads the text in THIS process, with the library `load` gives. The child process's worker calls this; so do the tests
 * that watch the library. Everything that reaches a teacher's draft goes through readLessonPdfText, below, which does not.
 */
async function readLessonPdfTextInProcess(bytes, { limits = LIMITS, load = pdfjsLoader } = {}) {
  precheck(bytes, limits);
  assertNoExpansionBomb(bytes, limits);
  const pdfjs = await load();
  const data = new Uint8Array(bytes);
  const task = pdfjs.getDocument({
    data,
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: false,
    useWorkerFetch: false,
    disableRange: true,
    disableStream: true,
    disableAutoFetch: true,
    stopAtErrors: false,
    verbosity: 0,
  });
  const slow = () => new LessonPdfError("too-slow", "That file took too long to read. Try a smaller PDF.");
  try {
    const document = await withTimeout(task.promise, limits.readTimeoutMs, slow).catch((error) => {
      if (error instanceof LessonPdfError) throw error;
      if (String(error?.name) === "PasswordException") throw new LessonPdfError("unreadable", "That PDF is password protected.");
      throw new LessonPdfError("unreadable", "That PDF could not be read.");
    });
    const pageCount = Number(document.numPages) || 0;
    if (pageCount < 1) refuse("unreadable", "That PDF has no pages.");
    if (pageCount > limits.maxPages) refuse("too-many-pages", `That PDF has ${pageCount} pages. The most this can read is ${limits.maxPages}.`);
    const pages = [];
    let total = 0;
    for (let number = 1; number <= pageCount; number += 1) {
      // eslint-disable-next-line no-await-in-loop
      const text = await withTimeout((async () => {
        const page = await document.getPage(number);
        const content = await page.getTextContent({ disableNormalization: false });
        return content.items.map((item) => (typeof item.str === "string" ? item.str + (item.hasEOL ? "\n" : " ") : "")).join("").replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").trim();
      })(), limits.readTimeoutMs, slow).catch((error) => {
        if (error instanceof LessonPdfError) throw error;
        throw new LessonPdfError("unreadable", "That PDF could not be read.");
      });
      const kept = text.slice(0, limits.maxCharsPerPage);
      total += kept.length;
      if (total > limits.maxTotalChars) refuse("too-large", "That PDF has more text than can be read at once.");
      pages.push({ page: number, text: kept });
    }
    if (pages.reduce((sum, { text }) => sum + text.replace(/\s/g, "").length, 0) < 20) {
      refuse("no-text-layer", "That PDF has no text MathMaster can read (it may be a scan or pictures). Upload a PDF with selectable text.");
    }
    return { pageCount, pages };
  } finally {
    try { await task.destroy(); } catch { /* the document is already gone */ }
  }
}

const WORKER = path.join(__dirname, "lessonPdfWorker.js");
const RESULT_MARK = "\n@@LESSON_PDF_RESULT@@";
const MAX_CHILD_OUTPUT = 4 * 1024 * 1024;
const residentBytes = (pid) => {
  try {
    const match = /VmRSS:\s+(\d+)\s+kB/.exec(fs.readFileSync(`/proc/${pid}/status`, "utf8"));
    return match ? Number(match[1]) * 1024 : 0;
  } catch {
    return 0; // not Linux, or the process is gone: the time limit still holds
  }
};

/**
 * Reads the text in a child process of its own. The parent hands it the bytes and waits; it watches the child's resident
 * memory every 50 ms and kills it when it passes the limit, and kills it when its time is up. Whatever a file makes the
 * library do (decode a gigabyte, loop, crash), the function that asked is untouched and the teacher is told plainly.
 * `workerPath` is for tests.
 */
function readInChildProcess(bytes, limits = LIMITS, { workerPath = WORKER } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["--max-old-space-size=192", workerPath], {
      stdio: ["pipe", "pipe", "ignore"],
      env: { PATH: process.env.PATH || "", LESSON_PDF_LIMITS: JSON.stringify(limits) },
    });
    const chunks = [];
    let size = 0;
    let finished = false;
    const done = (action) => {
      if (finished) return;
      finished = true;
      clearInterval(watch);
      clearTimeout(timer);
      try { child.kill("SIGKILL"); } catch { /* already gone */ }
      action();
    };
    const watch = setInterval(() => {
      if (limits.maxChildRssBytes && child.pid && residentBytes(child.pid) > limits.maxChildRssBytes) {
        done(() => reject(new LessonPdfError("unreadable", "That PDF needs more memory than a lesson file should. Save it again as a PDF from the program that made it.")));
      }
    }, 50);
    const timer = setTimeout(() => done(() => reject(new LessonPdfError("too-slow", "That file took too long to read. Try a smaller PDF."))), limits.childTimeoutMs || LIMITS.childTimeoutMs);
    child.on("error", () => done(() => reject(new LessonPdfError("unreadable", "That PDF could not be read."))));
    child.stdin.on("error", () => { /* the child ended before it took everything: its exit says why */ });
    child.stdout.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_CHILD_OUTPUT) done(() => reject(new LessonPdfError("unreadable", "That PDF could not be read.")));
      else chunks.push(chunk);
    });
    child.on("close", () => done(() => {
      const text = Buffer.concat(chunks).toString("utf8");
      const at = text.lastIndexOf(RESULT_MARK);
      let answer = null;
      try { answer = at === -1 ? null : JSON.parse(text.slice(at + RESULT_MARK.length)); } catch { answer = null; }
      if (answer?.ok === true && Array.isArray(answer.result?.pages)) resolve(answer.result);
      else if (answer?.ok === false && typeof answer.code === "string") reject(new LessonPdfError(answer.code, String(answer.message || "That PDF could not be read.")));
      else reject(new LessonPdfError("unreadable", "That PDF could not be read."));
    }));
    child.stdin.end(Buffer.from(bytes));
  });
}

/**
 * THE ONE WAY A LESSON'S TEXT IS READ. The cheap checks and the stream guard run here, then the read itself runs in a child
 * process under a memory ceiling and a time limit. Passing `load` (a stand-in for the library, for tests that watch it) reads in this
 * process instead.
 */
async function readLessonPdfText(bytes, { limits = LIMITS, load = null } = {}) {
  if (load || pdfjsLoader !== defaultLoader) return readLessonPdfTextInProcess(bytes, { limits, load: load || pdfjsLoader });
  precheck(bytes, limits);
  assertNoExpansionBomb(bytes, limits);
  return readInChildProcess(bytes, limits);
}

/** TESTS ONLY: stand in for the library loader (to prove it is not touched). Returns the undo. */
function standInPdfLibraryForTest(loader) {
  const original = pdfjsLoader;
  pdfjsLoader = loader;
  return () => { pdfjsLoader = original; };
}

module.exports = { LessonPdfError, LESSON_PDF_LIMITS: LIMITS, readLessonPdfText, readLessonPdfTextInProcess, readInChildProcess, standInPdfLibraryForTest };
