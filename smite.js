import * as T from './vendor/three.module.min.js';

export function smiteStats(skills=[]){
 const daybreak=skills.includes('daybreak');
 return {range:18,speed:21,cooldown:skills.includes('quickCast') ? .9:1.1,
  damage:daybreak?4:skills.includes('radiance')?3:2,
  jumps:daybreak?3:skills.includes('chainBolt')?1:0}
}

// Trace each jump from the previous target, independent of the camera.
// Sample the same collision grid as the projectile, including closed gates.
const chest=e=>(e.obj?.position?.y||0)+Math.min(1.55,e.stats.size*.6);
export function chainTargets(first,targets,jumps,open){
 const hits=[first];
 for(let n=0;n<jumps;n++){
  const from=hits.at(-1);
  let best=null,nearest=5;
  for(const e of targets){
   if(!e.obj.visible||hits.includes(e))continue;
   const dx=e.x-from.x,dz=e.z-from.z,d=Math.hypot(dx,dz);
   if(d>nearest)continue;
   const steps=Math.ceil(d/.09);
   let clear=true;
   for(let j=1;j<steps;j++){
    const t=j/steps;
    if(!open(from.x+dx*t,from.z+dz*t,.055,chest(from)+(chest(e)-chest(from))*t-.05)){
     clear=false;break
    }
   }
   if(clear){best=e;nearest=d}
  }
  if(!best)break;
  hits.push(best)
 }
 return hits
}

