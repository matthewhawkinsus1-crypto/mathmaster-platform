// Where things are. RIG_TREE: the checkout under test (default: this one). RIG_SCHOOL_TREE: one with the demo school's files.
import path from 'node:path';
export const rig = import.meta.dirname;
export const tree = path.resolve(process.env.RIG_TREE || path.join(rig, '../../../../..'));
export const schoolTree = path.resolve(process.env.RIG_SCHOOL_TREE || tree);
export const work = path.resolve(process.env.RIG_WORK || '/tmp/mathmaster-rig');
export const PROJECT = 'demo-browser-walk';
