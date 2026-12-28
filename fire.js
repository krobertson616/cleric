import * as T from './vendor/three.module.min.js';

export const fireInterval=.25;
const single={range:6,damage:1,cost:8,spread:.19};
const paired={range:8,damage:2,cost:12,spread:.24};
export const dualFire=s=>s.mainFire&&s.offhand==='fire';
export const fireStats=s=>dualFire(s)?paired:single;
const {sin,cos,PI}=Math;

// Test the entire vertical span of a creature against the cone. Trace to
// each target separately so an open flank can be hit beside a blocked ray.
export function fireHits(camera,targets,open,onHit,spell=single){
 const p=camera.position,dir=camera.getWorldDirection(new T.Vector3());
 let count=0;
 for(const e of targets){
  if(!e.obj.visible||e.hp<=0)continue;
  const x=e.x-p.x,z=e.z-p.z,flat=Math.hypot(x,z);
  if(flat>spell.range||x*dir.x+z*dir.z<=0)continue;
  const base=e.obj.position.y;
  const y=T.MathUtils.clamp(p.y+flat*dir.y/Math.max(.01,Math.hypot(dir.x,dir.z)),
   base+.2,base+e.stats.size*.96)-p.y;
  const depth=x*dir.x+y*dir.y+z*dir.z,dist2=flat*flat+y*y;
  if(depth<=0||dist2>spell.range**2||dist2-depth*depth>(.27+depth*spell.spread)**2)continue;
  const steps=Math.ceil(Math.sqrt(dist2)/.09);
  let clear=true;
  for(let i=1;i<=steps;i++){
   const t=i/steps;
   if(!open(p.x+t*x,p.z+t*z,.045,p.y+t*y-.05)){clear=false;break}
  }
  if(clear)onHit(e,count++)
 }
 return count
}

// Paint small, hard-edged tongues with a white heart and a ragged rim.
// Each instance keeps its own roll, lifetime and tint.
function flameMap(){
 const c=document.createElement('canvas');c.width=c.height=32;
 const ctx=c.getContext('2d');
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const h=1-y/31,u=(x-15.5)/15;
  const bend=h*h*.34*sin(9*h);
  const r=Math.abs(u-bend)/(.85*Math.sqrt(Math.max(0,1-((h-.43)/.56)**2))*(1-.56*h)+.001);
  const edge=r+.15*sin(x*2+y*.45)+.05*sin(y*11);
  const v=Math.max(edge,Math.min(1,h*1.14))+.09*sin(x*.8+y*.18);
  if(edge>1||h<.08+.22*u*u||h>.98-.45*Math.abs(u-bend))continue;
  ctx.fillStyle=v<.46?'#fffef0':v<.61?'#fff38c':v<.79?'#ffb21f':v<.93?'#ff6414e6':'#ee34158a';
  ctx.fillRect(x,y,1,1)
 }
 const map=new T.CanvasTexture(c);
 map.magFilter=map.minFilter=T.NearestFilter;map.colorSpace=T.SRGBColorSpace;
 return map
}

export function createFire(view,halo){
 const map=flameMap();
 const left=channel(view,halo,map,-1),right=channel(view,halo,map,1);
 return {
  reset(scene){left.reset(scene);right.reset(scene)},
  pose(s,active,time,a,h,reduce){
   const dual=dualFire(s);
   left.pose(view.left,s.offhand==='fire',active,dual,time,a,h,reduce);
   right.pose(view.right,s.mainFire,active,dual,time,a,h,reduce)
  },
  draw(camera,time,open,dungeon,reduce,lantern){
   lantern.intensity=12;
   left.draw(camera,time,open,dungeon,reduce,lantern);
   right.draw(camera,time,open,dungeon,reduce,lantern)
  }
 }
}

