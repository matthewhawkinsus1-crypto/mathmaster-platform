# When the platform pauses a Test

**Q789 (yes, 30 December 2026): when the platform itself pauses a Test, the Test's clock stops, and the platform never turns
it in while it is paused.** Patch 01 is that yes. 02 and 03 are the integrator's order of the same day; Q789's words do not
name them, so each is a patch of its own and can wait for its own yes. No stored work is graded again.

| Patch | What it does |
| --- | --- |
| `01-PLATFORM-PAUSE-STOPS-THE-CLOCK` | The clock stops at the pause and starts again when the teacher lets the student back in. Neither the scheduled job nor the student's own page can turn the Test in meanwhile. The teacher still can. |
| `02-A-FRESH-COUNT-ON-THE-RETURN` | When the teacher lets the student back in, the count toward the next pause starts again. The teacher still sees the full total. |
| `03-A-HELD-KEY-COUNTS-ONCE` | One press is one event. |

Apply in number order with `git apply --index`. 02 needs 01. 03 stands alone. The two folders hold the same change; only the
switch ledger's records and the lines around them differ.

`on-main/` goes on main `23f5bdcca7c9`. `launch-list/` goes on the end of the launch list's third step (57z7, tree `1417aa82a3cc`).

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `on-main/01-PLATFORM-PAUSE-STOPS-THE-CLOCK.patch` | `ffd3d27b0012125fec4756b07293150ae9567103f605c041fd907160fcbdbbad` | `add003eacbc9` |
| `on-main/02-A-FRESH-COUNT-ON-THE-RETURN.patch` | `4f2da0673d1fbba17a7d683788f7cb6c48a547b9aa39e6fe15f2cf0be7822bd5` | `e7d3f135bf0e` |
| `on-main/03-A-HELD-KEY-COUNTS-ONCE.patch` | `51d6377e3429211d431fd56247d61dbf6d02ece525215c4dd8a9a837863d21ca` | `6eacd0e613c6` |
| `launch-list/01-PLATFORM-PAUSE-STOPS-THE-CLOCK.patch` | `f6bb38699d4c53876a81316febfca906904af17d7af78d9ed7d917cd8205809d` | `c1cb6d951987` |
| `launch-list/02-A-FRESH-COUNT-ON-THE-RETURN.patch` | `89864e41cfc3a0eca95df8284549e9399506404d9278d0cd42ab93bbf3454651` | `d1f7295c1393` |
| `launch-list/03-A-HELD-KEY-COUNTS-ONCE.patch` | `51d6377e3429211d431fd56247d61dbf6d02ece525215c4dd8a9a837863d21ca` | `69b2761afe09` |

## What people see

- **The student**, on the pause screen: "Your answers are saved **and your time is stopped**." The timer stands still. On the
  list of tests: "Your timer is stopped: about 9 minutes are left. It starts again when your teacher continues the test."
- **The teacher**: the same buttons. Pause, +5 min, let back in and Submit work as before. The Integrity column and the Test
  Cycle row show everything that was counted, before and after a return.

![The pause screen](student-pause.png)

## Extra time

The time paused is given back exactly as it was, on top of the student's own limit; it is never multiplied. Tested at 1, 1.5 and
2 times, with minutes the teacher added, with a pause before this one, and with the teacher pausing the assessment at the same time.

## Tests already paused when this goes out

A Test paused before the release is stopped from the moment it was paused, so its student gets that time back too. One paused
after its time was already up waits for the teacher, who can add time or submit it. No stored record is rewritten for this.

## To know

- A paused Test now waits for as long as the teacher leaves it. While a course Test waits, the class's answers stay held, as
  they do for a teacher's own pause.
- Server and website: the server first or together. With the server alone, an open page's clock is put right within 5 seconds.

## Runs

On the launch-list end tree: callable boundaries 206, isolation 5, challenge finish 913, Test Cycle certification 41, secure
test navigation 26, abandoned tests 17, none failed. The switch ledger is clean after every patch, on both bases, and each patch
passes the tests of its own step without the next. Sixteen planted faults, all caught. The platform suite, the browser checks, the screens and the first-load bytes are running.

`launch-list/01` also changes one test that is not on main, `maintenanceTestStart`: the maintenance rule does not let a stopped clock
start again in the 15 minutes before a closing, and a Test the platform paused now has a stopped clock.
