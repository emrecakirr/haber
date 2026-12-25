import {readFile} from 'node:fs/promises';import {gzipSync} from 'node:zlib';
await import('./topla.mjs');
for(const f of['feeds','hafta','bilgi']){const b=gzipSync(await readFile(`site/veri/${f}.json`)).toString('base64');for(let i=0;i<b.length;i+=8000)console.log(`@@${f}@${b.slice(i,i+8000)}`)}
