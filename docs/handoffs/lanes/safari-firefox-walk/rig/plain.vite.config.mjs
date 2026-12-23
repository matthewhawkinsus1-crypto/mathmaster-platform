import walk from './vite.config.mjs';
export default async (env) => { const base = await walk(env); return { ...base, cacheDir: `${base.root}/../rig/.vite-plain`, server: { fs: { strict: false } } }; };
