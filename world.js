import {basins,tideGuard,salvage} from './salt.js?v=0.33.0';
import {laneWidth,laneLength} from './battle.js?v=0.33.0';
import {wreck,merren} from './wardens.js?v=0.33.0';
import {farFromTown,halfWidth,halfDepth,posts,reedcross} from './frontier.js?v=0.33.0';
import {reedHomes} from './buildings.js?v=0.33.0';
import {crew,crates,workshops} from './press.js?v=0.33.0';
import {waxInner,waxOuter} from './battle.js?v=0.33.0';
import {drawWaxbound} from './waxbound.js?v=0.33.0';
import {lanterns,handcart,hive,inn} from './candle.js?v=0.33.0';
import {halls,buried,caches} from './catacombs.js?v=0.33.0';
import {priests} from './vigil.js?v=0.33.0';
import {cathedral,rise} from './cathedral.js?v=0.33.0';
import {cinematic} from './look.js?v=0.33.0';
import {surface,basinWater} from './cinema.js?v=0.33.0';
import {beyond,forecourt,dais,breadth,buildings,farmhouses,buildingAt,streetZ,streets,limits,stair} from './buildings.js?v=0.33.0';
import {landscape,roadStrip,elevation} from './terrain.js?v=0.33.0';
import {population,cauldron} from './forage.js?v=0.33.0';
import {watchSite,graves,letter,widow,bells,quests} from './quests.js?v=0.33.0';
import {roads,shrines,defenders} from './marches.js?v=0.33.0';
import {populate} from './lowmere.js?v=0.33.0';
import {spawns,enemies,rooms} from './depths.js?v=0.33.0';
import {tideArt,bronze,limestone,scrollwork,foliageBand,shingles,plaster as limewash,setts,ashlar,stone,paving,boards,grass,carved,sprite,weaponLayer,villageSky} from './art.js?v=0.33.0';
import * as T from './vendor/three.module.min.js';
const PI=Math.PI,TAU=PI*2, sin=Math.sin,cos=Math.cos;
let seed=427;
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rnd()*a.length)];
const steel=0x78889b,gold=0xd5a154,oak=0x64412d,iron=0x302a29,cream=0xe4d1a7;
const mats=new Map(),shapes=new Map();
function material(c,lit=false){
 if(c.isMaterial)return c;
 const k=c+'-'+lit;
 if(!mats.has(k))mats.set(k,lit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c,flatShading:true}));
 return mats.get(k)
}
const bright=c=>material(c,true), light=bright(0xffc264),fire=bright(0xffe097),cyan=bright(0x79fafa);
function add(g,m,x=0,y=0,z=0){m.position.set(x,y,z);g.add(m);return m}
function group(g,...p){return add(g,new T.Group(),...p)}
function shape(id,fn){if(!shapes.has(id))shapes.set(id,fn());return shapes.get(id)}
function mesh(g,geometry,c,x,y,z){return add(g,new T.Mesh(geometry,material(c)),x,y,z)}
function box(g,x,y,z,w,h,d,c,rz=0,ry=0){
 if(c===oak)c=tiled(Math.max(.45,w),Math.max(h,d,.7),boards,0xc4a689);
 if(c===steel)c=tiled(Math.max(1,w),Math.max(1,h),stone,0xaaaec0);
 const geo=shape('box',()=>new T.BoxGeometry());
 const m=mesh(g,geo,c,x,y,z);m.scale.set(w,h,d);m.rotation.set(0,ry,rz,'YXZ');return m
}
function cyl(g,x,y,z,a,b,h,c,n=10){
 if(c===oak)c=tiled(2,3,boards);if(c===steel)c=tiled(2,3,stone);const r=b||a||1,m=mesh(g,shape('c'+[a/r,b/r,n],()=>new T.CylinderGeometry(a/r,b/r,1,n)),c,x,y,z);
 m.scale.set(r,h,r);return m
}
function gem(g,x,y,z,w,h,d,c,n=0){
 let m=mesh(g,shape('g'+n,()=>new T.IcosahedronGeometry(1,n)),c,x,y,z);m.scale.set(w,h,d);return m
}
function hoop(g,x,y,z,r,t,c,n=24){
 const m=mesh(g,shape('h'+[t/r,n],()=>new T.TorusGeometry(1,t/r,5,n)),c,x,y,z);m.scale.setScalar(r);return m
}
function line(g,a,b,r,c){let v=new T.Vector3(...a),u=new T.Vector3(...b),mid=v.clone().lerp(u,.5);
 let m=cyl(g,...mid.toArray(),r,r,v.distanceTo(u),c,7);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());return m}
function texture(draw,s=512,height=s){
 const cn=document.createElement('canvas');cn.width=s;cn.height=height;draw(cn.getContext('2d'),s);
 const tx=new T.CanvasTexture(cn);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=2;return tx
}
const tiles=new Map(),roof=boards;
function tiled(w,h,t=stone,color=0xffffff){
 let k=[w,h,t.uuid,color].join(':');if(!tiles.has(k)){let map=t.clone();map.repeat.set(w/2.6,h/2.6);map.needsUpdate=true;tiles.set(k,cinematic?surface(map,color,(t===paving||t===setts)&&color===0xbdccdc,t===boards?.017:.046):new T.MeshLambertMaterial({map,color}))}return tiles.get(k)
}
const haze=texture((a,s)=>{const gr=a.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);[[0,'#fff'],[.13,'#ffffff9a'],[.44,'#ffffff2b'],[1,'#ffffff00']].forEach(([n,c])=>gr.addColorStop(n,c));a.fillStyle=gr;a.fillRect(0,0,s,s)},128);
function halo(g,x,y,z,size,color=0xff9727,opacity=.5){
 const spr=new T.Sprite(new T.SpriteMaterial({map:haze,color,transparent:true,blending:T.AdditiveBlending,opacity,depthWrite:false}));
 spr.scale.setScalar(size);return add(g,spr,x,y,z)
}
const shadeMat=new T.MeshBasicMaterial({map:haze,color:0x000811,transparent:true,opacity:.91,depthWrite:false});
function shade(g,x,z,w,d=w){let m=mesh(g,shape('p',()=>new T.PlaneGeometry()),shadeMat,x,.032,z);m.rotation.x=-PI/2;m.scale.set(w,d,1)}
// Batch static masonry, foliage and furnishings, leaving actors independent.
const colorMaterial=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
function batch(g){
 const groups=new Map();g.updateWorldMatrix(true,true);const inv=g.matrixWorld.clone().invert();
 g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh)return;let k=m.geometry.uuid+m.material.uuid;
 if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m)});
 for(let list of groups.values()){
 if(list.length<4)continue;const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
 list.forEach((o,i)=>{m.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));o.removeFromParent()});g.add(m)
 }
 const statics=[];
 g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material.isMeshLambertMaterial&&!o.material.map&&!o.material.vertexColors)statics.push(o)});
 if(statics.length<2)return;
 const pos=[],norm=[],colors=[],idx=[];
 for(const o of statics){
  const geo=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),off=pos.length/3;
  const a=geo.attributes,c=o.material.color;
  pos.push(...a.position.array);norm.push(...a.normal.array);
  for(let j=0;j<a.position.count;j++)colors.push(c.r,c.g,c.b);
  if(geo.index){for(const j of geo.index.array)idx.push(off+j)}
  else for(let j=0;j<a.position.count;j++)idx.push(off+j);
  o.removeFromParent();geo.dispose()
 }
 const geo=new T.BufferGeometry();
 for(const [k,a] of [['position',pos],['normal',norm],['color',colors]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3));
 geo.setIndex(idx);g.add(new T.Mesh(geo,colorMaterial));
}
function world(inside){
 const scene=new T.Scene(),base=group(scene),walls=[],lights=[],lamps=[];
 scene.background=new T.Color(inside?0x121623:0x4f7997);
 scene.fog=new T.FogExp2(inside?0x100f20:0x15405b,inside?.046:cinematic?.016:.018);
 let sky=add(scene,new T.HemisphereLight(inside?0x92bdff:0xb4cdff,0x977578,inside?.93:1.55));
 let moon=add(scene,new T.DirectionalLight(0xa2caff,inside?.61:1.72),7,12,-8);
 const lantern=add(scene,new T.PointLight(0xffb767,12,7,1.5));
 for(let i=0;i<3;i++)lights.push(add(scene,new T.PointLight(0xff993e,10,6,1.6)));
 function wall(x,z,w,d,h=6,c=tiled(Math.max(w,d),h),standHeight=Infinity){
 walls.push([x-w/2,x+w/2,z-d/2,z+d/2,standHeight]);if(!h)return;
 const m=box(base,x,h/2,z,Math.max(w,d),h,Math.min(w,d),c);if(w<d)m.rotation.y=PI/2
 }
 function lamp(x,y,z,post=false){
 lamps.push({x,y,z});let g=group(base,x,y,z);
 if(post)box(g,cinematic?.235:.173,-y/2-.07,0,.125,y-.26,.13,oak);
 const size=post?1.03:.85;
 if(cinematic){
  const cage=group(g,0,0,0);cage.scale.setScalar(size);
  cyl(cage,0,0,0,.155,.122,.42,bright(0xffebba),8);
  for(const s of [-1,1]){
   for(const a of [-1,1])box(cage,.103*s,0,.103*a,.023,.45,.023,iron,-.086*s);
   cyl(cage,0,s*.22,0,.19,.19,.052,iron,8);
   cyl(cage,0,s*.243,0,.158,.162,.02,gold,8)
  }
  cyl(cage,0,.335,0,.036,.204,.18,iron,8);cyl(cage,0,.449,0,.015,.045,.076,gold,8);
  if(post){
   box(cage,.17,.51,0,.62,.07,.09,iron);box(cage,.228,.17,0,.079,.73,.104,iron);
   cyl(cage,.228,.32-y,0,.099,.167,.59,iron)
  }
  halo(g,0,0,.13,3.8,0xff8936,.2)
 }else sprite(g,'prop',2,.10,-.035,.01,size);
 halo(g,0,0,.1,2.45,0xff811e,cinematic?.42:.78);halo(g,0,0,.1,.87,0xffb643,cinematic?.47:.68)
 }
 return {scene,base,walls,wall,lamp,sky,lantern,moon,lights,lamps}
}
const trim=new T.MeshLambertMaterial({map:stone,color:0xe7d9c1,side:T.DoubleSide});
function post(g,x,z,h=4,r=.35){
 let m=mesh(g,carved('shaft'),trim,x,0,z);
 m.scale.set(r/.32,h/3,r/.32);shade(g,x,z,r*6)
}
function arch(g,x,y,z,r,t=.4){
 const m=mesh(g,carved('portal'),trim,x,y,z);
 m.scale.set(r,r*.694,Math.max(1,t*3.52))
}
function windowPane(g,x,y,z,r){
 sprite(g,'prop',3,x,y,z+.06,2.48*r,2.54*r,0xffffff,true);
 halo(g,x,y,z+.15,3.2*r,0xfe8c1a,.49)
}
// Use dark planks, stone and bronze from the existing material palette.
function gable(g,y,width,depth){
 const span=width/2,angle=.57;
 for(const side of [-1,1]){
  box(g,side*span/2,y,0,span/cos(angle)+.09,.13,depth,tiled(width*.65,depth,shingles,0xf0efff),-side*angle);
  for(const end of [-1,1])
   box(g,side*span/2,y-.05,end*depth/2,span/cos(angle)+.12,.15,.136,oak,-side*angle)
 }
 box(g,0,y+span*Math.tan(angle)*.5,0,.18,.19,depth+.3,oak)
}
function villageWell(parent){
 const g=group(parent,-4.85,0,-1.68);
 const stonework=tiled(6.9,1.15,stone,0xe1d8c9);
 cyl(g,0,.47,0,1.08,1.1,.94,stonework,24);
 cyl(g,0,.95,0,.94,.94,.026,bright(0x0c2534),24);
 for(let n=0;n<16;n++){
  const a=TAU*n/16;
  box(g,sin(a)*1.01,1,cos(a)*1.01,.389,.21,.37,steel,0,a)
 }
 for(const s of [-1,1]){
  box(g,s*.995,1.79,0,.175,1.81,.21,oak);
  for(const y of [1.26,2.44])box(g,s*.995,y,0,.211,.085,.236,iron);
  box(g,s*.81,2.37,0,.1,.72,.129,oak,s*.67)
 }
 box(g,0,2.63,0,2.41,.19,.23,oak);
 gable(g,2.87,3.07,2.24);
 cyl(g,0,2.07,0,.084,.084,2.55,oak).rotation.z=PI/2;
 for(let i=-4;i<=4;i++)hoop(g,.046*i,2.07,0,.097,.024,0xb08a58,12).rotation.y=PI/2;
 box(g,1.27,1.91,0,.084,.37,.094,iron);
 box(g,1.39,1.74,0,.34,.075,.087,oak);
 cyl(g,0,1.74,.098,.019,.019,.61,0xb08a58);
 hoop(g,0,1.34,.098,.16,.018,iron);
 cyl(g,0,1.18,.098,.185,.139,.28,oak);
 for(const y of [1.07,1.28])cyl(g,0,y,.098,.182,.182,.032,iron);
 cyl(g,0,1.323,.098,.162,.162,.01,bright(0x225977))
}
function belfry(parent){
 const g=group(parent,0,0,27.6);
 for(const x of [-1.56,1.56])for(const z of [-.72,.72]){
  post(g,x,z,3.3,.33);
  box(g,x,.37,z,.83,.74,.83,steel)
 }
 for(const z of [-.72,.72])arch(g,0,3.24,z,1.57);
 box(g,0,3.47,0,3.94,.28,1.93,oak);
 gable(g,4.3,4.68,2.75);
 box(g,0,5.24,0,.136,1.14,.14,gold);
 box(g,0,5.43,0,.69,.132,.14,gold);
 // The hammered-metal texture uses the shared random stream. Keep the
 // placement of all later objects identical for existing saves.
 const oldSeed=seed;
 bell(group(g,0,2.48,0),1.9);
 seed=oldSeed
}
function fountain(parent){
 const g=group(parent,26,0,3);
 const rim=tiled(5,1.1,stone,0xb2c6df);
 const water=bright(0x227aa0),stream=bright(0xa2e5ff);
 const falling=cinematic?new T.MeshPhongMaterial({color:0x80add2,emissive:0x294f6c,transparent:true,opacity:.66,shininess:80,specular:0xe2f7ff,depthWrite:false}):null;
 const pool=texture((ctx,n)=>{
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const v=sin(.37*i+.42*cos(.74*j))+cos(.88*j+.45*sin(i*.8))+sin(.77*Math.hypot(i-32,j-32));
   ctx.fillStyle=v>2.15?'#9ce3ea':v>1?'#51afc2':v>0?'#3089aa':v>-1?'#21688f':'#184474';
   ctx.fillRect(i,j,1,1)
  }
 },64);pool.magFilter=T.NearestFilter;
 const surface=cinematic?basinWater():new T.MeshBasicMaterial({map:pool});
 cyl(g,0,1.88,0,.17,.43,3.76,rim,16);
 for(const [y,r] of [[.68,1.89],[2.04,1.2],[3.15,.68]]){
  cyl(g,0,y-.26,0,r,r*.74,.48,rim,24);
  cyl(g,0,y-.04,0,r+.04,r+.04,.13,steel,24);
  cyl(g,0,y+.026,0,r*.95,r*.95,.025,surface,24);
  hoop(g,0,y+.045,0,r*.978,.06,trim,32).rotation.x=PI/2;
  for(let i=0;i<12;i++){
   const a=i*TAU/12;
   gem(g,sin(a)*r,y-.086,cos(a)*r,.085,.124,.085,gold);
   if(y>.7){
    const h=y>3?1.09:1.33;
    let prev=[r*sin(a),y+.054,r*cos(a)];
    for(let k=1;k<=5;k++){
     const t=k/5,d=r+.29*r*t;
     const end=[d*sin(a),y+.054-(h+.054)*t*t,d*cos(a)];
     line(g,prev,end,.019,cinematic?falling:(i+k)%3?water:stream);prev=end
    }
    hoop(g,prev[0],prev[1]+.044,prev[2],.088,cinematic?.005:.012,cinematic?falling:stream,cinematic?24:10).rotation.x=PI/2
   }
  }
 }
 cyl(g,0,.13,0,1.74,1.91,.25,rim,24);
 gem(g,0,3.92,0,.18,.36,.18,cyan,1);halo(g,0,3.87,0,2.15,0x36dcff,.68)
}
function strongbox(chest){
 const planks=tiled(1.16,.9,boards,0xc77e54);
 box(chest,0,.43,0,1.18,.78,.79,planks);
 cyl(chest,0,.803,0,.398,.398,1.18,planks,16).rotation.z=PI/2;
 for(const y of [.12,.789])box(chest,0,y,0,1.24,.084,.855,0x9b6125);
 for(const x of [-.544,0,.544]){
  box(chest,x,.44,0,.086,.76,.834,0xd8993f);
  hoop(chest,x,.801,0,.408,.042,gold,16).rotation.y=PI/2;
  for(const s of [-1,1])for(const y of [.16,.762])gem(chest,x,y,s*.437,.039,.039,.031,fire)
 }
 // Preserve the hand-painted lock and carved figures on the front.
 const face=sprite(chest,'depths',3,0,.733,.45,1.59,1.93,0xffffff,true);
 // Fit the front illustration to the curve of the hinged lid.
 face.geometry=new T.PlaneGeometry(1,1,1,36);
 const vertices=face.geometry.attributes.position;
 for(let i=0;i<vertices.count;i++){
  const y=.733+1.93*vertices.getY(i);
  if(y>.8)vertices.setZ(i,Math.sqrt(Math.max(0,.45**2-(y-.8)**2))-.45)
 }
 batch(chest)
}

