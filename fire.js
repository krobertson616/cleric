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

// One continuous ribbon follows the same depth-tested path as the
// particles. Gold edges fade into the room around a white center.
function makeBeam(parent){
 const sections=40,profile=[-1,-.64,-.42,-.28,0,.28,.42,.64,1];
 const n=profile.length;
 const positions=new T.BufferAttribute(new Float32Array((sections+1)*n*3),3);
 positions.setUsage(T.DynamicDrawUsage);
 const colors=[],indices=[];
 for(let i=0;i<=sections;i++)for(let j=0;j<n;j++){
  const x=Math.abs(profile[j]),k=i*n+j;
  colors.push(...(x===1?[1,.12,0,0]:x>.5?[1,.31,.015,.48]:x>.3?[1,.86,.13,.95]:[1,1,.86,1]));
  if(i&&j)indices.push(k-n-1,k-n,k,k-n-1,k,k-1)
 }
 const geo=new T.BufferGeometry().setAttribute('position',positions)
  .setAttribute('color',new T.Float32BufferAttribute(colors,4)).setIndex(indices);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
  depthWrite:false,transparent:true,fog:false}));
 mesh.material.forceSinglePass=true;
 mesh.frustumCulled=false;mesh.renderOrder=4;parent.add(mesh);
 function update(path,right,reach,t,power){
  mesh.visible=power>0;
  if(!mesh.visible)return;
  for(let i=0;i<=sections;i++){
   const u=i/sections,d=.32+(reach-.32)*u*u;
   const p=path(d);
   const radius=(.044+.048*d)*(1+.09*sin(26*u-24*t))*power;
   for(let j=0;j<n;j++){
    const x=radius*profile[j];
    positions.setXYZ(i*n+j,p.x+right.x*x,p.y+right.y*x,p.z+right.z*x)
   }
  }
  positions.needsUpdate=true
 }
 return update
}

// The illustrated hands use screen coordinates. Only their fire effects
// move between the resting pose, the gathering pose and the shared cast.
const clamp=T.MathUtils.clamp;
const ease=x=>T.MathUtils.smoothstep(x,0,1);

function palmFlames(view,halo,map,side){
 const hand=new T.Group();view.scene.add(hand);hand.visible=false;
 const glow=halo(hand,0,0,0,.84,0xff8117,.85);
 const sparks=Array.from({length:9},()=>{
  const m=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}));
  hand.add(m);return m
 });
 function pose(palm,equipped,held,dual,join,time,a,h,reduce){
  hand.visible=equipped&&join<1;
  if(!equipped)return;
  const surge=reduce?0:sin(15*time+side)*.009;
  glow.material.color.setHex(dual?0xffb927:0xff8117);
  if(dual){
   // Close the gap between fingertips in units of hand size, so they
   // meet in the same place on wide screens and in portrait mode.
   const target=side*.50*h/a;
   palm.position.x+=(target-palm.position.x)*join;
   palm.position.y+=(-1+.445*h+surge*.38-palm.position.y)*join;
   palm.rotation.z=-side*.34*join
  }else if(held){
   palm.position.x-=side*.19*h/a;
   palm.position.y+=.085*h+surge;
   palm.rotation.z=side*.11
  }
  hand.position.set(palm.position.x-side*.025*h/a,palm.position.y+.24*h,.12);
  if(!hand.visible)return;
  const scale=h*(1-join);
  hand.scale.set(scale/a,scale,1);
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
 return {hand,pose}
}

