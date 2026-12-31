# Two mends to the first sign-in patches

**Nothing here is merged, released or turned on before the owner's yes by number.** Two patches, in this order, on the launch line `claude/lane-after-release-set` at `a3d74e2c1d` (tree `889640d1dd816d73f1938835c060786115ba956c`).

| Patch | Tree after it | sha256 | Needed before |
|---|---|---|---|
| `0001-Connecting-Google-…` | `ffbfe19ff115e5995e93b3c7554adcb51bd99de9` | `3c63a3994a4574cf8977c2548d8861a90af02ceebea4f57a25b409db683e4b75` | step 1 is asked of the owner |
| `0002-A-student-s-first-sign-in-…` | `06d4c1e7ba3ab00241fd5ff0801aa4a9d1b0b443` | `f7550cd1030e0c6083958a5b70485d738d26b720a74fad5c9c30d9d803058381` | set-up codes are turned on |

## 0001: the help under the code box when a student connects Google

- **What was wrong:** the help said "If your teacher gave you none, leave this empty." While set-up codes are off, the class code is always needed, so a student who did that read "That class code does not look right."
- **Now:** "It is on your slip, or your teacher shows it in class. No code? Ask your teacher." It is true with set-up codes on and off.
- The box is not marked as required. The screen does not know whether set-up codes are on, and while they are on a student with a PIN needs no code.
- **The owner said yes to the new words (Q893).** The note inside the patch still says they wait; the patch was not cut again for that.

## 0002: a student's first sign-in and who may set it up

While set-up codes are off, as shipped, every step and every word is as it was.

## Checks

- `test:student-first-sign-in:emulator`: 40 of 40, one new. The new test, and the new test of the help, each fail without their mend.
- The switch ledger: every hunk has a box. The data map is up to date.
- 2,513 platform tests round them: none failed. The browser journey: 32 checks, run by audit eleven, which takes both patches.

**Release:** the first is website only, the second functions only. No rule, index, new function or schedule.
