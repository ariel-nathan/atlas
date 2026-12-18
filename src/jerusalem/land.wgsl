// Coordinates are WGS84 longitude and latitude offsets from the local origin.
struct Recess { opening:vec4f, radius:vec4f }
struct MapInfo{ settings:vec4f, bounds:vec4f, outer:vec4f, focus:vec4f, cuts:array<Recess,2> }
@group(3) @binding(0) var<uniform> era:MapInfo;
@group(3) @binding(1) var zoning:texture_2d_array<f32>;
@group(3) @binding(2) var plate:texture_2d<f32>;
@group(3) @binding(3) var surroundings:texture_2d<f32>;
struct Coverage { uv: array<vec4f,4>, previous:vec4f }
@group(2) @binding(0) var<uniform> cover: Coverage;
@group(2) @binding(1) var imaging: sampler;
@group(2) @binding(2) var broad: texture_2d<f32>;
@group(2) @binding(3) var regional: texture_2d<f32>;
@group(2) @binding(4) var hills: texture_2d<f32>;
@group(2) @binding(5) var blocks: texture_2d<f32>;
@group(2) @binding(6) var previousSheet: texture_2d<f32>;
struct SurveyVertex {
  @location(0) coords:vec4f, @location(1) height:f32, @location(2) n:vec4f
}
struct Tile {
  @builtin(position) clip:vec4f, @location(0) p:vec3f,
  @location(1) n:vec3f, @location(2) ll:vec2f
}
// Lighting and the sun pass still need absolute world positions.
fn cameraClip(world:vec3f) -> vec4f {
  return g.vp * vec4f(world-g.eye,1.);
}
@vertex fn architecture(v:Vertex) -> Vary {
  let p=windAt(v.position,v.material);
  return Vary(cameraClip(p),p,v.normal,v.color,v.material);
}
@vertex fn land(v:SurveyVertex) -> Tile{
  let p=vec3f(v.coords.x,v.height,v.coords.y);
  return Tile(cameraClip(p),p,v.n.xyz,v.coords.zw);
}
fn mask(uv:vec2f) -> f32{
  let b=abs(uv-.5);
  return 1.-smoothstep(.38,.493,max(b.x,b.y));
}
fn convert(geo:vec2f,i:u32) -> vec2f{
  return (geo-cover.uv[i].xy)*cover.uv[i].zw;
}
fn satellite(i:texture_2d<f32>,uv:vec2f) -> vec3f{
  return textureSampleBias(i,imaging,uv,-.32).rgb;
}
fn decodeCover(i:u32)->vec3f{
  return vec3f(vec3u(i&7u,(i>>3u)&7u,i>>6u))/vec3f(7.,7.,3.);
}
fn coverageAt(uv:vec2f,slice:i32)->vec3f{
  let p=vec4u(round(textureGather(0,zoning,imaging,uv,slice)*255.));
  let f=fract(uv*vec2f(textureDimensions(zoning))-.5);
  let lower=mix(decodeCover(p.w),decodeCover(p.z),f.x);
  let upper=mix(decodeCover(p.x),decodeCover(p.y),f.x);
  return mix(lower,upper,f.y);
}
@fragment fn landscape(v:Tile) -> @location(0) vec4f{
  let d=g.other.z;
  let radial=max(abs(v.p.x),abs(v.p.z));
  let alpha=(1.-smoothstep(226000.,319000.,radial))*(1.-smoothstep(320000.,860000.,d));
  let r=convert(v.ll+era.settings.zw,0u);
  let a=convert(v.ll+era.settings.zw,1u);
  let b=convert(v.ll+era.settings.zw,2u);
  let c=convert(v.ll+era.settings.zw,3u);
  var rgb0=satellite(broad,r);
  var rgb1=satellite(regional,a);
  var rgb2=satellite(hills,b);
  var rgb3=satellite(blocks,c);
  let f=cover.previous;
  if(f.x>0.){rgb0=mix(rgb0,satellite(previousSheet,r),f.x);}
  if(f.y>0.){rgb1=mix(rgb1,satellite(previousSheet,a),f.y);}
  if(f.z>0.){rgb2=mix(rgb2,satellite(previousSheet,b),f.z);}
  if(f.w>0.){rgb3=mix(rgb3,satellite(previousSheet,c),f.w);}
  var photo=mix(rgb0,rgb1,mask(a)*(1.-smoothstep(220000.,560000.,d)));
  photo=mix(photo,rgb2,mask(b)*(1.-smoothstep(64000.,192000.,d)));
  photo=mix(photo,rgb3,mask(c)*(1.-smoothstep(17000.,72000.,d)));
  let sun=normalize(g.sun);
  let n=normalize(v.n);
  let visibility=sunVisibility(v.p,n);
  let distance=length(v.p-g.eye);
  let view=(v.p-g.eye)/max(distance,.001);
  let slope=clamp(dot(n,sun)-sun.y,-.72,.58);
  let groundUV=v.p.xz/16384.+.5;
  let coarse=coverageAt(groundUV,0);
  let street=coverageAt(v.p.xz/2048.+.5,1);
  let zones=mix(street,coarse,smoothstep(928.,1022.,radial))*(1.-smoothstep(8128.,8192.,radial));
  let past=era.settings.x<2000.;
  let pixel=max(length(dpdx(v.p)),length(dpdy(v.p)));
  let biota=smoothstep(.002,.065,photo.g-photo.r);
  let grass=biota*.63;
  let brightness=dot(photo,vec3f(.28,.58,.14));
  let urban=1.-smoothstep(6990.,8160.,radial);
  let local=select((1.-smoothstep(1450.,5700.,distance))*urban,1.-smoothstep(12200.,27000.,distance),past);
  let relief=1.+slope*.41;
  let sunlit=smoothstep(-.13,.32,sun.y);
  let lit=vec3f(.95,.99,1.02)*(.83+.23*max(.0,sun.y));
  let dusk=1.-smoothstep(-.09,.27,sun.y);
  let tint=mix(lit,vec3f(1.12,.72,.49),dusk);
  let grain=noise2(v.p.xz*.88)*.08+noise2(v.p.xz*5.)*.05-.065;
  let sand=vec3f(.745,.663,.535)*(.85+brightness*.24+grain);
  let canopy=vec3f(.36,.433,.242)*(.76+brightness*.69+grain);
  let speckle=noise2(v.p.xz*.068)*.21+noise2(v.p.xz*.031)*.12-.165;
  let exposed=vec3f(.72,.63,.505)*(1.+grain+speckle*.47);
  let course=abs(fract(v.p.y/3.7+.16*noise2(v.p.xz*.015))-.5);
  let fieldColor=vec3f(.635,.59,.36)*(.96+speckle+.12*smoothstep(.28,.48,course));
  let weathered=vec3f(.74,.685,.61)*(1.+grain+.27*speckle);
  let hillsColor=vec3f(.61,.554,.418)+vec3f(.096,.057,.073)*smoothstep(.1,.55,1.-n.y);
  let rural=mix(hillsColor,vec3f(.386,.425,.266),.24+noise2(v.p.xz*.008)*.41)*(1.+speckle+grain);
  let base=mix(exposed,rural,select(.24,.96,past));
  let yard=mix(base,weathered,zones.r);
  let green=mix(yard,canopy,clamp(grass+zones.g,0.,1.));
  var soil=mix(green,fieldColor,zones.b);
  if(past){soil=uplands(v.p,n,pixel,zones,groundUV,era.settings.x);}
  let ambient=vec3f(.57,.63,.72)*max(.82,n.y);
  let sunlight=vec3f(.49,.415,.316)*max(.0,dot(n,sun))*visibility;
  let closeColor=soil*sqrt(ambient+sunlight*1.73);
  // Omit the detailed modern urban footprint as the dated city comes
  // into view. Keep lakes and coastal geography outside the uplands.
  let hinterland=1.-smoothstep(11800.,26300.,length(v.p.xz));
  let pastCover=select(0.,hinterland*(1.-smoothstep(39000.,144000.,distance)),past);
  let distant=mix(photo,soil,pastCover);
  let farColor=(distant*(1.+slope*.43)*tint+.019)*(.56+.44*visibility);
  var color=mix(farColor,closeColor,select(local,local*hinterland,past));
  let nightLight=mix(vec3f(.04,.065,.117),vec3f(.155,.193,.265),local);
  let settlement=select(urban,zones.r*.07,past)*smoothstep(.31,.65,brightness)*(.44+.56*noise2(v.p.xz*.015));
  let dots=hash21(floor(v.p.xz*.056));
  let night=soil*nightLight+vec3f(.96,.578,.19)*settlement*(.45+1.2*smoothstep(.58,.87,dots))*(1.-local);
  color=mix(night,color,g.day);
  let horizon=skyHorizon(view,sun,g.day,g.air.x,g.air.y,g.air.z);
  color=mix(color,horizon,atmosphericHaze(distance,d));
  let veil=smoothstep(1200.,95000.,distance)*(.087+.032*smoothstep(60000.,220000.,d));
  color=mix(color,vec3f(.406,.612,.864)*g.day,veil);
  // Reproject the two sheets independently. The large-scale plan takes
  // priority inside the city. Keep the blend narrow to avoid double ink.
  let uv0=(v.ll-era.bounds.xy)*era.bounds.zw;
  let uv1=(v.ll-era.outer.xy)*era.outer.zw;
  let city=textureSample(plate,imaging,uv0);
  let wide=textureSample(surroundings,imaging,uv1);
  let a0=abs(uv0-.5);
  let a1=abs(uv1-.5);
  let cityOnly=era.focus.x>0.;
  let wideOnly=era.focus.y>0.;
  let plan=select(1.-smoothstep(2050.,2800.,d),select(1.,0.,wideOnly),cityOnly||wideOnly);
  let t0=plan*(1.-smoothstep(.495,.5,max(a0.x,a0.y)));
  let t1=select(1.-smoothstep(.491,.5,max(a1.x,a1.y)),0.,cityOnly);
  let paper=mix(mix(color,wide.rgb,t1),city.rgb,t0);
  if(!past&&d<15600.){
    for(var i=0;i<2;i++){
      let cut=era.cuts[i];
      let p=v.p.xz-cut.opening.xy;
      let cs=cut.opening.zw;
      let local=vec2f(dot(p,vec2f(cs.x,-cs.y)),dot(p,cs.yx));
      if(all(abs(local)<cut.radius.xy)){discard;}
    }
  }
  return vec4f(mix(color,paper,era.settings.y),alpha);
}

