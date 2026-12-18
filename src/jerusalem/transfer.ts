// Store low and high bytes separately. A smooth hillside has many small
// signed height differences. This transform preserves every 10 cm sample,
// the header and the exact byte order expected by decodeElevation.
export function difference(input:Uint8Array){
  if(input.length%2)throw Error('Truncated height data')
  const n=input.byteLength/2,packed=new Uint8Array(input.byteLength)
  let previous=0
  for(let i=0;i<n;i++){
    const sample=input[2*i]|input[2*i+1]<<8
    const delta=sample-previous
    packed[i]=delta;packed[i+n]=delta>>8
    previous=sample
  }
  return packed
}
export function restore(packed:Uint8Array){
  if(packed.length%2)throw Error('Truncated height data')
  const n=packed.length/2,bytes=new Uint8Array(packed.length)
  let sample=0
  for(let i=0;i<n;i++){
    sample=(sample+packed[i]+(packed[i+n]<<8))&65535
    bytes[2*i]=sample;bytes[2*i+1]=sample>>8
  }
  return bytes.buffer
}
export async function survey(name:'dem'|'map'):Promise<ArrayBuffer>{
  const path='/survey/jerusalem/'+name
  // The uncompressed distribution stays downloadable and serves older
  // clients. Production builds write the compact representations to dist.
  if(import.meta.env?.PROD&&typeof DecompressionStream!=='undefined'){
    try{
      const response=await fetch(path+'.pack')
      if(!response.ok||!response.body)throw Error('Missing compressed survey')
      const decoded=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      return name==='dem'?restore(new Uint8Array(decoded)):decoded
    }catch{
      // Hosts that strip unknown extensions can still use the originals.
    }
  }
  const response=await fetch(path+'.bin')
  if(!response.ok)throw Error('Could not load Jerusalem '+name+' (HTTP '+response.status+')')
  return response.arrayBuffer()
}
