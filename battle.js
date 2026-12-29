// Attack direction and danger zones are fixed once the tell starts.
export const waxInner=2.36,waxOuter=6.45;
export const waxBurns=(a,x,z)=>{
 const r=Math.hypot(x-a.x,z-a.z);return r>=waxInner&&r<=waxOuter
};
// The pike locks a narrow thrust. The keeper brands two crossing paths
// under the player. Shared dimensions drive both the meshes and damage.
export const laneWidth=.76, laneLength=7;
export function inLanes(a,x,z){
 const u=(x-a.x)*a.dx+(z-a.z)*a.dz,v=(x-a.x)*a.dz-(z-a.z)*a.dx;
 return a.cross?Math.min(Math.abs(u),Math.abs(v))<laneWidth&&Math.max(Math.abs(u),Math.abs(v))<laneLength:
  u>=0&&u<laneLength&&Math.abs(v)<laneWidth
}
const moves={
 piker:{range:6.7,wind:.86},
 tollkeeper:{range:13,wind:1.29},
 waxbound:{range:6.25,wind:.73,travel:.52,reach:2.12,arc:.24},
 skeleton:{range:2.3,wind:.63,travel:.67,reach:2.05,arc:.25},
 husk:{range:2.45,wind:.55,travel:.72,reach:2.15,arc:.28},
 hound:{range:4.8,wind:.43,travel:4.8,reach:1.17,arc:-.15},
 wraith:{range:9,wind:.65},
 warden:{range:3.1,wind:.88}
};
export function interrupt(e,until){
 e.stun=Math.max(e.stun,until);
 e.intent=null;
 if(e.obj.warning)e.obj.warning.visible=false
}
function prepare(e,c,d,face){
 const {hero,time,tone}=c,{kind,obj}=e,m=moves[kind];
 const enraged=kind==='warden'&&e.hp<=e.stats.hp/2;
 const ranged=kind==='warden'&&d>m.range;
 const pulse=kind==='waxbound'&&d>=waxInner;
 const wind=pulse?1.23:(ranged?1.03:m.wind)*(enraged?.78:1);
 const a=e.intent={start:time,release:time+wind,face,dx:Math.sin(face),dz:Math.cos(face),
  travel:Math.min(m.travel||0,Math.max(0,d-.52)),moved:0};
 if(kind==='piker'||kind==='tollkeeper'){
  a.lane=true;a.cross=kind==='tollkeeper';
  a.x=a.cross?hero.x:e.x;a.z=a.cross?hero.z:e.z;
  if(a.cross){a.face=0;a.dx=0;a.dz=1}
  const mark=obj.warning;
  mark.visible=true;mark.position.set(a.x,.39,a.z);mark.rotation.y=a.face;
  tone(a.cross?98:330,wind,.25,a.cross?340:82)
 }else if(pulse){
  a.pulse=true;a.x=e.x;a.z=e.z;
  obj.warning.visible=true;obj.warning.position.set(e.x,.114,e.z);
  tone(175,wind,.27,510,0,'triangle')
 }else if(kind==='warden'){
  a.radius=ranged?2.25:enraged?3.55:3;
  a.x=ranged?hero.x:e.x;a.z=ranged?hero.z:e.z;
  obj.warning.position.set(a.x,.14,a.z);obj.warning.scale.setScalar(a.radius);
  obj.warning.visible=true;
  tone(62,wind,.35,147,0,'triangle')
 }else if(kind==='wraith')tone(320,wind,.17,1160);
 else tone(kind==='hound'?184:114,wind,.2,52,0,'triangle')
}
function inArc(e,a,x,z){
 const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz),m=moves[e.kind];
 return d<m.reach&&(d<.55||dx*a.dx+dz*a.dz>m.arc*d)
}
function execute(e,c){
 const {time,tone,slide,sight,strike,cast}=c,a=e.intent;
 const boss=e.kind==='warden',hound=e.kind==='hound';
 const phase=hound?Math.min(1,(time-a.release)/.21):1;
 if(a.lane){
  const mark=e.obj.warning;
  mark.visible=false;
  strike(e,(x,z)=>inLanes(a,x,z));
  tone(138,.44,.44,37);
  if(a.cross&&!a.second&&e.hp<=e.stats.hp/2&&e.intent===a){
   // The second stroke rotates around the original point. Walk clear or
   // move onto a lane that has just discharged.
   e.intent={...a,start:time,release:time+.91,second:true,face:Math.PI/4,dx:Math.SQRT1_2,dz:Math.SQRT1_2};
   mark.rotation.y=Math.PI/4;mark.visible=true;return
  }
 }else if(a.pulse){
  e.obj.warning.visible=false;
  strike(e,(x,z)=>waxBurns(a,x,z));
  tone(232,.43,.37,46,0,'triangle')
 }else if(e.kind==='wraith')cast(e,a.face);
 else if(boss){
  e.obj.warning.visible=false;
  strike(e,(x,z)=>Math.hypot(x-a.x,z-a.z)<a.radius);
  tone(116,.56,.44,25,0,'triangle');tone(65,.68,.3,27);
  // The Prelate's second toll locks onto a fresh position, then stays
  // there for a full second. Interrupting the cast cancels both tells.
  if(e.stats.echo&&e.hp<=e.stats.hp/2&&!a.echo&&time>=e.stun){
   const {hero}=c;
   e.intent={...a,echo:true,start:time,release:time+1.04,x:hero.x,z:hero.z,radius:2.65};
   const ring=e.obj.warning;
   ring.position.set(hero.x,.14,hero.z);ring.scale.setScalar(2.65);
   ring.visible=true;tone(247,.91,.32,494,0,'triangle');return
  }
 }else{
  // Short substeps keep a charging hound from passing through cover.
  const end=a.travel*(1-(1-phase)**2);
  while(a.moved<end){
   const ds=Math.min(.11,end-a.moved);
   slide(e,a.dx*ds,a.dz*ds);a.moved+=ds
  }
  if(!a.hit&&sight(e.x,e.z)){
   a.hit=strike(e,(x,z)=>inArc(e,a,x,z))
  }
  if(phase<1&&!a.hit)return;
  tone(155,.21,.14,44,0,'triangle')
 }
 e.intent=null;e.recover=time+(hound?.62:boss?.87:.55);
 e.attack=time+e.stats.delay*(boss&&e.hp<=e.stats.hp/2?.74:1)
}
export function advanceEnemy(e,c){
 const {time,dt,hero,slide,sight,foes}=c,{kind,obj,stats}=e;
 const dx=hero.x-e.x,dz=hero.z-e.z,d=Math.hypot(dx,dz),face=Math.atan2(dx,dz);
 const sees=d<(kind==='tollkeeper'?17:stats.echo?22:e.aggro?15:kind==='skeleton'?5.4:kind==='husk'?7.5:11)&&sight(e.x,e.z);
 if(sees)e.aggro=true;
 else if(d>15)e.aggro=false;
 if(e.push>.01){
  const amount=e.push*(1-Math.exp(-13*dt));e.push-=amount;
  slide(e,e.pushX*amount,e.pushZ*amount)
 }
 if(e.intent){
  if(time>=e.intent.release)execute(e,c)
 }else if(sees&&time>=e.stun&&time>=e.recover){
  if(time>=e.attack&&(d<=moves[kind].range||kind==='warden'))prepare(e,c,d,face);
  else{
   const forward=d>(kind==='wraith'?7:1.4)?1:kind==='wraith'&&d<4?-.8:0;
   const side=kind==='wraith'&&d<8?.6*Math.sin(time*2+e.id):0;
   const step=stats.speed*dt;
   slide(e,(Math.sin(face)*forward+Math.cos(face)*side)*step,(Math.cos(face)*forward-Math.sin(face)*side)*step)
  }
 }
 if(sees&&!e.intent){
  for(const other of foes){
   if(other===e||!other.obj.visible)continue;
   const x=e.x-other.x,z=e.z-other.z,gap=Math.hypot(x,z);
   if(gap>0&&gap<1.12){
    const f=Math.min(.5,dt*5)*(1.12-gap)/gap;
    slide(e,x*f,z*f)
   }
  }
 }
 const a=e.intent,wind=a?Math.min(1,(time-a.start)/(a.release-a.start)):0;
 const impact=Math.max(0,(e.flash-time)/.19),stunned=e.stun>time;
 const surge=a&&time>a.release?Math.sin(Math.PI*Math.min(1,(time-a.release)/.21)):0;
 // Keep the health bar readable as the player circles a committed swing.
 // Hit detection still uses the heading stored by prepare().
 obj.rotation.y=face;
 obj.body.material.rotation=(stunned?-.15:0)+impact*.18-wind*.1;
 obj.body.material.color.setHex(impact>.5?0xff7252:stunned?0x92d8ff:a?.pulse?(wind>.87?0xff6d45:0xffedd3):a?(wind>.8?0xff3420:0xffb351):0xffffff);
 obj.body.scale.set(stats.size*(1+wind*.06),stats.size*(1-.12*wind-.09*impact),1);
 obj.body.position.y=stats.size*(.47-.064*wind-.04*impact)+surge*.38;
 obj.position.set(e.x,.055+(kind==='wraith'?.22:.05)*Math.sin((kind==='wraith'?3:6)*time+e.id)+(kind==='wraith'?.24:0),e.z);
 obj.health.visible=e.aggro;
 // Cap projected bar size at close range. Keep the Warden's tell in view.
 obj.health.scale.setScalar(Math.max(.18,Math.min(1,d*.29)));
 obj.health.position.y=Math.min(stats.size+.13,1.65+.44*d);
 const fraction=Math.max(0,e.hp/stats.hp);
 obj.health.children[1].scale.x=fraction;
 obj.health.children[1].position.x=(fraction-1)*.5;
 obj.tell.visible=!!a;
 if(a){
  obj.tell.scale.x=wind;obj.tell.position.x=(wind-1)*.5;
  obj.flare.visible=true;obj.flare.scale.setScalar(.35+wind*1.55);
  obj.flare.material.opacity=.42+.55*wind;
  if(a.lane)obj.warning.paint.opacity=.19+.41*wind;
  else if(a.pulse)obj.warning.fill.material.opacity=.18+.33*wind;
  else if(kind==='warden')obj.warning.fill.scale.setScalar(wind)
 }else obj.flare.visible=false
}
