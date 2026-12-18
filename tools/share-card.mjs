// Render a social preview with the same artwork and fonts as the opening
// screen. No external requests or API keys. Run after a production build.
import {chromium} from '@playwright/test'
import {preview} from 'vite'
import {copyFileSync} from 'node:fs'
const app=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
let browser
try{
  browser=await chromium.launch({headless:true,channel:process.env.ATLAS_CHANNEL||(process.platform==='win32'?'msedge':undefined)})
  const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1})
  await page.route('**/*.js',route=>route.fulfill({contentType:'text/javascript',body:''}))
  await page.goto(app.resolvedUrls.local[0])
  await page.addStyleTag({content:`
    #boot{--margin:76px}
    #boot .launch-brand{top:54px;font-size:23px}
    #boot .launch-brand img{width:46px;height:46px}
    #boot::before{background-position:left 45%;background-size:141vw auto}
    #boot::after{background:linear-gradient(90deg,#071419fb,#071519d9 23%,#07151a77 48%,transparent 74%),linear-gradient(0deg,#05141aaf,transparent 40%)}
    .launch-content{margin-top:139px}
    .launch-years{font-size:17px;gap:22px}
    .launch-years i{width:115px}
    #boot h1{font-size:107px;margin:.24em 0 0}
    #boot footer{font-size:13px;bottom:37px}
  `})
  await page.evaluate(async()=>{
    document.querySelector('.launch-progress').remove()
    document.querySelector('#boot footer').textContent='© OpenStreetMap contributors  ·  openstreetmap.org/copyright  ·  EU JRC / Overture'
    await document.fonts.ready
    const image=new Image()
    image.src='/launch/jerusalem.webp'
    await image.decode()
  })
  await page.screenshot({path:'public/launch/jerusalem.jpg',quality:94})
  copyFileSync('public/launch/jerusalem.jpg','dist/launch/jerusalem.jpg')
}finally{await browser?.close();await app.close()}
