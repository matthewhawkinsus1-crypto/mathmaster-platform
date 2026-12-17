import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const read = (path) => fs.readFileSync(path, 'utf8');

test('production Classroom launches are pinned to MathMaster\'s own address (decision 66)', () => {
  const config = read('functions/lib/config.js');
  const server = functionsBackendSource();

  assert.match(config, /CANONICAL_STUDENT_APP_BASE_URL = "https:\/\/app\.mathmasterlearning\.org"/);
  assert.match(config, /CANONICAL_FUNCTIONS_BASE_URL = CANONICAL_STUDENT_APP_BASE_URL/);
  assert.match(config, /function readStudentAppBaseUrl\(\)/);
  assert.match(config, /FUNCTIONS_EMULATOR === "true"/);
  assert.match(config, /return CANONICAL_STUDENT_APP_BASE_URL/);

  const launchStart = server.indexOf('exports.resolveLaunchToken = onRequest');
  const launchEnd = server.indexOf('exports.getAssignmentByLaunchId', launchStart);
  const launch = server.slice(launchStart, launchEnd);

  assert.match(launch, /const appBaseUrl = readStudentAppBaseUrl\(\)/);
  assert.doesNotMatch(launch, /readPublicEnv\("APP_BASE_URL"/);
});

test('Google OAuth returns to the same canonical app', () => {
  const server = functionsBackendSource();
  const start = server.indexOf('exports.oauthCallback = onRequest');
  const end = server.indexOf('exports.getClassroomConnectionStatus', start);
  const callback = server.slice(start, end);

  assert.match(callback, /const appBaseUrl = readStudentAppBaseUrl\(\)/);
  assert.doesNotMatch(callback, /readPublicEnv\("APP_BASE_URL"/);
});

test('Classroom diagnostics expose and flag a stale configured app host', () => {
  const server = functionsBackendSource();
  assert.match(server, /checks\.configuredAppBaseUrl = readPublicEnv\("APP_BASE_URL"\)/);
  assert.match(server, /checks\.canonicalAppBaseUrl = CANONICAL_STUDENT_APP_BASE_URL/);
  assert.match(server, /Student launches are being forced to/);
});

test('deployment templates name MathMaster\'s own address for the app, the launch links and the OAuth return', () => {
  const envExample = read('functions/.env.example');
  const projectExample = read('functions/env.mathmaster-aleks.example');

  for (const example of [envExample, projectExample]) {
    assert.match(example, /^APP_BASE_URL=https:\/\/app\.mathmasterlearning\.org$/m);
    assert.match(example, /^FUNCTIONS_BASE_URL=https:\/\/app\.mathmasterlearning\.org$/m);
    assert.match(example, /^GOOGLE_OAUTH_REDIRECT_URI=https:\/\/app\.mathmasterlearning\.org\/oauthCallback$/m);
    assert.doesNotMatch(example, /cloudfunctions\.net|web\.app/i);
  }
  assert.doesNotMatch(envExample, /vercel\.app/i);
  assert.doesNotMatch(projectExample, /vercel\.app/i);
});
