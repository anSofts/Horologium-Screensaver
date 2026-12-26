// npm run previews: draws the pictures of the landing page with a local Chrome (set CHROME to use another one).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';

const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = mkdtempSync(join(tmpdir(), 'horologium-previews-'));
let finish;
const finished = new Promise((resolve, reject) => {
  finish = resolve;
  setTimeout(() => reject(new Error('No pictures after 90 s')), 90000).unref();
});
const receive = {
  name: 'receive-previews',
  configureServer(server) {
    server.middlewares.use('/previews/', async (req, res, next) => {
    if (req.method !== 'POST') return next();
    const parts = [];
    for await (const part of req) parts.push(part);
    const name = req.url.slice(1);
    if (name === 'done') finish();
    else if (/^[\w-]+$/.test(name)) {
      writeFileSync(`src/landing/previews/${name}.webp`, Buffer.concat(parts));
      console.log(name, Buffer.concat(parts).length);
    }
    res.end();
    });
  },
};
const server = await createServer({ plugins: [receive], server: { port: 5199, strictPort: true, hmr: false, watch: null } });
await server.listen();
const browser = spawn(chrome, ['--headless=new', '--window-size=900,900', `--user-data-dir=${profile}`, '--no-first-run', 'http://localhost:5199/tools/previews/index.html'], { stdio: 'ignore' });
try {
  await finished;
} finally {
  browser.kill();
  await new Promise((resolve) => { if (browser.exitCode !== null || browser.signalCode) resolve(); else browser.once('exit', resolve); });
  await server.close();
  // The helpers of the browser may write for a moment after it has closed.
  rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
}
