// The little of GitHub's expression language the workflows use. Anything else throws: a job is never guessed at.
const text = (value) => (value === null || value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value));
const functions = (failed) => ({
  success: () => !failed, failure: () => failed, always: () => true, cancelled: () => false,
  contains: (box, thing) => (Array.isArray(box) ? box.includes(thing) : text(box).includes(text(thing))), startsWith: (a, b) => text(a).startsWith(text(b)),
  format: (shape, ...given) => shape.replace(/\{(\d+)\}/g, (_, n) => text(given[n])), fromJSON: JSON.parse, toJSON: (v) => JSON.stringify(v, null, 2),
});
export const evaluate = (expression, context, failed = false) => {
  const all = { ...context, ...functions(failed) };
  const code = expression.replace(/'(?:[^']|'')*'/g, (s) => JSON.stringify(s.slice(1, -1).replace(/''/g, "'")));
  return new Function(...Object.keys(all), `"use strict"; return (${code});`)(...Object.values(all));
};
export const fill = (value, context, failed) => {
  if (typeof value !== 'string') return value;
  const whole = /^\$\{\{((?:(?!\}\}).)*)\}\}$/s.exec(value.trim()); if (whole) return evaluate(whole[1], context, failed);
  return value.replace(/\$\{\{(.*?)\}\}/gs, (_, e) => text(evaluate(e, context, failed)));
};
// An `if:` with no status function in it also needs every step before it to have passed.
export const holds = (condition, context, failed) => {
  if (condition === undefined || condition === '') return !failed;
  const e = String(condition).trim().replace(/^\$\{\{(.*)\}\}$/s, '$1');
  return Boolean(evaluate(e, context, failed)) && (/\b(always|cancelled|failure|success)\s*\(/.test(e) || !failed);
};
