# When the platform pauses a Test

**Q789 (yes, 30 December 2026): when the platform itself pauses a Test, the Test's clock stops, and the platform never turns
it in while it is paused.** Patch 01 is that yes, kept in Q844. 02
and 03 go out with it as patches of their own (Q845). No stored work is graded again. Audit seven: TAKE on all three.

| Patch | What it does |
| --- | --- |
| `01-PLATFORM-PAUSE-STOPS-THE-CLOCK` | The clock stops at the pause and starts again when the teacher lets the student back in. Neither the scheduled job nor the student's own page can turn the Test in meanwhile. The teacher still can. |
| `02-A-FRESH-COUNT-ON-THE-RETURN` | When the teacher lets the student back in, the count toward the next pause starts again. The teacher still sees the full total. |
| `03-A-HELD-KEY-COUNTS-ONCE` | One press is one event. |

Apply in number order with `git apply --index`. 02 needs 01. 03 stands alone. The two folders hold the same change. Only the
switch ledger's records differ, and one test that is not on main (see Runs).

`on-main/` goes on main `23f5bdcca7c9`. It also applies cleanly to main `666581f983f9` (tree after all three `df4af65c29de`; tests not run there). `launch-list/` goes on the end of the
launch list's fourth step (61, tree `d2941fbe7e47`), in a step of its own.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `on-main/01-PLATFORM-PAUSE-STOPS-THE-CLOCK.patch` | `956d181ab362e45c18966691bd9e7619cf19d6db7a1dcb92a606a43846a42b4b` | `947997876ce2` |
| `on-main/02-A-FRESH-COUNT-ON-THE-RETURN.patch` | `85f33aed381aee64ff9b38a03c60714fd8769a592140bccd58032ba5b322a058` | `62e618c3a2ba` |
| `on-main/03-A-HELD-KEY-COUNTS-ONCE.patch` | `e8d69a10c1bf1957549cc12c2955ef3ef17add778856f1cf37f1cf495b57a291` | `4df734c5ff94` |
| `launch-list/01-PLATFORM-PAUSE-STOPS-THE-CLOCK.patch` | `9307405e110a8d602c18c69fa3b8bfe06122b0af28e392453b65e7a1c7955647` | `d9c180a428f7` |
| `launch-list/02-A-FRESH-COUNT-ON-THE-RETURN.patch` | `7224ac15c197de88108db2cf70355f53a7f82339f581fa78fd4f59484ef24f18` | `c1a14bbe397e` |
| `launch-list/03-A-HELD-KEY-COUNTS-ONCE.patch` | `e8d69a10c1bf1957549cc12c2955ef3ef17add778856f1cf37f1cf495b57a291` | `85fa0594f570` |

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
- A Test already paused when this is released: if its teacher also closed and reopened the assessment while it was paused, that
  stretch is given back twice. The stored record cannot tell the two apart. It is rare, and in the student's favour.
- A Test paused and let back in while the release is still going out loses the time of that pause, as it does today.
- Server and website: the server first or together. With the server alone, an open page's clock is put right within 5 seconds.

## Runs

The switch ledger is clean after every patch on both bases. Each patch passes the tests of its own step without the next.
Twenty planted faults, all caught.

The whole run, on the launch-list end tree `85fa0594f570`:

| Run | Result |
| --- | --- |
| Platform tests | 26,187 pass, 0 fail, 2 skipped by their own rule |
| Callable boundaries / isolation (emulator) | 206 / 5, 0 fail |
| Challenge finish | 920, 0 fail |
| Test Cycle certification | 41, 0 fail |
| Secure Test navigation | 26, 0 fail |
| Secure Test auto-finalize | 17, 0 fail |
| Browser: secure Test navigation | 718 pass, 0 fail |
| Browser: a secure Test in the new student view | 209 pass, 0 fail |
| Polish screens | 28 of 28 |
| First load: sign-in / student Home / teacher Home | 133,820 / 629,041 / 758,593 gzip bytes, no change |

`launch-list/01` also changes one test that is not on main, `maintenanceTestStart`: the maintenance rule does not let a stopped clock
start again in the 15 minutes before a closing, and a Test the platform paused now has a stopped clock.
