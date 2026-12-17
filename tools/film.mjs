// Render the actual production tour at fixed clock intervals for a portable
// silent film. This is deliberately separate from real-time performance tests.
import {chromium} from '@playwright/test'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const fps=60,seconds=18
const folder='test-results/amboise/'
mkdirSync(folder,{recursive:true})
const destination=folder+'Amboise-'+Date.now()+'.mp4'
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
let browser,movie
try{
  browser=await chromium.launch({headless:true,channel:process.env.ATLAS_CHANNEL||(process.platform==='win32'?'msedge':undefined)})
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window)
    const queue=new Map()
    let serial=0,now
    window.requestAnimationFrame=fn=>{queue.set(++serial,fn);return serial}
    window.cancelAnimationFrame=id=>queue.delete(id)
    window.nextFrame=async dt=>{
      if(!queue.size)throw Error('Animation stopped')
      now=(now??performance.now())+dt
      const batch=[...queue.values()]
      queue.clear()
      for(const fn of batch)fn(now)
      for(const a of document.getAnimations()){
        if(a.playState!=='paused'){a.pause();a.currentTime=0}
        else a.currentTime+=dt
      }
      await new Promise(resolve=>raf(()=>raf(()=>resolve())))
    }
  })
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?site=amboise&tour=1')
  await page.waitForFunction(()=>!document.querySelector('#boot')&&document.querySelector('#scale span')?.textContent==='1000 km',null,{polling:50})
  await page.evaluate(()=>document.fonts.ready)
  movie=spawn('ffmpeg',['-nostdin','-n','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
    '-an','-c:v','libx264','-threads','6','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',destination],
    {stdio:['pipe','ignore','inherit'],windowsHide:true})
  let problem
  movie.on('error',err=>{problem=err})
  movie.stdin.on('error',err=>{problem=err})
  const done=once(movie,'close').catch(err=>{problem=err;return [-1]})
  for(let i=0;i<fps*seconds;i++){
    if(problem)throw problem
    assert.deepEqual(errors,[])
    if(i)await page.evaluate(dt=>window.nextFrame(dt),1000/fps)
    if(i%fps===0)console.log('Frame',i,await page.locator('#scale span').textContent())
    const data=await page.screenshot({type:'jpeg',quality:96})
    if(!movie.stdin.write(data))await Promise.race([once(movie.stdin,'drain'),done])
  }
  movie.stdin.end()
  const [code]=await done
  if(problem)throw problem
  assert.equal(code,0)
  assert.match(await page.locator('#detail').innerText(),/Anthoine Olivier/)
  assert.deepEqual(errors,[])
  console.log('Finished',destination)
}finally{
  if(movie&&movie.exitCode===null)movie.stdin.destroy()
  await browser?.close()
  await server.close()
}