function pine(g,x,z,h){
 sprite(g,'prop',0,x,h*.444,z,h*(.67+.34*rnd()),h,pick([0x94b9d5,0xa8ceec,0x93a8c8]));
 shade(g,x,z,h*.54)
}
function bench(g,x,z,w){box(g,x,.51,z,w,.15,.6,oak);box(g,x,.83,z+.26,w,.57,.12,oak);for(let a of [-1,1])box(g,x+a*w*.39,.25,z,.15,.5,.48,iron)}
function rose(g,x,y,z,r){
 sprite(g,'prop',4,x,y,z+.09,2.47*r,2.47*r,0xffffff,true);
 halo(g,x,y,z+.16,r*3.3,0xff9124,.53)
}
function skyDome(W){
 const sky=W.dome=villageSky();sky.renderOrder=-100;W.scene.add(sky);
 // Feather the far edge of the hills into the painted valley in the overhead shot.
 const mist=W.valleyMist=new T.Mesh(sky.geometry,new T.ShaderMaterial({
  defines:{...sky.material.defines,VALLEY_MIST:1},uniforms:sky.material.uniforms,
  vertexShader:sky.material.vertexShader,fragmentShader:sky.material.fragmentShader,
  side:T.BackSide,depthWrite:false,transparent:true
 }));
 // Keep the back row of trees in front of the mist from the southeast view.
 mist.scale.setScalar(1.13);mist.visible=false;W.scene.add(mist);
 const points=[];
 for(let i=0;i<1650;i++){
 const a=rnd()*TAU,h=.29+rnd()*1.24;points.push(62*cos(a)*cos(h),62*sin(h),62*sin(a)*cos(h))
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
 W.stars=new T.Points(geom,new T.PointsMaterial({color:0xb5ecff,size:.15,fog:false,transparent:true,depthWrite:false}));
 W.scene.add(W.stars)
}
function nameBoard(title){
 const plaque=texture((ctx,w)=>{
  ctx.fillStyle='#25161b';ctx.fillRect(0,0,w,w);
  ctx.strokeStyle='#dcab56';ctx.lineWidth=2;ctx.strokeRect(3,3,w-6,44);
  ctx.fillStyle='#ffdf93';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 25px Georgia,serif';ctx.fillText(title.toUpperCase(),w/2,26,232)
 },256,50);
 plaque.magFilter=T.NearestFilter;
 return new T.MeshBasicMaterial({map:plaque})
}
// Door leaves stay out of the static building batch. The wall grid keeps
// the original collider, so the latch also controls sight and projectiles.
function entrance(W,title,x,z,width=.94,h=2.87){
 const leaves=[],root=group(W.scene,x,elevation(x,z),z);
 const fittings=width>1?tiled(2.6,2.6,bronze):gold;
 for(const side of [-1,1]){
  const pivot=group(root,width*side,0,0),a=-side*width/2;
  box(pivot,a,h/2,0,width,h,.116,tiled(width,h,boards,0xa87a54));
  const detail=group(pivot);
  for(const dir of [-1,1]){
   for(const u of [.07,.93])box(detail,-side*width*u,h/2,dir*.077,.085,h,.054,oak);
   for(const t of [.12,.73,.92]){
    box(detail,a,h*t,dir*.11,width*.94,.122,.057,0x332c34);
    for(const u of [.13,.84])gem(detail,-side*width*u,h*t,dir*.154,.042,.042,.035,gold)
   }
   if(width>1){
    for(const t of [.31,.63,.90])box(detail,-side*width*t,h*.42,dir*.097,.064,h*.58,.12,tiled(.6,h*.58,boards,0xba855c));
    for(const t of [.17,.68,.86]){
     box(detail,a,h*t,dir*.14,width*.89,.144,.055,tiled(23.4,2.6,scrollwork));
     for(let j=1;j<=5;j++)gem(detail,-side*width*j/6,h*t,dir*.18,.048,.048,.03,fittings)
    }
    box(detail,-side*width*.70,h*.528,dir*.15,.22,.22,.078,fittings,PI/4);
    hoop(detail,-side*width*.70,h*.49,dir*.212,.18,.036,fittings,24)
   }
   const latch=-side*width*.74;
   box(detail,latch,1.22,dir*.125,.2,.2,.07,iron,PI/4);
   gem(detail,latch,1.23,dir*.188,.067,.07,.057,gold);
   hoop(detail,latch,1.12,dir*.187,.113,.023,gold,12)
  }
  batch(detail);
  leaves.push({pivot,detail,side})
 }
 W.wall(x,z,width*2,.16,0);
 W.doors.push({title,x,z,width,root,leaves,wall:W.walls.at(-1),amount:0,dir:1,hold:0})
}
function sleepingBed(W,b,y){
 const room=group(W.scene,b.x,y,b.z);
 room.rotation.y=b.face>0?0:PI;
 const a=-1.96;
 // A raised quilt and head rest against the existing pillow.
 const quilt=group(room,a,.86,-.86);
 box(quilt,0,.079,0,.81,.15,1.68,b.color);
 for(const s of [-1,1])box(quilt,s*.432,.032,0,.23,.09,1.68,b.color,-s*.58);
 for(const z of [-.724,-.65,.69])box(quilt,0,.159,z,.8,.015,.025,gold);
 const head=sprite(room,'sleep',0,a,1.055,-1.99,.75,.75,0xffffff,true);
 head.rotation.x=-1.01;
 room.visible=false;
 W.beds.set(b.title,{room,head,quilt})
}
// The buildings share a shell. Local coordinates let us rotate the
// facade, furniture and actual collision bounds together across the square.
function townHouse(W,b){
 const {x,z,face,color,title,merchant,kind}=b;
 const shell=group(W.base,x,0,z),room=group(W.scene,x,0,z);
 room.rotation.y=shell.rotation.y=face>0?0:PI;
 W.interiors.push(room);
 entrance(W,title,x,z+face*3.07);
 const block=(a,c,w,d,level)=>{
  W.wall(x+face*a,z+face*c,w,d,0);
  if(level!==undefined)W.walls.at(-1).push(level)
 };
 const glow=(a,y,c)=>W.lamps.push({x:x+face*a,y,z:z+face*c});
 const beam=(a,y,c,w,h,d,angle=0)=>box(shell,a,y,c,w,h,d,oak,angle);
 const fixed=(parent,n,a,y,c,w,h=w,angle=0)=>{
  const m=sprite(parent,'decor',n,a,y,c,w,h,0xffffff,true);
  m.rotation.y=angle;return m
 };
 const publicHouse=merchant!==undefined||['inn','lodging','library'].includes(kind);
 function picture(parent,index,a,y,c,w,h,angle=0){
  const m=parent===shell&&index===2?sprite(parent,'autumn',6,a,y,c,w*1.16,h,0xffffff,true):sprite(parent,'home',index,a,y,c,w,h,0xffffff,true);
  m.rotation.y=angle;return m
 }
 const masonry=tiled(6.4,3.9,limewash,kind==='mill'?0xc0ae9b:0xe7daca);
 function wall(a,c,w,d){
  block(a,c,w,d);
  box(shell,a,1.95,c,Math.max(w,d),3.9,.26,masonry,0,d>w?PI/2:0)
 }
 wall(0,-3.07,6.4,.26);
 for(const s of [-1,1]){
  wall(3.07*s,0,.26,6.16);
  wall(2.08*s,3.07,2.24,.26);
  for(const u of [.96,3.1])beam(s*u,1.94,3.24,.18,3.88,.19);
  beam(s*2.05,.4,3.22,2.1,.14,.16);
  beam(s*2.05,2.82,3.22,2.1,.14,.16);
  if(publicHouse)windowPane(shell,s*2.13,1.95,3.26,.62);
  else picture(shell,2,s*2.1,1.92,3.32,1.76,1.9);
  // Side walls and back gardens also face lanes.
  picture(shell,2,s*3.26,1.92,.12,1.8,2.02,s*PI/2);
  picture(shell,2,s*1.5,1.98,-3.28,1.81,1.98,PI);
  for(const c of [-2.91,2.91])beam(s*3.21,1.96,c,.18,3.98,.2);
  fixed(shell,7,s*2.1,.77,3.43,1.44,1.13);
  beam(s*2.66,3.43,3.28,1.35,.16,.14,s*.79);
  // Small pitched canvas awnings with a scalloped valance.
  if(!publicHouse){
   beam(s*2.06,2.96,3.43,2.16,.18,.51);
   beam(s*1.35,3.39,3.29,1,.15,.15,-s*.9);
   continue
  }
  for(let i=0;i<7;i++){
   const a=s*2.1+(i-3)*.304,fabric=i%2?0xedcca1:color;
   box(shell,a,2.94,3.63,.31,.085,.95,fabric).rotation.x=.34;
   box(shell,a,2.7,4.07,.31,.18,.07,fabric);
   box(shell,a,2.61,4.07,.212,.21,.055,fabric,PI/4)
  }
 }
 box(shell,0,3.39,3.07,2,1.02,.26,masonry);
 if(b.loft)block(0,3.07,2,.26,1);
 beam(0,3.9,3.24,6.85,.28,.3);
 // Timber upper storeys have a genuine opening above the stair flight.
 const extra=b.loft?stair.rise:0;
 const roofGroup=group(shell,0,extra,0);
 if(b.loft){
  const h=stair.rise,edge=stair.edge;
  const plaster=tiled(6,4,limewash,kind==='inn'?0xffeed5:0xf3e8dd);
  for(const s of [-1,1]){
   box(shell,s*3.07,h+1.93,0,.26,h,6.4,plaster);
   box(shell,0,h+1.93,s*3.07,6.4,h,.26,plaster);
   for(const a of [-3.12,-1.1,1.1,3.12])beam(a,h+1.93,s*3.24,.17,h,.18);
   for(const y of [h+.12,h+3.79]){
    beam(0,y,s*3.24,6.6,.24,.18);
    beam(s*3.24,y,0,.18,.24,6.48)
   }
   for(const z0 of [-3,-1,1,3])beam(s*3.24,h+1.93,z0,.16,h,.2);
   for(const a of [-2.05,2.05]){
    picture(shell,2,a,h+1.95,3.35,2.04,2.36);
    picture(shell,2,3.36*s,h+1.95,a,1.94,2.36,s*PI/2);
   }
   beam(0,h+1.93,s*3.25,.15,4.27,.17,s*.51);
   picture(shell,2,s*1.65,h+1.93,-3.36,2.2,2.23,PI)
  }
  // The open stairwell lies on the right as you enter. The landing
  // connects to the bedroom across the back, past the end of the rail.
  const deck=(a,d,w,l)=>box(shell,a,h-.09,d,w,.18,l,tiled(w,l,boards,0xbb9273));
  deck((-3.2+edge)/2,0,3.2+edge,6.4);
  deck((3.2+edge)/2,(-3.2+stair.head)/2,3.2-edge,3.2+stair.head);
  deck((3.2+edge)/2,(3.2+stair.foot)/2,3.2-edge,3.2-stair.foot);
  box(shell,0,h+3.87,0,6.4,.18,6.4,tiled(6,6,boards,0x604034));
 }else box(shell,0,3.91,0,6.4,.22,6.4,tiled(6,6,boards,0x614439));

 box(shell,0,.021,0,6.4,.058,6.4,tiled(6,6,boards,0xcfa77e));
 box(shell,0,.022,3.48,2.1,.065,.61,steel);
 // Gable with half timbering and a small illuminated attic window.
 const roofBeam=(a,y,c,w,h,d,angle=0)=>box(roofGroup,a,y,c,w,h,d,oak,angle);
 for(const s of [-1,1]){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([-3.28,3.92,s*3.16,3.28,3.92,s*3.16,0,6.09,s*3.16],3));
  geo.computeVertexNormals();
  mesh(roofGroup,geo,new T.MeshLambertMaterial({color:0xd1ac76,side:T.DoubleSide}),0,0,0);
  roofBeam(s*1.62,4.43,3.22,.18,1.13,.14);
  roofBeam(s*1.6,4.94,3.23,3.97,.2,.17,-s*.57);
  roofBeam(s*.68,4.81,3.21,.15,1.62,.14)
 }
 gable(roofGroup,4.91,7.42,7.56);
 box(roofGroup,2.23,5,-.95,.8,2.9,.82,steel);
 box(roofGroup,2.23,6.5,-.95,1.02,.23,1.04,steel);
 if(merchant===undefined)windowPane(roofGroup,0,4.83,3.26,.52);
 for(const s of [-1,1]){
  for(const c of [-1.92,1.92])box(shell,s*3.25,1.98,c,.16,3.88,.17,oak);
  for(const y of [.36,3.73])beam(s*3.24,y,0,.18,.24,6.5);
  const attic=group(roofGroup,2.4*s,4.65,1.15);attic.rotation.y=s*PI/2;
  box(attic,0,0,0,1.26,1.22,1.42,oak);
  gable(attic,.64,1.62,1.78);
  sprite(attic,'autumn',6,0,0,.73,1.52,1.24,0xffffff,true);
 }
 if(merchant===undefined)sprite(shell,'autumn',7,2.79,1.66,3.43,1.32,3.78,0xffffff,true);
 mesh(shell,new T.PlaneGeometry(3.22,.62),nameBoard(title),0,3.45,3.44);
 if(merchant!==undefined){
  // A projecting enamel guild sign is visible from either end of the street.
  fixed(shell,merchant,-2.98,3.12,4.01,1.63,1.63,-PI/2);
  fixed(shell,merchant,0,4.82,3.53,1.42,1.42);
 }
 W.lamp(x+face*1.1,2.35,z+face*3.58);
 glow(0,2.56,-.95);
 // A patterned runner, beams, and recessed windows on the interior walls.
 box(room,0,.061,1.12,2,.018,3.95,color);
 for(const s of [-1,1]){
  box(room,s*.88,.073,1.12,.061,.012,3.95,gold);
  box(room,s*.76,.073,1.12,.021,.012,3.95,cream);
  for(let j=0;j<7;j++)box(room,s*.58,.074,-.5+j*.54,.105,.01,.105,gold,0,PI/4);
  if(b.loft&&s>0)continue;
  for(let k=-2;k<=2;k+=2)box(room,2.91*s,1.94,k,.2,3.8,.2,oak);
  box(room,2.9*s,1,0,.13,.16,6,oak);
  const win=group(room,s*2.86,0,1.32);win.rotation.y=-s*PI/2;
  windowPane(win,0,2.03,0,.66)
 }
 for(let k=-2;k<=2;k+=2)box(room,b.loft?-1:0,3.58,k,b.loft?4:6,.22,.24,oak);
 function candle(a,y,c){
  cyl(room,a,y+.15,c,.064,.071,.3,cream);
  gem(room,a,y+.38,c,.05,.11,.05,fire);
  halo(room,a,y+.39,c,1.13,0xff8824,.62)
 }
 function hearth(){
  box(room,0,1.55,-2.79,2.25,3.1,.26,steel);
  if(kind==='bakery')picture(room,7,0,1.18,-2.59,2.38,2.35);
  else fixed(room,6,0,1.07,-2.59,2.16,2.14);
  halo(room,0,.64,-2.34,2.3,0xff6615,.56);
  block(0,-2.65,2.3,.68,0);glow(0,.84,-2.1)
 }
 function books(a,c,w){
  box(room,a,1.2,c,w,2.4,.4,oak);
  for(let row=0;row<4;row++){
   const y=.21+.53*row;
   box(room,a,y,c+.19,w,.076,.23,oak);
   for(let i=0;i<Math.floor(w/.145)-1;i++){
    const h=.24+((i*3+row)%5)*.047;
    box(room,a-w/2+.14+.145*i,y+.04+h*.5,c+.2,.116,h,.14,[0x8c3030,0x3b4472,0xb48738,0x35604b,0x563240][(i+row*3)%5])
   }
  }
  block(a,c,w,.65,0)
 }
 function stairs(){
  const {rise:h,steps,edge,foot,head}=stair;
  const run=foot-head,dx=run/steps,dy=h/steps;
  const width=2.94-edge,mid=edge+width/2;
  block(edge,(head+foot)/2,.13,run);
  block(mid,foot,width,.1,1);
  // Panel the closed space below the landing.
  box(room,edge,1.8,-2.28,.12,3.6,1.32,oak);
  block(edge,-2.28,.12,1.32,0);
  for(let i=0;i<steps;i++){
   const c=foot-(i+.5)*dx,y=dy*(i+.5);
   box(room,mid,y/2,c,width,y,dx+.006,oak);
   box(room,mid,y,c,width+.05,.06,dx+.026,tiled(2,.35,boards,0xd1ae84));
   box(room,mid,y-.02,c+dx*.5,width,.038,.04,0xa78557);
   if(i%2===0){
    box(room,edge,y+.42,c,.085,.95,.085,oak);
    box(room,edge,h+.47,c,.08,.94,.08,oak)
   }
  }
  line(room,[edge,.95,foot],[edge,h+.95,head],.065,oak);
  for(const c of [head,foot]){
   box(room,edge,h+.5,c,.16,1.06,.16,oak);
   gem(room,edge,h+1.08,c,.13,.16,.13,gold)
  }
  box(room,edge,h+.94,.05,.15,.12,run,oak);
  box(room,mid,h+.94,foot,width,.12,.14,oak);
  for(const a of [1.51,1.89,2.27,2.65])box(room,a,h+.46,foot,.078,.93,.078,oak);
  box(room,edge,.52,foot,.18,1.04,.18,oak);
  gem(room,edge,1.12,foot,.13,.17,.13,gold);
  picture(room,1,2.77,h+.35,0,1.32,1.88,-PI/2);
  picture(room,6,-.07,h+1.93,-2.82,1.7,1.38);
  picture(room,2,-1.5,h+1.93,2.84,2.3,2.6,PI);
  picture(room,kind==='study'?0:5,-2.75,h+1,1.42,1.84,2.04,PI/2);
  block(-2.59,1.45,.65,1.92,1);
  box(room,-.18,h+.023,-.05,1.72,.037,4.98,color);
  for(const a of [-.94,.58])box(room,a,h+.045,-.05,.041,.015,4.9,gold);
  picture(room,2,1.97,h+1.87,-2.84,1.86,2.06);
  glow(0,h+2.34,-1.5);glow(2,3.19,.48)
 }
 function bed(y){
  const a=-1.96;
  block(a,-1.2,1.49,2.8,y?1:0);
  box(room,a,y+.34,-1.22,1.5,.48,2.75,oak);
  box(room,a,y+.66,-1.22,1.39,.24,2.63,cream);
  box(room,a,y+.78,-.81,1.44,.16,1.85,color);
  box(room,a,y+.85,-2.12,1.12,.19,.54,cream);
  for(const c of [-1.59,-1.5,-.09])box(room,a,y+.87,c,1.45,.023,.033,gold);
  for(const c of [-2.61,.17]){
   const high=c<0?1.37:.89;
   box(room,a,y+high-.19,c,1.45,.39,.1,oak);
   for(const s of [-1,1]){
    box(room,a+s*.71,y+high*.5,c,.115,high,.12,oak);
    gem(room,a+s*.71,y+high+.03,c,.096,.119,.096,gold)
   }
  }
  picture(room,1,a,y+2.31,-2.84,1.57,1.76);
  box(room,-.81,y+.4,-2.38,.58,.77,.72,oak);block(-.81,-2.38,.58,.72,y?1:0);
  candle(-.81,y+.8,-2.38);
  sleepingBed(W,b,y+elevation(b.x,b.z))
 }
 if(b.loft){stairs();bed(stair.rise)}
 else if(!publicHouse)bed(0);
 if(merchant!==undefined){
  const id=merchant;
  if(id===1){
   const {a,c}=cauldron;
   block(a,c,1.43,1.43);
   const pot=group(room,a,0,c);
   // A cast iron kettle over coals, with a hammered rim and brass handles.
   cyl(pot,0,.15,0,.74,.79,.22,steel,16);
   cyl(pot,0,.265,0,.60,.60,.04,bright(0xdb4120),16);
   for(let i=0;i<14;i++){
    const t=i*TAU/14;
    gem(pot,.49*sin(t),.33,.49*cos(t),.115,.14+.07*cos(4*t),.12,i%2?light:bright(0xff6b17));
    if(i%2===0)cyl(pot,.52*sin(t),.42,.52*cos(t),.065,.09,.34,iron)
   }
   halo(pot,0,.34,0,1.93,0xff6c16,.6);
   cyl(pot,0,.605,0,.64,.40,.32,0x292235,16);
   cyl(pot,0,.91,0,.535,.64,.31,0x38324a,16);
   cyl(pot,0,1.085,0,.59,.535,.065,iron,16);
   for(const [y,r] of [[.76,.64],[1.12,.58]])hoop(pot,0,y,0,r,.032,gold,16).rotation.x=PI/2;
   for(const s of [-1,1]){
    hoop(pot,.63*s,.92,0,.14,.034,gold,12);
    gem(pot,.59*s,.94,0,.08,.08,.08,gold)
   }
   cyl(pot,0,1.124,0,.54,.54,.01,bright(0x159baa),20);
   halo(pot,0,1.16,0,1.68,0x51ffed,.53);
   // Attach animated bubbles after batching so each can rise independently.
   W.kettle={room,a,c}
  }
  // Leave an aisle on the right for the shopkeeper.
  block(-.65,-1.24,4.58,.96);
  box(room,-.65,.51,-1.24,4.48,1,.74,oak);
  box(room,-.65,1.05,-1.24,4.58,.14,.96,oak);
  for(const y of [.18,.93])box(room,-.65,y,-.845,4.48,.055,.054,gold);
  box(room,0,.56,-.82,1.45,.87,.05,color);
  fixed(room,id,0,.59,-.78,.85,.8);
  // The half-length portrait ends behind the counter, even when viewed at an angle.
  W.traders[id]=sprite(room,'stall',3+id,0,1.565,-1.86,1.44,1.44);
  for(const s of [-1,1]){
   fixed(room,3+id,s*1.84,1.97,-2.86,2.07,2.14);
   fixed(room,3+id,s*2.85,1.97,-.96,1.78,1.88,-s*PI/2);
   candle(s*1.38,1.12,-1.07);
   if(s<0)for(let i=0;i<3;i++){
    const a=s*(1.87+i*.3),h=.27+i*.08;
    if(id===1){
     const col=[0x1a7c9f,0xba2150,0x8863bc][i];
     cyl(room,a,1.12+h/2,-1.21,.08,.137,h,col);
     cyl(room,a,1.16+h,-1.21,.041,.045,.1,gold)
    }else cyl(room,a,1.15+.042*i,-1.26,.156,.16,.086+i*.08,i===1?gold:iron)
   }
  }
  box(room,0,2.84,-2.87,.96,1.76,.054,color);
  fixed(room,id,0,2.77,-2.79,1,1.02)
 }else if(kind==='library'){
  books(0,-2.61,5.6);
  box(room,0,.9,-1,3.8,.16,1.1,oak);block(0,-1,3.8,1.15);
  for(const s of [-1,1]){
   box(room,s*1.68,.47,-1,.14,.93,1,oak);candle(s*1.34,.98,-1);
   box(room,s*.27,1.06,-.93,.57,.08,.7,cream,s*.16)
  }
 }else{
  if(b.loft){
   hearth();
   if(kind==='study'||kind==='lodging')books(-2,-2.58,1.64);
   else picture(room,kind==='mill'||kind==='bakery'?4:3,-2.06,1.18,-2.78,1.78,2.25);
   if(kind==='study'){
    picture(room,5,-2.7,1,-.53,2.05,2,PI/2);
    block(-2.46,-.53,.78,2.12,0)
   }else{
    bench(room,-2.04,-1.04,1.35);block(-2.04,-1.04,1.35,.66,0);
    cyl(room,-2.04,.86,.33,.7,.7,.11,oak,16);
    cyl(room,-2.04,.44,.33,.16,.22,.88,oak);
    candle(-2.04,.92,title===inn?-.19:.33);block(-2.04,.33,1.4,1.4,0)
   }
   picture(room,kind==='mill'?4:8,-2.81,.75,1.88,1.39,1.44,PI/2)
  }else{
   const art=kind==='bakery'?7:kind==='study'?5:6;
   picture(room,art,1.42,1.19,-2.79,2.35,2.31);
   picture(room,kind==='bakery'?4:kind==='study'?0:3,2.79,1.24,.04,2.15,2.48,-PI/2);
   block(2.56,.04,.68,2.24);
   if(kind==='home'){
    box(room,1.53,.82,-2.17,1.74,.13,.92,oak);block(1.53,-2.17,1.74,.92);
    for(const s of [-1,1])box(room,1.53+s*.71,.46,-2.17,.15,.8,.64,oak);
    candle(1.89,.9,-2.17)
   }
   picture(room,8,2.74,.78,1.94,1.5,1.51,-PI/2)
  }
 }
 if(title==='The Heron Inn'){
  const guest=W.innGuest=group(room,-1.95,.02,1.58);
  sprite(guest,'folk',20,0,.89,0,1.91,1.91);
  shade(guest,0,0,1.25,.76)
 }
 if(title==='Wax House'){
  const vigil=W.waxVigil=group(room,1.39,.89,-2.32);
  const cast=W.waxCast=group(room,1.39,.90,-2.17);
  for(const side of [-1,1]){
   taper(vigil,.39*side,0,0,.47);
   taper(vigil,.13*side,0,.25,.26);
   box(cast,side*.36,.014,.04,.28,.06,.63,cream);
   for(let i=-2;i<=2;i++)box(cast,side*.36,.049,.04+i*.1,.17,.013,.029,0x572920)
  }
 }
 if(title==='Barley Mill'){
  const hatch=group(room,0,.103,-1.37);
  box(hatch,0,0,0,1.6,.067,1.42,tiled(2,2,boards,0x754530));
  for(const side of [-1,1]){
   box(hatch,.68*side,.049,0,.132,.044,1.42,iron);
   for(const a of [-1,1])cyl(hatch,side*.68,.08,.55*a,.043,.043,.02,gold)
  }
  hoop(hatch,0,.084,-.34,.124,.027,gold).rotation.x=PI/2;
  for(let j=-2;j<=2;j++)box(hatch,.095*j,.05,.163,.047,.018,.61,gold,0,-j*.14)
 }
 if(title===inn){
  // Shipping desk on the left of the stair opening.
  const openBook=group(room,-1.96,.92,.45);openBook.rotation.y=PI/2;
  box(openBook,0,.028,0,.75,.056,.59,tiled(1,1,boards,0x9c4935));
  for(const side of [-1,1]){
   box(openBook,side*.172,.082,0,.338,.056,.53,tiled(.5,.7,limewash,0xbca788));
   for(let j=0;j<9;j++){
    if(side>0&&j>4)break;
    const length=.204+.047*Math.sin(j*3.1+side*2.8);
    box(openBook,side*.172,.114,j*.046-.202,length,.006,.012,0x44251a)
   }
  }
  cyl(openBook,.165,.119,.14,.063,.068,.022,0x991f22,12);
  fixed(room,4,-2.05,2.08,-2.72,1.38,1.4)
 }
 batch(room);
 if(merchant===1){
  const k=W.kettle;
  k.bubbles=Array.from({length:16},(_,i)=>gem(room,k.a,1.14,k.c,.04,.04,.04,i%3?cyan:bright(0xd3fff7)))
 }
}


