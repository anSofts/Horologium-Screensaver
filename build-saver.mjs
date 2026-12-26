import { build } from 'vite';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
const result = await build({
  configFile: false,
  publicDir: false,
  build: {
    write: false,
    target: 'es2020',
    minify: true,
    lib: { entry: 'src/saver/main.ts', name: 'Horologium', formats: ['iife'] },
  },
});
const chunks = [result].flat().flatMap((r) => r.output);
if (chunks.length !== 1 || chunks[0].type !== 'chunk') throw Error('Expected self-contained JS');
const html = await readFile('src/saver/page.html', 'utf8');
await mkdir('dist-saver', { recursive: true });
await writeFile(
  'dist-saver/index.html',
  html.replace('/*bundle*/', () => chunks[0].code.replace(/<\/script/gi, '<\\/script')),
);
