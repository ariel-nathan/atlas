import {escape as e,glyph,link} from './controls'
import {guideDates,type Guide} from './journeys'
import {date,type Entry,type Reading,primary} from './story'
import type {Trail} from './locations'
import {unproject} from './projection'
import type {Navigator} from './navigator'

export type Panel='dates'|'stories'|'chapter'|'notes'|'settings'|'places'|'help'|'place'
export const heading:Record<Panel,string>={
  dates:'Choose a date',stories:'Jerusalem through time',chapter:'Place story',notes:'Historical notes',settings:'Light and camera',places:'Explore Jerusalem',help:'Using Atlas',place:'Place notes'
}
const brief=(owner:string,label='Read the research brief')=>link('/survey/jerusalem/library/'+owner+'.html',label)

export const coordinates=(lat:number,lon:number,precision=5)=>
  Math.abs(lat).toFixed(precision)+'° '+(lat<0?'S':'N')+'  '+Math.abs(lon).toFixed(precision)+'° '+(lon<0?'W':'E')

type Sheet='wide'|'city'|'auto'
function plateNotes(page:Entry,sheet:Sheet,map:boolean){
  const plate=page.plate
  if(!plate)return ''
  const wide=plate.environs
  const options=wide&&map?`<div class="j-sheets" role="group" aria-label="Survey sheets">
    ${[['auto','Auto'],['city','City'],['wide','Environs']].map(([mode,label])=>
    `<button data-sheet="${mode}" aria-pressed="${sheet===mode}">${label}</button>`).join('')}</div>
    <p>Auto shows the detailed city plan as you zoom in. Choose a sheet to study it at any scale.</p>`:''
  return `<h3>${plate.overview?'Regional map':'Original survey'}</h3>${options}
    ${page.paperOnly?'':`<button class="j-link" data-map-pair="${page.year}">${glyph('compare')}Compare map and model</button>`}
    <p>${e(plate.name)}<br>${e(plate.credit)}</p><p>${e(plate.accuracy)}</p>
    <p>${link(plate.source,'View source')}　${link('/survey/jerusalem/archive/'+page.year+'.json','Registration')}</p>
    ${wide?`<h3>Beyond the city</h3><p>${e(wide.name)}<br>Eran Laor Cartographic Collection, National Library of Israel · Public domain</p>
    <p>${e(wide.accuracy)}</p><p>${link(wide.source,'Outer sheets')}　${link('/survey/jerusalem/archive/'+page.year+'-wide.json','Registration')}</p>`:''}
    <p>${brief('atlas'+page.year,'How the maps were aligned')}</p>`
}
export function dateList(list:Entry[],reading:Reading){
  const active=primary(reading)
  const other=reading.active?reading.left:reading.right
  const rows=list.map(({year,name,plate})=>{
    const selected=year===active.year
    const pair=year===other?.year
    const label=plate?'<span title="Historical map available">'+glyph('sheet',14)+'</span>':''
    return `<button data-pick="${year}" class="j-date-item"${selected?' aria-current="date"':''}>
      <time>${date(year)}</time><span>${e(name)}</span>${pair?glyph('compare',15):label}</button>`
  })
  const hint=reading.right?'Change the '+(reading.active?'right':'left')+' side. The camera stays in place.':'Move through time at the same location.'
  return `<p class="j-date-help">${hint}</p><div class="j-date-list">${rows.join('')}</div>`
}