function outerLowmere(W){
 W.interiors=[];W.beds=new Map();W.doors=[];W.traders=[];
 buildings.forEach(b=>townHouse(W,b));
 const {base:g,wall,lamp}=W;
 landscape((geo,x,z,size)=>mesh(g,geo,tiled(size,size,grass,z< -216?0x849ba3:0x93b29c),x,0,z));
 // Gate arches and facing streets share the same centrelines.
 for(const side of [-1,1]){
  const zGate=side<0?limits.north:limits.south;
  for(const [a,b] of [[limits.north,0],[6,limits.south]])wall(side*46,(a+b)/2,1,b-a,1.7);
  for(const [a,b] of [[-46,side*8-3],[side*8+3,46]])wall((a+b)/2,zGate,b-a,1,1.7);
  for(const eastWest of [false,true]){
   const x=eastWest?side*46:side*8,z=eastWest?3:zGate;
   const gate=group(g,x,0,z);
   if(eastWest)gate.rotation.y=PI/2;
   arch(gate,0,4.4,0,3,.55);
   const destination=eastWest?(side<0?'Ashen Graves':'Eastwatch'):(side<0?'Briar Abbey':'Candle Farm');
   box(gate,0,4.32,0,6.2,.22,.32,oak);
   box(gate,0,3.96,0,3.94,.8,.2,oak);
   for(const facing of [-1,1]){
    const word=facing===side?'Lowmere':destination;
    mesh(gate,new T.PlaneGeometry(3.88,.74),nameBoard(word),0,3.96,facing*.115).rotation.y=facing<0?PI:0
   }
   for(const i of [-1,1]){
    post(gate,i*3,0,4.4,.68);
    const px=x+(eastWest?0:i*3),pz=z+(eastWest?i*3:0);
    wall(px,pz,1.1,1.1,0);
    lamp(px,2.6,pz,true);
    cyl(g,px,4.68,pz,.1,.75,1.24,tiled(2,2,boards,0x706581),4).rotation.y=PI/4
   }
  }
  for(let i=-40;i<=40;i+=8){
   if(Math.abs(i-side*8)>4)post(g,i,zGate,2.35,.56);
   if(Math.abs(i-3)>4&&i>-34)post(g,side*46,i,2.35,.56)
  }
 }
 if(cinematic)for(const x of [-2.59,2.59])for(const z of [3.6,15.1])lamp(x,2.02,z,true);
 W.paved=[];
 function road(x,z,w,d,y=0){
  W.paved.push([x,z,w,d]);
  box(g,x,-.058+y,z,w,.126,d,tiled(w*.78,d*.78,setts,0xbdccdc))
 }
 function oakTree(x,z,h=8){
  sprite(g,'autumn',x*z>0?0:1,x,.465*h,z,h,h);
  shade(g,x,z,h*.72);wall(x,z,1.1,1.08,0)
 }
 streets.forEach(([x,z,w,d],i)=>road(x,z,w,d,.0007*i));
 for(const side of [-1,1]){
  for(const [x,z] of [[17,5.6],[21.6,8],[21.6,14],[17,18.5],[10.5,19],[30,18.4],[24,-5.8],[33,6.5],
   [36.4,-19.5],[36.4,-7],[41.6,6],[41.6,19],[36.4,31.6],[29,36.2],[18,36.2],[4,36.2],[16,-24.3],[18,-24.3],[28,-24.3],[27.4,-10]]){
   if(!buildingAt(side*x,z,.36))lamp(side*x,2.18,z,true)
  }
  for(const [x,z] of [[4,25.3],[17.1,31.4],[36,17],[42.7,-25],[42.7,-11],[42.7,12],[42.7,27],[42.7,40],[7,14.8],[6,38.6],[29.4,-10.5]]){
   if(!buildingAt(side*x,z,.6))oakTree(side*x,z,6+rnd()*3);else rnd()
  }
  for(const [x,z] of [[4.9,23.4],[42,6.8],[42,17.2],[42,-19.2]]){
   if(side<0&&z===23.4)continue;
   bench(g,side*x,z,2.6);wall(side*x,z,2.6,.62,0,null,1.12)
  }
  // Kitchen gardens, fruit trees and a green between the residential lanes.
  for(const x of [7,12,16]){
   const a=side*x;
   box(g,a,.19,16.1,2.75,.38,1.27,oak);wall(a,16.1,2.75,1.27,0,null,.39);
   for(let j=0;j<7;j++)sprite(g,'prop',1,a-1.12+.37*j,.71,16.1+.21*sin(j),.88,.94,side>0?0xd49e9c:0xc693ff)
  }
  for(let i=0;i<135;i++){
   const x=side*(5+rnd()*39),z=rnd()*74-31;
   if(Math.abs(x)<18&&z<18||Math.abs(x)>18&&Math.abs(z-3)<6||Math.abs(x+26)<10&&z<0)continue;
   if(buildingAt(x,z,1.7)||W.paved.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.4&&Math.abs(z-b)<d/2+.4))continue;
   sprite(g,'prop',1,x,.22,z,.96,.67,0x8da68b)
  }
 }
 for(const b of buildings){
  const door=b.z+b.face*3.2,street=streetZ(b);
  road(b.x,(door+street)/2,2.32,Math.abs(street-door),.021)
 }
 fountain(g);wall(26,3,3.52,3.52,0);shade(g,26,3,6.45);
 halo(g,26,1.25,3.76,5,0x55cbff,.36);
 for(const x of [26.6,30.5]){
  oakTree(x,-1.8,8.6);
  bench(g,x,7.13,3.55);wall(x,7.13,3.55,.62,0,null,1.15)
 }
 for(const [x,z,h] of [[-13.74,-10.47,9.5],[-6.4,7.2,9],[5.9,8.4,7.3],[17.4,-14.9,9.4],[25.9,-11.8,6.8],[-21.6,-13.5,11],[-28.5,9,9],[18.6,13.3,6.8]])oakTree(x,z,h);
 cathedralSquare(W);
 // Stagger the canopies along the northern rampart.
 for(const x of [-41,-36,-31,-26,-21,-15,-2,4,16,23,28,36,41]){
  oakTree(x,-32.71,8.1+3.1*cos(x*1.25))
 }
 // Smoke above occupied hearths, visible above the roof lines.
 W.smoke=[];
 for(const b of buildings.filter(b=>b.loft||b.kind==='bakery'||b.merchant===0)){
  const x=b.x+2.23*b.face,z=b.z-.95*b.face,y=(b.loft?stair.rise:0)+6.58;
  for(let i=0;i<5;i++){
   const puff=new T.Sprite(new T.SpriteMaterial({map:haze,color:0xc6c6ca,transparent:true,depthWrite:false}));
   W.scene.add(puff);W.smoke.push({x,y,z,puff,offset:i/5+Math.abs(x*.171)})
  }
 }
 // South belfry and festival pennants.
 belfry(g);wall(0,27.6,3.5,2,0);shade(g,0,27.6,7);
 for(let x of [-1.94,2.5])lamp(x,2.32,26,true);
 for(const [cx,z] of [[26,4.9],[-26,5.9],[0,19.2]]){
  for(const side of [-1,1])box(g,cx+side*6,2.36,z,.15,4.72,.15,oak);
  for(let i=0;i<20;i++){
   const x=cx-5.7+i*.6,y=4.6-.76*sin(PI*(i+.5)/20);
   box(g,x,y,z,.64,.04,.04,oak);
   if(i%2===0)continue;
   const color=pick([0xb12840,0x21538a,0xd59437]);
   box(g,x,y-.34,z,.46,.66,.052,color);
   box(g,x,y-.66,z,.326,.326,.05,color,PI/4);
   box(g,x,y-.39,z,.143,.143,.062,gold,PI/4)
  }
 }
}
export function village(){
 const W=world(false),{scene,base:g,wall,lamp}=W;
 skyDome(W);
 outerLowmere(W);
 // A continuous path keeps the cobble joints aligned across the bend.

 for(let i of [-1,1]){

  for(let j=0;j<30;j++){
   const z=-7.6+j*.81;
   if(z<6)continue;
   box(g,i*(2.45+rnd()*.16),.027,z,.29,.124,.77,tiled(.56,1.04,stone),0,.05*rnd());
   if(j%2===0)sprite(g,'prop',1,i*(2.77+rnd()*.42),.135,z,.71,.47,0x8ba2b3)
  }
 }
 for(let i=0;i<260;i++){
  const x=rnd()*35-17.5,z=rnd()*36-19;
  if(W.paved.some(([a,b,w,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)||Math.abs(x)<3||Math.abs(z+1)<1.9||(Math.abs(x)<5.4&&z<-7))continue;
  const size=.29+rnd()*.84;const tint=pick([0x899ab2,0x88a6ac,0x90a394]);
  if(!buildingAt(x,z,.4)&&!(Math.abs(x)<7.4&&z< -7))sprite(g,'prop',1,x,size*.24,z,size,size*.72,tint)
 }
 for(let x of [-1,1]){
 for(let z of [8,11,14,17]){box(g,x*3.45,.62,z,.19,1.24,.19,oak);if(z!==17)for(let y of [.4,.98])box(g,x*3.45,y,z+1.5,.16,.13,3,oak)}
 wall(x*3.45,12.5,.16,9,0,null,1.05);lamp(x*3.45,2,8,true);

 }

 const wheel=group(scene,-29.94,2.16,-2.82);W.wheel=wheel;
 for(let z of [-.36,.36])for(let r of [1.7,1.88])hoop(wheel,0,0,z,r,.12,oak,20);
 for(let i=0;i<16;i++){
 let a=TAU*i/16;box(wheel,sin(a)*1.86,cos(a)*1.86,0,.16,.44,1.06,oak,-a);
 if(i%2===0)box(wheel,sin(a)*.88,cos(a)*.88,0,.18,1.8,.22,oak,-a)
 }
 cyl(wheel,0,0,0,.38,.38,1.5,iron).rotation.x=PI/2;batch(wheel);
 wall(-29.94,-2.82,3.93,.92,0);lamp(-28.22,2,-3.4,true);
 box(g,-29.5,.01,-1.95,4,.06,2.1,0x372622);
 // Raised hatch leaves and a glowing stairwell by the wheel.
 for(let side of [-1,1]){
  box(g,-29.5+side*1.94,.59,-1.95,.13,1.24,2.1,oak,side*.21);
  for(let z of [-2.65,-1.25])box(g,-29.5+side*1.94,.59,z,.17,1.26,.1,iron,side*.21)
 }
 box(g,-29.5,.063,-1.95,3.66,.07,2.08,0x0b0911);
 for(let j=0;j<5;j++)box(g,-29.5,.106,-1.12-j*.32,3.5-j*.19,.015,.22,0x795939-j*0x18110a);
 halo(g,-29.5,.36,-1.95,3.54,0xff9b34,.48);
 // Stone-lined overflow tunnel
 wall(33,-10,7,2,4);box(g,33,1.25,-8.94,3,2.5,.25,0x090a11);
 cyl(g,33,2.25,-8.9,1.5,1.5,.29,0x090a11,20).rotation.x=PI/2;
 arch(g,33,2.15,-8.68,1.65,.5);for(let i of [-1,1])post(g,33+i*1.62,-8.7,2.3,.29);
 lamp(30.8,1.9,-8.25,true);box(g,33,.022,-5.8,2.7,.05,6,0x245768);
 for(let i=0;i<50;i++)box(g,32+rnd()*2,.05,-8+rnd()*5,.15+.32*rnd(),.016,.04,0x5c939c);
 buildCathedral(W);
 // Well and wayside lantern
 villageWell(g);
 shade(g,-4.85,-1.68,4.2);wall(-4.85,-1.68,2.38,2.38,0);
 lamp(-6.18,1.98,-2.7,true);
 const herbs=group(scene);
 // The harvestable herbs stay anchored to their stems from every angle.
 const leaves=sprite(herbs,'quest',2,0,.57,0,1.35,1.35,0xffffff,true);
 const cross=leaves.clone();cross.rotation.y=PI/2;herbs.add(cross);
 // Keep scenery placement stable after removing the old glowing particles.
 for(let j=0;j<36;j++)rnd();
 W.patches=Array.from({length:population},(_,i)=>{
  const bloom=i?herbs.clone():herbs;
  if(i)scene.add(bloom);
  bloom.visible=false;return bloom
 });
 for(let i=0;i<45;i++){
 const x=(rnd()>.5?1:-1)*(2.1+rnd()*1.06),z=rnd()*9+7;
 gem(g,x,.034,z,.08+rnd()*.17,.07,.1+rnd()*.14,0x474945)
 }
 W.nell=person(scene,-2.1,1,0x468689,true);W.tomas=person(scene,0,-15.1,0x884438,false);
 W.nell.rotation.y=.3;W.tomas.scale.y=.78;
 
 shade(W.nell,0,0,1.5);wall(-2.1,1,.6,.54,0);W.nellWall=W.walls.at(-1);
 W.tomas.position.y+=dais;shade(W.tomas,0,0,2);wall(0,-15.1,.6,.54,0);
 W.ward=seal(scene,0,-15.1,1.39);W.trap=seal(scene,0,-9.28,1.34);
 W.trap.position.y+=dais;W.ward.position.y+=dais;
 W.trap.visible=W.ward.visible=false;
 W.returned=group(scene);for(let x of [-1,1]){
  // Lanterns relight on the road as the settlement recovers.
  for(let z of [4,10,14]){
   sprite(W.returned,'prop',2,x*3.3,1.72,z,.98);
   halo(W.returned,x*3.22,1.69,z,2.32,0xffa741,.81);
   box(W.returned,x*3.3+.207,.71,z,.127,1.38,.127,oak)
  }
 }
 for(let x of [-1,1]){hoop(W.returned,x*.97,.68,14,.68,.1,oak).rotation.y=PI/2;box(W.returned,x*.88,1.19,14,.14,.84,2.95,oak)}
 box(W.returned,0,.82,14,1.8,.25,3,oak);for(let i=0;i<5;i++)gem(W.returned,rnd()-.5,1.3,13+rnd()*2,.53,.67,.43,cream,1);
 populate(W,shade);
 countryside(W);encounters(W,defenders);questSites(W);
 // Most frames only query a handful of walls. Include a margin for
 // the cleric's radius, and keep the actual wall arrays for changing gates.
 W.blocks=new Map();
 for(const bounds of W.walls){
  const [l,r,n,s]=bounds;
  for(let i=Math.floor((l-1)/8);i<=Math.floor((r+1)/8);i++)
   for(let j=Math.floor((n-1)/8);j<=Math.floor((s+1)/8);j++){
    const key=i*1024+j;
    if(!W.blocks.has(key))W.blocks.set(key,[]);
    W.blocks.get(key).push(bounds)
   }
 }
 W.tints=new Map();
 scene.traverse(o=>{
  const mat=o.material;
  if(mat?.userData.outdoor&&!W.tints.has(mat))W.tints.set(mat,mat.color.clone())
 });
 batch(g);
 // Fixed scenery already has its final transform. Keep animated objects,
 // doors and moving residents on the scene so their transforms stay live.
 g.updateWorldMatrix(true,true);
 g.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false});
 return W
}
// Pixel glyphs share the sprites' depth test, so walls hide the signs too.
function signMaterial(question){
 const c=document.createElement('canvas');c.width=18;c.height=24;
 const g=c.getContext('2d'),pixels=[];
 const rows=question?[
  '  ######  ',' ######## ','###    ###','###    ###','       ###','      ####','     #### ','    ####  ','   ####   ','   ###    ','   ###    '
 ]:['  ######  ','  ######  ','  ######  ','  ######  ','  ######  ','  ######  ','   ####   ','   ####   ','   ####   ','   ####   ','    ##    '];
 rows.push('','', '    ##    ','   ####   ','   ####   ','    ##    ');
 rows.forEach((row,y)=>[...row].forEach((p,x)=>{if(p==='#')pixels.push([x+4,y+3])}));
 for(const [x,y] of pixels){g.fillStyle='#351706';g.fillRect(x-1,y-1,3,4)}
 for(const [x,y] of pixels){
  g.fillStyle=y<5?'#ffffc2':x<8?'#ffed65':x<10?'#ffca21':'#f3980b';
  g.fillRect(x,y,1,1)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.magFilter=map.minFilter=T.NearestFilter;
 return new T.SpriteMaterial({map,transparent:true,depthWrite:false,alphaTest:.5})
}
function questSites(W){
 const {scene}=W,old=seed;
 const [x,z]=widow;
 const ada=group(scene,x,0,z);
 sprite(ada,'quest',1,0,.94,0,1.94);shade(ada,0,0,1.2);
 // Two lamps for the households on watch. The flame colour records the outcome.
 const [wx,wz]=watchSite;
 W.watch=group(scene,wx,dais,wz);
 // A small handbell hangs under a brass arch at the left end of the altar.
 const stand=group(scene,-1.01,dais+1.15,-17.04);
 for(const side of [-1,1]){
  cyl(stand,side*.4,.4,0,.022,.049,.8,tiled(1,1,bronze));
  gem(stand,side*.4,.81,0,.076,.11,.076,gold)
 }
 box(stand,0,.8,0,.85,.064,.055,tiled(1,.3,bronze));
 W.answerBell=group(stand,0,.78,0);bell(W.answerBell,.64).position.y=-.325;
 W.answerGlow=halo(stand,0,.42,0,1.45,0xffd078,.33);
 W.lampsOfMercy=[];
 for(const side of [-1,1]){
  const h=side<0?.79:1.08,x=.245*side;
  cyl(W.watch,x,.09,0,.17,.21,.18,tiled(1,1,limestone));
  cyl(W.watch,x,h/2,0,.055,.105,h,tiled(2,2,bronze));
  cyl(W.watch,x,h,0,.2,.08,.15,tiled(2,2,bronze));
  hoop(W.watch,x,h+.08,0,.20,.018,gold).rotation.x=PI/2;
  const flame=group(W.watch,x,h+.22,0);
  gem(flame,0,0,0,.074,.17,.074,bright(0xfff6d5),1);
  const glow=halo(flame,0,0,0,1.38,0x58dcff,1);
  W.lampsOfMercy.push({flame,glow})
 }
 for(const f of W.folk.filter(f=>['Edric','Sera'].includes(f.name))){
  f.mist=group(f.body);f.mist.visible=false;
  halo(f.mist,0,1.1,.04,2.75,0x5bcaff,.54);
  for(let i=0;i<7;i++)halo(f.mist,.34*Math.sin(4*i),i*.29,.16,.18,0x9bffff,.91)
 }
 W.signs={offer:signMaterial(false),reward:signMaterial(true)};
 W.givers=Object.entries(quests).map(([key,q])=>{
  const folk=W.folk.find(f=>f.name===q.giver);
  if(folk)folk.givesQuest=true;
  const body=key==='herbs'?W.nell:key==='ferry'?ada:key==='vigil'?W.prior:folk.body;
  const sign=add(body,new T.Sprite(W.signs.offer),0,2.34,0);
  sign.visible=false;
  return {key,body,sign,folk}
 });
 halo(ada,0,1.25,0,1.4,0xffc05a,.48);
 W.satchel=group(scene,letter[0],.28,letter[1]);
 const bag=sprite(W.satchel,'quest',3,0,.38,0,1.02,1.02,0xffffff,true);
 bag.rotation.x=-.45;

 W.rests=graves.map(({plot:[x,z]})=>{
  const bones=group(scene,x,.47,z+.15),candle=group(scene,x,.4,z);
  for(const s of [-1,1]){
   line(bones,[-.38,.03,.34*s],[.38,.03,-.34*s],.052,cream);
   for(const t of [-1,1])gem(bones,.38*t,.03,-.34*s*t,.1,.085,.09,cream);
   cyl(candle,.35*s,.17,0,.07,.08,.34,cream);
   gem(candle,.35*s,.42,0,.06,.14,.06,fire)
  }
  halo(candle,0,.46,0,2.2,0xffb441,.75);
  halo(bones,0,.1,0,1.15,0x7ec4ff,.28);
  return {bones,candle}
 });
 W.chimes=bells.map(([x,z],i)=>{
  const frame=group(scene,x,elevation(x,z),z),size=1.78-i*.37;
  for(const s of [-1,1]){
   box(frame,s*1.17,1.44,0,.19,2.88,.22,oak);
   box(frame,s*1.17,.22,0,.42,.44,.54,steel);
   line(frame,[s*1.17,2,0],[s*.55,2.76,0],.105,oak)
  }
  box(frame,0,2.83,0,2.96,.23,.32,oak);
  const swing=group(frame,0,2.75,0);
  bell(swing,size).position.y=-size*.52;
  const glow=halo(frame,0,1.74,.05,3.8,0x66edff,.85);
  return {swing,glow,struck:-10}
 });
 seed=old
}
function person(scene,x,z,col,female){
 const g=group(scene,x,.045,z);
 if(female)sprite(g,'people',0,0,.905,0,1.91,1.91);
 else sprite(g,'people',1,.21,.72,0,1.76,1.72);
 return g
}
function seal(scene,x,z,r){
 let g=group(scene,x,.085,z);
 for(let n of [1,.8])hoop(g,0,0,0,n*r,.021,fire,48).rotation.x=PI/2;
 for(let i=0;i<16;i++){let a=TAU*i/16;box(g,r*.9*sin(a),0,r*.9*cos(a),.05,.02,.16,light,0,a);
 if(i%2===0)line(g,[r*.8*cos(a),0,r*.8*sin(a)],[r*.8*cos(a+PI*.75),0,r*.8*sin(a+PI*.75)],.012,light)}
 halo(g,0,.15,0,2,0xffab3c,.35);batch(g);return g
}
export function foe(scene,boss=false){
 const g=group(scene);
 const s=boss?2.56:1.93;
 const art=sprite(g,'people',boss?3:2,0,s*.47,0,s,s);
 art.material=art.material.clone();g.body=art;
 halo(g,0,boss?1.79:1.63,.04,boss?1.27:.56,0xfc3311,.37);
 return g
}
function wings(W,ripples){
 const {base:g,scene,wall,lamp}=W;
 function door(x,z,side=false){
  const a=group(g,x,0,z);if(side)a.rotation.y=PI/2;
  arch(a,0,3.18,0,1.98,.51);box(a,0,5.4,0,4.4,1.7,.84,tiled(4,2));
  for(let i of [-1,1]){
   post(a,i*2.02,0,3.24,.33);
   wall(x+(side?0:i*2),z+(side?i*2:0),.58,.58,0)
  }
 }
 function mural(x,z,id,size,angle=0){
  sprite(g,'depths',id,x,size*.438,z,size,size,0xffffff,true).rotation.y=angle
 }
 for(const s of [-1,1]){
  const X=n=>s*n;
  box(g,X(18),-.19,1,15,.37,34,tiled(15,34,paving,s<0?0xffb799:0x98bdda));
  box(g,X(18),6.45,1,15,.6,34,tiled(15,34,stone,0x7e776d));
  wall(X(25),1,.8,34);wall(X(17.7),-15.42,15,.84);wall(X(17.7),16,15,.85);
  for(const [a,b] of [[-16,-11],[-7,8],[12,18]])wall(X(10.4),(a+b)/2,.84,b-a);
  for(const z of [-9,10]){
   door(X(10.4),z,true);lamp(X(11.22),2.3,z+2.38);
   halo(g,X(10.64),2.36,z,4,s<0?0xff6815:0x359fff,.25)
  }
  for(const [z,x] of [[5.8,19],[-4.6,15]]){
   wall(X((10+x-2)/2),z,x-12,.84);wall(X((25+x+2)/2),z,23-x,.84);
   door(X(x),z);for(const k of [-1,1])lamp(X(x+2.36),2.16,z+k*.67)
  }
  for(const z of [-13,-6.8,-3,4,7.5,14]){
   post(g,X(24.49),z,6,.44);box(g,X(17.6),5.88,z,14,.52,.44,tiled(14,.55))
  }
  for(const z of [-10,1,10])lamp(X(24.1),2.23,z);
  for(const x of [13.5,22.5]){
   post(g,X(x),-11,6,.45);wall(X(x),-11,.87,.87,0);lamp(X(x),2.38,-10.41)
  }
  for(const x of [13,16.5,20,23]){
   sprite(g,'prop',3,X(x),3,-14.87,3.2,5,s<0?0xffc363:0x74caff,true);
   halo(g,X(x),3.2,-14.46,5,s<0?0xff941d:0x149fff,.67)
  }
  for(const x of [14,18,22]){
   box(g,X(x),.32,-7.13,1.92,.65,1.19,tiled(2,.7));box(g,X(x),.7,-7.13,2.06,.15,1.26,steel);
   wall(X(x),-7.13,2,1.26,0,iron,.78)
  }
  wall(6.25*s,-15.42,8.5,.84);wall(8*s,-22.3,.82,14.4);lamp(2.54*s,2.3,-14.68);
  for(let z of [-19,-25.5]){
   post(g,s*5,z,6,.59);wall(s*5,z,1,1,0);lamp(s*5,2.1,z+.67)
  }
  for(let x of [2.4,5.7])windowPane(g,s*x,3,-28.9,1.45)
 }
 mural(-24.31,10.6,4,5.85,PI/2);wall(-24,10.6,.95,4.8,0);
 halo(g,-23.45,1.51,10.6,6,0xff5612,.68);
 for(let z of [7.95,13.1])lamp(-23.15,1.74,z,true);
 for(let z of [8,12.65])mural(24.28,z,5,4.76,-PI/2);
 wall(24.3,10,.69,9.4,0);
 for(let x of [13.1,16.73,20.36,23.2])mural(x,15.34,5,4.02);
 mural(13.4,6.39,5,4.5);
 for(let i=0;i<12;i++){
  const x=-12.6-(i%4)*3.42,z=-2.8+Math.floor(i/4)*3.2;
  for(let j=0;j<5+i%5;j++)hoop(g,x,6-j*.34,z,.217,.044,iron,9).rotation.y=j%2*PI/2
 }
 for(let x of [-18,-21]){
  post(g,x,2,6,.45);wall(x,2,.84,.84,0);lamp(x,2.5,2.56)
 }
 box(g,17.7,.019,.6,13.69,.029,9.52,new T.MeshBasicMaterial({map:ripples,color:0x80d4ff}));
 for(let x of [14.8,20.4])for(let z of [-1.96,3.14]){
  post(g,x,z,6,.5);wall(x,z,.9,.9,0);halo(g,x,1.06,z+.53,3,0x3ef4ff,.62)
 }
 for(let j=0;j<8;j++)box(g,17.6,.05,-3.4+j*1.14,2.78,.08,1.06,tiled(3,1));
 wall(0,-29.46,16.8,1);door(0,-15.42);
 box(g,0,-.19,-22.75,16,.37,13.5,tiled(16,14,paving));
 box(g,0,6.45,-22.75,16,.6,13.5,tiled(16,14));
 W.vault=group(scene,0,0,-15.42);
 for(let i=-5;i<=5;i++)box(W.vault,i*.36,2.46,0,.115,4.92,.1,iron);
 for(let y of [.71,2.53])box(W.vault,0,y,0,4,.17,.18,gold);
 for(let s of [-1,1]){
  hoop(W.vault,s*.75,1.62,.12,.41,.065,s<0?fire:cyan);
  halo(W.vault,s*.75,1.62,.21,2.25,s<0?0xffb13a:0x52faff,.7)
 }
 seal(scene,0,-22.5,3.6);
 W.treasure=rooms.map(({x,z})=>{
  const chest=group(scene,x,0,z);
  strongbox(chest);
  chest.rotation.y=z<0?0:PI;
  halo(chest,0,1.12,0,2.74,0xffac37,.41);
  chest.spark=gem(chest,0,1.63,0,.083,.19,.083,fire);
  shade(g,x,z,2.64,1.5);wall(x,z,1.1,.75,0,iron,1.2);
  chest.collider=W.walls.at(-1);
  return chest
 });
}
export function dungeon(){
 const W=world(true),{scene,base:g,lamp,wall}=W;
 box(g,0,-.19,1,22,.37,34,tiled(24,36,paving,0xcdcedb));
 box(g,0,6.45,1,22,.6,34,tiled(22,34,stone,0x7e776d));
 for(let s of [-1,1]){
 wall(s*2.25,11,1.25,11.2);
 wall(s*4.2,6,3.4,1);wall(s*9.42,6,1.16,1);
 for(let z of [6.42,11.22]){
  post(g,s*6.02,z,3,.31);post(g,s*8.81,z,3,.31);
  arch(g,s*7.41,3,z,1.4,.38);
  box(g,s*7.41,5.35,z,3.44,2,.51,tiled(3.44,2))
 }
 for(let z of [-4,1.58]){
  const w=sprite(g,'prop',3,s*9.9,3.2,z,3.33,4.19,0xff874a,true);
  w.rotation.y=-s*PI/2;halo(g,s*9.67,3.1,z,4.26,0xfc6820,.56)
 }
 // side gates leave room for the player to dodge
 wall(s*5.6,12,2,1.3,2.25);
 lamp(s*4,2.22,6.61);lamp(s*9.7,2.2,12.5);
 for(let z of [-12,-6,0,5]){
 post(g,s*9.39,z,6,.55);lamp(s*8.9,2.8,z);
 box(g,s*6.1,5.92,z,7.8,.42,.54,tiled(6,1,stone,0xbab2a5));
 }
 for(let z of [-10,2.8]){
 post(g,s*5,z,5.9,.46);wall(s*5,z,.79,.79,0);lamp(s*5,2.72,z+.56);
 }
 for(let j=1;j<5;j++){let x=s*(1.2+j*1.5);
 box(g,x,2,-14.8,1.22,4,.18,0x141620);arch(g,x,4,-14.75,.69,.18);
 for(let v of [-.39,0,.39])box(g,x+v,2,-14.57,.08,4.26,.14,iron)
 }
 for(let j=0;j<21;j++){
 const x=s*(1.4+rnd()*8),z=-13+rnd()*16;
 box(g,x,.022,z,.22+rnd()*.37,.075,.27,tiled(.7,.4),rnd()*.15,rnd()*3)
 }
 for(let i=0;i<6;i++)box(g,s*6.5,.11+i*.105,14.5+i*.44,6.75,.22+i*.21,.5,tiled(6,.6));
 }
 wall(0,17.3,21,.72);
 // Cathedral stair passage
 for(let z of [-10,2.8])arch(g,0,1.09,z,5,.57);
 for(let z of [6,9,12,15])arch(g,0,2.73,z,1.91,.47);
 
 W.gate=group(scene);for(let i=-5;i<=5;i++)box(W.gate,i*.299,1.88,7.83,.07,3.74,.08,iron);
 lamp(1.29,2.3,6.87);
 // Casting channel
 box(g,0,.012,-5,19.94,.033,3,0x172129);
 for(let z of [-6.6,-3.4])box(g,0,.07,z,19.95,.14,.18,gold);
 const ripples=texture((ctx,n)=>{
 ctx.fillStyle='#12415a';ctx.fillRect(0,0,n,n);
 for(let i=0;i<540;i++){
  ctx.fillStyle=pick(['#24637a','#2b758a','#28618a','#155476','#123250','#20738d']);
  ctx.fillRect(rnd()*n,rnd()*n,rnd()*13+1,1+rnd()*2)
 }
 },64);ripples.magFilter=T.NearestFilter;ripples.repeat.set(5,2);
 W.ripples=ripples;W.water=group(scene);box(W.water,0,.063,-5,19.95,.072,3.05,new T.MeshBasicMaterial({map:ripples}));
 W.holy=group(scene);
 for(let i=0;i<120;i++)box(W.holy,rnd()*19-9.5,.113,-6.42+rnd()*2.8,.18+rnd()*.58,.022,.024,cyan);
 for(let x of [-6,-3,0,3,6])halo(W.holy,x,.22,-5,4.3,0x51dbff,.49);
 batch(W.holy);
 W.valve=group(scene,-7,1.28,-1);
 hoop(W.valve,0,0,0,.67,.082,0xbd632d);
 for(let i=0;i<4;i++)box(W.valve,0,0,0,.086,1.25,.08,gold,i*PI/4);
 cyl(W.valve,0,0,0,.19,.19,.39,iron).rotation.x=PI/2;
 box(g,-7,.73,-1.34,.42,1.46,.38,iron);
 cyl(g,7,.58,-1,.39,.63,1.2,steel);cyl(g,7,1.24,-1,.79,.38,.31,cream);cyl(g,7,1.396,-1,.68,.68,.028,cyan);
 halo(g,7,1.43,-1,2,0x48e4fc);lamp(-8.3,1.94,-1.44,true);
 for(let x of [-7,7])wall(x,-1,.92,.91,0);
 W.mold=group(scene,0,1.96,-2.12);bell(W.mold,1.21);
 line(g,[0,2.56,-2.12],[0,6,-2.12],.053,iron);wall(0,-2.12,.85,.85,0);
 W.boss=foe(scene,true);W.boss.scale.setScalar(1.88);W.boss.body.material.fog=false;halo(W.boss,0,1.3,-.1,4.55,0xe74600,.39);
 W.boss.position.set(0,.15,-10.67);
 wings(W,ripples);
 encounters(W,spawns);
 batch(g);return W
}
function encounters(W,locations){
 const {scene}=W;
 // Reuse a small pool of coin meshes for simultaneous kills.
 W.coins=Array.from({length:24},()=>{
  const coin=group(scene);coin.visible=false;
  cyl(coin,0,0,0,.087,.087,.034,bright(0xffbd34),12);
  for(const side of [-1,1]){
   hoop(coin,0,side*.017,0,.071,.008,fire,12).rotation.x=PI/2;
   box(coin,0,side*.019,0,.039,.007,.042,fire,0,PI/4)
  }
  return coin
 });
 W.husks=locations.map(([,,kind='husk',variant])=>{
 const {size,frame}=enemies[kind];
 const h=kind==='husk'?foe(scene):group(scene);
 if(kind==='piker'||kind==='tollkeeper'){
  const boss=kind==='tollkeeper';
  const map=tideArt(boss);
  h.body=add(h,new T.Sprite(new T.SpriteMaterial({map,alphaTest:.14})),0,size*.47,0);
  h.body.scale.set(size,size,1);shade(h,0,0,2.6,1.39);
  const mark=h.warning=group(scene);
  mark.paint=new T.MeshBasicMaterial({color:boss?0xff471e:0xff9918,transparent:true,depthWrite:false});
  for(let j=0;j<(boss?2:1);j++){
   const lane=group(mark),d=boss?laneLength*2:laneLength;
   lane.rotation.y=j*PI/2;
   box(lane,0,0,boss?0:d/2,laneWidth*2,.012,d,mark.paint);
   for(const s of [-1,1])box(lane,s*laneWidth,.02,boss?0:d/2,.036,.026,d,bright(0xffbc43))
  }
 }else if(kind==='waxbound'){
  const map=W.waxArt??=texture(drawWaxbound,cinematic?512:192);
  map.magFilter=cinematic?T.LinearFilter:T.NearestFilter;
  h.body=add(h,new T.Sprite(new T.SpriteMaterial({map,alphaTest:.14})),0,size*.47,0);
  h.body.scale.set(size,size,1);shade(h,0,0,2.6,1.39);
  const ring=h.warning=group(scene);
  for(const r of [waxInner,waxOuter])hoop(ring,0,.005,0,r,.043,bright(r===waxInner?0xffe582:0xff541b),64).rotation.x=PI/2;
  ring.fill=mesh(ring,new T.RingGeometry(waxInner,waxOuter,64),new T.MeshBasicMaterial({
   color:0xff5911,transparent:true,depthWrite:false,side:T.DoubleSide
  }));ring.fill.rotation.x=-PI/2
 }else if(frame!==undefined){
  h.body=locations===buried&&variant!==undefined?
   sprite(h,'undead',variant,0,size*.47,0,size):
   sprite(h,kind==='skeleton'?'quest':'depths',frame,0,size*.46,0,size);
  h.body.material=h.body.material.clone();
  shade(h,0,0,size*1.1,size*.58)
 }
 if(kind==='wraith'){
  h.bolt=group(scene);
  gem(h.bolt,0,0,0,.16,.16,.16,cyan);
  halo(h.bolt,0,0,0,1.54,0x2bcaff,.96)
 }
 if(kind==='warden'){
  h.warning=hoop(scene,0,.14,0,3,.074,bright(0xff491a),48);h.warning.rotation.x=-PI/2;
  h.warning.fill=mesh(h.warning,new T.RingGeometry(.88,1,48),new T.MeshBasicMaterial({
   color:0xff6d23,transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide
  }),0,0,0)
 }
 const bar=h.health=group(h,0,size+.13,0);
 box(bar,0,0,0,1.06,.095,.04,iron);box(bar,0,0,.035,1,.046,.015,bright(0xfd7551));
 h.tell=box(bar,0,-.085,.035,1,.036,.015,bright(0xffdb63));h.tell.visible=false;
 h.flare=halo(h,0,size*.64,.21,.6,kind==='wraith'?0x65dfff:0xff5b12,.8);h.flare.visible=false;
 return h
 });
}
// Hammer marks and engraved bands for the hanging bronze bell.
function brass(){
 const map=texture((g,n)=>{
 const palette=['#48220f','#82401d','#aa5d27','#cb8136','#f4b558','#ffe399'];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x%16,v=y%24,chevron=Math.abs(8-u);
  let q=2+Math.floor(rnd()*2+sin(y*.14)*.72+cos(x*.27)*.52);
  if(y%32<2)q=(y%32)*5;
  if(Math.abs(v-4-chevron)<=1||Math.abs(v-20+chevron)<=1)q=4;
  if(u===8&&v===12)q=5;
  g.fillStyle=palette[T.MathUtils.clamp(q,0,5)];g.fillRect(x,y,1,1)
 }
 },96);
 map.magFilter=T.NearestFilter;map.repeat.set(2,1);return map
}
function bell(parent,s){
 const b=group(parent);b.scale.setScalar(s);
 const profile=[[.001,.31],[.153,.31],[.24,.265],[.295,.17],[.323,-.039],[.38,-.19],[.5,-.31],[.51,-.365],[.434,-.36],[.296,-.18],[.001,.22]];
 const mat=new T.MeshPhongMaterial({map:brass(),emissive:0x401700,specular:0xffe6a6,shininess:22,side:T.DoubleSide});
 mesh(b,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),24),mat,0,0,0);
 for(let [r,y] of [[.5,-.336],[.439,-.258],[.325,.002],[.305,.113],[.24,.264]])hoop(b,0,y,0,r,.019,gold).rotation.x=PI/2;
 for(let i=0;i<10;i++){
 let a=TAU*i/10;
 gem(b,sin(a)*.358,-.119,cos(a)*.358,.033,.099,.033,fire);
 }
 hoop(b,0,.419,0,.127,.04,gold);cyl(b,0,-.32,0,.038,.038,.278,iron);gem(b,0,-.474,0,.092,.097,.092,gold,1);
 halo(b,0,-.36,0,1.64,0xfa901e,.36);return b
}
export const hands=weaponLayer;
const moonTint=new T.Color(0x96accd),sunTint=new T.Color(0xfffcf0),eveningTint=new T.Color(0xffcda8),skyTint=new T.Color();
const skyBlue=new T.Color(0xceedff),amberSky=new T.Color(0xffaf75);
const warmSun=new T.Color(0xffe1b3);
const dayFog=new T.Color(0xbfc9d4),duskFog=new T.Color(0xca8b70),warm=new T.Color(0xffae63);
function sunLight(W,p,time,minutes,cured){
 const angle=(minutes%1440-360)*TAU/1440;
 const sun=W.dome.material.uniforms.sun.value;
 sun.set(cos(angle),sin(angle), .74*sin(angle)).normalize();
 const daylight=T.MathUtils.smoothstep(sun.y,cinematic?-.10:-.19,cinematic?.54:.36);
 const twilight=1-T.MathUtils.smoothstep(Math.abs(sun.y-.07),0,.4);
 const u=W.dome.material.uniforms;
 for(const {puff,x,y,z,offset} of W.smoke){
  const f=(time*.165+offset)%1;
  puff.position.set(x+f*f*1.91+.14*sin(f*9+x),y+3.6*f,z+f*.43);
  puff.scale.setScalar(.82+f*2.78);puff.material.opacity=.27*(1-f)
 }
 W.dome.position.copy(p);W.stars.position.copy(p);
 u.clock.value=time;u.daylight.value=daylight;u.twilight.value=twilight;
 W.stars.material.opacity=1-daylight;W.stars.visible=daylight<.99;
 skyTint.copy(moonTint).lerp(sunTint,daylight).lerp(eveningTint,.54*twilight);
 for(const [material,base] of W.tints)material.color.copy(base).multiply(skyTint);
 W.moon.position.copy(sun).multiplyScalar(sun.y<0?-1:1);W.moon.position.y=Math.max(.23,W.moon.position.y);
 W.moon.color.setHex(0x98c8ff).lerp(skyBlue,daylight).lerp(warm,twilight);
 W.moon.intensity=1.38+daylight*1.24-.56*twilight;
 W.sky.color.setHex(0xa1bcff).lerp(skyBlue,daylight).lerp(amberSky,twilight*.65);
 W.sky.intensity=1.22+daylight*1.48+(cured?.25:0);
 W.scene.fog.color.setHex(0x304c70).lerp(dayFog,daylight).lerp(duskFog,twilight*.84);
 if(cinematic){
  W.stars.visible=false;
  W.sky.color.setHex(0x748fee).lerp(skyBlue,.57*daylight);
  W.moon.color.setHex(0x81baff).lerp(warmSun,daylight);
  W.sky.intensity=1.17+1.54*daylight;
  W.moon.intensity=1.75+daylight;
  W.moon.position.setLength(92);
  W.scene.fog.color.setHex(0x385488).lerp(dayFog,.98*daylight).lerp(duskFog,.12*twilight);
 }
 for(const d of W.doors){
  const near=(p.x-d.x)**2+(p.z-d.z)**2;
  d.root.visible=near<55*55||W.valleyMist.visible;
  for(const leaf of d.leaves)leaf.detail.visible=near<24*24||d.width>1
 }
 return cinematic?1.6-.86*daylight:1-.68*daylight
}
export function animateLight(W,p,time,minutes=1320,cured=false){
 if(W.thickets)showForest(W,p.x,p.z);
 if(W.interiors)for(const room of W.interiors){
  room.visible=Math.hypot(room.position.x-p.x,room.position.z-p.z)<13
 }
 if(W.kettle?.room.visible){
  const k=W.kettle;
  k.bubbles.forEach((m,i)=>{
   const t=(time*(.62+(i%5)*.13)+i*.381)%1;
   const angle=i*2.4+t*.55,r=.19+.25*cos(i*5);
   m.position.set(k.a+r*sin(angle),1.14+t*t*(i%3?.69:.16),k.c+r*cos(angle));
   m.scale.setScalar((1-t)*(.039+.027*(i%3)))
  })
 }
 if(W.ripples)W.ripples.offset.x=Math.floor(time*7)/64;
 const lampLevel=W.dome?sunLight(W,p,time,minutes,cured):1;
 W.lantern.position.copy(p);W.lantern.position.y-=.38;
 W.lamps.forEach(l=>l.d=(l.x-p.x)**2+(l.z-p.z)**2);W.lamps.sort((a,b)=>a.d-b.d);
 W.lights.forEach((m,i)=>{const l=W.lamps[i];m.position.set(l.x,l.y,l.z+.25);m.intensity=(18+sin(time*9+i)+sin(time*14))*lampLevel*Math.min(1,31/(l.d+.1))})
}
export {halo,seal,group};

