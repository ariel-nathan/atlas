import {readFileSync,existsSync,mkdirSync,statSync} from 'node:fs'
import {resolve,relative,dirname} from 'node:path'
import {createHash} from 'node:crypto'

const root=process.cwd()
const cache=resolve(root,'.atlas-cache/jerusalem')
export const fileOf=year=>resolve(cache,year+'.bin')
export const recordOf=year=>resolve(cache,year+'.json')
export function prepareFolder(){mkdirSync(cache,{recursive:true})}

// Follow the writer and every local source it imports, including helpers
// under a year directory. Repainting the toolbar does not invalidate the
// historical plan. A changed terrain file, planner or house builder does.
function dependencies(entry,files){
  const file=resolve(root,entry)
  if(files.has(file))return
  const text=readFileSync(file,'utf8')
  files.set(file,text)
  for(const [,spec] of text.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g)){
    const path=resolve(dirname(file),spec)
    dependencies(existsSync(path+'.ts')?path+'.ts':path,files)
  }
}
export function stamp(owner){
  if(!/^[a-z][a-z0-9-]*$/.test(owner))throw Error('Invalid period')
  const files=new Map()
  for(const token of ['edition','elevation','reconstruction','spatial','periods/'+owner])
    dependencies('src/jerusalem/'+token+'.ts',files)
  const hash=createHash('sha256')
  for(const [name,contents] of files){
    hash.update(relative(root,name).replaceAll('\\','/')+'\0'+contents+'\0')
  }
  for(const file of ['public/engine/geography.wasm','public/survey/jerusalem/dem.bin'])
    hash.update(readFileSync(file))
  return hash.digest('hex')
}
export function current(year){
  try{
    const record=JSON.parse(readFileSync(recordOf(year),'utf8'))
    if(record.year===year&&statSync(fileOf(year)).size===record.bytes&&stamp(record.owner)===record.hash)return record
  }catch{ /* Partial caches and edited modules fall back to a live build. */ }
}
