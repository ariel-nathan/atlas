import type {Destination} from './modern'
import type {Navigator} from './navigator'
import type {View} from './projection'
export interface Clock{time:number;rate:number;paused:boolean;elapsed:number}
export function showHud(camera:Navigator,clock:Clock,stops:Destination[]){
  const panel=document.createElement('section')
  panel.style.cssText='position:fixed;left:18px;top:18px;color:#fcfcfa;background:#0b191ce6;display:flex;align-items:center;gap:14px;padding:11px 17px;border-radius:14px;border:1px solid #ffffff33;box-shadow:0 3px 14px #0003;font:500 13px system-ui'
  panel.innerHTML=`<img src="/atlas.svg" width="32" alt="Atlas"><b>Jerusalem</b><span style="color:#f6d68a" id="jRange"></span><button style="font:inherit;border:none;background:none;color:white;cursor:pointer">Replay descent ↘</button>`
  panel.querySelector('button')!.onclick=()=>camera.tour({x:0,z:0,range:400,pitch:.7,yaw:-.45})
  const list=document.createElement('select')
  list.style.cssText='font-size:13px;background:#132026;border-radius:8px;color:#fff;padding:6px 8px;max-width:22vw'
  list.add(new Option('Places','-1'))
  for(const [i,s] of stops.entries())list.add(new Option(s.name,String(i)))
  list.onchange=()=>{const stop=stops[Number(list.value)];if(stop)camera.fly(stop)}
  panel.append(list)
  const byline=document.createElement('div')
  byline.style.cssText='position:fixed;bottom:8px;right:8px;padding:4px 6px;background:#07191bdd;color:#fff;font:11px system-ui;border-radius:4px'
  byline.innerHTML='NASA Earth Observatory · Contains modified Copernicus Sentinel data 2026 · <a style="color:inherit" href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a> · <a style="color:inherit" href="/survey/jerusalem/map.md" target="_blank">EU JRC / Overture</a> · <a style="color:inherit" href="/survey/jerusalem/dem.md" target="_blank">Elevation</a>'
  document.getElementById('app')!.append(panel,byline)
  const range=panel.querySelector('#jRange')!
  return {update(v:View){range.textContent=(v.d/1000).toLocaleString('en',{maximumFractionDigits:1})+' km'}}
}