// Related viewpoints at a single date are distinct from the places
// visited at the same coordinates through time.
const nearby:Record<string,[string,string][]>={
  'damascus-gate':[['roman-gate','Look below the bridge'],['damascus-hall','Step into the gatehouse'],['damascus-inner','See the city side']],
  'roman-gate':[['damascus-gate','See both entrances'],['damascus-hall','Go inside the Ottoman gate']],
  'damascus-hall':[['damascus-inner','Walk out to the lane'],['damascus-gate','Return to the bridge']],
  'damascus-inner':[['damascus-hall','Step into the gatehouse'],['al-wad-portal','Follow al-Wad to the Cotton Market']],
  'cotton-gate':[['suq-al-qattanin','Look down the covered street'],['western-portico','Look along the western portico']],
  'al-wad-portal':[['suq-al-qattanin','Go inside the market']],
  'suq-al-qattanin':[['cotton-gate','Visit the gate across time'],['al-wad-portal','Stand at the al-Wad entrance']],
  'western-portico':[['cotton-gate','Visit the gate across time'],['iron-gate','See the arcade from outside']],
  'iron-gate':[['western-portico','Step under the vaults']],
  'wilson-cotton-market':[['wilson-cotton','See the court entrance']],
  'wilson-cotton':[['wilson-cotton-market','See the western entrance']]
}
function related(id:string){
  return nearby[id]?.map(([place,label])=>
    `<button class="j-link" data-place="${e(place)}">${glyph('location',15)}${e(label)}</button>`
  ).join('<br>')??''
}
export function placeNotes(trail:Trail,page:Entry,story?:Guide){
  const {here,chosen,entries}=trail
  const site=(here??chosen).site
  const {lat,lon}=unproject(chosen.site.x,0,chosen.site.z)
  const alternate=[site.he,site.ar].filter(Boolean).map(name=>'<bdi>'+e(name!)+'</bdi>').join(' · ')
  const heading=here?e(site.area):'Location only'
  const info=here?e(site.note):'This pin marks the location selected in '+date(chosen.year)+'. There is no separate reconstruction of this site for '+date(page.year)+'.'
  const offset=Math.round(Math.hypot(chosen.site.x-site.x,chosen.site.z-site.z))
  const name=here?e(site.name):e(chosen.site.name)+' ('+date(chosen.year)+')'
  const dates=entries.map(row=>`<button data-visit="${row.year}" title="${e(row.site.name)}" aria-pressed="${row===here}">${date(row.year)}</button>`).join('')
  return `<h3>${date(page.year)}　·　${heading}</h3>
    <h2>${name}</h2>
    ${here&&(alternate||site.alias)?'<p class="j-alt">'+(alternate||e(site.alias!))+'</p>':''}
    <p>${info}</p>
    ${here&&site.owner==='gazetteer'?'<p class="j-alt">This pin locates the site. Surrounding buildings use mapped outlines and mostly estimated heights. The landmark itself may be missing or simplified.</p>':''}
    ${here?related(site.id):''}
    ${entries.length>1||!here?`<h3>At this location</h3><div class="j-site-years">${dates}</div>`:''}
    ${offset>12?`<p class="j-alt">The camera stays on the same coordinates. This model’s viewpoint lies about ${offset} m away.</p>`:''}
    ${here&&site!==chosen.site?`<button class="j-link" data-place="${e(site.id)}">${glyph('location',15)} Frame this model</button>`:''}
    ${story?`<div><button class="j-link" data-story="${e(story.journey.id)}" data-chapter-index="${story.index}">${glyph('stories',16)} Compare ${guideDates(story)}</button></div>`:''}
    ${here&&site.observations?.length?`<h3>Look for in this district</h3><ul>${site.observations.map(row=>`<li>${e(row)}</li>`).join('')}</ul>`:''}
    <div class="j-coords">${coordinates(lat,lon)}</div>
    ${here?`<p>${site.owner==='gazetteer'?link('/survey/jerusalem/library/gazetteer.html','Location sources'):brief(site.owner)}</p>`:''}
    <button class="j-link" data-action="places">${glyph('back',14)} All places in ${date(page.year)}</button>`
}
export function notes(page:Entry,map:boolean,sheet:Sheet='auto'){
  const plate=plateNotes(page,sheet,map)
  const highlights=page.stops.slice(0,5).map(s=>`<button class="j-link" data-place="${e(s.id)}">${glyph('location',16)}${e(s.name)}</button>`).join('<br>')
  return `<h3>Jerusalem　·　${date(page.year)}</h3>
    <h2>${e(page.name)}</h2>
    ${page.paperOnly?'':`<p>${e(page.summary)}</p>`}
    ${map?plate:''}
    ${page.changes.length?`<h3>Look for</h3><ul>${page.changes.map(row=>`<li>${e(row)}</li>`).join('')}</ul>`:''}
    ${page.paperOnly?'':`<h3>How we know</h3><p>${e(page.evidence)}</p>`}
    ${page.period?`<p>Individual sites use historical evidence. Ordinary buildings illustrate local forms and density. A roof changing between dates does not by itself mean a building was demolished.</p>${brief(page.id)}`:''}
    ${page.id==='modern'?link('/survey/jerusalem/map.md','Data sources and methods'):''}
    ${!map?plate:''}
    <p>${link('/survey/jerusalem/library/index.html','Browse all research')}</p>
    ${highlights?`<h3>Explore this date</h3>${highlights}<br><button class="j-link" data-action="places">${glyph('search',16)} All ${page.stops.length} places</button>`:''}`
}

