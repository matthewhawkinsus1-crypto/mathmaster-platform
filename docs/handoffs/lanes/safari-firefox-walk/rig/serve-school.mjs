// Serves a built demo school; any address without a file gets the school's page. node serve.mjs <folder> <port>
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const [folder, port] = [path.resolve(process.argv[2]), Number(process.argv[3])];
const page = path.join(folder, 'tests/browser/teacherWorkflow/index.html');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.wav': 'audio/wav', '.png': 'image/png' };
http.createServer((request, response) => {
  const file = path.join(folder, path.normalize(decodeURIComponent(request.url.split('?')[0])));
  const found = file.startsWith(folder) && fs.existsSync(file) && fs.statSync(file).isFile();
  if (!found && path.extname(file) && path.extname(file) !== '.html') { response.writeHead(404); response.end(); return; }
  response.writeHead(200, { 'content-type': types[path.extname(found ? file : page)] || 'application/octet-stream' });
  fs.createReadStream(found ? file : page).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`serving ${folder} on ${port}`));
