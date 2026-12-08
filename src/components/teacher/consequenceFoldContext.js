/*
 * WHETHER THE INTEGRITY CONSEQUENCE FORM IS DRAWN FOLDED.
 *
 * False everywhere by default: the classic gradebook draws the form open, as
 * it always has. The new teacher view provides `true` around its gradebook
 * (docs/plans/2026-12-07-teacher-view-redesign.md, section 3.4: the form is
 * closed until the teacher asks for it). The form, its checks and its
 * callable are the same either way.
 */
import { createContext } from 'react';

export const ConsequenceFoldContext = createContext(false);