// The Marches share the village scene, so riding through a gate is seamless.
function farmGreen(W){
 const {base:g,scene}=W;
 const goldLeaf=tiled(1,1,bronze),straw=tiled(2,1,boards,0xffd274);
 const canvas=tiled(1,3,limewash,0xffe9bf);
 const level=elevation(8,98);
 box(g,8,-.019,99.98,44,.13,3.28,tiled(44,3,setts));
 box(g,8,-.015,106.91,3.74,.13,10.85,tiled(4,11,paving));
 for(const x of [-11,25]){
  box(g,x,-.022,92.8,3.43,.13,11.35,tiled(3,11,paving));
  sprite(g,'autumn',1,x+(x<0?-3.3:5.2),4.15,87,9.6,9.14);
  shade(g,x,88,8,4)
 }
 // Windmill sails are the first landmark visible from the southern pass.
 const rotor=W.sails=group(scene,-11,level+8.52,101.47);
 cyl(g,-11,8.52,102.37,.34,.34,2.07,oak,10).rotation.x=PI/2;
 for(let i=0;i<4;i++){
  const blade=group(rotor);blade.rotation.z=i*PI/2;
  box(blade,0,2.21,0,.17,4.51,.18,oak);
  box(blade,.53,2.94,.02,.98,2.97,.046,canvas);
  box(blade,1.02,2.91,0,.068,3.04,.089,oak);
  for(let j=0;j<=5;j++)box(blade,.5,1.43+j*.6,-.04,1.17,.066,.068,oak);
  for(const y of [1.62,4.24])box(blade,.52,y,-.02,.92,.19,.04,0x9f3d31)
 }
 cyl(rotor,0,0,-.115,.32,.36,.25,goldLeaf,12).rotation.x=PI/2;
 batch(rotor);
 // Roadside apiary. One unroofed skep reveals the comb and its wax.
 for(let i=-2;i<=2;i++){
  const x=hive[0]+i*1.53,z=hive[1]-Math.abs(i)*.71;
  const hiveBox=group(g,x,0,z);
  W.wall(x,z,1.14,1.12,0);
  for(const side of [-1,1])box(hiveBox,side*.39,.31,0,.115,.64,.85,oak);
  box(hiveBox,0,.64,0,1.3,.13,1.14,oak);
  for(let j=0;j<(i?8:4);j++){
   const r=.54-.007*j*j;
   cyl(hiveBox,0,.761+j*.115,0,r-.019,r,.125,straw,12)
  }
  if(!i){
   box(hiveBox,0,1.37,0,.68,.64,.087,goldLeaf);
   for(const k of [-1,1])box(hiveBox,k*.364,1.34,0,.08,.72,.12,oak);
   box(hiveBox,0,1.7,0,.89,.076,.14,oak)
  }
  box(hiveBox,0,.81,.526,.29,.105,.047,iron)
 }
 const cart=group(g,handcart[0],0,handcart[1]);W.wall(...handcart,1.48,1.91,0);
 box(cart,0,.59,0,1.2,.13,1.84,oak);
 for(const side of [-1,1]){
  const wheel=group(cart,.694*side,.55,0);
  wheel.rotation.y=PI/2;hoop(wheel,0,0,0,.5,.065,oak,16);
  for(let i=0;i<4;i++)box(wheel,0,0,0,1,.063,.063,oak,i*PI/4);
  box(cart,.53*side,.75,.61,.12,.16,3.12,oak).rotation.x=-.14;
  box(cart,.57*side,.83,0,.06,.48,1.82,oak)
 }
 for(let i=0;i<6;i++)cyl(cart,(i%3-1)*.33,.98,-.5+Math.floor(i/3)*.7,.135,.153,.74,cream);
 // The wayside lanterns stay lit once rekindled, even after a reload.
 W.wickLights=lanterns.map(([x,z])=>{
  const base=group(g,x,0,z);W.wall(x,z,.66,.66,0);
  cyl(base,0,.24,0,.31,.49,.48,steel);
  cyl(base,0,.87,0,.091,.19,.94,iron);
  for(const side of [-1,1]){
   cyl(base,0,1.72+side*.43,0,.395,.405,.08,goldLeaf);
   for(const k of [-1,1])box(base,side*.24,1.72,k*.24,.044,.88,.044,iron)
  }
  cyl(base,0,2.35,0,.05,.46,.34,iron);gem(base,0,2.61,0,.09,.17,.09,gold);
  const flame=group(scene,x,level+1.72,z);
  gem(flame,0,0,0,.14,.34,.14,fire,1);halo(flame,0,0,0,3.23,0xffa449,.94);
  return flame
 });
 // Gold and oxblood bunting between the cottages frames the inn court.
 for(const z of [102.4,109.3]){
  for(const k of [-1,1])box(g,8+3.1*k,2.42,z,.13,4.84,.13,oak);
  for(let i=-6;i<=6;i++){
   const y=3.81+.022*i*i;
   box(g,8+i*.482,y+.19,z,.52,.032,.04,oak,.09*i);
   box(g,8+i*.482,y,z,.29,.29,.055,i%2?0xa3382b:goldLeaf,PI/4)
  }
 }
 // Low fencing with open gaps onto both sides of the ring road.
 for(const side of [-1,1]){
  const x=8+side*23;
  for(const z of [92,108]){
   for(let j=-1;j<=1;j++){
    box(g,x,.53,z+j*2.5,.15,1.16,.15,oak);
    sprite(g,'prop',1,x-side*.45,.36,z+j*2.5,1.86,1.15,0xffd185)
   }
   for(const y of [.39,.83])box(g,x,y,z,.09,.12,5.08,oak);
   W.wall(x,z,.18,5.1,0,undefined,1.07)
  }
  for(const z of [99,112]){
   const x=8+side*25;
   sprite(g,'autumn',1,x,4.6,z,10.24,10.1);shade(g,x,z,6.8,5.11);
   W.wall(x,z,.72,.72,0)
  }
 }
 const sign=group(g,13.5,0,85.5);sign.rotation.y=PI;
 for(const k of [-1,1]){
  box(sign,k*1.29,1.41,0,.14,2.82,.17,oak);
  W.wall(13.5+k*1.29,85.5,.14,.17,0)
 }
 box(sign,0,2.13,0,3.79,.84,.16,oak);
 mesh(sign,new T.PlaneGeometry(3.54,.69),nameBoard('Candle Farm'),0,2.13,.09);
}
function countryside(W){
 const {scene,base:g,wall,lamp}=W;
 const horse=W.horse=group(scene);
 horse.body=sprite(horse,'travel',0,0,1,0,2.21,2.04);
 shade(horse,0,0,3.8,1.95);
 const first=g.children.length;
 const segments=W.routes=[];
 const track=tiled(4,4,paving,0xbda687);
 // Each road uses a continuous strip with a slightly worn edge.
 roads.forEach((road,n)=>{
  const pts=[],uv=[];
  let total=0;
  for(let i=1;i<road.length;i++){
   const [x,z]=road[i-1],[u,v]=road[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
   segments.push({x,z,dx,dz,len,left:Math.min(x,u)-4.5,right:Math.max(x,u)+4.5,top:Math.min(z,v)-4.5,bottom:Math.max(z,v)+4.5});
   const count=Math.ceil(len/(n>4?.72:1.45));
   for(let j=0;j<=count;j++){
    for(let side of [-1,1]){
     const w=side*((n>4?2.42:n===4?1.82:2.18)+.34*rnd());
     // Share the same normal at either end of a bend to avoid pinched UVs.
     const prev=road[i-2],next=road[i+1];
     const join=n>4&&(!j&&prev||j===count&&next);
     let a=dz/len,b=-dx/len;
     if(join){
      const X=j?join[0]-u:x-join[0],Z=j?join[1]-v:z-join[1],d=Math.hypot(X,Z);
      const f=Math.max(.62,1+a*Z/d-b*X/d);
      a=(a+Z/d)/f;b=(b-X/d)/f
     }
     if(n>4&&!j&&prev)continue;
     pts.push(x+dx*j/count+w*a,.019+n*.001,z+dz*j/count+w*b);
     uv.push(side*.5,(total+j*len/count)/4)
    }
   }
   total+=len;
   if(len>16){
    const sign=i%2?-1:1;
    lamp(x+dx*.49+sign*dz/len*2.86,2.24,z+dz*.49-sign*dx/len*2.86,true)
   }
  }
  track.side=T.DoubleSide;mesh(g,roadStrip(pts,uv),track,0,0,0)
 });
 // A shallow tarn, reed beds and a broken jetty beside the east road.
 const water=new T.MeshBasicMaterial({color:0x275476});
 const lake=cyl(g,68,.01,40,.99,1,.06,water,48);lake.scale.set(21,.06,13.5);
 for(let i=0;i<140;i++){
  const a=rnd()*TAU,d=Math.sqrt(rnd());
  box(g,68+cos(a)*19*d,.045,40+sin(a)*12.4*d,.35+1.4*rnd(),.013,.053,bright(i%3?0x416f87:0x82b1b6));
  if(i%2===0)sprite(g,'prop',1,68+cos(a)*21,.45,40+sin(a)*13.5,1.5,1.3,0x9cb780)
 }
 for(let j=0;j<14;j++)box(g,68,.14,22+j*.66,3,.27,.6,oak);
 for(let x of [66.4,69.6])lamp(x,2,30,true);
 // The sprite pivots around the same trunk used for collision.
 W.groves=new Map();
 function plant(x,z,h,type){
  const tint=type?0xffffff:pick([0xb8d6ce,0x839cbc,0x94b9d5]);
  const deciduous=rnd()<.46||type;
  sprite(g,deciduous?'autumn':'prop',deciduous&&x*z>0?1:0,x,h*.46,z,h*(deciduous?1:.79),h,deciduous?0xffffff:tint);
  if(Math.abs(x)>halfWidth||Math.abs(z)>halfDepth)return;
  shade(g,x,z,h*.7);
  for(let a=Math.floor((x-1)/8);a<=Math.floor((x+1)/8);a++)
   for(let b=Math.floor((z-1)/8);b<=Math.floor((z+1)/8);b++){
    const key=a*1024+b;
    if(!W.groves.has(key))W.groves.set(key,[]);
    W.groves.get(key).push([x,z])
   }
 }
 function reserved(x,z){
  if((x-wreck[0])**2+(z-wreck[1])**2<13**2)return true;
  if(reedcross(x,z)||posts.some(([,a,b])=>(x-a)**2+(z-b)**2<19**2))return true;
  if(Math.abs(x)<49&&Math.abs(z-6)<43)return true;
  if(((x-68)/24)**2+((z-40)/18)**2<1)return true;
  if(shrines.some(s=>Math.hypot(x-s.x,z-s.z)<16))return true;
  if(Math.abs(x-8)<25&&z>82&&z<122)return true;
  return segments.some(p=>{
   if(x<p.left||x>p.right||z<p.top||z>p.bottom)return false;
   const u=T.MathUtils.clamp(((x-p.x)*p.dx+(z-p.z)*p.dz)/p.len**2,0,1);
   return (x-p.x-p.dx*u)**2+(z-p.z-p.dz*u)**2<4.4**2
  })
 }
 for(let i=0;i<1360;i++){
  const x=(rnd()-.5)*304,z=(rnd()-.5)*230+5;
  if(reserved(x,z))continue;
  if(sin(x*.115)+cos(z*.139)>.3||i%6===0)plant(x,z,4+rnd()*10,x<0&&z<0?rnd()<.54:rnd()<.13);
  else {sprite(g,'prop',1,x,.34,z,1.8,1.1,pick([0x93b279,0xd89470,0x9ae8e6]));rnd()}
 }
 // A cell stores positions only. Recycle visible tree sprites as the rider moves.
 W.thickets=new Map();W.forestPool=[];W.forestCell=null;
 const oldSeed=seed;seed=175193;
 for(let i=0;i<22200;i++){
  const x=(rnd()-.5)*1536,z=(rnd()-.5)*1152;
  if(!farFromTown(x,z)||reserved(x,z))continue;
  const wood=sin(x*.054)+cos(z*.079)+sin((x+z)*.031);
  if(wood<-.36&&rnd()>.135)continue;
  const h=5.7+11*rnd(),leaf=z> -235&&rnd()<.51;
  const key=Math.floor(x/32)*1024+Math.floor(z/32);
  if(!W.thickets.has(key))W.thickets.set(key,[]);
  W.thickets.get(key).push([x,elevation(x,z)+h*.46,z,h,leaf?x*z>0?1:2:0]);
  for(let a=Math.floor((x-1)/8);a<=Math.floor((x+1)/8);a++)
   for(let b=Math.floor((z-1)/8);b<=Math.floor((z+1)/8);b++){
    const k=a*1024+b;
    if(!W.groves.has(k))W.groves.set(k,[]);
    W.groves.get(k).push([x,z])
   }
 }
 W.canopy=[sprite(scene,'prop',0,0,0,0,1,1,0x98b2a1),sprite(scene,'autumn',1,0,0,0,1),sprite(scene,'autumn',0,0,0,0,1)].map(s=>{s.visible=false;return s.material});
 seed=oldSeed;
 wreckSite(W);roadCountry(W);
 W.beacons=shrines.map(({x,z},i)=>{
  if(i===0){
   sprite(g,'travel',3,x,7,z-6.5,16,14.3,0xffffff,true);
   wall(x,z-6.5,14,1,0);
   for(const side of [-1,1])for(const dz of [-3,5,10]){
    post(g,x+side*6,z+dz,4,.49);wall(x+side*6,z+dz,1,1,0);
    lamp(x+side*6,2.3,z+dz+.46)
   }
  }else if(i===1){
   wall(x+7,z,6,6,12);
   const lintel=group(g,x+3.86,0,z);lintel.rotation.y=-PI/2;
   box(lintel,0,1.56,0,2.46,3.12,.16,tiled(2,3,boards,0x676679));
   for(let j=-3;j<=3;j++)box(lintel,j*.36,1.38,.12,.062,2.8,.08,iron);
   for(const y of [.23,1.75,2.81])box(lintel,0,y,.16,2.54,.12,.09,gold);
   tablet(lintel,0,3.21,.18,2.85,'Salt Lock');
   const beacon=W.saltLight=group(scene,x+3.49,elevation(x+3.49,z)+2.18,z);
   gem(beacon,0,0,0,.16,.34,.16,cyan);halo(beacon,0,0,0,2.86,0x3edfff,.89);
   for(const h of [1,5.5,10.6,11.8])box(g,x+7,h,z,6.54,.36,6.54,tiled(6,1));
   for(const s of [-1,1]){
    post(g,x+3.92,z+2.8*s,11.8,.38);
    lamp(x+3.52,2.28,z+s*1.71);
    const pennant=group(g,x+3.85,8.63,z+s*2.04);
    box(pennant,0,0,0,.08,3.94,.96,0x902137);
    box(pennant,-.06,.19,0,.08,1.69,.17,gold);
    box(pennant,-.06,.54,0,.08,.17,.7,gold)
   }
   for(let k=-2;k<=2;k+=2)for(const s of [-1,1]){
    box(g,x+7+s*2.55,12.5,z+k,1,1,1,steel);
    box(g,x+7+k,12.5,z+s*2.55,1,1,1,steel)
   }
   for(let h of [4,8])for(let s of [-1,1]){
    box(g,x+3.98,h,z+s, .1,1.65,.34,light);halo(g,x+3.9,h,z+s,3,0xff8225,.5)
   }
   for(let dz of [-6,6]){
    wall(x+4,z+dz,1,6,3);
    for(let k=-2;k<=2;k+=2)box(g,x+4,3.35,z+dz+k,1,.72,1,steel)
   }
  }else if(i===2){
   for(const b of farmhouses){
    townHouse(W,b);
    // Exterior roots are lifted with the terrain below. Interiors live in the scene.
    W.interiors.at(-1).position.y=elevation(b.x,b.z);
    if(b.title!==inn)box(g,b.x,-.018,101.5,2.36,.13,3.22,tiled(2,3,paving));
   }
   farmGreen(W);
   for(let s of [-1,1])for(let j=0;j<7;j++){
    const a=x+s*(6+j*1.33);
    box(g,a,.09,z-6,1,.18,11,tiled(1,11,boards,0x99705f));
    for(let k=0;k<9;k++)sprite(g,'prop',1,a,.43,z-11+k*1.3,1.28,1.2,0xffca74)
   }
  }else{
   for(let side of [-1,1])for(let j=-2;j<=2;j++){
    if(!j)continue;
    const a=x+3.6*j,b=z+side*7;
    box(g,a,.18,b,1.6,.36,2.6,tiled(2,3));
    box(g,a,1,b,.33,2,.28,steel);box(g,a,1.5,b,1.25,.32,.31,steel);
    wall(a,b,1.48,2.4,0);halo(g,a,.48,b+.8,1.71,0x74bdff,.73)
   }
   arch(g,x-7,3,z,3);for(let side of [-1,1])post(g,x-7+side*3,z,3)
  }
  // Blackened roadside fonts become golden braziers when reclaimed.
  cyl(g,x,.45,z,.49,.78,.91,steel);
  cyl(g,x,1.04,z,.88,.45,.4,iron);cyl(g,x,1.26,z,.89,.89,.09,gold);
  wall(x,z,1.46,1.46,0);shade(g,x,z,4);
  const flame=group(scene,x,1.8+elevation(x,z),z);
  flame.core=gem(flame,0,0,0,.29,.58,.29,bright(0xff763c),1);
  flame.gold=fire;flame.ember=flame.core.material;
  flame.glow=halo(flame,0,0,0,5,0xff4321,.8);
  flame.beam=halo(flame,0,2.25,0,1,0xff5016,.41);flame.beam.scale.set(2,10,1);
  for(let s of [-1,1])lamp(x+2.7*s,2,z+1.5,true);
  return flame
 });
 // Lift each root just once before scenery is batched. Shadows lie along the slope.
 for(const node of g.children.slice(first)){
  const {x,z}=node.position;
  node.position.y+=elevation(x,z);
  if(node.material===shadeMat){
   const normal=new T.Vector3(elevation(x-.5,z)-elevation(x+.5,z),1,elevation(x,z-.5)-elevation(x,z+.5)).normalize();
   node.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal)
  }
 }
 for(const l of W.lamps)if(beyond(l.x,l.z))l.y+=elevation(l.x,l.z)
}

