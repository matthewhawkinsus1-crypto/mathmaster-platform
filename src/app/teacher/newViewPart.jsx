/*
 * ONE PIECE OF THE NEW TEACHER VIEW INSIDE A CLASSIC SCREEN'S OWN CODE.
 *
 * `nv` is what the workspace hands the new view's screens (null with the
 * switch off: nothing is drawn and nothing is fetched). `part` names the
 * piece (./newViewScreens.jsx), `given` is what it is drawn from. The code
 * comes from the list the new view's screens always come from, so it is
 * inside their error boundary. For screens fetched on demand only.
 */
import { Suspense, lazy } from 'react';

const Screens = lazy(() => import('./nextViewPanels.js').then((panels) => panels.NewViewScreens()));

export default function NewViewPart({ nv = null, part, given }) {
  return nv ? <Suspense fallback={null}><Screens w={nv} part={part} given={given} /></Suspense> : null;
}
