// The command chooses one trusted local module. HTTP requests cannot select a file.
import {lstatSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createServer,normalizePath} from 'vite'

const repo=fileURLToPath(new URL('../',import.meta.url))
const root=join(repo,'tools','landmark-preview')

export function selectModel(input){
  if(input===undefined)return join(root,'example.ts')
  const file=input.replaceAll('\\','/').replace(/^\.\//,'')
  if(!/^src\/landmarks\/[a-z0-9][a-z0-9-]*\.ts$/.test(file)||/\/(con|prn|aux|nul|com\d|lpt\d)\.ts$/.test(file))
    throw Error('Use src/landmarks/<lowercase-slug>.ts or omit the path for the example.')
  for(const folder of ['src','src/landmarks']){
    if(!lstatSync(join(repo,folder),{throwIfNoEntry:false})?.isDirectory())throw Error('Expected a local directory at '+folder)
  }
  const path=join(repo,file)
  if(!lstatSync(path,{throwIfNoEntry:false})?.isFile())throw Error('Expected a regular file at '+file)
  return path
}

export async function preview(input,port=5186){
  const model=normalizePath(selectModel(input))
  const app=await createServer({
    root,configFile:false,envDir:false,publicDir:false,appType:'mpa',
    cacheDir:join(root,'node_modules/.vite'),optimizeDeps:{noDiscovery:true},
    resolve:{alias:{'@landmark':model}},
    server:{port,host:'127.0.0.1',cors:false,open:false,
      fs:{allow:[root,join(repo,'src'),join(repo,'public/fonts'),join(repo,'public/atlas.svg')]},
      headers:{'Content-Security-Policy':"default-src 'self'; img-src 'self' data:; connect-src 'self' ws://127.0.0.1:*; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"}},
  })
  await app.listen()
  return app
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv.length>3)throw Error('Pass one landmark module at a time.')
  const app=await preview(process.argv[2])
  app.printUrls()
}
