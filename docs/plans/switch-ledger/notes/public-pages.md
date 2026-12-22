# Public pages (lane `claude/lane-public-pages`)

Privacy, Terms and Contact, their links on the sign-in page and at the foot of a
student's screens. The integrator's brief of 22 December 2026: three addresses that
open without signing in, behind one switch that ships off. No decision number: the
words are drafts for the owner's own review (`docs/handoffs/lanes/public-pages.md`).

- **(b), all 13 hunks: behind `PUBLIC_PAGES`, off.** The build turns the switch into
  the constant `globalThis.__PUBLIC_PAGES__`. `src/main.jsx`, `src/LoginScreen.jsx`
  and `src/components/student/BuildStamp.jsx` each ask it in one conditional whose
  other branch is what the file drew before. The new files under `src/app/public/`
  are reached only through those conditionals, and the page itself only through a
  folded `lazy()`. The switch's own file holds only `false`.

Off, the built app is byte for byte `main`'s: the lane page carries the two-build
`diff -r`. Held between builds by `tests/platform/publicPagesFold.test.mjs` and
`tests/platform/publicPagesLinks.test.mjs`.