// Only one bolt can be in flight at a time. Reuse its core,
// trail and impact sprites across casts and zone changes.
function sunTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
 const g=canvas.getContext('2d');
 for(let y=0;y<48;y++)for(let x=0;x<48;x++){
  const u=Math.abs(x-23.5),v=Math.abs(y-23.5),r=Math.hypot(u,v);
  const ray=(u+1)*(v+1)<38,diagonal=Math.abs(u-v)<1.5&&r<15;
  if(r>10&&!ray&&!diagonal)continue;
  g.fillStyle=r<6||ray&&r<15?'#fffee2':r<8||ray?'#ffe568':'#ff9832';
  g.fillRect(x,y,1,1)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.magFilter=T.NearestFilter;map.minFilter=T.NearestFilter;
 return map
}
export function createSmite(view,halo){
 const map=sunTexture();
 function star(parent,size){
  const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}));
  parent.add(s);s.scale.setScalar(size);return s
 }
 const hand=new T.Group();view.scene.add(hand);
 const aura=halo(hand,0,0,0,1,0xffad31,.8),light=star(hand,.34);
 const motes=Array.from({length:6},()=>star(hand,.039));
 const effects=new T.Group(),bolt=new T.Group();effects.add(bolt);
 const core=star(bolt,.52),glow=halo(bolt,0,0,0,2,0xffad2a,.95);
 const sparks=Array.from({length:12},()=>star(effects,.1));
 // Reuse three short lightning strokes and a starburst at each endpoint.
 const arcs=Array.from({length:3},()=>{
  const points=new T.BufferAttribute(new Float32Array(13*3),3);
  const stroke=new T.Line(new T.BufferGeometry().setAttribute('position',points),
   new T.LineBasicMaterial({color:0xfff8c9,transparent:true,depthWrite:false,fog:false}));
  stroke.frustumCulled=false;
  const group=new T.Group();effects.add(group);group.add(stroke);group.visible=false;
  const flare=star(group,.65),shine=halo(group,0,0,0,2,0xffb034,.9);
  const beads=Array.from({length:6},()=>star(group,.15));
  return {group,stroke,points,flare,shine,beads}
 });
 function link(arc,from,to){
  const {points,flare,shine,beads,group}=arc;
  group.visible=true;
  for(let i=0;i<=12;i++){
   const t=i/12,wave=Math.sin(Math.PI*t);
   points.setXYZ(i,from.x+(to.x-from.x)*t+wave*.055*Math.sin(i*5),
    chest(from)+(chest(to)-chest(from))*t+wave*.12*Math.cos(i*4),
    from.z+(to.z-from.z)*t+wave*.055*Math.cos(i*3))
  }
  points.needsUpdate=true;
  flare.position.set(to.x,chest(to),to.z);shine.position.copy(flare.position);
  beads.forEach((s,i)=>s.position.fromBufferAttribute(points,2*i+1))
 }
 let smite=smiteStats();
 const origin=new T.Vector3(),forward=new T.Vector3(),offset=new T.Vector3();
 let distance=0,flying=false,burst=0,last=-10;
 function reset(scene){
  scene.add(effects);effects.visible=false;hand.visible=false;flying=false;burst=0;last=-10
 }
 function launch(camera,time,skills){
  if(time-last<smite.cooldown)return false;
  // A respec while the bolt is in flight affects only future casts.
  smite=smiteStats(skills);
  for(const arc of arcs)arc.group.visible=false;
  last=time;distance=0;burst=0;flying=true;effects.visible=true;
  origin.copy(camera.position);camera.getWorldDirection(forward);
  // A short arc from the palm joins the sight line before melee range.
  offset.set(-.34,-.19,0).applyQuaternion(camera.quaternion);
  bolt.position.copy(origin);
  for(const s of sparks)s.visible=false;
  return true
 }
 function position(p,d){
  return p.copy(origin).addScaledVector(forward,d).addScaledVector(offset,(1-Math.min(d/2,1))**2*Math.min(d/.46,1))
 }
 function update(dt,inside,targets,open,onHit,dungeon=inside){
  if(!effects.visible)return;
  if(flying){
   // Test every 9 cm so low frame rates cannot skip a wall or a target.
   const end=Math.min(smite.range,distance+smite.speed*dt);
   while(distance<end){
    distance=Math.min(end,distance+.09);
    const p=position(bolt.position,distance);
    const blocked=p.y<.08||(dungeon&&p.y>6.1)||!open(p.x,p.z,.055,p.y-.05);
    const hit=!blocked&&inside&&targets.find(e=>e.obj.visible&&
     p.y<e.obj.position.y+e.stats.size+.12&&Math.hypot(p.x-e.x,p.z-e.z)<e.stats.size*.28+.1);
    if(blocked||hit||distance>=smite.range){
     flying=false;burst=0;
     if(blocked)position(p,Math.max(.02,distance-.12));
     if(hit){
      const hits=chainTargets(hit,targets,smite.jumps,open);
      for(let i=1;i<hits.length;i++)link(arcs[i-1],hits[i-1],hits[i]);
      hits.forEach((enemy,i)=>onHit(enemy,i===0?smite.damage:2,i))
     }else onHit(null);
     break
    }
   }
  }else burst+=dt;
  const fade=1-burst/.29;
  if(fade<=0){effects.visible=false;return}
  for(const [i,arc] of arcs.entries()){
   if(!arc.group.visible)continue;
   const brightness=Math.min(1,fade*1.6);
   arc.stroke.material.opacity=brightness;
   arc.flare.scale.setScalar(fade*.94);arc.flare.material.rotation=burst*3;
   arc.shine.material.opacity=fade*.95;
   arc.beads.forEach((s,k)=>s.scale.setScalar(fade*(.15+.08*Math.sin(k+burst*23+i))))
  }
  const scale=Math.min(1,distance*.53);
  core.material.opacity=fade;glow.material.opacity=fade*.95;
  core.material.rotation=flying?distance*.17:burst*3;
  core.scale.setScalar(scale*(flying ? .52:1.18*fade));
  glow.scale.setScalar(scale*(flying?2:3.6*fade));
  sparks.forEach((s,i)=>{
   const a=i*2.4;
   s.visible=true;
   if(flying){
    const d=distance-(i+1)*.14;
    if(d<.35){s.visible=false;return}
    position(s.position,d);
    s.position.y+=Math.sin(a+distance)*.058;
    s.position.x+=Math.cos(a+distance)*.058
   }else{
    const r=burst*3.4;
    s.position.copy(bolt.position);
    s.position.x+=r*Math.cos(a);s.position.y+=r*Math.sin(a);s.position.z+=r*Math.sin(i*5)
   }
   s.material.opacity=fade;
   s.scale.setScalar(scale*(flying ? .21-i*.012:.19*fade))
  })
 }
 function pose(left,enabled,time,aspect,h,reduce){
  hand.visible=enabled;
  if(!enabled)return;
  const age=time-last,ready=Math.min(1,age/smite.cooldown);
  const thrust=reduce?0:Math.sin(Math.PI*Math.min(1,age/.4));
  left.position.x+=thrust*.16/aspect;left.position.y+=thrust*.07;
  left.rotation.z=-thrust*.14;
  hand.position.set(left.position.x+.01*h/aspect,left.position.y+.25*h,.12);
  hand.scale.set(h/aspect,h,1);
  const pulse=reduce?0:Math.sin(time*4);
  const power=ready===1?1:.19+ready*.52;
  light.scale.setScalar((.32+pulse*.027)*power);
  light.material.rotation=reduce?0:.14*Math.sin(time*2);
  aura.material.opacity=(.85+.12*pulse)*power;
  motes.forEach((s,i)=>{
   const f=(i/6+(reduce?0:time*.7))%1;
   s.position.set(Math.sin(i*9+f*2)*.14,f*.31-.12,.01);
   s.material.opacity=power*Math.sin(f*Math.PI)
  })
 }
 return {reset,launch,update,pose}
}
