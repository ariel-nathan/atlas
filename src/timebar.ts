import {clamp,mix} from './math'
import {MIN_YEAR,MAX_YEAR,ERA_YEARS} from './history'
import {ages,dateText,roundedYear} from './simulation'

const bounds=[...ERA_YEARS,MAX_YEAR]
export function yearToUnit(year:number){
  const y=clamp(year,MIN_YEAR,MAX_YEAR)
  let era=0
  while(era<7&&y>=bounds[era+1])era++
  return (era+(y-bounds[era])/(bounds[era+1]-bounds[era]))/8
}
export function unitToYear(unit:number){
  const u=clamp(unit)*8
  const era=Math.min(7,Math.floor(u))
  return roundedYear(mix(bounds[era],bounds[era+1],u-era))
}
export function timebar(){
  return `<div id="progressbar">
    <div id="ruler"><div id="past"></div><div id="marks">${Array.from({length:161},(_,i)=>`<i style="height:${i%20===0?15:i%5===0?10:5}px"></i>`).join('')}</div>
    <div id="needle"></div><div id="previewYear"></div>
    <input id="scrub" type="range" min="0" max="800000" step="1" aria-label="Year in history"></div>
    <div id="eraNames">${ages.map((name,i)=>`<button data-do="era:${i}" data-tip="${dateText(bounds[i])} – ${dateText(bounds[i+1])}">${name}</button>`).join('')}</div>
  </div>`
}
export const speedChoices=[
  ['1×','1 minute per second',1],['5×','5 minutes per second',5],['30×','30 minutes per second',30],
  ['3 h/s','3 hours per second',180],['1 d/s','1 day per second',1440],
  ['1 yr/s','1 year per second',525600],['10 yr/s','10 years per second',5256000]
] as const
export function bindTimeline(commit:(year:number)=>void,preview:(year:number|undefined)=>void){
  const input=document.querySelector<HTMLInputElement>('#scrub')!
  const ruler=document.getElementById('ruler')!
  const tooltip=document.getElementById('previewYear')!
  const eras=[...document.querySelectorAll<HTMLButtonElement>('#eraNames button')]
  let dragging=false
  let offset=0
  function paint(y:number){
    const v=yearToUnit(y)
    if(!dragging)input.value=''+Math.round(v*800000)
    input.setAttribute('aria-valuetext',dateText(y))
    ruler.style.setProperty('--location',v*100+'%')
    eras.forEach((el,i)=>el.classList.toggle('here',i===Math.min(7,Math.floor(v*8))))
  }
  function point(x:number){
    const box=input.getBoundingClientRect()
    const p=clamp((x-box.left)/box.width)
    tooltip.style.left=clamp(x-box.left,38,box.width-38)+'px'
    tooltip.innerText=dateText(unitToYear(p))
    tooltip.classList.add('show')
    return p
  }
  input.onpointermove=e=>{
    const p=point(e.clientX)
    if(dragging){
      offset=unitToYear(p)
      paint(offset)
      preview(offset)
    }
  }
  input.onpointerdown=e=>{
    e.preventDefault();input.focus({preventScroll:true})
    input.setPointerCapture(e.pointerId)
    dragging=true;offset=unitToYear(point(e.clientX))
    paint(offset);preview(offset)
  }
  input.onpointerup=e=>{
    if(!dragging)return
    dragging=false;tooltip.classList.remove('show')
    commit(unitToYear(point(e.clientX)))
    tooltip.classList.remove('show')
  }
  input.onpointercancel=()=>{dragging=false;preview(undefined);tooltip.classList.remove('show')}
  input.onpointerleave=()=>{if(!dragging)tooltip.classList.remove('show')}
  input.oninput=()=>{if(!dragging)commit(unitToYear(+input.value/800000))}
  input.onkeydown=e=>{
    const dir=e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:e.key==='ArrowUp'||e.key==='ArrowRight'?1:0
    if(dir){
      e.preventDefault();e.stopPropagation()
      const y=unitToYear(+input.value/800000)+dir*(e.shiftKey?10:1)
      commit(roundedYear(y||dir))
    }
  }
  return (year:number)=>{if(!dragging)paint(year)}
}