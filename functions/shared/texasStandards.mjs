// THE TEXAS STANDARDS REGISTRY: every fact about a standard, with its wording.
//
// Loading this file puts each official text on its standard, as `description`,
// for the whole program: the standards are the same objects
// texasStandardFacts.mjs hands out. So any module that shows, searches or
// stores a standard's wording imports this one, directly or through a module
// it uses, and has it from the start.

import { ALL_TEXAS_MATH_STANDARDS } from './texasStandardFacts.mjs';
import { TEXAS_STANDARD_DESCRIPTIONS } from './texasStandardDescriptions.mjs';

ALL_TEXAS_MATH_STANDARDS.forEach((standard) => { standard.description = TEXAS_STANDARD_DESCRIPTIONS[standard.code]; });

export * from './texasStandardFacts.mjs';
