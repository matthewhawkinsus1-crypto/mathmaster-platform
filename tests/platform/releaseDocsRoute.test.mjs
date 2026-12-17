// The release documents name one release route: scripts/release-firebase.mjs.
//
// Pins, against the files themselves:
// - AGENTS.md's "For a normal release" block runs the release tool and no raw
//   rules command;
// - the Deploy guide's Block 2 runs the release tool, and no code block in the
//   guide runs scripts/deploy-v5-preproduction.sh;
// - every finish line the guide quotes is a line the tool really prints;
// - every script that still deploys Firestore rules or indexes by a raw
//   `firebase deploy` is named in AGENTS.md as not a release route.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BUILD_INFO_FUNCTION, VERIFY_FUNCTIONS, buildReleasePlan } from '../../scripts/lib/releasePlan.mjs';

const read = (file) => fs.readFileSync(file, 'utf8');
const agents = read('AGENTS.md');
const guide = read('docs/DEPLOY_FROM_CLOUD_SHELL.md');
const releaseScript = read('scripts/release-firebase.mjs');
const hostingWrapper = read('scripts/deploy-hosting-resilient.sh');
const packageScripts = JSON.parse(read('package.json')).scripts;

const section = (text, heading, nextHeadingPattern) => {
  const start = text.indexOf(heading);
  assert.ok(start >= 0, `missing section: ${heading}`);
  const rest = text.slice(start + heading.length);
  const end = rest.search(nextHeadingPattern);
  return end >= 0 ? rest.slice(0, end) : rest;
};
const codeBlocks = (text) => [...text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((match) => match[1]);
const rawRulesCommand = /firebase deploy[^\n]*--only[^\n]*firestore:rules/;

test('AGENTS.md: the normal release is the release tool, not a raw rules command', () => {
  const block = section(agents, 'For a normal release', /\nRules for every agent\/operator:/);
  const code = codeBlocks(block).join('\n');
  assert.match(code, /node scripts\/release-firebase\.mjs --execute/);
  assert.doesNotMatch(code, rawRulesCommand);
  assert.doesNotMatch(code, /firebase deploy/);
});

test('Deploy guide: Block 2 runs the release tool, and no code block runs the v5 helper', () => {
  const block2 = section(guide, '## Block 2', /\n## /);
  const code = codeBlocks(block2).join('\n');
  assert.match(code, /node scripts\/release-firebase\.mjs\n/);
  assert.match(code, /node scripts\/release-firebase\.mjs --execute/);
  assert.match(code, /npm ci --prefix functions-path-admin/);
  assert.doesNotMatch(code, rawRulesCommand);
  for (const block of codeBlocks(guide)) {
    assert.doesNotMatch(block, /deploy-v5-preproduction\.sh/, 'no code block in the Deploy guide may run the v5 helper');
  }
  assert.doesNotMatch(guide, /preferred deployment is the guarded one-command helper/);
});

test('Deploy guide: every quoted finish line is a line the tools really print', () => {
  assert.doesNotMatch(guide, /=== MathMaster production deploy completed ===/,
    'the release tool never prints the v5 helper\'s finish line');
  const block2 = section(guide, '## Block 2', /\n## /);
  const finish = section(block2, 'Finish line (the tool\'s own last lines', /\nThe tool exits 0/);
  const lines = codeBlocks(finish).join('\n').split('\n').filter(Boolean);
  assert.ok(lines.length >= 4);
  const printed = [
    [/^Release complete: /, /`Release complete: \$\{report\.targets\.join\(', '\)\}\.`/, releaseScript],
    [/^Functions verified: platformBuildInfo serves /, /`Functions verified: \$\{outcome\.verification\.function\} serves /, releaseScript],
    [/^Browser access verified: /, /`Browser access verified: \$\{outcome\.access\.detail\}\.`/, releaseScript],
    [/^Live site started cleanly\.$/, /console\.log\('Live site started cleanly\.'\)/, releaseScript],
  ];
  for (const line of lines) {
    const match = printed.find(([quoted]) => quoted.test(line));
    assert.ok(match, `the guide quotes a finish line no tool prints: ${line}`);
    assert.match(match[2], match[1], 'the tool still prints that line');
  }
  assert.match(guide, /=== Firebase Hosting deploy completed and verified ===/);
  assert.match(hostingWrapper, /echo "=== Firebase Hosting deploy completed and verified ==="/);
});

test('Deploy guide: the quoted "Release complete" line is the one a release of all five parts prints', () => {
  // release-firebase.mjs prints report.targets: every step's target but the
  // verify step, so the browser-access check (access:functions) is in it.
  assert.match(releaseScript, /targets: \[\.\.\.new Set\(steps\.map\(\(step\) => step\.target\)\.filter\(\(target\) => target !== VERIFY_FUNCTIONS\)\)\]/);
  const steps = buildReleasePlan({
    targets: ['firestore:indexes', 'functions', 'functions:path-admin', 'firestore:rules', 'hosting'],
    allFunctions: [BUILD_INFO_FUNCTION, 'calibrateLiveChallengeClock', 'closeOverdueLiveChallengeRounds', 'syncGradeToClassroom', 'syncSectionGradeToClassroom', 'inspectStudentResponse', 'listClasses'],
    groupSize: 8,
    expectedGitSha: 'f'.repeat(40),
  });
  const targets = [...new Set(steps.map((step) => step.target).filter((target) => target !== VERIFY_FUNCTIONS))];
  const line = `Release complete: ${targets.join(', ')}.`;
  const block2 = section(guide, '## Block 2', /\n## /);
  const quoted = codeBlocks(block2).join('\n').split('\n').filter((entry) => entry.startsWith('Release complete: '));
  assert.deepEqual(quoted, [line]);
});

test('AGENTS.md names every script that still deploys Firestore rules or indexes raw', () => {
  const deploy = section(agents, '## Deploy', /\n## /);
  const offenders = [];
  for (const file of fs.readdirSync('scripts').filter((name) => name.endsWith('.sh'))) {
    const commands = read(`scripts/${file}`).split('\n').filter((line) => !/^\s*#/.test(line));
    if (commands.some((line) => /^\s*firebase deploy\b.*(firestore:|\$FIRESTORE_TARGETS)/.test(line))) {
      const npmName = Object.entries(packageScripts).find(([, command]) => command.trim() === `bash scripts/${file}`)?.[0];
      offenders.push({ what: `scripts/${file}`, names: [`scripts/${file}`, ...(npmName ? [`npm run ${npmName}`] : [])] });
    }
  }
  for (const [name, command] of Object.entries(packageScripts)) {
    if (/firebase deploy\b[^&|;]*firestore:/.test(command)) offenders.push({ what: `npm run ${name}`, names: [`npm run ${name}`] });
  }
  assert.ok(offenders.length >= 5, `expected the known raw deployers, found ${offenders.map((o) => o.what).join(', ')}`);
  for (const { what, names } of offenders) {
    assert.ok(names.some((name) => deploy.includes(`\`${name}\``)),
      `${what} deploys Firestore rules or indexes by a raw command; AGENTS.md's Deploy section must name it as not a release route`);
  }
});
