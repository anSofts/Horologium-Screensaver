// Take labels, defaults and choices from the same registry used by the web panel.
import { build } from 'vite';
import { writeFile } from 'node:fs/promises';
const result = await build({configFile:false, publicDir:false,
  build:{write:false,target:'es2022',lib:{entry:'../../src/saver/settings.ts',formats:['es']}}});
const [chunk] = [result].flat().flatMap(r => r.output);
const {defaults,labels,choices,names} = await import('data:text/javascript;base64,'+Buffer.from(chunk.code).toString('base64'));
await writeFile(process.argv[2], JSON.stringify({keys:Object.keys(defaults),defaults,labels,choices,names}));
