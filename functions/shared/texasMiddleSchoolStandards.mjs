// Grades 6 to 8 of the Texas standards registry (texasStandards.mjs), by name.
import { GRADE_6_TEKS, GRADE_7_TEKS, GRADE_8_TEKS } from './texasStandards.mjs';

export { GRADE_6_TEKS, GRADE_7_TEKS, GRADE_8_TEKS };
export const TEXAS_MIDDLE_SCHOOL_TEKS = [...GRADE_6_TEKS, ...GRADE_7_TEKS, ...GRADE_8_TEKS];
