import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';

const routes = new Map([
  ['/', 'index.html'], ['/index.html', 'index.html'],
  ['/assets/style.css', 'assets/style.css'], ['/assets/app.js', 'assets/app.js'],
  ['/videos/tangente.mp4', 'videos/tangente.mp4'], ['/videos/variations.mp4', 'videos/variations.mp4'],
]);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mp4': 'video/mp4' };
const port = Number(process.env.PREVIEW_PORT || 4173);

const server = createServer(async (request, response) => {
  const path = routes.get(new URL(request.url, 'http://localhost').pathname);
  if (!path || (request.method !== 'GET' && request.method !== 'HEAD')) {
    response.writeHead(404).end();
    return;
  }
  const url = new URL(`../docs/${path}`, import.meta.url);
  try {
    const { size } = await stat(url);
    const headers = { 'Content-Type': types[extname(path)], 'Content-Length': size };
    if (request.method === 'HEAD') {
      response.writeHead(200, headers).end();
      return;
    }
    const stream = createReadStream(url);
    stream.on('error', () => response.destroy());
    response.writeHead(200, headers);
    stream.pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});

server.listen(port, '127.0.0.1', () => console.log(`Aperçu local http://127.0.0.1:${port}/`));