// The north cloister is part of town. The crypt below it has a separate
// collision space, just like the foundry, and its own walkable stair.
function brother(W,id,x,z,name,words){
 const body=group(W.scene,x,0,z);
 sprite(body,'monk',id,0,1,0,2.05,2.05);
 shade(body,0,0,1.42,.92);
 W.wall(x,z,.44,.44,0);
 const monk={body,name,words};
 (W.brothers??=[]).push(monk);
 return body
}
function taper(g,x,y,z,h=.33){
 cyl(g,x,y+.05,z,.105,.14,.1,gold);
 cyl(g,x,y+h/2+.1,z,.062,.07,h,cream);
 gem(g,x,y+h+.15,z,.047,.108,.052,fire);
 halo(g,x,y+h+.15,z,1.17,0xff9028,.62)
}
function tablet(g,x,y,z,width,label,angle=0){
 const sign=mesh(g,new T.PlaneGeometry(width,width*.196),nameBoard(label),x,y,z);
 sign.rotation.y=angle
}
function inlay(g,x,z,w,d,c=0x58233b){
 box(g,x,.074,z,w,.022,d,c);
 for(const s of [-1,1]){
  box(g,x+s*(w/2-.083),.089,z,.032,.009,d-.14,gold);
  box(g,x,.089,z+s*(d/2-.085),w-.15,.009,.039,gold)
 }
}
// The stone plinth supports both ranges. Only the stairs open to the square.
function processionalSteps(W){
 const {base:g,wall,lamp}=W,{steps,tread,riser,half,foot}=forecourt;
 const cutStone=tiled(5,1.53,ashlar,0xc9c2b6),edge=tiled(4,.55,ashlar,0xeaddc9);
 const platform=foot-steps*tread;
 const granite=tiled(9,3,ashlar,0xe3dcd6);
 const course=(x,z,w,d,h)=>{
  box(g,x,h*.5,z,w,h,d,cutStone);
  box(g,x,h-.06,z,w+.07,.12,d+.06,edge)
 };
 course(0,-13.53,10.55*breadth,11.64,dais);
 course(0,-24.6,12.08,11.1,dais);
 for(const s of [-1,1]){
  course(3.92*s*breadth,-7.58,3.24*breadth,1.24,dais);
  for(let i=1;i<=4;i++)course(s*5.93*breadth,-8.37-2.6*i,1.08,.91,dais);
  wall(s*3.92*breadth,-7.51,3.24*breadth,1.12,0)
 }
 // Landing and broad dressed limestone treads, each with a projecting nose.
 const width=2*half;
 box(g,0,dais/2,(platform-7.81)/2,width,dais,platform+7.81,granite);
 for(let i=0;i<steps;i++){
  const front=foot-i*tread,top=(i+1)*riser;
  box(g,0,top/2,front-tread/2,width,top,tread,cutStone);
  box(g,0,top-.025,front-tread/2+.024,width,.058,tread+.048,granite);
  box(g,0,top-.044,front+.048,width,.05,.036,edge)
 }
 for(const s of [-1,1]){
  const x=s*half;
  wall(x,(foot-7.55)/2,.55,7.55+foot,0);
  for(let i=0;i<steps;i++){
   const z=foot-(i+.5)*tread;
   course(x,z,.54,tread,(i+1)*riser+.44)
  }
  for(const [z,h] of [[foot+.02,1.02],[platform,dais+.8]]){
   course(x,z,.82,.82,h);
   course(x,z,.96,.96,h*.13);
   wall(x,z,.84,.84,0);
   cyl(g,x,h+.14,z,.21,.28,.28,iron,8);
   lamp(x,h+.63,z)
  }
 }
}

