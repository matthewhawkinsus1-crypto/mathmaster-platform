import { createContext } from 'react';

/**
 * True under a page that already shows this screen's title as its own level-2
 * heading (the new view's Families > Failure notices). The screen then draws no
 * title, keeps it as the part's name, and its headings go up one level.
 */
export const PageSaysTheTitle = createContext(false);
