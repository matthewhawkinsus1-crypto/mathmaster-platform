import { useEffect, useState } from 'react';

// "A phone held upright", as the stylesheets mean it (WorkViewShell.css and
// App.css, max-width 600px). EnlargeableFigure keeps a private copy of this
// query for its own layout; a tool that lays itself out differently on a phone
// reads it here.
export const PHONE_WIDTH_QUERY = '(max-width: 600px)';

const matchesPhoneWidth = () => {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(PHONE_WIDTH_QUERY).matches;
  } catch {
    return false;
  }
};

// True while the window is phone width, kept current as the screen turns or the
// window is resized. Read during the first render, so a phone never draws the
// wide layout first. False where there is no window (a server render, a test).
export default function usePhoneWidth() {
  const [phone, setPhone] = useState(matchesPhoneWidth);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const query = window.matchMedia(PHONE_WIDTH_QUERY);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);
  return phone;
}
