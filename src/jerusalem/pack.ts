// World positions stay full precision, but normals and albedo fit into
// four bytes each. No compressed coordinates are used for street surfaces.
export function compressed(src:Float32Array){
  const n=src.length/10
  const dest=new Float32Array(n*6)
  const bytes=new Uint8ClampedArray(dest.buffer)
  for(let i=0,a=0,b=0;i<n;i++,a+=10,b+=6){
    dest[b]=src[a];dest[b+1]=src[a+1];dest[b+2]=src[a+2]
    const k=b*4+12
    for(let j=0;j<3;j++){
      bytes[k+j]=Math.round(src[a+3+j]*127)&255
      bytes[k+4+j]=src[a+6+j]*255
    }
    dest[b+5]=src[a+9]
  }
  return dest
}
