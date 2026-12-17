import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,linkSync,mkdirSync,mkdtempDisposableSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import test from 'node:test'
import {buildLibrary} from '../tools/library.mjs'
import {dateIndex,validateIssue} from '../tools/claims.mjs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import libraryDistrict from '../src/jerusalem/districts/library.ts'

const pilot={id:'ATLAS-0001',owner:'main-thread',place:'Amboise, Touraine',brief:'docs/research/amboise-1495.md'}
const district={id:'ATLAS-0020',owner:'garden',place:'Jerusalem · Garden & lane',brief:'docs/research/jerusalem-garden.md',
  from:'2026-12-01',until:'2027-01-01'}
const shared={id:'CORE-SOLAR',owner:'solar',title:'Local daylight',brief:'docs/research/core-solar.md'}

function fixture(t) {
  const base=join(import.meta.dirname,'../test-results')
  mkdirSync(base,{recursive:true})
  const temp=mkdtempDisposableSync(join(base,'library-'))
  t.after(()=>temp.remove())
  const root=temp.path
  const out=join(root,'public/survey/jerusalem/library')
  const write=(path,data)=>writeFileSync(join(root,path),data)
  for(const dir of ['docs/issues','docs/research'])mkdirSync(join(root,dir),{recursive:true})
  function add(issue,source) {
    write('docs/issues/'+issue.id+'.json',JSON.stringify(issue))
    if(source!==undefined)write(issue.brief,source)
  }
  return {root,out,add,write,read:name=>readFileSync(join(out,name+'.html'),'utf8'),
    generate:()=>buildLibrary(root),check:()=>buildLibrary(root,{check:true})}
}

function anchors(html) {
  const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
  assert.equal(ids.length,new Set(ids).size,'duplicate fragment IDs')
  for(const [,id] of html.matchAll(/ href="#([^"]+)"/g))assert.ok(ids.includes(id),'broken link to '+id)
}

test('the issue registry selects only Jerusalem and groups the local pages by theme',t=>{
  const f=fixture(t)
  f.add(pilot) // Its source file is deliberately absent.
  f.add(shared,'A cross-reference to [the garden](./jerusalem-garden.md).')
  f.add(district,'# On foot\n\nRead [the clock](docs/research/core-solar.md).')
  f.add({...shared,id:'CORE-NEW',owner:'new',brief:'docs/research/core-new.md'},'# Additional evidence')
  f.write('docs/research/jerusalem-unassigned.md','This is a draft')
  const pages=f.generate()
  assert.deepEqual(pages,['garden.html','new.html','solar.html','index.html'])
  assert.deepEqual(readdirSync(f.out).sort(),pages.slice().sort())
  assert.deepEqual(f.check(),pages)
  const index=f.read('index'),garden=f.read('garden'),solar=f.read('solar')
  assert.match(index,/Landmarks and districts[\s\S]+Garden &amp; lane[\s\S]+Time and navigation[\s\S]+Local daylight[\s\S]+Evidence and testing[\s\S]+Additional evidence/)
  assert.doesNotMatch(index,/Amboise|main-thread|draft/)
  assert.match(garden,/href="\/\?site=jerusalem&amp;place=garden"/)
  assert.match(garden,/href="solar.html"/)
  assert.match(solar,/href="garden.html"/)
  assert.match(solar,/href="\/\?site=jerusalem"/)
  assert.doesNotMatch(solar,/place=solar/)
  assert.match(garden,/<time>2026-12-01<\/time> up to but excluding <time>2027-01-01<\/time>/)
  assert.match(garden,/ATLAS-0020 · garden/)
  assert.match(garden,/docs\/research\/jerusalem-garden.md/)
  for(const page of [garden,solar,index])anchors(page)
})

test('UTF-8 Markdown hashes and output are reproducible, and check mode never overwrites stale pages',t=>{
  const f=fixture(t)
  const text='# ירושלים\n\nالقدس\n\n## 2026\n\nSurvey.\n'
  f.add(shared,'\uFEFF'+text.replaceAll('\n','\r\n'))
  f.generate()
  const original=f.read('solar')
  assert.ok(original.includes(createHash('sha256').update(text).digest('hex')))
  assert.match(original,/<h1 dir="auto">ירושלים<\/h1>/)
  assert.match(original,/<p dir="auto">القدس<\/p>/)
  f.write(shared.brief,text)
  f.check()
  f.generate()
  assert.equal(f.read('solar'),original)
  f.write(shared.brief,text+'Revision.')
  assert.throws(f.check,/Regenerate solar.html/)
  assert.equal(f.read('solar'),original)
  f.generate()
  assert.notEqual(f.read('solar'),original)
  f.check()
})

