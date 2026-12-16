// Ortho survey samples follow the same physical mesh and depth buffer as the
// people. Each coarser texture covers four times the previous geographic width.
@group(2) @binding(0) var cover: texture_2d_array<f32>;
@group(2) @binding(1) var masks: texture_2d<f32>;
@group(2) @binding(2) var terrainFilter: sampler;

fn landCover(p:vec2f, pixel:f32)->vec3f {
  // Select by geodesic radius and screen footprint. Blend all channels
  // through the overlap before any sampler reaches the edge of its image.
  let spanDistance=max(length(p),pixel*149.);
  let scale=clamp(log2(max(1.,spanDistance/237.))*.5,0.,4.);
  let idx=i32(scale);
  let span=2048.*exp2(2.*f32(idx));
  let a=textureSampleLevel(cover,terrainFilter,p/span+.5,idx,0.).rgb;
  let b=textureSampleLevel(cover,terrainFilter,p/(span*4.)+.5,min(idx+1,4),0.).rgb;
  return mix(a,b,smoothstep(.13,.965,fract(scale)));
}

fn pasture(uv:vec2f,px:f32,altitude:f32)->vec3f {
  // Each group of strips follows one field system. A gently warped cell
  // boundary joins adjacent groups without cutting a square out of the map.
  let moss=noise2(uv*.00124);
  let salt=noise2(uv*.00316+3.47);
  let far=mix(vec3f(.474,.502,.262),vec3f(.403,.466,.275),moss);
  if(px>49.){return far;}
  let grain=noise2(uv*.022);
  let xy=uv+vec2f(moss,noise2(uv*.00131+9.21))*142.
            +vec2f(salt,noise2(uv*.00411+1.5))*27.;
  let ord=xy/325.;
  let block=floor(ord);
  var near=10.;
  var next=10.;
  var tile=block;
  for(var i:i32=-1;i<=1;i++){
    for(var j:i32=-1;j<=1;j++){
      let cell=block+vec2f(f32(i),f32(j));
      let d=cell+vec2f(.11)+.78*vec2f(hash21(cell+76.89),hash21(cell+31.71))-ord;
      let dsq=dot(d,d);
      if(dsq<near){
        next=near;near=dsq;tile=cell;
      }else{next=min(dsq,next);}
    }
  }
  let seed=hash21(tile+2.348);
  let angle=(seed-.5)*1.84;
  let axis=vec2f(cos(angle),sin(angle));
  let size=vec2f(22.+seed*39.,91.+hash21(tile-17.38)*142.);
  let coord=vec2f(dot(axis,xy),dot(axis.yx*vec2f(-1,1),xy))/size;
  let edges=min(fract(coord),1.-fract(coord))*size;
  let v=hash21(floor(coord)+tile*7.);
  let straw=vec3f(.696,.566,.336);
  let grass=vec3f(.495,.544,.295);
  let tilled=vec3f(.487,.378,.254);
  var col=mix(grass,straw,smoothstep(.27,.88,v));
  col=mix(col,tilled,.79*smoothstep(.81,1.,v));
  col=mix(col,vec3f(.344,.426,.224),.53*(1.-smoothstep(.03,.26,v)));
  let hedge=min(min(edges.x,edges.y),max(0.,sqrt(next)-sqrt(near))*157.5*.54);
  let line=(1.-smoothstep(.25,1.8+px*1.23,hedge))*(1.-smoothstep(.7,9.,px));
  col=mix(col,vec3f(.233,.308,.161),line*(.34+.43*grain));
  let furrows=(.5+.5*cos(coord.x*153.))*smoothstep(.38,.91,v)*(1.-smoothstep(.08,.91,px));
  let tone=1.+(grain-.5)*.13+furrows*.058;
  let parcels=mix(col*tone,far,smoothstep(6.,49.,px));
  return mix(far,parcels,.38+.62*smoothstep(.17,.58,salt))*(.91+.17*moss);
}
@fragment fn ground(v:Vary)->@location(0) vec4f{
  let p=v.world;
  let q=v.color.xz;
  let h=v.color.y;
  let px=max(length(dpdx(q)),length(dpdy(q)));
  let radius=max(abs(q.x),abs(q.y));
  let dist=length(p-g.eye);
  let view=normalize(g.eye-p);
  let daylight=g.day;
  let sun=normalize(g.sun);
  let d=g.other.z;
  let cloud=g.air.x;
  let wet=g.air.w;
  let sky=skyHorizon(-view,sun,daylight,cloud,g.air.y,g.air.z);
  let radial=length(q);
  let atHome=1.-smoothstep(627.,765.,radius);
  let local=textureSampleLevel(masks,terrainFilter,q/1536.+.5,log2(max(1.,px/.75)))*atHome;
  let lc=landCover(q,px);
  let f1=mix(noise2(q*.009),.5,smoothstep(35.,116.,px));
  let f2=mix(noise2(q*.107),.5,smoothstep(3.,13.,px));
  let f3=noise2(q*1.6)*(1.-smoothstep(.5,2.,px));
  let grain=noise2(q*16.2)-.5;
  let grass=mix(vec3f(.422,.498,.253),vec3f(.65,.646,.347),.52*f1+.48*f2);
  let field=pasture(q,px,h);
  let region=smoothstep(180.,720.,length(q)+135.*(f1-.5));
  var base=mix(grass,field,region);
  let woods=.46*f1+.39*f2+.15*noise2(q*.28);
  let treeTint=mix(vec3f(.139,.223,.112),vec3f(.384,.432,.214),woods);
  let fringe=lc.b*smoothstep(367.,872.,radial);
  base=mix(base,mix(grass,treeTint,.59*f2),fringe);
  let forest=lc.r*(1.-smoothstep(780.,1700.,h));
  base=mix(base,treeTint,forest);
  let cliff=smoothstep(.18,.57,1.-v.normal.y)*(1.-smoothstep(2.,17.,px));
  let cutStone=mix(vec3f(.466,.415,.353),vec3f(.762,.682,.546),.4*f2+.6*f3);
  base=mix(base,cutStone,cliff);
  let crowd=1.-smoothstep(62.,225.,length(q*vec2f(.76,1.1))+f2*16.);
  let earth=mix(vec3f(.528,.421,.30),vec3f(.71,.622,.471),.7*f2+.3*f3);
  let dust=saturate(local.g*.97+crowd*.58+local.r*.32);
  base=mix(base,earth,dust);
  let road=smoothstep(.09,.88,local.r+(.17*f3-.09));
  let stone=smoothstep(0.,.9,crowd);
  let path=mix(vec3f(.675,.564,.415),vec3f(.687,.614,.519),stone);
  base=mix(base,path*(.89+.12*f3+.09*f2),road);
  if(px<.39){
    let cobble=q*vec2f(3.85,5.8);
    let grid=vec2f(cobble.x+floor(cobble.y)*.5,cobble.y)+.072*grain;
    let cell=abs(fract(grid)-.5);
    let joint=smoothstep(.383,.52,max(cell.x,cell.y));
    base*=1.+((hash21(floor(grid))-.5)*.174-joint*.195)*road*stone*(1.-smoothstep(.05,.28,px));
    base*=1.+grain*.142*(1.-smoothstep(.045,.19,px));
  }
  base*=1.-.38*local.a;
  base*=1.+(f2-.5)*.059+(f3-.5)*.073*(1.-smoothstep(.3,1.,px));
  let heightOfLoire=.44+.00079*(.84*q.x-.52*q.y);
  let shoreline=h-heightOfLoire;
  let riverMix=1.-smoothstep(495.,843.,radial);
  let channel=local.b;
  let natural=smoothstep(.091,.73,lc.g);
  let surveyed=mix(natural,lc.g,smoothstep(11.,30.,px));
  let river=mix(surveyed,1.-smoothstep(-.01,.125,shoreline),riverMix);
  let water=max(river,smoothstep(.34,.62,channel)*(1.-smoothstep(4.,14.,px)));
  let beach=(1.-smoothstep(.1,1.43,shoreline))*riverMix;
  base=mix(base,vec3f(.65,.571,.424)*(.765+f2*.21+f3*.11),beach);
  let winter=smoothstep(.28,.96,g.season.x);
  base=mix(base,base*vec3f(1.065,.891,.934)+vec3f(.007,.006,.043),winter*(1.-dust));
  base=mix(base,vec3f(.91,.95,1.),g.other.y*.74);
  var n=normalize(v.normal);
  var gloss=0.;
  if(water>.001){
    let time=g.time;
    let rip=(q*vec2f(.61,1.03)+vec2f(.79,-.39)*time);
    let a=ripple(rip,time);
    let slope=vec2f(a-ripple(rip+vec2f(.065,0.),time),a-ripple(rip+vec2f(0.,.065),time));
    let small=1.-smoothstep(.14,2.6,px);
    n=normalize(mix(n,normalize(vec3f(slope.x*2.5*small,1.,slope.y*2.8*small)),water));
    let reflex=reflect(-view,n);
    let shine=pow(1.-saturate(dot(n,view)),3.);
    let current=noise2(vec2f(.54*q.x-.18*q.y,.9*q.y+.421*q.x)*.22+time*.019);
    let loire=mix(vec3f(.13,.355,.377),vec3f(.286,.556,.564),.39*f1+.31*f2+.3*current);
    let reflections=mix(loire,sky,.063+.55*shine);
    let ripples=(.19*small+.04)*smoothstep(.184,.215,a)*vec3f(.61,.794,.793);
    base=mix(base,reflections+ripples,water);
    gloss=pow(saturate(dot(reflex,sun)),165.)*1.65*water*small;
  }
  let direct=max(.0,dot(n,sun));
  let shadow=sunVisibility(p,n);
  let warm=1.-smoothstep(.08,.57,sun.y);
  let radiance=mix(vec3f(1.13,1.02,.83),vec3f(1.40,.74,.40),warm);
  let ambient=mix(vec3f(.31,.248,.21),vec3f(.44,.535,.685),.5+.5*n.y)*(.92+.28*cloud);
  let lighting=ambient+radiance*direct*shadow*1.03*(1.-.78*cloud);
  var col=base*sqrt(mix(vec3f(.105,.158,.265),lighting,daylight))+radiance*gloss*shadow*daylight;
  let broadNoise=noise2(q*.000052)*.47+noise2(q*.00015)*.27+noise2(q*.00067)*.16+f1*.1;
  let far=mix(vec3f(.231,.306,.176),vec3f(.464,.478,.273),broadNoise);
  let highland=mix(far,vec3f(.221,.316,.192),.7*forest);
  let highSun=vec3f(-.59,.694,-.42);
  let relief=clamp(1.+(dot(n,highSun)-highSun.y)*1.9,.65,1.46);
  let broadRelief=mix(relief,1.,(1.-smoothstep(500.,5800.,radial))*smoothstep(8.,36.,px));
  let wide=mix(highland*broadRelief,vec3f(.179,.342,.409),water*.72);
  let level=smoothstep(9000.,162000.,d);
  col=mix(col,wide,level*.845);
  let haze=atmosphericHaze(dist,d);
  col=mix(col,sky,haze);
  let margin=1.-smoothstep(114000.,225000.,radial);
  let heightOpacity=1.-smoothstep(150000.,684000.,d);
  return vec4f(col,margin*heightOpacity);
}
