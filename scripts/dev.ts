import indexHtml from '../index.html';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const port = Number(process.env.PORT ?? 3100);

const server = Bun.serve({
  port,
  development: {
    hmr: true,
    console: true,
  },
  routes: {
    '/': indexHtml,
    '/index.html': indexHtml,
    '/r/*': (req) => {
      const url = new URL(req.url);
      const rel = url.pathname.replace(/^\/+/, '');
      if (rel.includes('..') || !rel.endsWith('.json')) {
        return new Response('Not found', { status: 404 });
      }
      const filePath = join(process.cwd(), rel);
      if (!existsSync(filePath)) {
        return new Response('Not found', { status: 404 });
      }
      return new Response(Bun.file(filePath), {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'access-control-allow-origin': '*',
        },
      });
    },
  },
});

console.log(`ui.goker.dev local hub running at ${server.url}`);
console.log(`  Registry index: ${server.url}r/registry.json`);
