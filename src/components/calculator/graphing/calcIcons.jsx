import React from 'react';

/*
 * THE GRAPHING CALCULATOR'S ICONS: MathMaster's own drawings (plain strokes on
 * a 24 grid, in the colour of the text around them). No one else's artwork.
 * Every icon is decoration: the button that holds it has the name.
 */
const Icon = ({ children, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" data-gc-icon="" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const PlusIcon = () => <Icon><path d="M12 5v14M5 12h14" /></Icon>;
export const MinusIcon = () => <Icon><path d="M5 12h14" /></Icon>;
export const UndoIcon = () => <Icon><path d="M9 7 4 12l5 5" /><path d="M4 12h10a6 6 0 0 1 6 6" /></Icon>;
export const RedoIcon = () => <Icon><path d="m15 7 5 5-5 5" /><path d="M20 12H10a6 6 0 0 0-6 6" /></Icon>;
export const GearIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="6.2" />
    <circle cx="12" cy="12" r="2.2" />
    <path d="M19.2 12.0L21.6 12.0 M17.1 17.1L18.8 18.8 M12.0 19.2L12.0 21.6 M6.9 17.1L5.2 18.8 M4.8 12.0L2.4 12.0 M6.9 6.9L5.2 5.2 M12.0 4.8L12.0 2.4 M17.1 6.9L18.8 5.2" strokeWidth="3.4" strokeLinecap="butt" />
  </Icon>
);
export const HideListIcon = () => <Icon><path d="m11 6-6 6 6 6M19 6l-6 6 6 6" /></Icon>;
export const ShowListIcon = () => <Icon><path d="m5 6 6 6-6 6M13 6l6 6-6 6" /></Icon>;
export const WrenchIcon = () => <Icon><path d="M14.5 6.5a4 4 0 0 0 5 5l-9.2 9.2a2.1 2.1 0 0 1-3-3z" /><path d="m14.5 6.5 3-3" /></Icon>;
export const HomeIcon = () => <Icon><path d="m4 11 8-7 8 7" /><path d="M6 10v9h12v-9" /></Icon>;
export const CloseIcon = () => <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>;
export const MoveIcon = () => <Icon><path d="M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5" /></Icon>;
export const WarningIcon = () => <Icon><path d="M12 4 2.5 20h19z" /><path d="M12 10v5M12 17.5v.5" /></Icon>;
export const TableIcon = () => <Icon><rect x="4" y="5" width="16" height="14" rx="1.5" /><path d="M4 10h16M12 5v14" /></Icon>;
export const KeyboardShowIcon = () => (
  <Icon size={24}>
    <rect x="3" y="9" width="18" height="11" rx="2" />
    <path d="M7 13h.01M11 13h.01M15 13h.01M8 16.5h8M9 5l3-3 3 3" />
  </Icon>
);
export const KeyboardHideIcon = () => (
  <Icon size={24}>
    <rect x="3" y="3" width="18" height="11" rx="2" />
    <path d="M7 7h.01M11 7h.01M15 7h.01M8 10.5h8M9 18l3 3 3-3" />
  </Icon>
);
export const ExpandIcon = () => <Icon><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></Icon>;
export const ShrinkIcon = () => <Icon><path d="M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7" /></Icon>;
export const ResizeIcon = () => <Icon size={16}><path d="M8 5H5v3M16 19h3v-3M5 5l14 14" /></Icon>;
// "Choose a different calculator": two straight arrows, one each way (swap). Not a curved arrow: a curved one read
// as Undo beside the list's own Undo (review of #742–#747).
export const SwitchIcon = () => <Icon><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" /></Icon>;
export const FitIcon = () => <Icon><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /><circle cx="12" cy="12" r="2.2" /></Icon>;
