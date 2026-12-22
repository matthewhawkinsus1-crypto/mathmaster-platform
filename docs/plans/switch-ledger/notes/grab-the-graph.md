# Grab the Graph (lane: build grab the graph)

Five hunks in `src/tools/transformations/`, all box **b (behind the build switch `GRAB_THE_GRAPH`, off)**.

With the switch on, matching an absolute value graph in the Transformations Lab gives the student two handles on the grid: the vertex slides the graph, the arm makes it steeper or flips it. The a, h and k boxes stay beside the equation. With the switch off the student sees today's panel.

`vite.config.js` turns `globalThis.__GRAB_THE_GRAPH__` into `false`, so the build drops the panel, its arithmetic and both imports. Shown two ways: two exact builds (same commit stamp and time), main and this change with the switch off, have no difference under `diff -r`; and `tests/platform/grabTheGraphFold.test.mjs` reads the source and holds the shape that makes it fold: one use of the panel, behind the constant, and nothing in the new files that runs on load.

Nothing on the server changes. The answer sent is still a, h and k, and `tests/platform/grabTheGraphModel.test.mjs` puts what the handles give through the real grader. `src/components/CoordinatePlane.jsx` is not touched.
