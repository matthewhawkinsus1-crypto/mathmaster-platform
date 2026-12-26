// THE LAUNCH CERTIFICATIONS FINISH A MATCH ONLY ONCE EVERY SCREEN'S STANDINGS LISTENER HAS DELIVERED.
//
// "Graph the Line Sprint, 30 students" failed at random in CI (#913 and #902,
// 22 December 2026): one screen of thirty needed the final standings repair
// after a normal finish. The cause is the Firestore emulator, not the match:
// a listener added to an open Listen stream whose first snapshot has not come
// back when a commit lands can be sent the document from before the commit,
// after it, and never the committed one (tests/integration/support/
// screensHeardStandings.mjs has the measurement). The certifications now wait
// for every screen's standings listener to have delivered before they finish.
//
// Here: the rule that says which screens are still waiting, the wait itself
// with the clock held, and that every finish in both certifications follows
// it and still asserts that no screen needed the repair.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { screenHeardClose, standingsNotYetHeard, waitForStandingsHeard } from '../integration/support/screensHeardStandings.mjs';

const read = (file) => readFileSync(new URL(`../integration/${file}`, import.meta.url), 'utf8');
const screens = (...list) => new Map(list.map((view) => [view.studentId, view]));
const CLOSED = Object.freeze({ status: 'running', currentRound: 2, roundState: 'closed', roundVersion: 7 });
const OPEN = Object.freeze({ status: 'running', currentRound: 2, roundState: 'open', roundVersion: 6 });
const view = (studentId, fields = {}) => ({ studentId, roomId: 'room-1', online: true, frozen: false, standingsHeard: true, room: { ...CLOSED }, ...fields });

test('a screen is still waiting when its standings listener is attached and has delivered nothing', () => {
  const views = screens(
    view('heard'),
    view('attached-not-heard', { standingsHeard: false }),
    view('no-listener', { standingsHeard: null }),
    view('offline', { standingsHeard: false, online: false }),
    view('frozen', { standingsHeard: false, frozen: true }),
    view('another-room', { standingsHeard: false, roomId: 'room-2' }),
    view('not-on-a-room', { standingsHeard: false, roomId: null }),
  );
  assert.deepEqual(standingsNotYetHeard(views, 'room-1'), [{ studentId: 'attached-not-heard', why: 'listener silent' }]);
  assert.deepEqual(standingsNotYetHeard(views, 'room-2'), [{ studentId: 'another-room', why: 'listener silent' }]);
  assert.deepEqual(standingsNotYetHeard(new Map(), 'room-1'), []);
  assert.deepEqual(standingsNotYetHeard(null, 'room-1'), []);
});

// Audit four's gap: in a question-set game a screen attaches its listener when
// it hears the round close. Until then it has no listener (null), and a wait
// that only looks at attached listeners passes it over; it then attaches as
// the finish commits.
test('a screen with no listener yet, whose room is still open where the server has closed the round, is still waiting', () => {
  const views = screens(
    view('on-the-close'),
    view('still-open', { standingsHeard: null, room: { ...OPEN } }),
    view('a-round-behind', { standingsHeard: null, room: { ...CLOSED, currentRound: 1 } }),
    view('older-version', { standingsHeard: null, room: { ...CLOSED, roundVersion: 6 } }),
    view('no-room-yet', { standingsHeard: null, room: null }),
    view('offline-and-behind', { standingsHeard: null, room: { ...OPEN }, online: false }),
    view('frozen-and-behind', { standingsHeard: null, room: { ...OPEN }, frozen: true }),
    view('elsewhere', { standingsHeard: null, room: { ...OPEN }, roomId: 'room-2' }),
    view('closed-no-listener', { standingsHeard: null }),
  );
  assert.deepEqual(standingsNotYetHeard(views, 'room-1', CLOSED), [
    { studentId: 'still-open', why: 'close not heard' },
    { studentId: 'a-round-behind', why: 'close not heard' },
    { studentId: 'older-version', why: 'close not heard' },
    { studentId: 'no-room-yet', why: 'close not heard' },
  ]);
  // A silent listener is named as that, whatever the room says.
  assert.deepEqual(standingsNotYetHeard(screens(view('silent', { standingsHeard: false, room: { ...OPEN } })), 'room-1', CLOSED), [{ studentId: 'silent', why: 'listener silent' }]);
});

