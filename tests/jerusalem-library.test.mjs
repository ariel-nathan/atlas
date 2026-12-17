import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,linkSync,mkdirSync,mkdtempDisposableSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import test from 'node:test'
import {buildLibrary} from '../tools/library.mjs'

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
