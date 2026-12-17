// Curved ground surface. Coordinates are WGS84 longitude, latitude in degrees.
struct Coverage { uv: array<vec4f,4> }
@group(2) @binding(0) var<uniform> cover: Coverage;
@group(2) @binding(1) var imaging: sampler;
@group(2) @binding(2) var broad: texture_2d<f32>;
@group(2) @binding(3) var regional: texture_2d<f32>;
@group(2) @binding(4) var hills: texture_2d<f32>;
@group(2) @binding(5) var blocks: texture_2d<f32>;
struct SurveyVertex {
  @location(0) p:vec3f, @location(1) n:vec3f, @location(2) ll:vec2f
}
struct Tile {
  @builtin(position) clip:vec4f, @location(0) p:vec3f,
  @location(1) n:vec3f, @location(2) ll:vec2f
}
@vertex fn land(v:SurveyVertex) -> Tile{
  return Tile(g.vp*vec4f(v.p,1),v.p,v.n,v.ll);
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
@fragment fn landscape(v:Tile) -> @location(0) vec4f{
  let d=g.other.z;
  let radial=max(abs(v.p.x),abs(v.p.z));
  let alpha=(1.-smoothstep(226000.,319000.,radial))*(1.-smoothstep(320000.,860000.,d));
  let r=convert(v.ll,0u);
  let a=convert(v.ll,1u);
  let b=convert(v.ll,2u);
  let c=convert(v.ll,3u);
  let rgb0=satellite(broad,r);
  let rgb1=satellite(regional,a);
  let rgb2=satellite(hills,b);
  let rgb3=satellite(blocks,c);
  var photo=mix(rgb0,rgb1,mask(a)*(1.-smoothstep(220000.,560000.,d)));
  photo=mix(photo,rgb2,mask(b)*(1.-smoothstep(64000.,192000.,d)));
  photo=mix(photo,rgb3,mask(c)*(1.-smoothstep(17000.,72000.,d)));
  let sun=normalize(g.sun);
  let n=normalize(v.n);
  let visibility=sunVisibility(v.p,n);
  let distance=length(v.p-g.eye);
  let view=(v.p-g.eye)/max(distance,.001);
  let slope=clamp(dot(n,sun)-sun.y,-.72,.58);
  let grass=smoothstep(-.001,.044,photo.g-photo.r);
  let brightness=dot(photo,vec3f(.28,.58,.14));
  let urban=1.-smoothstep(4800.,8200.,radial);
  let local=(1.-smoothstep(180.,1800.,distance))*urban;
  let relief=1.+slope*.41;
  let sunlit=smoothstep(-.13,.32,sun.y);
  let lit=vec3f(.95,.99,1.02)*(.83+.23*max(.0,sun.y));
  let dusk=1.-smoothstep(-.09,.27,sun.y);
  let tint=mix(lit,vec3f(1.12,.72,.49),dusk);
  let grain=noise2(v.p.xz*.88)*.08+noise2(v.p.xz*5.)*.05-.065;
  let sand=vec3f(.745,.663,.535)*(.85+brightness*.24+grain);
  let canopy=vec3f(.36,.433,.242)*(.76+brightness*.69+grain);
  let yard=mix(sand,canopy,grass);
  let soil=mix(photo,yard,local*.89);
  let ambient=vec3f(.57,.63,.72)*max(.82,n.y);
  let sunlight=vec3f(.49,.415,.316)*max(.0,dot(n,sun))*visibility;
  let closeColor=soil*sqrt(ambient+sunlight*1.73);
  let farColor=(photo*(1.+slope*.43)*tint+.019)*(.56+.44*visibility);
  var color=mix(farColor,closeColor,local);
  let nightLight=mix(vec3f(.04,.065,.117),vec3f(.155,.193,.265),local);
  let settlement=urban*smoothstep(.31,.65,brightness)*(.44+.56*noise2(v.p.xz*.015));
  let dots=hash21(floor(v.p.xz*.056));
  let night=soil*nightLight+vec3f(.96,.578,.19)*settlement*(.45+1.2*smoothstep(.58,.87,dots))*(1.-local);
  color=mix(night,color,g.day);
  let horizon=skyHorizon(view,sun,g.day,g.air.x,g.air.y,g.air.z);
  color=mix(color,horizon,atmosphericHaze(distance,d));
  let veil=smoothstep(1200.,95000.,distance)*(.087+.032*smoothstep(60000.,220000.,d));
  color=mix(color,vec3f(.406,.612,.864)*g.day,veil);
  return vec4f(color,alpha);
}

// Local, articulated model instances preserve the author’s material colors.
struct Pose {
  @location(4) center:vec4f,  // world origin, yaw
  @location(5) size:vec4f,    // scale, pitch, opacity, animation mix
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
  return i.center.xyz+rotatePose(i,v)*i.size.x;
}
@vertex fn model(v:Vertex,i:Pose,w:NextPose)->Vary{
  let p=poseAt(i,mix(v.position,w.p,i.size.w));
  let n=rotatePose(i,mix(v.normal,w.n,i.size.w));
  return Vary(g.vp*vec4f(p,1),p,n,v.color,v.material);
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
  return Block(g.vp*vec4f(v.p,1.),v.p,v.n.xyz,v.color.rgb,v.material,maskID);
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
