# TEST-WARNING-AFTER-ADDED-TIME

One patch on `main` `5f52032a5c5c`, for audit eleven. No switch: it mends a fault students meet today, so merging and releasing it needs the owner's yes.

| | |
| --- | --- |
| Patch | `TEST-WARNING-AFTER-ADDED-TIME.patch` |
| sha256 | `cecb1888ade371176dc15bcd1606d3d80490d22870c379d00fa0e5ffa7f8281b` |
| Tree | `977751518f4539e592bdf754c59114b55b37495a` |

**Audit eleven: TAKE when a full run ends.** Nothing owed. The run below has ended, clean.

## What was wrong (driven on `main`, in the made-up sandbox)

1. **The teacher adds 5 minutes.** The clock read 6:27 and the screen still said "Less than 2 minutes left on this test". A screen reader said it a second time. Picture: `main-after-added-time.png`.
2. **The new end then came with no 2-minute warning.** The first look at the new deadline still held the old seconds, and that used the warning up.
3. **No teacher needed.** In a timed practice test, when module 1's time ran out, the screen said "30 seconds left on this test. When time ends, your test is turned in", with 3:26 left. Picture: `main-module-1-ended.png`.

## What happens now

The old warning goes. Each new end has its own warnings at 2 minutes and at 30 seconds. Three lines change in `src/components/assessment/ExamPrepHeader.jsx`. The words, the time, saving, turning in and grading do not change. Picture: `fixed-after-added-time.png`.

## Checks

- `tests/browser/secureTimeWarningAddedTime.mjs` (new): 13 checks, all pass; 5 fail on `main`. It opens only this machine and stops if the page is not the sandbox. No live site was opened.
- Planted faults: 3 of 3 red, in the browser check and in `tests/platform/assignmentChromeWiring.test.mjs`. That test gained three lines; nothing it asked before was changed.
- **First load: 0 bytes** on the sign-in screen and both Homes. The file that holds the code is on none of them. It grows from 30,787 to 30,802 bytes, compressed. Audit eleven's exact count is +3 bytes for a student's Home (707,582 to 707,585) and 3 fewer for a teacher's: renamed files compress a little differently.
- The shared walk `tests/browser/secureExamNavigation.mjs`: 562 pass, 2 fail. **The same 2 fail on `main`** here: this browser refuses to resize a window that is full screen, and the `backtrack` journey stops there. In a scratch copy with full screen refused, that journey runs to its end, 74 of 74.
- Ledger 0, lint 0, build 0.
- Full platform run: 22,125 tests, 22,123 pass, 0 fail, 2 skipped.

## For the integrator

The workflow is yours, so the patch does not touch it. The new check needs a step beside "Moving through a secure test" in `.github/workflows/student-runtime-browser-gates.yml`, and `'tests/browser/secureTimeWarning*',` in `scripts/lib/ciAreas.mjs`. The Chromebook lane asks for that same second line.

```yaml
      - name: A secure test's time warning after time is added
        if: ${{ !cancelled() }}
        env:
          PLAYWRIGHT_MODULE: playwright
        run: node tests/browser/secureTimeWarningAddedTime.mjs
```

**Read, not driven, and not mended here:** if a test reaches 0:00 on a device whose clock runs ahead, the screen says "Time is up. Turning in your test…". If the teacher adds time in the next few seconds, nothing seems to clear those words until the student moves to another question. It is in `SecureExamContainer.jsx`, near line 1059, which the late-answer patches change now.