// Local, articulated model instances preserve the author’s material colors.
struct Pose {
  @location(4) center:vec4f,  // world origin, yaw
  @location(5) size:vec4f,    // scale, pitch, -1 for foliage, animation mix
}
struct NextPose {
  @location(6) p:vec3f, @location(7) n:vec3f,
}
fn rotatePose(i:Pose,v:vec3f)->vec3f{
  let ca=cos(i.center.w); let sa=sin(i.center.w);
  let cb=cos(i.size.y); let sb=sin(i.size.y);
  let z=cb*v.z+sb*v.y;
  return vec3f(ca*v.x+sa*z,cb*v.y-sb*v.z,ca*z-sa*v.x);
}
fn poseAt(i:Pose,v:vec3f)->vec3f{
  var scale=i.size.x;
  if(i.size.z<0.){
    // Match the canopy cull radius, allowing for the diagonal of a tile.
    // Fade by contracting subpixel silhouettes into their footings.
    let radius=clamp(g.other.z*2.1,1950.,5700.);
    let flat=length(i.center.xz-g.eye.xz);
    scale*=(1.-smoothstep(radius-720.,radius-128.,flat))*(1.-smoothstep(5450.,8750.,g.other.z));
  }
  return i.center.xyz+rotatePose(i,v)*scale;
}
@vertex fn model(v:Vertex,i:Pose,w:NextPose)->Vary{
  let p=poseAt(i,mix(v.position,w.p,i.size.w));
  let n=rotatePose(i,mix(v.normal,w.n,i.size.w));
  return Vary(cameraClip(p),p,n,v.color,v.material);
}
@vertex fn modelDepth(v:Vertex,i:Pose,w:NextPose)->@builtin(position)vec4f{
  return g.shadow*vec4f(poseAt(i,mix(v.position,w.p,i.size.w)),1);
}