export function lightPanel(seconds:number,camera:Navigator){
  return `<label for="j-sun">Sun position <output id="j-hour"></output></label>
    <input id="j-sun" type="range" aria-label="Lighting time" min="300" max="1140" step="1" value="${Math.round(seconds%86400/60)}">
    <p>All dates share the same December sunlight so shadows are comparable. Hours use the modern Jerusalem winter clock.</p>
    <h3>Camera</h3>
    <label for="j-pitch">Tilt <output id="j-degrees"></output></label>
    <input id="j-pitch" type="range" aria-label="Camera tilt" min="3" max="90" value="${Math.round(camera.current.pitch*180/Math.PI)}">
    <label for="j-yaw">Bearing <output id="j-bearing"></output></label>
    <input id="j-yaw" type="range" aria-label="Compass bearing" min="-180" max="180" value="0">
    <p><button data-action="plan" class="j-link">${glyph('sheet',17)} Top-down view</button></p>
    <p><button data-action="copy" class="j-link">${glyph('link',17)} Copy a link to this view</button></p>`
}

const keys=`<div class="j-keys">
    <kbd>Drag</kbd><span>Move across the city</span>
    <kbd>Scroll</kbd><span>Zoom in or out</span>
    <kbd>Shift + drag</kbd><span>Orbit and tilt</span>
    <kbd>W A S D</kbd><span>Move the camera</span>
    <kbd>Q / E</kbd><span>Turn left or right</span>
    <kbd>[　]</kbd><span>Move between dates</span>
    <kbd>T</kbd><span>Explore place stories</span>
    <kbd>C</kbd><span>Compare two dates</span>
    <kbd>H</kbd><span>Show or hide controls</span>
    <kbd>Esc</kbd><span>Close panel or exit comparison</span>
  </div>`
