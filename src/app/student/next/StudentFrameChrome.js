/*
 * THE NEW STUDENT VIEW'S CHROME: a later file, fetched only on a device opted
 * in while the build's switch is on (studentFrameSlot.js).
 *
 * Slice 1a: it draws nothing yet. While it is mounted the page carries
 * <html data-student-view="new">, which the frame's stylesheet will need
 * (slice 1b); before it arrives, and after a failure, the page is today's.
 * The rail, the top bar, the bottom bar and the rest come in slices 1b and 1c
 * (docs/plans/2026-12-19-student-view-build-design-check.md, section 8).
 */
import { useEffect } from 'react';

export default function StudentFrameChrome() {
  useEffect(() => {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    if (!root) return undefined;
    root.dataset.studentView = 'new';
    return () => { delete root.dataset.studentView; };
  }, []);
  return null;
}
