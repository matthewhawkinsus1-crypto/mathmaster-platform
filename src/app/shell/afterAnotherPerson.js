import { createContext, useContext } from 'react';

/**
 * Whether somebody else was signed in on this page before the person App is for
 * (AppShell.jsx). The address and the Classroom link the page was opened at were then
 * the first person's.
 */
export const AfterAnotherPerson = createContext(false);
export const useAfterAnotherPerson = () => useContext(AfterAnotherPerson);
