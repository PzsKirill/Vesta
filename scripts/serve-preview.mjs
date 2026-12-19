import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('../', import.meta.url);
const port = Number(process.argv[2] ?? 4173);
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const [pathname, query] = request.url.split('?');
  const localizedHome = /^\/(?:ko-kr|ko-ca|en-kr)\/?$/.test(pathname);
  if (localizedHome && pathname.endsWith('/')) {
    const location = pathname.slice(0, -1) + (query ? `?${query}` : '');
    response.writeHead(308, { Location: location }).end();
    return;
  }
  const isHomepage = localizedHome || pathname === '/' || pathname === '/index.html';
  const isAsset = /^\/assets\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:css|js|png|svg|webp|woff2)$/.test(pathname);
  if (!isHomepage && !isAsset) {
    response.writeHead(404).end();
    return;
  }

  const file = isHomepage ? 'index.html' : pathname.slice(1);
  try {
    const body = await readFile(new URL(file, root));
    response.writeHead(200, {
      'Cache-Control': 'no-store',
      'Content-Length': body.length,
      'Content-Type': contentTypes[extname(file)],
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Vesta preview: http://127.0.0.1:${server.address().port}/`);
});
