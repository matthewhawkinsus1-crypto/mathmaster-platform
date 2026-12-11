/*
 * NO CALLABLE REACHES AN OUTSIDE SERVICE FROM THE ISOLATION BASELINE.
 *
 * Loaded before the functions (callableIsolation.test.mjs, and
 * scripts/generate-callable-isolation.mjs). Every way Node opens a
 * connection (http, https, http2, fetch) is wrapped: a request to anything
 * but this machine (the emulators, the callable host) is refused and counted,
 * as tests/platform/districtStampTriggers.test.mjs refuses and counts the
 * triggers' outside calls. Google, the AI services, the gradebook, the
 * metadata server: none is reached, and the count says a callable tried.
 * Google Classroom is also a recording stub (callableBoundaries/callableHost.mjs).
 */
import http from 'node:http';
import https from 'node:https';
import http2 from 'node:http2';

const LOCAL = new Set(['127.0.0.1', 'localhost', '::1', '[::1]', '0.0.0.0']);
export const OUTSIDE_REFUSED = 'an outside service was refused by the callable isolation harness';
const attempts = [];

const hostOf = (target, options) => {
  try {
    if (typeof target === 'string' || target instanceof URL) return new URL(String(target)).hostname;
    if (target && typeof target === 'object' && typeof target.url === 'string') return new URL(target.url).hostname;
    const from = (target && typeof target === 'object') ? target : options;
    return String(from?.hostname || from?.host || 'localhost').replace(/:\d+$/, '');
  } catch {
    return 'unknown';
  }
};
const refuse = (host) => {
  attempts.push(host);
  return new Error(`${OUTSIDE_REFUSED} (${host})`);
};

for (const module of [http, https]) {
  for (const method of ['request', 'get']) {
    const original = module[method];
    module[method] = function guarded(target, options, ...rest) {
      const host = hostOf(target, options);
      if (!LOCAL.has(host)) throw refuse(host);
      return original.call(this, target, options, ...rest);
    };
  }
}
const connect = http2.connect;
http2.connect = function guarded(authority, ...rest) {
  const host = hostOf(authority);
  if (!LOCAL.has(host)) throw refuse(host);
  return connect.call(this, authority, ...rest);
};
const fetchOriginal = globalThis.fetch;
globalThis.fetch = async (target, init) => {
  const host = hostOf(target);
  if (!LOCAL.has(host)) throw refuse(host);
  return fetchOriginal(target, init);
};

/** How many outside calls were refused so far, and to which hosts. */
export const outsideMark = () => attempts.length;
export const outsideSince = (mark) => attempts.slice(mark);
