// The public download and the viewer must reconstruct the identical database.
import {difference,restore} from '../src/jerusalem/transfer.ts'
import {readFileSync,writeFileSync,copyFileSync,statSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {strict as assert} from 'node:assert'
const root=new URL('../',import.meta.url)
for(const name of ['dem','map']){
  const folder=new URL('dist/survey/jerusalem/',root)
  const original=readFileSync(new URL(name+'.bin',folder))
  const encoded=gzipSync(name==='dem'?difference(original):original,{level:9})
  const test=gunzipSync(encoded)
  assert.ok(original.equals(name==='dem'?Buffer.from(restore(test)):test))
  writeFileSync(new URL(name+'.pack',folder),encoded)
  console.log(name,original.length,'→',encoded.length,'bytes, lossless')
}
copyFileSync(new URL('LICENSE',root),new URL('dist/LICENSE.txt',root))
const credits=readFileSync(new URL('THIRD_PARTY.md',root),'utf8')
  .replaceAll('](LICENSE)','](LICENSE.txt)')
  .replace(/\]\(public\/([^)]+)\)/g,(_,path)=>{
    // Static origins do not list folders. Link directories to their source
    // tree, and fail the build if a file cited in the credits is missing.
    const item=statSync(new URL('dist/'+path,root))
    const base=item.isDirectory()?'https://github.com/ariel-nathan/atlas/tree/main/public/':'/'
    return ']('+base+path+')'
  })
  .replaceAll('](docs/','](https://github.com/ariel-nathan/atlas/blob/main/docs/')
writeFileSync(new URL('dist/THIRD_PARTY.md',root),credits)
