// Historical houses in tangent metres. An instance carries the original
// placement, roof proportions and author colours instead of a complete mesh.
struct Home {
  @location(0) anchor:vec4f,
  @location(1) shape:vec4f,
  @location(2) wall:vec4f,
  @location(3) deck:vec4f,
  @location(4) accent:vec4f,
  @location(5) params:vec4f,
}
fn homeRotate(h:Home,p:vec3f)->vec3f{
  return vec3f(h.anchor.w*p.x+h.shape.w*p.z,p.y,h.anchor.w*p.z-h.shape.w*p.x);
}
// Successive faces follow +Z, +X, -Z, -X. Each shares the same CCW
// corner order as the full house mesh. The fifth face closes a flat roof.
fn homeSide(face:u32)->vec2f{
  let s=select(1.,-1.,(face&2u)!=0u);
  return select(vec2f(0.,s),vec2f(s,0.),(face&1u)!=0u);
}
fn homeOctant(i:u32)->vec2f{
  let axis=select(0.,1.,(i&2u)!=0u);
  let v=select(vec2f(axis,1.-axis),vec2f(.70710678),(i&1u)!=0u);
  return v*vec2f(select(1.,-1.,i>4u),select(1.,-1.,i>2u&&i<6u));
}

fn homeVertex(h:Home,id:u32)->Block{
  let face=id>>2u;
  let corner=id&3u;
  let up=corner>=2u;
  let right=corner==1u||corner==2u;
  let sx=select(-1.,1.,right);
  let sz=select(1.,-1.,up);
  let level=h.shape.z;
  let halfSize=h.shape.xy;
  let mode=u32(round(h.wall.w*255.));
  let plaster=round(h.deck.a*255.);
  let extra=h.accent.a*8.5;
  let center=(h.params.xy*2.-1.)*halfSize;
  let extent=h.params.zw*vec2f(1.,2.125)*halfSize;

  var xz=halfSize*vec2f(sx,sz);
  var y=level;
  var normal=vec3f(0.,1.,0.);
  var tint=h.deck.rgb;
  var material=0.;

  if(mode==6u){
    // Three fragments of a ruin have different surviving heights. Keeping
    // the court open here avoids restoring a lost roof at city scale.
    let band=face/5u;
    let side=face%5u;
    let dir=select(-1.,1.,h.params.x>.5);
    let axis=homeSide(side);
    let corner2=select(axis+vec2f(axis.y,-axis.x)*sx,vec2f(sx,sz),side==4u);
    var span=halfSize.x-.03;
    var base=vec2f(0.,.28-halfSize.y);
    var leftH=select(.61,level,dir>0.);
    var rightH=select(level,.61,dir>0.);
    if(band==1u){
      span=halfSize.y*.76-.31;
      base=vec2f(dir*(.28-halfSize.x),.28-halfSize.y*.24);
      leftH=.58;rightH=level*.92;
    }else if(band==2u){
      span=halfSize.x*.495;
      base=vec2f(dir*halfSize.x*.39,halfSize.y-.33);
      leftH=.37;rightH=extra;
    }
    xz=corner2*vec2f(span,.28);
    y=select(-3.15,select(leftH,rightH,corner2.x>0.),up||side==4u);
    if(side==4u){
      normal=normalize(vec3f(leftH-rightH,2.*span,0.));
    }else{
      normal=vec3f(axis.x,0.,axis.y);
      tint=h.wall.rgb;material=plaster;
    }
    if(band==1u){
      xz=vec2f(xz.y,-xz.x);
      normal=vec3f(normal.z,normal.y,-normal.x);
    }
    xz+=base;
  }else if(face<4u){
    let axis=homeSide(face);
    xz=(axis+vec2f(axis.y,-axis.x)*sx)*halfSize;
    y=select(-3.15,select(level,level-extra,mode==3u),up);
    normal=vec3f(axis.x,0.,axis.y);
    tint=h.wall.rgb;material=plaster;
  }else if(mode==1u){
    // A hip has a shortened ridge and two tilted end planes. The gable
    // retains vertical stone ends and the same roof pitch on the long sides.
    let axis=homeSide(face);
    let eaves=halfSize+vec2f(.18);
    let rise=halfSize.y*extra*.125;
    let gabled=h.params.z>.5;
    let ridge=select(max(.28,eaves.x-eaves.y*.86),eaves.x,gabled);
    let edge=axis+vec2f(axis.y,-axis.x)*sx;
    xz=select(edge*eaves,vec2f(edge.x*ridge,0.),up);
    y+=select(0.,rise,up);
    let endFace=axis.x!=0.;
    normal=normalize(vec3f(axis.x*rise,select(eaves.y,eaves.x-ridge,endFace),axis.y*rise));
    tint=select(h.deck.rgb,h.accent.rgb,endFace);
    material=select(10.,14.,gabled&&endFace);
  }else if(mode==2u||mode==3u){
    // The upper volume is either a stair room or a set-back top storey.
    let splitLevel=mode==3u;
    let low=select(level,level-extra,splitLevel);
    let high=select(level+extra,level,splitLevel);
    let c=select(center,vec2f(0.,-.5*extent.y),splitLevel);
    let r=select(extent,vec2f(halfSize.x,halfSize.y-.5*extent.y),splitLevel);
    if(face==4u){
      y=low;
      if(splitLevel){
        xz.y=halfSize.y-select(0.,extent.y,up);
        tint=h.accent.rgb;
      }
    }else if(face==9u){
      y=high;xz=c+r*vec2f(sx,sz);
      tint=select(h.accent.rgb,h.deck.rgb,splitLevel);
    }else{
      let axis=homeSide(face-5u);
      xz=c+r*(axis+vec2f(axis.y,-axis.x)*sx);
      y=select(low,high,up);
      normal=vec3f(axis.x,0.,axis.y);
      tint=h.wall.rgb;material=plaster;
    }
  }else if(mode==5u){
    // Early ridge settlements and later open courts share topology while
    // retaining independent openings, proportions, surface tints and levels.
    let axis=homeSide(face);
    let edge=axis+vec2f(axis.y,-axis.x)*sx;
    if(face<8u){
      xz=select(halfSize*edge,center+extent*edge,up);
    }else if(face<12u){
      xz=center+extent*edge;
      y=select(level,extra,up);
      normal=vec3f(-axis.x,0.,-axis.y);
      tint=vec3f(.616,.533,.451);
    }else{
      xz=center+extent*vec2f(sx,sz);
      y=extra;tint=h.accent.rgb;
    }
  }else if(mode==4u&&face>4u){
    // Shallow barrel vault, with a broad crown and two sloping cheeks.
    tint=h.accent.rgb;
    if(face<8u){
      let slope=f32(face)-6.;
      let x=select(sx*.54,slope*.77+sx*.23,slope!=0.);
      xz=center+extent*vec2f(x,sz);
      y+=select(extra,0.,abs(x)>.8);
      normal=normalize(vec3f(slope*extra,.46*extent.x,0.));
    }else{
      let side=select(1.,-1.,face==9u);
      xz=center+extent*vec2f(sx*side*select(1.,.54,up),side);
      y+=select(0.,extra,up);
      normal=vec3f(0.,0.,side);
    }
  }else if(mode==7u&&face>4u){
    let radial=homeOctant((face-5u+select(0u,1u,right))&7u);
    let high=face>=13u;
    let radius=select(select(1.,.67,up),select(.67,0.,up),high);
    xz=center+extent*radial*radius;
    y+=extra*select(select(0.,.73,up),select(.73,1.,up),high);
    let slope=extra*select(.73/.33,.27/.67,high);
    normal=normalize(vec3f(radial.x*slope,extent.x,radial.y*slope));
    tint=h.accent.rgb;
  }
  let world=h.anchor.xyz+homeRotate(h,vec3f(xz.x,y,xz.y));
  return Block(cameraClip(world),world,homeRotate(h,normal),tint,material,0u);
}
@vertex fn house(h:Home,@builtin(vertex_index) id:u32)->Block{
  return homeVertex(h,id);
}
@vertex fn houseDepth(h:Home,@builtin(vertex_index) id:u32)->@builtin(position)vec4f{
  return g.shadow*vec4f(homeVertex(h,id).world,1.);
}
