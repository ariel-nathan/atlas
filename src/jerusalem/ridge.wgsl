// Historical uplands. Ground colours are illustrative, always anchored
// in tangent metres. No street or urban reflectance comes from a modern
// photograph. Reduce the small-scale octaves before they start to shimmer.
fn groundNoise(q:vec2f, pixel:f32, scale:f32) -> f32 {
  let amount=1.-smoothstep(.21,.94,pixel/scale);
  return (noise2(q/scale)-.5)*amount;
}
fn uplands(p:vec3f,n:vec3f,pixel:f32,zone:vec3f,coarseUV:vec2f,year:f32) -> vec3f {
  let q=p.xz;
  let turn=mat2x2f(.799,.601,-.601,.799);
  let mass=groundNoise(q,pixel,1510.);
  let ledge=groundNoise(turn*q,pixel,76.);
  let warped=q+vec2f(mass*147.,ledge*48.);
  let foothill=groundNoise(warped,pixel,523.);
  let hollow=groundNoise(turn*warped,pixel,153.);
  let boulder=groundNoise(warped,pixel,31.);
  let scrub=groundNoise(turn*q+vec2f(hollow,boulder)*12.,pixel,8.4);
  let chips=groundNoise(q+vec2f(boulder,scrub),pixel,1.36);
  let grain=groundNoise(turn*q,pixel,.26);

  // This approximates the west to east rainfall gradient and exposure.
  // The steeper eastern faces pick up more chalk and bare rock.
  let west=1.-smoothstep(-10400.,10450.,p.x+.27*p.z+mass*1770.+foothill*715.);
  let steep=smoothstep(.004,.146,1.-n.y);
  let damp=clamp(.10+west*.69+mass*.18+foothill*.195+hollow*.21+ledge*.19-n.z*.38-n.x*.21,.075,.87);
  let limestone=vec3f(.718,.639,.511)+vec3f(.077,.089,.103)*(1.-west);
  let loam=mix(vec3f(.698,.544,.383),vec3f(.505,.368,.26),west);
  let rough=hollow*.072+ledge*.085+boulder*.184+scrub*.16+chips*.148+grain*.142;
  let rock=smoothstep(.18,.71,steep*.62+(1.-damp)*.36+ledge*.28+boulder*.32-scrub*.3+chips*.45);
  let low=mix(vec3f(.716,.589,.404),vec3f(.472,.455,.284),damp);
  let brush=mix(vec3f(.519,.495,.325),vec3f(.278,.344,.183),damp);
  let cover=smoothstep(.105,.784,damp*.89-steep*.17+hollow*.206+scrub*.58+chips*.58+boulder*.56+ledge*.26);
  var countryside=mix(low,brush,cover*.9);
  countryside=mix(countryside,loam,.13+smoothstep(.21,.58,hollow+scrub*.44)*.31);
  countryside=mix(countryside,limestone,rock*.81);

  // Narrow alternating rock outcrops reveal the contours. Fade them at
  // distance. They describe bedding, not a surveyed inventory of terraces.
  let stratum=p.y*.212+foothill*.54+ledge*.71+boulder*.43+scrub*.16;
  let seam=abs(fract(stratum)-.5);
  let near=1.-smoothstep(1.,6.,pixel);
  let beds=(1.-smoothstep(.035,.13,seam))*steep*near;
  countryside=mix(countryside,limestone,beds*.38);

  // Author polygons denote broad land uses. Soften generic field margins
  // without perturbing the positions of buildings, routes or survey plates.
  let drift=vec2f(hollow+scrub*.26,boulder+chips*.16)*.00118;
  let patchwork=coverageAt(coarseUV+drift,0)*.48+
    coverageAt(coarseUV+vec2f(.00085,.00039),0)*.26+
    coverageAt(coarseUV-vec2f(.00085,.00039),0)*.26;
  let field=mix(zone.b,patchwork.b,.48)*(.78+scrub*.24+chips*.12);
  let orchard=mix(zone.g,patchwork.g,.41);
  let tilt=turn*q+vec2f(boulder*6.+hollow*67.,ledge*21.+foothill*44.);
  let plot=tilt/vec2f(31.,60.);
  let parcel=mix(noise2(plot),hash21(floor(plot)),.48);
  let planted=mix(vec3f(.54,.42,.282),vec3f(.646,.586,.356),parcel);
  let terrace=select(.05,.35,year>=570.);
  let pattern=mix(tilt.x/1.67,stratum,terrace);
  let rows=cos(pattern*6.28319)*.044*(1.-smoothstep(.35,1.67,pixel));
  let verge=1.-smoothstep(.006,.035,abs(fract(plot.x+.5)-.5));
  let crop=mix(loam,planted,.76)+vec3f(rows-.039*verge*near);
  let farm=mix(countryside,crop,field*(.75+scrub*.29));
  let grove=mix(low,brush,.64+scrub*.64+boulder*.18);
  let ground=mix(farm,grove,orchard*.87);
  let stone=vec3f(.723,.649,.55)*(1.+.09*boulder+.062*chips);
  // A residential district is not a continuous slab of street paving.
  let strength=mix(.52,.81,smoothstep(.58,.9,zone.r));
  let yard=mix(zone.r,patchwork.r,.43)*strength;
  return mix(ground,stone,yard)*(1.+rough);
}