test('tables, nested lists, fenced examples and repeated footnotes remain navigable',t=>{
  const f=fixture(t)
  f.add(shared,[
    '# Sunshine','## Notes','**Evidence** and *inference*.[^day]','',
    '| Location | Era | Record |','|:---|---:|---|','| القدس | 1924 | a \\| b |',
    '| ירושלים | 2025 | `A/B` |','',
    '3. First observation','   continued here','   - One','   - Two','4. Last observation[^day]','',
    '> An aside','> with context','',
    '## Notes','### Further reading','',
    '```md','<span>','[^day]: literal text','```','',
    '[^day]: Daylight on 2 December.','    Another line.','','    A second paragraph.'
  ].join('\n'))
  f.generate()
  const html=f.read('solar')
  assert.match(html,/<th scope="col" dir="auto">Location<\/th>/)
  assert.match(html,/<td dir="auto">a \| b<\/td>/)
  assert.match(html,/<code>A\/B<\/code>/)
  assert.match(html,/<ol start="3">[\s\S]+continued here[\s\S]+<ul><li>[\s\S]+Two[\s\S]+<\/ul><\/li><li>[\s\S]+Last observation/)
  assert.match(html,/<strong>Evidence<\/strong> and <em>inference<\/em>/)
  assert.match(html,/<blockquote><p dir="auto">An aside\nwith context<\/p><\/blockquote>/)
  assert.match(html,/<pre><code>&lt;span&gt;\n\[\^day\]: literal text<\/code><\/pre>/)
  assert.match(html,/href="#ref-1-1"/)
  assert.match(html,/href="#ref-1-2"/)
  assert.match(html,/Daylight on 2 December.\nAnother line.<\/p>\n<p dir="auto">A second paragraph./)
  anchors(html)
})