function buildCathedral(W){
 const g=group(W.base,0,dais,0),wall=W.wall;
 const lamp=(x,y,z)=>W.lamp(x,dais+y,z);
 processionalSteps(W);
 entrance(W,"Cathedral of Mercy",0,-8,1.61*breadth,4.58*rise);
 cathedral({base:g,wall},halo);
 box(g,0,-.06,-13.45,10.5*breadth,.18,11.5,tiled(13,12,paving));
 for(const s of [-1,1]){
  wall(s*5*breadth,-13.5,.55*breadth,11.5,0);wall(s*3.4*breadth,-8,3.55*breadth,.7,0);
  lamp(s*2.25*breadth,2.45*rise,-7.24);
  for(const z of [-10.5,-13,-15.5,-18]){
   lamp(s*4.08*breadth,2.6*rise,z);
   if(z>-14){bench(g,s*3.53,z,3.24);wall(s*3.53,z,3.24,.6,0,null,1.12)}
  }
 }
 const outer=5*breadth;
 wall(-(outer+4.97)/2,-19,outer-4.97,.58,0);wall((outer-2.73)/2,-19,outer+2.73,.58,0);
 // Side chapels leave a continuous aisle between the arcade and the wall.
 for(const s of [-1,1]){
  const x=6.92*s;
  inlay(g,x,-13.54,1.49,9.43);
  box(g,x,.49,-18.04,2.04,.98,.85,tiled(2,1,ashlar));
  box(g,x,1.04,-18.04,2.18,.16,.94,cream);
  wall(x,-18.04,2.12,.9,0);
  sprite(g,'autumn',4,x,2.99,-18.47,3.74,3.91,0xffffff,true);
  for(const offset of [-.81,-.57,.57,.81])taper(g,x+offset,1.12,-17.88,.26+.25*Math.abs(offset));
  W.lamps.push({x,y:2.18+dais,z:-17.74})
 }
 const fabric=texture((g,n)=>{
 g.fillStyle='#822138';g.fillRect(0,0,n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=Math.abs(x-32),d=Math.abs(x%8-4)+Math.abs(y%8-4);
  if(u<24&&Math.abs(23-u-Math.abs(y-32))<2)g.fillStyle='#a73745';
  else if(u===25||u===31||u>25&&d===2)g.fillStyle='#d79e50';
  else g.fillStyle=pick(['#862037','#7a2135','#801c31']);
  g.fillRect(x,y,1,1)
 }
 },64);fabric.magFilter=T.NearestFilter;fabric.repeat.set(1,5);
 box(g,0,.039,-13.5,3.32,.025,10.8,new T.MeshLambertMaterial({map:fabric}));
 for(let x of [-1.56,1.56])box(g,x,.055,-13.5,.053,.012,10.8,gold);
 box(g,0,.55,-17.5,3.1,1,1.1,tiled(3,1));wall(0,-17.5,3.1,1.1,0);
 box(g,0,1.08,-17.5,3.42,.14,1.22,tiled(4,.3,limestone));
 box(g,0,.81,-16.94,3.09,.36,.046,tiled(10.4,2.6,foliageBand));
 box(g,0,.26,-16.94,3.09,.2,.046,tiled(20.8,2.6,scrollwork));
 for(const x of [-1.45,1.45])box(g,x,.55,-16.93,.16,1,.12,tiled(.4,2,limestone));
 for(let i=0;i<14;i++){
 let x=(rnd()-.5)*3;
 const y=.18+rnd()*.35,z=-17.8+rnd()*.7;
 if(x<-.57&&z> -17.36)x=-x;
 cyl(g,x,1.14+y/2,z,.056,.056,y,cream);gem(g,x,1.19+y,z,.039,.09,.039,fire);halo(g,x,1.2+y,z,.64)
 }
 box(g,3,1.38,-18.65,1.75,2.78,.22,oak);for(let y of [.4,2.29])box(g,3,y,-18.52,1.8,.15,.08,iron);
 lamp(3,3.05,-18.39);
 northWing(W,g,lamp);
}

function northWing(W,g,lamp){
 const {wall}=W;
 wall(0,-29.95,11.9,.45,0);
 for(const s of [-1,1])wall(s*5.82,-24.5,.48,11.3,0);
 const room=group(W.scene,0,dais,-24.5);
 W.interiors.push(room);
 // The furniture uses local coordinates relative to the middle of the wing.
 box(room,0,-.04,0,11.65,.18,11.22,tiled(12,11,paving,0xabafc7));
 box(room,0,5.17,0,11.9,.26,11.3,tiled(12,11,boards,0x604939));
 const partition=(x,z,w,d,h=5.12)=>{
  box(room,x,h/2,z,w,h,d,tiled(Math.max(w,d),h));
  wall(x,z-24.5,w,d,0)
 };
 partition(1.82,0,7.78,.32);
 for(const [a,b] of [[-5.43,-3.73],[-1.69,1.69],[3.73,5.43]])partition(-2,(a+b)/2,.33,b-a);
 for(const side of [-1,1]){
  const c=side*2.71;
  box(room,-2,4.18,c,.33,1.87,2.05,tiled(2,2));
  const gateway=group(room,-2.21,0,c);gateway.rotation.y=-PI/2;
  arch(gateway,0,2.51,0,1.015,.3);
  for(const s of [-1,1])post(gateway,s*1.016,0,2.49,.182);
  tablet(gateway,0,3.69,.1,2.5,side>0?'Library':'Infirmary');
  box(room,1.87,4.83,c,7.72,.27,.3,oak);
  for(const x of [-1.34,4.99])box(room,x,4.45,c,.17,1.54,.2,oak,x>0?.82:-.82);
  windowPane(group(room,5.48,0,c),0,2.78,0,.95);
  room.children.at(-1).rotation.y=-PI/2;
  inlay(room,1.56,c,4.6,2.37,side>0?0x822639:0x27495b)
 }
 inlay(room,-3.86,0,1.87,9.62);
 for(const z of [-4.24,-.08,4.21]){
  box(room,-3.8,4.76,z,3.71,.37,.3,oak);
  for(const x of [-5.4,-2.31])post(room,x,z,4.7,.214)
 }
 for(const z of [-2.71,2.71]){
  sprite(room,'sacred',3,-5.48,2.72,z,2.91,3.3,0xffffff,true).rotation.y=PI/2;
  lamp(-5.14,2.41,z-25.81)
 }
 // Carved portal labels are visible from the nave and both ends of the hall.
 tablet(g,-3.85,3.39,-18.39,2.54,'Cloister · Crypt');
 tablet(g,3.02,3.55,-18.4,2.18,'Foundry');
 tablet(room,-3.85,3.59,5.13,2.38,'Cathedral',PI);
 const x=-3.85;
 box(room,x,1.57,-5.19,2.46,3.14,.18,0x090b18);
 arch(room,x,2.51,-5,1.21,.4);
 for(const s of [-1,1])post(room,x+s*1.23,-4.99,2.54,.2);
 for(let i=0;i<6;i++)box(room,x,.11+i*.116,-5.02+i*.01,2.15-i*.19,.052,.08,0x6a6371-i*0x0e0c0c);
 tablet(room,x,3.86,-4.92,2.92,'Priests’ Crypt');
 lamp(-5.04,1.86,-29.32);
 // Shelves, a reading desk, an illuminated codex and a bench.
 for(const a of [.13,3.51]){
  box(room,a,1.66,.49,3.18,3.24,.53,oak);
  wall(a,-24,3.18,.91,0);
  for(let row=0;row<5;row++){
   const h=.26+row*.57;
   box(room,a,h,.72,3.23,.082,.31,oak);
   for(let j=0;j<18;j++){
    const x=a-1.45+j*.17,v=.29+((j*13+row*2)%7)*.032;
    box(room,x,h+.05+v/2,.78,.145,v,.157,[0x9c4437,0x315064,0x603944,0x926838,0x3e614e][(j+row)%5]);
    box(room,x,h+.16,.865,.134,.022,.014,gold)
   }
  }
 }
 box(room,2.46,.96,3.03,3.28,.17,1.19,oak);
 for(const s of [-1,1])for(const t of [-1,1])box(room,2.46+s*1.4,.51,3.03+t*.47,.14,1,.14,oak);
 wall(2.46,-21.47,3.28,1.2,0);
 sprite(room,'sacred',2,2.5,1.44,3.26,1.37,1.39,0xffffff,true);
 taper(room,1.12,1.06,3.11);taper(room,3.84,1.06,3.1,.55);
 W.lamps.push({x:1.2,y:dais+1.9,z:-21.4});
 bench(room,2.2,4.75,2.67);wall(2.2,-19.75,2.67,.61,0,null,1.1);
 // The infirmary cots face the entrance from the cloister.
 for(const a of [.06,4.35]){
  box(room,a,.34,-3.55,1.47,.53,2.75,oak);
  box(room,a,.65,-3.55,1.43,.22,2.71,cream);
  box(room,a,.83,-4.55,1.17,.2,.52,cream);
  box(room,a,.8,-3.15,1.47,.18,1.83,0x436e80);
  for(const v of [-3.95,-2.39])box(room,a,.9,v,1.48,.026,.067,gold);
  box(room,a,.8,-4.94,1.51,1.6,.14,oak);
  wall(a,-28.05,1.47,2.75,0);
  sprite(room,'sacred',3,a,2.86,-5.07,2.42,2.29,0xffffff,true)
 }
 box(room,2.23,.55,-4.67,2.09,1.08,.82,oak);wall(2.23,-29.17,2.09,.82,0);
 for(let j=0;j<6;j++){
  const a=1.52+j*.28;
  cyl(room,a,1.24,-4.59,.09,.127,.32,j%2?0x248279:0x9e3532);
  cyl(room,a,1.45,-4.59,.061,.066,.11,gold)
 }
 lamp(2.22,2.64,-29.38);lamp(4.85,2.72,-24.86);
 W.prior=brother(W,2,-4.97,-24.99,'Brother Ciaran');
 brother(W,0,2.51,-22.67,'Brother Bede','I copy each name twice. Once for the register and once in the margin, where a tired reader might stop and pray.');
 brother(W,1,2.8,-27.36,'Brother Lucan','The brothers kept two beds free for travelers. If you are weary, take either until morning.');
 for(const monk of W.brothers)monk.body.position.y=dais;
 batch(room)
}


export function crypt(){
 const W=world(true),{base:g,wall,lamp}=W;
 W.scene.fog.color.setHex(0x14152e);W.scene.fog.density=.045;
 W.sky.intensity=1.29;W.sky.color.setHex(0xa4baff);
 W.moon.color.setHex(0x98bbff);
 // Entry gallery. Sixteen treads lead from the bronze doors to the burial floor.
 box(g,0,-.15,-6.95,16.8,.3,16.4,tiled(17,16,paving,0x99afc4));
 box(g,0,5.16,-7,17,.32,16.5,tiled(17,16,stone,0x847794));
 // A sliding stone behind the right-hand effigy conceals a real corridor.
 wall(-3.1,-15.26,10.6,.48,5.3);
 wall(6.55,-15.26,3.7,.48,5.3);
 box(g,3.45,4.46,-15.26,2.5,1.72,.48,tiled(2.5,1.72));
 const panel=W.secret=group(W.scene,3.45,0,-15.29);
 box(panel,0,1.8,0,2.5,3.6,.48,tiled(2.5,3.6));
 sprite(panel,'sacred',1,0,2.22,.63,3.21,4.37,0xffffff,true);
 gem(panel,0,1.42,.69,.08,.13,.06,cyan);
 halo(panel,0,1.42,.72,.8,0x52c8ff,.43);
 wall(3.45,-15.26,2.5,.48,0);
 W.sealWall=W.walls.at(-1);
 box(g,3.45,-.13,-18.64,2.6,.26,7.25,tiled(3,7,paving));
 box(g,3.45,3.74,-18.64,2.6,.3,7.25,tiled(3,7));
 wall(3.45,-22.24,2.98,.4,3.8);
 for(const s of [-1,1]){
  wall(3.45+s*1.46,-18.84,.42,6.9,3.8);
  lamp(3.45+s*.96,2.1,-20.85);
  for(let j=0;j<3;j++)post(g,3.45+s*1.18,-16.2-j*2.2,3.64,.18)
 }
 box(g,3.45,1.51,-21.98,1.93,3.06,.17,oak);
 for(const y of [.42,1.53,2.65])box(g,3.45,y,-21.86,1.95,.12,.13,iron);
 hoop(g,3.45,1.39,-21.74,.135,.028,gold);
 tablet(g,3.45,3.26,-21.81,2,'Catacombs');
 wall(0,6.22,3.88,.4,6.3);
 for(let i=0;i<16;i++){
  const y=(i+.5)*.16;
  box(g,0,y*.5,1+(i+.5)*.25,3.53,y,.253,tiled(3,.43,stone));
  box(g,0,y,1.015+i*.25,3.53,.04,.04,0xba9563)
 }
 box(g,0,1.26,5.5,3.54,2.59,1.04,steel);
 box(g,0,6.32,3.54,4,.28,5.5,tiled(4,6));
 box(g,0,5.62,1.16,3.95,1.3,.36,steel);
 box(g,0,4.09,5.95,2.52,3.14,.21,oak);
 for(const s of [-1,1]){
  wall(s*1.95,3.48,.47,5.36,6.4);
  wall(5.09*s,1.16,6.71,.44,5.2);
  wall(8.35*s,-7,.45,16.7,5.24);
  box(g,s*.1,4.1,5.81,.06,3.05,.047,gold);
  for(const y of [2.85,4.92])box(g,s*.63,y,5.81,1.2,.15,.08,iron);
  lamp(s*1.41,3.86,5.38);
  line(g,[s*1.52,1,1],[s*1.52,3.56,5],.044,gold);
  for(let i=0;i<=4;i++)cyl(g,s*1.52,.5+i*.64,1+i,.046,.063,1,iron)
 }
 tablet(g,0,5.54,5.73,2.6,'North Cloister',PI);
 for(const z of [-.18,-6,-12.12]){
  for(const s of [-1,1]){
   post(g,2.54*s,z,4.97,.41);wall(2.54*s,z,.84,.84,0);
   for(const h of [.34,3.05,4.61])cyl(g,s*2.54,h,z,.55,.54,.15,gold,12);
   lamp(s*2.54,2.28,z+.54);
   arch(g,s*5.43,3.03,z,2.78,.52);
   post(g,s*7.86,z,4.99,.34);wall(s*7.86,z,.56,.56,0);
   if(z< -1)continue;
   sprite(g,'sacred',3,s*4.41,2.73,.87,3.02,3.66,0xffffff,true).rotation.y=PI
  }
  arch(g,0,3.07,z,2.45,.52)
 }
 for(const s of [-1,1]){
  for(const z of [-3,-9]){
   const bay=group(g,s*7.9,0,z);bay.rotation.y=-s*PI/2;
   for(const t of [-1,1]){
    box(bay,t*1.45,1.9,0,1.27,3.86,.18,0x100f1c);
    for(let i=0;i<4;i++){
     const y=.61+.76*i;
     box(bay,t*1.45,y,.12,1.19,.65,.14,steel);
     box(bay,t*1.45,y,.21,.052,.42,.05,gold);
     box(bay,t*1.45,y+.089,.21,.28,.054,.05,gold)
    }
   }
   box(bay,0,.38,.16,1.53,.79,.97,steel);
   sprite(bay,'sacred',s>0?1:0,0,2.39,.31,2.89,3.34,0xffffff,true);
   taper(bay,.55,.8,.53);taper(bay,-.55,.8,.53,.49);
   wall(7.68*s,z,1,1.58,0);
   W.lamps.push({x:6.69*s,y:1.82,z})
  }
  post(g,s*1.82,-14.56,4.82,.26);
  wall(s*1.82,-14.56,.63,.63,0);
  if(s<0)sprite(g,'sacred',0,s*3.42,2.22,-14.63,3.21,4.37,0xffffff,true)
 }
 inlay(g,0,-6.37,2.45,14.4,0x482138);
 rose(g,0,3.34,-14.87,1.32);
 arch(g,0,3.42,-14.57,1.82,.44);
 box(g,0,.6,-13.95,2.62,1.21,1.13,steel);
 wall(0,-13.95,2.66,1.16,0);
 box(g,0,1.22,-13.95,2.87,.18,1.27,cream);
 for(const side of [-1,1])for(let i=0;i<4;i++)taper(g,side*(.38+i*.27),1.32,-13.94,.31+i*.13);
 W.lamps.push({x:0,y:2.5,z:-13.37});
 // Two side aisles, each with a pair of named tombs. Flames stay independent
 // of the batched masonry so the memorial state can be saved and restored.
 W.votives=priests.map(({x,z,name})=>{
  const marble=tiled(3,2,stone,0xb5b9ca);
  box(g,x,.18,z,1.99,.34,3.42,marble);
  box(g,x,.68,z,1.7,.76,3.14,marble);
  wall(x,z,1.95,3.41,0);
  for(const y of [.34,.97])box(g,x,y,z,1.81,.076,3.25,gold);
  box(g,x,1.13,z,1.89,.2,3.37,steel);
  box(g,x,1.25,z-.15,.127,.06,1.96,gold);
  box(g,x,1.26,z-.51,1.02,.065,.138,gold);
  tablet(g,x,.675,z+1.596,1.45,'Fr. '+name);
  for(const side of [-1,1]){
   const p=group(g,x+side*.88,.69,z);
   p.rotation.y=side*PI/2;
   tablet(p,0,0,0,2.19,'Father '+name)
  }
  cyl(g,x,1.29,z+1.15,.21,.16,.14,gold);
  cyl(g,x,1.56,z+1.15,.095,.103,.45,cream);
  const flame=group(W.scene,x,1.84,z+1.15);
  gem(flame,0,0,0,.078,.162,.078,fire,1);
  halo(flame,0,0,0,2.14,0xffac3a,.87);
  add(flame,new T.PointLight(0xffa148,3,3),0,.11,.01);
  flame.visible=false;return flame
 });
 brother(W,3,-1.69,-1.39,'Brother Alden','Four priests lie here. I hear a fifth bell behind the angel to the right of the rose window. Look for a blue stone.');
 W.coins=[];batch(g);return W
}

