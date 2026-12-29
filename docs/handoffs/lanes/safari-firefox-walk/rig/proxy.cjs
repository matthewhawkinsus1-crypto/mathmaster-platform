// A proxy that refuses everything and logs it: for programs that honour a proxy setting, Java above all. From audit three.
const fs = require('node:fs'); const http = require('node:http');
const log = (line) => fs.appendFileSync(process.env.RIG_PROXY_LOG, `${JSON.stringify({ at: new Date().toISOString(), ...line })}\n`);
const server = http.createServer((q, r) => { log({ method: q.method, url: q.url, agent: q.headers['user-agent'] }); r.statusCode = 403; r.end('refused by the rig'); });
server.on('connect', (q, socket) => { log({ method: 'CONNECT', url: q.url, agent: q.headers['user-agent'] }); socket.end('HTTP/1.1 403 Refused\r\n\r\n'); });
server.listen(8899, '127.0.0.1');