// A pair of complementary coverage masks fades fine work over the same
// footprint. Both passes use the same screen hash, including at silhouettes.
struct Block {
  @builtin(position) clip:vec4f,
  @location(0) world:vec3f, @location(1) normal:vec3f,
  @location(2) color:vec3f, @location(3) @interpolate(flat) material:f32,
  @location(4) @interpolate(flat) threshold:u32
}
struct Packed {
  @location(0) p:vec3f, @location(1) n:vec4f,
  @location(2) color:vec4f, @location(3) material:f32
}
@vertex fn footprint(v:Packed,@builtin(instance_index) maskID:u32)->Block{
  return Block(cameraClip(v.p),v.p,v.n.xyz,v.color.rgb,v.material,maskID);
}
@vertex fn footprintDepth(v:Packed)->@builtin(position)vec4f{
  return g.shadow*vec4f(v.p,1.);
}
@fragment fn district(v:Block)->@location(0) vec4f {
  if(v.threshold!=0u){
    let t=f32(v.threshold&255u)/255.;
    let fine=hash21(floor(v.clip.xy)+vec2f(53.,17.))<t;
    if(fine!=((v.threshold&256u)!=0u)){discard;}
  }
  return paintSurface(Vary(v.clip,v.world,v.normal,v.color,v.material));
}
