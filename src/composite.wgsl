struct Exposure {
  blend:f32, time:f32, daylight:f32, aspect:f32,
  depthAtZero:f32, depthAtOne:f32, scale:f32, size:f32
}
@group(0) @binding(0) var<uniform> e:Exposure;
@group(0) @binding(1) var landscape:texture_2d<f32>;
@group(0) @binding(2) var orbital:texture_2d<f32>;
@group(0) @binding(3) var depth:texture_depth_multisampled_2d;
struct Vout {
  @builtin(position) position:vec4f,
  @location(0) uv:vec2f
}
@vertex fn screen(@builtin(vertex_index) id:u32)->Vout{
  let corner=vec2f(f32((id<<1u)&2u),f32(id&2u));
  return Vout(vec4f(corner*2.-1.,0.,1.),vec2f(corner.x,1.-corner.y));
}
fn noise(p:vec2f)->f32{
  var q=fract(p.xyx*vec3f(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
fn fog(p:vec2f)->f32{
  let i=floor(p);
  let s=fract(p);
  let t=s*s*(3.-2.*s);
  return mix(mix(noise(i),noise(i+vec2f(1,0)),t.x),mix(noise(i+vec2f(0,1)),noise(i+1.),t.x),t.y);
}
fn linearDepth(p:vec2i)->f32{
  let v=textureLoad(depth,p,0);
  // Distances at the depth endpoints handle both Jerusalem (reversed)
  // and the legacy camera (forward) without subtracting nearly equal values.
  return (e.depthAtZero*e.depthAtOne)/(e.depthAtOne*(1.-v)+e.depthAtZero*v);
}
fn obscurance(p:vec2i, dist:f32)->f32{
  if(dist>260.){return 0.;}
  let reach=clamp(e.size*.62/dist,2.,32.);
  var occlusion=0.;
  let angle=noise(vec2f(p))*1.57;
  var dir=vec2f(cos(angle),sin(angle));
  for(var i=0;i<6;i++){
    let offset=vec2i(round(dir*reach*(.32+.123*f32(i))));
    let a=linearDepth(p+offset);
    let b=linearDepth(p-offset);
    let halfspan=max(.01,length(vec2f(offset))*dist/e.size);
    let close=1.-smoothstep(halfspan*1.8,halfspan*5.+.07,max(abs(a-dist),abs(b-dist)));
    let q=atan((dist-a)/halfspan)+atan((dist-b)/halfspan);
    occlusion+=max(0.,q-.12)*close;
    dir=vec2f(.7374*dir.x-.6755*dir.y,.6755*dir.x+.7374*dir.y);
  }
  return min(.24,.039*occlusion);
}
fn grade(rgb:vec3f)->vec3f {
  let luma=dot(rgb,vec3f(.26,.65,.09));
  let saturated=mix(vec3f(luma),rgb,1.085);
  return (saturated-.435)*1.065+.454+vec3f(.026,.01,-.009)*e.daylight*smoothstep(.2,.9,luma);
}
fn frameColor(rgb:vec3f,v:Vout)->vec4f {
  let vig=dot(v.uv-.5,v.uv-.5);
  let col=rgb*(1.-.32*vig-.42*vig*vig);
  return vec4f(col+(noise(v.position.xy)-.5)*.0042,1.);
}

// Phones discard depth on the tile GPU. The resolve reads only the single
// color attachment. Smooth diagonal stair steps, leaving crisp horizontal
// and vertical edges (lettering, rooflines, comparison dividers) alone.
@fragment fn finishMobile(v:Vout)->@location(0) vec4f {
  let p=vec2i(v.position.xy);
  var c=textureLoad(landscape,p,0).rgb;
  if(e.scale<15600.){
    let limit=vec2i(textureDimensions(landscape))-1;
    let dx=vec2i(1,0);
    let dy=vec2i(0,1);
    let a=textureLoad(landscape,max(p-dx,vec2i(0)),0).rgb;
    let b=textureLoad(landscape,min(p+dx,limit),0).rgb;
    let d=textureLoad(landscape,max(p-dy,vec2i(0)),0).rgb;
    let f=textureLoad(landscape,min(p+dy,limit),0).rgb;
    let luma=vec3f(.26,.65,.09);
    let slope=min(abs(dot(a-b,luma)),abs(dot(d-f,luma)));
    c=mix(c,(a+b+d+f)*.25,.54*smoothstep(.045,.18,slope));
  }
  return frameColor(grade(c),v);
}
@fragment fn finish(v:Vout)->@location(0) vec4f {
  let px=vec2i(v.position.xy);
  var land=vec3f(0.);
  var globe=vec3f(0.);
  if(e.blend<1.){
    land=textureLoad(landscape,px,0).rgb;
    let z=linearDepth(px);
    let occlusion=obscurance(px,z);
    land=grade(land*(1.-occlusion));
  }
  if(e.blend>0.){globe=textureLoad(orbital,px,0).rgb;}
  var col=mix(land,globe,e.blend);
  let uv=v.uv-.5;
  if(e.blend>.001 && e.blend<.999){
    let haze=sin(e.blend*3.14159265);
    let pos=uv*vec2f(e.aspect,1.)*mix(1.,2.8,e.blend)+vec2f(.02*e.time,.08);
    let detail=fog(pos*2.9)+.47*fog(pos*5.8)+.24*fog(pos*11.6)+.12*fog(pos*23.2)+.07*fog(pos*45.3);
    let mist=smoothstep(.27,1.17,detail+.18*haze)*haze;
    col=mix(col,vec3f(.86,.906,.96)*(.84+.12*detail),mist*.88);
  }
  return frameColor(col,v);
}