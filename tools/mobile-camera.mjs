// Touch the production viewer and check its public camera coordinates. The
// same test runs on a local dist/ preview or the supplied HTTPS URL.
import {strict as assert} from 'node:assert'
import {chromium} from '@playwright/test'
import {preview} from 'vite'
let server,browser
try{
  if(!process.argv[2])server=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
  const base=process.argv[2]||server.resolvedUrls.local[0]
  const channel=process.env.ATLAS_CHANNEL??(process.platform==='win32'?'msedge':undefined)
  browser=await chromium.launch({headless:true,channel})
  const page=await browser.newPage({hasTouch:true,isMobile:true,deviceScaleFactor:3,viewport:{width:440,height:956}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('crash',()=>errors.push('Page crashed'))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.addInitScript(()=>{
    // Inspect the viewer's public share link without touching the system clipboard.
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{window.shared=url}}})
    for(const name of ['pointerdown','pointermove','pointerup','pointercancel']){
      addEventListener(name,e=>{
        if(window.touchOnly&&e.pointerType==='touch'&&e.target.id==='world')e.stopImmediatePropagation()
      },true)
    }
  })
  const cdp=await page.context().newCDPSession(page)
  const send=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1,radiusX:3,radiusY:3}))})
  const pause=ms=>page.waitForTimeout(ms)
  async function drag(from,to,steps=9){
    await send('touchStart',from)
    for(let i=1;i<=steps;i++){
      await send('touchMove',from.map((pt,k)=>pt.map((n,j)=>n+(to[k][j]-n)*i/steps)))
      await pause(15)
    }
    await send('touchEnd')
  }
  const control=action=>page.locator('[data-action="'+action+'"]:visible').first()
  const near=(a,b,tolerance=.002)=>assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b)
  const moved=(a,b)=>Math.hypot(a.lon-b.lon,a.lat-b.lat)>.0001
  function sameTarget(a,b){
    near(a.lon,b.lon,.000002)
    near(a.lat,b.lat,.000002)
  }
  async function view(){
    // Wait for the camera's easing to settle to the precision of the
    // public view link. Fixed sleeps can sample the middle of a zoom.
    const link=await page.waitForFunction(()=>{
      document.querySelector('[data-action=copy]').click()
      if(window.lastView===window.shared){
        window.lastView=undefined
        return window.shared
      }
      window.lastView=window.shared
    },undefined,{polling:150,timeout:5000}).then(handle=>handle.jsonValue())
    const q=new URL(link).searchParams
    const [lon,lat,range,yaw,pitch,lift]=q.get('view').split(',').map(Number)
    return {lon,lat,range,yaw,pitch,lift,at:q.get('at')}
  }
  async function open(query){
    await page.goto(new URL(query,base).href)
    await page.locator('#boot').waitFor({state:'detached'})
    await page.locator('#reader[data-quality=mobile] .j-track').waitFor()
  }
  await open('?year=1912&view=35.231,31.777,900,0,0.82,10')
  const initial=await view()
  assert.equal(await control('pan-drag').getAttribute('aria-pressed'),'true')
  await drag([[120,430]],[[257,490]])
  const pan=await view()
  assert.ok(moved(pan,initial),'One finger must move across the city')
  near(pan.yaw,initial.yaw);near(pan.range,initial.range)
  await drag([[100,390],[230,390]],[[201,465],[331,465]])
  const orbit=await view()
  sameTarget(orbit,pan)
  near(orbit.yaw,pan.yaw-.707);near(orbit.pitch,pan.pitch+.4125)
  near(orbit.range,pan.range)
  console.log('One-finger pan, two-finger orbit and tilt')
  await drag([[150,380],[270,380]],[[90,380],[330,380]])
  const pinch=await view()
  near(pinch.range,pan.range/2,.4)
  near(pinch.yaw,orbit.yaw)
  sameTarget(pinch,orbit)
  await drag([[110,380],[310,380]],[[130,320],[290,440]])
  const twist=await view()
  near(twist.yaw,pinch.yaw+Math.atan2(120,160))
  near(twist.range,pinch.range,.5)
  sameTarget(twist,pinch)
  console.log('Pinch and twist without unintended panning')

  // Exercise the native touch path without pointer events or capture.
  await page.evaluate(()=>{
    window.touchOnly=true
    document.querySelector('#world').setPointerCapture=()=>{throw new DOMException('Capture unavailable','NotFoundError')}
  })
  await drag([[105,390]],[[258,420]])
  const native=await view()
  assert.ok(moved(native,twist),'Touch events alone should pan')
  await control('orbit-drag').tap()
  assert.equal(await control('orbit-drag').getAttribute('aria-pressed'),'true')
  await drag([[100,420]],[[210,330]])
  const one=await view()
  sameTarget(one,native)
  near(one.yaw,native.yaw-.77);near(one.pitch,native.pitch-.495)
  await send('touchStart',[[110,400],[245,400]])
  await send('touchCancel')
  await control('pan-drag').tap()
  await drag([[105,310]],[[265,340]])
  const restored=await view()
  assert.ok(moved(restored,one),'Cancelling a pinch should restore panning')
  near(restored.yaw,one.yaw)
  await control('in').tap()
  const closer=await view()
  near(closer.range,restored.range*.62,.6)
  await control('out').tap()
  const farther=await view()
  near(restored.range,farther.range,.6)
  console.log('Touch-only pan, one-handed orbit, cancel and zoom controls')

  // Release both fingers together before another animation frame, then
  // try the same motion lifting just one and panning with the other.
  async function quickGesture(keepOne){
    await page.evaluate(keep=>{
      const target=document.querySelector('#world')
      const point=(identifier,x,y)=>new Touch({target,identifier,clientX:x,clientY:y})
      const dispatch=(name,changed,active)=>target.dispatchEvent(new TouchEvent(name,{
        bubbles:true,cancelable:true,changedTouches:changed,touches:active,targetTouches:active
      }))
      const a=point(1,95,310),b=point(2,235,310)
      const x=point(1,145,335),y=point(2,285,335)
      dispatch('touchstart',[a,b],[a,b])
      if(!keep){dispatch('touchend',[x,y],[]);return}
      dispatch('touchmove',[y,x],[x,y])
      dispatch('touchend',[y],[x])
      dispatch('touchend',[point(1,225,335)],[])
    },keepOne)
    return view()
  }
  const quick=await quickGesture(false)
  sameTarget(quick,farther)
  near(quick.yaw,farther.yaw-.35)
  near(quick.pitch,farther.pitch+.1375)
  near(quick.range,farther.range)
  const handoff=await quickGesture(true)
  assert.ok(moved(handoff,quick),'The remaining finger can pan after the other lifts')
  near(handoff.yaw,quick.yaw-.35)
  near(handoff.pitch,quick.pitch+.1375)
  near(handoff.range,quick.range)
  console.log('Simultaneous release and transition back to a single finger')

  // An interrupted sequence must never leave the next drag in pinch mode.
  await page.evaluate(()=>{window.touchOnly=false})
  await send('touchStart',[[130,370]])
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await send('touchEnd')
  await page.setViewportSize({width:956,height:440})
  await page.waitForFunction(()=>innerWidth>innerHeight)
  await control('orbit-drag').tap()
  await drag([[220,165]],[[300,190]])
  const wide=await view()
  near(wide.yaw,handoff.yaw-.56)
  near(wide.pitch,handoff.pitch+.1375)
  await control('pan-drag').tap()
  await drag([[240,195]],[[420,195]])
  const widePan=await view()
  assert.ok(moved(widePan,wide))
  near(widePan.yaw,wide.yaw)
  await control('help').tap()
  await page.getByRole('heading',{name:'Touch controls'}).waitFor()
  await control('close').tap()
  console.log('Landscape drag modes, help and interruption recovery')

  await page.setViewportSize({width:440,height:956})
  await open('?year=1912&orbit=1')
  const pin=page.locator('.j-earth-pin')
  await pin.waitFor()
  const box=await pin.boundingBox()
  const start=[box.x+box.width/2,box.y+12]
  const globe=await view()
  await drag([start],[[start[0]+70,start[1]+36]])
  const shifted=await view()
  assert.notEqual(globe.at,shifted.at,'Dragging the pin should spin the globe')
  near(shifted.range,globe.range)
  await pin.tap()
  await page.waitForFunction(()=>document.querySelector('.j-earth-pin').hidden,null,{timeout:13000})
  console.log('A drag on the pin spins Earth and a tap flies back to Jerusalem')
  assert.deepEqual(errors,[])
}finally{
  await browser?.close()
  server?.httpServer.close()
}
