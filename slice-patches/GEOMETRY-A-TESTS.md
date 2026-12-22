# GEOMETRY-A-TESTS: delivery note

Tests only, asked for by audit ten on Shapes on the Plane.

- **Base:** `2d0ced810da2a6d45a7420ee4b387e3bab1cc158`, the head of GEOMETRY-A-SHAPES-ON-THE-PLANE. It adds one new test file, so it applies after any later Geometry patch too.
- **Patch:** `slice-patches/GEOMETRY-A-TESTS.patch` (1 commit). **Head commit:** `04ef23281b07d66687aa7ee17bbb5103fa3ae203`; **tree:** `a2567328de45b4e19b02eee604b189736a7cfc33`.
- **sha256:** `12dd004d4d3d4b3459b20a5ab2b75ea94cfad513158aeaa59a3adf07d02afc97`.

| Test | Turns red when |
|---|---|
| A rule with thirds: `x/3` is right for a dilation by 1/3, `0.33x` is not | `toFixed(9)` becomes `toFixed(3)` in `tidy` |
| A question with an `assessmentContext` is stopped in Pre-Flight | that check is removed |

Both pass; both faults were planted and turn red. Lint exit 0. No code changed, so the full suite was not run again.
