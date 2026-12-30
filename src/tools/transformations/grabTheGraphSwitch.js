/*
 * GRAB THE GRAPH: ITS ONE SWITCH.
 *
 * OFF as shipped. The build turns it into the constant
 * globalThis.__GRAB_THE_GRAPH__ (vite.config.js). The Transformations Lab asks
 * that constant in one place (TransformationsLab.jsx, the "match" panel), so
 * set to false the built files are byte for byte what they were before the
 * handles existed. In node, where nothing defines it, it reads undefined: off
 * as well.
 *
 * On, a student matching an absolute value graph can drag its vertex (h, k)
 * and an arm (a), or type in the same boxes as before; what is sent and how it
 * is graded do not change. Turning it on in a release is the owner's decision.
 * tests/platform/grabTheGraphFold.test.mjs holds it false.
 */
export const GRAB_THE_GRAPH = false;
