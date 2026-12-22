/*
 * A SCREEN CHOSEN IN THE NAVIGATION OPENS BESIDE IT (WCAG 2.4.3, 4.1.3).
 *
 * The first visit to a screen waits for its code. Drawn at once, that wait took
 * the whole workspace off the page, and the button pressed and the keyboard's
 * place with it. As a transition, the screen before stays until the new one is
 * here. The words are for the status line above the content; they are empty
 * until a first choice, so nothing is said on arrival.
 */
import { useState, useTransition } from 'react';

export function useScreenOpening() {
  const [opening, startOpening] = useTransition();
  const [chosen, setChosen] = useState(false);
  return {
    opening,
    openingWords: opening ? 'Opening the screen…' : chosen ? 'The screen is open.' : '',
    openScreen: (open) => { setChosen(true); startOpening(open); },
  };
}
