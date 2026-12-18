import {createReadStream} from 'node:fs'
import {current,fileOf} from './tools/edition-index.mjs'

// This acceleration is for the loopback dev preview only. A static build
// reconstructs each date locally and never downloads an entire mesh.
// Edits to a date or its dependencies immediately bypass a stale package.
export default {
  // The contributor preview has its own server and local module alias.
  optimizeDeps:{entries:['index.html']},
  server:{watch:{ignored:['**/.atlas-cache/**']}},
  plugins:[{
    name:'local-atlas-dates',
    configureServer(server){
      server.middlewares.use((req,res,next)=>{
        const m=/^\/_atlas\/dates\/(-?\d{1,6})\.bin$/.exec(req.url??'')
        if(req.method!=='GET'||!m)return next()
        const year=Number(m[1])
        const record=current(year)
        res.setHeader('Cache-Control','no-store')
        if(!record){
          res.statusCode=204
          return res.end()
        }
        res.setHeader('Content-Type','application/octet-stream')
        res.setHeader('Content-Length',record.bytes)
        const file=createReadStream(fileOf(year),{highWaterMark:1024*1024})
        res.on('close',()=>file.destroy())
        file.on('error',()=>res.destroy())
        file.pipe(res)
      })
    }
  }]
}
