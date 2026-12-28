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
 const geo=shape('box',()=>new T.BoxGeometry());
 const m=mesh(g,geo,c,x,y,z);m.scale.set(w,h,d);m.rotation.set(0,ry,rz,'YXZ');return m
}
function cyl(g,x,y,z,a,b,h,c,n=10){
 const r=b||a||1,m=mesh(g,shape('c'+[a/r,b/r,n],()=>new T.CylinderGeometry(a/r,b/r,1,n)),c,x,y,z);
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
function texture(draw,s=512){
 const cn=document.createElement('canvas');cn.width=cn.height=s;draw(cn.getContext('2d'),s);
 const tx=new T.CanvasTexture(cn);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=2;return tx
}
function stoneTex(roof=false){
 return texture((a,s)=>{
 a.fillStyle=roof?'#171c25':'#36383f';a.fillRect(0,0,s,s);
 let n=roof?12:8,h=s/n,w=h*(roof?1:2);
 for(let i=0;i<n;i++)for(let j=-1;j<s/w+1;j++){
 let x=j*w+(i%2)*w/2,y=i*h,l=(roof?25:46)+rnd()*13;
 a.fillStyle='hsl('+(roof?212:219)+','+(roof?22:6)+'%,'+l+'%)';a.beginPath();a.roundRect(x+1,y+1,w-3,h-3,roof?3:6);a.fill();
 a.fillStyle='#ffffff26';a.fillRect(x+5,y+3,w-12,3);
 a.fillStyle='#0003';a.fillRect(x+4,y+h-6,w-8,4);
 for(let k=0;k<12;k++){a.fillStyle=rnd()<.5?'#0000000c':'#ffffff0a';a.fillRect(x+rnd()*(w-16),y+rnd()*(h-10),rnd()*18,rnd()*9)}
 }
 for(let i=0;i<25000;i++){a.fillStyle=i%2?'#0002':'#fff2';a.fillRect(rnd()*s,rnd()*s,2,2)}
 })
}
const stone=stoneTex(),roof=stoneTex(true), tiles=new Map();
function tiled(w,h,t=stone,color=0xffffff){
 let k=[w,h,t.uuid,color].join(':');if(!tiles.has(k)){let map=t.clone();map.repeat.set(w/4,h/4);map.needsUpdate=true;tiles.set(k,new T.MeshLambertMaterial({map,color}))}return tiles.get(k)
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
 if(list.length<10)continue;const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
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
 scene.fog=new T.FogExp2(inside?0x191d30:0x335572,inside?.043:.029);
 let sky=add(scene,new T.HemisphereLight(inside?0xc4defe:0xc2ddff,0xa08a87,inside?.74:1.4));
 let moon=add(scene,new T.DirectionalLight(0x95caff,inside?.48:1.55),7,12,-8);
 const lantern=add(scene,new T.PointLight(0xffc37a,9,7,1.5));
 for(let i=0;i<3;i++)lights.push(add(scene,new T.PointLight(0xff993e,10,6,1.6)));
 function wall(x,z,w,d,h=6,c=tiled(Math.max(w,d),h)){
 walls.push([x-w/2,x+w/2,z-d/2,z+d/2]);if(!h)return;
 const m=box(base,x,h/2,z,Math.max(w,d),h,Math.min(w,d),c);if(w<d)m.rotation.y=PI/2
 }
 function lamp(x,y,z,post=false){
 lamps.push({x,y,z});let g=group(base,x,y,z);
 if(post){box(g,0,-y/2-.1,0,.14,y-.2,.14,oak);box(g,0,-.48,0,.23,.13,.23,iron)}
 cyl(g,0,0,0,.13,.15,.4,fire,6);cyl(g,0,.27,0,.035,.23,.18,iron,6);cyl(g,0,-.25,0,.2,.11,.12,iron,6);
 for(let i=0;i<6;i++)box(g,.14*sin(i*PI/3),0,.14*cos(i*PI/3),.018,.42,.018,iron);
 halo(g,0,0,0,2.5,0xff9425,.7);halo(g,0,0,.1,.8,0xffb54a,.8)
 }
 return {scene,base,walls,wall,lamp,sky,lantern,moon,lights,lamps}
}
function post(g,x,z,h=4,r=.35){
 cyl(g,x,h/2,z,r*.84,r,h,steel,8);
 for(let y of [.17,.45,h-.42,h-.17])cyl(g,x,y,z,r*1.3,r*1.3,.22,0x545664,8)
}
function arch(g,x,y,z,r,t=.4,c=0x969096){
 const n=13;for(let i=0;i<n;i++){let u=PI*(i+.5)/n;
 box(g,x+cos(u)*r,y+sin(u)*r,z,t,(r-t*.38)*PI/n,.65,i===6?0xc2ad91:c,u)}
}
function windowPane(g,x,y,z,r){
 box(g,x,y,z,r*1.2,r*2.45,.1,iron);box(g,x,y,z+.07,r,r*2.2,.08,light);
 for(let i of [-1,0,1])box(g,x,y+i*r*.65,z+.13,r,.045,.1,iron);
 box(g,x,y,z+.13,.05,2.2*r,.09,iron);halo(g,x,y,z+.18,r*3)
}
function cottage(W,x,z,w=6){
 let {base:g,wall}=W;wall(x,z,w,5,4,tiled(w,4,stone,0xb89778));
 for(let i of [-1,1]){
 let m=box(g,x+i*w*.255,5,z,w*.77,.23,6.5,tiled(w,6,roof),-i*.69);
 box(g,x+i*w*.25,5,z+3.2,w*.78,.22,.24,oak,-i*.69);
 box(g,x+i*(w/2-.14),2,z+2.57,.24,4,.25,oak);
 box(g,x+i*1.7,2.5,z+2.57,.17,3,.19,oak);windowPane(g,x+i*1.64,2.2,z+2.72,.65);
 box(g,x+i*1.35,3.1,z+2.62,2.6,.16,.2,oak,i*.53)
 }
 box(g,x,3.92,z+2.6,w,.23,.26,oak);box(g,x,4.4,z,w*.7,1.2,5,0x604039);box(g,x,5.25,z,w*.33,1,5,oak);
 box(g,x,1.17,z+2.55,1.32,2.34,.18,0x372524);box(g,x+w*.29,5.4,z-1,.85,3,.9,tiled(1,3));
 shade(g,x,z+2.5,w*1.8,6)
}
function pine(g,x,z,h){
 cyl(g,x,h*.29,z,.11,.28,h*.58,0x38292c,6);
 for(let i=0;i<5;i++)cyl(g,x,h*(.33+i*.126),z,.04,h*(.24-i*.029),h*.43,[0x12232c,0x152f31,0x183739,0x1e4043,0x27514d][i],8).rotation.y=i*1.3;
 shade(g,x,z,h*.66)
}
function bench(g,x,z,w){box(g,x,.51,z,w,.15,.6,oak);box(g,x,.83,z+.26,w,.57,.12,oak);for(let a of [-1,1])box(g,x+a*w*.39,.25,z,.15,.5,.48,iron)}
function rose(g,x,y,z,r){
 const gr=group(g,x,y,z);gr.scale.setScalar(r);
 cyl(gr,0,0,0,1,1,.09,0x332724,24).rotation.x=PI/2;
 for(let i=0;i<12;i++){
 let a=TAU*i/12;let m=gem(gr,.6*sin(a),.6*cos(a),.09,.128,.361,.05,i%2?light:bright(0xf17b42),1);m.rotation.z=-a;
 }
 for(let radius of [1.1,.99,.26])hoop(gr,0,0,.1,radius,.044,gold);
 gem(gr,0,0,.1,.23,.23,.07,fire);halo(gr,0,0,.23,4,0xff951e,.48)
}
function skyDome(W){
 const {scene,base:g}=W;
 const sky=mesh(g,new T.SphereGeometry(80,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;void main(){float h=max(0.,normalize(v).y);gl_FragColor=vec4(mix(vec3(.145,.301,.424),vec3(.005,.018,.069),smoothstep(0.,.65,h)),1.);
 #include <colorspace_fragment>
 }`}),0,0,0);
 const disc=new T.MeshBasicMaterial({color:0xfff5cd,fog:false});gem(g,21,28,-54,5,5,5,disc,3);
 halo(g,21,28,-53,32,0x9addff,.55).material.fog=false;
 let verts=[];
 for(let i=0;i<1300;i++){let a=rnd()*TAU,t=.09+rnd()*1.35;verts.push(cos(a)*cos(t)*65,sin(t)*65,sin(a)*cos(t)*65)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.add(new T.Points(geo,new T.PointsMaterial({size:.12,color:0xfffbea,fog:false})));
 for(let i=0;i<90;i++){let a=rnd()*TAU,r=33+14*rnd(),h=12+20*rnd();cyl(g,sin(a)*r,-3,cos(a)*r,1.3,15,h*1.25,0x152639,6).rotation.z=rnd()*.45-.225}
}
export function village(){
 const W=world(false),{scene,base:g,wall,lamp}=W;
 skyDome(W);
 box(g,0,-.15,0,65,.27,65,tiled(80,80,stone,0x485f46));
 for(let i=0;i<90;i++){
 const x=(rnd()-.5)*60,z=(rnd()-.5)*60;if(Math.abs(x)<19&&Math.abs(z)<21)continue;pine(g,x,z,5+rnd()*11)
 }
 for(let i=0;i<85;i++){
 let x=rnd()*38-19,z=i%2?18.7:-21;
 gem(g,x,.14,z,1+rnd(),.6+rnd(),1.2,0x585764);
 if(i%3===0)pine(g,x,z,5+rnd()*5)
 }
 for(let i=0;i<70;i++){let x=i%2?18.8:-18.8,z=rnd()*42-22;gem(g,x,.18,z,1.6,1+rnd(),1.6,0x4e5661)}
 for(let i=0;i<32;i++){let z=16-i*.78,x=sin(i/5)*.55;
 for(let j=-2;j<=2;j++)box(g,x+j*.95,-.015,z,.91,.07,.74,pick([0x766c60,0x5d5856,0x686363]),0,.07*rnd())}
 for(let i=0;i<22;i++)for(let j=0;j<3;j++)box(g,-10+i,.002,-2+j*.85,.94,.041,.8,0x777473);
 for(let i=0;i<730;i++){
 let x=rnd()*36-18,z=rnd()*37-20;
 if((Math.abs(x)<3||Math.abs(z+1)<1.65)||(Math.abs(x)<5.4&&z<-7))continue;
 let q=.07+rnd()*.24;
 for(let j=-1;j<=1;j++)cyl(g,x+j*.06,q*.46,z,0,.044,q,pick([0x466437,0x405438,0x728347]),4).rotation.z=j*.39;
 if(rnd()<.08)gem(g,x,q,z,.05,.063,.055,0xe9cf90)
 }
 for(let x of [-1,1]){
 for(let z of [8,11,14,17]){box(g,x*3.45,.62,z,.19,1.24,.19,oak);if(z!==17)for(let y of [.4,.98])box(g,x*3.45,y,z+1.5,.16,.13,3,oak)}
 wall(x*3.45,12.5,.16,9,0);lamp(x*3.45,2,8,true);
 cottage(W,x*10,9,6);cottage(W,x*12,15,5);
 for(let z of [6,-1,-15]){let xx=x*(14+2*rnd());pine(g,xx,z,7+rnd()*4);wall(xx,z,.75,.75,0)}
 }
 cottage(W,-11,-7,7);cottage(W,12,-16.5,6);
 const wheel=group(scene,-11,2.16,-3.77);W.wheel=wheel;
 for(let z of [-.36,.36])for(let r of [1.7,1.88])hoop(wheel,0,0,z,r,.12,oak,20);
 for(let i=0;i<16;i++){
 let a=TAU*i/16;box(wheel,sin(a)*1.86,cos(a)*1.86,0,.16,.44,1.06,oak,-a);
 if(i%2===0)box(wheel,sin(a)*.88,cos(a)*.88,0,.18,1.8,.22,oak,-a)
 }
 cyl(wheel,0,0,0,.38,.38,1.5,iron).rotation.x=PI/2;batch(wheel);
 wall(-11,-3.8,4,1.45,0);lamp(-8.6,2,-4,true);
 box(g,-11,.01,-1.95,4,.06,2.1,0x372622);
 for(let i=0;i<8;i++)box(g,-12.53+.44*i,.057,-1.95,.36,.05,1.95,oak);
 // Stone-lined overflow tunnel
 wall(13,-10,7,2,4);box(g,13,1.25,-8.94,3,2.5,.25,0x090a11);
 cyl(g,13,2.25,-8.9,1.5,1.5,.29,0x090a11,20).rotation.x=PI/2;
 arch(g,13,2.15,-8.68,1.65,.5);for(let i of [-1,1])post(g,13+i*1.62,-8.7,2.3,.29);
 lamp(10.8,1.9,-8.25,true);box(g,13,.022,-5.8,2.7,.05,6,0x245768);
 for(let i=0;i<50;i++)box(g,12+rnd()*2,.05,-8+rnd()*5,.15+.32*rnd(),.016,.04,0x5c939c);
 // Chapel, bell tower and nave
 box(g,0,-.06,-13.45,10.5,.18,11.5,tiled(11,12));
 for(let sign of [-1,1]){
 wall(sign*5,-13.5,.55,11.5,6.2);wall(sign*3.4,-8,3.55,.7,6.6);post(g,sign*1.68,-7.65,3.3,.34);
 lamp(sign*2.25,2.45,-7.37);windowPane(g,sign*3.5,3.82,-7.59,1);post(g,sign*4.86,-7.62,6.65,.45);
 for(let z of [-10.5,-13,-15.5,-18]){
 post(g,sign*4.51,z,6,.32);lamp(sign*4.08,2.6,z);
 if(z>-14){bench(g,sign*2.95,z,2.55);wall(sign*2.95,z,2.55,.6,0)}
 }
 box(g,sign*2.6,7.72,-13.6,6.9,.39,12.9,tiled(6,12,roof),-sign*.6);
 }
 wall(0,-19,10,.58,7.6);
 box(g,0,5.83,-8,3.36,2.1,.7,tiled(3.36,2.1));arch(g,0,3.08,-7.69,1.86,.57);
 box(g,0,7,-8,6,1.4,.59,tiled(6,1.4));box(g,0,8,-8,3,1.3,.59,steel);
 box(g,0,6.2,-13.5,10,.2,11,0x312933);rose(g,0,6.08,-7.45,1.08);rose(g,0,4.3,-18.62,1.47);
 box(g,0,9.25,-11.3,3.44,3,3.45,tiled(4,4));
 for(let i of [-1,1]){windowPane(g,i*.61,9.8,-9.5,.65);post(g,i*1.58,-9.56,11,.19)}
 box(g,0,11,-11.3,3.91,.38,3.91,0x454560);
 cyl(g,0,13.62,-11.3,.05,2.92,5.36,0x29344b,4).rotation.y=PI/4;
 box(g,0,16.6,-11.3,.13,1.7,.14,gold);box(g,0,16.94,-11.3,.87,.14,.14,gold);
 for(let z of [-10.5,-13,-15.5,-18])arch(g,0,1.63,z,4.53,.32);
 box(g,0,.039,-13.5,2.46,.025,10.8,0x792b38);
 for(let x of [-1.12,1.12])box(g,x,.055,-13.5,.053,.012,10.8,gold);
 box(g,0,.55,-17.5,3.1,1,1.1,tiled(3,1));wall(0,-17.5,3.1,1.1,0);
 box(g,0,1.08,-17.5,3.42,.14,1.22,cream);
 for(let i=0;i<14;i++){
 const x=(rnd()-.5)*3,y=.18+rnd()*.35,z=-17.8+rnd()*.7;
 cyl(g,x,1.14+y/2,z,.056,.056,y,cream);gem(g,x,1.19+y,z,.039,.09,.039,fire);halo(g,x,1.2+y,z,.64)
 }
 box(g,3,1.38,-18.65,1.75,2.78,.22,oak);for(let y of [.4,2.29])box(g,3,y,-18.52,1.8,.15,.08,iron);
 lamp(3,3.05,-18.39);
 // Well, herbs and patients
 for(let row=0;row<3;row++)for(let i=0;i<16;i++){
 let a=TAU*(i+(row%2)*.5)/16;
 box(g,4.3+sin(a)*1.04,.18+row*.33,-2.8+cos(a)*1.04,.385,.318,row===2?.48:.37,row===2?0x979189:pick([steel,0x696669,0x716f72]),0,a)
 }
 cyl(g,4.3,.57,-2.8,.91,.9,.1,0x162c3b);wall(4.3,-2.8,2.38,2.38,0);
 for(let i of [-1,1])box(g,4.3+i,1.56,-2.8,.16,2.7,.18,oak);
 box(g,4.3,2.78,-2.8,2.7,.21,.24,oak);line(g,[4.3,2.8,-2.8],[4.3,.65,-2.8],.036,0xbd9552);
 lamp(5.3,2,-2.6);lamp(-3.5,1.86,1,true);
 const herbs=W.herbs=group(scene,5,.05,3.6);
 for(let j=0;j<18;j++){let x=rnd()*1.4-.7,z=rnd()-.5,h=.2+rnd()*.6;
 cyl(herbs,x,h/2,z,.015,.024,h,0x639e63);gem(herbs,x,h,z,.084,.135,.09,cyan);gem(herbs,x+.06,h*.5,z,.14,.045,.07,0x65a26c)}
 halo(herbs,0,.51,0,2.5,0x3cfff5,.45);batch(herbs);
 for(let i=0;i<45;i++){
 const x=(rnd()>.5?1:-1)*(2.1+rnd()*1.06),z=rnd()*14+2;
 gem(g,x,.034,z,.08+rnd()*.17,.07,.1+rnd()*.14,0x474945)
 }
 W.nell=person(scene,-2.1,1,0x468689,true);W.tomas=person(scene,0,-15.1,0x884438,false);
 W.nell.rotation.y=.3;W.tomas.scale.y=.78;
 cyl(g,.77,.32,-14.65,.26,.19,.52,oak);hoop(g,.77,.58,-14.65,.25,.025,steel).rotation.x=PI/2;
 for(let [x,z] of [[-2.1,1],[0,-15.1]]){shade(g,x,z,2);wall(x,z,.6,.54,0)}
 W.ward=seal(scene,0,-15.1,1.39);W.trap=seal(scene,0,-9.28,1.34);
 W.trap.visible=W.ward.visible=false;
 W.returned=group(scene);for(let x of [-1,1]){person(W.returned,x*2,6,x===1?0x347a8e:0xa97438,x===1);person(W.returned,x*4,-5,0x7c6041,false)}
 for(let x of [-1,1]){hoop(W.returned,x*.97,.68,14,.68,.1,oak).rotation.y=PI/2;box(W.returned,x*.88,1.19,14,.14,.84,2.95,oak)}
 box(W.returned,0,.82,14,1.8,.25,3,oak);for(let i=0;i<5;i++)gem(W.returned,rnd()-.5,1.3,13+rnd()*2,.53,.67,.43,cream,1);
 batch(g);return W
}
function person(scene,x,z,col,female){
 const g=group(scene,x,.05,z),skin=female?0xd89a73:0xb68163,hair=female?0x6e3321:0x382320;
 cyl(g,0,.65,0,.25,.39,1.17,col,10);cyl(g,0,.88,0,.298,.31,.12,oak);
 cyl(g,0,1.26,0,.16,.429,.35,col);cyl(g,0,1.21,0,.397,.434,.05,gold);
 for(let i of [-1,1]){line(g,[i*.33,1.22,0],[i*.35,.82,.19],.115,col);line(g,[i*.35,.82,.19],[i*.086,.98,.34],.094,oak);
 gem(g,i*.084,.98,.34,.092,.09,.121,skin);
 }
 gem(g,0,1.58,0,.266,.312,.257,hair,1);gem(g,0,1.535,.089,.202,.25,.22,skin,1);
 for(let i of [-1,1]){
 box(g,i*.085,1.55,.282,.064,.023,.018,iron,i*.16);box(g,i*.085,1.6,.28,.071,.021,.024,hair,i*.23);
 if(female)gem(g,i*.192,1.51,.158,.068,.258,.107,hair,1)
 }
 gem(g,0,1.49,.307,.034,.05,.046,skin);box(g,0,1.423,.27,.082,.012,.019,hair);
 if(!female)gem(g,0,1.379,.166,.161,.138,.131,hair,1);
 gem(g,0,1.21,.403,.064,.09,.045,gold);
 batch(g);return g
}
function seal(scene,x,z,r){
 let g=group(scene,x,.085,z);
 for(let n of [1,.8])hoop(g,0,0,0,n*r,.021,fire,48).rotation.x=PI/2;
 for(let i=0;i<16;i++){let a=TAU*i/16;box(g,r*.9*sin(a),0,r*.9*cos(a),.05,.02,.16,light,0,a);
 if(i%2===0)line(g,[r*.8*cos(a),0,r*.8*sin(a)],[r*.8*cos(a+PI*.75),0,r*.8*sin(a+PI*.75)],.012,light)}
 halo(g,0,.15,0,2,0xffab3c,.35);batch(g);return g
}
export function foe(scene,boss=false){
 let g=group(scene),c=boss?0x271732:0x2d3542,eyes=bright(boss?0xff4428:0xf67754);
 cyl(g,0,.76,0,.332,.13,.96,c);
 for(let i=0;i<9;i++){
 let a=TAU*i/9;cyl(g,sin(a)*.18,.5+rnd()*.23,cos(a)*.18,.14,.006,.94,c,5).rotation.z=sin(a)*.31;
 }
 gem(g,0,1.47,0,.402,.44,.368,c,1);
 gem(g,0,1.42,.225,.304,.312,.228,0x0d0b14,1);
 for(let s of [-1,1]){
 gem(g,s*.112,1.48,.438,.087,.037,.028,eyes).rotation.z=s*.35;
 line(g,[s*.28,1.24,0],[s*.53,.91,.14],.123,c);
 line(g,[s*.53,.91,.14],[s*.55,1.16,.65],.079,0x61505a);
 for(let i=0;i<3;i++)line(g,[s*(.5+i*.055),1.16,.62],[s*(.46+i*.066),1.21,.91],.024,cream);
 for(let q=0;q<4;q++)box(g,s*.15,1.18-.09*q,.273,.259,.039,.066,boss?gold:0x908077,s*.33);
 if(boss){
 line(g,[s*.22,1.62,0],[s*.58,1.99,-.06],.096,oak);cyl(g,s*.53,2.21,-.06,.002,.114,.53,gold).rotation.z=s*.23;
 for(let i=0;i<6;i++)gem(g,s*(.48+i*.145),1.34+i*.06,-.16,.2,.5+i*.06,.088,c).rotation.z=-s*(.5+i*.077)
 }
 }
 halo(g,0,1.5,.52,.86,0xf82d0e,.45);batch(g);return g
}
export function dungeon(){
 const W=world(true),{scene,base:g,lamp,wall}=W;
 box(g,0,-.19,1,22,.37,34,tiled(22,34,stone,0xaea99e));
 box(g,0,6.45,1,22,.6,34,tiled(22,34,stone,0x7e776d));
 for(let s of [-1,1]){
 wall(s*10.4,1,.84,34);wall(s*2.25,11,1.25,11.2);
 wall(s*4.2,6,3.4,1);wall(s*9.42,6,1.16,1);
 // side gates leave room for the player to dodge
 wall(s*5.6,12,2,1.3,2.25);
 lamp(s*4,2.22,6.61);lamp(s*9.7,2.2,11.4);
 for(let z of [-12,-6,0,5]){
 post(g,s*9.39,z,6,.55);lamp(s*8.9,2.8,z);
 box(g,s*6.1,5.92,z,7.8,.42,.54,0x6b6160);
 }
 for(let z of [-10,2.8]){
 post(g,s*5,z,5.9,.46);wall(s*5,z,.79,.79,0);lamp(s*5,2.72,z+.56);
 }
 for(let j=0;j<5;j++){let x=s*(1.2+j*1.5);
 box(g,x,2,-14.8,1.22,4,.18,0x141620);arch(g,x,4,-14.75,.69,.18);
 for(let v of [-.39,0,.39])box(g,x+v,2,-14.57,.08,4.26,.14,iron)
 }
 for(let j=0;j<17;j++){let x=s*(.4+rnd()*9);gem(g,x,.08,-13+rnd()*18,.14+rnd()*.29,.11+rnd()*.25,.23,0x484856)}
 for(let i=0;i<6;i++)box(g,s*6.5,.11+i*.105,14.5+i*.44,6.75,.22+i*.21,.5,tiled(6,.6));
 }
 wall(0,-15.42,21,.84);wall(0,17.3,21,.72);
 // Chapel stair passage
 for(let z of [-10,2.8])arch(g,0,1.09,z,5,.57);
 for(let z of [6,9,12,15])arch(g,0,2.73,z,1.91,.47);
 
 W.gate=group(scene);for(let i=-5;i<=5;i++)box(W.gate,i*.299,1.88,7.83,.07,3.74,.08,iron);
 lamp(1.29,2.3,6.87);
 // Casting channel
 box(g,0,.012,-5,19.94,.033,3,0x172129);
 for(let z of [-6.6,-3.4])box(g,0,.07,z,19.95,.14,.18,gold);
 W.water=group(scene);box(W.water,0,.063,-5,19.95,.072,3.05,0x2282a0);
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
 W.boss=foe(scene,true);W.boss.scale.setScalar(1.68);
 W.boss.position.set(0,.15,-10.67);
 W.husks=Array.from({length:4},()=>{
 const h=foe(scene),bar=h.health=group(h,0,2.02,0);
 box(bar,0,0,0,1.06,.095,.04,iron);box(bar,0,0,.035,1,.046,.015,bright(0xfd7551));return h
 });batch(g);return W
}
function bell(parent,s){
 const b=group(parent);b.scale.setScalar(s);
 const profile=[[.001,.31],[.153,.31],[.24,.265],[.295,.17],[.323,-.039],[.38,-.19],[.5,-.31],[.51,-.365],[.434,-.36],[.296,-.18],[.001,.22]];
 const mat=new T.MeshPhongMaterial({color:0xba752a,specular:0xffe6a6,shininess:22,side:T.DoubleSide});
 mesh(b,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),24),mat,0,0,0);
 for(let [r,y] of [[.5,-.336],[.439,-.258],[.325,.002],[.305,.113],[.24,.264]])hoop(b,0,y,0,r,.019,gold).rotation.x=PI/2;
 for(let i=0;i<10;i++){
 let a=TAU*i/10;
 gem(b,sin(a)*.358,-.119,cos(a)*.358,.033,.099,.033,fire);
 }
 hoop(b,0,.419,0,.127,.04,gold);cyl(b,0,-.32,0,.038,.038,.278,iron);gem(b,0,-.474,0,.092,.097,.092,gold,1);
 halo(b,0,-.36,0,1.64,0xfa901e,.36);return b
}
export function hands(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.01,4);
 add(scene,new T.HemisphereLight(0xe4f1ff,0xffba87,1.44));add(scene,new T.DirectionalLight(0xffdea2,2.65),-.8,1,1);
 add(scene,new T.DirectionalLight(0x94cafa,2.56),.3,.62,-1);
 const left=group(scene),right=group(scene);
 const grip=group(left);bell(grip,.355).position.y=-.134;left.grip=grip;
 cyl(left,0,.08,0,.034,.033,.155,oak);hoop(left,0,.19,0,.035,.009,gold);
 cyl(right,0,.169,0,.033,.032,.83,oak);
 for(let y of [.146,.18,.44,.48,.56,.79])cyl(right,0,y,0,.05,.05,.027,gold);
 cyl(right,0,.655,0,.08,.075,.245,iron);
 const blade=new T.MeshPhongMaterial({color:0x718195,specular:0xddddff,shininess:15,flatShading:true});
 for(let i=0;i<7;i++){
 const a=i*TAU/7,m=group(right);m.rotation.y=a;
 let f=mesh(m,new T.OctahedronGeometry(),blade,.076,.653,0);f.scale.set(.096,.164,.037);
 box(m,.083,.66,.011,.029,.204,.011,gold);
 }
 cyl(right,0,.855,0,.007,.047,.113,blade);
 for(let [g,s] of [[left,-1],[right,1]]){
 line(g,[s*.04,-.012,.035],[s*.235,-.32,.295],.093,0x263544);
 for(let k=0;k<4;k++)line(g,[s*(.077+k*.012),-.044-k*.027,.066+k*.022],[s*(.094+k*.012),-.075-k*.027,.094+k*.022],.099,k===2?gold:steel);
 gem(g,s*.034,.038,.006,.097,.105,.092,0x49291c,1);
 for(let k=0;k<4;k++)gem(g,-s*.012,-.014+k*.038,.037,.071,.028,.049,0x754631,1);
 gem(g,s*.058,.079,.067,.045,.061,.052,oak,1).rotation.z=s*.66;
 }
 batch(right);batch(grip);return {scene,camera,left,right}
}
export function animateLight(W,p,time){
 W.lantern.position.copy(p);W.lantern.position.y-=.38;
 W.lamps.forEach(l=>l.d=(l.x-p.x)**2+(l.z-p.z)**2);W.lamps.sort((a,b)=>a.d-b.d);
 W.lights.forEach((m,i)=>{const l=W.lamps[i];m.position.set(l.x,l.y,l.z+.25);m.intensity=(14+sin(time*9+i)+sin(time*14))*Math.min(1,31/(l.d+.1))})
}
export {halo,seal,group};
