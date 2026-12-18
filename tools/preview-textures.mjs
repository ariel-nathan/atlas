// Regenerate the checked-in WebGPU startup textures from the credited
// originals. Only maintainers changing the source rasters need FFmpeg.
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const base=fileURLToPath(new URL('../public/',import.meta.url))
mkdirSync(base+'preview',{recursive:true})
if(!process.argv.includes('--archive'))for(const [name,width,quality] of [
  ['earth',3072,88],['relief',3072,78],['clouds',3072,82],['night',3072,82],
  ['context',1280,85],['region',1024,82],['hills',1280,81],['city',1536,86]
]){
  const folder=width===3072?'globe/':'survey/jerusalem/imagery/'
  const out=base+'preview/'+name+'.webp'
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',base+folder+name+'.jpg',
    '-vf','scale='+width+':-2:flags=lanczos','-pix_fmt','yuv420p','-c:v','libwebp',
    '-quality',String(quality),'-compression_level','5',out],{windowsHide:true})
  console.log(name,statSync(out).size)
}

// Resize the source scans once for compact GPUs. Keep the exact projection
// of each full scan, including the odd row count of the Wilson survey.
for(const id of ['1865','1865-wide','1945','1945-wide','1980']){
  const folder=base+'survey/jerusalem/archive/'
  const {width,height}=JSON.parse(readFileSync(folder+id+'.json','utf8'))
  const scale=Math.min(1,(id.endsWith('-wide')?1536:2048)/Math.max(width,height))
  const size=Math.round(width*scale)+':'+Math.round(height*scale)
  const out=base+'preview/survey-'+id+'.webp'
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',folder+id+'.jpg',
    '-vf','scale='+size+':flags=lanczos','-pix_fmt','yuv420p','-c:v','libwebp',
    '-quality','89','-compression_level','5',out],{windowsHide:true})
  console.log(id,size,statSync(out).size)
}
