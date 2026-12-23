# The phone-round check waits for the first frame

Test files only. Asked for by the integrator after #955's red job (Student Pass 3 Emulator Journeys, live challenge shell, scene `phone-round`), 23 December.

- Patch: `PHONE-ROUND-LATE-FIRST-FRAME.patch`, sha256 `86a203fc28041c5093580b934de89a1a705717231737457f14f57cb92113b2d4`
- Base: main `6cfea1a5890eb515ea1d28558202664943730452`. Tree: `09f606ccc35375c457db9cdddbe75b7eedf7c086`

## What was wrong

The check writes down where the question is at every drawn frame. It took both phones offline and read that record before either page had drawn one. The empty record was reported as a question that moved ("its top, in the page, was at []"). The next step of the same run read the same record 20 seconds later and passed.

Row 232, the change in #955, has no part in it: the pages this check opens never load the three program files it changes.

## What changes

- The watch has begun only once the question's first place is written down.
- An empty record is still a finding, but it says "the question's place was never read, so whether it held is not known".
- What counts as a move is the same: more than one pixel, even for one frame.

## Proof, the scene `phone-round` in a real browser with the emulator

| Tree | Runs | Said "moved" |
| --- | --- | --- |
| Main | 5 | 0 |
| #955's head `d432ab6b99` | 5 | 0 |
| Main, first frame of round 2 held back 0.7 s | 2 | 2, both phones, `[]`: CI's exact words |
| This patch, the same late frame | 2 | 0 |
| This patch, no late frame | 1 | 0 |

Every run here also lists three console errors about a math font, because these test copies share their packages through a link. CI's log has none.

## Checks

- Full platform suite on this tree: 22,453 tests, 22,451 pass, 0 fail, 2 skipped.
- Audit eleven: take, nothing owed. It ran the whole check on this tree: exit 0, all eleven scenes, no findings.
- Ledger 0, lint 0. The test file for these checks: 8 pass. Three deliberate faults each turned a test red.
- One old test line matched the check's source text. It is replaced by two tests that run the watch itself on a page whose frames come only when told to.

## Not checked

- The red was forced here, not caught happening by itself.