test('nothing is asked that the server does not say: a round the server has open has no close to be behind on', () => {
  // Graph Feature Rush finishes with its round open.
  const views = screens(view('playing', { standingsHeard: null, room: { ...OPEN } }), view('listening', { standingsHeard: true, room: { ...OPEN } }));
  assert.deepEqual(standingsNotYetHeard(views, 'room-1', OPEN), []);
  assert.deepEqual(standingsNotYetHeard(views, 'room-1', null), []);
  assert.deepEqual(standingsNotYetHeard(views, 'room-1', {}), []);
});

test('a screen has heard the close when its room is closed on the same round at the server\'s version or later', () => {
  assert.equal(screenHeardClose(view('a'), CLOSED), true);
  assert.equal(screenHeardClose(view('a', { room: { ...CLOSED, roundVersion: 8 } }), CLOSED), true);
  assert.equal(screenHeardClose(view('a', { room: { ...CLOSED, roundVersion: 6 } }), CLOSED), false);
  assert.equal(screenHeardClose(view('a', { room: { ...CLOSED, currentRound: 3 } }), CLOSED), false);
  assert.equal(screenHeardClose(view('a', { room: { ...OPEN, roundVersion: 7 } }), CLOSED), false);
  assert.equal(screenHeardClose(view('a', { room: null }), CLOSED), false);
});

// A farm whose screens hear their standings at given clock times; the clock moves only when the wait sleeps.
const heldClock = (heardAt) => {
  let nowMs = 0;
  const slept = [];
  let reads = 0;
  let roomReads = 0;
  return {
    farm: { views: async () => { reads += 1; return screens(...Object.entries(heardAt).map(([id, at]) => view(id, { standingsHeard: nowMs >= at }))); } },
    room: async () => { roomReads += 1; return { ...CLOSED }; },
    roomReads: () => roomReads,
    now: () => nowMs,
    sleep: async (ms) => { slept.push(ms); nowMs += ms; },
    slept,
    reads: () => reads,
  };
};

test('the wait returns the moment every screen has heard, and not before', async () => {
  const clock = heldClock({ a: 0, b: 120, c: 260 });
  await waitForStandingsHeard({ farm: clock.farm, room: clock.room, roomId: 'room-1', label: 'sprint', pollMs: 50, now: clock.now, sleep: clock.sleep });
  assert.equal(clock.now(), 300, 'the first poll at or after 260 ms');
  assert.deepEqual(clock.slept, [50, 50, 50, 50, 50, 50]);
});

test('with every screen already heard it reads once and does not sleep', async () => {
  const clock = heldClock({ a: 0, b: 0 });
  await waitForStandingsHeard({ farm: clock.farm, room: clock.room, roomId: 'room-1', label: 'sprint', now: clock.now, sleep: clock.sleep });
  assert.equal(clock.reads(), 1);
  assert.equal(clock.roomReads(), 1, "the server's room is read with the screens");
  assert.deepEqual(clock.slept, []);
});

test('a screen that never hears fails the scenario, by name, and is not waited for without end', async () => {
  const clock = heldClock({ a: 0, 'never-1': Infinity, 'never-2': Infinity });
  // A wait with no end would spin here for ever: the held clock gives it a bound to trip over.
  const sleep = clock.sleep;
  clock.sleep = async (ms) => { assert.ok(clock.now() < 5_000, 'the wait went on past its limit'); await sleep(ms); };
  await assert.rejects(
    waitForStandingsHeard({ farm: clock.farm, room: clock.room, roomId: 'room-1', label: 'classic', timeoutMs: 1_000, pollMs: 100, now: clock.now, sleep: clock.sleep }),
    (error) => {
      assert.match(error.message, /^classic: before the finish, 2 screens were not ready for it in 1000 ms: never-1 \(listener silent\), never-2 \(listener silent\)$/);
      return true;
    },
  );
  assert.equal(clock.now(), 1_000);
});

test('the wait covers a screen that hears the close late and only then attaches', async () => {
  // The screen hears the close at 200 ms, attaches then, and its listener delivers at 320 ms.
  let nowMs = 0;
  const farm = { views: async () => screens(view('late', nowMs < 200 ? { standingsHeard: null, room: { ...OPEN } } : { standingsHeard: nowMs >= 320 })) };
  await waitForStandingsHeard({ farm, room: async () => ({ ...CLOSED }), roomId: 'room-1', label: 'sprint', pollMs: 50, now: () => nowMs, sleep: async (ms) => { assert.ok(nowMs < 5_000); nowMs += ms; } });
  assert.equal(nowMs, 350, 'not at 0 ms, when it had no listener; not at 200 ms, when it had just attached');
});

