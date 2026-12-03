import { useEffect, useState } from 'react';

// Phone width, as the stylesheets mean it (WorkViewShell.css, max-width 600px),
// kept current as the screen turns. The same small hook EnlargeableFigure.jsx
// keeps for itself, shared so a tool can lay itself out for a phone.
//
// Safe where there is no window (the node render the directions tests use):
// there it answers false, the wider layout.
export const PHONE_WIDTH_QUERY = '(max-width: 600px)';

const readPhoneWidth = () => typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia(PHONE_WIDTH_QUERY).matches;

export default function usePhoneWidth() {
  const [phone, setPhone] = useState(readPhoneWidth);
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
