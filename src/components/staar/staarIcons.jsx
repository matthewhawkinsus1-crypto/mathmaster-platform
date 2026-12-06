/*
 * THE STAAR SCREEN'S TOOLBAR GLYPHS: MathMaster's own simple line drawings in
 * the toolbar green (plan section 3: a green glyph in a 34px ring). No TEA or
 * Cambium artwork. Each is decorative: its button carries the name.
 */
const Svg = ({ children, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-staar-icon="" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const BackGlyph = () => <Svg size={22}><path d="M15 4 7 12l8 8" /></Svg>;
export const NextGlyph = () => <Svg size={22}><path d="m9 4 8 8-8 8" /></Svg>;
export const SaveGlyph = () => (
  <Svg><path d="M5 4h11l3 3v13H5z" /><path d="M8 4v5h7V4" /><rect x="8" y="13" width="8" height="5" /></Svg>
);
export const ReferencesGlyph = () => (
  <Svg><path d="M4 5c3-1.5 5-1.5 8 0v15c-3-1.5-5-1.5-8 0z" /><path d="M12 5c3-1.5 5-1.5 8 0v15c-3-1.5-5-1.5-8 0" /></Svg>
);
export const CalculatorGlyph = () => (
  <Svg><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8" /><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18h.01M12 18h.01M15.5 18h.01" strokeWidth="2.8" /></Svg>
);
export const NotepadGlyph = () => (
  <Svg><rect x="5" y="4" width="14" height="17" rx="1.5" /><path d="M8 2.5v3M12 2.5v3M16 2.5v3M8 10h8M8 14h8M8 18h5" /></Svg>
);
export const GraphDrawGlyph = () => (
  <Svg><path d="M4 4v16h16" /><path d="M8 4v16M12 4v16M16 4v16M4 8h16M4 12h16M4 16h16" strokeWidth="0.9" /><path d="m7 17 10-10" strokeWidth="2.4" /></Svg>
);
export const LineReaderGlyph = () => (
  <Svg><path d="M4 5h16M4 19h16" /><rect x="3" y="9" width="18" height="6" rx="1" /><path d="M6 12h12" /></Svg>
);
export const ZoomOutGlyph = () => <Svg><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M7.5 10.5h6" /></Svg>;
export const ZoomInGlyph = () => <Svg><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M7.5 10.5h6M10.5 7.5v6" /></Svg>;
export const SettingsGlyph = () => (
  <Svg><circle cx="12" cy="12" r="3" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></Svg>
);
export const ToolsGlyph = () => <Svg><path d="M4 7h16M4 12h16M4 17h16" /></Svg>;
export const BellGlyph = () => (
  <Svg size={34}><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z" /><path d="M10 21a2 2 0 0 0 4 0" /></Svg>
);
export const FlagGlyph = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false" data-staar-icon=""><path d="M3 1.5v13" stroke="currentColor" strokeWidth="1.6" /><path d="M3.8 2h8.7l-2.2 3.2 2.2 3.3H3.8z" fill="#D9534F" stroke="#A33" strokeWidth=".6" /></svg>
);
export const UnansweredGlyph = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false" data-staar-icon=""><path d="M8 1.5 15 14.5H1z" fill="#F7941D" stroke="#B3650C" strokeWidth=".8" /><path d="M8 6v4.2" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /><circle cx="8" cy="12.4" r=".95" fill="#fff" /></svg>
);
// Not checked yet: an answer is there but does not count. A dashed circle
// around a pencil dot, unlike the ▲ of a blank question; no colour alone.
export const UncheckedGlyph = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false" data-staar-icon=""><circle cx="8" cy="8" r="6.4" fill="#FFF4CC" stroke="#8A5A00" strokeWidth="1.4" strokeDasharray="2.4 1.6" /><path d="M5.2 10.8 10.4 5.6" stroke="#8A5A00" strokeWidth="1.6" strokeLinecap="round" /></svg>
);
export const UpDownChevron = () => (
  <svg width="8" height="10" viewBox="0 0 8 10" aria-hidden="true" focusable="false" data-staar-icon=""><path d="M1 4 4 1l3 3M1 6l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
);
