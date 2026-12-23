// Puts the runs' raw output into one results file: node collect.mjs <out.json> <counts.json> <server.json> <offline...> -- <press...>
import { readFileSync, writeFileSync } from 'node:fs';
import { spread } from './stats.mjs';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const [out, counts, server, ...rest] = process.argv.slice(2);
const cut = rest.indexOf('--');
const offline = rest.slice(0, cut).map(read);
const runs = rest.slice(cut + 1).map((file) => ({ firstAfterStart: /first|1dol/.test(file), ...read(file) }));
const round = (value) => Math.round(value * 10) / 10;
const pressesOf = (role, warm) => runs.filter((run) => run.role === role).flatMap((run) => run.presses.filter((press) => (run.firstAfterStart && press.n === 1) !== warm));
const summary = (role) => {
  const warm = pressesOf(role, true);
  return {
    warm: { pressToReply: spread(warm.map((press) => press.ms)), ofWhichServer: spread(warm.map((press) => press.serverMs)), typed: spread(warm.filter((press) => press.kind === 'typed').map((press) => press.ms)), choice: spread(warm.filter((press) => press.kind === 'choice').map((press) => press.ms)) },
    firstPressAfterAStartMs: pressesOf(role, false).map((press) => round(press.ms)),
    presses: runs.filter((run) => run.role === role).reduce((sum, run) => sum + run.presses.length, 0),
    acceptedAndMarkedByServer: runs.filter((run) => run.role === role).flatMap((run) => run.presses).filter((press) => press.accepted && press.gradedBy === 'server').length,
    missed: runs.filter((run) => run.role === role).flatMap((run) => run.missed),
  };
};
writeFileSync(out, `${JSON.stringify({
  label: "These are emulator times on one computer. They are not slice 1a and give no classroom figure. Slice 1a (real Chromebooks, real server) still needs the marking fix on main, a go-ahead by file, and the owner's own yes for anything touching the real server. Made-up students and questions.",
  counts: read(counts), markingStepAlone: read(server), pressOnEmulators: { exitTicket: summary('dol'), quizOfMadeUpQuestions: summary('quiz') },
  noInternetToday: offline,
  rawPresses: runs.map((run) => ({ role: run.role, student: run.student, firstAfterStart: run.firstAfterStart, recordedByServer: run.recordedByServer, ms: run.presses.map((press) => round(press.ms)), serverMs: run.presses.map((press) => round(press.serverMs)) })),
}, null, 1)}\n`);
