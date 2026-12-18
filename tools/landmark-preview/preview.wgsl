struct Camera { vp:mat4x4f, focus:vec4f }
@group(0) @binding(0) var<uniform> c:Camera;
struct Vertex {
  @builtin(position) clip:vec4f,
  @location(0) position:vec3f,
  @location(1) colour:vec3f,
  @location(2) @interpolate(flat) grid:f32
}
@vertex fn vertex(@location(0) p:vec3f,@location(1) n:vec3f,@location(2) colour:vec3f,@location(3) material:f32)->Vertex{
  let sun=normalize(vec3f(-.42,.74,.55));
  let light=vec3f(.56,.60,.66)+.09*n.y+vec3f(.47,.39,.29)*max(0.,dot(sun,n));
  return Vertex(c.vp*vec4f(p,1.),p,colour*light,material);
}
fn line(p:vec2f,d:vec2f)->f32{
  let dist=abs(fract(p+.5)-.5)/d;
  let strength=(1.-smoothstep(vec2f(.08),vec2f(1.),dist))*(1.-smoothstep(vec2f(.25),vec2f(.9),d));
  return max(strength.x,strength.y);
}
@fragment fn pixel(v:Vertex)->@location(0) vec4f{
  let p=v.position.xz;
  let d=max(fwidth(p),vec2f(.0001));
  if(v.grid>=0.){return vec4f(v.colour,1.);}
  let edge=distance(p,c.focus.xz)/c.focus.w;
  let axes=1.-smoothstep(.25,1.3,min(abs(p.x)/d.x,abs(p.y)/d.y));
  let tint=vec3f(.085,.133,.15)+vec3f(.042,.063,.076)*line(p,d)+vec3f(.07,.106,.115)*line(p/5.,d/5.);
  let grid=mix(tint,vec3f(.5,.415,.265),axes);
  return vec4f(mix(grid,vec3f(.046,.086,.108),smoothstep(.27,1.55,edge)),1.);
}
