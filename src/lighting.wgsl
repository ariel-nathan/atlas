struct Frame {
  vp:mat4x4f,
  shadow:mat4x4f,
  eye:vec3f, time:f32,
  sun:vec3f, day:f32,
  air:vec4f, // cloud, fog, wind, precipitation
  other:vec4f, // shadow world span, snow fraction, scale, selected effect
  selected:vec4f,
  season:vec4f,
}
@group(0) @binding(0) var<uniform> g: Frame;
@group(1) @binding(0) var shadowTex: texture_depth_2d;
@group(1) @binding(1) var shadowSampler: sampler_comparison;
struct Vertex {
  @location(0) position:vec3f, @location(1) normal:vec3f,
  @location(2) color:vec3f, @location(3) material:f32,
}
struct Instance {
  @location(4) row0:vec4f, @location(5) row1:vec4f, @location(6) row2:vec4f,
  @location(7) tint:vec4f,
}
struct Vary {
  @builtin(position) clip:vec4f,
  @location(0) world:vec3f,
  @location(1) normal:vec3f,
  @location(2) color:vec3f,
  @location(3) @interpolate(flat) material:f32,
}

fn windAt(world:vec3f, mat:f32) -> vec3f {
  var p=world;
  if (mat>5.5 && mat<6.5){
    let t=g.time*1.8+dot(world,vec3f(0.52,0.76,0.34));
    let motion=(sin(t)+0.6*sin(t*2.27))*(1.-smoothstep(6.0,6.4,mat));
    p.x+=motion*(0.014+g.air.z*0.075);
    p.z+=0.01*sin(t*1.48);
  }
  return p;
}
fn transform(i:Instance, p:vec3f) -> vec3f {
  let v=vec4f(p,1);
  return vec3f(dot(v,i.row0),dot(v,i.row1),dot(v,i.row2));
}
@vertex fn sunDepth(v:Vertex)->@builtin(position) vec4f {
  return g.shadow * vec4f(windAt(v.position,v.material),1);
}
@vertex fn castInstance(v:Vertex,i:Instance)->@builtin(position) vec4f {
  return g.shadow * vec4f(transform(i,v.position),1);
}
@vertex fn terrain(v:Vertex)->Vary{
  let p=windAt(v.position,v.material);
  return Vary(g.vp*vec4f(p,1),p,v.normal,v.color,v.material);
}
@vertex fn instance(v:Vertex,i:Instance)->Vary{
  let p=transform(i,v.position);
  let axes=transpose(mat3x3f(i.row0.xyz,i.row1.xyz,i.row2.xyz));
  let n=axes*(v.normal/max(vec3f(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2])),vec3f(1e-9)));
  return Vary(g.vp*vec4f(p,1),p,normalize(n),i.tint.xyz,i.tint.w);
}
fn hash21(p:vec2f)->f32{
  var q=fract(p.xyx*vec3f(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
fn noise2(p:vec2f)->f32{
  let c=floor(p);
  let f=fract(p);
  let t=f*f*(3.-2.*f);
  return mix(mix(hash21(c),hash21(c+vec2f(1,0)),t.x),mix(hash21(c+vec2f(0,1)),hash21(c+1.),t.x),t.y);
}
override compactLight:bool=false;
fn sunVisibility(p:vec3f,n:vec3f)->f32{
  if(compactLight&&(g.other.z>=1900.||g.day<=.01)){return 1.;}
  if(g.other.w>0.&&g.other.z>=4900.){return 1.;}
  let texel=g.other.x/f32(textureDimensions(shadowTex).x);
  let bias=max(0.002,texel)*mix(1.45,0.32,saturate(dot(n,g.sun)));
  let q=(g.shadow*vec4f(p+n*bias,1)).xyz;
  let uv=q.xy*vec2f(.5,-.5)+.5;
  let inside=max(abs(q.x),abs(q.y));
  if(inside>=1.0 || q.z<0. || q.z>1.){return 1.;}
  let depth=q.z-.000016;
  if(compactLight){
    // The comparison sampler already filters four neighbouring texels.
    let v=textureSampleCompareLevel(shadowTex,shadowSampler,uv,depth);
    return mix(v,1.,max(smoothstep(.80,.995,inside),smoothstep(850.,1900.,g.other.z)));
  }
  let step=vec2f(.76)/vec2f(textureDimensions(shadowTex));
  var v=textureSampleCompareLevel(shadowTex,shadowSampler,uv,depth)*2.;
  v+=textureSampleCompareLevel(shadowTex,shadowSampler,uv+step,depth);
  v+=textureSampleCompareLevel(shadowTex,shadowSampler,uv-step,depth);
  v+=textureSampleCompareLevel(shadowTex,shadowSampler,uv+step*vec2f(1,-1),depth);
  v+=textureSampleCompareLevel(shadowTex,shadowSampler,uv+step*vec2f(-1,1),depth);
  return mix(v/6.,1.,max(smoothstep(.80,.995,inside),g.other.w*smoothstep(2200.,4900.,g.other.z)));
}
fn ripple(xz:vec2f,t:f32) -> f32{
  return sin(xz.x*4.8+sin(xz.y*2.8+t)+t*2.1)*.022+
    sin(xz.x*1.2+xz.y*8.+t*2.4)*.02+noise2(xz*vec2f(1.4,7.)+vec2f(.07,t*1.8))*.2;
}
fn atmosphericHaze(dist:f32,d:f32)->f32{
  let retreat=smoothstep(95.,1500.,d);
  let mist=(.00125+g.air.y*.012+g.air.w*.002)*mix(1.,.41,retreat);
  let closeFog=1.-exp(-pow(max(0.,dist-mix(14.,d*.72,.86))*mist,1.38));
  if(g.other.w==0.){return min(.99,closeFog);}
  let aerial=1.-exp(-max(0.,dist-d*.945)*.000032);
  return min(.98,mix(closeFog,aerial,smoothstep(110.,900.,d))*(1.-smoothstep(3000.,44000.,d)));
}
@fragment fn light(v:Vary) -> @location(0) vec4f { return paintSurface(v); }
fn paintSurface(v:Vary) -> vec4f {
  let p=v.world;
  let dist=length(p-g.eye);
  let view=(g.eye-p)/max(.0001,dist);
  let m=i32(round(v.material));
  var n=normalize(v.normal);
  var base=v.color;
  let uv=p.xz;
  let t=g.time;
  let cloud=g.air.x;
  let wet=g.air.w;
  let detail=1.-smoothstep(34.,160.,dist);
  let pixelSize=length(fwidth(p));
  let lightRay=normalize(g.sun);
  let skyTint=skyHorizon(-view,lightRay,g.day,cloud,g.air.y,g.air.z);
  var gloss=0.;
  var foam=0.;
  if (m==14) {
    // Square-cut tuffeau courses follow the face, including round towers.
    let outward=normalize(n.xz+vec2f(.000001,.000002));
    let x=dot(p.xz,vec2f(-outward.y,outward.x));
    let board=select(vec2f(x,p.y),p.xz,abs(n.y)>.74);
    let row=board.y*2.62;
    let cells=vec2f(board.x*1.41+.5*(floor(row)%2.),row);
    let delta=abs(fract(cells)-.5);
    let ashlar=(hash21(floor(cells))-.5)*.135;
    let age=noise2(board*.325)*.108+noise2(board*1.96)*.066-.089;
    // Average the thin mortar line over the projected pixel area. Once
    // the line is narrower than a pixel, conserve its coverage as we move.
    let edge=.5-max(delta.x,delta.y);
    let radius=max(.042,pixelSize*.82);
    let joint=clamp((.04+radius-edge)/(2.*radius),0.,min(1.,.04/radius));
    let strength=1.-smoothstep(.091,.43,pixelSize);
    base*=1.+age*(1.-smoothstep(.36,2.,pixelSize))+(ashlar-.19*joint)*strength;
    base*=(1.-.062*max(0.,noise2(board*13.4)-.25)*detail*(1.-smoothstep(.035,.115,pixelSize)));
  }
  if (m==10) { base=roofColor(p,n,base,pixelSize,g.other.y); }
  if(m==15){
    // Shallow pools in sheltered courts. Suppress waves below a pixel.
    let small=1.-smoothstep(.08,.45,pixelSize);
    let farRipples=noise2(uv*vec2f(.41,1.27)+vec2f(t*.037,t*.15));
    let wave=sin(uv.y*11.4+t*1.6+farRipples*5.)*small;
    let chop=sin(uv.x*3.2+uv.y*6.1+t*1.2+wave*.3)*small;
    n=normalize(vec3f(.036*chop,1.,.049*wave+.072*(farRipples-.5)));
    let refl=reflect(-view,n);
    let fresnel=pow(1.-saturate(dot(n,view)),3.);
    base=mix(base*(.9+.22*farRipples),skyTint,.08+.64*fresnel);
    gloss=.58*pow(saturate(dot(refl,lightRay)),140.)+.036*max(.0,wave*chop);
  } else if (m==3) {
    let flow=uv+vec2f(.2*sin(uv.y*.5+t),.58*t);
    let a=ripple(flow,t);
    let d=.055;
    let slope=vec2f(a-ripple(flow+vec2f(d,0),t),a-ripple(flow+vec2f(0,d),t));
    n=normalize(vec3f(slope.x*1.9,1.,slope.y*1.45));
    let r=reflect(-view,n);
    let sheen=pow(1.-saturate(dot(n,view)),3.);
    let sparkle=pow(saturate(dot(r,lightRay)),180.);
    base=mix(base,skyTint,.16+.58*sheen);
    gloss=sparkle*1.7+pow(saturate(r.y),12.)*.05;
    foam=smoothstep(.173,.228,a)*(.36+.24*sheen);
  } else if (m==1 || m==2 || m==4 || m==5 || m==7) {
    let broad=noise2(uv*.28)+.55*noise2(uv*1.9);
    let grain=(noise2(uv*11.8)-.5)*(1.-smoothstep(.045,.13,pixelSize));
    let fine=(noise2(uv*29.)-.5)*(1.-smoothstep(.018,.05,pixelSize));
    let granules=.69+grain+.38*fine;
    let gravel=select(.15,.27,m==1);
    base*=1.+(broad-.74)*gravel+(granules-.68)*.22*detail;
    if (m==7) {
      let cobble=uv*vec2f(2.6,3.8);
      let grid=vec2f(cobble.x+floor(cobble.y)*.5,cobble.y)+.08*(granules-.5);
      let cell=abs(fract(grid)-.5);
      let edge=max(cell.x,cell.y);
      let joints=smoothstep(.426,.50,edge);
      base*=1.+((hash21(floor(grid))-.5)*.17-joints*.24)*(1.-smoothstep(.035,.19,pixelSize));
    }
    base=mix(base,vec3f(.91,.95,1.),g.other.y*.74);
    gloss=wet*.22*pow(saturate(dot(reflect(-view,n),lightRay)),20.);
  } else if (m==0 && dist<120.){
    // x + z collapses to a constant on diagonal façades such as Jaffa
    // Gate. Use the dominant plane and fade each band before it aliases.
    let along=select(p.x,p.z,abs(n.x)>abs(n.z));
    let wallUV=select(vec2f(along,p.y),p.xz,abs(n.y)>.72);
    let stone=(noise2(wallUV*4.)-.5)*(1.-smoothstep(.12,.35,pixelSize));
    let grit=(noise2(wallUV*23.)-.5)*(1.-smoothstep(.02,.065,pixelSize));
    base*=1.+(stone*.078+grit*.095)*detail*(1.-smoothstep(110.,120.,dist));
  }
  if(m==6&&g.other.w>0.){
    let rust=smoothstep(0.,.56,g.season.x);
    let winter=smoothstep(.49,.95,g.season.x);
    let warm=mix(base,base*vec3f(1.39,.745,.57),rust);
    base=mix(warm,vec3f(.392,.317,.231)*(.72+.63*base.g),winter*.82);
    base=mix(base,vec3f(.87,.897,.905),g.other.y*saturate(n.y)*.83);
  }
  let sunlight=sunVisibility(p,n);
  let incidence=dot(n,lightRay);
  let wrap=select(.06,.3,m==6);
  let lambert=max(0.,(incidence+wrap)/(1.+wrap));
  let warm=1.-smoothstep(.08,.57,lightRay.y);
  let lightColor=mix(vec3f(1.13,1.02,.83),vec3f(1.40,.74,.40),warm);
  let indirect=mix(vec3f(.30,.24,.215),vec3f(.44,.535,.685),.5+.5*n.y);
  let moon=mix(vec3f(.052,.072,.139),vec3f(.118,.175,.283),.5+.5*n.y);
  let direct=lightColor*lambert*sunlight*1.03*(1.-.78*cloud);
  let ambient=indirect*(.92+.28*cloud);
  var illumination=mix(moon,ambient+direct,g.day);
  if(m==6) {
    illumination+=vec3f(.15,.18,.08)*g.day*max(0.,-incidence);
  }
  var c=base*sqrt(max(illumination,vec3f(0.)));
  c+=g.day*sunlight*(gloss*lightColor+foam*vec3f(.75,.84,.82));
  if(m==8){ c=mix(vec3f(1.25,.745,.28),c,g.day*.90); }
  if(g.selected.w>0. && distance(p.xz,g.selected.xz)<1.05 && abs(p.y-g.selected.y)<.22){
    let rr=distance(p.xz,g.selected.xz);
    let ring=1.-smoothstep(.023,.078+pixelSize*.42,abs(rr-.77));
    c=mix(c,vec3f(1.,.86,.42),ring);
  }
  c=mix(c,skyTint,atmosphericHaze(dist,g.other.z));
  // Fade only obstructions between the eye and the tracked person. Keep
  // the rest of that building in view as the camera moves along a street.
  if(m==0 || m==6 || m==8 || m==10 || m==14){
    var opacity=smoothstep(.38,1.12,dist);
    if(g.selected.w>.5 && g.other.z<38.){
      let focus=g.selected.xyz+vec3f(0.,1.12,0.);
      let path=focus-g.eye;
      let progress=dot(p-g.eye,path)/max(.01,dot(path,path));
      let axis=p-(g.eye+path*progress);
      let radius=length(axis*vec3f(1.,.66,1.));
      let nearEnd=1.-smoothstep(.92,1.,progress);
      let cut=(1.-smoothstep(.45,1.85,radius))*nearEnd;
      opacity=min(opacity,1.-cut*(1.-smoothstep(21.,38.,g.other.z)));
    }
    if(opacity<1.&&hash21(floor(v.clip.xy))>opacity){discard;}
  }
  if(g.other.w>0.&&g.other.z>6800.){
    // Resolve subpixel objects into the surveyed land cover gradually.
    if(hash21(floor(v.clip.xy))<smoothstep(6800.,15600.,g.other.z)){discard;}
  }
  return vec4f(c,1.);
}

