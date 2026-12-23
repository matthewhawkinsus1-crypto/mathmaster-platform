// The plain harness pages (port 5199), with the live settings swapped as well.
import app from './app.vite.config.mjs';
import { work } from './where.mjs';
export default async (env) => ({ ...(await app(env)), cacheDir: `${work}/.vite-plain`, server: { host: '127.0.0.1', port: 5199, strictPort: true, fs: { strict: false } } });
