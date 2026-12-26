import {build} from 'vite'
import {writeFile} from 'node:fs/promises'
const result = await build({configFile:false, publicDir:false,
  build:{write:false,target:'es2020',lib:{entry:'probe.ts',name:'Probe',formats:['iife']}}})
const [chunk] = [result].flat().flatMap(r=>r.output)
await writeFile(process.argv[2], chunk.code+';window.macTestImage')
