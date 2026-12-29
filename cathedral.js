import * as T from './vendor/three.module.min.js';
import {cinematic} from './look.js?v=0.31.0';
import {ashlar,shingles,sprite,cathedralGlass,limestone,bronze,foliageBand,scrollwork} from './art.js?v=0.31.0';

import {breadth} from './buildings.js?v=0.31.0';
export const rise=1.10;
const wingWidth=1.18;
const tau=Math.PI*2, both=[-1,1], {sin,cos}=Math;
const ivory=0xfff8eb,sand=0xdecfb9,lead=0x5d5657,brass=0xffefcc;
const patina=0x957257,bead=0xfffce5,carving='relief',chased='engraving';
const masonry=0xffffff, slate=0xdddcef, shadow=0xafa9ae, lit=0xffd077;
const axis=new T.Vector3(0,1,0);

// Assemble the ornament as static geometry. Each surface family is submitted
// in one draw, including the many small stone ribs and repeated lancets.
function builder(root){
 let width=breadth;
 const parts=new Map(),geos=new Map(),colors=new Map();
 const face=new T.Matrix4(),matrix=new T.Matrix4(),v=new T.Vector3();
 const position=new T.Vector3(),scale=new T.Vector3(),rotation=new T.Quaternion();
 function wall(x=0,z=0,angle=0){face.makeRotationY(angle);face.setPosition(x,0,z)}
 function begin(c){
  const family=typeof c==='string'?c:c===slate?'roof':c===masonry||c===shadow?'stone':
   c===lit?'light':c===ivory||c===sand?'trim':'metal';
  if(!parts.has(family))parts.set(family,{p:[],uv:[],rgb:[],indices:[]});
  if(!colors.has(c))colors.set(c,new T.Color(typeof c==='string'?0xffffff:c));
  return [parts.get(family),colors.get(c)]
 }
 function solid(geo,c,x,y,z,w,h,d,q){
  const [part,rgb]=begin(c),offset=part.p.length/3;
  matrix.compose(position.set(x,y,z),q,scale.set(w,h,d)).premultiply(face);
  const {position:xyz,uv}=geo.attributes;
  for(let i=0;i<xyz.count;i++){
   v.fromBufferAttribute(xyz,i).applyMatrix4(matrix);
   part.p.push(v.x*width,v.y,v.z);part.rgb.push(rgb.r,rgb.g,rgb.b);
   // Unwrap the length of each rib and the circumference of each shaft.
   // Offset each cut of stone so the same surface mark doesn't line up at every joint.
   const trim=c===sand||c===ivory,metal=c===brass||c===lead||c===patina||c===bead;
   const tile=trim?1.06:metal?.64:2.7,box=geo.type==='BoxGeometry';
   const u=box?(i<8?d:w):tau*w,vSize=box&&i>=8&&i<16?d:h;
   part.uv.push((uv.getX(i)*u+(trim||metal?x*.46+z*.61:0))/tile,
    (uv.getY(i)*vSize+(trim||metal?y*.75:0))/tile)
  }
  for(const i of geo.index.array)part.indices.push(offset+i)
 }
 const cube=new T.BoxGeometry();
 function block(x,y,z,w,h,d,c=masonry,a=0){
  solid(cube,c,x,y,z,w,h,d,rotation.setFromAxisAngle(new T.Vector3(0,0,1),a))
 }
 function round(n,t){
  const key=n+':'+t;
  if(!geos.has(key))geos.set(key,new T.CylinderGeometry(t,1,1,n,1,false,Math.PI/n));
  return geos.get(key)
 }
 function shaft(x,base,z,r,h,c,top=r,n=8){
  solid(round(n,top/r),c,x,base+h/2,z,r,h,r,rotation.identity())
 }
 function rod(a,b,r,c=sand){
  const dir=v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]),length=dir.length();
  if(length<.0001)return;
  solid(round(6,1),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,r,rotation.setFromUnitVectors(axis,dir.normalize()))
 }
 function panel(points,c,tex){
  const [part,rgb]=begin(c),offset=part.p.length/3;
  points.forEach(([x,y,z],i)=>{
   v.set(x,y,z).applyMatrix4(face);
   part.p.push(v.x*width,v.y,v.z);part.rgb.push(rgb.r,rgb.g,rgb.b);
   part.uv.push(...(tex?tex[i]:[(x+z)/2.7,y/2.7]));
   if(i>=2)part.indices.push(offset,offset+i-1,offset+i)
  })
 }
 // Follow a moulding with one continuous strip of relief, including the
 // curve over the spring line. The two edges share a running U coordinate.
 function band(c,segments,repeats,edge){
  let [a,b]=edge(0);
  for(let j=1;j<=segments;j++){
   const [u,v]=edge(j/segments),l=(j-1)*repeats/segments,r=j*repeats/segments;
   panel([a,u,v,b],c,[[l,0],[r,0],[r,1],[l,1]]);
   a=u;b=v
  }
 }
 function finish(){
  for(const [family,part] of parts){
   const geo=new T.BufferGeometry();
   for(const [key,data,n] of [['position',part.p,3],['uv',part.uv,2],['color',part.rgb,3]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
   geo.setIndex(part.indices);geo.computeVertexNormals();
   const opts={vertexColors:true,side:T.DoubleSide};
   const map={stone:ashlar,roof:shingles,trim:limestone,metal:bronze,relief:foliageBand,engraving:scrollwork,glass:cathedralGlass}[family];
   const metal=family==='metal'||family===chased;
   const relief=family===carving||family===chased;
   let mat;
   if(family==='glass'||family==='light')mat=new T.MeshBasicMaterial({...opts,map:map||null});
   else if(cinematic&&(metal||relief||family==='trim')){
    mat=new T.MeshPhongMaterial({...opts,map,bumpMap:map,bumpScale:relief?.052:metal?.012:.035,
     shininess:metal?30:9,specular:metal?0xc99856:0x332e2b,
     emissive:metal?0x402716:0x000000,emissiveMap:metal?map:null})
   }else mat=new T.MeshLambertMaterial({...opts,map,flatShading:true});
   // Keep the high silhouette legible across the foggy town square.
   mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>',
     '#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth *= 0.62;\n#endif')
   };
   geo.scale(1,rise,1);
   const m=new T.Mesh(geo,mat);m.name='Cathedral · '+family;root.add(m)
  }
  for(const g of geos.values())g.dispose();
  cube.dispose()
 }
 return {wall,block,shaft,rod,panel,band,finish,narrowWing(){width=wingWidth}}
}

