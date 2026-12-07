// Runs the game locally: npm start, then open http://localhost:8765
// Serves only the three game files, so the answer key and tools stay private.
// Use another port with: PORT=8080 npm start
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 8765;
const FILES = { '/': 'index.html', '/index.html': 'index.html', '/match.js': 'match.js', '/data.js': 'data.js' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

const server = http.createServer((req, res) => {
  const file = FILES[new URL(req.url, 'http://localhost').pathname];
  if (!file) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)], 'cache-control': 'no-cache' });
  fs.createReadStream(path.join(ROOT, file)).pipe(res);
});

server.on('error', err => {
  if (err.code === 'EADDRINUSE') console.error(`Port ${PORT} is already in use. Try another one: PORT=8080 npm start`);
  else console.error(err.message);
  process.exit(1);
});
server.listen(PORT, () => console.log(`ByteSync is running at http://localhost:${PORT}  (press Ctrl+C to stop)`));
