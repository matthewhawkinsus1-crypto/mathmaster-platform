/*
 * Guides among Find's results (TeacherQuickSearch.jsx), in the new teacher view
 * only. The guides are fetched when something is typed, never before. Typed
 * words go no further than the search in this browser.
 */
import { useEffect, useState } from 'react';
import { openGuide } from './openHelp.js';

export const GUIDE_KIND = 'guide';
const load = () => Promise.all([
  import('../../../platform/teacher/guides/guideSearch.js'),
  import('../../../platform/teacher/guides/guideShelf.js'),
]);

/** What Find shows: two guides at most, after the screens and before the people. */
export const withGuides = (results, guides) => {
  if (!guides.length) return results;
  const after = results.filter((entry) => entry.kind === 'screen').length;
  return [...results.slice(0, after), ...guides, ...results.slice(after)].slice(0, 8);
};

export default function useGuidesInFind(query, on) {
  const [search, setSearch] = useState(null);
  const wanted = on && query.trim().length >= 2;
  useEffect(() => {
    if (!wanted || search) return undefined;
    let closed = false;
    // A failed fetch leaves Find as it is without guides; the next letter typed tries again.
    load().then(([{ searchGuides }, { shownGuides }]) => {
      if (closed) return;
      const guides = shownGuides(globalThis.__TEACHER_GUIDES__);
      setSearch(() => (words) => searchGuides(words, guides).found);
    }).catch(() => {});
    return () => { closed = true; };
  }, [wanted, search, query]);
  if (!wanted || !search) return [];
  return search(query).slice(0, 2).map((guide) => ({ kind: GUIDE_KIND, id: guide.id, title: guide.title, subtitle: 'How to do it, step by step', open: () => openGuide(guide.id) }));
}