// Catacombs. Each room owns its walls and the passages to its north and east.
export function catacombs(mill=false){return vaultWorld(mill?workshops:halls)}
export function saltLock(){return vaultWorld(basins)}
function vaultWorld(layout){
 const mill=layout===workshops,salt=layout===basins;
 const W=world(true),{scene,base:g,wall,lamp}=W;
 scene.fog.color.setHex(0x181526);scene.fog.density=.039;
 W.sky.color.setHex(0xa6b4ff);W.sky.intensity=1.19;
 function slab(x,z,w,d,tint=0xa9b1c2){
  box(g,x,-.16,z,w,.32,d,tiled(w,d,paving,tint));
  box(g,x,6.16,z,w,.32,d,tiled(w,d,stone,0x716477))
 }
 function lintel(x,z,side){
  const a=group(g,x,0,z);
  if(side)a.rotation.y=PI/2;
  for(const s of [-1,1])post(a,s*2.03,0,3.05,.29);
  arch(a,0,3.05,0,2.03,.53);
  box(a,0,5.22,0,4,1.56,.57,tiled(4,1.56));
  for(const s of [-1,1])wall(x+(side?0:2*s),z+(side?s*2:0),.53,.53,0)
 }
 for(const {x,z,w,d,doors} of layout){
  slab(x,z,w*2,d*2,x>0?0x819bc6:x<0?0xc39d8a:0xb3adbe);
  for(const [key,dx,dz] of [['W',-1,0],['E',1,0],['N',0,-1],['S',0,1]]){
   const X=x+dx*w,Z=z+dz*d,r=dx?d:w;
   if(!doors.includes(key)){
    wall(X,Z,dx?.6:2*r+.5,dx?2*r+.5:.6);
    continue
   }
   for(const s of [-1,1]){
    const a=s*(r+2)/2;
    wall(X+(dx?0:a),Z+(dx?a:0),dx?.6:r-2,dx?r-2:.6)
   }
   lintel(X,Z,!!dx);
   if(key==='N'||key==='E'){
    slab(X+dx*2,Z+dz*2,4,4);
    for(const s of [-1,1])wall(X+dx*2+s*2*dz,Z+dz*2+s*2*dx,dx?4:.5,dx?.5:4)
   }
  }
  if(salt){lockBay(W,x,z,w,d);continue}
  if(mill){timberBay(W,x,z);continue}
  for(const s of [-1,1])for(const t of [-1,1]){
   const X=x+s*(w-.7),Z=z+t*(d-.7);
   post(g,X,Z,6,.48);wall(X,Z,.82,.82,0);
   lamp(X-.48*s,2.14,Z-.48*t);
   if(x){
    const a=group(g,X-s*.12,0,z+t*3.62);a.rotation.y=-s*PI/2;
    sprite(a,x<0?'undead':'sacred',x<0?3:t<0?0:1,0,2.52,0,4.1,5,0xffffff,true);
    halo(a,0,2.35,.22,4,x<0?0xff7427:0x2daaff,.27)
   }
  }
  if(x===0)inlay(g,x,z,3.1,d*2-.24,z===-40?0x740e22:0x382142);
  if(x<0&&z!==12){
   for(const t of [-1,1]){
    const X=x+t*3.87;
    box(g,X,.46,z+2.85,1.65,.91,2.72,steel);
    box(g,X,.99,z+2.85,1.84,.18,2.85,tiled(2,3,stone));
    wall(X,z+2.85,1.84,2.85,0,iron,1.08);
    for(const k of [-1,1])taper(g,X+k*.52,1.1,z+2.23,.62)
   }
  }
  if(x===18&&z===-4){
   for(const k of [-1,1]){
    const pool=box(g,x,.036,z+3.83*k,10,.04,2.81,0x417fa9);
    pool.material=new T.MeshPhongMaterial({map:paving,color:0x37afff,emissive:0x14395b});
    for(const a of [-1,1])halo(g,x+4*a,.19,z+3.83*k,4,0x56cdff,.65)
   }
  }
  if(x!==0&&z===12){
   for(const t of [-1,1])for(let j=-1;j<=1;j++){
    const X=x+t*4.42,Z=z+j*3;
    if(x<0){
     sprite(g,'depths',5,X,2.01,Z,3.55,4.5,0xffffff,true).rotation.y=-t*PI/2;
     wall(X,Z,.6,3,0)
    }else{
     box(g,X,.98,Z,.24,1.96,2.36,oak);wall(X,Z,.54,2.36,0);
     for(const a of [-1,1]){
      line(g,[X-t*.21,.24,Z+a*.8],[X-t*.21,2.32,Z-a*.8],.062,steel);
      line(g,[X-t*.21,.36,Z+a*.26],[X-t*.21,.84,Z+a*.92],.058,gold)
     }
     cyl(g,X-t*.38,1.46,Z,.58,.58,.16,iron,12).rotation.z=PI/2;
     gem(g,X-t*.52,1.46,Z,.13,.24,.24,gold)
    }
   }
  }
 }
 if(salt)buildLock(W);
 else if(mill)buildPress(W);
 else{
 // Exit, crossing and choir. The brass bell is operated directly with E.
 box(g,0,1.8,17.58,3,3.6,.18,oak);
 tablet(g,0,3.35,17.45,2.7,'Priests’ Crypt',PI);
 for(const s of [-1,1]){
  lamp(s*1.84,2.48,17.25);
  for(const z of [8,-4,-21]){
   const x=s*3.83;
   post(g,x,z,6,.44);wall(x,z,.91,.91,0);
   lamp(x,2.4,z+.52);cyl(g,x,3.03,z,.51,.51,.16,gold,12)
  }
  for(const z of [14,10]){
   sprite(g,'undead',3,6.51*s,2.5,z,4.4,5.16,0xffffff,true).rotation.y=-s*PI/2
  }
  for(const z of [-17,-23]){
   sprite(g,'sacred',3,6.49*s,2.77,z,3,4.72,0xffffff,true).rotation.y=-s*PI/2
  }
 }
 for(const z of [8,-4,-21])arch(g,0,3.37,z,3.83,.61);
 W.bell=group(scene,0,2.15,-20);
 bell(W.bell,1.83);wall(0,-20,1.54,1.54,0);
 for(let j=0;j<11;j++)hoop(g,0,3.04+j*.29,-20,.2,.043,gold,12).rotation.y=j%2*PI/2;
 W.grille=group(scene,0,0,-26);
 for(let i=-4;i<=4;i++)box(W.grille,i*.41,2.3,0,.106,4.6,.14,iron);
 for(const y of [.37,1.44,3.5])box(W.grille,0,y,0,3.74,.17,.177,gold);
 wall(0,-26,4,.48,0);W.bars=W.walls.at(-1);
 // The Black Nave has a crimson aisle between two rows of bone shrines.
 for(const k of [-1,1]){
  for(const z of [-34,-40,-46]){
   const x=k*6.83;
   post(g,x,z,6,.64);wall(x,z,1.26,1.26,0);
   lamp(x-k*.76,2.57,z);
   sprite(g,'undead',3,k*9.56,2.88,z,5.8,5.91,0xffffff,true).rotation.y=-k*PI/2;
   for(const y of [.48,4.7])cyl(g,x,y,z,.79,.79,.16,gold,12)
  }
  for(const x of [3.84,7.36]){
   sprite(g,'sacred',3,k*x,2.97,-49.56,3.31,5.85,0xffffff,true);
   for(let i=0;i<4;i++)taper(g,k*(x-.75+.51*i),0,-48.69,1.63-i*.29)
  }
 }
 seal(g,0,-40,4.32);
 rose(g,0,3.52,-49.51,2.23);
 halo(g,0,3.54,-49.23,8,0xff2824,.56);
 }
 W.treasure=(salt?salvage:mill?crates:caches).map(({x,z})=>{
  const chest=group(scene,x,0,z);strongbox(chest);
  chest.rotation.y=z>0?PI:0;
  halo(chest,0,1.12,0,2.74,0xffac37,.41);
  chest.spark=gem(chest,0,1.63,0,.083,.19,.083,fire);
  shade(g,x,z,2.64,1.5);wall(x,z,1.1,.75,0,iron,1.2);
  chest.collider=W.walls.at(-1);return chest
 });
 encounters(W,salt?tideGuard:mill?crew:buried);batch(g);return W
}

// West market, parish close and garden. The north arcade spans the lane
// without a threshold, so riders can pass all the way to Cloister Lane.
function cathedralSquare(W){
 const {base:g,wall,lamp}=W;
 const stonework=tiled(3.4,1.35,ashlar),cap=tiled(3,.55,ashlar,0xffeacf);
 function stall(x,z,a,id){
  const hut=group(g,x,0,z);hut.rotation.y=a;
  // Recessed stand and counter behind the illustrated wares.
  for(const s of [-1,1]){
   box(hut,s*1.42,1.29,-.49,.12,2.58,.14,oak);
   box(hut,0,2.51,s*.43,3.38,.085,.98, id===2?0xe7c792:0x902f34).rotation.x=s*.34
  }
  box(hut,0,.52,-.08,2.85,1.04,1.18,oak);
  box(hut,0,1.06,-.07,3.04,.12,1.34,oak);
  sprite(hut,id===2?'autumn':'town',id,0,1.3,.68,3.56,3.08,0xffffff,true);
  shade(g,x,z,4.6);wall(x,z,a===PI/2?1.46:3.2,a===PI/2?3.2:1.46,0)
 }
 stall(-9.83,-4.86,PI/2,2);stall(-9.83,-1.21,PI/2,0);
 stall(-9.78,6.57,PI,2);stall(-18.22,-.47,0,2);stall(-21.53,-.47,0,1);
 stall(-26.81,6.52,PI,2);
 const cart=group(g,5.87,0,-1.28);cart.rotation.y=-.39;
 for(const side of [-1,1]){
  hoop(cart,.37,.55,.56*side,.51,.085,oak,14);
  box(cart,-.57,.59,side*.42,2.04,.09,.09,oak,.06)
 }
 box(cart,.42,.8,0,1.72,.46,.91,oak);
 sprite(cart,'autumn',3,0,.89,.64,2.99,2.67,0xffffff,true);
 wall(5.87,-1.28,2.7,1.47,0,null,1.16);shade(g,5.87,-1.28,3.72);
 parishClose(W,stonework,cap)
}
function parishClose(W,stonework,cap){
 // Offset the wall, gate, plots and arcade together to keep the east lane clear.
 const offset=4,g=group(W.base,offset,0,0);
 const wall=(x,...args)=>W.wall(x+offset,...args),lamp=(x,...args)=>W.lamp(x+offset,...args);
 const leaf=(x,y,z,w,h)=>sprite(g,'autumn',7,x,y,z,w,h,0xffffff,true);
 // Stone boundary with a clear three-metre entrance between the piers.
 function parapet(x,z,w,d){
  box(g,x,.55,z,w,1.1,d,stonework);
  box(g,x,1.12,z,w+.08,.16,d+.08,cap);wall(x,z,w,d,0)
 }
 parapet(15,-12.5,12,.38);
 for(const s of [-1,1]){
  const x=15+s*6;
  parapet(x,-7.05,.38,11);
  parapet(15+s*3.82,-1.6,4.36,.42);
  for(const z of [-1.6,-5.23,-8.87,-12.5]){
   box(g,x,.74,z,.57,1.48,.57,stonework);
   box(g,x,1.51,z,.71,.17,.71,cap);
   cyl(g,x,1.81,z,.04,.42,.48,cap,4).rotation.y=PI/4
  }
  const pier=15+s*1.64;
  post(g,pier,-1.6,2.65,.36);wall(pier,-1.6,.7,.7,0);
  lamp(pier,2.03,-1.11);
  cyl(g,pier,3.29,-1.6,.015,.46,1.35,stonework,6);
  leaf(x-s*.5,.81,-1.32,1.82,1.94)
 }
 arch(g,15,2.65,-1.6,1.64,.48);
 box(g,15,4.78,-1.6,.11,1.04,.13,gold);
 box(g,15,4.92,-1.6,.64,.1,.13,gold);
 const plots=graves.map(({plot:[x,z]})=>[x-offset,z]);
 for(const [i,[x,z]] of [...plots,[18,-9.4],[10.35,-4.9],[10.35,-8.6],[19.76,-5.45],[19.58,-9.02]].entries()){
  const w=i<3?1.42:.94,h=i<3?1.39:1.02;
  box(g,x,.19,z,w,.39,2.3,stonework);wall(x,z,w,2.3,0,null,.4);
  box(g,x,.48,z-.72,w*.7,.23,.51,cap);
  box(g,x,.58+h/2,z-.72,.24,h,.22,cap);
  box(g,x,.58+h*.68,z-.72,w*.77,.21,.21,cap);
  if(i<3)box(g,x,.83,z-.585,.12,.12,.07,gold,PI/4);
  shade(g,x,z,w*1.74,3.37)
 }
 // Recessed east walk, then a ten-bay view back toward the monks' wing.
 for(const [x,z,n,a] of [[6,-19.57,6,0],[21,-19.57,3,-PI/2]]){
  const walk=group(g,x,0,z);walk.rotation.y=a;
  for(let j=0;j<=n;j++){
   const u=j*2.5;
   if(j||!a){
    post(walk,u,0,2.68,.23);
    wall(x+u*cos(a),z-u*sin(a),.43,.43,0)
   }
   if(j<n)arch(walk,u+1.25,2.68,0,1.25,.33)
  }
  box(walk,n*1.25,3.62,0,n*2.5+.41,.37,.48,stonework);
  for(const s of [-1,1])box(walk,n*1.25,4.06,s*.88,n*2.5+.65,.13,2.03,tiled(6,2,shingles)).rotation.x=s*.42
 }
 bench(g,17.67,-13.78,3.46);wall(17.67,-13.78,3.46,.59,0,null,1.09);
 lamp(19.79,2,-13.92,true);lamp(10.84,2,-18.34,true);
 for(const [x,z] of [[15,-11.85],[21,-12.5]]){
  box(g,x,.41,z,1.02,.82,1.02,stonework);
  sprite(g,'autumn',4,x,2.28,z+.2,3.2,3.11,0xffffff,true);
  wall(x,z,1,1,0)
 }
}

// Exposed joists, diagonal braces and lanterns mark the mill's six workshops.
function timberBay(W,x,z){
 const {base:g,wall,lamp}=W;
 for(const s of [-1,1]){
  const X=x+5*s;
  box(g,X,5.59,z,.52,.73,12,oak);
  for(const t of [-1,1]){
   const Z=z+3.78*t;
   box(g,X,2.8,Z,.53,5.6,.53,oak);wall(X,Z,.58,.58,0);
   box(g,X-s*1.1,4.66,Z,.33,3.07,.37,oak,s*.74);
   for(const y of [.26,1.03,3.8,5.06])box(g,X,y,Z,.62,.18,.62,iron);
   lamp(X-.44*s,2.37,Z-.34*t)
  }
 }
 for(const dz of [-3.78,0,3.78])box(g,x,5.71,z+dz,13.5,.48,.39,oak);
 for(const s of [-1,1]){
  box(g,x+s*6.58,1.08,z+4,.13,2,3.44,tiled(3.5,2,boards));
  box(g,x+s*6.58,1.08,z-4,.13,2,3.44,tiled(3.5,2,boards))
 }
 if(!x)inlay(g,x,z,2.72,11.3,0x681a1f)
}
function buildPress(W){
 const {scene,base:g,wall,lamp}=W;
 W.sky.color.setHex(0xf2d5aa);scene.fog.color.setHex(0x29141c);
 function keg(x,z,y=0){
  const a=group(g,x,y,z);
  cyl(a,0,.65,0,.58,.58,1.3,oak,16);
  for(const h of [.09,.32,1,1.23])cyl(a,0,h,0,.603,.603,.08,iron,16);
  shade(g,x,z,2.35,1.86);
  if(!y)wall(x,z,1.16,1.16,0)
 }
 for(const s of [-1,1]){
  for(const z of [7.3,8.53,14.8,16.03]){
   keg(s*5.6,z);
   if(z<13)keg(s*5.6,z,1.3)
  }
  for(const x of [14.5,15.76,20.7,21.96]){
   keg(x,12+2.02*s);keg(x,12+2.02*s,1.3)
  }
  for(const z of [8,15]){
   box(g,3.34*s,2.88,z,.52,5.76,.5,oak);wall(3.34*s,z,.54,.52,0);
   lamp(3.34*s,2.19,z+.41);
   for(const h of [.26,3.74,5.33])box(g,3.34*s,h,z,.61,.21,.59,iron)
  }
  for(const z of [-7.48,-.7]){
   const x=3.55*s;
   box(g,x,.5,z,1.72,1,1.24,oak);
   wall(x,z,1.72,1.24,0);
   for(const t of [-1,1])box(g,x+t*.72,2.01,z,.18,2.35,.24,iron);
   box(g,x,3.2,z,1.96,.33,.54,oak);
   cyl(g,x,2.46,z,.153,.153,1.87,gold,14);
   for(let j=0;j<10;j++)hoop(g,x,1.77+.108*j,z,.177,.039,iron).rotation.x=PI/2;
   box(g,x,1.47,z,1.34,.21,1.14,steel);box(g,x,1.04,z,1.26,.084,1.12,0x982422);
   taper(g,x+s*.6,1.04,z+.5,.56)
  }
  for(const z of [-22,-19,-16]){
   const x=18+s*4;
   box(g,x,.51,z,1.83,1.01,1.76,steel);wall(x,z,1.83,1.76,0);
   for(let i=-2;i<=2;i++)taper(g,x+.33*i,1.02,z+.32*sin(i*5),1.48-.39*Math.abs(i));
   halo(g,x,2.39,z,4,0xffab3a,.47)
  }
  sprite(g,'sacred',3,18+3*s,2.88,-25.63,3.85,5.67,0xffffff,true);
  for(let k=-1;k<=1;k++){
   const x=6.27*s,z=-20+k*2.76;
   box(g,x,1.94,z,.52,3.88,2.68,oak);
   for(let j=0;j<5;j++){
    box(g,x-s*.31,.46+j*.72,z,.52,.1,2.68,oak);
    for(let a=-2;a<=2;a++){
     const h=.72+j*.72+.084*sin(a*9+j);
     box(g,x-s*.39,h,z+.49*a,.34,.43,.42,cream);
     cyl(g,x-s*.572,h,z+.49*a,.096,.096,.041,0x961923).rotation.z=PI/2
    }
   }
   wall(x,z,.96,2.68,0)
  }
 }
 box(g,0,1.84,17.54,2.98,3.68,.24,oak);
 tablet(g,0,3.02,17.38,2.78,'Barley Mill',PI);
 for(const y of [.46,2.36])box(g,0,y,17.39,2.97,.16,.09,iron);
 tablet(g,0,4.28,6.61,3.1,'Stamping Hall');
 tablet(g,6.46,4.19,-4,3.12,'Wheel Pit',-PI/2);
 tablet(g,0,4.22,-9.55,3.12,'Name Vault');
 // Overhead drive shaft and rotating wheel. The brake controls the vault portcullis.
 W.flywheel=group(scene,18,2.66,-4);
 const rim=W.flywheel;
 const brassBand=tiled(2,1,bronze,0xeec694);
 for(const k of [-1,1]){
  box(g,18,1.36,-4+k*.93,.46,2.72,.39,oak);
  for(const y of [.26,2.3])box(g,18,y,-4+k*.93,.61,.22,.52,iron);
  cyl(g,18,2.66,-4+k*1.16,.31,.34,.39,brassBand,16).rotation.x=PI/2
 }
 wall(18,-4.94,.54,.54,0);

 for(const z of [-.4,.4]){
  hoop(rim,0,0,z,2.32,.21,tiled(14,2,boards),40);
  hoop(rim,0,0,z*1.45,2.33,.068,brassBand,40)
 }
 for(let j=0;j<16;j++){
  const a=TAU*j/16;
  for(const s of [-1,1])cyl(rim,2.31*cos(a),2.31*sin(a),s*.611,.086,.086,.14,iron,8).rotation.x=PI/2;
  box(rim,2.42*cos(a),2.42*sin(a),0,.37,.41,1.07,oak,a);
  if(!(j%2))box(rim,1.19*cos(a),1.19*sin(a),0,2.32,.27,.37,oak,a)
 }
 for(const s of [-1,1]){
  cyl(rim,0,0,.53*s,.57,.57,.56,iron,20).rotation.x=PI/2;
  hoop(rim,0,0,.82*s,.39,.085,brassBand)
 }
 batch(rim);wall(18,-4,5.24,1.25,0);
 box(g,18,.25,-2.65,1.49,.5,1,steel);wall(18,-2.65,1.49,1,0);
 W.lever=group(scene,18,.49,-2.65);
 cyl(W.lever,0,.64,0,.092,.092,1.28,iron);
 gem(W.lever,0,1.26,0,.21,.22,.21,bright(0xf58124));
 tablet(g,18,.32,-2.13,1.25,'Brake');lamp(15.18,2.46,-3.19,true);
 W.shutter=group(scene,0,0,-10);
 for(let j=-4;j<=4;j++)box(W.shutter,j*.406,2.32,0,.14,4.6,.18,iron);
 for(const y of [.35,1.75,3.08])box(W.shutter,0,y,0,3.77,.28,.24,oak);
 tablet(W.shutter,0,1.76,.16,2.84,'Brake · East');
 wall(0,-10,4,.49,0);W.lock=W.walls.at(-1);
 rose(g,0,3.61,-25.57,2.06);
 box(g,0,.63,-23.8,4.31,1.26,1.57,steel);
 box(g,0,1.26,-23.8,4.59,.18,1.68,tiled(4.6,2,stone));
 wall(0,-23.8,4.49,1.59,0);
 W.tablets=group(scene,0,1.36,-23.8);
 for(let i=-2;i<=2;i++){
  box(W.tablets,i*.55,.14,0,.49,.28,.93,cream);
  for(let j=0;j<5;j++)box(W.tablets,i*.55,.287,.134*j-.29,.28,.014,.036,0x682a1b);
  cyl(W.tablets,i*.55,.31,.325,.088,.09,.05,0x941721)
 }
 W.sealLight=halo(scene,0,2.18,-23.68,4.28,0xff7744,.73);
 for(const x of [-1.74,1.74])taper(g,x,1.36,-23.84,.94)
}

function showForest(W,x,z){
 const a=Math.floor(x/16),b=Math.floor(z/16),id=a*1024+b;
 if(W.forestCell===id)return;
 W.forestCell=id;
 const pool=W.forestPool;
 let count=0;
 for(let i=Math.floor(a/2)-5;i<=Math.floor(a/2)+5;i++){
  for(let j=Math.floor(b/2)-5;j<=Math.floor(b/2)+5;j++){
   const grove=W.thickets.get(i*1024+j);
   if(!grove)continue;
   for(const [tx,ty,tz,h,type] of grove){
    if((tx-a*16-8)**2+(tz-b*16-8)**2>135**2)continue;
    if(!pool[count])pool.push(add(W.scene,new T.Sprite(W.canopy[type])));
    const tree=pool[count++];tree.visible=true;tree.material=W.canopy[type];
    tree.position.set(tx,ty,tz);tree.scale.set(type?h:.8*h,h,1)
   }
  }
 }
 for(let k=count;k<pool.length;k++)pool[k].visible=false
}