export const usage=(touch:boolean)=>`${touch?`<h3>Touch controls</h3>
    <p><strong>Pan</strong> moves the map with one finger. Choose <strong>Orbit</strong> and drag sideways to turn around a place or vertically to tilt.</p>
    <p>In either mode, pinch to zoom, twist to rotate or slide two fingers together to orbit and tilt. Tap the compass to face north.</p>
    <details class="j-key-help"><summary>Keyboard and mouse</summary>${keys}</details>`:keys}
  <p>Drag the timeline to visit a dated reconstruction. The stops are evenly spaced for navigation. The years between them have no separate model.</p>
  <p>Find a place using a current or historical name. The linked dates in its notes keep the camera fixed. Dates without a separate site model show a location reference only.</p>
  <p>Select the year or press <kbd>Y</kbd> to see every date. Each dot marks a reconstruction. Spacing follows the sequence of views, so the years between dots vary.</p>
  <p>In Compare, select either date at the top, then change it on the timeline. Drag the divider across a street. Both sides share one camera.</p>
  <h3>About the map</h3>
  <p>Modern satellite imagery guides the flight into Jerusalem. Only the present-day view uses the global night-light mosaic. Clouds are animated. Earlier local views reconstruct selected sites and illustrate the surrounding landscape.</p>
  <p>Distances are in metres at the centre of the view. Surface relief derives from a modern elevation grid. Local platforms and foundations are modeled.</p>
  <h3>Build the next place</h3>
  <p>Pick a place and a date. Research one visible change, then share the evidence with your reconstruction.</p>
  <p>${link('https://github.com/ariel-nathan/atlas/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22help%20wanted%22','Find an open project')}<br>
    ${link('https://github.com/ariel-nathan/atlas#one-contribution','How to contribute on GitHub')}</p>
  <h3>Sources and licences</h3>
  <p>${link('https://github.com/ariel-nathan/atlas/blob/main/LICENSE','MIT license for the code')} · ${link('https://github.com/ariel-nathan/atlas/blob/main/THIRD_PARTY.md','Data and credits')}</p>
  <p>${link('/survey/jerusalem/library/index.html','Browse historical research')}</p>
  <p>${link('/globe/credits.txt','NASA Earth Observatory and global sources')}</p>
  <p>Contains modified Copernicus Sentinel data 2026<br>${link('/survey/jerusalem/imagery/manifest.json','Satellite mosaic')}</p>
  <p>${link('/survey/jerusalem/dem.md','Copernicus DEM notices and data')}</p>
  <p>${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}<br>
    ${link('/survey/jerusalem/map.md','Adapted map and ODbL terms')}<br>
    ${link('/survey/jerusalem/map.bin','Download adapted database')}<br>
    ${link('/survey/jerusalem/names.json','Names and map references')}</p>
  <p>Height estimates © European Union, JRC (GHS-OBAT R2024A) / Overture Maps<br>
    ${link('https://data.jrc.ec.europa.eu/dataset/f41a22f1-5741-4c41-86eb-6384654f6927','Height model')}</p>
  <p>The 1865 and 1945–46 surveys and the July 1980 regional map use public-domain material. Open History at a mapped date for sources and alignment errors. Historical boundaries reflect the original maps.</p>`

export function storyList(year:number){
  return `<p>Slide the divider across a place to see what changed.</p>
    <label class="j-find">${glyph('search')}<input type="search" aria-label="Find a story" placeholder="Search by place, year or topic" autocomplete="off"></label>
    <div class="j-filter"><button data-era aria-pressed="false">In ${date(year)}</button><small role="status"></small></div>
    <div class="j-location-list j-stories"></div>`
}
export function storyRows(items:Guide[],filtered:boolean){
  if(!items.length)return '<p>No matching comparisons. Try a different place or year.</p>'
  return items.map((g,i)=>{
    const {journey:j,index}=g
    const heading=filtered?g.chapter.title:j.place
    const detail=filtered?e(j.place)+' · '+guideDates(g):guideDates(g)+' · '+j.chapters.length+' views'
    return `<button data-story="${e(j.id)}" data-chapter-index="${index}"><em>${String(i+1).padStart(2,'0')}</em>
      <span><b>${e(heading)}</b><small>${detail}</small></span>${glyph('right',16)}</button>`
  }).join('')
}
export function chapterNotes(guide:Guide){
  const {chapter:c,journey:j,index}=guide
  return `<div class="j-chapter">
      <h3>${guideDates(guide)}</h3><h2>${e(c.title)}</h2>
      <p>${e(c.text)}</p>
      <details><summary>Sources and uncertainty</summary>
      ${c.sources.map(([id,title])=>`<p>${brief(id,title)}</p>`).join('')}</details>
      <div class="j-pages">
        <button data-action="chapter-back" aria-label="Previous chapter">${glyph('back')}</button>
        <label><span>${index+1} of ${j.chapters.length}</span>${glyph('down',14)}
          <select aria-label="Jump to comparison">${j.chapters.map((ch,i)=>
            `<option value="${i}" ${index===i?'selected':''}>${i+1}. ${e(ch.title)} · ${guideDates({journey:j,index:i,chapter:ch})}</option>`
          ).join('')}</select></label>
        <button data-action="chapter-next" aria-label="Next chapter">${glyph('right')}</button>
      </div>
      <div class="j-all"><button class="j-link" data-action="stories">${glyph('stories',16)} All stories</button>
        <button class="j-link" data-action="reset-view">${glyph('location',16)} Recenter</button></div>
    </div>`
}
