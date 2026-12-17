/** Local publisher for the dated Jerusalem reconstructions and their supporting surveys. No packages or network. */
import {createHash} from 'node:crypto'
import {lstatSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {basename,join} from 'node:path'

const january=year=>(year<0?'-':'')+String(Math.abs(year)).padStart(4,'0')+'-01-01'
const yearLabel=year=>Math.abs(year)+(year<0?' BCE':' CE')
const themes=[
  ['dates','Jerusalem through time',[]],
  ['places','Landmarks and districts',[]],
  ['land','Maps, imagery and terrain',['satellite','orbital','geodata','elevation','survey','gazetteer','atlas1865','atlas1945']],
  ['streets','Streets and buildings',['streets','paving','fabric','eraspatial']],
  ['views','Time and navigation',['solar','minimap','globe','integration','chronology']],
  ['methods','Evidence and testing',[]]
]
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const normalize=s=>s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
const digest=(s,encoding='hex')=>createHash('sha256').update(s).digest(encoding)
const plural=(n,noun)=>n+' '+noun+(n===1?'':'s')
const number=n=>String(n).padStart(2,'0')

// The file names come from the issue registry. Reject path components, device
// names and symbolic links before opening inputs or writing published pages.
function directory(root,path,create=false) {
  for(const part of path.split('/')){
    root=join(root,part)
    if(create&&!lstatSync(root,{throwIfNoEntry:false}))mkdirSync(root)
    if(!lstatSync(root).isDirectory())throw Error('Expected a directory at '+root)
  }
  return root
}

function read(path) {
  if(!lstatSync(path).isFile())throw Error('Expected a regular file at '+path)
  return normalize(readFileSync(path,'utf8'))
}

function readIssues(root) {
  const issues=directory(root,'docs/issues')
  const research=directory(root,'docs/research')
  const records=[]
  const owners=new Set()
  for(const name of readdirSync(issues).sort()){
    if(!/^(ATLAS-\d+|CORE-[A-Z0-9-]+)\.json$/.test(name))continue
    const issue=JSON.parse(read(join(issues,name)))
    const {id,owner,brief,place,from,until}=issue
    const district=name.startsWith('ATLAS-')
    if(district&&!/^Jerusalem\b/i.test(place)&&!/^docs\/research\/jerusalem-/.test(brief))continue
    if(id!==name.slice(0,-5)||typeof owner!=='string'||!/^[a-z][a-z0-9-]*$/.test(owner)||
       /^(index|con|prn|aux|nul|com\d|lpt\d)$/.test(owner)||owners.has(owner))throw Error('Invalid or duplicate owner or ID in '+name)
    owners.add(owner)
    if(typeof brief!=='string'||!/^docs\/research\/[a-z0-9-]+\.md$/.test(brief))throw Error('Invalid brief path in '+name)
    const modern=district&&from==='2026-12-01'&&until==='2027-01-01'
    const year=district&&typeof from==='string'?Number(from.slice(0,-6)):undefined
    const dated=district&&Number.isInteger(year)&&year!==0&&year>=-999999&&year<2026&&
      from===january(year)&&until===january(year===-1?1:year+1)
    if(district&&(typeof place!=='string'||!/^Jerusalem\b/i.test(place)||(!modern&&!dated)))throw Error('Expected Jerusalem with a valid dated interval in '+name)
    const source=read(join(research,basename(brief)))
    if(!source.trim())throw Error('Empty brief at '+brief)
    const heading=source.trimStart().match(/^#[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*(?:\n|$)/)
    const title=heading?.[1]||issue.title||place||id
    const theme=district?themes[modern?1:0]:themes.find(([,,members])=>members.includes(owner))??themes.at(-1)
    records.push({id,owner,brief,district,place,from,until,title,theme,dated,year,
      path:owner+'.html',hash:digest(source),text:heading?source.trimStart().slice(heading[0].length):source})
  }
  if(!records.length)throw Error('No Jerusalem briefs found')
  return records
}

const heading=/^ {0,3}(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/
const listItem=/^(\s*)([-+*]|\d{1,9}[.)])\s+(.+)$/
const fence=/^ {0,3}(\x60{3,}|~{3,})/
const rule=/^ {0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/
const definition=/^ {0,3}\[\^([^\s\[\]]+)\]:\s*(.*)$/
const quote=/^ {0,3}> ?/

function cells(line) {
  return line.trim().replace(/^\|/,'').replace(/(?<!\\)\|$/,'')
    .split(/(?<!\\)\|/).map(c=>c.trim().replaceAll('\\|','|'))
}

function tableStart(lines,i) {
  if(!lines[i].includes('|')||!lines[i+1]?.includes('|'))return false
  const row=cells(lines[i+1])
  return row.length===cells(lines[i]).length&&row.every(c=>/^:?-+:?$/.test(c))
}

function startsBlock(lines,i) {
  const line=lines[i]
  return !line.trim()||[heading,listItem,fence,rule,definition,quote].some(re=>re.test(line))||tableStart(lines,i)
}

// Parse structure first so that forward footnote references and fenced examples
// never compete with each other. Unknown markup remains readable as plain text.
function blocks(lines,notes,depth=0) {
  if(depth>12)throw Error('Excessive nesting in research brief')
  const result=[]
  let i=0
  while(i<lines.length) {
    const line=lines[i]
    let m
    if(!line.trim()){i++;continue}
    if((m=fence.exec(line))){
      const end=new RegExp('^ {0,3}'+m[1][0]+'{'+m[1].length+',}\\s*$')
      const start=++i
      while(i<lines.length&&!end.test(lines[i]))i++
      result.push({kind:'code',text:lines.slice(start,i++).join('\n')})
    }else if((m=definition.exec(line))){
      const key=m[1]
      if(notes.has(key))throw Error('Duplicate footnote '+key)
      const content=[m[2]]
      i++
      while(i<lines.length&&(!lines[i].trim()||/^(?: {2}|\t)/.test(lines[i])))content.push(lines[i++].replace(/^ {1,4}|^\t/,''))
      const note={number:notes.size+1,refs:[]}
      notes.set(key,note)
      note.body=blocks(content,notes,depth+1)
    }else if((m=heading.exec(line))){
      result.push({kind:'heading',level:Math.max(2,m[1].length),text:m[2]})
      i++
    }else if(rule.test(line)){
      result.push({kind:'rule'})
      i++
    }else if(quote.test(line)){
      const content=[]
      while(i<lines.length&&quote.test(lines[i]))content.push(lines[i++].replace(quote,''))
      result.push({kind:'quote',body:blocks(content,notes,depth+1)})
    }else if(tableStart(lines,i)){
      const titles=cells(line)
      const rows=[]
      i+=2
      while(i<lines.length&&lines[i].includes('|')&&cells(lines[i]).length===titles.length)rows.push(cells(lines[i++]))
      result.push({kind:'table',titles,rows})
    }else if((m=listItem.exec(line))){
      const indent=m[1].length
      const ordered=/^\d/.test(m[2])
      const list={kind:'list',ordered,start:parseInt(m[2],10),items:[]}
      while(i<lines.length&&(m=listItem.exec(lines[i]))&&m[1].length===indent&&/^\d/.test(m[2])===ordered){
        const width=lines[i].length-m[3].length
        const content=[m[3]]
        i++
        while(i<lines.length){
          const spaces=lines[i].length-lines[i].trimStart().length
          if(lines[i].trim()&&spaces<=indent&&(!content.at(-1).trim()||startsBlock(lines,i)))break
          content.push(lines[i++].slice(Math.min(width,spaces)))
        }
        list.items.push(blocks(content,notes,depth+1))
      }
      result.push(list)
    }else{
      const start=i++
      while(i<lines.length&&!startsBlock(lines,i))i++
      result.push({kind:'text',text:lines.slice(start,i).join('\n')})
    }
  }
  return result
}

// Only allow explicit HTTP(S) citations, headings and known sibling briefs.
// Relative links to source files map to the corresponding local reading page.
function destination(raw,paths) {
  const value=raw.trim().replace(/[ \t]*\n[ \t]*/g,'').replace(/^<([^<>]+)>$/,'$1')
  if(/[\\\s<>"\u0000-\u001f\u007f]/.test(value))return
  if(/^#[\p{L}\p{N}._-]+$/u.test(value))return {href:value}
  const path=paths.get(value.replace(/^(?:\.\/|docs\/research\/)/,''))
  if(path)return {href:path}
  if(!/^https?:\/\/[^/]/i.test(value))return
  const parsed=URL.parse(value)
  if(parsed&&!parsed.username&&!parsed.password)return {href:value,external:true}
}

// Find the close of a Markdown destination without stripping balanced
// parentheses from catalogue URLs. Limit work on malformed links.
function linkEnd(s,start) {
  let depth=1
  for(let i=start;i<Math.min(s.length,start+8192);i++){
    if(s[i]==='(')depth++
    if(s[i]===')'&&--depth===0)return i
  }
  return -1
}

function bareUrl(s) {
  let depth=0
  for(let i=0;i<s.length;i++){
    if(s[i]==='(')depth++
    if(s[i]===')'&&--depth<0){s=s.slice(0,i);break}
  }
  return s.replace(/[.,;:!?\]}*]+$/,'')
}

const external='rel="external noopener noreferrer"'
const inlinePattern=[
  /\\[\\\x60*_[\]|]/,
  /(?<ticks>\x60{1,16})(?<code>[^\x60]+?)\k<ticks>/,
  /!?\[(?<label>[^\[\]]*)\]\(/,
  /\[\^(?<noteId>[^\s\[\]]+)\]/,
  /<(?<angle>https?:\/\/[^<>]+)>/,
  /<\/?[a-z][^<>\n]*>/,
  /https?:\/\/[^\s<>"\x60]+/,
  /\*\*(?<bold>[^*]+)\*\*/,
  /__(?<strong>[^_]+)__/,
  /\*(?<italic>[^*]+)\*/,
  /(?<!\w)_(?<em>[^_]+)_(?!\w)/
].map(pattern=>pattern.source).join('|')

function renderBrief(record,paths) {
  const notes=new Map()
  const links=new Map()
  const contents=[]
  const ids=new Set(['top','reading','notes','links','provenance'])
  const body=blocks(record.text.split('\n'),notes)
  function citation(url,label,original) {
    const link=destination(url,paths)
    if(!link)return escape(original)
    const href=escape(link.href)
    const text=label?escape(label):href
    if(!link.external)return '<a href="'+href+'">'+text+'</a>'
    let id=''
    if(!links.has(link.href)){
      const anchor='citation-'+(links.size+1)
      links.set(link.href,anchor)
      id=' id="'+anchor+'"'
    }
    return '<a'+id+' href="'+href+'" '+external+'><bdi>'+text+'</bdi></a>'
  }
  // Tokens are consumed from the original Markdown only. Generated HTML is
  // never re-parsed for formatting and all values are escaped at insertion.
  function inline(source,depth=0) {
    if(depth>6)return escape(source)
    const token=new RegExp(inlinePattern,'gi')
    let html='',i=0,m
    while((m=token.exec(source))){
      html+=escape(source.slice(i,m.index))
      const {code,label,noteId,angle,bold,strong,italic,em}=m.groups
      let text=m[0]
      if(text[0]==='\\')html+=escape(text.slice(1))
      else if(code)html+='<code>'+escape(code)+'</code>'
      else if(label!==undefined){
        const end=linkEnd(source,token.lastIndex)
        if(end<0)html+=escape(text)
        else{
          html+=citation(source.slice(token.lastIndex,end),label,source.slice(m.index,end+1))
          token.lastIndex=end+1
        }
      }else if(noteId){
        const note=notes.get(noteId)
        if(!note)html+=escape(text)
        else{
          const id='ref-'+note.number+'-'+(note.refs.length+1)
          note.refs.push(id)
          html+='<sup id="'+id+'"><a href="#note-'+note.number+'" aria-label="Note '+note.number+'">'+note.number+'</a></sup>'
        }
      }else if(angle)html+=citation(angle,null,text)
      else if(text[0]==='<')html+=escape(text)
      else if(bold||strong)html+='<strong>'+inline(bold||strong,depth+1)+'</strong>'
      else if(italic||em)html+='<em>'+inline(italic||em,depth+1)+'</em>'
      else{
        // A wrapped bare URL may continue with a path component. Keep prose on
        // a following line separate, even when a link ends with a slash.
        const continuation=/\n[ \t]*([^\s<>"\x60]+)/y
        continuation.lastIndex=token.lastIndex
        let next
        while((next=continuation.exec(source))&&!/^https?:/i.test(next[1])&&/^[\w%./?&#=-]/.test(next[1])&&
          (/[/?#&=.-]$/.test(text)||/^[/?#&]/.test(next[1]))&&/[/?#&=%]|\.\w+|^\d+$/.test(next[1])){
          text+=next[0]
        }
        const url=bareUrl(text)
        html+=citation(url,null,url)
        token.lastIndex=m.index+url.length
      }
      i=token.lastIndex
    }
    return html+escape(source.slice(i))
  }

  function render(items) {
    return items.map(item=>{
      switch(item.kind){
        case 'heading':{
          const slug=item.text.toLowerCase().replace(/[^\p{L}\p{N} -]/gu,'').trim().replace(/\s+/g,'-')||'section'
          let id=slug,n=1
          while(ids.has(id)||/^(?:ref|note|citation)-\d/.test(id))id='section-'+slug+'-'+n++
          ids.add(id)
          if(item.level===2)contents.push([id,item.text])
          const tag='h'+item.level
          return '<'+tag+' id="'+id+'" dir="auto">'+inline(item.text)+'</'+tag+'>'
        }
        case 'rule':return '<hr>'
        case 'text':return '<p dir="auto">'+inline(item.text)+'</p>'
        case 'quote':return '<blockquote>'+render(item.body)+'</blockquote>'
        case 'code':return '<pre><code>'+escape(item.text)+'</code></pre>'
        case 'list':{
          const tag=item.ordered?'ol':'ul'
          const start=item.ordered&&item.start!==1?' start="'+item.start+'"':''
          return '<'+tag+start+'>'+item.items.map(body=>'<li>'+render(body)+'</li>').join('')+'</'+tag+'>'
        }
        case 'table':{
          const head=item.titles.map(t=>'<th scope="col" dir="auto">'+inline(t)+'</th>').join('')
          const rows=item.rows.map(row=>'<tr>'+row.map(t=>'<td dir="auto">'+inline(t)+'</td>').join('')+'</tr>').join('')
          return '<div class="scroll" role="region" aria-label="Evidence table" tabindex="0"><table><thead><tr>'+head+'</tr></thead><tbody>'+rows+'</tbody></table></div>'
        }
      }
    }).join('\n')
  }

  let html=render(body)
  if(notes.size){
    contents.push(['notes','Footnotes'])
    const entries=[...notes.values()].map(note=>({note,body:render(note.body)}))
    html+='\n<h2 id="notes">Footnotes</h2><ol class="notes">'+entries.map(({note,body})=>{
      const refs=note.refs.map((ref,i)=>'<a href="#'+ref+'" aria-label="Back to note '+note.number+', mention '+(i+1)+'">↩'+(i?i+1:'')+'</a>').join(' ')
      return '<li id="note-'+note.number+'">'+body+' '+refs+'</li>'
    }).join('')+'</ol>'
  }
  if(links.size){
    contents.push(['links','Web links · '+links.size])
    html+='\n<h2 id="links">Web links</h2><p class="caption">Each address appears once. Follow its number to the first mention in this brief.</p><ol class="links">'+
      [...links].map(([url,anchor],i)=>'<li><a href="#'+anchor+'" aria-label="First mention of link '+(i+1)+'">'+number(i+1)+' ↑</a><a href="'+escape(url)+'" '+external+'>'+escape(url)+'</a></li>').join('')+'</ol>'
  }
  contents.push(['provenance','Source record'])
  return {html,contents,count:links.size}
}

const style=`
:root{--ink:#112f30;--paper:#f7f2e7;--rule:#d0c9b7;--accent:#855020;--gold:#e6bf7c;--dim:#52635e;--sans:system-ui,"Segoe UI",sans-serif}
*{box-sizing:border-box}
html{scroll-padding-top:1.8rem}
body{margin:0;background:var(--paper);color:#213431;font:1.12rem/1.67 Georgia,"Times New Roman",serif;overflow-wrap:anywhere}
a{color:#14605e;text-decoration-thickness:1px;text-underline-offset:.2em}
a:hover{color:var(--accent)}
a:focus-visible,.scroll:focus-visible{outline:3px solid #ba7636;outline-offset:4px}
article :target{background:#f1dfb7}
.wrap{width:min(88%,70rem);margin:auto}
.skip{position:absolute;left:1em;top:-8em;padding:.5em;background:white;z-index:1}
.skip:focus{top:1em}
header{background:var(--ink);color:var(--paper);border-bottom:3px solid #c59554}
header .wrap{position:relative;padding:1.55rem 0 3rem}
nav,.label,.caption,footer,.links,.subjects,.record{font-family:var(--sans)}
.topline,.bottom{display:flex;align-items:center;flex-wrap:wrap;gap:1.25rem;font-size:.85rem}
.topline{border-bottom:1px solid #ffffff32;padding-bottom:1.3rem}
.topline a{color:#ffdc9c;text-decoration:none}
.topline a:hover{color:white;text-decoration:underline}
.brand{display:flex;align-items:center;gap:.5rem;font-size:.85rem;font-weight:700;letter-spacing:.22em}
.brand svg{color:var(--gold)}
.visit,.bottom :last-child{margin-left:auto}
.label{font-size:.71rem;font-weight:650;letter-spacing:.13em;line-height:1.5;text-transform:uppercase}
.label{color:var(--accent)}
header .label{color:var(--gold);margin:3rem 0 .85rem}
h1{margin:0;line-height:1.09;font-size:clamp(2.3rem,5vw,4.1rem);font-weight:400;letter-spacing:-.035em;text-wrap:balance}
.heading{max-width:78%}
header .caption{color:#c4d5cf;margin:1.1rem 0 0}
.plate{position:absolute;right:0;bottom:0;width:20%;max-height:76%;color:#e1bd7e}
.caption,footer,.record{font-size:.89rem;line-height:1.55;color:var(--dim)}
main{display:grid;grid-template-columns:13.5rem minmax(0,1fr);gap:clamp(2.5rem,6vw,6rem);align-items:start;padding:3.2rem 0}
aside{position:sticky;top:1.8rem;max-height:calc(100vh - 3.6rem);overflow:auto}
aside nav{font-size:.86rem;line-height:1.42;padding-right:.8rem}
aside a{display:block;padding:.43rem 0;color:#465b57;text-decoration:none}
aside a:hover{text-decoration:underline}
aside .label{display:block;margin-bottom:.75rem}
article{min-width:0;max-width:49rem}
p,li{margin:0 0 1rem}
h2,h3,h4,h5,h6{color:var(--ink);line-height:1.22;margin:2.2rem 0 1rem;letter-spacing:-.015em;text-wrap:balance}
h2{font-size:1.85rem;font-weight:400;border-top:1px solid var(--rule);padding-top:1.45rem;margin-top:2.6rem}
article>h2:first-child{padding-top:0;margin-top:0;border:0}
h3,h4,h5,h6{font-family:var(--sans);font-size:1.12rem;font-weight:650}
h4,h5,h6{font-size:1rem}
hr{border:none;border-top:1px solid var(--rule);margin:2rem auto}
ul,ol{padding-inline-start:1.5em}
li::marker{color:var(--accent);font-weight:bold}
li p{margin-bottom:.4rem}
li{margin-bottom:.7rem}
blockquote{margin:1.6rem 0;padding-left:1.2rem;border-left:3px solid #b28a4c;color:#425755}
code{font: .85em/1.6 Consolas,monospace;background:#eae5d8;padding:.09em .24em}
pre{background:#eae5d8;padding:1rem;white-space:pre-wrap}
pre code{padding:0}
.scroll{overflow:auto;margin:1.6em 0}
table{border-collapse:collapse;width:100%;font-size:.95rem;line-height:1.5}
th,td{min-width:8em;text-align:start;vertical-align:top;padding:.65rem .75rem;border-bottom:1px solid var(--rule)}
th{background:#204748;color:#fff7e2;font:600 .84rem/1.4 var(--sans)}
th a{color:inherit}
th code{color:var(--ink)}
tbody tr:nth-child(even){background:#eee9dc}
sup{line-height:0;margin:0 .13em}
sup a{font:600 .8rem var(--sans)}
.notes{font-size:1rem}
.notes p:last-of-type{display:inline}
.links,.subjects{padding:0;list-style:none}
.links{font-size:.85rem;line-height:1.5}
.links li,.record{display:grid;grid-template-columns:3rem minmax(0,1fr);padding:.8em 0;border-bottom:1px solid var(--rule);margin:0}
.links li :first-child{font-variant-numeric:tabular-nums;color:var(--accent);text-decoration:none}
.record{grid-template-columns:8.5rem 1fr;gap:.65em 1rem;align-items:baseline;padding-top:0}
dt{font-weight:600}
dd{margin:0}
dd code{background:none;font-size:.9em;padding:0}
.subjects li{margin:0;border-bottom:1px solid var(--rule)}
.subjects a{display:grid;align-items:center;gap:.22rem 1rem;grid-template-columns:1fr auto;padding:1.15rem .2rem;color:var(--ink);text-decoration:none}
.subjects a:hover{background:#efe6d2}
.subjects strong{font-weight:560;font-size:1.05rem;line-height:1.38}
.subjects .caption{font-size:.8rem}
.subjects a:after{content:'→';grid-area:1/2/3/3;color:var(--accent);font:1.5rem/1 Georgia}
.subjects+h2{border:0;padding-top:.45rem}
.intro{font-size:1.22rem;line-height:1.6}
footer{border-top:1px solid var(--rule);margin-top:2.5rem;padding-top:1.25rem}
@media(max-width:53rem){
  main{grid-template-columns:1fr;gap:1.8rem;padding:2rem 0}
  aside{position:static;max-height:none;border-bottom:1px solid var(--rule);padding-bottom:1rem}
  aside a{display:inline-block;padding:.34rem 0;margin-right:1rem;text-decoration:underline}
  .plate{display:none}.heading{max-width:none}header .label{margin-top:2rem}
  header .wrap{padding:1rem 0 2rem}
  .topline,.bottom{gap:.75rem}
}
@media(max-width:32rem){
  body{font-size:1.07rem}
  .topline{font-size:.81rem}.brand{font-size:.76rem}
  .brand+a+.visit{flex-basis:100%;margin:0}
  .record{display:block}.record dt{margin-top:.75rem}
}
@media print{
  body,header,header .caption,th{color:black;background:white;font-size:10.5pt}
  header,.wrap{border:0;width:100%}
  header .wrap,main{display:block;padding:0 0 1rem}
  aside,.topline,.plate,footer,.skip{display:none}
  header .label,h2{margin-top:1rem}
  h1{font-size:24pt}h2{font-size:17pt}
  h1,h2,h3,h4,thead{break-after:avoid}
  li,tr{break-inside:avoid}
  article,.heading{max-width:none}
  .scroll{overflow:visible}table{table-layout:fixed;font-size:9pt}
  td,th{min-width:0;padding:.35rem}
  a{color:inherit;text-decoration:none}
}
`

const plate=`<svg class="plate" viewBox="0 0 230 196" fill="none" stroke="currentColor" aria-hidden="true">
<g opacity=".28"><circle cx="116" cy="83" r="66"/><path d="M20 83h202M116 0v196M50 83v113M182 83v113M0 149h230M20 17h192"/></g>
<path d="M17 196v-71q0-62 99-95 99 33 99 95v71M27 196v-71q0-54 89-84 89 30 89 84v71"/>
<path d="M61 196v-68q0-37 55-58 55 21 55 58v68M71 196v-68q0-30 45-47 45 17 45 47v68"/>
<path d="M10 125h29m-29 5h29m11-5h29m-29 5h29m72-5h29m-29 5h29m12-5h31m-31 5h31M116 30v11M66 54l6 8m94-8-6 8M32 83l9 5m159-5-9 5"/>
<circle cx="116" cy="149" r="4" fill="currentColor"/></svg>`

function page(title,kicker,description,contents,html,record) {
  const toCity=record?.dated?'/?site=jerusalem&amp;year='+record.year:
    record?.owner==='atlas1865'||record?.owner==='atlas1945'?'/?site=jerusalem&amp;year='+record.owner.slice(5)+'&amp;map=1':
    record?.district?'/?site=jerusalem&amp;place='+record.owner:'/?site=jerusalem'
  const visit=record?.dated?'Visit '+yearLabel(record.year):record?.district?'Visit this district':'Explore Jerusalem'
  const library=record?'<a href="index.html">Evidence library</a>':''
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'sha256-${digest(style,'base64')}'; base-uri 'none'; form-action 'none'">
<meta http-equiv="x-dns-prefetch-control" content="off">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} · Atlas</title>
<style>${style}</style>
</head>
<body>
<a class="skip" href="#reading">Skip to reading</a>
<header id="top"><div class="wrap">
<nav class="topline" aria-label="Atlas">
<span class="brand"><svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="14" cy="14" r="12"/><ellipse cx="14" cy="14" rx="6" ry="12"/><path d="M2 14h24M14 2v24M4 7q10 5 20 0M4 21q10-5 20 0"/></svg>ATLAS</span>
${library}<a class="visit" href="${toCity}">${visit} ↗</a>
</nav>
<div class="heading">
<p class="label">${escape(kicker)}</p>
<h1 dir="auto">${escape(title)}</h1>
<p class="caption">${escape(description)}</p>
</div>${plate}
</div></header>
<main class="wrap">
<aside><nav aria-label="Contents"><span class="label">${record?'In this brief':'Browse by theme'}</span>
${contents.map(([id,label])=>'<a href="#'+id+'"><bdi>'+escape(label)+'</bdi></a>').join('\n')}
</nav></aside>
<article id="reading">
${html}
<footer><nav class="bottom" aria-label="Continue reading"><a href="#top">Back to top ↑</a>${library}<a href="${toCity}">${visit} ↗</a></nav></footer>
</article>
</main>
</body>
</html>
`
}

function detail(record) {
  const {id,owner,brief,district,place,from,until,title,theme,hash,rendered}=record
  const period=record.dated&&record.year<0?`<dt>Model year</dt><dd>${yearLabel(record.year)}</dd>`:district?`<dt>Model interval</dt><dd><time>${from}</time> up to but excluding <time>${until}</time></dd>`:''
  const source=`<h2 id="provenance">Source record</h2>
<dl class="record">
<dt>Assignment</dt><dd>${id} · ${owner}</dd>
<dt>Scope</dt><dd>${district?escape(place):'Shared method for Jerusalem'}</dd>
${period}
<dt>Brief</dt><dd><code>${escape(brief)}</code></dd>
<dt>SHA-256</dt><dd><code>${hash}</code></dd>
</dl>
<p class="caption">The digest identifies the brief’s UTF-8 text with LF line endings and no initial byte order mark. External pages can change after publication.</p>`
  const scope=record.dated?'Jerusalem · '+yearLabel(record.year):district?'Jerusalem · December 2026':'Jerusalem · Shared research'
  return page(title,scope,theme[1]+'  /  '+id,rendered.contents,rendered.html+source,record)
}

function index(records) {
  const districts=records.filter(r=>r.district).length
  const contents=[]
  let html=`<p class="intro">Explore the records behind the city’s changing landmarks, streets and landscape. Each brief explains what the sources show and where the reconstruction relies on interpretation.</p>
<p class="caption">Select a dated snapshot, a present-day district or a research method. Each brief distinguishes the date of its evidence from the time shown in the reconstruction. Districts group places for editing and carry no administrative meaning.</p>`
  if(records.some(r=>r.owner==='evidence'))html+='<p class="caption"><a href="evidence.html">How to read dates and boundaries in the sources →</a></p>'
  for(const theme of themes){
    const members=records.filter(r=>r.theme===theme)
    if(theme[0]==='dates')members.sort((a,b)=>a.year-b.year)
    if(!members.length)continue
    const [id,label]=theme
    contents.push([id,label])
    html+=`<h2 id="${id}">${label}</h2><ul class="subjects">`
    for(const record of members){
      const {id,path,place,title,district,rendered}=record
      const name=(record.dated?yearLabel(record.year)+' · ':'')+(district?place.replace(/^Jerusalem · /,''):title)
      html+=`<li><a href="${path}"><strong dir="auto">${escape(name)}</strong><span class="caption">${id} · ${plural(rendered.count,'web link')}</span></a></li>`
    }
    html+='</ul>'
  }
  const count=plural(districts,'place brief')+'  /  '+plural(records.length-districts,'shared method')
  return page('Jerusalem evidence library','Historical reconstructions',count,contents,html)
}

export function buildLibrary(root=join(import.meta.dirname,'..'),{check=false}={}) {
  const records=readIssues(root)
  const paths=new Map(records.map(r=>[basename(r.brief),r.path]))
  if(paths.size!==records.length)throw Error('Duplicate brief path')
  for(const record of records)record.rendered=renderBrief(record,paths)
  const files=new Map(records.map(r=>[r.path,detail(r)]))
  files.set('index.html',index(records))
  const output=directory(root,'public/survey/jerusalem/library',!check)
  for(const [name,html] of files){
    const path=join(output,name)
    const stat=lstatSync(path,{throwIfNoEntry:false})
    if(stat&&(!stat.isFile()||stat.nlink!==1))throw Error('Unsafe output file '+path)
    if(check&&(!stat||read(path)!==html))throw Error('Regenerate '+name+' with node tools/library.mjs')
  }
  if(!check)for(const [name,html] of files)writeFileSync(join(output,name),html)
  return [...files.keys()]
}

if(import.meta.main){
  const check=process.argv.includes('--check')
  const files=buildLibrary(undefined,{check})
  console.log((check?'Checked ':'Wrote ')+files.length+' Jerusalem library pages')
}
