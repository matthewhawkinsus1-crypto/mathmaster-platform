/*
 * ONE SETTINGS SURFACE IN BOTH TEACHER VIEWS
 * (docs/handoffs/lanes/teacher-settings-notes-helper.md, piece C).
 *
 * CLASSIC_STARTING_VALUES puts "How new lessons start" in the Classic view's
 * Class settings, where the new view already has it. It opens the same page:
 * nothing about the page, what it saves or who may save it changes. OFF as
 * shipped.
 *
 *   Only the browser reads it, and only the Classic workspace: vite.config.js
 *   defines globalThis.__CLASSIC_STARTING_VALUES__ from it. Off, the row and
 *   the import of its code fold away, and the built files are byte for byte
 *   what they were before it existed.
 *
 *   It needs TEACHING_SETTINGS: with that off there is no page to open, so
 *   the build's define is both switches together. And it is the Classic
 *   view's alone: the new view draws the same screen as its Schedule, and has
 *   the page in Class settings, so the row is not drawn there.
 *
 * tests/platform/classicStartingValues.test.mjs holds both states.
 */
import { teachingSettingsOn } from './teachingSettingsSwitch.mjs';

export const CLASSIC_STARTING_VALUES = false;
export const classicStartingValuesOn = () => (globalThis.__CLASSIC_STARTING_VALUES__ ?? CLASSIC_STARTING_VALUES) === true && teachingSettingsOn();
