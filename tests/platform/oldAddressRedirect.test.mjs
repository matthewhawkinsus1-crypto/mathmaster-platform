// THE OLD ADDRESS SENDS A VISITOR ON TO THE SAME PAGE ON MATHMASTER'S OWN
// (decision 66, the owner's, 2026-12-12 13:52 UTC: "make app.mathmasterlearning.org
// the main address ... and keep the old address working").
//
// index.html's first script, before anything else loads. Held here, by running
// that script against a stand-in `location`:
//   - exactly the two old hosts (mathmaster-aleks.web.app and
//     mathmaster-aleks.firebaseapp.com) are sent on, to the same path, query and
//     hash on https://app.mathmasterlearning.org, by location.replace (so Back
//     does not return to the old address);
//   - any other host is left alone: the new address, localhost, the emulators,
//     a preview, a look-alike host;
//   - nothing under /__/ (Firebase's own sign-in handler) is ever moved;
//   - it is the first script in the page, and small.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const NEW_ORIGIN = 'https://app.mathmasterlearning.org';
const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const match = html.match(/<script id="mm-old-address">([\s\S]*?)<\/script>/);

const run = ({ hostname, pathname = '/', search = '', hash = '' }) => {
  const moves = [];
  const location = { hostname, pathname, search, hash, replace: (to) => moves.push(['replace', to]), assign: (to) => moves.push(['assign', to]) };
  vm.runInNewContext(match[1], { location, window: { location } });
  return moves;
};

test('the redirect is index.html\'s first script, and small', () => {
  assert.ok(match, 'index.html has the old-address script');
  const head = html.slice(0, html.indexOf('</head>'));
  assert.equal(head.indexOf('<script'), head.indexOf('<script id="mm-old-address">'), 'it runs before any other script');
  assert.ok(Buffer.byteLength(match[0]) < 400, `it stays small (${Buffer.byteLength(match[0])} bytes)`);
});

test('the two old hosts go to the same path, query and hash on MathMaster\'s own address', () => {
  for (const hostname of ['mathmaster-aleks.web.app', 'mathmaster-aleks.firebaseapp.com']) {
    assert.deepEqual(run({ hostname }), [['replace', `${NEW_ORIGIN}/`]], `${hostname}: home`);
    assert.deepEqual(
      run({ hostname, pathname: '/assignments/a-1', search: '?launch=a-1&classroomCourse=c-1&classroomPublication=p-1', hash: '#q2' }),
      [['replace', `${NEW_ORIGIN}/assignments/a-1?launch=a-1&classroomCourse=c-1&classroomPublication=p-1#q2`]],
      `${hostname}: an old Classroom landing keeps its assignment`,
    );
    assert.deepEqual(run({ hostname, pathname: '/teacher/gradebook', search: '?classroomConnected=1' }), [['replace', `${NEW_ORIGIN}/teacher/gradebook?classroomConnected=1`]], `${hostname}: a teacher's page`);
  }
});

test('any other host is left alone', () => {
  for (const hostname of ['app.mathmasterlearning.org', 'localhost', '127.0.0.1', 'mathmaster-aleks--preview-1a2b.web.app', 'evil-mathmaster-aleks.web.app', 'mathmaster-aleks.web.app.example.test', 'mathmaster-aleks.vercel.app', '']) {
    assert.deepEqual(run({ hostname, pathname: '/assignments/a-1', search: '?launch=a-1' }), [], `${hostname || '(no host)'} stays`);
  }
});

test('Firebase\'s own /__/ paths are never moved, even on an old host', () => {
  for (const pathname of ['/__/auth/handler', '/__/auth/iframe', '/__/firebase/init.json']) {
    assert.deepEqual(run({ hostname: 'mathmaster-aleks.firebaseapp.com', pathname, search: '?apiKey=k' }), [], pathname);
  }
});

test('the app names MathMaster\'s own address: the build check\'s canonical origin and Google sign-in\'s authDomain', async () => {
  const { CANONICAL_ORIGIN } = await import('../../src/platform/runtime/buildFreshness.js');
  assert.equal(CANONICAL_ORIGIN, NEW_ORIGIN);
  const firebaseApp = readFileSync(new URL('../../src/firebaseApp.js', import.meta.url), 'utf8');
  assert.match(firebaseApp, /^\s*authDomain: 'app\.mathmasterlearning\.org',$/m);
});