// Two independent visual paths feed a single damage cone. Each hand
// clips against its own side of a doorway and they merge on the reticle.
function channel(view,halo,map,side){
 const hand=new T.Group();view.scene.add(hand);hand.visible=false;
 const glow=halo(hand,0,0,0,.84,0xff8117,.85);
 const sparks=Array.from({length:9},(_,i)=>{
  const m=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}));
  hand.add(m);return m
 });
 // Render the plume in world space, depth-tested against the level. Pool
 // all the moving flame and ember quads in two draws, far end first.
 const stream=new T.Group(),plane=new T.PlaneGeometry();
 function batch(n,add){
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,
   blending:add?T.AdditiveBlending:T.NormalBlending});
  const mesh=new T.InstancedMesh(plane,mat,n);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
  mesh.renderOrder=add?3:2;stream.add(mesh);
  return mesh
 }
 const plume=batch(72,false),embers=batch(92,true);
 const point=new T.Object3D(),forward=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3();
 const center=new T.Vector3(),tint=new T.Color();
 let reach=0,held=false,handX=0,handY=0,dual=false;
 function reset(scene){
  held=false;reach=0;stream.visible=hand.visible=false;
  scene.add(stream)
 }
 function pose(palm,equipped,active,pairedCast,time,a,h,reduce){
  dual=pairedCast;
  hand.visible=equipped;
  held=active&&equipped;
  if(!equipped)return;
  const surge=reduce?0:sin(15*time+side)*.009;
  glow.material.color.setHex(dual?0xffb927:0xff8117);
  if(held){
   palm.position.x-=side*(dual?.29:.19)*h/a;
   palm.position.y+=(dual?.055:.085)*h+surge;
   palm.rotation.z=side*(dual?.21:.11)
  }
  handX=palm.position.x-side*.025*h/a;handY=palm.position.y+.24*h;
  hand.position.set(handX,handY,.12);hand.scale.set(h/a,h,1);
  glow.material.opacity=held?1:.8+surge*9;
  sparks.forEach((s,i)=>{
   const u=(time*(reduce?.45:1.55)+i*.618+(side>0?.37:0))%1,large=i<5;
   s.position.set((large?.064:.109)*sin(i*4+u*3)+u*.028,u*(large?.17:.35)-.037,i*.001);
   s.material.rotation=sin(i+u*7)*.36+(held?side*.6:0);
   const size=(large?.245:.045)*(1-u*.7);
   s.scale.set(size*.72,size,1);
   s.material.opacity=large?1-u*u:sin(u*PI)
  })
 }
 function draw(camera,time,open,dungeon,reduce,lantern){
  stream.visible=held;
  if(!held){reach=0;return}
  const p=camera.position;
  camera.getWorldDirection(forward);
  right.set(1,0,0).applyQuaternion(camera.quaternion);
  up.set(0,1,0).applyQuaternion(camera.quaternion);
  const f=Math.tan(camera.fov*PI/360),ax=handX*camera.aspect*f,ay=handY*f;
  function path(d){
   const bend=Math.min(d,.49)*T.MathUtils.clamp(1-(d-.49)/2.6,0,1)**2;
   center.copy(p).addScaledVector(forward,d).addScaledVector(right,ax*bend).addScaledVector(up,ay*bend)
  }
  reach=0;
  const range=dual?paired.range:single.range;
  for(let i=1;i<=range/.08;i++){
   const d=i*.08;path(d);
   if(center.y<.08||(dungeon&&center.y>6.1)||!open(center.x,center.z,.04,center.y-.04))break;
   reach=d
  }
  lantern.intensity=(dual?35:24)+(reduce?0:3*sin(time*21));
  if(reach<=.33){stream.visible=false;return}
  path(Math.min(reach*.7,1.55));lantern.position.copy(center);
  if(dual)lantern.position.lerp(p,.22);
  const clock=time*(reduce?.54:1)+(side>0?.213:0);
  function quad(mesh,i,w,h,roll,r,g,b){
   point.quaternion.copy(camera.quaternion);point.rotateZ(roll);
   point.scale.set(w,h,1);point.updateMatrix();
   mesh.setMatrixAt(i,point.matrix);mesh.setColorAt(i,tint.setRGB(r,g,b))
  }
  for(const mesh of [plume,embers]){
   const add=mesh===embers,n=mesh.count;
   for(let i=0;i<n;i++){
    const core=add&&(Math.floor(clock*2.4*n)+i)%3===0;
    const u=1-(i+1-(clock*2.4*n)%1)/n;
    // Sample more densely near the hand where perspective magnifies gaps.
    const d=.32+(reach-.32)*u*u;
    path(d);
    const seed=Math.floor(clock*2.4*n)+i,angle=seed*2.4+u*3;
    const width=d*(dual?1.19:1)*(core?.018:add?.18:.107)*(.36+.64*u)*(.28+.72*Math.abs(sin(seed*15.8)));
    point.position.copy(center).addScaledVector(right,cos(angle)*width)
     .addScaledVector(up,sin(angle)*width*.72+d*u*(add?.085:.032));
    const size=d*(dual?1.09:1)*(core?.077:add?.019:.15)*(.64+.43*Math.abs(sin(seed*7.3)))*
     Math.min(1,(1-u)*7+.09,u*17+.11);
    const heat=(1-u*u*.8)*(core?1.3:add?1:.94);
    quad(mesh,i,size*(add?.79:.78),size*1.54,side*1.02+sin(angle)*.63,
     1,heat*(add?1.32:dual?1.18:1),heat*heat*(dual?1.15:1))
   }
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
  }
 }
 return {pose,draw,reset}
}