function roadCountry(W){
 const {base:g,wall,lamp,scene}=W;
 // Road signs sit at the actual forks, outside the horse's clearance.
 for(const [x,z,yaw,name] of [[48,91,-2.85,'Reedcross'],[145,39,-1.42,'Reedcross'],[122,193,-1.34,'Pilgrim Ford'],[289,56,-.86,'Copper Gate'],[-126,56,1.23,'Red Viaduct'],[30,-136,0,'Northglass']]){
  const post=group(g,x,0,z);post.rotation.y=yaw;
  box(post,0,1.69,0,.22,4.41,.22,oak);
  box(post,0,2.82,0,3.94,.88,.23,oak);
  for(const s of [-1,1])tablet(post,0,2.82,.124*s,3.84,name,s<0?PI:0);
  wall(x,z,.22,.22,0)
 }
 for(const b of reedHomes){
  townHouse(W,b);
  W.interiors.at(-1).position.y=elevation(b.x,b.z);
  box(g,b.x,-.018,301.54,2.42,.13,3.26,tiled(2,3,paving))
 }
 box(g,566,-.017,300,47,.14,3.4,tiled(47,3,setts));
 // A timber quay backed by willows. Piles and low boats sit along the banks.
 for(const side of [-1,1]){
  const x=565+side*13;
  const pond=group(g,x,0,290);
  cyl(pond,0,.054,0,1,1,.043,0x285474,40).scale.set(9.3,.043,4.45);
  for(let k=0;k<50;k++){
   const a=k*2.4;
   box(pond,8*cos(a)*sin(a*.46),.085,3.46*sin(a),.32+.44*cos(a)**2,.01,.055,0x80a3b0);
   if(k%2)sprite(pond,'prop',1,9.34*cos(a),.47,4.39*sin(a),1.65,1.4,0x9fbe75)
  }
  for(let k=0;k<11;k++)box(pond,0,.16,k*.51,2.47,.22,.48,oak);
  for(const s of [-1,1]){
   cyl(pond,1.1*s,.37,0,.092,.11,1.04,oak);
   cyl(pond,1.1*s,.37,4.4,.092,.11,1.04,oak)
  }
  for(let j=-3;j<=3;j++){
   const plank=group(pond,3.12,.26,j*.49);
   box(plank,0,0,0,1.65-j*j*.12,.29,.54,oak);
   for(const s of [-1,1])box(plank,s*(.78-.061*j*j),.21,0,.14,.35,.62,oak,0,-s*j*.17)
  }
  for(const dz of [284,294,298])lamp(565+side*3.92,2.32,dz,true);
  for(const z of [285,296,313])sprite(g,'autumn',1,565+side*23,5.41,z,12,11.65)
 }
 for(let k=-1;k<=1;k++){
  const x=565+k*8;
  for(const s of [-1,1]){
   box(g,x+s*3.94,2.26,297,.14,4.52,.16,oak);
   for(let i=0;i<5;i++){
    const u=i*.64+.35;
    box(g,x+s*u,3.73+.05*u*u,297,.48,.68,.076,i%2?0xbc8436:0x225066,0,s*.08)
   }
  }
  box(g,x,4.46,297,8,.12,.13,oak);
  if(!k)for(const s of [-1,1])tablet(g,x,3.91,297+s*.12,4.91,'Reedcross',s>0?0:PI)
 }
 W.roadFires=posts.map(([name,x,z],i)=>{
  const site=group(g,x,0,z);
  const h=elevation(x,z);
  // Keep the crossing clear. Each plinth stands on the south verge.
  const plinth=group(site,0,0,7);
  for(const y of [.13,.38,.62])cyl(plinth,0,y,0,1.44-y,1.58-y,.26,steel,12);
  cyl(plinth,0,1.13,0,.84,.58,.82,tiled(2,1,bronze),16);
  hoop(plinth,0,1.49,0,.84,.075,gold).rotation.x=PI/2;
  wall(x,z+7,1.58,1.58,0);
  const flame=group(scene,x,h+1.93,z+7);
  gem(flame,0,0,0,.28,.66,.28,fire,1);
  halo(flame,0,0,0,4.8,0xffb12d,.74);
  for(const s of [-1,1]){
   tablet(plinth,0,1.08,s*.85,2.74,name,s<0?PI:0);
   lamp(x+4.6*s,2.6,z+8,true)
  }
  if(i===0||i===1){
   const tower=group(site,0,0,-11);
   const height=i?13:9;
   for(const y of [0,height*.56,height]){
    cyl(tower,0,y,0,3.38,3.51,.48,tiled(8,1,stone),12)
   }
   cyl(tower,0,height*.5,0,3,3.15,height,tiled(17,height,stone),12);
   for(let j=0;j<12;j++){
    const a=j*TAU/12;
    box(tower,3*sin(a),height+.76,3*cos(a),.87,1.12,.76,steel,0,a);
    box(tower,3.07*sin(a),height-2.14,3.07*cos(a),.34,1.58,.21,light,0,a)
   }
   if(i)cyl(tower,0,height+3,0,.08,3.24,6.2,tiled(10,7,shingles),12);
   wall(x,z-11,6.1,6.1,0)
  }else if(i===2){
   for(const s of [-1,1])for(let k=-2;k<=2;k++){
    sprite(site,'autumn',k%2?1:0,s*11,4.36,k*5,9,9.3);
    wall(x+s*11,z+k*5,.67,.67,0)
   }
   for(const side of [-1,1])bench(site,side*3.5,9,3)
  }else{
   const span=group(site);
   span.rotation.y=i===4?.89:PI/2;
   const bays=i===3?[-10,0,10]:[0];
   for(const dx of bays){
    for(const side of [-1,1]){
     const a=dx+side*5;
     post(span,a,0,5.3,.72);wall(x+a*cos(span.rotation.y),z-a*sin(span.rotation.y),1.3,1.3,0);
     for(const side of [-1,1]){
      box(span,a,4.36,.84*side,.97,2.54,.075,i===5?0xa12f21:0x99291a);
      box(span,a,4.58,.897*side,.14,1.98,.05,gold);
      box(span,a,4.98,.899*side,.72,.14,.05,gold)
     }
    }
    arch(span,dx,5.26,0,5,.95);
    box(span,dx,8.9,0,10.11,.8,1.76,tiled(10,1,stone))
   }
   box(span,0,6.13,0,4.78,.95,.2,oak);
   for(const s of [-1,1]){
    box(span,s*1.72,7.42,0,.1,2.6,.12,iron);
    tablet(span,0,6.13,s*.119,4.72,name,s<0?PI:0)
   }
  }
  return flame
 })
}

// The wagon is deliberately off the road. Its torn red hood can be seen
// from both directions, while the patient lies clear of the wheel collision.
function wreckSite(W){
 const [x,z]=wreck;
 const g=group(W.base,x,0,z),body=group(g,0,.78,0);
 body.rotation.z=.156;body.rotation.x=.12;
 W.wall(x,z,2.15,3.78,0);
 shade(g,0,0,5.58,6.21);
 // A line of pines and a verge of foxgloves silhouette the torn canopy.
 for(let i=0;i<8;i++){
  const a=.44+i*.334,h=7+4*sin(i*1.91)**2;
  const tx=cos(a)*9,tz=-sin(a)*9;
  sprite(g,'prop',0,tx,h*.45,tz,.83*h,h,0xa3b49d);
  shade(g,tx,tz,4.5);
 }
 for(let i=0;i<22;i++){
  const a=i*.219-.61,r=4.9+sin(i*4.3)*1.55;
  sprite(g,'prop',1,cos(a)*r,.34,-sin(a)*r,1.79,1.12,i%3?0xc2be7a:0xffb684)
 }
 box(body,0,0,0,2.06,.19,3.52,oak);
 const paint=tiled(3,3,boards,0xb43528),canvas=tiled(3,3,limewash,0xc42a22);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)box(body,s*.95,.17+i*.174,0,.114,.148,3.45,paint);
  for(const t of [-1,1]){
   box(body,s*1.04,.42,t*1.48,.128,1,.163,oak);
   for(let j=0;j<2;j++)gem(body,s*1.119,.19+j*.48,t*1.48,.048,.058,.061,gold)
  }
  box(body,s*.59,-.11,2.66,.128,.141,2.42,oak).rotation.x=.14;
  const wheel=group(body,1.13*s,-.13,-1.09);wheel.rotation.y=Math.PI/2;
  hoop(wheel,0,0,0,.69,.085,oak);hoop(wheel,0,0,0,.77,.038,iron);
  for(let j=0;j<6;j++)box(wheel,0,0,0,1.34,.061,.07,oak,j*PI/6);
  cyl(wheel,0,0,0,.18,.18,.4,iron).rotation.x=PI/2
 }
 for(const t of [-1.54,-.15,1.35]){
  for(const s of [-1,1])box(body,s*.96,1.1,t,.066,1.31,.063,oak);
  for(let j=-4;j<=4;j++){
   const a=j*.34;
   box(body,.97*sin(a),1.63+.97*cos(a),t,.4,.07,.073,oak,-a)
  }
 }
 for(let j=-5;j<=5;j++){
  const a=j*.301,len=2.6+.45*cos(11*j);
  box(body,1.012*sin(a),1.61+1.012*cos(a),len/2-1.65,.33,.066,len,canvas,-a)
 }
 const linen=tiled(2,2,limewash,0xe0b97a),cord=0x643219;
 function parcel(parent,x,y,z,w,h,d,angle){
  const p=group(parent,x,y,z);p.rotation.y=angle;
  box(p,0,0,0,w,h,d,linen);
  box(p,0,0,0,.038,h+.012,d+.011,cord);
  box(p,0,0,0,w+.012,h+.014,.033,cord);
  box(p,0,0,0,w+.014,.033,d+.014,cord);
  cyl(p,0,h/2+.012,0,.07,.077,.034,0x8b1813);
  if(h>.25)cyl(p,0,0,d/2+.012,.074,.08,.032,0x8b1813).rotation.x=PI/2
 }
 for(let i=0;i<6;i++)parcel(body,(i%3-1)*.49,.42,i>2?.34:-.54,.44,.66,.66,0);
 const fallen=group(g,-1.76,.11,2.14);
 fallen.rotation.x=PI/2;
 hoop(fallen,0,0,0,.71,.09,oak);
 for(let j=0;j<5;j++)box(fallen,0,0,0,1.35,.064,.08,oak,j*PI/5);
 for(let i=0;i<4;i++){
  const a=-1.97+i*.43+sin(i*2.5)*.68,b=3.75+i*.58;
  shade(g,a,b,1.1);parcel(g,a,.08,b,.34,.15,.51,i*.71)
 }
 W.lamp(x-1.26,1.68,z+1.76,true);
 const victim=W.patient=group(W.scene,merren[0],elevation(...merren),merren[1]);
 box(victim,0,.07,0,.91,.13,2.23,tiled(1,2,boards));
 shade(victim,0,0,2.3,4.1);
 box(victim,0,.162,.33,.82,.18,1.52,tiled(2,3,limewash,0x276576));
 for(let s of [-1,1])box(victim,s*.36,.258,.33,.032,.02,1.47,gold);
 box(victim,0,.17,-.73,.806,.18,.64,cream);
 const head=sprite(victim,'sleep',1,0,.29,-.686,.74,.74,0xffffff,true);
 head.rotation.x=-1.34;
 halo(victim,0,.4,-.7,1.96,0x8bddff,.48);
 const light=W.wardenPennant=group(W.scene,550.2,elevation(550.2,302),302);
 box(light,0,2.68,0,.16,5.4,.15,oak);
 box(light,0,4.97,0,1.66,.095,.1,gold);
 for(const s of [-1,1]){
  box(light,0,3.91,.1*s,1.36,2.05,.04,tiled(1,2,limewash,0x175c69));
  for(const angle of [0,Math.PI/4])box(light,0,4.04,.129*s,.58,.58,.044,gold,angle);
  gem(light,0,4.04,.17*s,.175,.216,.082,fire)
 }
}

// Sea-green masonry, overhead feed pipes and brass depth gauges.
function lockBay(W,x,z,w,d){
 const {base:g,lamp,wall}=W;
 const pipe=tiled(2,2,bronze,0x9fcdba);
 for(const s of [-1,1]){
  const X=x+s*(w-1.15);
  cyl(g,X,5.23,z,.34,.34,d*2,pipe,12).rotation.x=PI/2;
  for(const t of [-1,1]){
   const Z=z+t*(d-1.35);
   post(g,X,Z,6,.51);wall(X,Z,1,1,0);
   for(const y of [.26,.63,4.1,5.16])cyl(g,X,y,Z,.6,.6,.16,pipe);
   if(s===t)lamp(X-s*.54,2.31,Z-t*.52);
   for(let i=0;i<6;i++)box(g,X,1+i*.26,Z-t*.51,i%2?.19:.37,.05,.06,fire)
  }
  box(g,x,.018,z+s*(d-.57),2*w-.58,.03,.12,pipe);
  if(!x){
   for(let j=-2;j<=2;j++){
    const a=group(g,X-s*.08,0,z+j*1.97);a.rotation.y=-s*PI/2;
    box(a,0,4.85,0,1.8,.28,.54,pipe);
    if(j===0&&z!==17)continue;
    for(let k=0;k<8;k++)hoop(a,0,4.62-k*.42,0,.27,.054,pipe,10).rotation.y=k%2*PI/2
   }
  }
 }
 if(!x)return;
 const outer=x+Math.sign(x)*6.13;
 if(x<0&&z===0){
  // Evaporation pans with sharp white salt crystals.
  for(const k of [-1,1]){
   const u=x+k*4;
   box(g,u,.21,4,3.39,.42,2.49,tiled(3,2,ashlar));
   wall(u,4,3.39,2.49,0,iron,.46);
   for(let i=0;i<20;i++)gem(g,u+1.26*sin(9*i),.47,4+.8*cos(i),.3,.11+.46*cos(i)**2,.31,0xacc7cc)
  }
 }else if(x<0){
  for(const k of [-1,1]){
   const u=x+k*3.98;
   cyl(g,u,4.81,z,.072,.072,2.38,pipe);
   cyl(g,u,3.63,z,1.21,.78,.41,pipe);
   for(let i=-1;i<=1;i++)line(g,[u,4.91,z],[u+i*1.13,3.74,z],.032,gold)
  }
  sprite(g,'sacred',3,outer,2.73,z,4.6,5,0xffffff,true).rotation.y=PI/2;
 }else if(!z){
  for(const t of [-1,1])for(let j=0;j<17;j++){
   const a=outer-.7*cos(j*2.3),b=t*(2.2+3*sin(j)**2),h=1.24+.46*cos(j);
   cyl(g,a,h/2,b,.019,.045,h,0x73733e,5);cyl(g,a,h,b,.053,.053,.44,0xa16933,6)
  }
  for(let k=0;k<5;k++)sprite(g,'prop',1,outer-1,.55,-4+k*2,2,1.4,0x8cb48b)
 }else{
  for(const t of [-1,1]){
   const raft=group(g,x+t*3.65,0,z-4.48);
   wall(x+t*3.65,z-4.48,4.5,1.95,0,iron,.8);
   for(let i=-3;i<=3;i++)box(raft,i*.64,.34,0,.61,.18,1.8,oak);
   for(const k of [-1,1]){box(raft,0,.53,k*.92,4.5,.54,.15,oak);hoop(raft,k*1.6,.89,0,.32,.083,gold)}
  }
 }
}
function buildLock(W){
 const {scene,base:g,lamp,wall}=W;
 scene.fog.color.setHex(0x0a2734);scene.fog.density=.045;
 W.sky.color.setHex(0x8dd9e5);
 const copper=tiled(3,3,bronze,0xc9ac79);
 const water=new T.MeshPhongMaterial({map:paving,color:0x178997,emissive:0x093d45,opacity:.67,transparent:true,depthWrite:false});
 W.flood=[-1,1].map(s=>{
  const pool=group(scene,s*20,.26,-9);
  box(pool,0,0,0,13.56,.015,31.5,water);
  for(let j=0;j<32;j++)box(pool,5.6*cos(j*3.2),.022,14.7*sin(j),.35+.6*cos(j)**2,.009,.044,bright(0x4ba2a7));
  return pool
 });
 box(g,0,1.85,22.54,3.15,3.7,.22,oak);
 tablet(g,0,3.19,22.4,3,'Eastwatch',PI);
 for(const s of [-1,1]){
  lamp(s*1.92,2.18,22);
  for(const z of [14,19]){
   const a=group(g,s*5.9,0,z);
   for(let i=-2;i<=2;i++)cyl(a,i*.49,2.36,0,.183,.183,4.76,copper,12);
   box(a,0,4.79,0,2.59,.4,.52,copper);wall(s*5.9,z,2.58,.52,0)
  }
  tablet(g,s*8.37,3.84,0,3.86,s<0?'Salt Pans':'Reed Beds',-s*PI/2);
  lamp(s*3.48,2.31,-6.29);lamp(s*3.48,2.31,-24.3);
 }
 for(const z of [0,-18])hoop(g,0,.06,z,3.1,.046,copper,48).rotation.x=PI/2;
 // A one-way return passage, opened from the bell end.
 W.sluice=group(scene,0,0,-9);
 for(let j=-5;j<=5;j++)box(W.sluice,j*.36,2.46,0,.105,4.96,.15,iron);
 for(const y of [.2,2.63,3.89])box(W.sluice,0,y,0,4,.16,.19,copper);
 wall(0,-9,4,.26,0);W.sluiceWall=W.walls.at(-1);
 const wheel=W.diverter=group(scene,0,1.38,0);
 box(g,0,.59,0,.69,1.18,.72,oak);wall(0,0,1,.94,0);
 hoop(wheel,0,0,.45,1.02,.126,copper,32);
 for(let j=0;j<6;j++)box(wheel,0,0,.45,2.58,.091,.12,copper,j*PI/6);
 cyl(wheel,0,0,.46,.29,.29,.41,copper).rotation.x=PI/2;
 gem(wheel,0,.91,.57,.14,.24,.14,cyan);
 halo(wheel,0,0,.67,2.81,0xfaa843,.46);
 tablet(g,0,3.69,-6.49,4,'Toll House');
 arch(g,0,2.73,-24.2,3.05,.5);
 for(const s of [-1,1])post(g,s*3.04,-24.21,2.74,.42);
 const cloche=group(g,0,3.1,-23.86);bell(cloche,2.41);
 W.cord=group(scene,0,0,-23.8);
 cyl(W.cord,0,1.71,0,.055,.055,2.68,copper);
 hoop(W.cord,0,.67,0,.27,.048,gold);halo(W.cord,0,.74,.09,2.85,0x6ddfff,.82);
 wall(0,-24.1,1.75,1.05,0)
}

// Shared models, independent transforms. Keep portable objects out of the
// building batches so removal never leaves a painted copy behind.
const portableModels=new Map();
export function portableModel(type){
 if(!portableModels.has(type)){
  const g=new T.Group(),brass=0xffc45e,ruby=0xcc2341;
  const turn=(y,a,b,h,color)=>cyl(g,0,y,0,a,b,h,color,16);
  const ring=(y,r,t,col)=>hoop(g,0,y,0,r,t,col,18).rotation.x=PI/2;
  shade(g,0,0,.7,.57);
  if(type==='book'){
   for(const y of [.012,.094])box(g,0,y,0,.34,.022,.426,0x802032);
   box(g,0,.051,0,.315,.073,.4,cream);
   box(g,-.158,.055,0,.034,.098,.423,0x511722);
   for(const z of [-.183,.183])box(g,0,.108,z,.31,.01,.018,brass);
   for(const x of [-.126,.126])box(g,x,.108,0,.015,.012,.366,gold);
   box(g,0,.109,0,.031,.016,.254,brass);box(g,0,.111,-.045,.16,.016,.029,brass);
   gem(g,0,.126,-.045,.037,.025,.036,ruby)
  }else if(type==='loaf'){
   gem(g,0,.081,0,.25,.123,.16,0xda8031,2);
   for(const x of [-.11,0,.11])gem(g,x,.186-.19*Math.abs(x),0,.026,.022,.096,0xffce80,1).rotation.y=.35
  }else if(type==='apple'){
   for(const x of [-.048,.048])gem(g,x,.126,0,.109,.126,.134,0xe43827,2);
   cyl(g,0,.248,0,.012,.013,.083,0x58351f).rotation.z=-.32;
   gem(g,-.058,.279,0,.084,.022,.046,0x93ba37,1).rotation.z=-.36
  }else if(type==='cup'||type==='silver'){
   const gilt=type==='cup',metal=gilt?0xd19136:0xb3c6d4,h=gilt?.415:.298;
   turn(.025,.081,.134,.047,metal);ring(.026,.114,.01,brass);
   if(gilt){turn(.127,.029,.033,.19,gold);gem(g,0,.116,0,.059,.046,.059,brass,1)}
   turn(gilt?.311:.161,.143,gilt?.042:.108,gilt?.2:.263,metal);
   turn(h-.001,.132,.132,.009,0x432514);ring(h,.143,.013,brass);ring(h-.054,.127,.008,brass);
   for(let i=0;i<8;i++)gem(g,.131*sin(i*PI/4),h-.052,.131*cos(i*PI/4),.019,.028,.019,gilt?ruby:0x477594)
  }else if(type==='purse'){
   gem(g,0,.128,0,.181,.138,.143,0x68301d,2);
   turn(.261,.113,.053,.105,0x763c1f);ring(.229,.102,.017,brass);ring(.25,.098,.011,0x44201a);
   for(let i=0;i<6;i++)gem(g,.071*sin(i*PI/3),.286,.071*cos(i*PI/3),.05,.059,.053,0x79351e,1);
   for(const dir of [-1,1]){
    for(let j=-3;j<=3;j++){
     const a=j*.28;
     box(g,.174*sin(a),.088,.138*dir*cos(a),.021,.006,.007,0xd79951,0,dir*a)
    }
    box(g,0,.191,.118*dir,.013,.12,.012,brass).rotation.x=-dir*.54;
    cyl(g,0,.124,.147*dir,.054,.054,.017,brass,12).rotation.x=PI/2;
    gem(g,0,.124,.158*dir,.024,.036,.013,0xb97622)
   }
  }else{
   const color=type==='vial'?0xc11f43:0x1497b3;
   gem(g,0,.135,0,.141,.139,.141,color,2);
   turn(.265,.055,.067,.127,color);turn(.333,.045,.04,.074,0xb37942);
   for(const [y,r] of [[.038,.105],[.137,.142],[.297,.069]])ring(y,r,.014,brass);
   for(const z of [-.144,.144])gem(g,0,.137,z,.043,.072,.02,bright(0xffefa8))
  }
  batch(g);portableModels.set(type,g)
 }
 return portableModels.get(type).clone()
}