test('the wait refuses to run without the server\'s room', async () => {
  await assert.rejects(waitForStandingsHeard({ farm: { views: async () => screens() }, roomId: 'room-1', label: 'rush' }), /rush: waitForStandingsHeard needs the server's room/);
});

test('the simulated screen reports its standings listener: none, attached and silent, or heard', () => {
  const student = read('support/liveChallengeSimStudent.mjs');
  assert.match(student, /standingsHeard: standingsFor \? listenerFresh\.standings : null,/);
  // Attaching makes it silent again, and only a delivery the screen is given makes it heard.
  const wrapper = student.slice(student.indexOf('watchLiveChallengeStandings: (roomId, onValue, onError) => {'), student.indexOf('watchLiveChallengePlayerSummary: (roomId, ownStudentId, onValue, onError) => {'));
  assert.match(wrapper, /listenerFresh\.standings = false;[\s\S]*return service\.watchLiveChallengeStandings\(roomId, \(snapshot\) => \{[\s\S]*listenerFresh\.standings = true;\n\s*onValue\?\.\(snapshot\);/);
  // A final kept from the screen on purpose (loseFinalStandings) is not a delivery.
  assert.ok(wrapper.indexOf('tally.finalRepair.lostFinals += 1;') < wrapper.indexOf('listenerFresh.standings = true;'));
});

for (const [file, finishes] of [['lineGraphLaunch/lineGraphLaunchCertification.test.mjs', 3], ['liveChallengeLaunch/liveChallengeLaunchCertification.test.mjs', 5]]) {
  test(`${file}: every finish follows the wait, and no finish is without it`, () => {
    const source = read(file);
    assert.match(source, /^import \{ waitForStandingsHeard \} from '\.\.\/support\/screensHeardStandings\.mjs';$/m);
    const lines = source.split('\n');
    const finishLines = lines.map((line, index) => [line, index]).filter(([line]) => /await teacherCall\(entry, 'finishLiveChallenge', \{ roomId \}\);/.test(line));
    assert.equal(finishLines.length, finishes, 'the finishes this test knows of');
    for (const [, index] of finishLines) {
      const before = lines.slice(Math.max(0, index - 4), index).filter((line) => !/eslint-disable-next-line|^\s*\/\/|const finishSentAt = Date\.now\(\);/.test(line)).at(-1);
      assert.match(before, /^\s*await waitForStandingsHeard\(\{ farm, roomId, label(?:: '\w+')?, room: \(\) => roomOf\(roomId\) \}\);$/, `line ${index + 1}: the wait before the finish, reading the server's room`);
    }
    assert.equal((source.match(/waitForStandingsHeard\(/g) || []).length, finishes);
    // A time measured from the finish is taken after the wait, so the wait is not counted in it.
    for (const [index, line] of lines.entries()) {
      if (!/const finishSentAt = Date\.now\(\);/.test(line)) continue;
      assert.match(lines[index + 1], /await teacherCall\(entry, 'finishLiveChallenge', \{ roomId \}\);/, `line ${index + 1}: finishSentAt is taken on the line before the finish`);
    }
    // What the finish must do is unchanged: no screen may need the repair.
    assert.match(source, /a screen needed the final standings repair after a normal finish \(a lost delivery\)/);
    // And a screen that did need it says what it heard.
    assert.match(source, /heard \$\{JSON\.stringify\(view\.stats\??\.finalHeard \|\| \[\]\)\}/);
  });
}

test('the simulated screen keeps what it heard about the finish, in order, and only the last sixteen', () => {
  const student = read('support/liveChallengeSimStudent.mjs');
  for (const note of ["noteFinalHeard('standings listener attached');", 'noteFinalHeard(`standings ${snapshot?.kind || \'none\'}`);', "noteFinalHeard('repair asked');", "noteFinalHeard('repair read');", "noteFinalHeard('repair applied');", "noteFinalHeard(`room finished (final ${missing ? 'missing' : 'not missing'})`);"]) {
    assert.ok(student.includes(note), note);
  }
  assert.match(student, /const FINAL_HEARD_KEEP = 16;/);
  assert.match(student, /if \(tally\.finalHeard\.length > FINAL_HEARD_KEEP\) tally\.finalHeard\.shift\(\);/);
});
