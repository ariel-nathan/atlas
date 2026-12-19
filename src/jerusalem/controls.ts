import {icon} from '../icons'
import type {Entry} from './story'

const paths:Record<string,string>={
  pan:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>',
  orbit:'<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/><path d="M16 6.5C20 7.4 22 9.4 22 12c0 3.2-4.5 6-10 6S2 15.2 2 12s4.5-6 10-6m-3-3 3 3-3 3"/>',
  stories:'<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 6H16a3 3 0 1 1 0 6H8a3 3 0 1 0 0 6h8.5"/>',
  compare:'<rect x="2.5" y="5" width="19" height="14" rx="2.3"/><path d="M12 2v20m-6-10h3m6 0h3m-9-2L7 12l2 2m6-4 2 2-2 2"/>',
  split:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.6"/><path d="m15.2 15.2 5 5"/>',
  sheet:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15"/>',
  fly:'<path d="m2.5 10 19-7-7 19-3.3-8.7zM11.2 13.3 21.5 3"/>',
  link:'<path d="m9 15 6-6m-8 3-1 1a4 4 0 0 0 5.7 5.7l3-3m-5.4-7.4 3-3A4 4 0 0 1 18 11l-1 1"/>',
  labels:'<path d="M3 20 9 4h1l6 16M5 15h9m1-8h7m-3.5 0v13"/>',
  arrow:'<path d="M5 19 19 5M6 5h13v13"/>',
  view:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3.5"/>',
  director:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 9 5 3-5 3Z" fill="currentColor"/>',
  fold:'<path d="m6 10 6 6 6-6"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'
}
export const glyph=(key:string,size=18)=>paths[key]?`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">${paths[key]}</svg>`:icon(key,size)
export const escape=(text:string)=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const button=(id:string,key:string,hint:string,label='',size=18)=>`<button type="button" data-action="${id}" title="${escape(hint)}" aria-label="${escape(hint)}">${glyph(key,size)}${label?'<span>'+escape(label)+'</span>':''}</button>`
export const link=(href:string,text:string)=>`<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${escape(text)}${glyph('arrow',13)}</a>`
export function interfaceHTML(list:Entry[]){
  const dates=list.map(({year},i)=>{
    const unit=year<0?'BCE':year<1000&&(i===0||list[i-1].year<0)?'CE':''
    const num=(year<0?'<b class="j-minus">−</b>':'')+Math.abs(year)
    const label=num+(unit?'<small>'+unit+'</small>':'')
    return `<div class="j-tick" style="left:${100*i/(list.length-1)}%" data-index="${i}" aria-hidden="true"><i></i><span>${label}</span></div>`
  }).join('')
  return `<header class="j-top">
    <div class="j-glass j-brand">
      <button data-action="home" title="Jerusalem overview" aria-label="Jerusalem overview"><img src="/atlas.svg" width="31" height="31" alt=""><b>ATLAS</b></button>
      <hr>
      <button data-action="places" title="Find a place in Jerusalem"><span>Jerusalem</span>${glyph('down',16)}</button>
      <a class="j-contribute" href="https://github.com/ariel-nathan/atlas#one-contribution" target="_blank" rel="noopener noreferrer" title="Build a place in Atlas on GitHub">Contribute ${glyph('arrow',15)}</a>
    </div>
    <div class="j-glass j-actions">
      ${button('guide','fly','Fly from orbit to this place','Fly in')}
      <hr>${button('labels','labels','Show place names')}
      ${button('settings','sun','Light and view options')}
      ${button('copy','link','Copy a link to this view')}
      ${button('help','help','Navigation and map credits')}
    </div>
  </header>
  <aside class="j-cameras" aria-label="Camera controls">
    <button data-action="north" class="j-glass" title="Face north" aria-label="Face north">
      <svg width="38" height="38" viewBox="0 0 44 44" aria-hidden="true"><text x="22" y="10" text-anchor="middle">N</text><path d="M22 13 16 27l6-3 6 3z" fill="#f7d28a"/><path d="M22 37 16 27l6-2 6 2Z" fill="#859394"/></svg>
    </button>
    <div class="j-glass">
      ${button('orbit','globe','View Earth from space','',20)}
      ${button('home','town','Jerusalem overview','',19)}
      <hr>
      ${button('in','plus','Zoom in','',20)}
      ${button('out','minus','Zoom out','',20)}
    </div>
    <div class="j-glass j-drag" role="group" aria-label="One-finger drag">
      ${button('pan-drag','pan','Pan with one finger','Pan',18)}
      ${button('orbit-drag','orbit','Orbit and tilt with one finger','Orbit',20)}
    </div>
  </aside>
  <div class="j-names"></div>
  <button class="j-earth-pin" data-action="home" title="Fly to Jerusalem" aria-label="Fly to Jerusalem" hidden><span>Jerusalem</span><i></i></button>
  <aside class="j-panel j-glass" id="atlas-panel" hidden>
    <div class="j-heading"><b></b>${button('close','close','Close panel')}</div>
    <div class="j-body"></div>
  </aside>
  <div class="j-cut" hidden>
    <div class="j-rule"></div>
    <button class="j-handle" role="slider" aria-label="Drag the comparison divider" aria-valuemin="5" aria-valuemax="95" aria-valuenow="50">${glyph('split',23)}</button>
  </div>
  <div class="j-pair j-glass" hidden>
    <button data-action="left" title="Change the left date"></button>
    <i></i>
    <button data-action="right" title="Change the right date"></button>
  </div>
  <div class="j-summary j-glass" hidden>
    ${button('chapter-back','back','Previous chapter')}
    <button data-action="chapter" title="Open story notes"></button>
    ${button('chapter-next','right','Next chapter')}
  </div>
  <div class="j-announce" role="status" hidden></div>
  <div class="j-stage">
    <div class="j-position">
      <div class="j-scale"><i></i><span></span></div>
      <span class="j-location"></span>
    </div>
    <section class="j-glass j-dates" aria-label="Jerusalem through time">
      <div class="j-context">
        <button data-action="dates" title="Choose a date (Y)" aria-controls="atlas-panel" aria-expanded="false"><strong></strong><span></span>${glyph('down',15)}</button>
        <div class="j-options">
          ${button('stories','stories','Explore a place through time','Stories')}
          ${button('paper','sheet','Show historical map','Survey map')}
          ${button('notes','book','Read the historical brief','History')}
          ${button('compare','compare','Compare two dates','Compare')}
          ${button('fold','fold','Collapse timeline')}
        </div>
      </div>
      <div class="j-scrub">
        <div class="j-transport">
          ${button('prev','prev','Previous date')}
          ${button('play','play','Play timeline','',17)}
          ${button('next','next','Next date')}
        </div>
        <div class="j-track" role="slider" tabindex="0" aria-label="Historical year" aria-valuemin="0" aria-valuemax="${list.length-1}">
          <div class="j-ruler"><div class="j-progress"></div>${dates}<div class="j-preview" hidden></div></div>
        </div>
      </div>
    </section>
  </div>
  <footer class="j-rights">
    <span class="j-scan-credit"></span>
    <span class="j-extra">NASA Earth Observatory · Contains modified Copernicus Sentinel data 2026 · </span>
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a> ·
    <a href="/survey/jerusalem/map.md" target="_blank" rel="noopener noreferrer">EU JRC / Overture</a> · <button data-action="help">Map credits</button>
  </footer>`
}
