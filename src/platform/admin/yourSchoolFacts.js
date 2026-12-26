import { createContext } from 'react';

/**
 * What the teacher workspace already holds that "Your school" shows: the bell
 * schedule, the marking periods and the time. The workspace gives it; the page
 * reads it. In no build while the switch is off (./yourSchoolSwitch.js).
 */
export const YourSchoolFacts = /* @__PURE__ */ createContext(null);
