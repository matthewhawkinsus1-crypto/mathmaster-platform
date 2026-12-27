// firebase/app stand-in for the teacher-workflow harness. Nothing connects anywhere.
// The demo school's administrator sees Administration as a live school has it, which has no "Pre-production reset"
// tab (src/platform/runtime/liveProject.js decides by this name alone). It is a name in a page: no request is made.
import { DEMO_ADMINISTRATOR_PAGE } from './demoDistrict.js';
import { LIVE_FIREBASE_PROJECT_ID } from '../../../src/platform/runtime/liveProject.js';

const app = { name: '[harness]', options: { projectId: DEMO_ADMINISTRATOR_PAGE ? LIVE_FIREBASE_PROJECT_ID : 'mathmaster-teacher-harness' } };
export const initializeApp = () => app;
export const getApps = () => [app];
export const getApp = () => app;