export function cathedral(town,glow){
 const W={base:town.base,wall:(x,z,w,d)=>town.wall(x*breadth,z,w*breadth,d,0)};
 const halo=(g,x,y,...args)=>glow(g,x*breadth,y*rise,...args);
 const {wall,block,shaft,rod,panel,band,finish,narrowWing}=builder(W.base);
 function cross(x,y,z,h){
  if(h>3){
   // Raised borders and chased panels on the sanctuary cross.
   const cy=y+h*.68,front=z+.046*h;
   block(x,y+h*.5,z,.069*h,h,.09*h,brass);
   block(x,cy,z,.47*h,.091*h,.087*h,brass);
   band(chased,1,6,t=>both.map(s=>[x+s*.027*h,y+t*h,front]));
   band(chased,1,5,t=>both.map(s=>[x+(t-.5)*.47*h,cy+s*.038*h,front+.007]));
   for(const [u,v,size] of [[0,.68,.143],[0,1,.081],[-.235,.68,.072],[.235,.68,.072]]){
    const px=x+u*h,py=y+v*h,r=h*size;
    for(const [k,d,c] of [[1,.107,patina],[.89,.12,bead],[.70,.131,brass],[.49,.14,patina],[.29,.15,lit]])
     block(px,py,z,r*k,r*k,h*d,c,Math.PI/4);
   }
   return
  }
  block(x,y+h*.5,z,.083*h,h,.09*h,brass);
  block(x,y+h*.68,z,.57*h,.082*h,.09*h,brass);
  block(x,y+h*.68,z,.14*h,.14*h,.12*h,lit,Math.PI/4)
 }
 // Pointed arches use two arcs with vertical tangents at the spring line.
 function arc(x,y,z,r,h,t){
  return [x+Math.sign(t)*r*(2*cos((1-Math.abs(t))*Math.PI/3)-1),y+h*sin((1-Math.abs(t))*Math.PI/3)/.8660254,z]
 }
 function arch(x,y,z,r,h,thick,c){
  let a=arc(x,y,z,r,h,-1);
  for(let j=1;j<=12;j++){
   const b=arc(x,y,z,r,h,j/6-1);rod(a,b,thick,c);a=b
  }
  if(thick>=.065&&(c===ivory||c===sand)){
   const repeats=Math.max(2,Math.round((r+h)/(thick*1.9)));
   band(carving,12,repeats,t=>both.map(s=>
    arc(x,y,z+thick+.006,r+s*thick*.66,h+s*thick*.8,2*t-1)))
  }
 }
 function lancet(x,y,z,w,h,id){
  const r=w/2,rise=Math.min(.84*w,h*.49),spring=y+h-rise,t=Math.min(.086,.074*w);
  const edge=[[x-r,y,z],[x+r,y,z]];
  for(let j=0;j<=12;j++)edge.push(arc(x,spring,z,r,rise,1-j/6));
  const uv=edge.map(([a,b])=>[id*.25+.006+.238*((a-x)/w+.5),.005+.485*(b-y)/h]);
  panel(edge,'glass',uv);
  arch(x,spring,z+.02,r,rise,t,sand);
  for(const s of both)shaft(x+s*r,y,z+.02,t,spring-y,sand);
  block(x,y,z,w+t*3,t*2,t*3,ivory);
  if(w>.64){
   for(const s of both){
    band(carving,1,Math.round((spring-y)/(t*4)),u=>both.map(d=>
     [x+s*r+d*t*.66,y+u*(spring-y),z+t+.026]));
    shaft(x+s*r,spring-.06,z+.02,t*1.46,.11,brass,t*1.6)
   }
   block(x,spring,z+.018,w,t*.66,.04,lead);
   block(x,y+h*.46,z+.016,t*.61,h*.92,.04,lead)
  }
 }
 function rose(x,y,z,r,id){
  // Keep radial tracery circular even on the wider facade.
  const rx=r*rise/(z<-29?wingWidth:breadth);
  const edge=[],uv=[];
  for(let j=0;j<60;j++){
   const a=tau*j/60,u=cos(a),v=sin(a);
   edge.push([x+rx*u,y+r*v,z]);uv.push([.25+id*.5+.246*u,.75+.246*v])
  }
  panel(edge,'glass',uv);
  for(const [size,t,c] of [[1,.032,brass],[1.075,.064,sand],[1.15,.031,brass]]){
   const rim=a=>[x+size*rx*cos(a),y+size*r*sin(a),z+.045];
   for(let j=0;j<36;j++)rod(rim(tau*j/36),rim(tau*(j+1)/36),r*t,c)
  }
  const front=z+.052+r*.066;
  band(carving,96,24,t=>[1.018,1.133].map(k=>
   [x+k*rx*cos(t*tau),y+k*r*sin(t*tau),front]));
  for(let i=0;i<12;i++){
   const a=tau*i/12,px=x+cos(a)*rx*1.143,py=y+sin(a)*r*1.143;
   block(px,py,front,r*.072,r*.087,.09,brass,Math.PI/4);
   block(px,py,front+.048,r*.031,r*.043,.026,bead,Math.PI/4)
  }
 }
 function pinnacle(x,y,z,r,h){
  shaft(x,y,z,r,.18*h,ivory);
  shaft(x,y+h*.16,z,r*1.25,.06*h,brass,r*1.11);
  shaft(x,y+h*.22,z,r,h*.73,sand,.01);
  shaft(x,y+h*.9,z,r*.28,h*.1,brass,.001)
 }
 function spire(x,y,z,r,h){
  shaft(x,y,z,r*1.07,.28,ivory);
  shaft(x,y+.28,z,r*1.09,.2,brass);
  shaft(x,y+.48,z,r,h-.48,slate,.045);
  for(let j=0;j<8;j++){
   const a=tau*(j+.5)/8;
   rod([x+r*cos(a),y+.48,z+r*sin(a)],[x,y+h,z],.047,sand)
  }
  for(const t of [.36,.61,.8,.94]){
   const radius=r*(1-t)+.096;
   shaft(x,y+h*t,z,radius,.11,brass,radius*.96)
  }
  shaft(x,y+h-.04,z,.17,.26,brass,.08);cross(x,y+h+.21,z,1.28)
 }


 // Entrance façade. Preserve the original clear opening and hinge travel.
 const front=-7.65, back=-19.29;
 block(0,9.44,-8,5.76,9.72,.70);
 for(const s of both){
  block(4*s,7.13,-8,2.8,14.26,.70);
  block(2.13*s,2.3,-8,1.04,4.6,.7);
  block(3.98*s,7.04,-7.85,2.93,14.08,.96);
  W.wall(3.6*s,-7.62,3.86,.66,0);
 }
 // Keep the tower bases hollow below the springing of the nave.
 function facade(inner=false){
  for(const s of both){
   for(let i=0;i<3;i++){
    const r=1.71+.24*i,x=s*r;
    shaft(x,0,.18-i*.061,.115,4.43,i===1?ivory:sand);
    for(const h of [.17,4.24])shaft(x,h,.18-i*.061,.163,.185,ivory);
    if(s>0)arch(0,4.43,.18-i*.061,r,1.97+.248*i,.124,i===1?ivory:sand)
   }
   block(s*2.58,7.07,.04,.19,14.14,.33,sand);
   if(!inner){
    const x=4*s;
    lancet(x,.84,.31,1.43,4.95,s>0?2:1);
    arch(x,4.61,.34,.89,1.6,.105,ivory);
    for(const sign of both)lancet(x+sign*.49,7.35,.31,.72,3.78,sign>0?3:0);
    arch(x,10.58,.33,.975,1.43,.088,ivory);
    for(const h of [.36,6.75,12.44,14.18])block(x,h,.32,3.08,.22,.45,sand)
   }
  }
  block(0,6.97,.05,5.19,.15,.28,ivory);
  block(0,12.12,.05,5.19,.16,.28,ivory);
  rose(0,9.54,.09,2.13,0);
  for(const s of both){
   lancet(2.01*s,7.42,.105,.44,4.14,s>0?3:0);
   shaft(1.65*s,7.11,.15,.05,4.93,ivory)
  }
  cross(0,4.83,.11,1.25);
  for(let i=-3;i<=3;i++)lancet(i*.678,12.4,.06,.47,1.52,(i+3)%4)
 }
 wall(0,front);facade();
 wall(0,-8.35,Math.PI);facade(true);
 wall();
 // Crossing and end gables, steep slate roof and gilded ridge.
 // The arch beside the altar opens into the north cloister.
 block(0,8.67,-19,10,10.66,.58);
 // The doorway in the new cross wall still lines up with the crypt corridor.
 const left=-4.97/breadth,right=-2.73/breadth;
 block((-5+left)/2,1.67,-19,5+left,3.34,.58);
 block((5+right)/2,1.67,-19,5-right,3.34,.58);
 for(const x of [left,right])shaft(x,0,-18.57,.09,2.75,ivory);
 arch(-3.85/breadth,2.75,-18.57,(right-left)/2,1.12,.09,ivory);
 for(const z of [-8,-19]){
  for(const off of [-.26,.26])panel([[-5.23,14,z+off],[5.23,14,z+off],[0,18.44,z+off]],masonry);
  for(const s of both){
   rod([0,18.55,z+.37],[5.3*s,14.05,z+.37],.127,ivory);
   rod([0,18.55,z-.37],[5.3*s,14.05,z-.37],.127,ivory)
  }
  cross(0,18.54,z,1.6)
 }
 for(const s of both)block(2.65*s,16.24,-13.5,7.13,.24,12.08,slate,-s*.7);
 block(0,18.53,-13.5,.23,.26,12.06,brass);
 wall(0,-7.59);
 for(let i=-2;i<=2;i++)lancet(i*.65,14.55,0,.47,2.85-Math.abs(i)*.51,Math.abs(i));
 wall(0,back,Math.PI);
 rose(0,9.46,.09,2.62,1);

 wall();
 // Twin towers. Recessed belfry lights, projecting cornices and corner needles.
 for(const s of both){
  const x=s*4,z=-9.16;
  block(x,17.61,z,2.94,7.3,3.58);
  for(const y of [14.6,20.6,21.24]){
   block(x,y,z,3.34,.21,3.89,ivory);
   block(x,y-.17,z,3.15,.13,3.74,sand)
  }
  for(const dx of both)for(const dz of both){
   const a=x+dx*1.36,b=z+dz*1.7;
   const bottom=dz<0?14:0;
   block(a,10.41+bottom/2,b,.4,20.82-bottom,.47,shadow);
   for(const y of [.53,6.69,12.54,14.56,20.48])if(y>bottom)block(a,y,b,.51,.22,.62,ivory);
   shaft(a,bottom,b+dz*.24,.084,20.47-bottom,sand);
   pinnacle(a,20.65,b,.305,5.56);
   if(dz>0)pinnacle(a,12.56,b+.29,.199,2.94)
  }
  for(const d of both){
   wall(x,z+1.8*d,d<0?Math.PI:0);
   block(0,17.26,.04,2,3.61,.09,0x19151a);
   for(const j of both)shaft(.98*j,15.35,.18,.11,3.62,ivory);
   sprite(W.base,'autumn',5,x*breadth,17.26*rise,z+2*d,3.61,3.82,0xffffff,true);
   for(const h of [15.19,20.39])block(0,h,.14,2.42,.085,.23,brass);
   arch(0,18.94,.14,1.049,1.19,.12,sand);
   for(let j=-2;j<=2;j++)block(j*.5,21.52,0,.28,.64,.32,sand);
   wall(x+d*1.48,z,d*Math.PI/2);
   for(const j of both)lancet(j*.57,15.32,.04,.81,4.43,j>0?1:3);
   arch(0,18.94,.14,1.12,1.26,.1,ivory)
  }
  wall();spire(x,21.47,z,1.69,11.4);
  block(x,12.51,-7.15,1.43,.21,.64,ivory);
  sprite(W.base,'autumn',4,x*breadth,13.47*rise,-6.92,3.31,2.90,0xffffff,true);
  sprite(W.base,'autumn',7,s*5.32*breadth,2.09,-6.69,2.54,4.6,0xffffff,true);
  halo(W.base,x,17.3,-7.01,4.2,0xff964a,.14)
 }
 // The crossing tower rises over the far end of the roof. A raised
 // clerestory runs over the monks' rooms, clear of their vaulted ceiling.
 for(const s of both){
  block(s*3.5,10.42,-22.87,.42,7.2,7.66);
  block(s*1.86,15.59,-22.77,4.94,.24,7.92,slate,-s*.7);
  for(const z of [-19.37,-21.71,-24.05,-26.39]){
   block(s*3.73,10.4,z,.37,7.08,.39,sand);
   pinnacle(s*3.73,13.91,z,.26,2.75);
   if(z>-26){
    wall(s*3.73,z-1.17,s*Math.PI/2);
    lancet(0,8.39,.01,1.31,4.71,s<0?1:2);wall()
   }
  }
 }
 block(0,10.95,-26.5,7.15,6.3,.4);
 panel([[-3.65,14,-26.69],[3.65,14,-26.69],[0,17.2,-26.69]],masonry);
 block(0,17.17,-22.78,.19,.23,7.9,brass);
 shaft(0,14.2,-23.76,2.02,9.11,masonry);
 for(const h of [17.3,18.9,22.96])shaft(0,h,-23.76,2.18,.22,ivory);
 for(let i=0;i<8;i++){
  const a=i*tau/8;
  wall(1.89*sin(a),-23.76+1.89*cos(a),a);
  lancet(0,19.26,0,.84,3.35,i%4);
  pinnacle(.73,22.49,0,.205,3.89)
 }
 wall();spire(0,23.31,-23.76,2.08,16.4);
 halo(W.base,0,9.54,-7.3,7.55,0xffab50,.34);

 // A buttress at each bay transfers the vault to the outer piers.
 const spacing=2.6;
 for(const s of both){
  block(5*s,7,-13.52,.55,14,11.5);
  for(const y of [.23,6.22,9.42,13.78])block(5*s,y,-13.5,.84,.29,11.72,sand);
  for(let i=0;i<=4;i++){
   const z=-8.37-spacing*i;
   if(i){
    const a=5.93*s;
    W.wall(a,z,.49,.8);
    block(a,3.71,z,.47,7.42,.71,shadow);
    for(const h of [.38,3.81,7.39])block(a,h,z,.57,.24,.91,ivory);
    pinnacle(a,7.5,z,.265,4.39);
    // The flying buttresses land inside the edge of the walking lane.
    for(const offset of [0,2.4]){
     const pt=t=>[(5.93-.79*t)*s,4.54+offset+4.93*Math.sqrt(t),z];
     for(let j=0;j<6;j++)rod(pt(j/6),pt((j+1)/6),.135,sand);
     rod([a,4.84+offset,z],[5.16*s,10.01+offset,z],.115,ivory)
    }
    block(5.22*s,11.04,z,.43,6.3,.34,sand)
   }
   if(i===4)continue;
   const middle=z-spacing/2;
   for(const d of both){
    wall((d>0?5.286:4.707)*s,middle,s*d*Math.PI/2);
    lancet(0,1.07,.025,1.68,4.66,(i+(s>0?2:0))%4);
    for(const j of both)lancet(j*.47,6.71,.025,.77,2.28,(i+(j>0?1:2))%4);
    if(d>0)lancet(0,10.04,.025,1.35,3.31,(i+2)%4)
   }
   wall()
  }
 }


 // An open arcade separates the benches from the new side aisles.
 for(const s of both){
  const x=3.17*s;
  for(let i=0;i<=4;i++){
   const z=-8.37-spacing*i;
   if(i>0&&i<4){
    W.wall(x,z,.46,.72);
    shaft(x,0,z,.157,6.02,masonry);
    for(const d of both)shaft(x+.12*d,0,z,.064,6.02,ivory);
    for(const h of [.11,.37,5.74,5.98])shaft(x,h,z,.23,.16,sand);
    rod([x,6.07,z],[4.45*s,8.91,z],.13,ivory);
    rod([x,6.07,z],[x*.56,10.25,z],.098,sand)
   }
   if(i<4){
    wall(x,z-spacing/2,Math.PI/2);
    arch(0,6.02,0,spacing/2,1.85,.154,ivory);
    arch(0,6.02,0,spacing/2,2.11,.062,brass);
    wall()
   }
  }
 }
 // Four pointed stone vaults. Each web rises to the diagonal ribs and
 // closes at the ridge, with a brass boss above the aisle.
 const z0=-8.34,span=4.45;
 const height=u=>8.95+5.02*Math.sqrt(Math.max(0,(1-u)*(3+u)/3));
 for(let i=0;i<=4;i++){
  const z=z0-i*spacing;
  for(const s of both){
   const x=s*span;
   W.wall(x,z,.63,.67,0);
   shaft(x,.14,z,.235,8.95,sand);
   for(const d of both)shaft(x-.13*s,.47,z+.215*d,.089,8.47,ivory);
   for(const y of [.18,.56,6.2,8.52,8.8])shaft(x,y,z,.343,.166,ivory);
   shaft(x,8.97,z,.37,.23,sand,.46)
  }
  arch(0,8.95,z,span,5.02,.16,ivory);
  if(i===4)continue;
  const mid=z-spacing/2;
  for(const s of both)for(const d of both){
   const point=(x,v)=>[s*x*span,height(Math.min(x,v)),mid+d*v*spacing/2];
   for(let k=0;k<12;k++){
    const a=k*Math.PI/24,b=(k+1)*Math.PI/24,u=sin(a),v=sin(b);
    panel([point(u,u),point(v,v),point(1,v),point(1,u)],shadow);
    panel([point(u,u),point(u,1),point(v,1),point(v,v)],shadow);
    rod(point(u,u),point(v,v),.113,sand)
   }
  }
  rod([0,13.95,z],[0,13.95,z-spacing],.13,ivory);
  shaft(0,13.65,mid,.16,.29,brass,.35)
 }
 // Gilded reredos and hanging candle crowns.
 rose(0,9.5,-18.55,2.65,1);
 halo(W.base,0,9.5,-18.12,9.5,0xff8739,.44);
 for(const s of both){
  lancet(s*3.62,5.15,-18.65,1.13,7.18,s>0?3:1);
  lancet(s*2.26,4.42,-18.62,.71,6.73,s>0?1:2);
  shaft(s*1.16,.07,-18.25,.143,4.29,masonry);
  for(const y of [.19,1.14,4.18])shaft(s*1.16,y,-18.25,.203,.18,ivory);
  shaft(s*1.16,.29,-18.03,.041,3.91,brass);
  pinnacle(s*1.16,4.37,-18.25,.124,1.93);
  // Gilded canopies above the angel shrines at the end of each aisle.
  arch(s*3.89,3.73,-18.44,.76,1.21,.082,ivory);
  for(const side of both)shaft(s*3.89+side*.76,1.02,-18.45,.071,2.73,sand);
  for(const z of [-10.5,-13,-15.5,-18]){
   block(s*4.38,2.1,z,.67,.13,.15,brass);
   block(s*4.16,2.3,z,.081,.4,.081,brass)
  }
 }
 arch(0,4.37,-18.25,1.16,1.91,.093,ivory);
 arch(0,4.32,-18.21,1.03,1.84,.037,brass);
 shaft(0,1.13,-17.97,.47,.44,brass,.23);
 cross(0,1.55,-17.97,3.65);
 halo(W.base,0,4.11,-17.68,3.4,0xffae42,.47);
 for(const z of [-10.94,-16.14]){
  const y=z< -14?10.58:7.25;
  shaft(0,y+1.72,z,.033,12.23-y,brass);
  const ring=(a,h,r)=>[r*cos(a),h,z+r*sin(a)];
  band(chased,48,20,t=>[ring(t*tau,y-.23,1.04),ring(t*tau,y,1.09)]);
  for(let i=0;i<16;i++){
   const a=tau*i/16,b=tau*(i+1)/16;
   rod(ring(a,y,1.09),ring(b,y,1.09),.074,brass);
   rod(ring(a,y-.23,1.04),ring(b,y-.23,1.04),.045,brass);
   if(i%4===0)rod(ring(a,y,1.09),[0,y+1.78,z],.019,brass);
   const [x,,v]=ring(a,y,1.09);
   shaft(x,y-.25,v,.029,.27,brass);
   shaft(x,y+.016,v,.065,.098,brass,.103);
   shaft(x,y-.39,v,.012,.148,brass,.05);
   shaft(x,y+.04,v,.051,.29,ivory);
   shaft(x,y+.32,v,.057,.161,lit,.009)
  }
  halo(W.base,0,y+.3,z,4.35,0xff9430,.38)
 }
 // Retain the footprint of the monastic rooms behind the enlarged nave.
 narrowWing();
 block(0,8.49,-24.56,.21,.22,11.3,brass);
 for(const s of both){
  block(2.52*s,6.68,-24.56,6.47,.22,11.5,slate,-s*.604);
  block(4.93*s,2.38,-24.53,.37,4.76,11.42);
  for(const y of [.31,4.68])block(4.93*s,y,-24.63,.56,.24,11.39,sand);
  for(const z of [-19.48,-21.89,-24.5,-27.08,-29.73]){
   block(s*5.17,2.4,z,.4,4.84,.32,shadow);
   pinnacle(s*5.18,4.69,z,.24,1.86)
  }
  for(const z of [-20.65,-23.15,-25.84,-28.39]){
   wall(s*5.13,z,s*Math.PI/2);
   lancet(0,1.05,.01,1.42,3.14,z<-24?2:0)
  }
  wall()
 }
 block(0,2.41,-29.95,9.96,4.82,.42);
 panel([[-5.1,4.78,-30.09],[5.1,4.78,-30.09],[0,8.49,-30.09]],shadow);
 wall(0,-30.18,Math.PI);
 for(let j=-3;j<=3;j++)lancet(1.34*j,1.09,.014,1.02,3.06,(j+3)%4);
 rose(0,6.02,.08,1.01,1);
 finish()
}
