import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { CATALOGUE, type CatalogueEntry } from './src/calibres/catalogue.ts';

/** The little of Node's request and response that is used here: the project does without Node's types. */
interface Request { url?: string }
interface Response { writeHead(status: number, headers: Record<string, string>): void; end(body?: string): void }
type Handler = (req: Request, res: Response, next: (error?: unknown) => void) => void;

const TEMPLATE = 'calibres/template/index.html';
const HTML = { 'Content-Type': 'text/html; charset=utf-8' };

const fill = (html: string, { meta }: CatalogueEntry): string => html
  .replace('%TITLE%', `Horologium — ${meta.maker} ${meta.name}`)
  .replace('%DESCRIPTION%', `${meta.maker} ${meta.name}, ${meta.kind.en.toLowerCase()}: interactive 3D simulation in the browser. Independent educational project.`);

/** One real page for every calibre, from one template: addresses work on any static host, without rewriting rules. */
function calibrePages(): Plugin {
  const missing = (res: Response): void => {
    res.writeHead(404, HTML);
    res.end(readFileSync('public/404.html'));
  };
  /** Answers as a static host does: adds the final slash, and an unknown calibre is an error. */
  const guard = (serve: (entry: CatalogueEntry, url: string, res: Response) => Promise<void> | null): never => {
    const handler: Handler = (req, res, next) => {
      const [path, query] = (req.url ?? '').split('?');
      const match = /^\/calibres\/([^/]+)(\/(?:index\.html)?)?$/.exec(path);
      if (!match || match[1] === 'index.html') return next();
      const entry = CATALOGUE.find((c) => c.slug === match[1]);
      if (!entry) return missing(res);
      if (!match[2]) {
        res.writeHead(301, { Location: `${path}/${query ? `?${query}` : ''}` });
        res.end();
        return;
      }
      const work = serve(entry, req.url ?? '', res);
      if (work) work.catch(next);
      else next();
    };
    return handler as never;
  };
  return {
    name: 'calibre-pages',
    enforce: 'post',
    configureServer(server) {
      server.middlewares.use(guard(async (entry, url, res) => {
        const html = await server.transformIndexHtml(url, fill(readFileSync(TEMPLATE, 'utf8'), entry));
        res.writeHead(200, HTML);
        res.end(html);
      }));
    },
    configurePreviewServer(server) {
      server.middlewares.use(guard(() => null));
    },
    generateBundle(_, bundle) {
      const page = bundle[TEMPLATE];
      if (page?.type !== 'asset') throw new Error('The page of the calibres was not built');
      for (const entry of CATALOGUE) this.emitFile({ type: 'asset', fileName: `calibres/${entry.slug}/index.html`, source: fill(String(page.source), entry) });
      delete bundle[TEMPLATE];
    },
  };
}

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [calibrePages()],
  server: { port: 5173 },
  build: { target: 'es2022', chunkSizeWarningLimit: 1200, rollupOptions: { input: ['index.html', 'escapements/index.html', TEMPLATE] } },
  test: {
    environment: 'node',
    // Each worker is a process with its own compiler and garbage collector. One for every core makes them wait for each other
    // and saves no time: on 14 cores, 8 workers finish as soon as 13 and the longest tests take half as long.
    maxWorkers: '60%',
    projects: [
      { extends: true, test: { name: 'checks', include: ['tests/**/*.test.ts'], exclude: ['tests/performance/**'] } },
      // Speed is measured when nothing else of the suite is running.
      { extends: true, test: { name: 'performance', include: ['tests/performance/**/*.test.ts'], fileParallelism: false, sequence: { groupOrder: 1 } } },
    ],
  },
});
