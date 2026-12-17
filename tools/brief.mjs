/** Offline, restricted renderer for the two trusted project notes. */
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const folder=fileURLToPath(new URL('../public/survey/amboise/',import.meta.url))
const root=fileURLToPath(new URL('../',import.meta.url))
const html=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function inline(s) {
  return html(s).replace(/\[([^\]]+)\]\(((?:https:\/\/|\/)[^\s()]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
}
function page(text,kind){
  const [title,subtitle,...paragraphs]=text.trim().replaceAll('\r','').split(/\n{2,}/)
  const toc=[]
  const body=paragraphs.map(section=>{
    if(section.startsWith('## ')){
      const id='section-'+(toc.length+1)
      const t=html(section.slice(3))
      toc.push('<a href="#'+id+'">'+t+'</a>')
      return '<h2 id="'+id+'">'+t+'</h2>'
    }
    if(section.startsWith('### '))return '<h3>'+inline(section.slice(4))+'</h3>'
    const tag=section.startsWith('- ')?'ul':/^\d+\. /.test(section)?'ol':''
    if(tag)return '<'+tag+'>'+section.split('\n').map(s=>'<li>'+inline(s.replace(/^(-|\d+\.) /,''))+'</li>').join('')+'</'+tag+'>'
    return '<p>'+inline(section)+'</p>'
  }).join('\n')
  const headline=html(title.slice(2))
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="/atlas.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${headline} · Atlas</title>
<style>
@font-face{font-family:Inter;src:url(/fonts/inter.woff2) format('woff2');font-display:swap}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:26px}
body{margin:0;background:#f5f1e8;color:#243332;font:17.5px/1.66 Georgia,serif}
header{padding:34px max(6vw,18px) 44px;background:#112728;color:#f6f0de;border-bottom:4px solid #cfab71}
.inner,main{max-width:1120px;margin:auto}
header .top,aside,h2,h3,header small,footer{font-family:Inter,system-ui,sans-serif}
header .top{display:flex;gap:12px;align-items:center;font-size:13px;letter-spacing:.24em;font-weight:670}
header .top a{margin-left:auto;color:#f5d493;letter-spacing:0;font-size:13px;font-weight:500}
h1{font-size:clamp(34px,4.5vw,58px);font-weight:400;letter-spacing:-.032em;margin:52px 0 12px;line-height:1.07}
header small{display:block;color:#afc2bc;font-size:14px}
main{display:grid;grid-template-columns:220px 1fr;gap:60px;align-items:start;width:88%;padding:54px 0}
aside{display:grid;position:sticky;top:30px;gap:15px;color:#63726d;font-size:13px;line-height:1.42;padding-right:28px}
aside b{font-size:11px;color:#92784e;letter-spacing:.15em;text-transform:uppercase}
aside a{color:#506663;text-decoration:none}
article{max-width:745px}
a{color:#196760;text-underline-offset:3px;text-decoration-thickness:1px}
a:hover{text-decoration:underline;color:#9c5728}
h2{font-size:25px;line-height:1.22;font-weight:630;letter-spacing:-.03em;margin:45px 0 20px;padding-top:25px;border-top:1px solid #c7c6b6;color:#1b3d39}
h2:first-child{margin-top:0;padding-top:0;border:0}
h3{font-size:18px;margin:30px 0 12px;font-weight:620;letter-spacing:-.02em}
p,li{margin:0 0 15px}li::marker{color:#936537}ol,ul{padding-left:24px}
footer{margin-top:36px;padding-top:20px;border-top:1px solid #c7c6b6;font-size:14px}
@media(max-width:850px){main{display:block;padding-top:29px}aside{display:none}}
@media print{body{color:black;background:white;font-size:10.5pt;line-height:1.47}header{border:0;background:none;color:black;padding:0}h1{margin:0;font-size:24pt}.top,header .top,aside,footer{display:none}main{display:block;width:100%;padding:22px 0}h2,h3{break-after:avoid}a,header small{color:#27584e}}
</style>
</head>
<body>
<header><div class="inner"><div class="top"><img src="/atlas.svg" width="30" height="30" alt="">ATLAS <a href="/?site=amboise">Return to Amboise ↗</a></div>
<h1>${headline}</h1>
<small>${html(subtitle)}</small></div></header>
<main><aside><b>${kind==='brief'?'Historical brief':'Geography'}</b>${toc.join('')}</aside>
<article>
${body}
<footer><a href="${kind==='brief'?'credits':'brief'}.html">${kind==='brief'?'Survey credits':'Historical brief'}</a> &nbsp; · &nbsp; <a href="/?site=amboise">Explore the reconstruction</a></footer>
</article></main>
</body></html>
`
}
for(const [id,src] of [['brief',root+'docs/research/amboise-1495.md'],['credits',folder+'credits.md']]){
  const target=folder+id+'.html'
  const rendered=page(readFileSync(src,'utf8'),id)
  if(process.argv.includes('--check')){
    if(readFileSync(target,'utf8').replaceAll('\r\n','\n')!==rendered)throw Error('Regenerate '+id+' with npm run notes')
  }else writeFileSync(target,rendered)
}
