// Regenerate the checked-in WebGPU startup textures from the credited
// originals. Only maintainers changing the source rasters need FFmpeg.
import {execFileSync} from 'node:child_process'
import {mkdirSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const base=fileURLToPath(new URL('../public/',import.meta.url))
mkdirSync(base+'preview',{recursive:true})
for(const [name,width,quality] of [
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
