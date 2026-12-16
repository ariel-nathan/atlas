import type {Game} from '../game'
import {dayText,clockText} from '../simulation'
import {firstDay,quarterEnd,startMinute} from './history'
import {instant,safeTime} from './quarter'
import {dateMarks} from './notes'
import {clamp} from '../math'

export const clockRates=[
  ['1×','Real time',1],['5×','5 seconds per second',5],['30×','30 seconds per second',30],
  ['300×','5 minutes per second',300],['1 h/s','1 hour per second',3600]
] as const
const span=quarterEnd-firstDay
export const quarterBar=()=>`<div id="progressbar" class="quarter">
  <div id="ruler"><div id="past"></div><div id="marks">${Array.from({length:span+1},(_,i)=>{
    const d=i<31?i+1:i<61?i-30:i-60
    return `<i${dateMarks[i+firstDay]?' class="dated"':''} style="height:${d===1?17:d%5===0?11:5}px"></i>`
  }).join('')}</div>
  <div id="needle"></div><div id="previewYear"></div>
  <input id="scrub" type="range" min="${firstDay}" max="${quarterEnd}" step="1" aria-label="Day in the 1495 reconstruction"></div>
  <div id="eraNames">${['October','November','December'].map((month,i)=>`<button data-do="day:${firstDay+[0,31,61][i]}">${month}</button>`).join('')}</div>
</div>`
export function bindQuarter(g:Game) {
  const input=document.querySelector<HTMLInputElement>('#scrub')!
  const ruler=document.getElementById('ruler')!
  const tip=document.getElementById('previewYear')!
  const labels=[...document.querySelectorAll<HTMLButtonElement>('#eraNames button')]
  let dragging=false,clock=startMinute
  const point=(x:number)=>{
    const box=input.getBoundingClientRect()
    const d=firstDay+Math.round(span*clamp((x-box.left)/box.width))
    tip.textContent=dayText(d)+' · '+clockText((safeTime(d*1440+clock)%1440)/60)
    if(dateMarks[d])tip.textContent+='\n'+dateMarks[d]
    const half=tip.offsetWidth/2
    tip.style.left=clamp(x-box.left,half,box.width-half)+'px'
    tip.classList.add('show')
    return d
  }
  input.onpointermove=e=>{
    if(!dragging)clock=Math.floor(g.town.minutes)
    const d=point(e.clientX)
    if(dragging)g.timePreview(d*1440+clock)
  }
  input.onpointerdown=e=>{
    e.preventDefault()
    input.focus({preventScroll:true})
    input.setPointerCapture(e.pointerId)
    dragging=true;clock=Math.floor(g.town.minutes)
    g.timePreview(point(e.clientX)*1440+clock)
  }
  input.onpointerup=e=>{
    if(!dragging)return
    dragging=false;g.setTime(point(e.clientX)*1440+clock)
    tip.classList.remove('show')
  }
  const cancel=()=>{
    if(!dragging)return
    dragging=false;g.timePreview();tip.classList.remove('show')
  }
  input.onpointercancel=cancel
  input.onlostpointercapture=cancel
  window.addEventListener('blur',cancel)
  input.onkeydown=e=>{if(e.key==='Escape'&&dragging){e.preventDefault();e.stopPropagation();cancel()}}
  input.onpointerleave=()=>{if(!dragging)tip.classList.remove('show')}
  input.oninput=()=>{if(!dragging)g.setTime(+input.value*1440+Math.floor(g.town.minutes))}
  return ()=>{
    const time=g.seeking??instant(g.town)
    const day=Math.floor(time/1440)
    input.value=String(day)
    input.setAttribute('aria-valuetext',dayText(day)+' 1495')
    ruler.style.setProperty('--location',(day-firstDay)/span*100+'%')
    const month=day<304?0:day<334?1:2
    labels.forEach((el,i)=>el.classList.toggle('here',month===i))
    ruler.classList.toggle('jump',g.seeking!==undefined&&!dragging)
  }
}
