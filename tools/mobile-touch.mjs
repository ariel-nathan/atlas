// Emulate a phone on the public entry page with default quality and no stats.
// Remove pointer events in the test page to exercise Touch Events in isolation.
import {strict as assert} from 'node:assert'
import {chromium} from '@playwright/test'
import {preview} from 'vite'

let server,browser
try{
  if(!process.argv[2])server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
  const url=process.argv[2]||server.resolvedUrls.local[0]
  const channel=process.env.ATLAS_CHANNEL??(process.platform==='win32'?'msedge':undefined)
  browser=await chromium.launch({headless:true,channel})
  const page=await browser.newPage({hasTouch:true,isMobile:true,deviceScaleFactor:3,viewport:{width:440,height:956}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('crash',()=>errors.push('Page crashed'))
  await page.addInitScript(()=>{
    for(const name of ['pointerdown','pointermove','pointerup','pointercancel']){
      addEventListener(name,e=>{
        if(e.pointerType==='touch'&&e.target.closest?.('.j-track,.j-cut'))e.stopImmediatePropagation()
      },true)
    }
  })
  await page.goto(url)
  await page.locator('#boot').waitFor({state:'detached'})
  if(await page.locator('.intro-skip').isVisible())await page.locator('.intro-skip').tap()
  const track=page.locator('.j-track')
  await track.waitFor()
  assert.equal(await page.locator('#reader').getAttribute('data-quality'),'mobile')
  await track.evaluate(el=>{
    el.setPointerCapture=()=>{throw new DOMException('Capture unavailable','NotFoundError')}
  })
  const cdp=await page.context().newCDPSession(page)
  const send=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{...point,id:1}]:[]})
  const at=async index=>page.locator('.j-tick i').nth(index).evaluate(el=>{
    const r=el.getBoundingClientRect()
    const x=r.x+r.width/2,y=r.y+r.height/2
    if(!document.elementFromPoint(x,y)?.closest('.j-track'))throw Error('Timeline is covered')
    return {x,y}
  })
  async function settled(year){
    await page.waitForFunction(year=>{
      const slider=document.querySelector('.j-track')
      return !slider.classList.contains('seeking')&&slider.getAttribute('aria-busy')!=='true'&&
        new URLSearchParams(location.search).get('year')===String(year)&&
        document.querySelector('.j-context strong').textContent.includes(String(year))
    },year,{timeout:8000})
    console.log('Selected',year)
  }
  await settled(1912)
  const tap=async index=>{
    const {x,y}=await at(index)
    await page.touchscreen.tap(x,y)
  }
  await tap(18)
  await settled(1935)
  await send('touchStart',await at(18))
  const destination=await at(15)
  await send('touchMove',{...destination,y:destination.y-74})
  await page.waitForFunction(()=>document.querySelector('.j-track.seeking')?.getAttribute('aria-valuenow')==='15',null,{timeout:3000})
  assert.equal(await track.locator('.j-tick.selected').getAttribute('data-index'),'15','Thumb must move before liftoff')
  await send('touchEnd')
  await settled(1865)
  await send('touchStart',await at(15))
  await send('touchCancel')
  await page.locator('.j-track.seeking').waitFor({state:'detached',timeout:3000})
  await tap(17)
  await settled(1912)
  // A mouse should also be able to leave the track when capture is unavailable.
  const from=await at(17),to=await at(18)
  await page.mouse.move(from.x,from.y)
  await page.mouse.down()
  await page.mouse.move(to.x,to.y-72)
  await page.mouse.up()
  await settled(1935)
  await track.dispatchEvent('click', {clientX:from.x,clientY:from.y})
  await settled(1912)
  await page.locator('button[data-action=compare]:visible').first().tap()
  await page.locator('.j-handle').waitFor()
  const handle=await page.locator('.j-handle').boundingBox()
  const y=handle.y+handle.height/2
  await send('touchStart',{x:handle.x+handle.width/2,y})
  await send('touchMove',{x:308,y})
  await send('touchEnd')
  await page.waitForFunction(()=>Math.abs(Number(new URLSearchParams(location.search).get('split'))-.7)<.01,null,{timeout:3000})
  assert.deepEqual(errors,[])
  console.log('Touch-only tap, drag, cancel, mouse without capture, click and comparison divider passed')
}finally{
  await browser?.close()
  server?.httpServer.close()
}
