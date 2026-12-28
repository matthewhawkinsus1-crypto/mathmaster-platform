/*
 * FOR THE PREVIEW ONLY: the few names of Node's own that functions/liveChallengeFunctions.js and what it loads use, for a
 * page (scripts/lib/previewLiveChallenge.mjs). Anything else of Node's is absent, and fails if it is ever used.
 */
const primes = [];
for (let number = 2; primes.length < 64; number += 1) if (primes.every((prime) => number % prime)) primes.push(number);
const fraction = (value) => Math.floor((value - Math.floor(value)) * 2 ** 32) >>> 0;
const ROUND = primes.map((prime) => fraction(Math.cbrt(prime)));
const START = primes.slice(0, 8).map((prime) => fraction(Math.sqrt(prime)));
const turn = (word, by) => (word >>> by) | (word << (32 - by));

/** SHA-256 (FIPS 180-4), at once: a page's own is only offered as a promise, and the server's code does not wait for one. */
export const sha256 = (bytes) => {
  const padded = new Uint8Array(Math.ceil((bytes.length + 9) / 64) * 64);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bytes.length / 2 ** 29));
  view.setUint32(padded.length - 4, (bytes.length * 8) >>> 0);
  const state = Uint32Array.from(START);
  const words = new Uint32Array(64);
  for (let block = 0; block < padded.length; block += 64) {
    for (let index = 0; index < 64; index += 1) {
      if (index < 16) words[index] = view.getUint32(block + index * 4);
      else {
        const early = words[index - 15];
        const late = words[index - 2];
        words[index] = words[index - 16] + (turn(early, 7) ^ turn(early, 18) ^ (early >>> 3))
          + words[index - 7] + (turn(late, 17) ^ turn(late, 19) ^ (late >>> 10));
      }
    }
    let [a, b, c, d, e, f, g, h] = state;
    for (let index = 0; index < 64; index += 1) {
      const first = (h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + ROUND[index] + words[index]) | 0;
      const second = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      [h, g, f, e, d, c, b, a] = [g, f, e, (d + first) | 0, c, b, a, (first + second) | 0];
    }
    [a, b, c, d, e, f, g, h].forEach((word, index) => { state[index] += word; });
  }
  return [...state].map((word) => word.toString(16).padStart(8, '0')).join('');
};

export const createHash = (kind) => {
  if (kind !== 'sha256') throw new Error(`The preview has no ${kind}.`);
  let text = '';
  const hash = { update: (part) => { text += part; return hash; }, digest: (form) => {
    if (form !== 'hex') throw new Error(`The preview has no ${form} digest.`);
    return sha256(new TextEncoder().encode(text));
  } };
  return hash;
};
export const randomUUID = () => globalThis.crypto.randomUUID();
export const randomInt = (low, high) => {
  const [from, to] = high === undefined ? [0, low] : [low, high];
  return from + Math.floor(Math.random() * (to - from));
};

/** Buffer.byteLength, which newer server code asks for (scripts/lib/previewLiveChallenge.mjs puts this name in its place). */
globalThis.previewByteLength = (text) => new TextEncoder().encode(String(text)).length;

/** Enough for one call at a time, which is all the preview runs. */
export class AsyncLocalStorage {
  getStore() { return this.store; }

  run(store, action, ...given) {
    const before = this.store;
    this.store = store;
    const restore = () => { this.store = before; };
    let answer;
    try { answer = action(...given); } catch (error) { restore(); throw error; }
    if (typeof answer?.then !== 'function') { restore(); return answer; }
    return answer.finally(restore);
  }
}

export default { createHash, randomUUID, randomInt };