test('citation links retain balanced parentheses, soft wraps, Unicode and PDF locators',t=>{
  const f=fixture(t)
  f.add(shared,[
    '# Text','',
    '[The source](https://example.test/view_(Jerusalem)?lang=he&',
    '    page=2#record-4).','',
    '(<https://example.test/بحث/','1>).',
    'A note at https://example.test/(City).',
    'See https://example.test/reports/','2025/files.pdf#page=17.',
    'An ordinary sentence.',
    'A duplicate https://example.test/(City) and `https://code.test`.'
  ].join('\n'))
  f.generate()
  const html=f.read('solar')
  assert.match(html,/href="https:\/\/example\.test\/view_\(Jerusalem\)\?lang=he&amp;page=2#record-4"/)
  assert.match(html,/href="https:\/\/example\.test\/بحث\/1"/)
  assert.match(html,/href="https:\/\/example\.test\/\(City\)"/)
  assert.match(html,/href="https:\/\/example\.test\/reports\/2025\/files.pdf#page=17"/)
  assert.match(html,/Web links · 4/)
  assert.doesNotMatch(html,/href="https:\/\/code\.test/)
  assert.match(html,/overflow-wrap:anywhere/)
  anchors(html)
})

test('input is inert, external links require an explicit web address and no remote rendering is needed',t=>{
  const f=fixture(t)
  const markup='</title><script>alert("test")</script>'
  f.add({...district,place:'Jerusalem · '+markup},[
    '# '+markup,'## '+markup,'',
    '<img src="https://example.test/image.png" onerror="alert(1)">',
    '[bad](javascript:alert(1)) [data](data:text/html,evil) [protocol](//example.test/evil)',
    '[file](file:///C:/page) [local](../../private) [user](https://user:password@example.test)',
    '[attribute](https://example.test/"onclick="run())',
    '![External picture](https://example.test/figure.jpg)',
    '`<script>` [safe](https://example.test/?a=1&b=2)'
  ].join('\n'))
  f.generate()
  for(const html of [f.read('garden'),f.read('index')]){
    assert.doesNotMatch(html,/<script|<img|<iframe|<object|<base |<link |<embed|<video|<audio|<[^>]*\ssrc=/i)
    assert.match(html,/&lt;script&gt;/)
    assert.doesNotMatch(html,/href="(?:javascript:|data:|file:|\/\/|\.\.|https:\/\/user:)/i)
    assert.doesNotMatch(html,/href="[^"]*"onclick=/)
    assert.match(html,/default-src 'none'/)
    const style=html.match(/<style>([\s\S]+?)<\/style>/)[1]
    assert.doesNotMatch(style,/url\(|@import/)
    assert.ok(html.includes("'sha256-"+createHash('sha256').update(style).digest('base64')+"'"))
    anchors(html)
  }
  const html=f.read('garden')
  assert.match(html,/href="https:\/\/example.test\/\?a=1&amp;b=2" rel="external noopener noreferrer"/)
  assert.match(html,/Web links · 2/)
})

test('ambiguous, out-of-scope or missing inputs fail before publication',t=>{
  for(const bad of [{owner:'../escape'},{owner:'index'},{owner:'prn'},{brief:'docs/research/../other.md'},
    {brief:'C:\\outside.md'},{brief:'docs/research/x/secret.md'},{from:'2026-11-01'},{until:'2026-12-31'}]){
    const f=fixture(t)
    f.add({...district,...bad})
    assert.throws(f.generate,/Invalid|Expected Jerusalem/)
    assert.ok(!existsSync(f.out))
  }
  const f=fixture(t)
  f.add(shared,'# Test')
  f.add({...district,owner:'solar'},'# Duplicate')
  assert.throws(f.generate,/duplicate owner/)
  f.add({...district,brief:shared.brief})
  assert.throws(f.generate,/Duplicate brief path/)
  f.add({...district,brief:'docs/research/missing.md'})
  assert.throws(f.generate,/missing.md/)
  f.add(district,'  ')
  assert.throws(f.generate,/Empty brief/)
  assert.ok(!existsSync(f.out))
})

test('unexpected hard links and non-files at the output path cannot overwrite a source file',t=>{
  const f=fixture(t)
  f.add(district,'# District')
  f.generate()
  f.add(shared,'# Shared')
  const path=join(f.root,shared.brief)
  try{linkSync(path,join(f.out,'solar.html'))}
  catch(error){
    if(!['EPERM','EACCES','ENOTSUP'].includes(error.code))throw error
    // Restricted Windows checkouts may forbid creating links. Exercise the
    // other unsafe file type using a directory at the same destination.
    t.diagnostic('Hard links unavailable. Exercising a non-file destination.')
    mkdirSync(join(f.out,'solar.html'))
  }
  assert.throws(f.generate,/Unsafe output file/)
  assert.equal(readFileSync(path,'utf8'),'# Shared')
})

test('yearly research returns to the correct Jerusalem snapshot and sorts by time',t=>{
  const f=fixture(t)
  f.add(district,'# The garden')
  f.add({...district,id:'ATLAS-0031',owner:'temple',brief:'docs/research/jerusalem-temple.md',from:'0030-01-01',until:'0031-01-01'},'# Temple')
  f.add({...district,id:'ATLAS-0030',owner:'mandate',brief:'docs/research/jerusalem-mandate.md',from:'1945-01-01',until:'1946-01-01'},'# Old city')
  f.add({...shared,id:'CORE-ATLAS1945',owner:'atlas1945',brief:'docs/research/core-atlas1945.md'},'# Paper')
  f.generate()
  assert.match(f.read('index'),/30 CE · Garden[\s\S]+1945 CE · Garden[\s\S]+Landmarks and districts/)
  assert.match(f.read('temple'),/href="\/\?site=jerusalem&amp;year=30"/)
  assert.match(f.read('mandate'),/href="\/\?site=jerusalem&amp;year=1945"/)
  assert.match(f.read('atlas1945'),/href="\/\?site=jerusalem&amp;year=1945&amp;map=1"/)
  assert.doesNotMatch(f.read('temple'),/December 2026/)
  for(const from of ['0030-02-01','0000-01-01','0003.0','<b>3','2027-01-01']){
    f.add({...district,from},'# Bad date')
    assert.throws(f.generate,/Expected Jerusalem/)
  }
})

test('BCE briefs sort before CE, keep signed links and cross from 1 BCE to 1 CE without a year zero',t=>{
  const f=fixture(t)
  const add=(id,owner,from,until)=>f.add({...district,id:'ATLAS-'+id,owner,brief:'docs/research/jerusalem-'+owner+'.md',
    from:from+'-01-01',until:until+'-01-01'},'# Historic view')
  add('0031','temple','0030','0031')
  add('0032','iron','-0701','-0700')
  add('0033','bronze','-1700','-1699')
  add('0034','crossing','-0001','0001')
  f.generate()
  assert.match(f.read('index'),/1700 BCE · Garden[\s\S]+701 BCE · Garden[\s\S]+1 BCE · Garden[\s\S]+30 CE · Garden/)
  assert.match(f.read('bronze'),/href="\/\?site=jerusalem&amp;year=-1700"/)
  assert.match(f.read('iron'),/Visit 701 BCE/)
  assert.doesNotMatch(f.read('iron'),/-701 CE|<time>-/)
  for(const [from,until] of [['0000','0001'],['-0001','0000'],['-701','-700'],['-0701','-0699']]){
    add('0035','invalid',from,until)
    assert.throws(f.generate,/valid dated interval/)
  }
})

// ATLAS-0034 · National Library of Israel, public exterior in December 2026.
const issue=validateIssue(JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0034.json',import.meta.url),'utf8')))
const [site]=libraryDistrict.landmarks
function build(){
  const mesh=new MeshBuilder()
  site.build(mesh)
  return mesh.build()
}
const {vertices:v,indices:p}=build()
const close=(a,b,e)=>assert.ok(Math.abs(a-b)<=e,`${a} differs from ${b} by more than ${e}`)

test('the named library and its evidence belong only to the December 2026 claim',()=>{
  assert.equal(libraryDistrict.issue,issue.id)
  assert.equal(libraryDistrict.id,issue.owner)
  assert.equal(issue.branch,'history/jerusalem-library')
  assert.equal(issue.brief,'docs/research/jerusalem-library.md')
  assert.equal(site.id,'national-library')
  assert.equal(libraryDistrict.landmarks.length,1)
  assert.equal(libraryDistrict.observations.length,3)
  assert.ok(libraryDistrict.summary.length<=240)
  const owns=date=>dateIndex(issue.from)<=dateIndex(date)&&dateIndex(date)<dateIndex(issue.until)
  assert.deepEqual(['2026-11-30','2026-12-01','2026-12-31','2027-01-01'].map(owns),[false,true,true,false])
  assert.deepEqual(issue.bounds,[[35.196,31.775,35.209,31.7815]])
  const [[west,south,east,north]]=issue.bounds
  assert.ok(west<=site.lon&&site.lon<east&&south<=site.lat&&site.lat<north)
  close(site.lon,35.2031789,1e-7)
  close(site.lat,31.7767947,1e-7)
  assert.ok(site.clear>=23&&site.clear<50)
})

// Control pairs from © OpenStreetMap contributors, way 1056806872 v7.
// Linearized WGS 84 scale at the anchor is sufficient at this short range.
function local(lon,lat){
  const rad=Math.PI/180,phi=site.lat*rad,e2=.00669437999014
  const a=6378137,w=Math.sqrt(1-e2*Math.sin(phi)**2)
  const n=a/w,m=a*(1-e2)/w**3
  return [(lon-site.lon)*rad*Math.cos(phi)*(n+750),(site.lat-lat)*rad*(m+750)]
}
const nw=local(35.2024807,31.7770527),sw=local(35.2033991,31.7761544)
const se=local(35.2037661,31.7761574),ne=local(35.2033688,31.7771336)
const gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
function heightNear(q,r){
  let h=-Infinity
  for(let i=0;i<v.length;i+=stride)if(Math.hypot(v[i]-q[0],v[i+2]-q[1])<r)h=Math.max(h,v[i+1])
  return h
}

test('the lifted shell reaches the mapped corners and the high side meets Kaplan',()=>{
  close(gap(nw,sw),132.26,.06)
  close(gap(sw,se),34.77,.06)
  close(gap(se,ne),114.61,.06)
  close(gap(ne,nw),84.61,.06)
  close(Math.atan2(sw[0]-nw[0],nw[1]-sw[1])*180/Math.PI,138.88,.05)
  for(const [corner,top] of [[nw,30.05],[sw,20.15],[se,20.55],[ne,30.35]]){
    close(heightNear(corner,.09),top,.04)
  }
  const west=local(35.2031504,31.7764715)
  const eastA=local(35.2036487,31.7767731),eastB=local(35.2035329,31.7768802)
  close(gap(eastA,eastB),16.16,.05)
  for(const q of [eastA,eastB]){
    close(heightNear(q,.35),9.1,.05)
    close(site.footing(...q)-site.footing(...west),5.9,.05)
  }
})

test('native mesh is deterministic and leaves the caller’s transform and material intact',()=>{
  const copy=build()
  assert.deepEqual(copy.vertices,v)
  assert.deepEqual(copy.indices,p)
  const mesh=new MeshBuilder()
  mesh.material=14
  mesh.push(7,11,13)
  site.build(mesh)
  assert.equal(mesh.material,14)
  mesh.tri([0,0,0],[1,0,0],[0,1,0],0xffffff)
  mesh.pop()
  const vertices=mesh.build().vertices
  assert.deepEqual([...vertices.slice(v.length,v.length+3)],[7,11,13])
  assert.equal(vertices[v.length+9],14)
  close(vertices[0],v[0]+7,1e-5)
  close(vertices[1],v[1]+11,1e-5)
  close(vertices[2],v[2]+13,1e-5)
})

test('all cut stones and rounded reveals have finite, correctly oriented triangles',()=>{
  assert.ok(v.length/stride<145000&&p.length/3<92000)
  assert.ok(v.every(Number.isFinite))
  for(let i=0;i<v.length;i+=stride){
    close(Math.hypot(v[i+3],v[i+4],v[i+5]),1,2e-6)
    assert.ok(Math.hypot(v[i],v[i+2])<100&&v[i+1]>=-5&&v[i+1]<=31)
  }
  for(let i=0;i<p.length;i+=3){
    const a=p[i]*stride,b=p[i+1]*stride,c=p[i+2]*stride
    const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
    const s=v[c]-v[a],t=v[c+1]-v[a+1],u=v[c+2]-v[a+2]
    const nx=y*u-z*t,ny=z*s-x*u,nz=x*t-y*s,area=Math.hypot(nx,ny,nz)
    assert.ok(area>1e-5)
    const dot=j=>nx*v[j+3]+ny*v[j+4]+nz*v[j+5]
    assert.ok((dot(a)+dot(b)+dot(c))>2.25*area)
  }
})

// Downward ray through rendered triangles, independent of the roof formula.
function roof(x,z){
 let best=-Infinity, color
 for(let i=0;i<p.length;i+=3){
   const a=p[i]*stride,b=p[i+1]*stride,c=p[i+2]*stride
   if(v[a+4]<.25) continue
   const ux=v[b]-v[a],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vz=v[c+2]-v[a+2],D=ux*vz-uz*vx
   if(Math.abs(D)<1e-9)continue
   const dx=x-v[a],dz=z-v[a+2],u=(dx*vz-dz*vx)/D,w=(dz*ux-dx*uz)/D
   if(u< -1e-7||w< -1e-7||u+w>1.0000001)continue
   const y=v[a+1]*(1-u-w)+v[b+1]*u+v[c+1]*w
   if(y>best){best=y;color=[v[a+6],v[a+7],v[a+8]]}
 }
 return {y:best,r:color?.[0],g:color?.[1],b:color?.[2]}
}
test('the dark circular field slopes north to south inside a continuous stone roof',()=>{
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,x=Math.cos(a),z=Math.sin(a)
    const pane=roof(22.6*x,22.6*z),stone=roof(23.8*x,23.8*z)
    assert.ok(pane.b>pane.r&&pane.r<.24&&pane.y>10)
    assert.ok(stone.r>.8&&stone.r>stone.b&&stone.y>10)
  }
  const center=roof(0,0),north=roof(0,-19),south=roof(0,19)
  assert.ok(north.y-south.y>5&&north.y+south.y-2*center.y>1.7)
  assert.ok(roof(34,62).r<.3&&roof(39,62).r>.8)
})

test('the low apertures have real depth above the south glazing',()=>{
  let front=0,reveal=0,glass=0,wood=0
  for(let i=0;i<v.length;i+=stride){
    const x=v[i],y=v[i+1],z=v[i+2]
    if(x<23||x>53)continue
    const offset=z-71.01+(x-20.84)*.32/34.77
    if(y>8.24&&y<10.96){
      if(Math.abs(offset)<.002)front++
      if(offset<-.31&&offset>-.33)reveal++
    }
    if(y>0&&y<6.46&&z>65&&z<66){
      if(v[i+6]<.3)glass++
      if(v[i+6]>.5&&v[i+8]<.4)wood++
    }
  }
  assert.ok(front>800&&reveal>400&&glass>45&&wood>20)
})

// Check the street pad against the same 20 m triangles as the outer city.
// The local grid phase follows the survey anchor in docs/research.
function terrain(x,z){
  const i=20*Math.floor((x-2635.56)/20)+2635.56
  const j=20*Math.floor((z+22.43)/20)-22.43
  const t=(x-i)/20,s=(z-j)/20
  const a=site.footing(i,j),b=site.footing(i+20,j),c=site.footing(i,j+20),d=site.footing(i+20,j+20)
  return t+s<1?a+(b-a)*t+(c-a)*s:d+(c-d)*(1-t)+(b-d)*(1-s)
}
test('the Ruppin pavement clears the terrain and stays outside the carriageway',()=>{
  // Ruppin 784701050 v13 and Kaplan 784701051 v12 from the December map.
  const ruppin=[[-82.99,-33.73],[-42.39,13.22],[-22.94,34.52],[-13.29,45.72],
    [-8.29,51.52],[2.76,65.72],[12.81,78.72],[20.41,89.67],[24.66,95.92]]
  const kaplan=[[26.11,-92.78],[34.41,-77.03],[40.76,-65.68],[47.71,-49.98],
    [52.06,-37.98],[55.21,-29.33],[73.56,22.47]]
  let paving=0
  for(let i=0;i<v.length;i+=stride){
    const x=v[i],y=v[i+1],z=v[i+2]
    if(Math.abs(y+2.594)<.001){
      assert.ok(y>terrain(x,z))
      paving++
    }
    for(const road of [ruppin,kaplan]){
      for(let j=1;j<road.length;j++){
        const [a,b]=road[j-1],dx=road[j][0]-a,dz=road[j][1]-b
        const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
        assert.ok(Math.hypot(x-a-dx*t,z-b-dz*t)>(road===ruppin?3.425:3.5))
      }
    }
  }
  assert.ok(paving>1500)
})

test('the Ruppin approach reaches the overhang and Kaplan has an open court',()=>{
  // Centre lines of 1441520628 v1 and 1441520637 v2, both 1.8 m wide.
  const paths=[
    [[-13.29,45.72],[-2.69,35.82]],
    [[52.06,-37.98],[46.06,-19.58],[49.71,-7.38],[54.46,8.52],[73.56,22.47]]
  ]
  const nearest=[Infinity,Infinity]
  for(let i=0;i<v.length;i+=stride){
    const x=v[i],z=v[i+2],height=v[i+1]-terrain(x,z)
    if(height<.2||height>2.6)continue
    for(let k=0;k<paths.length;k++){
      const path=paths[k]
      for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],dx=path[j][0]-a,dz=path[j][1]-b
        const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
        nearest[k]=Math.min(nearest[k],Math.hypot(x-a-dx*t,z-b-dz*t))
      }
    }
  }
  assert.ok(nearest.every(d=>d>.9))
  assert.ok(roof(-2.69,35.82).y>12)
  close(roof(45,0).y,3.3,.01)
})

test('the 43 degree orbit view and an overhead view contain the whole model',()=>{
  for(const [yaw,pitch,d] of [[site.yaw,.48,site.range],[-.1,1.35,265]]){
    const a=Math.cos(yaw),b=Math.sin(yaw),h=Math.cos(pitch),e=Math.sin(pitch)
    const f=Math.tan(43*Math.PI/360)
    for(let i=0;i<v.length;i+=stride){
      const x=v[i],y=v[i+1]-11,z=v[i+2],r=b*x+a*z,depth=d-r*h-y*e
      assert.ok(depth>0&&Math.abs(a*x-b*z)<4/3*f*depth&&Math.abs(y*h-r*e)<f*depth)
    }
  }
})