// A single white-hot sphere sits behind the fingertips. Only its glow and
// the drifting sparks pass in front of the gloves.
function focus(view,halo,map){
 const orb=new T.Group();view.scene.add(orb);orb.visible=false;
 const warmth=halo(orb,0,0,.12,1.15,0xff9625,.88);
 const corona=halo(orb,0,0,.13,.65,0xffda52,.7);
 const circle=new T.CircleGeometry(1,32);
 for(const [radius,color,z] of [[.165,0xff5a0a,-.06],[.153,0xffac13,-.05],[.138,0xffeb68,-.04],[.111,0xfffee1,-.03]]){
  const disc=new T.Mesh(circle,new T.MeshBasicMaterial({color}));
  disc.scale.setScalar(radius);disc.position.z=z;orb.add(disc)
 }
 const sparks=Array.from({length:24},()=>{
  const spark=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}));
  orb.add(spark);return spark
 });
 function pose(amount,time,a,h,reduce){
  orb.visible=amount>0;
  if(!orb.visible)return;
  const clock=reduce?0:time,pulse=sin(clock*18);
  const scale=h*amount*(1+.04*pulse);
  orb.scale.set(scale/a,scale,1);
  orb.position.set(0,-1+h*(.54+.067*amount),0);
  warmth.material.opacity=.8+.09*pulse;
  corona.material.opacity=.55+.07*pulse;
  sparks.forEach((s,i)=>{
   const u=(clock*1.36+i*.618)%1,angle=i*2.4+clock*2;
   const tongue=i<15,dist=tongue?.14:.18+u*.25;
   s.position.set(cos(angle)*dist,sin(angle)*dist,tongue?-.07:.15);
   const size=tongue?.067+.042*sin(i+clock*15):.031*sin(u*PI);
   s.scale.set(size,size*1.9,1);s.material.rotation=angle-PI/2+.33
  })
 }
 return {orb,pose}
}

export function createFire(view,halo){
 const map=flameMap();
 const leftPalm=palmFlames(view,halo,map,-1),rightPalm=palmFlames(view,halo,map,1);
 const ball=focus(view,halo,map);
 let phase=0,last=0,held=false,dual=false,side=0,handX=0,handY=0;
 function pose(s,active,time,a,h,reduce){
  dual=dualFire(s);side=s.mainFire?1:-1;
  const dt=Math.max(0,time-last);last=time;
  if(!dual)phase=0;
  else if(reduce)phase=active?1:0;
  else phase=clamp(phase+(active?dt/.18:-dt/.16),0,1);
  const join=ease(phase);
  leftPalm.pose(view.left,s.offhand==='fire',active,dual,join,time,a,h,reduce);
  rightPalm.pose(view.right,s.mainFire,active,dual,join,time,a,h,reduce);
  ball.pose(ease((phase-.26)/.74),time,a,h,reduce);
  const origin=dual?ball.orb:side>0?rightPalm.hand:leftPalm.hand;
  handX=origin.position.x;handY=origin.position.y;
  held=active&&origin.visible&&(!dual||phase>=.68)
 }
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
 const updateBeam=makeBeam(stream);
 function reset(scene){
  phase=last=0;held=false;
  stream.visible=leftPalm.hand.visible=rightPalm.hand.visible=ball.orb.visible=false;
  scene.add(stream)
 }
 function draw(camera,time,open,dungeon,reduce,lantern){
  stream.visible=held;
  lantern.intensity=12;
  if(!held)return
  const p=camera.position;
  camera.getWorldDirection(forward);
  right.set(1,0,0).applyQuaternion(camera.quaternion);
  up.set(0,1,0).applyQuaternion(camera.quaternion);
  const f=Math.tan(camera.fov*PI/360),ax=handX*camera.aspect*f,ay=handY*f;
  function path(d){
   const bend=Math.min(d,.49)*T.MathUtils.clamp(1-(d-.49)/2.6,0,1)**2;
   return center.copy(p).addScaledVector(forward,d).addScaledVector(right,ax*bend).addScaledVector(up,ay*bend)
  }
  let reach=0;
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
  const power=dual?.55+.45*ease((phase-.68)/.32):0;
  updateBeam(path,right,reach,reduce?0:time,power);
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
    const width=d*(dual?(add?1.1:.74)*power:1)*(core?.018:add?.18:.107)*(.36+.64*u)*(.28+.72*Math.abs(sin(seed*15.8)));
    point.position.copy(center).addScaledVector(right,cos(angle)*width)
     .addScaledVector(up,sin(angle)*width*.72+d*u*(add?.085:.032));
    const size=d*(dual?.87*power:1)*(core?.077:add?.019:.15)*(.64+.43*Math.abs(sin(seed*7.3)))*
     Math.min(1,(1-u)*7+.09,u*17+.11);
    const heat=(1-u*u*.8)*(core?1.3:add?1:.94);
    quad(mesh,i,size*(add?.79:.78),size*1.54,(dual?0:side*1.02)+sin(angle)*.63,
     1,heat*(add?1.32:dual?1.18:1),heat*heat*(dual?1.15:1))
   }
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
  }
 }
 return {pose,draw,reset}
}
