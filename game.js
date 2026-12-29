import {goods,carried,pocketsPage,salePrice} from './belongings.js?v=0.33.0';
import {lockName,tideGuard,salvage,keeper,basinAt,lockGoal,lockMap,wet,lowSide} from './salt.js?v=0.33.0';
import {inLanes} from './battle.js?v=0.33.0';
import {wreck,merren,landing,carrying,passenger,escortGoal,drawRation,oathPage} from './wardens.js?v=0.33.0';
import {ways,cell,farFromTown,halfWidth,halfDepth,posts,districtAt,reedcross} from './frontier.js?v=0.33.0';
import {provinceMap} from './marches.js?v=0.33.0';
import {pressName,crew,crates,pressMap,pressGoal,shopAt,vaultGuards,namesPage,outcome} from './press.js?v=0.33.0';
import {waxBurns} from './battle.js?v=0.33.0';
import {buried,hallAt,prelate,choirAlive,caches,deepMap} from './catacombs.js?v=0.33.0';
import {priests,cryptStair,cryptName,cryptMap} from './vigil.js?v=0.33.0';
import {cinematic} from './look.js?v=0.33.0';
import {cinemaRenderer} from './cinema.js?v=0.33.0';
let film;
import {waitForBell,sendHome,advanceDay,startDay,saveRoutines,doorAction,toggleDoor,untilMorning,clockLabel} from './daily.js?v=0.33.0';
import {lanterns,handcart,hive,inn,ledger,lots} from './candle.js?v=0.33.0';
import {candleFarm,dais,moves,inCathedral,buildingAt,doorwayAt,levelAt,stair} from './buildings.js?v=0.33.0';
import {elevation} from './terrain.js?v=0.33.0';
import {seedField,growField,gather,recipe,brew,cauldron} from './forage.js?v=0.33.0';
import {calling,silent,watchSite,graves,inYard,bells,song,quests,newQuests,restoreQuests,done,journal,questGoal,questActions,active,ready,conversation} from './quests.js?v=0.33.0';
import {questIcons} from './art.js?v=0.33.0';
import {firstGrave,outside,shrines,defenders,nearestShrine,trailMap} from './marches.js?v=0.33.0';
import {advanceEnemy,interrupt} from './battle.js?v=0.33.0';
import {createFire,fireStats,dualFire,fireInterval,fireHits} from './fire.js?v=0.33.0';
import {createSmite} from './smite.js?v=0.33.0';
import {rank,restoreSkills,learn,skillPage} from './skills.js?v=0.33.0';
import {vendors,trade,browse,marketPage} from './market.js?v=0.33.0';
import {icon,bounty,kit,restoreKit,stats,storeTreasure,inventoryPage,useItem,itemName} from './inventory.js?v=0.33.0';
import {walkTown,neighbourhood,townMap} from './lowmere.js?v=0.33.0';
import {spawns,enemies,rooms,roomAt,mapPage} from './depths.js?v=0.33.0';
import * as T from './vendor/three.module.min.js';
import {portableModel,village,dungeon,crypt,catacombs,saltLock,hands,foe,animateLight,halo} from './world.js?v=0.33.0';
const $=id=>document.getElementById(id),canvas=$('game'),PI=Math.PI,clamp=T.MathUtils.clamp;
const touch=matchMedia('(pointer:coarse)').matches,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const name='mercy.lowmere.1';
const fresh=()=>({pockets:{},wideNave:true,autumn:true,minster:true,passage:false,tolled:false,deepKills:[],deepLoot:[],minutes:840,openDoors:[],...kit(),...newQuests(),horse:{x:2.1,z:9.7},riding:false,fieldKills:[],shrines:[],skills:[],hp:100,grace:3,kills:[],loot:[],zone:0,x:0,z:13,yaw:0,pitch:.28});
let S,holy,fire,renderer,cam,view,worlds,W,shadow,tether,player,echo,foes=[],time=0,mode='title',last=0;
let autoFace=null;
let feet=0,verticalSpeed=0,grounded=true;
const gravity=20,jumpSpeed=7.2;
let ringTime=-5,swingTime=-5,hurtTime=-5,noticeUntil=0,rite=0,lure=0,sealTime=0,moveTime=0,step=0,hit=0;
let muted=false,audio,bus,ambient,walkX=0,walkZ=0,drag=null,joystick=null,frames=0,frameCost=0;
const keys=new Set();
function load(){
 try{
  const s=JSON.parse(localStorage.getItem(name));
  if(!s||s.hp<=0||![0,1,2,3,4,5].includes(s.zone))return;
  if(!s.minster){
   // Carry the player and horse with the displaced lodge. Discard obsolete
   // street waypoints once so villagers do not walk through the new wing.
   delete s.routines;
   for(const p of [!s.zone&&s,s.horse]){
    if(!p)continue;
    if(Math.abs(p.x+.5)<3.2&&Math.abs(p.z+28.5)<3.2){
     p.x=-5.55-(p.x+.5);p.z=27.66-(p.z+28.5);
     if(p===s)s.yaw+=PI
    }else if(Math.abs(p.x-10)<3.2&&Math.abs(p.z+28)<3.2){
     p.x+=2
    }else if(p.x>=13.2&&p.x<15.65&&Math.abs(p.z+28)<3.6){
     p.x=16
    }else if(Math.abs(p.x)<6.5&&p.z< -19.25&&p.z> -30.4){
     p.x=p.x<0?-8.6:8.55;p.z=-22
    }
   }
  }
  if(!s.autumn){
   delete s.routines;
   for(const p of [!s.zone&&s,s.horse]){
    if(!p)continue;
    const old=moves.find(m=>Math.abs(m.x-p.x)<3.2&&Math.abs(m.z-p.z)<3.2);
    if(old){
     p.x+=old.building.x-old.x;p.z+=old.building.z-old.z
    }else if(moves.some(({building:b})=>Math.abs(b.x-p.x)<3.6&&Math.abs(b.z-p.z)<3.6)||inYard(p)){
     p.x=p===s?0:2;p.z=6
    }
   }
  }
  if(!s.wideNave){
   delete s.routines;
   for(const p of [!s.zone&&s,s.horse]){
    if(!p)continue;
    const a=Math.abs(p.x);
    if(s.autumn&&Math.abs(p.x+14.5)<3.2&&Math.abs(p.z+5.4)<3.2)p.x-=1.15;
    else if(Math.abs(p.x+14)<3.2&&Math.abs(p.z+15.6)<3.2)p.x-=2.25;
    else if(p.z< -1.25&&p.z> -12.7&&p.x>=9&&p.x<21)p.x+=4;
    else if(p.z< -7.17&&p.z> -19.45&&a>=6&&a<11.23)p.x=Math.sign(p.x)*11.76;
    else if(p.z< -8.3&&p.z> -18.65&&a>4.85&&a<6)p.x=Math.sign(p.x)*6.7;
    else if(p.z< -1.25&&p.z> -12.7&&p.x>=21&&p.x<25.55)p.x=26.15
   }
  }
  return restoreKit(restoreSkills(restoreQuests({...fresh(),...s,wideNave:true,autumn:true,minster:true},s)),s)
 }catch{}
}
function save(){
 if(!S||S.hp<=0)return;
 try{saveRoutines(worlds?.[0],S);localStorage.setItem(name,JSON.stringify(S))}catch{}
}
function soundStart(){
 if(muted)return;
 try{
 if(!audio){
 audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination);bus.gain.value=.44;
 ambient=audio.createGain();ambient.gain.value=.06;ambient.connect(bus);
 for(let f of [73.42,110,146.2,147.8]){let o=audio.createOscillator();o.frequency.value=f;o.connect(ambient);o.start()}
 }
 audio.resume();
 }catch{}
}
function tone(f,d=.4,vol=.24,end=f,delay=0,type='sine'){
 if(!audio||muted)return;let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.02)
}
function chime(f=392){[1,2.01,2.65,4.13,5.42].forEach((n,i)=>tone(f*n,3.3-i*.4,.37/(1+i),f*n*.999))}
function blessing(){[293.66,440,587.33,739.99].forEach((f,i)=>tone(f,1.6,.17,f,i*.125))}
function growl(){tone(124,.95,.23,36,0,'triangle');tone(79,1.35,.38,26,.12)}
function message(a,b='',sec=4){
 $('dialog').innerHTML=(b?'<small>'+b+'</small>':'')+a;$('dialog').hidden=false;noticeUntil=time+sec
}
function flash(color,alpha=.5){
 $('flash').style.background=color;
 $('flash').animate([{opacity:alpha},{opacity:0}],{duration:540,fill:'forwards'})
}
function resize(){
 if(!renderer)return;
 const h=cinematic?Math.round(Math.min(innerHeight,1080,1920*innerHeight/innerWidth)):Math.round(Math.min(innerHeight,Math.max(270,Math.min(410,innerHeight*.44)),860*innerHeight/innerWidth));
 renderer.setPixelRatio(1);renderer.setSize(Math.round(innerWidth*h/innerHeight),h,false);
 for(let c of [cam,view.camera]){c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}
 if(mode==='overlook')drawOverlook()
}
function init(){
 if(renderer)return;
 // Let the browser choose the GPU. Retry with the browser's default
 // framebuffer settings when the preferred configuration is unavailable.
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false})||canvas.getContext('webgl2');
 if(!gl||gl.isContextLost?.()===true)throw new GraphicsUnavailable('WebGL 2 context unavailable');
 renderer=new T.WebGLRenderer({canvas,context:gl});
 renderer.autoClear=false;
 cam=new T.PerspectiveCamera(72,1,.043,115);cam.rotation.order='YXZ';player=cam.position;
 view=hands();holy=createSmite(view,halo);fire=createFire(view,halo);worlds=[village(),dungeon(),crypt(),catacombs(),catacombs(true)];resize();
 if(cinematic)film=cinemaRenderer(renderer,worlds[0],reduce);
 const chipGeo=new T.BoxGeometry(),gold=new T.MeshBasicMaterial({color:0xffd974}),ember=new T.MeshBasicMaterial({color:0xff632b});
 chips=Array.from({length:36},(_,i)=>{
  const p=new T.Mesh(chipGeo,i%3?gold:ember);p.visible=false;worlds[1].scene.add(p);return p
 });
 shadow=foe(worlds[0].scene,true);shadow.visible=false;shadow.scale.setScalar(1.17);
 tether=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xff733d}));worlds[0].scene.add(tether);tether.visible=false;
 const gr=new T.RingGeometry(.98,1,80);echo=new T.Mesh(gr,new T.MeshBasicMaterial({color:0xffcb68,side:T.DoubleSide,transparent:true,depthWrite:false}));echo.rotation.x=-PI/2;
 worlds.forEach(addDust)
}
function addDust(w){
 let geo=new T.BufferGeometry(),a=[];for(let i=0;i<450;i++)a.push(Math.random()*34-17,Math.random()*7,Math.random()*34-17);
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
 w.dust=new T.Points(geo,new T.PointsMaterial({size:.033,color:0xffdda2,opacity:.7,transparent:true,depthWrite:false}));
 w.scene.add(w.dust)
}
const has=id=>S.loot.includes(id);
const attributes=()=>stats(S.equipment,S.skills);
const maxHP=()=>attributes().hp;
const maxGrace=()=>attributes().grace;
const radius=()=>attributes().range;
const unlocked=()=>has('sun')&&has('moon');
function claim(){
 const room=roomAt(S.x,S.z);
 if(!room||has(room.id)||near(room.x,room.z)>2.55)return;
 if(room.id==='crown'&&foes.some(e=>e.kind==='warden'&&e.obj.visible)){
  message('Defeat the Warden to claim the crown.','Vault of Vows',2);return
 }
 const {potion,coins}=storeTreasure(S,room.id);
 blessing();flash('#ffd373',.4);
 const seal=room.id==='sun'||room.id==='moon';
 const reward=seal&&unlocked()?'The vault opens north of the casting hall.':room.benefit;
 progress((coins?'Duplicate exchanged for '+coins+' gold':reward)+' · +1 '+potion,coins?room.item:room.id==='crown'?'Crown equipped · Oathkeeper added':room.item+(seal?'':S.mainFire&&room.id==='mace'?' added to collection':' equipped'))
}
let coinIndex=0,goldUntil=-1,recentGold=0,shop;
function coinSound(){
 tone(988,.22,.119,962);tone(1480,.37,.094,1440,.07)
}
function payout(x,z,amount){
 // Bank immediately so a transition or death can never lose a drop.
 S.gold+=amount;recentGold=(time<goldUntil?recentGold:0)+amount;goldUntil=time+1.75;
 $('gain').textContent='+'+recentGold+' gold';coinSound();
 if(reduce)return;
 const count=Math.min(10,Math.ceil(amount/2));
 for(let i=0;i<count;i++){
  const c=W.coins[coinIndex++%W.coins.length];
  Object.assign(c,{start:time,x,z,angle:2*PI*i/count,duration:.72+.04*i});
  c.position.set(x,ground(x,z)+.7,z);c.visible=true
 }
}
function scatteredGold(){
 for(const c of W.coins){
  if(!c.visible)continue;
  const t=(time-c.start)/c.duration;
  if(t>=1){c.visible=false;continue}
  const spread=Math.sin(PI*t)*.66,pull=clamp((t-.56)/.44,0,1)**2;
  c.position.set(c.x+(S.x-c.x)*pull+spread*Math.cos(c.angle),
   .14+Math.max(0,1-t*1.8)*(.6+3.8*t)+1.1*pull,
   c.z+(S.z-c.z)*pull+spread*Math.sin(c.angle));
  c.position.y+=ground(c.position.x,c.position.z);
  c.rotation.set(1.35+7*t,c.angle+4*t,t*5);
  c.scale.setScalar(1-pull)
 }
}
function shopClick(button){
 const data=button.dataset;
 let note='';
 if(data.sell)note=manageObject(data.sell,'sell');
 else if(data.side)shop=browse(S,shop.index,data.side==='sell');
 else if(data.goods)shop.id=data.goods;
 else if(data.trade===shop.id){
  const result=trade(S,vendors[shop.index],shop.id,shop.selling);
  if(result.ok){sync();save();coinSound()}
  note=result.text
 }else return;
 $('copy').innerHTML=marketPage(S,shop,note)
}
const slain=()=>S.zone===5?S.lockKills:S.zone===4?S.pressKills:S.zone===3?S.deepKills:S.zone?S.kills:S.fieldKills;
let slideStart=-10,bellStart=-10;
function resetEnemies(){
 goldUntil=-1;for(const c of W.coins)c.visible=false;
 for(const p of chips)W.scene.add(p);
 foes=(S.zone===5?tideGuard:S.zone===4?crew:S.zone===3?buried:S.zone===2?[]:S.zone?spawns:defenders).map(([x,z,kind='husk',art],id)=>{
 const obj=W.husks[id];
 let stats=enemies[kind];
 if(S.zone===3&&art===1)stats={...stats,size:2.28,hp:8,damage:17,speed:1.82};
 if(S.zone===3&&art===0)stats={...stats,hp:42,damage:26,size:4.12,echo:true};
 obj.health.visible=obj.tell.visible=obj.flare.visible=false;
 obj.body.material.color.setHex(0xffffff);obj.body.material.rotation=0;
 obj.position.set(x,ground(x,z),z);obj.visible=!slain().includes(id);
 if(obj.bolt)obj.bolt.visible=false;
 if(obj.warning)obj.warning.visible=false;
 return {x,z,id,obj,kind,stats,hp:stats.hp,stun:0,attack:0,recover:0,flash:-5,intent:null,resolve:0,aggro:false}
 })
}
function rebuild(){
 if(S.zone===5&&!worlds[5])addDust(worlds[5]=saltLock());
 releaseGuard();guardLift=breakUntil=parryReady=rideSpeed=gait=0;
 if(S.zone)S.riding=false;
 if(mode==='death')S.riding=false;
 stamina=100;restAt=counterUntil=cueUntil=recoverUntil=freeze=hit=0;
 perfectAt=kickTime=hurtTime=-10;swing=buffered=null;
 for(const p of chips)p.visible=false;
 charge=null;heavySwing=false;dodgeTime=-5;
 autoFace=null;
 slideStart=bellStart=-10;W=worlds[S.zone];stopFire();nextBurn=0;fire.reset(W.scene);holy.reset(W.scene);W.scene.add(echo);ringTime=-4;swingTime=-5;rite=0;lure=0;
 startDay(worlds[0],S);
 seedField(S,worlds[0]);
 // Preserve the floor on reload. Move legacy saves clear of new foundations.
 if(S.zone||S.upper!==buildingAt(S.x,S.z)?.title)S.upper='';
 if(!S.zone){
  for(const p of [S,S.horse]){
   const b=buildingAt(p.x,p.z,.41);
   const y=p===S?floorAt(p.x,p.z):0;
   if(b&&(p===S.horse||S.riding||!open(p.x,p.z,.29,y))){
    p.x=b.x;p.z=b.z+b.face*4.6;
    if(p===S)S.upper=''
   }else if(!b&&!open(p.x,p.z,.29,y)){
    // This also covers a former countryside checkpoint on the new town wall.
    let found=false;
    for(let r=.5;r<=10&&!found;r+=.5)for(let i=0;i<24;i++){
     const x=p.x+r*Math.cos(i*PI/12),z=p.z+r*Math.sin(i*PI/12);
     if(!buildingAt(x,z,.48)&&open(x,z,.42)){
      p.x=x;p.z=z;found=true;break
     }
    }
   }
  }
 }
 // Loading or changing areas always places the player on a solid surface.
 feet=floorAt(S.x,S.z);verticalSpeed=0;grounded=true;
 showGoods();resetEnemies();sync();updateCamera(false);
}
let lastRank,xpUntil=0,levelUntil=0,recentXP=0,selectedSkill='mend';
function updateRank(){
 const r=rank(S);
 $('skillLabel').textContent='Lv. '+r.level+'   ·   '+(touch?'':'K · ')+'Skills'+(r.points?'   ✦ '+r.points:'');
 $('skills').classList.toggle('unspent',r.points>0);
 $('skills').title=r.label;
 $('xpFill').style.width=(100*r.fill)+'%';
 if(lastRank&&r.xp>lastRank.xp){
  recentXP=(time<xpUntil?recentXP:0)+r.xp-lastRank.xp;
  xpUntil=time+2.3;
  if(r.level>lastRank.level){
   levelUntil=time+4;
   [392,523,659,784].forEach((n,i)=>tone(n,1,.18,n,i*.11))
  }
  $('xpGain').textContent='+'+recentXP+' XP'+(time<levelUntil?'  ·  Level '+r.level+'  ✦  '+(touch?'Tap Skills':'K for Skills'):'')
 }
 lastRank=r
}
function syncField(){
 worlds[0].patches.forEach((plant,i)=>{
  const p=S.flowers[i];
  plant.visible=!!p&&!p[2];
  if(plant.visible)plant.position.set(p[0],elevation(p[0],p[1])+.04,p[1])
 })
}
function sync(){
 updateRank();
 $('wallet').textContent=S.gold+' gold';
 // A tab may still have the pre-Smite HUD or hand layer cached.
 const hand=view.offhands?.[S.offhand];
 if(hand)view.left.material.map=hand;
 $('hud').classList.toggle('riding',S.riding);
 $('mount').hidden=!!S.zone;
 $('mount').textContent=S.riding?'Dismount':'Ride';
 $('shiftLabel').textContent=S.riding?'Gallop':'Dodge';
 $('dodge').setAttribute('aria-label',S.riding?'Hold to gallop':'Dodge');
 const dual=dualFire(S);
 $('mainLabel').textContent=dual?'Dual cast':S.mainFire?'Holy Fire (hold)':'Tap or hold';
 $('mainIcon').setAttribute('href',S.mainFire?'#holyFlame':'#sword');
 $('hit').setAttribute('aria-label',dual?'Hold to dual cast Holy Fire':S.mainFire?'Hold to cast Holy Fire':'Strike, hold to charge');
 if($('offLabel'))$('offLabel').textContent=dual?'Dual cast':S.offhand==='fire'?'Holy Fire (hold)':S.offhand==='shield'?'Block':S.offhand==='smite'?'Smite':'Bell';
 $('offIcon')?.setAttribute('href',S.offhand==='fire'?'#holyFlame':S.offhand==='shield'?'#shield':S.offhand==='smite'?'#sun':'#bell');
 $('toll').setAttribute('aria-label',dual?'Hold to dual cast Holy Fire':S.offhand==='fire'?'Hold to channel Holy Fire':S.offhand==='shield'?'Hold to block':S.offhand==='smite'?'Holy Smite':'Mercy Bell');
 view.right.material.map=S.mainFire?view.offhands.fire:view.weapons[S.equipment.Weapon];
 const [a,b]=worlds;
 a.answerGlow.visible=active(S,'call')&&silent(S)&&!S.recalled;
 a.wickLights.forEach((f,i)=>f.visible=S.lamps.includes(i));
 a.wardenPennant.visible=S.wardens;
 a.patient.visible=active(S,'escort')&&!S.rescue;
 a.innGuest.visible=S.rescue==='home';
 a.roadFires.forEach((flame,i)=>flame.visible=i<4?S.outposts.includes(i):S.signals.includes(i-4));
 a.waxVigil.visible=done(S,'press')&&S.imprint==='ash';
 a.waxCast.visible=done(S,'press')&&S.imprint==='cast';
 a.watch.visible=!!S.contracts.call;
 for(const {glow} of a.lampsOfMercy)glow.material.color.setHex(S.recalled?0xffa72e:0x58dcff);
 a.horse.visible=!S.riding;a.horse.position.set(S.horse.x,elevation(S.horse.x,S.horse.z),S.horse.z);
 a.beacons.forEach((f,i)=>{
  const lit=S.shrines.includes(i);
  f.core.material=lit?f.gold:f.ember;
  f.glow.material.color.setHex(lit?0xffde73:0xff4321);
  f.beam.material.color.copy(f.glow.material.color)
 });
 syncField();
 a.satchel.visible=S.post===0;
 if(!S.zone)updateSigns();
 updatePassage();
 const lock=worlds[5];
 a.saltLight.visible=!S.unbound;
 if(lock){
  lock.sluice.visible=lock.cord.visible=!S.unbound;
  lock.sluiceWall[4]=S.unbound?0:Infinity;
  lock.diverter.rotation.z=S.flowWest?.91:-.91;
  lock.flood.forEach((p,i)=>p.visible=!S.unbound&&(i===0)===S.flowWest);
  lock.treasure.forEach((c,i)=>{c.visible=!S.lockLoot.includes(i);c.collider[4]=c.visible?1.2:0})
 }
 const mill=worlds[4];
 mill.shutter.visible=!S.brake;mill.lock[4]=S.brake?0:Infinity;
 mill.lever.rotation.z=S.brake?.95:-.44;
 mill.tablets.visible=!S.imprint;
 mill.sealLight.material.color.setHex(!S.imprint?0xff8541:S.imprint==='ash'?0x703032:0x7adfff);
 mill.treasure.forEach((chest,i)=>{
  chest.visible=!S.pressLoot.includes(i);chest.collider[4]=chest.visible?1.2:0
 });
 const deep=worlds[3];
 deep.grille.visible=!S.tolled;deep.bars[4]=S.tolled?0:Infinity;
 deep.treasure.forEach((chest,i)=>{
  chest.visible=!S.deepLoot.includes(i);chest.collider[4]=chest.visible?1.2:0
 });
 worlds[2].votives.forEach((flame,i)=>flame.visible=S.votives.includes(i));
 a.rests.forEach(({bones,candle},i)=>{
  candle.visible=S.buried.includes(i);
  bones.visible=active(S,'graves')&&!candle.visible&&S.fieldKills.includes(firstGrave+i)
 });
 a.chimes.forEach(({glow},i)=>glow.visible=song.slice(0,S.peal).includes(i));
 a.ward.visible=!!S.ward&&!S.free;a.trap.visible=!!S.ward&&!S.free;
 a.returned.visible=!!S.cured;
 a.tomas.scale.y=S.free?1.06:1;
 a.nell.scale.y=S.nell?1.02:1;
 b.water.visible=!!S.valve;b.holy.visible=!!S.blessed;b.gate.visible=!S.gate;
 b.boss.visible=!S.shell;
 b.vault.visible=!unlocked();
 b.treasure.forEach((chest,i)=>{
  chest.visible=!has(rooms[i].id);chest.collider[4]=chest.visible?1.2:0
 });
 $('chart').hidden=false;
 $('chart').textContent=S.zone===5?(touch?'Map':'M · Map')+'   ✦ '+S.lockLoot.length+'/'+salvage.length:S.zone===4?(touch?'Map':'M · Map')+'   ✦ '+S.pressLoot.length+'/'+crates.length:S.zone===3?(touch?'Map':'M · Map')+'   ✦ '+S.deepLoot.length+'/'+caches.length:S.zone===2?(touch?'Crypt map':'M · Crypt map'):!S.zone?(touch?'Map':'M · Map')+'   ✦ '+S.shrines.length+'/4 shrines':(touch?'Map':'M · Map')+'   ✦ '+S.loot.length+'/7  ·  Seals '+(+has('moon') + +has('sun'))+'/2';
 $('region').textContent=S.zone===5?lockName:S.zone===4?pressName:S.zone===3?'Catacombs':S.zone===2?cryptName:S.zone?'Drowned Foundry':S.cured?'Lowmere restored':'Lowmere';
 $('hp').firstElementChild.style.width=(100*S.hp/maxHP())+'%';
 $('grace').textContent='◆'.repeat(S.grace)+'◇'.repeat(maxGrace()-S.grace)
}
function progress(text,speaker=''){
 sync();save();if(text)message(text,speaker)
}
function travel(zone,x,z,yaw,txt){
 S.ember=0;S.zone=zone;S.x=x;S.z=z;S.yaw=yaw;S.pitch=0;
 rebuild();save();flash('#0a1424',1);message(txt,zone===5?lockName:zone===4?pressName:zone===3?'Catacombs':zone===2?cryptName:zone?'The Drowned Foundry':'Lowmere',3.7)
}
const near=(x,z)=>Math.hypot(x-S.x,z-S.z);
function clearKeys(){stopFire();releaseGuard();galloping=false;charge=buffered=null;keys.clear();walkX=walkZ=0;drag=null;joystick=null;$('stick').firstElementChild.style.transform=''}
// A menu releases the mouse deliberately. Its unlock notification can arrive
// after the player has already closed the menu. Only pause for a live lock.
const mouseHelp=$('mouseHelp');
let mouseLocked=false,mouseAttempt=0,clickToCapture=false,edgeTurn=0;
function releaseMouse(){
 edgeTurn=0;mouseAttempt++;mouseLocked=false;clickToCapture=false;
 mouseHelp.hidden=true;
 if(document.pointerLockElement===canvas)document.exitPointerLock?.()
}
function showMouseHelp(){
 mouseHelp.hidden=touch||mode!=='play'||document.pointerLockElement===canvas;
 mouseHelp.disabled=!canvas.requestPointerLock;
 mouseHelp.textContent=!canvas.requestPointerLock?'Move to the edges to turn':
  clickToCapture?'Click to restore mouse look · L':'Windowed mouse look · L to retry lock'
}
function capture(manual=false){
 if(mode!=='play'||touch)return;
 canvas.focus({preventScroll:true});
 const request=++mouseAttempt;
 clickToCapture=!!canvas.requestPointerLock&&!manual;
 showMouseHelp();
 if(!canvas.requestPointerLock||document.pointerLockElement)return;
 try{
  const result=canvas.requestPointerLock();
  result?.catch(()=>{if(request===mouseAttempt)showMouseHelp()})
 }catch{showMouseHelp()}
}
mouseHelp.onclick=()=>capture(true);
// A still view over the roofs. No changes to player position or saved time.
function overlook(){
 mode='overlook';clearKeys();releaseMouse();cancelAnimationFrame(nextFrame);
 $('hud').hidden=true;$('returnTown').hidden=false;
 drawOverlook()
}
function drawOverlook(){
 const camera=new T.PerspectiveCamera(Math.min(100,Math.max(52,69/cam.aspect)),cam.aspect,.12,122);
 camera.rotation.order='YXZ';
 camera.position.set(42,34,31);camera.lookAt(5,19,-10);
 const density=W.scene.fog.density;
 const hide=[W.dust,...W.givers.map(g=>g.sign)].filter(o=>o.visible);
 hide.forEach(o=>o.visible=false);
 W.scene.fog.density=.0047;
 W.valleyMist.position.copy(camera.position);W.valleyMist.visible=true;
 W.dome.material.uniforms.overlook.value=1;
 animateLight(W,camera.position,time,590,S.cured);
 if(film)film(W,camera,null,time);
 else{renderer.clear();renderer.render(W.scene,camera)}
 W.valleyMist.visible=false;W.dome.material.uniforms.overlook.value=0;
 W.scene.fog.density=density;
 hide.forEach(o=>o.visible=true)
}
function returnTown(){
 $('returnTown').hidden=true;run()
}
$('returnTown').onclick=returnTown;
function run(){
 $('panel').hidden=$('menu').hidden=$('tools').hidden=true;$('hud').hidden=false;
 mode='play';last=performance.now();cancelAnimationFrame(nextFrame);soundStart();if(ambient)ambient.gain.value=.06;
 capture();nextFrame=requestAnimationFrame(loop)
}
class GraphicsUnavailable extends Error {}
function startupError(error,step){
 console.error('Lowmere startup failed during '+step,error);
 mode='error';cancelAnimationFrame(nextFrame);releaseMouse();
 const overlay=$('loading');
 overlay.hidden=false;
 overlay.innerHTML='<article role="alert"><small>The Mercy Bell</small><h2></h2><p></p><button class="primary"><span>Reload game</span></button></article>';
 const graphics=error instanceof GraphicsUnavailable;
 overlay.querySelector('h2').textContent=graphics?'WebGL 2 unavailable':'Could not start Lowmere';
 overlay.querySelector('p').textContent=graphics
  ?'The browser could not open a WebGL 2 graphics context. Close other 3D tabs and reload. If this continues, check browser graphics acceleration.'
  :'Failed during '+step+'. '+String(error.message||error).slice(0,180);
 const reload=overlay.querySelector('button');
 reload.onclick=()=>location.reload();
 reload.focus()
}
function begin(restart=false){
 lastRank=null;xpUntil=levelUntil=0;selectedSkill='mend';
 let data=restart?null:load();S=data||fresh();if(S.offhand==='smite')selectedSkill='radiance';soundStart();chime(293);
 $('loading').hidden=false;
 let step='scene setup';
 try{
  init();
  step=data?'loading your journey':'starting a new journey';rebuild();
  // Keep the previous checkpoint until the replacement actually renders.
  step='drawing the first frame';render()
 }catch(error){startupError(error,step);return}
 $('loading').hidden=true;run();save();
 message(data?'Your journey continues.':touch?'Tap Ride to mount Rowan. Tap Map to see the roads.':'O for the rooftop view · H to ride Rowan · M for roads.',data?(S.zone?mapTitle():farFromTown(S.x,S.z)?districtAt(S.x,S.z):outside(S)?nearestShrine(S).name:'Lowmere'):'The Well That Answers',5)
}
function title(){
 mode='title';clearKeys();releaseMouse();
 $('panel').hidden=$('hud').hidden=true;$('menu').hidden=$('tools').hidden=false;
 $('begin').firstElementChild.textContent=load()?'Continue':'Begin Journey';$('fresh').hidden=!load();
 if(ambient)ambient.gain.value=.012
}
const guide=touch?
 '<div>Move <b>Left stick</b></div><div>Look <b>Drag the scene</b></div><div>Interact <b>Tap the prompt</b></div><div>Attack, off hand, heal <b>Sword, off hand, +</b></div><div>Dodge<b>Double arrow</b></div><div>Heavy strike<b>Hold the sword</b></div><div>Items<b>Tap Inventory</b></div><div>Quest journal<b>Tap Quests</b></div><div>Skill tree<b>Tap Skills</b></div>':
 '<div>Mount / dismount<b>H outdoors</b></div><div>Gallop<b>Hold Shift</b></div><div>Move / run<b>WASD / C</b></div><div>Look<b>Mouse, drag or arrows</b></div><div>Restore mouse look<b>L</b></div><div>Interact<b>E</b></div><div>Off hand<b>Q / Right-click</b></div><div>Jump<b>Space</b></div><div>Dodge / backstep<b>Shift</b></div><div>Strike / charge<b>Tap or hold click / F</b></div><div>Mend / pause<b>R / Esc</b></div><div>Inventory / drop latest<b>I / G</b></div><div>Quest journal<b>J</b></div><div>Skill tree<b>K</b></div><div>Health / Grace potions<b>1 / 2</b></div>';
let selectedItem='club';
function openSkills(){
 if(mode==='play')panel('skills')
}
$('skills').onclick=openSkills;
function skillClick(b){
 const {skill,learn:id,refund}=b.dataset;
 if(skill)selectedSkill=skill;
 if(id&&learn(S,id)){
  blessing();sync();save()
 }else if(refund==='yes'){
  S.skills=[];S.grace=Math.min(S.grace,maxGrace());
  tone(440,.36,.16,220);sync();save()
 }
 $('copy').innerHTML=skillPage(S,selectedSkill,refund==='ask',icon);
 if(skill||id)$('copy').querySelector('.node[aria-pressed=true]')?.focus({preventScroll:true})
}
function openPack(){
 if(mode!=='play')return;
 selectedItem=S.equipment.Weapon;
 panel('inventory')
}
function applyItem(id){
 const result=useItem(S,id);
 if(result.ok){
  sync();save();
  if(id==='red'||id==='blue'){tone(392,.27,.15,784);tone(740,.31,.12,830,.11)}
  else tone(195,.2,.16,370,0,'triangle')
 }
 if(mode==='inventory')$('copy').innerHTML=inventoryPage(S,selectedItem,result.text);
 else message(result.text,itemName(id),1.45)
}
const dualTip='Hold '+(touch?'either flame button':'either mouse button, F or Q')+' to channel both hands. Release to recover stamina.';
$('copy').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(mode==='names'&&b.dataset.imprint)return chooseNames(b.dataset.imprint);
 if(mode==='ledger'&&b.dataset.lot!==undefined)return holdLot(Number(b.dataset.lot));
 if(mode==='map'&&b.hasAttribute('data-map')){showRoads=Number(b.dataset.map);drawMap();return}
 if(mode==='skills')return skillClick(b);
 if(mode==='shop')return shopClick(b);
 if(mode==='journal'&&active(S,b.dataset.track)){
  S.track=S.track===b.dataset.track?'':b.dataset.track;save();run();return
 }
 if(mode!=='inventory')return;
 if(b.dataset.bag||b.dataset.drop||b.dataset.consume){
  const note=b.dataset.drop?manageObject(b.dataset.drop,'drop'):b.dataset.consume?manageObject(b.dataset.consume,'consume'):'';
  $('copy').innerHTML=b.dataset.bag==='kit'?inventoryPage(S,selectedItem):pocketsPage(S,note);return
 }
 if(b.dataset.mainhand){
  const id=b.dataset.mainhand;
  if(!['weapon','fire'].includes(id))return;
  S.mainFire=id==='fire';
  selectedItem=S.equipment.Weapon;
  sync();save();tone(330,.27,.12,S.mainFire?880:196);
  const tip=dualFire(S)?dualTip:S.mainFire?'Hold '+(touch?'the main flame':'left-click or F')+' to cast. Equip Holy Fire in your off hand to dual cast.':itemName(selectedItem)+' equipped.';
  $('copy').innerHTML=inventoryPage(S,selectedItem,tip);
  $('copy').querySelector('.mainChoice [aria-pressed=true]')?.focus({preventScroll:true})
 }else if(b.dataset.offhand){
  const id=b.dataset.offhand;
  if(!['smite','mercy','shield','fire'].includes(id))return;
  S.offhand=id;selectedSkill=id==='smite'?'radiance':'resound';sync();save();tone(392,.33,.11,id==='smite'?1046:587);
  const spell=id==='smite';
  const tip=dualFire(S)?dualTip:id==='fire'?'Hold '+(touch?'the flame':'right-click or Q')+' to sweep flames across enemies. Release to recover stamina.':id==='shield'?'Hold '+(touch?'the shield':'right-click or Q')+' to block. Raise it just before impact to stagger the attacker.':(spell?'Holy Smite':'Mercy Bell')+' equipped. '+(touch?'Tap the '+(spell?'star':'bell'):'Press Q or right-click')+
   (spell?' to fire a bolt. No Grace cost.':' to stun nearby enemies.');
  $('copy').innerHTML=inventoryPage(S,selectedItem,tip);
  $('copy').querySelector('.secondaryChoice [aria-pressed=true]')?.focus({preventScroll:true})
 }else if(b.dataset.item){
  selectedItem=b.dataset.item;
  $('copy').innerHTML=inventoryPage(S,selectedItem);
  tone(416,.07,.074);
  $('copy').querySelector('.tile[aria-pressed=true]')?.focus({preventScroll:true})
 }else if(b.dataset.use)applyItem(b.dataset.use)
};
$('bagLabel').textContent=touch?'Inventory':'I · Inventory';
$('bag').onclick=openPack;
$('journal').textContent=touch?'Quests':'J · Quests';
$('journal').onclick=()=>{if(mode==='play')panel('journal')};
let showRoads=0;
function mapTitle(){return S.zone===5?lockName:S.zone===4?pressName:S.zone===3?'The Catacombs':S.zone===2?cryptName:S.zone?'Drowned Foundry':showRoads===2?'The Outer Roads':showRoads?'Lowmere Marches':'Lowmere'}
function mapBody(){
 if(S.zone===5)return lockMap(S);
 if(S.zone===4)return pressMap(S);
 if(S.zone===3)return deepMap(S);
 if(S.zone===2)return cryptMap(S);
 if(S.zone)return mapPage(S);
 const body=showRoads===2?provinceMap(S):showRoads?trailMap(S):townMap(S);
 return body+['Town','Marches','Outer roads'].map((name,i)=>i===showRoads?'':'<button class="mapSwitch" data-map="'+i+'">'+name+'</button>').join(' ')
}
function drawMap(){$('heading').textContent=mapTitle();$('copy').innerHTML=mapBody()}
function brewingPage(){
 const {quest,cost,canBrew}=recipe(S);
 const directions=!S.met?'Speak with Nell on High Street to learn how to gather feverwort.':
  quest?'Set two healing potions aside for Nell and Tomas. Bring the first to Nell by the well.':
  'Brew one Health Potion for your pack. Drink it to restore up to 50 health.';
 const body='<section class="request"><header>'+icon('red')+'<h3>'+(quest?'Five for the Fever':'Health Potion')+'</h3></header>'+
  '<p>'+directions+'</p><footer>Feverwort &nbsp; <b>'+S.feverwort+' held · '+cost+' needed</b></footer></section>';
 return ['Bluebell Remedies · Cauldron',body,canBrew?(quest?'Brew two potions':'Brew potion'):'Back',canBrew?'Leave':null]
}
function finishBrewing(){
 const {quest}=recipe(S);
 run();
 if(!brew(S))return;
 tone(228,.46,.17,645);blessing();flash('#57e9da',.23);
 progress(quest?'Two potions brewed. Bring the first to Nell on High Street.':'Health Potion added to your pack. · '+S.feverwort+' feverwort left',quest?quests.herbs.name:'Bluebell Remedies')
}
function panel(type){
 if(cinematic)$('hud').classList.remove('scenic');
 if(type==='map')showRoads=S.zone?0:farFromTown(S.x,S.z)?2:outside(S)||S.riding?1:0;
 $('panel').classList.toggle('requestPanel',type==='request'||type==='brew'||type==='ledger'||type==='names'||type==='oath');
 $('panel').classList.toggle('journal',type==='journal');
 $('panel').classList.toggle('atlas',type==='map'&&!S.zone);
 $('panel').classList.toggle('talents',type==='skills');
 $('panel').classList.toggle('inventory',type==='inventory'||type==='shop');
 $('panel').classList.toggle('trading',type==='shop');
 if(mode==='play')save();mode=type;clearKeys();releaseMouse();
 if(ambient)ambient.gain.value=.011;
 $('hud').hidden=true;$('panel').hidden=false;$('tools').hidden=type!=='pause';
 let [heading,body,ok,back]={
 skills:['Skill Tree',type==='skills'?skillPage(S,selectedSkill,false,icon):'','Resume',null],
 shop:['Lantern Market',type==='shop'?marketPage(S,shop):'','Leave shop',null],
 oath:type==='oath'?oathPage():null,
 names:type==='names'?namesPage():null,
 ledger:type==='ledger'?ledger(S):null,
 brew:type==='brew'?brewingPage():null,
 request:type==='request'?conversation(S,speakerKey,questIcons,icon('bell')):null,
 journal:['Quest Journal',type==='journal'?journal(S,firstGrave,questIcons,icon('bell')):'','Resume',null],
 inventory:['Inventory',type==='inventory'?inventoryPage(S,selectedItem):'','Resume',null],
 map:[type==='map'?mapTitle():'',type==='map'?mapBody():'','Resume',null],
 guide:['How to Play',guide+'<p>Aim at loose items to take them. Red prompts mean theft. Witnesses can fine you up to 5 gold. Open Inventory → Belongings to use or drop items. Merchants buy finds under Sell. Oswin also buys stolen goods at half value, except his own.</p><p>Press O in town for a view over Cathedral Square. Press O again to return. A light strike hits one target. Release a gold charge to sweep up to three. Watch the green stamina bar. Dodge as an enemy flashes red for a +2 counter. Equip Holy Fire in either hand and hold its attack to channel. Equip it in both hands for a stronger stream with either button. Hold block to stop frontal hits. Raise it as the reticle turns red to parry and stagger. Ride through the gates to reclaim four shrines. Heal villagers and defeat enemies for XP. '+(touch?'Tap Quests':'Press J')+' to read accepted quests. Look for ! to take a quest and ? to claim its reward. '+(touch?'Tap Map':'Press M')+' to find the mill or explore the foundry. Use E at a door to open or close it. At night, sleep upstairs at the Lion Inn to wake at 7:30 AM. Rest at a shrine to refill Grace.</p>','Back',null],
 pause:['Journey Paused',guide+(cinematic&&!touch?'<p>V · Hide or show the HUD</p>':'')+'<p>Progress saves in this browser.</p>','Resume','Title Screen'],
 restart:['New Journey','Replace your saved journey and return to the village gate?','Start Over','Cancel'],
 death:['You have fallen',S?.zone===5?'Wake on the landing beneath Eastwatch. Your loot and changes to the channels are safe.':S?.zone===4?'Wake beneath the mill hatch. Your treasure, the gate and fallen enemies stay as you left them.':S?.zone===3?'The bell calls you back to the catacomb entrance. Defeated enemies stay down and your treasure is safe.':'The cathedral bell calls you back. Your completed rites and defeated enemies are preserved.','Awaken',null],
 win:['Lowmere Restored','<p>“Tastes like rust,” Tomas laughs. He lowers the bucket for another drink. Beyond the cathedral, the mill wheel turns again.</p><p>Nell and Tomas saved<br>The Drowner banished<br>'+ (S?.kills?.length||0)+' of '+spawns.length+' enemies defeated<br>'+(S?.loot.length||0)+' of 7 foundry treasures recovered<br>'+(S?.passage?S.deepKills.length+' of '+buried.length+' catacomb foes defeated<br>'+S.deepLoot.length+' of '+caches.length+' catacomb chests opened<br>':'')+''+Object.keys(quests).filter(k=>S&&done(S,k)).length+' of '+Object.keys(quests).length+' quests completed</p><small>The well is clean. Your journey continues.</small>','Continue exploring','Title Screen']
 }[type];
 $('heading').textContent=heading;$('copy').innerHTML=body;$('ok').firstElementChild.textContent=ok;
 $('back').hidden=!back;$('back').textContent=back
}
function accept(){
 if(mode==='oath'){
  run();
  if(S.wardens||!done(S,'signals'))return;
  S.wardens=true;
  if(!S.gear.includes('watchpin'))S.gear.push('watchpin');
  blessing();chime(294);
  return progress('Watch Pin added to your pack. Find Tobin at the east end of Reedcross.','Road Wardens · Waykeeper')
 }
 if(mode==='ledger'||mode==='names'){run();return}
 if(mode==='brew'){finishBrewing();return}
 if(mode==='request'){resolveRequest();return}
 if(mode==='guide')title();
 else if(['pause','map','journal','inventory','shop','skills'].includes(mode))run();
 else if(mode==='win')run();
 else if(mode==='restart')begin(true);
 else if(mode==='death'){
 S.hp=maxHP();S.grace=maxGrace();
 if(S.zone===5)travel(5,0,20,0,'You wake beside the sluice.');
 else if(S.zone===4)travel(4,0,15,0,'You wake beneath the mill hatch.');
 else if(S.zone===3)travel(3,0,15,0,'You wake at the foot of the crypt stair.');
 else travel(0,0,-11,PI,'You wake beside the shrine.');
 run()
 }
}
let stamina=100,restAt=0,counterUntil=0,cueUntil=0,dodgeStartX=0,dodgeStartZ=0;
let swing=null,recoverUntil=0,freeze=0,kick=0,kickTime=-5,chipIndex=0,chips=[];
let buffered=null,perfectAt=-10;
function cue(text,seconds,danger=false){
 $('timing').textContent=text;$('timing').classList.toggle('danger',danger);
 cueUntil=time+seconds
}
const inBattle=()=>S.zone===1||S.zone>=3||!S.zone&&((outside(S)||inYard(S))&&!buildingAt(S.x,S.z));
let guarding=false,guardAt=-10,guardLift=0,breakUntil=0,parryReady=0;
function releaseGuard(){guarding=false}
function raiseGuard(input){
 if(guarding||time<breakUntil||time-dodgeTime<.2||(swing&&!swing.struck))return;
 charge=buffered=null;
 guarding=input;
 guardAt=time>=parryReady?time:-10;
 parryReady=time+.5;
 tone(182,.14,.12,330,0,'triangle')
}
function defend(e,bolt=null){
 if(!guarding||S.offhand!=='shield'||time<breakUntil)return false;
 const dx=bolt?bolt.dx:S.x-e.x,dz=bolt?bolt.dz:S.z-e.z;
 if(dx*Math.sin(S.yaw)+dz*Math.cos(S.yaw)<.34*Math.hypot(dx,dz))return false;
 const parry=time-guardAt<=.22;
 const pin=S.equipment.Relic==='watchpin';
 const cost=e.kind==='warden'||e.kind==='tollkeeper'?42:bolt?15:23;
 kickTime=time;kick=-.026;
 if(parry){
  guardAt=-10;stamina=Math.min(100,stamina+(pin?24:12));counterUntil=time+1.85;
  if(pin&&S.hp<maxHP()){S.hp=Math.min(maxHP(),S.hp+8);sync()}
  if(e.obj.visible){
   interrupt(e,time+(e.kind==='warden'||e.kind==='tollkeeper'?.98:1.68));fragments(e,true)
  }
  freeze=.08;hit=time+.23;
  cue('Parry  ·  +2 next hit',1.12);flash('#ffdf85',.22);
  tone(754,.47,.26,1050);tone(1508,.61,.14,1580,.035)
 }else{
  restAt=time+.72;
  if(stamina<cost){
   stamina=0;releaseGuard();breakUntil=time+.82;
   cue('Guard broken',.82,true);tone(109,.48,.35,28,0,'triangle');return false
  }
  stamina-=cost;cue('Blocked  ·  −'+cost+' stamina',.6);
  tone(412,.27,.26,145,0,'triangle')
 }
 tone(92,.23,.34,38,0,'square');return true
}
function spend(cost){
 if(!inBattle())return true;
 if(stamina<cost){cue('Low stamina',.6,true);return false}
 stamina-=cost;restAt=time+.55;return true
}
function perfectDodge(){
 if(perfectAt===dodgeTime)return;
 if(S.equipment.Relic==='reedknot'&&S.grace<maxGrace()){S.grace++;sync()}
 perfectAt=dodgeTime;counterUntil=time+1.85;stamina=Math.min(100,stamina+22);
 cue('Perfect dodge  ·  +2 next hit',1.15);tone(784,.41,.18,1174);tone(1174,.35,.12,1568,.072)
}
const dodgeDuration=.27,dodgeCooldown=()=>S.skills.includes('step') ? .7 : 1,dodgeDistance=3.2;
let charge=null,heavySwing=false,dodgeTime=-5,dodgeX=0,dodgeZ=0;
const chargeLevel=()=>charge?clamp((time-charge.start)/attributes().charge,0,1):0;
const mainInput=input=>'main:'+input;
function startStrike(input){
 if(S.mainFire)return ignite(mainInput(input));
 if(mode!=='play'||burning||guarding||charge||time-dodgeTime<.12)return;
 charge={input,start:Math.max(time,recoverUntil),ready:false}
}
function endStrike(input){
 stopFire(mainInput(input));
 if(charge?.input!==input)return;
 const heavy=chargeLevel()>=1;
 charge=null;
 if(mode!=='play')return;
 if(time<recoverUntil&&recoverUntil-time<.16)buffered={heavy};
 else attack(heavy)
}
function movement(){
 const forward=+keys.has('KeyW')-keys.has('KeyS')-walkZ;
 const right=+keys.has('KeyD')-keys.has('KeyA')+walkX;
 const c=Math.cos(S.yaw),s=Math.sin(S.yaw);
 return {x:right*c-forward*s,z:-forward*c-right*s,len:Math.hypot(forward,right)}
}
function dodge(){
 if(S.riding||mode!=='play'||!grounded||time-dodgeTime<dodgeCooldown())return;
 if((swing&&!swing.struck)||!spend(22))return;
 stopFire();releaseGuard();dodgeStartX=S.x;dodgeStartZ=S.z;buffered=null;
 const {x,z,len}=movement();
 // Lock in the direction on the first frame, including when looking around.
 dodgeX=len>.05?x/len:Math.sin(S.yaw);
 dodgeZ=len>.05?z/len:Math.cos(S.yaw);
 dodgeTime=time;charge=null;autoFace=null;step=time+dodgeDuration;
 tone(264,.22,.15,40,0,'triangle');tone(90,.16,.16,38,.21)
}
function dodgeStep(dt){
 // Integrate the ease-out curve across this tick, including the final fraction.
 const age=time-dodgeTime;
 if(age-dt>=dodgeDuration)return false;
 const left=t=>clamp(1-t/dodgeDuration,0,1)**2;
 const dist=dodgeDistance*(left(age-dt)-left(age));
 const n=Math.ceil(dist/.14);
 for(let i=0;i<n;i++)slide(S,dodgeX*dist/n,dodgeZ*dist/n);
 return true
}
function combatHUD(){
 $('hud').classList.toggle('guarding',!!guarding);
 $('hud').classList.toggle('burning',!!burning);
 $('stamina').hidden=!inBattle()&&!guarding&&!S.mainFire&&S.offhand!=='fire';
 $('stamina').firstElementChild.style.transform='scaleX('+stamina/100+')';
 $('stamina').classList.toggle('low',stamina<22);
 if(S.zone===5){
  const attack=foes[keeper].intent;
  if(attack?.cross){
   const hit=inLanes(attack,S.x,S.z);
   cue((attack.second?'Turning tide':'Cross tide')+(hit?(attack.second?' · Move sideways':' · Move diagonally'):' · Clear'),.09,hit)
  }
 }
 const a=S.zone===3&&foes[prelate].obj.visible&&foes[prelate].intent;
 if(a){
  const inside=near(a.x,a.z)<a.radius;
  cue((a.echo?'Second toll':foes[prelate].enraged?'First toll':'Death toll')+(inside?' · Move out!':' · Clear'),.08,inside)
 }
 $('timing').classList.remove('pulse');
 if(S.zone===4){
  const wrath=foes.find(e=>e.obj.visible&&e.intent?.pulse&&waxBurns(e.intent,S.x,S.z)&&sight(e.x,e.z));
  if(wrath){$('timing').classList.add('pulse');cue('Waxbound · Get inside the gold ring',.1,true)}
 }
 $('timing').hidden=time>=cueUntil;
 $('contact').hidden=time>=hit;
 const danger=inBattle()&&foes.some(e=>{
  if(!e.obj.visible)return false;
  if(e.kind==='wraith'){
   const b=e.obj.bolt;
   return b.visible&&near(b.position.x,b.position.z)<1.88&&
    (S.x-b.position.x)*b.dx+(S.z-b.position.z)*b.dz>0
  }
  const a=e.intent;
  if(!a)return false;
  if(a.lane&&!inLanes(a,S.x,S.z))return false;
  if(a.pulse&&!waxBurns(a,S.x,S.z))return false;
  if(e.kind==='warden'&&Math.hypot(S.x-a.x,S.z-a.z)>=a.radius)return false;
  const travel=e.kind==='hound'?.21*Math.max(0,1-Math.sqrt(.65/Math.max(a.travel,.65))):0;
  return a.release+travel-time<.2
 });
 $('aim').style.boxShadow=danger?'0 0 0 4px #e94127,0 0 14px 6px #ff4b18':time<counterUntil?'0 0 0 3px #ffce58,0 0 14px 6px #ffb435':'0 0 3px #000';
 const level=chargeLevel(),ready=level>=1;
 const meter=$('charge'),evade=$('evade');
 meter.hidden=level<.14;
 if(!meter.hidden){
  meter.firstElementChild.style.transform='scaleX('+level+')';
  meter.classList.toggle('ready',ready);
  meter.lastElementChild.textContent=ready?'Release · Heavy strike':'Charging'
 }
 const progress=clamp((time-dodgeTime)/dodgeCooldown(),0,1);
 evade.hidden=progress>=1;
 if(!evade.hidden)evade.firstElementChild.style.transform='scaleX('+progress+')'
}
function damage(n){
 if(time-dodgeTime<.22)return;
 if(time-hurtTime<.68||mode!=='play'||(S.cured&&!inBattle()))return;
 S.hp=Math.max(0,S.hp-Math.max(1,n-attributes().guard));hurtTime=time;kickTime=time;kick=-.058;flash('#b10014',.47);tone(110,.37,.4,33);sync();
 if(!S.hp)panel('death')
}
function mend(){
 if(S.hp===maxHP())return message('You are already at full health.','Mend',1.7);
 if(!S.grace)return message('Rest at the cathedral altar or the foundry font.','Grace spent',2.2);
 if(inBattle()&&S.skills.includes('haven'))pulse(5,true);
 S.grace--;S.hp=Math.min(maxHP(),S.hp+attributes().mend);blessing();flash('#53ffc2',.21);progress('Your wounds close.','Mend')
}
function hurtFoe(e,n){
 if(!e.obj.visible)return;
 e.hp-=n;e.flash=time+.19;
 if(e.stats.echo&&e.hp>0&&e.hp<=e.stats.hp/2&&!e.enraged){
  e.enraged=true;chime(95);cue('Double toll · Dodge twice',2.5,true)
 }
 if(e.hp>0)return;
 e.obj.visible=false;slain().push(e.id);payout(e.x,e.z,e.stats.echo?75:bounty(e.kind));
 if(!S.zone&&e.kind==='skeleton'&&active(S,'graves')){
  message('Lay '+graves[e.id-firstGrave].name+'’s bones to rest in the parish yard.',quests.graves.name)
 }
 if(e.kind==='tollkeeper'){
  interrupt(e,time);blessing();message('The north bell still speaks. Cut its rope.','The Tollkeeper falls',5)
 }else if(e.kind==='piker')interrupt(e,time);
 else if(e.stats.echo){
  e.obj.warning.visible=false;blessing();
  message('The last echo fades. Take the Hollow Chime from the north chest.','The Hollow Prelate falls',5)
 }else if(e.kind==='waxbound'){interrupt(e,time);e.obj.warning.visible=false}
 else if(e.obj.warning){e.obj.warning.visible=false;message('The crown is yours to claim.','Vault Warden defeated')}
 const drain=attributes().drain;
 if(drain)S.hp=Math.min(maxHP(),S.hp+drain);
 sync();save();growl()
}
// Resolve a swing when the weapon crosses the reticle. Its stats and
// timing belong to the weapon held at release, even if a menu opens.
function attack(heavy=false){
 if(S.mainFire||burning||guarding||mode!=='play'||time<recoverUntil||time-dodgeTime<.17)return;
 if(!spend(heavy?28:14))return;
 const weapon=attributes();
 charge=null;heavySwing=heavy;swingTime=time;
 const lead=(heavy?.115:.046)+weapon.speed*.22;
 const duration=weapon.speed+(heavy?.31:.09);
 recoverUntil=time+duration;
 swing={weapon,heavy,lead,duration,struck:false,mult:heavy?(S.skills.includes('wrath')?4:3):1};
 tone(heavy?290:220,lead+.15,heavy?.22:.13,42,0,'triangle');
 ritualStrike()
}
// The two story interactions also work when the mace is stowed.
function ritualStrike(){
 if(!S.zone&&rite===2&&near(0,-9.28)<3.35){
  rite=3;message('The tether breaks. Banish the shadow.','The Drowner',3)
 }else if(S.zone===1&&S.blessed&&!S.shell&&near(0,-2.12)<2.75&&!lure)summon()
}
function landSwing(){
 const {weapon,heavy,mult}=swing;
 swing.struck=true;
 if(!inBattle())return;
 const targets=[];
 for(const e of foes){
  const d=near(e.x,e.z);
  if(!e.obj.visible||d>weapon.reach||!sight(e.x,e.z))continue;
  const dot=((S.x-e.x)*Math.sin(S.yaw)+(S.z-e.z)*Math.cos(S.yaw))/Math.max(.01,d);
  if(d>.52&&dot<(heavy?.46:.77))continue;
  targets.push({e,d,score:dot-.14*d})
 }
 targets.sort((a,b)=>b.score-a.score);
 if(!targets.length)return;
 const counter=time<counterUntil;
 counterUntil=0;
 for(const {e,d} of targets.slice(0,heavy?3:1)){
  e.aggro=true;
  const bonus=counter&&e===targets[0].e?2:0;
  hurtFoe(e,weapon.damage*mult+bonus);
  fragments(e,heavy||counter);
  if(e.obj.visible&&e.kind!=='warden'&&e.kind!=='tollkeeper'){
   if(heavy||bonus)interrupt(e,time+.54);
   e.push=heavy?.92:bonus?.7:.12;
   e.pushX=(e.x-S.x)/Math.max(d,.01);e.pushZ=(e.z-S.z)/Math.max(d,.01)
  }
 }
 const crush=heavy||counter;
 hit=time+(crush?.26:.15);freeze=crush?.076:.038;
 kick=crush?.048:.021;kickTime=time;
 $('contact').classList.toggle('crush',crush);
 tone(crush?112:166,.35,.42,28,0,'triangle');tone(73,.28,.32,27);
 tone(440,.08,.14,77,0,'square');tone(crush?920:680,.19,.09,320,.026);
 if(counter)cue('Counterstrike  +2',.78)
}
function fragments(e,strong){
 for(let i=0;i<(strong?13:7);i++){
  const p=chips[chipIndex++%chips.length],angle=i*2.4,dir=Math.sin(angle);
  p.visible=true;p.position.set(e.x,ground(e.x,e.z)+e.stats.size*.59,e.z);
  p.vx=dir*(1+i%4);p.vz=Math.cos(angle)*2.7;p.vy=1.4+i%5;
  p.life=.18+.05*(i%4)
 }
}
function updateChips(dt){
 for(const p of chips)if(p.visible){
  p.life-=dt;p.visible=p.life>0;
  p.vy-=17*dt;p.position.x+=dt*p.vx;p.position.z+=dt*p.vz;p.position.y+=dt*p.vy;
  p.scale.set(.026,.065,.026).multiplyScalar(Math.min(1,p.life*9));p.rotation.z+=dt*13
 }
}
function summon(){lure=time;chime(155);growl();message('The Drowner lunges at the sound.','The casting mold',2)}
function pulse(range,healing=false){
 const longer=!healing&&S.skills.includes('stun');
 for(const e of foes){
  if(!e.obj.visible||near(e.x,e.z)>=range||!sight(e.x,e.z))continue;
  const duration=healing?2:e.kind==='warden'||e.kind==='tollkeeper'?(longer?1.32:.92):(longer?3.5:2.5);
  e.aggro=true;
  // A second bell during a stun or its recovery can still deal damage,
  // but cannot keep an enemy permanently out of the fight.
  if(healing||time>=e.resolve||e.kind==='warden'){
   interrupt(e,time+duration);e.resolve=e.stun+1.7
  }else cue('Resisted',.52,true)
  if(!healing&&S.skills.includes('toll'))hurtFoe(e,1)
 }
}
// Pay once per pulse, including the first. Releasing and tapping again
// cannot shorten the interval. The attack follows the current aim.
let burning=false,nextBurn=0,roar=null,noise=null;
const fireInputs=new Set();
function stopFire(input){
 if(input!==undefined){
  if(!fireInputs.delete(input))return;
  if(fireInputs.size){burning=fireInputs.values().next().value;return}
 }else fireInputs.clear();
 burning=false;
 if(roar){
  const t=audio.currentTime;
  roar.gain.gain.setTargetAtTime(0,t,.032);
  roar.source.stop(t+.17);roar=null
 }
}
function ignite(input){
 if(mode!=='play'||guarding||time-dodgeTime<dodgeDuration||time<recoverUntil)return;
 if(burning){fireInputs.add(input);return}
 if(stamina<fireStats(S).cost)return cue('Low stamina',.65,true);
 fireInputs.add(input);
 charge=buffered=null;burning=input;nextBurn=Math.max(time,nextBurn);
 if(dualFire(S)){tone(82,.4,.26,34,0,'triangle');tone(784,.56,.11,1568,.04)}
 tone(160,.28,.23,45,0,'triangle');tone(523,.42,.1,1046);
 if(!audio?.createBuffer||muted)return;
 if(!noise){
  noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const source=audio.createBufferSource(),low=audio.createBiquadFilter(),gain=audio.createGain();
 source.buffer=noise;source.loop=true;low.type='lowpass';low.frequency.value=680;
 gain.gain.value=0;gain.gain.setTargetAtTime(dualFire(S)?.76:.55,audio.currentTime,.06);
 source.connect(low);low.connect(gain);gain.connect(bus);source.start();
 roar={source,gain,low}
}
function burn(){
 if(!burning)return;
 if((!S.mainFire&&S.offhand!=='fire')||mode!=='play')return stopFire();
 if(roar)roar.low.frequency.value=670+150*Math.sin(time*13)+95*Math.sin(time*27);
 if(time+1e-8<nextBurn)return;
 const spell=fireStats(S);
 if(stamina<spell.cost){stopFire();cue('Low stamina',.7,true);return}
 nextBurn+=fireInterval;
 stamina-=spell.cost;restAt=time+.55;
 if(S.mainFire)ritualStrike();
 if(!inBattle())return;
 const hits=fireHits(cam,foes,spellOpen,e=>{
  const counter=time<counterUntil;
  if(counter){counterUntil=0;cue('Counterstrike  +2',.78)}
  e.aggro=true;hurtFoe(e,spell.damage+(counter?2:0));fragments(e,dualFire(S));
  hit=time+.12;$('contact').classList.toggle('crush',counter)
 },spell);
 if(hits)tone(126,.14,.17,48,0,'triangle')
}
function useOffhand(input='key'){
 if(mode!=='play')return;
 if(S.offhand==='fire')return ignite(input);
 if(burning)stopFire();
 if(S.offhand==='shield')return raiseGuard(input);
 if(S.offhand!=='smite')return ring();
 if(inBattle()&&stamina<18){cue('Low stamina',.6,true);return}
 if(!holy.launch(cam,time,S.skills))return;
 spend(18);
 tone(240,.26,.2,940,0,'triangle');tone(1046,.52,.13,522,.05);
 tone(1568,.48,.08,1046,.085)
}
function smiteImpact(e,amount,jump){
 if(!e){tone(360,.19,.05,110);return}
 e.aggro=true;
 const counter=!jump&&time<counterUntil;
 if(counter){counterUntil=0;cue('Counterstrike  +2',.78)}
 hurtFoe(e,amount+(counter?2:0));hit=time+.19;
 $('contact').classList.toggle('crush',counter);
 if(jump){tone(784*1.26**jump,.36,.12,1046*1.26**jump,jump*.045);return}
 tone(112,.26,.22,48,0,'triangle');tone(784,.39,.16,1568)
}
function ring(){
 if(time-ringTime<attributes().ring)return message('Wait for the echo to fade.','Mercy Bell',1.1);
 ringTime=time;echo.position.set(S.x,ground(S.x,S.z)+.17,S.z);chime();flash('#ffdda1',.13);
 if(S.zone===2)return;
 if(inBattle()){
 pulse(radius());
 if(S.zone===1&&!S.shell&&S.blessed&&S.z>-3.6&&Math.abs(S.x)<4.1&&!lure)summon();

 }else if(!S.free&&S.ward&&!rite&&near(0,-9.28)<2.95){
 rite=1;face(0,-15.1,-.1);sealTime=time;growl();message('The shadow tears free. Strike when it reaches the seal.','Tomas',2.8)
 }else if(!S.cured&&near(-4.85,-1.68)<5){tone(176,2,.33,50,.5);message('“Let me in.” It speaks with your voice.','Beneath the well',3)}
}
function remaining(site){
 return foes.filter(e=>e.obj.visible&&defenders[e.id][3]===site)
}
// Journal pins change the task text only. Navigation comes from landmarks.
function goal(){
 if(S.zone===5)return lockGoal(S);
 if(S.zone===4)return pressGoal(S);
 if(S.zone===3){
  if(S.deepKills.includes(prelate))return !S.deepLoot.includes(caches.length-1)?'Claim the north chest in the Black Nave':'Return south to the crypt';
  if(S.tolled){
   const boss=foes[prelate];
   if(boss.aggro||S.z< -29)return 'Hollow Prelate · '+Math.ceil(100*boss.hp/boss.stats.hp)+'%';
   return 'Enter the Black Nave to the north'
  }
  if(hallAt(S.x,S.z)?.name==='Bone Choir'){
   const n=choirAlive(S);
   return n?'Silence the choir · '+n+' left':'Ring the hanging bell'
  }
  return 'Find the Bone Choir to the north'
 }
 if(S.zone===2&&S.z< -15.12)return silent(S)&&active(S,'call')?'Return south · Climb to the cloister':'Catacombs north · Chapel south';
 if(S.zone===2&&S.track==='call'&&active(S,'call'))return silent(S)?'Return south to the cloister':S.passage?'Beyond the Chapel of Rest · Go north':S.heardAlden?'Find the blue stone beside the angel':'Speak to Brother Alden';
 if(S.zone===2)return active(S,'vigil')?questGoal(S,'vigil',firstGrave):'South stair · Return to the cloister';
 if(S.zone){
  if(!S.valve)return 'Open the sluice';
  if(!S.blessed)return 'Bless the water at the font';
  if(!S.shell)return lure?'Watch the crossing':'Strike the hanging bell';
  return S.gate?'Climb to the cathedral':'Unbolt the cathedral stair'
 }
 if(rite)return rite===1?'Wait for the shadow':rite===2?'Strike the shadow':'Banish the Drowner';
 if(S.track==='call'&&!S.zone&&calling(S)&&W.residents.some(r=>r.state==='called'))return touch?'Follow the blue light · Tap to call a name':'Follow the blue light · E to call a name';
 if(active(S,S.track))return questGoal(S,S.track,firstGrave);
 if(outside(S)){
  const p=nearestShrine(S),i=shrines.indexOf(p);
  if(near(p.x,p.z)>19||S.shrines.includes(i))return 'Explore the Marches';
  const n=remaining(i).length;
  return n?'Defeat the guardians · '+n:'Light the shrine'
 }
 if(S.cured)return 'Visit the wagon at the south gate';
 if(!S.met)return !S.contracts.call?'Meet Agnes in the square or Nell by the well':'Speak with Nell near the well';
 if(!S.nell)return 'Explore Lowmere';
 if(!S.treated)return 'Examine Tomas in the cathedral';
 if(!S.shell&&!S.ward&&!S.free)return 'Enter the mill or ward Tomas first';
 if(!S.shell&&S.free)return 'Descend beneath the mill';
 if(!S.free)return S.ward?'Ring the bell at the golden seal':'Draw a ward around Tomas';
 return 'Draw water from the well'
}
function face(x,z,pitch=-.13){
 let target=Math.atan2(S.x-x,S.z-z);
 autoFace={yaw:S.yaw+Math.atan2(Math.sin(target-S.yaw),Math.cos(target-S.yaw)),pitch}
}
let speakerKey='';
function updateSigns(){
 for(const {key,body,sign,away} of W.givers){
  if(away||key==='escort'&&!S.wardens){sign.visible=false;continue}
  const d=near(body.position.x,body.position.z);
  const claim=ready(S,key);
  sign.visible=d<17&&d>.42&&(!S.contracts[key]||claim||key==='signals'&&done(S,key)&&!S.wardens);
  if(!sign.visible)continue;
  sign.material=claim?W.signs.reward:W.signs.offer;
  const size=clamp(.39+d*.055,.48,1.14);
  sign.scale.set(size*.75,size,1);
  sign.position.y=1.99+size*.47+(reduce?0:.04*Math.sin(3*time))
 }
}
function talk(key){
 const q=quests[key];
 if(key==='signals'&&done(S,key)){
  if(!S.wardens)return panel('oath');
  return message(done(S,'escort')?'“The next cart we stop will be the one from Eastwatch. I want to see who holds the reins.”':'“Tobin needs you by Netmaker’s Hall. Take a ration from either beacon on your way out.”','Brynn · Road Wardens',5)
 }
 if(key==='escort'&&!S.wardens)return message(done(S,'signals')?'“Ask Brynn about the oath. We could use a rider like you.”':'“Relight the road beacons for Brynn. Then we can talk about my sister.”','Tobin · Netmaker',5);
 if(done(S,key)){
  message(key==='press'?outcome(S):key==='herbs'&&!S.treated?'“Please take the second dose to Tomas in the cathedral.”':q.end,q.giver);
  return
 }
 speakerKey=key;panel('request')
}
function resolveRequest(){
 const key=speakerKey,q=quests[key];
 speakerKey='';run();
 if(!q||done(S,key))return;
 if(!active(S,key)){
  S.contracts[key]='active';S.track=key;
  if(key==='herbs')S.met=true;
  if(key==='wax')S.lot=Math.floor(Math.random()*lots.length);
  tone(392,.32);tone(586,.45,.14,586,.13);
  progress(q.name,'Quest accepted')
 }else if(ready(S,key)){
  S.contracts[key]='paid';
  if(key==='herbs')S.nell=true;
  if(S.track===key)S.track='';
  if(q.gear&&!S.gear.includes(q.gear))S.gear.push(q.gear);
  if(q.gold)payout(S.x,S.z,q.gold);
  blessing();progress(key==='press'?outcome(S):key==='herbs'?'Take the second dose to Tomas in the cathedral.':q.end,q.name+' · Complete')
 }else if(key==='ferry'&&S.post===1){
  S.post=2;progress('“Would you ring the south bell once for him?”','Ada')
 }
}
function questUse({quest,i}){
 const title=quests[quest].name;
 if(quest==='herbs'){
  if(!gather(S,i))return;
  tone(625+Math.min(5,S.feverwort)*72,.7);
  if(!S.herb&&S.feverwort===5)progress('Brew two potions at Bluebell Remedies in Lantern Market. Look left inside the blue shop.',title);
  else progress('Feverwort gathered · '+S.feverwort+(S.herb||S.feverwort>5?' held':' / 5'),S.herb?'Herb pouch':title);
  return
 }
 if(!active(S,quest)||ready(S,quest)){
  if(quest==='song'&&S.contracts.song){W.chimes[i].struck=time;chime(bells[i][3])}
  return
 }
 if(quest==='graves'){
  if(!S.fieldKills.includes(firstGrave+i)||S.buried.includes(i))return;
  S.buried.push(i);chime(220);
  if(ready(S,quest))progress('Three flames burn in Parish Yard. Return to Silas in Lion Square.',title);
  else progress(graves[i].name+' rests beneath the earth. · '+S.buried.length+'/3',title)
 }else if(quest==='ferry'){
  if(i===0&&!S.post){
   S.post=1;tone(523,.45);progress('“Ada, when the south bell rings, I’ll know the way home.” Find her near the belfry.',title)
  }
 }else if(quest==='song'){
  if(remaining(0).length)return progress('The guardians hold the bells silent. Defeat them first.',title);
  W.chimes[i].struck=time;chime(bells[i][3]);
  if(i!==song[S.peal]){
   S.peal=0;tone(92,.8);progress('The bells fall silent. “First the lark, then the roots, last the heart.”',title)
  }else{
   S.peal++;
   if(ready(S,quest))progress('The peal echoes down the valley. Return to Ivo at the cathedral steps.',title);
   else progress('The '+bells[i][2].toLowerCase()+' note holds. · '+S.peal+'/3',title)
  }
 }
}
function updatePassage(){
 const crypt=worlds[2];
 const t=S.passage?(reduce?1:clamp((time-slideStart)/1.16,0,1)):0;
 crypt.secret.position.x=3.45+2.79*t*t*(3-2*t);
 crypt.sealWall[4]=t<.97?Infinity:0
}
function openCache(i){
 const mill=S.zone===4,loot=S.zone===5?S.lockLoot:mill?S.pressLoot:S.deepLoot;
 const chest=(S.zone===5?salvage:mill?crates:caches)[i];
 if(chest?.gear==='saltglass'&&!S.lockKills.includes(keeper))return cue('Defeat the Tollkeeper first',2,true);
 if(loot.includes(i)||!chest||near(chest.x,chest.z)>2.55)return;
 if(chest.gear==='knell'&&!S.deepKills.includes(prelate))return cue('Defeat the Hollow Prelate first',2,true);
 loot.push(i);
 const {gear,red=0,blue=0,gold}=chest;
 const rewards=[];
 if(gear&&!S.gear.includes(gear)){S.gear.push(gear);rewards.push(itemName(gear)+' added to pack')}
 else if(gear){S.gold+=20;rewards.push('Duplicate exchanged for 20 gold')}
 S.gold+=gold;rewards.push(gold+' gold');
 if(red){S.potions.red+=red;rewards.push(red+' health potion'+(red>1?'s':''))}
 if(blue){S.potions.blue+=blue;rewards.push(blue+' Grace potion'+(blue>1?'s':''))}
 blessing();flash('#ffcb54',.32);progress(rewards.join(' · '),'Treasure')
}
let answeredAt=-10;
function nightBell(){
 chime(98);
 for(let i=1;i<=2;i++){tone(98,3,.42,94,i*1.65);tone(297,2,.13,294,i*1.65)}
 message('A bell answers under your feet. Footsteps cross the square.','Ten o’clock · The summons',5)
}
function holdLot(i){
 if(!active(S,'wax')||!S.comb||!S.thread||S.detained||!lots[i])return;
 if(i!==S.lot){
  tone(132,.34);
  $('verdict').textContent=lots[i][1]!==lots[S.lot][1]?'The wax smells wrong. Check the open comb.':'The binding thread is the wrong colour.';
  return
 }
 S.detained=true;run();chime(466);
 progress('The seal cracks. Under the cathedral stamp is a bell with no rope. Bring the impression to Odo.','Shipment held · '+lots[i][0])
}
function carryFlame(){
 S.ember=14;S.track='wick';tone(523,.48,.22,780);flash('#ffb84d',.16)
}
function chooseNames(choice){
 if(S.zone!==4||mode!=='names'||S.imprint||!['ash','cast'].includes(choice))return;
 S.imprint=choice;run();blessing();chime(choice==='cast'?440:147);
 progress((choice==='ash'?'The names scatter as sparks.':'You press a copy into clean wax.')+' Find Hester by the hives at Candle Farm.',quests.press.name)
}
function interact(which){
 if(which?.pickup)return takeObject(which.pickup);
 if(which==='passenger'){
  if(!active(S,'escort')||S.rescue)return;
  if(remaining(6).length)return cue('Defeat the ambushers first',2,true);
  if(!S.riding)return message(touch?'Tap Ride to bring Rowan alongside her.':'Press H to call Rowan. Ride close and press E to lift her up.','Merren · Wounded',4);
  S.rescue='riding';S.track='escort';S.strain=0;S.wind=false;
  blessing();return progress('Ride to the Heron Inn. A steady trot calms her. Gallop in short bursts.','Merren rides behind you')
 }
 if(which==='unload'&&carrying(S)&&S.riding){
  S.rescue='home';S.strain=0;S.wind=false;
  mount();blessing();
  return progress('“The wagon rolled uphill on its own. The driver was dead.” Report to Tobin at Netmaker’s Hall.','Merren · The Heron Inn')
 }
 if(which==='guest')return message('“Eastwatch. There’s a sluice under the tower. I heard a bell beneath the water.”','Merren · Scout',5);
 if(which==='wreck')return message('A strip of cloth bears the star of the Road Wardens. Ask Brynn in Reedcross who was on duty.','The red wagon');
 if(which?.postId!==undefined){
  const i=which.postId,[label]=posts[i];
  if(i>=4&&remaining(i).length)return cue('Clear the road guards first',2,true);
  const marks=i<4?S.outposts:S.signals,key=i<4?i:i-4;
  S.hp=maxHP();S.grace=maxGrace();blessing();
  if(carrying(S)){S.strain=0;S.wind=false}
  if(marks.includes(key))return progress('Health and Grace restored.'+(i>=4?drawRation(S):''),label);
  marks.push(key);
  if(i<4){
   S.potions[i%2?'red':'blue']++;S.gold+=15;
   const notes=['Beyond these hills the old signal road forks toward the coast.','A cold blue flame answers across the northern pass.','The last fruit ripens here long after the first frost.','Three arches still carry the stones of an ancient road.'];
   return progress(notes[i]+' +15 gold · '+(i%2?'Health':'Grace')+' potion',label)
  }
  return progress(S.signals.length===2?'Both roads are lit. Tell Brynn in Reedcross.':'The other beacon lies '+(i===4?'southwest at Pilgrim Ford.':'northeast at Copper Gate.'),label)
 }
 if(which?.lamp!==undefined){
  const i=which.lamp;
  if(!active(S,'wick')||ready(S,'wick'))return;
  if(S.riding)return cue('Dismount first',1.5);
  if(S.lamps.includes(i)){carryFlame();return progress('The wick catches again.','Candle Farm')}
  if(!S.ember)return message('Take a flame from the shrine or a lit lantern.','Empty lantern');
  S.lamps.push(i);
  if(S.lamps.length===3){S.ember=0;blessing();return progress('The road is lit. Return to Runa.','Against the Wind')}
  carryFlame();progress('The lamp catches. Carry its flame to the next one.',S.lamps.length+' / 3 lights');return
 }
 if(which?.walker){
  const r=which.walker;
  if(r.state!=='called')return;
  sendHome(W,r);S.woken.push(r.name);chime(523);
  S.grace=maxGrace();
  progress(r.name==='Edric'?'“He counted me among the dead. Ask Alden below the cloister. He heard it too.”':'“There’s a fifth voice below the tombs. I saw a blue stone by the angel.”',r.name+' wakes · Grace restored');
  return
 }
 if(which?.cache!==undefined)return openCache(which.cache);
 if(which?.words){
  const p=which.body.position;
  face(p.x,p.z,-.11);
  if(which.name==='Brother Alden'&&calling(S)&&!S.passage){
   S.heardAlden=true;
   return progress('“The Prelate is calling the roll of the dead. Press the blue stone beside the right angel in the Chapel of Rest.”',which.name)
  }
  if(which.name==='Brother Lucan'){S.hp=maxHP();blessing();sync();save()}
  return message('“'+which.words+'”',which.name,6)
 }
 if(which?.memorial!==undefined){
  const i=which.memorial,p=priests[i];
  face(p.x,p.z,-.27);
  if(active(S,'vigil')&&!S.votives.includes(i)){
   S.votives.push(i);chime(261+i*52);sync();save()
  }
  return message(p.verse,'Father '+p.name+(S.votives.includes(i)?' · Candle lit':''),5)
 }
 if(which?.door){
  const d=which.door;
  if(!toggleDoor(d,S))return cue('Someone is passing through',1.4);
  tone(d.manual?106:162,.37,.09,d.manual?188:82,0,'triangle');
  tone(74,.12,.22,38,d.manual?.025:.25,'triangle');save();return
 }
 if(which?.quest)return questUse(which);
 if(which?.body&&which.key){
  const {body,folk,key}=which;
  if(folk)folk.wait=3.7;
  face(body.position.x,body.position.z,-.09);
  return talk(key)
 }
 if(typeof which==='number'){shop=browse(S,which);panel('shop');return}
 if(typeof which==='object'&&which.body){
  which.wait=3.7;
  const p=which.body.position;face(p.x,p.z,-.09);
  if(which.name==='Pip'){
   const day=Math.floor(S.minutes/1440);
   if(S.breadDay===day)return message('“Let the dough rise. There’ll be more tomorrow.”','Pip · Miller');
   S.breadDay=day;S.potions.red++;tone(440,.32);
   return progress('“I trade my flour for remedies. Take one for the road.” · Health Potion +1','Pip · Miller')
  }
  const thanks={Edric:'Mother still takes my boots away at night. I let her. It helps her sleep.',Sera:'I slept right through the night. My sister says the blue light has gone.'};
  if(S.recalled&&thanks[which.name])return message('“'+thanks[which.name]+'”',which.name,5);
  message('“'+(S.cured?'Clean water at last. Bless you, cleric.':which.line)+'”',which.name,3.7);return
 }
 const focus={tomas:[0,-15.1,-.23],well:[-4.85,-1.68,-.36],valve:[-7,-1],font:[7,-1]};
 if(focus[which]&&near(...focus[which])>.36)face(...focus[which]);
 switch(which){
 case 'watch':{
  const elapsed=waitForBell(W,S);
  growField(S,W,elapsed);flash('#07132a',.88);face(0,5,-.14);
  sync();save();nightBell();break
 }
 case 'answer':{
  if(!active(S,'call')||!silent(S)||S.recalled)return;
  answeredAt=time;face(-1.01,-17.04,-.15);
  S.recalled=true;S.hp=maxHP();S.grace=maxGrace();
  chime(294);tone(440,2.8,.23,440,.7);tone(587,3.5,.31,587,1.42);
  flash('#ffe8ac',.44);
  progress('Edric. Sera. Two voices answer from the square. Find Agnes there by day.','The roll of the living');break
 }
 case 'stone':
  S.passage=true;slideStart=time;tone(83,1.22,.5,29,0,'triangle');chime(135);
  progress('A draught stirs the candles. The stone slides aside.','Chapel of Rest');break;
 case 'lockDoor':
  if(S.riding)return cue('Dismount first',1.8);
  travel(5,0,20,0,S.unbound?'Only dripping water answers.':'Water churns beyond the arch. Take either channel to reach the bell.');break;
 case 'landfall':travel(0,125.64,0,PI/2,'You climb out behind the shrine.');break;
 case 'wheel':
  if(S.unbound)return;
  S.flowWest=!S.flowWest;tone(148,.92,.42,51);
  progress('The '+lowSide(S)+' channel drains. Both routes reach the Toll House.','Headworks');break;
 case 'cutRope':
  if(S.unbound)return;
  if(!S.lockKills.includes(keeper))return cue('Defeat the Tollkeeper first',2,true);
  S.unbound=true;chime(195);blessing();
  progress('The grate lifts. On the rope is a lead seal from Northglass. Show it to Linn in Reedcross.','The last name');break;
 case 'millHatch':travel(4,0,15,0,'Brass gears turn behind the stone. The wheel pit lies east.');break;
 case 'millExit':travel(0,-11,105.47,0,'The smell of fresh flour returns.');break;
 case 'brake':
  S.brake=true;tone(126,1.41,.41,26,0,'triangle');chime(86);
  progress('A gate lifts in Stamping Hall, west of the wheel.','The wheel stops');break;
 case 'names':
  if(vaultGuards.some(i=>foes[i].obj.visible))return cue('Defeat the vault guardians first',2,true);
  panel('names');break;
 case 'deep':travel(3,0,15,0,'A bell tolls beyond the ossuary.');break;
 case 'ascend':travel(2,3.45,-19.2,PI,'The air smells of candle wax again.');break;
 case 'choir':
  if(choirAlive(S))return cue('Defeat the three choir guardians',2,true);
  S.tolled=true;bellStart=time;chime(87);tone(49,2,.5,42);
  S.hp=maxHP();S.grace=maxGrace();
  progress('The north gate opens. Health and Grace restored.','The Bone Choir');break;
 case 'crypt':travel(2,0,5.04,0,'Follow the stair down to the tombs.');S.pitch=-.28;break;
 case 'cloister':travel(0,-3.84,-28.03,PI,'You climb into the north cloister.');break;
 case 'codex':message('“In the year of the flood, four priests stayed behind. Their names are kept below. Speak to Brother Ciaran if you wish to keep vigil.”','The Book of Names',6);break;
 case 'brew':panel('brew');break;
 case 'horse':mount();break;
 case 'occupied':message('Someone is sleeping here. A bed is always free at the Lion Inn, south of the fountain.','Quiet hours');break;
 case 'closed':message('The merchants return in the morning. The Lion Inn has a free bed south of the fountain.','Shop closed');break;
 case 'bed':{
  S.ember=0;
  const elapsed=untilMorning(W,S);
  growField(S,W,elapsed);
  S.hp=maxHP();S.grace=maxGrace();stamina=100;
  flash('#100d22',1);blessing();
  progress('You wake at 7:30 AM. Health, Grace and stamina restored.',buildingAt(S.x,S.z)?.title||"Infirmary");
  break
 }
 case 'rest':{
  const b=buildingAt(S.x,S.z);
  S.hp=maxHP();S.grace=maxGrace();stamina=100;blessing();
  progress('You rest by the hearth. Health, Grace and stamina restored.',b.title);
  break
 }
 case 'read':{
  const hints=[
   'Feverwort springs up in new meadows after picking. Linnea keeps her cauldron to the left of the door inside Bluebell Remedies.',
   'Silas tends Lion Square. His family have kept the graves beneath the trees by the cathedral for three generations.',
   'The ferryman kept a jetty on the north bank of Mirror Tarn. His widow still waits by the south bell.',
   'A lark sings high. Roots lie low. Between the two beats the heart of the abbey.'
  ];
  S.page=((S.page??-1)+1)%hints.length;
  tone(349,.32);save();message(hints[S.page],'Parish records · '+(S.page+1)+' of 4',6);break
 }
 case 'waxHive':
  S.comb=true;S.track='wax';tone(141,.76,.14,184);
  progress('A frame has been scraped clean. The stolen wax smells of '+lots[S.lot][1]+'.','The open hive');break;
 case 'waxCart':
  S.thread=true;S.track='wax';tone(320,.24);
  progress('A flake of black sealing wax holds a length of '+lots[S.lot][2]+' thread.','The mill cart');break;
 case 'ledger':
  if(!S.comb||!S.thread)return message('Compare the wax at the open hive with the binding on the mill cart.','Missing evidence');
  panel('ledger');break;
 case 'shrine':{
  const p=nearestShrine(S),i=shrines.indexOf(p);
  if(remaining(i).length)return message('Defeat the remaining guardians first.',p.name,1.8);
  const lit=S.shrines.includes(i);
  if(!lit){S.shrines.push(i);payout(p.x,p.z,35)}
  S.hp=maxHP();S.grace=maxGrace();blessing();flash('#ffd56f',.33);
  if(i===2&&active(S,'wick')&&!ready(S,'wick')){
   if(!S.riding)carryFlame();
   progress(S.riding?'Dismount and draw the flame on foot.':'Carry the flame to any of the three iron lanterns.','Candle Farm');
   break
  }
  progress(lit?'Health and Grace restored.':S.shrines.length===4?'All four flames burn again. The Marches are free.':'The shrine burns again. Health and Grace restored.',p.name);
  break
 }
 case 'chest':claim();break;
 case 'vault':message('Find the Sun Seal in the west and the Moon Seal in the east.','Vault of Vows');break;
 case 'tomas':
 if(!S.nell){message('The man shivers. The millwright outside may know why.','The sick man');break}
 if(!S.treated){S.treated=true;blessing();progress('His fever breaks, but his reflection is still pulling a rope.','Tomas');break}
 if(!S.ward){S.ward=true;blessing();progress('Stand at the golden circle in the aisle and use the bell prompt.','Ward drawn');break}
 message(S.free?'“Meet me at the well when the water runs clear.”':'“It knows my name.”','Tomas');break;
 case 'fountain':S.hp=maxHP();S.grace=maxGrace();blessing();progress('The water restores your health and Grace.','Lion Fountain');break;
 case 'belfry':chime(174);
 if(active(S,'ferry')&&S.post===2){
  S.post=3;progress('A single oar answers the bell. Speak with Ada.',quests.ferry.name);break
 }
 message('A deep note rolls over the rooftops.','South bell',2.4);break;
 case 'altar':S.hp=maxHP();S.grace=maxGrace();blessing();progress('Health and Grace restored.','Cathedral altar');break;
 case 'mill':
 travel(1,-7.6,13.25,0,'Dodge as the enemy flashes red. A perfect dodge empowers your next hit.');break;
 case 'river':travel(1,7.6,13.25,0,'Ring to stun the husk. Take the right arch into the archives for loot.');break;
 case 'backMill':travel(0,-29.5,.3,-PI/2,'The wheel creaks behind you.');break;
 case 'backRiver':travel(0,33,-6.3,PI/2,'A whisper rises from the well.');break;
 case 'down':travel(1,0,5,0,'You descend the cathedral stair.');break;
 case 'up':travel(0,2.75,-16.3,PI,'The cathedral door swings open.');break;
 case 'gate':S.gate=true;tone(142,.6,.3,44);progress('The shortcut to the cathedral is open.','Iron gate',2);break;
 case 'valve':S.valve=true;tone(90,1.63,.4,23,0,'triangle');progress('Water fills the casting channel. Bless it at the blue font.','Sluice');break;
 case 'font':S.grace=maxGrace();S.hp=maxHP();blessing();
 if(!S.valve)progress('Grace restored. Open the sluice to flood the channel.','Font');
 else if(!S.blessed){S.blessed=true;progress('Strike the hanging bell or ring yours beside it.','Blessed water')}
 else progress('Health and Grace restored.','Font');break;
 case 'banish':S.free=true;rite=0;blessing();flash('#ffeabc',.8);progress(S.shell?'The Drowner dissolves into ash. Check the well.':'A shadow dives into the bucket. Destroy its shell under the mill.','Tomas is free');break;
 case 'well':
 if(S.shell&&S.free){S.cured=true;blessing();chime(330);flash('#ffda82');progress('“Just water. Thank you.” The mill starts turning again.','Tomas')}
 else message('Something deep below is calling your name.','The well');break;
 case 'wagon':S.won=true;save();blessing();panel('win');break
 }
}
// The catalogue holds the original locations. The save contains only moved,
// carried or spent IDs. Re-entering a zone reconstructs the same objects.
function showGoods(){
 if(!W.objects){
  W.objects=new Map();
  W.itemsLayer=new T.Group();W.scene.add(W.itemsLayer)
 }
 W.itemsLayer.clear();W.objects.clear();
 for(const item of goods.values()){
  const p=S.pockets[item.id]??item;
  if(p.zone===S.zone)placeObject(item,p)
 }
}
function placeObject(item,p){
 const model=portableModel(item.type);
 model.position.set(p.x,ground(p.x,p.z)+p.y,p.z);
 model.rotation.y=p.angle;
 W.itemsLayer.add(model);
 W.objects.set(item.id,{item,model,where:p})
}
function clearReach(x,z,table=false){
 const d=near(x,z),steps=Math.ceil(d/.12);
 for(let i=1;i<=steps;i++){
  if(table&&d*(1-i/steps)<.69)break;
  const a=S.x+(x-S.x)*i/steps,b=S.z+(z-S.z)*i/steps;
  if(!open(a,b,.035,feet+.1))return false
 }
 return true
}
function aimedObject(){
 if(S.riding||!W.objects)return;
 const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cp=Math.cos(S.pitch),sp=Math.sin(S.pitch);
 const eye=ground(S.x,S.z)+feet+1.65;
 let best=.15,target;
 for(const entry of W.objects.values()){
  const {item,model,where:p}=entry,dx=p.x-S.x,dz=p.z-S.z;
  const flat=dx*dx+dz*dz;
  if(flat>6.25)continue;
  const dy=model.position.y+item.height*.5-eye;
  const depth=-(dx*sy+dz*cy)*cp+dy*sp;
  if(depth<=0||depth>2.95)continue;
  const error=Math.sqrt(Math.max(0,flat+dy*dy-depth*depth))/depth;
  if(error>=best||p===item&&item.owner&&error>.105)continue;
  if(!S.zone){
   const room=buildingAt(p.x,p.z);
   if(buildingAt(S.x,S.z)!==room||inCathedral(p.x,p.z)!==inCathedral(S.x,S.z))continue;
   if(room?.loft&&Math.abs(feet-(p.y>=stair.rise?stair.rise:0))>.48)continue
  }
  if(!clearReach(p.x,p.z,p===item&&!!item.owner))continue;
  best=error;target=entry
 }
 return target
}
function witness(item){
 const room=buildingAt(S.x,S.z);
 if(!room||room.title!==item.owner||feet>.5&&feet<stair.rise-.5)return;
 if(room.merchant!==undefined&&W.traders[room.merchant].visible)return vendors[room.merchant].name;
 if(W.innGuest?.visible&&room.title==='The Heron Inn'&&feet<.5&&S.rescue==='home')return 'Merren';
 for(const r of W.residents){
  if(r.state==='sleeping'||!r.body.visible)continue;
  const {x,y,z}=r.body.position;
  if(near(x,z)<5&&Math.abs(y-ground(S.x,S.z)-feet)<1&&buildingAt(x,z)===room&&clearReach(x,z))return r.name
 }
}
function goodsAction(){
 const entry=aimedObject();
 if(!entry)return;
 const {item,where}=entry,steal=where===item&&!!item.owner;
 const seen=steal&&witness(item);
 const label=(steal?'Steal':item.owner?'Recover':'Take')+' · '+item.name+(seen?' · Seen by '+seen:'');
 return {key:{pickup:item.id},input:'E',label,steal}
}
function takeObject(id){
 const entry=aimedObject();
 if(!entry||entry.item.id!==id)return;
 const {item,model,where}=entry,steal=where===item&&!!item.owner;
 const seen=steal&&witness(item),fine=seen?Math.min(S.gold,5):0;
 S.gold-=fine;
 delete S.pockets[id];S.pockets[id]={held:true};
 model.removeFromParent();W.objects.delete(id);
 sync();save();
 if(seen)tone(185,.46,.16,82);
 else tone(545,.16,.11,790);
 const tip=seen?seen+' caught you.'+(fine?' Paid '+fine+' gold.':''):(touch?'Inventory':'I')+' · Belongings'+(touch?'':'  /  G · Drop');
 message(tip,(steal?'Stole':item.owner?'Recovered':'Took')+' · '+item.name,2.65)
}
function dropSpot(){
 if(!grounded||S.riding||S.zone===5&&wet(S,S.x,S.z))return;
 const room=!S.zone&&buildingAt(S.x,S.z);
 for(const a of [0,.37,-.37,.75,-.75,1.22,-1.22])for(const d of [1.55,1.03,2.04,.65]){
  const x=S.x-d*Math.sin(S.yaw+a),z=S.z-d*Math.cos(S.yaw+a);
  const y=floorAt(x,z,.17);
  if(!S.zone&&(room!==buildingAt(x,z)||inCathedral(x,z)!==inCathedral(S.x,S.z)))continue;
  if(S.zone===5&&wet(S,x,z))continue;
  if(!S.zone&&!room&&Math.abs(x)<4.72&&z< -3.12&&z> -7.55)continue;
  if(Math.abs(feet-y)>.12||Math.abs(ground(x,z)-ground(S.x,S.z))>.42||
   !open(x,z,.25,y)||!clearReach(x,z))continue;
  if(!room&&S.zone!==2&&y>0)continue;
  if(room?.loft&&Math.min(Math.abs(y-stair.rise),Math.abs(y))>.01)continue;
  if(!S.zone&&W.doors.some(door=>Math.hypot(door.x-x,door.z-z)<1.12))continue;
  if([...W.objects.values()].some(({where:p})=>Math.abs(p.y-y)<.6&&Math.hypot(p.x-x,p.z-z)<.51))continue;
  return {zone:S.zone,x,z,y:y+(room?.loft&&y>1?.05:room?.06:.033),angle:S.yaw+.22}
 }
}
function manageObject(id,action){
 const item=goods.get(id);
 if(!item||!S.pockets[id]?.held)return 'No loose items in your pack.';
 let note;
 if(action==='drop'){
  const p=dropSpot();
  if(!p)return 'Find clear ground and stand on foot to drop an item.';
  S.pockets[id]=p;placeObject(item,p);note='Dropped '+item.name+'.'
 }else{
  if(action==='sell'){
   if(mode!=='shop'||!shop.selling)return;
   const price=salePrice(item,shop.index);
   if(!price)return 'This merchant refuses stolen goods.';
   S.gold+=price;note='Sold '+item.name+' for '+price+' gold.'
  }else if(item.verb==='Open'){
   S.gold+=item.effect;note='Found '+item.effect+' gold.'
  }else if(item.verb){
   const grace=item.effect==='Grace',key=grace?'grace':'hp',cap=grace?maxGrace():maxHP();
   if(S[key]>=cap)return grace?'Grace is full.':'Health is full.';
   const gain=Math.min(cap-S[key],grace?1:item.effect);
   S[key]+=gain;note='Restored '+gain+(grace?' Grace.':' HP.')
  }else return;
  S.pockets[id]={spent:true}
 }
 sync();save();
 if(action==='sell'||action==='consume'&&item.verb==='Open')coinSound();
 else tone(330,.16,.08,185);
 return note
}
function action(){
 const loose=goodsAction();if(loose)return loose;
 let actions=[];
 function at(key,x,z,label,d=2.65,input='E'){
 const r=near(x,z);if(r<=d)actions.push({key,label,r,input})
 }
 for(const monk of W.brothers||[]){
  if(!monk.words)continue;
  const {x,z}=monk.body.position,d=near(x,z);
  const t=d>.42?1-.42/d:0;
  if(d<2.42&&sight(S.x+(x-S.x)*t,S.z+(z-S.z)*t))at(monk,x,z,'Talk to '+monk.name)
 }
 if(S.zone===2){
  if(!S.passage&&S.z< -12.3)at('stone',3.45,-14.63,'Press the blue stone',2.08);
  if(S.passage&&S.z< -19.5)at('deep',3.45,-21.95,'Descend into the catacombs',2.27);
  if((S.z>5.29||S.z>3.96&&Math.cos(S.yaw)<-.2)&&Math.abs(S.x)<1.66)at('cloister',0,5.9,'Climb to the north cloister',2.63);
  priests.forEach(({x,z,name},i)=>{
   const light=active(S,'vigil')&&!S.votives.includes(i);
   at({memorial:i},x,z,(light?'Light candle · ':'Read tomb · ')+'Father '+name,2.62)
  });
  return actions.sort((a,b)=>a.r-b.r)[0]
 }
 if(S.zone===5){
  if(S.z>20||Math.cos(S.yaw)<-.25)at('landfall',0,22.51,'Climb to Eastwatch',2.82);
  if(!S.unbound){
   at('wheel',0,0,'Drain the '+(S.flowWest?'west':'east')+' channel',2.48);
   at('cutRope',0,-23.8,'Cut the bell rope',2.58)
  }
  salvage.forEach(({x,z},i)=>{
   if(!S.lockLoot.includes(i)&&near(x,z)<2.55&&sight(x,z))at({cache:i},x,z,'Open chest',2.55)
  });
  return actions.sort((a,b)=>a.r-b.r)[0]
 }
 if(S.zone===4){
  if(S.z>15.38||Math.cos(S.yaw)<-.2)at('millExit',0,17.53,'Climb to Barley Mill',2.86);
  if(!S.brake&&S.z> -3.07)at('brake',18,-2.65,'Pull the wheel brake',2.48);
  if(!S.imprint)at('names',0,-23.8,'Read the names',2.65);
  crates.forEach(({x,z},i)=>{
   if(!S.pressLoot.includes(i)&&near(x,z)<2.55&&sight(x,z))at({cache:i},x,z,'Open chest',2.55)
  });
  return actions.sort((a,b)=>a.r-b.r)[0]
 }
 if(S.zone===3){
  if(S.z>15.38||Math.cos(S.yaw)<-.2)at('ascend',0,17.58,'Climb to the priests’ crypt',2.84);
  if(!S.tolled)at('choir',0,-20,'Ring the choir bell',2.76);
  caches.forEach(({x,z},i)=>{
   if(!S.deepLoot.includes(i)&&near(x,z)<2.55&&sight(x,z))at({cache:i},x,z,'Open chest',2.55)
  });
  return actions.sort((a,b)=>a.r-b.r)[0]
 }
 if(!S.zone){
 if(S.z< -19&&inCathedral(S.x,S.z)){
  if(S.x< -2){
   if(S.z< -28.46||Math.cos(S.yaw)>.16)at('crypt',-3.85,-29.52,'Descend to the priests’ crypt',2.12)
  }else if(S.z< -24.5){
   for(const x of [.06,4.35])at('bed',x,-28.05,'Sleep until 7:30 AM',1.89)
  }else at('codex',2.5,-21.24,'Read the Book of Names',1.92)
 }
 doorAction(W,S,at);
 // Ivo walks across the forecourt. When aiming at the closed portal,
 // let E open it even if he's closer behind the player.
 const portal=actions[0]?.key.door;
 if((portal?.title==='Cathedral of Mercy'||portal?.z>95)&&portal.amount<.72&&
    (S.x-portal.x)*Math.sin(S.yaw)+(S.z-portal.z)*Math.cos(S.yaw)>.86*actions[0].r)return actions[0];
 const building=buildingAt(S.x,S.z);
 if(building){
  const {merchant:i,x,z,face,kind}=building;
  const high=building.loft&&S.upper===building.title;
  if(building.loft&&feet>.1&&feet<stair.rise-.1)return;
  if(building.title==='The Heron Inn'&&!high&&S.rescue==='home')at('guest',x+1.95,z-1.58,'Talk to Merren',1.94);
  if(building.title==='Barley Mill'&&!high&&S.z>=105.57)at('millHatch',x,z+1.37,'Lift the marked hatch',1.86);
  if(building.title===inn&&!high&&active(S,'wax')&&!S.detained)at('ledger',x+2.04,z-.33,'Read the shipping book',2.08);
  if(high||(!building.loft&&i===undefined&&kind!=='library')){
   const resident=W.beds.get(building.title)?.owner;
   const taken=resident?.state==='sleeping';
   at(taken?'occupied':'bed',x-1.96*face,z-1.2*face,taken?resident.name+' is asleep':'Sleep until 7:30 AM',2.6)
  }else if(i!==undefined){
   if(i===1)at('brew',x+face*cauldron.a,z+face*cauldron.c,'Use cauldron · '+S.feverwort+' feverwort',1.78);
   if(W.traders[i].visible)at(i,x,z-face*1.28,'Trade with '+vendors[i].name+' · '+vendors[i].role,2.72);
   else at('closed',x,z-face*1.28,'Shop closed · Back in the morning',2.72)
  }else if(kind==='library')at('read',x,z-face,'Read the parish records',2.65);
  else at('rest',x,z-face*2.25,'Rest by the fire',3.26);
  return actions.sort((a,b)=>a.r-b.r)[0]
 }
 if(outside(S)){

  at('lockDoor',126.85,0,'Descend into the Salt Lock',2.11);
  if(carrying(S)&&S.riding&&near(...landing)<3.86)return {key:'unload',input:'E',label:'Help Merren down · Heron Inn'};
  if(active(S,'escort')&&!S.rescue)at('passenger',...merren,S.riding?'Lift Merren onto Rowan':'Tend to Merren',3.38);
  else if(!S.rescue)at('wreck',...wreck,'Inspect the torn canvas',3.54);
  posts.forEach(([label,x,z],postId)=>{
   const lit=postId<4?S.outposts.includes(postId):S.signals.includes(postId-4);
   at({postId},x,z+7,(lit?'Rest · ':postId<4?'Read waystone · ':'Light beacon · ')+label,2.99)
  });
  const p=nearestShrine(S),i=shrines.indexOf(p);
  const carry=i===2&&active(S,'wick')&&!ready(S,'wick')&&S.shrines.includes(i);
  at('shrine',p.x,p.z,carry?'Draw flame · Rest':S.shrines.includes(i)?'Rest at the shrine':'Light the shrine',3.1);
  if(active(S,'wick')&&!ready(S,'wick'))lanterns.forEach(([x,z],lamp)=>{
   at({lamp},x,z,S.lamps.includes(lamp)?'Renew flame':'Light lantern',2.45)
  });
  if(active(S,'wax')&&!S.detained){
   at('waxHive',...hive,'Inspect open hive',2.56);
   at('waxCart',...handcart,'Search the mill cart',2.61)
  }
 }
 if(active(S,'call')&&S.z> -7.6&&!S.riding&&!rite){
  if(calling(S)&&S.woken.length<2&&!W.residents.some(r=>r.state==='called'||r.folk?.mist&&r.state==='homeward'&&inCathedral(r.body.position.x,r.body.position.z)))
   at('watch',...watchSite,'Keep watch until 10 PM',1.74);
  else if(ready(S,'call')&&W.givers.find(g=>g.key==='call').away)
   at('bed',...watchSite,'Keep watch until morning',1.74)
 }
 for(const r of W.residents){
  if(r.state!=='called')continue;
  const {x,z}=r.body.position;
  if(near(x,z)<2.5&&sight(x,z))at({walker:r},x,z,'Call '+r.name+' by name')
 }
 if(S.cured)at('wagon',0,13.3,'Celebrate the restoration',3);
 for(const npc of W.givers){
  if(npc.away)continue;
  const {key,body}=npc,{x,z}=body.position;
  // End the sight line just before the villager’s own collider.
  const d=near(x,z),t=d>.48?1-.48/d:0;
  if(d>2.6||!sight(S.x+(x-S.x)*t,S.z+(z-S.z)*t))continue;
  if(key==='vigil'&&(S.x-x)*Math.sin(S.yaw)+(S.z-z)*Math.cos(S.yaw)<-.55*d)continue;
  const name=quests[key].giver;
  const label=key==='signals'&&done(S,key)&&!S.wardens?'Road Wardens · Speak to Brynn':ready(S,key)?'Turn in quest · '+name:key==='ferry'&&S.post===1?'Give Ada the letter':'Talk to '+name;
  at(npc,x,z,label)
 }
 questActions(S,firstGrave,at);
 at('mill',-29.5,-1.95,'Descend the mill hatch',2.72);
 at('river',33,-8.52,'Enter the overflow tunnel',3.2);
 if(!S.cured)at('well',-4.85,-1.68,S.shell&&S.free?'Draw clean water':'Listen at the well',2.85);
 if(!S.ward||S.free)at('tomas',0,-15.1,S.free?'Talk to Tomas':!S.nell?'Examine the sick man':!S.treated?'Give Tomas a healing potion':'Draw a chalk ward',2.74);
 if(S.z> -19){
  if(active(S,'call')&&silent(S)&&!S.recalled){
   const x=-1.01,z=-17.04,d=near(x,z);
   // Tomas kneels against the altar. Looking at the bell must win even when
   // his interaction point happens to be a few centimetres closer.
   if(d<2.25&&(S.x-x)*Math.sin(S.yaw)+(S.z-z)*Math.cos(S.yaw)>.82*d)
    return {key:'answer',label:'Ring the answering bell',input:'E',r:d};
   at('answer',x,z,'Ring the answering bell',2.15)
  }
  else at('altar',0,-17.55,'Rest at the altar',1.9)
 }
 if(S.gate&&S.z> -19)at('down',3,-18.52,'Descend the cathedral stair',2.28);
 if(S.ward&&!S.free){
 if(!rite)at('ring',0,-9.28,'Ring the Mercy Bell',2.95,S.offhand==='mercy'?'Q':'E');
 if(rite===2)at('hit',0,-9.28,'Sever the tether',3.35,'Click / F');
 if(rite===3)at('banish',0,-9.28,'Banish the shadow',3.35)
 }
 at('fountain',26,3,'Rest at the fountain',3.3);
 at('belfry',0,27.6,'Ring the south bell',3.1);
 if(!actions.length&&!rite&&!S.riding&&near(S.horse.x,S.horse.z)<3.45&&sight(S.horse.x,S.horse.z)){
  const {x,z}=S.horse;
  if((S.x-x)*Math.sin(S.yaw)+(S.z-z)*Math.cos(S.yaw)>.23)at('horse',x,z,'Mount Rowan',3.45)
 }
 if(!actions.length&&!rite&&!S.riding){
  for(const f of W.folk){
   if(f.givesQuest||f.busy)continue;
   const {x,z}=f.body.position,d=near(x,z);
   if(d<2.44&&d>.4&&(S.x-x)*Math.sin(S.yaw)+(S.z-z)*Math.cos(S.yaw)>.68*d&&sight(x,z)){
    at(f,x,z,'Talk to '+f.name)
   }
  }
 }
 }else{
 const room=roomAt(S.x,S.z);
 if(room&&!has(room.id)&&near(room.x,room.z)<=2.55&&sight(room.x,room.z))at('chest',room.x,room.z,'Open chest',2.55);
 if(!unlocked())at('vault',0,-15.42,'Inspect the sealed vault');
 at('backMill',-7.6,15.5,'Return to the mill',2.6);
 at('backRiver',7.6,15.5,'Return to the river',2.6);
 if(!S.valve)at('valve',-7,-1,'Turn the sluice wheel');
 at('font',7,-1,S.valve&&!S.blessed?'Bless the channel':'Rest at the font');
 if(!S.shell&&S.blessed&&!lure)at('hit',0,-2.12,'Strike the hanging bell',2.75,'Click / F');
 at(S.gate?'up':'gate',0,7,S.gate?'Climb to the cathedral':'Unbolt the gate',2.54)
 }
 return actions.sort((a,b)=>a.r-b.r)[0]
}
function use(){const a=action();if(!a)return;if(a.key==='ring')ring();else if(a.key==='hit'){if(S.mainFire)ritualStrike();else attack()}else interact(a.key)}

let rideSpeed=0,gait=0,galloping=false,rideTurn=0,duck=0;
function mount(){
 if(mode!=='play'||!grounded||rite||time-dodgeTime<dodgeDuration)return;
 if(S.zone||buildingAt(S.x,S.z)||(!S.riding&&inCathedral(S.x,S.z)))return cue('Ride outdoors only',1.2);
 if(S.riding){
  // Leave Rowan beside the rider, avoiding walls and impassable water.
  let placed=false;
  for(let a of [1.57,-1.57,3.14,0,.75,-.75,2.35,-2.35]){
   const x=S.x+Math.sin(a-S.yaw)*2.3,z=S.z-Math.cos(a-S.yaw)*2.3;
   if(!buildingAt(x,z,.6)&&open(x,z,.52)&&sight(x,z)){S.horse={x,z};placed=true;break}
  }
  if(!placed)S.horse={x:S.x,z:S.z}
 }else if(near(S.horse.x,S.horse.z)>4){
  tone(920,.3,.16,1568);tone(1400,.35,.12,900,.24)
 }
 stopFire();releaseGuard();autoFace=null;rideSpeed=gait=rideTurn=0;galloping=false;
 S.riding=!S.riding;S.pitch=S.riding?-.12:0;
 tone(120,.23,.19,36,0,'triangle');sync();save();
 if(S.riding)message(touch?'Hold the double arrow to gallop. Tap Dismount to walk.':'Shift to gallop · H to dismount · M for roads','Rowan',2.7);
 else cue('Dismounted',.8)
}
function ground(x,z){return S.zone?0:elevation(x,z)}
// Movement and low barriers use height above local ground. Spell rays and
// rendering use absolute height so fire and smite cannot go through hills.
function spellOpen(x,z,r,y){
 const local=y-ground(x,z);
 return local>=0&&open(x,z,r,local)
}
function nearbyWalls(x,z,r){
 return W.blocks&&r<=1?W.blocks.get(cell(x,z))||[]:W.walls
}
function floorAt(x,z,r=.29){
 if(S.zone===2)return cryptStair(x,z);
 const b=!S.zone&&buildingAt(x,z);
 if(b)return levelAt(b,x,z,S.upper);
 let floor=0;
 for(const [l,h,b,f,top] of nearbyWalls(x,z,r)){
  if(Number.isFinite(top)&&x>l-r&&x<h+r&&z>b-r&&z<f+r)floor=Math.max(floor,top)
 }
 return floor
}
function jump(){
 if(!grounded||mode!=='play')return;
 verticalSpeed=jumpSpeed;grounded=false;
 tone(85,.115,.07,136,0,'triangle')
}
function updateJump(dt){
 const floor=floorAt(S.x,S.z);
 if(grounded&&feet===floor)return;
 if(grounded&&(S.zone===2||!S.zone&&buildingAt(S.x,S.z)?.loft)&&Math.abs(feet-floor)<.6){feet=floor;return}
 grounded=false;
 feet+=verticalSpeed*dt-.5*gravity*dt*dt;
 verticalSpeed-=gravity*dt;
 const ceiling=!S.zone&&doorwayAt(S.x,S.z)&&floor===0?1.06:1.43;
 if(feet>floor+ceiling&&verticalSpeed>0){feet=floor+ceiling;verticalSpeed=0}
 if(feet<=floor&&verticalSpeed<=0){
  feet=floor;verticalSpeed=0;grounded=true;step=time+.18;
  tone(112,.19,.19,31,0,'triangle')
 }
}
function open(x,z,r=.29,height=0){
 if(S.zone===5?(Math.abs(x)>27||z< -25||z>23):S.zone===4?(x< -7||x>25||z< -26||z>18):S.zone===3?(Math.abs(x)>25||z< -50||z>18):S.zone===2?(Math.abs(x)>8.22||z< -22.24||z>6.1):S.zone?(Math.abs(x)>24.35||z< -28.66||z>14.88||
 (z< -15.42&&Math.abs(x)>7.35)||(!unlocked()&&z< -15+r)||(Math.abs(x)<2&&z>7.26)):(Math.abs(x)>halfWidth||Math.abs(z)>halfDepth))return false;
 if(!S.zone){
  if(((x-68)/20.6)**2+((z-40)/13.2)**2<1&&!(Math.abs(x-68)<1.5&&z<=30.75))return false;
  if(reedcross(x,z))for(const a of [552,578]){
   if(((x-a)/9.32)**2+((z-290)/4.48)**2<1&&!(Math.abs(x-a)<1.25&&z>=289.8))return false
  }
  const trees=W.groves.get(cell(x,z));
  if(trees&&trees.some(([a,b])=>(a-x)**2+(b-z)**2<(.32+r)**2))return false
 }
 return !nearbyWalls(x,z,r).some(([l,h,b,f,top,level])=>height<top&&x>l-r&&x<h+r&&z>b-r&&z<f+r&&
  (level===undefined||level===(height>=stair.rise-.35?1:0)))
}
function slide(o,dx,dz){
 function move(x,z){
  const hero=o===S,inside=hero&&!S.zone&&buildingAt(x,z);
  if(hero&&S.riding&&(inside||inCathedral(x,z)))return;
  let y=hero?feet:0;
  if(inside?.loft){
   const current=levelAt(inside,o.x,o.z,S.upper),next=levelAt(inside,x,z,S.upper);
   // One movement substep is at most .18 m. Crossing a floor edge is
   // forbidden even while dodging or jumping alongside the stair rail.
   if(Math.abs(next-current)>.33)return;
   if(grounded)y=next
  }
  if(!open(x,z,.29,y))return;
  o.x=x;o.z=z;
  if(hero){
   if(inside?.loft){
    const next=levelAt(inside,x,z,S.upper);
    S.upper=next>=stair.rise/2?inside.title:'';
    if(grounded)feet=next
   }else S.upper=''
  }
 }
 if(dx)move(o.x+dx,o.z);
 if(dz)move(o.x,o.z+dz)
}
function updateCamera(moving){
 const dip=reduce?0:Math.sin(PI*clamp((time-dodgeTime)/dodgeDuration,0,1));
 const bob=reduce?0:Math.sin(moveTime)*.033;
 const gallop=S.riding&&moving&&!reduce?Math.sin(gait)*Math.min(1,rideSpeed/9):0;
 player.set(S.x,ground(S.x,S.z)+(S.riding?2.43:1.65)+feet-.105*dip+(S.riding?gallop*.064:moving?bob:0),S.z);const recoil=reduce?0:kick*Math.max(0,1-(time-kickTime)/.25)**2;
 cam.rotation.set(S.pitch+recoil,S.yaw,recoil*.4);cam.updateMatrixWorld();
 // Both illustrated arms pivot about the outside edges of the viewport.
 const a=cam.aspect,sway=moving?bob*.47:0;
 const inertia=reduce?0:clamp(verticalSpeed*.005,-.04,.04);
 const age=time-swingTime;
 const load=swing?clamp(age/swing.lead,0,1):0;
 const follow=swing?clamp((age-swing.lead)/(swing.duration-swing.lead),0,1):0;
 const strike=swing?(load**3)*(1-follow*follow*(3-2*follow))*(heavySwing?1.36:1):0;
 const wind=Math.max(chargeLevel(),swing?(heavySwing?1-load**2:.31*Math.sin(PI*load)):0);
 const toll=clamp(1-(time-ringTime)*1.1,0,1);
 const l=view.left,r=view.right,h=Math.min(.98,a*.71);
 const lift=.14*toll,twist=Math.sin(toll*13)*toll*.23;
 const turn=strike*.73-.43*wind;
 r.material.color.setHex(chargeLevel()===1?0xffbf65:0xffffff);
 l.scale.set(h/a,h,1);l.rotation.z=twist;
 l.position.set(-1+(.44*h-.34*Math.abs(twist)+sway)/a,-1+.56*h+sway+lift-inertia-dip*.09,0);
 view.mane.visible=S.riding;
 if(S.riding){
  const scale=Math.min(.99,a*.73);
  view.mane.scale.set(scale*.87/a,scale,1);
  view.mane.position.set((rideTurn+.026*gallop)/a,-1+(.325-.28*duck)*scale+gallop*.045-inertia,-.1);
  view.mane.rotation.z=rideTurn*.32+gallop*.015
 }
 if(S.offhand==='shield'){
  const size=h*(1.1+.25*guardLift);
  l.scale.set(size*.743/a,size,1);
  l.position.set(-1+(.25*h+sway)/a+guardLift*.39,-1+.19*h+.37*guardLift+sway-inertia+recoil,0);
  l.rotation.z=-.21+.25*guardLift+recoil
 }
 const casting=S.offhand==='smite';
 if(casting||S.offhand==='fire'){
  l.scale.set(h*1.08/a,h*1.08,1);
  l.position.set(-1+(.435*h+sway)/a,-1+.43*h+sway-inertia-dip*.09,0)
 }
 holy.pose(l,casting,time,a,h,reduce);
 if(S.mainFire){
  // Mirror the illustrated palm without changing the shared hand texture.
  r.scale.set(-h*1.08/a,h*1.08,1);
  r.position.set(1-(.435*h-sway)/a,-1+.43*h-sway-inertia-dip*.09,0);
  r.rotation.z=0
 }
 fire.pose(S,!!burning,time,a,h,reduce);
 if(S.mainFire)return;
 const weapon=S.equipment.Weapon,original=weapon==='club';
 const pull=original ? -.07 : weapon==='hammer' ? .32 : weapon==='mace' ? .16 : .015;
 // Enlarge the blade and grip together, anchoring the cuff below the HUD.
 r.scale.set(h*(original?1.15:.98)/a,h*(original?1.15:1.96),1);r.rotation.z=turn;
 r.position.set(1-(h*(original?.53:.52)+strike*(original?.69:.52)+sway+pull*wind)/a,-1+h*(original?.52:.71)-sway-(original?.085:.16)*strike-inertia+.135*wind-dip*.12,0)
}
function updateHero(dt){
 guardLift+=((guarding?1:0)-guardLift)*(1-Math.exp(-dt*23));
 rideTurn*=Math.exp(-dt*6);
 const crowd=S.riding&&foes.some(e=>e.obj.visible&&near(e.x,e.z)<6);
 duck+=((crowd?1:0)-duck)*(1-Math.exp(-dt*10));
 if(!guarding&&!burning&&time>=restAt&&(!charge||stamina<28))stamina=Math.min(100,stamina+37*dt);
 if(swing&&!swing.struck&&time>=swingTime+swing.lead)landSwing();
 if(swing&&time>=recoverUntil)swing=null;
 if(buffered&&time>=recoverUntil){
  const next=buffered;buffered=null;attack(next.heavy)
 }
 const dir=k=>+keys.has(k);
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'].some(k=>keys.has(k))||walkX||walkZ)autoFace=null;
 if(autoFace){
 const f=1-Math.exp(-dt*10);
 S.yaw+=(autoFace.yaw-S.yaw)*f;S.pitch+=(autoFace.pitch-S.pitch)*f;
 if(Math.abs(autoFace.yaw-S.yaw)+Math.abs(autoFace.pitch-S.pitch)<.002)autoFace=null
 }
 S.yaw+=dt*2.15*(dir('ArrowLeft')-dir('ArrowRight')-edgeTurn);
 S.pitch=clamp(S.pitch+dt*1.36*(dir('ArrowUp')-dir('ArrowDown')),-1.25,1.23);
 if(charge&&!charge.ready&&chargeLevel()===1){
  charge.ready=true;tone(480,.24,.12,720);tone(960,.3,.09,960,.055)
 }
 const startX=S.x,startZ=S.z;
 const {x,z,len}=movement(),dodging=dodgeStep(dt);
 const burden=burning?.68:guarding?.48:inBattle()?(swing?(heavySwing?.45:.7):charge?.62:1):1;
 const gallop=galloping||dir('ShiftLeft')||dir('ShiftRight')||dir('KeyC');
 const target=S.wind&&carrying(S)?5:outside(S)?(gallop?17:9.4):(gallop?10:7);
 rideSpeed+=((S.riding&&len>.05?target:0)-rideSpeed)*(1-Math.exp(-dt*6));
 const ford=S.zone===5&&wet(S,S.x,S.z)&&S.equipment.Armor!=='tidecoat'&&feet<.29?.61:1;
 const speed=ford*(S.riding?rideSpeed:(dir('KeyC')?6.4:3.92)*(S.equipment.Armor==='outrider'?1.18:1))*burden*dt/Math.max(len,1);
 if(!dodging&&len>.05){
  const sx=S.x,sz=S.z;
  const n=Math.max(1,Math.ceil(speed*len/.18));
  for(let i=0;i<n;i++)slide(S,x*speed/n,z*speed/n);
  if(S.riding){
   const prev=gait;gait+=Math.hypot(S.x-sx,S.z-sz)*1.27;
   if(grounded&&Math.floor(prev/PI)!==Math.floor(gait/PI)){
    tone(152,.115,.26,43,0,'triangle');tone(108,.125,.22,27,.071,'triangle');
    tone(420,.047,.042,127,.065,'square')
   }
  }else{
  if(grounded)moveTime+=speed*len*2.44;
  if(grounded&&time>step){step=time+(speed/dt>5?.29:.43);tone(98,.124,.125,34,0,'triangle')}
  }
 }
 if(!S.zone&&passenger(S,dt,Math.hypot(S.x-startX,S.z-startZ))){
  tone(112,.58,.21,52);cue('Merren needs a moment · Slowing down',2.1,true)
 }
 updateJump(dt);updateCamera(!dodging&&grounded&&len>.05)
}
// Sample the segment at intervals shorter than our thinnest solid wall.
function sight(x,z){
 const steps=Math.ceil(near(x,z)/.32);
 for(let i=1;i<steps;i++){
  if(!open(S.x+(x-S.x)*i/steps,S.z+(z-S.z)*i/steps,.02,1.25))return false
 }
 return true
}
function cast(e,face){
 const b=e.obj.bolt;
 b.visible=true;b.position.set(e.x,ground(e.x,e.z)+1.04,e.z);
 b.dx=Math.sin(face)*7.2;b.dz=Math.cos(face)*7.2;b.end=time+3;
 tone(740,.66,.15,133)
}
function strikeHero(e,inside){
 if(!sight(e.x,e.z))return false;
 const touch=inside(S.x,S.z);
 if(time-dodgeTime<.22&&(touch||inside(dodgeStartX,dodgeStartZ))){
  perfectDodge();return true
 }
 if(touch){if(!defend(e))damage(e.stats.damage);return true}
 return false
}
function combat(dt){
 updateChips(dt);
 for(const chest of W.treasure||[]){
  chest.spark.position.y=1.52+Math.sin(3*time)*.13;chest.spark.rotation.y=time*2
 }
 const context={hero:S,dt,time,foes,sight,slide,cast,tone,strike:strikeHero};
 for(const e of foes){
  if(!S.zone&&(e.kind==='skeleton')!==inYard(S))continue;
  const b=e.obj.bolt;
  if(b?.visible){
   const p=b.position;p.x+=b.dx*dt;p.z+=b.dz*dt;p.y=ground(p.x,p.z)+1.04;
   if(time>b.end||!open(p.x,p.z,.09,1.04))b.visible=false;
   else if(feet<1.16){
    if(time-dodgeTime<.22&&Math.hypot(p.x-dodgeStartX,p.z-dodgeStartZ)<.55){
     b.visible=false;perfectDodge()
    }else if(near(p.x,p.z)<.53){
     b.visible=false;
     if(time-dodgeTime<.22)perfectDodge();else if(!defend(e,b))damage(e.stats.damage)
    }
   }
  }
  if(e.obj.visible){
   advanceEnemy(e,context);
   if(e.intent?.lane)e.obj.warning.position.y=wet(S,e.x,e.z)?.32:.075;
   e.obj.position.y+=ground(e.x,e.z)
  }
  if(mode!=='play')return
 }
 if(S.zone!==1)return;
 W.valve.rotation.z=S.valve?1.2:0;W.mold.rotation.z=lure?Math.sin((time-lure)*9)*.32:0;
 if(!S.shell){
 const f=lure?clamp((time-lure)/1.83,0,1):0;
 W.boss.position.set(0,.33+Math.sin(time*2.2)*.18,-10.6+6*f*f);
 W.boss.rotation.y=Math.atan2(S.x,S.z+10.6);
 if(!lure&&near(0,-10.6)<3.5)damage(14);
 if(f>=1){
 S.shell=true;lure=0;payout(0,-4.6,bounty('drowner'));growl();flash('#80ecff',.84);blessing();
 progress(S.free?'The Drowner is gone. Return to the well.':!S.nell?'The shell breaks. Find Nell on the road near the well.':'A shadow races toward the cathedral. Follow it to Tomas.','The bronze shell breaks')
 }
 }
}
let travelClock=0;
function overworld(dt){
 if(outside(S)&&grounded){
  travelClock+=dt;
  if(travelClock>=20&&!foes.some(e=>e.obj.visible&&near(e.x,e.z)<12)){
   travelClock=0;save()
  }
 }
 walkTown(W,S,dt);updateSigns();
 if(!reduce)W.sails.rotation.z+=dt*(S.shrines.includes(2)?.42:.12);
 if(S.ember){
  S.ember=S.riding?0:Math.max(0,S.ember-dt);
  if(!S.ember){cue('Flame lost · Take another from a lit lamp or shrine',2.4);save()}
 }
 const age=time-answeredAt;
 W.answerBell.rotation.z=reduce||age>=4?0:Math.sin(age*10)*Math.exp(-age)*1.04;
 if(W.watch.visible)for(const {flame} of W.lampsOfMercy)flame.scale.y=1+.09*Math.sin(time*11+flame.position.x*5);
 for(const f of W.folk)if(f.mist?.visible){
  f.mist.children.forEach((spark,i)=>{if(i)spark.position.y=(i*.29+time*.48)%2.05})
 }
 W.horse.body.position.y=1+(reduce?0:.015*Math.sin(time*2.1));
 W.horse.visible=!S.riding&&near(S.horse.x,S.horse.z)>.62;
 W.scene.fog.density=.016-.002*clamp((Math.max(Math.abs(S.x)-34,Math.abs(S.z-5)-20))/18,0,1);
 for(const f of W.beacons){
  f.core.rotation.y=time*1.7;f.core.position.y=Math.sin(time*5)*.1;
  f.glow.material.opacity=.78+.14*Math.sin(time*9)
 }
 // Cancel pending swings when the player retreats through the yard gate.
 if(!inYard(S)||buildingAt(S.x,S.z))for(let i=firstGrave;i<firstGrave+graves.length;i++){
  const e=foes[i];
  if(!e.obj.visible||!e.aggro)continue;
  e.aggro=false;e.intent=null;e.push=0;
  [e.x,e.z]=defenders[i];e.obj.position.set(e.x,0,e.z);
  e.obj.health.visible=e.obj.flare.visible=false;
  e.obj.body.material.color.setHex(0xffffff)
 }
 if(inBattle())combat(dt);
 for(const b of W.chimes){
  const t=time-b.struck;
  b.swing.rotation.z=reduce||t>2?0:Math.sin(t*13)*.32*Math.exp(-2*t)
 }
 const g=W;g.wheel.rotation.z+=!S.nell||S.cured?dt*.5:0;
 g.ward.rotation.y=time*.19;g.trap.rotation.y=-time*.16;
 g.nell.position.y=.05+.012*Math.sin(2*time);g.tomas.position.y=dais+.062+.013*Math.sin(2*time);
 if(near(-2.1,1)<5)g.nell.rotation.y=Math.atan2(S.x+2.1,S.z-1);
 shadow.visible=!!rite;tether.visible=rite===1||rite===2;
 if(rite){
 let f=clamp((time-sealTime)/2.36,0,1);
 if(f===1&&rite===1){rite=2;chime(180)}
 shadow.position.set(0,dais+.17+.099*Math.sin(3*time),-14.9+f*5.62);shadow.rotation.y=Math.atan2(S.x,S.z-shadow.position.z);
 shadow.scale.setScalar(rite===3?.44:1.11);
 let attr=tether.geometry.attributes.position;attr.setXYZ(0,0,dais+1,-15.1);attr.setXYZ(1,0,dais+1,shadow.position.z);attr.needsUpdate=true;tether.frustumCulled=false
 }
}
function nightTask(text,building){
 if(S.zone||building)return text;
 const wanted=S.track||(!S.nell?'herbs':'');
 if(!wanted||!W.givers.some(g=>g.key===wanted&&g.away))return text;
 if(wanted==='escort'&&ready(S,wanted))return 'Tobin returns at dawn · Sleep at the Heron Inn';
 if(['signals','lock'].includes(wanted)&&ready(S,wanted))return 'Sleep at the Heron Inn until morning';
 if(['wick','wax','press'].includes(wanted)&&ready(S,wanted))return 'Sleep upstairs at the Amber Wick until morning';
 if(wanted==='call'&&ready(S,'call'))return 'Wait at the lamps on the steps until morning';
 if(!S.contracts[wanted]||ready(S,wanted))return quests[wanted].giver+' returns in the morning · Rest at the Lion Inn';
 return text
}
function hud(){
 const label=clockLabel(S.minutes);if($('clock').textContent!==label)$('clock').textContent=label;
 $('xpGain').hidden=time>=Math.max(xpUntil,levelUntil);
 $('gain').hidden=time>=goldUntil;
 scatteredGold();
 combatHUD();
 let text=goal();
 const building=!S.zone&&buildingAt(S.x,S.z);
 if(!S.zone&&S.riding&&doorwayAt(S.x,S.z))text=touch?'Dismount to enter':'H · Dismount to enter';
 if(building){
  if(building.merchant!==undefined&&!W.traders[building.merchant].visible)text=building.merchant===1?'Shop closed · Cauldron available':'Shop closed until morning';
  else if(building.merchant===1)text=ready(S,'herbs')?'Return to Nell · High Street':'Cauldron on the left · Trade at the counter';
  else if(building.loft)text=S.upper?'Bedroom · Rest at the bed':'Hearth ahead · Stairs to the right';
  else text=building.merchant!==undefined?'Visit the counter':building.kind==='library'?'Read the parish records':'Rest at the bed'
 }
 if(building?.title==='Barley Mill'&&!S.upper)text='Hatch beside the hearth · Look down';
 if(building?.title===inn&&!S.upper&&active(S,'wax')&&!S.detained)text='Shipping book · Table on the left';
 if(!building&&!S.zone&&candleFarm(S.x,S.z)&&!S.track&&S.shrines.includes(2))
  text=!S.contracts.wick||!S.contracts.wax?'Meet Runa and Odo on the green by day':'The Amber Wick · Beds upstairs';
 text=nightTask(text,building);
 if(!building&&!S.zone&&farFromTown(S.x,S.z)&&!active(S,S.track)){
  text=reedcross(S.x,S.z)?done(S,'signals')?(!S.wardens?'Road Wardens · Speak to Brynn':!S.contracts.escort?'Tobin · Netmaker’s Hall':'Roads clear · Guest bed at the Heron Inn'):'Brynn patrols the west end by day':'Outer roads · '+(touch?'Map':'M for map');
 }
 const room=S.zone===1&&roomAt(S.x,S.z);
 const fightingWarden=room?.id==='crown'&&foes.some(e=>e.kind==='warden'&&e.obj.visible);
 const district=S.zone===5?basinAt(S.x,S.z)?.name||lockName:S.zone===4?shopAt(S.x,S.z)?.name||pressName:S.zone===3?hallAt(S.x,S.z)?.name||'Catacombs':S.zone===2?cryptName:S.zone?room?.name||(S.z>6?'Drowned Foundry':'Casting Hall'):building?building.title+(S.upper?' · Upstairs':''):outside(S)?farFromTown(S.x,S.z)?districtAt(S.x,S.z):candleFarm(S.x,S.z)?'Candle Farm':near(68,40)<25?'Mirror Tarn':nearestShrine(S).name:neighbourhood(S);
 if($('region').textContent!==district)$('region').textContent=district;
 if(room){
  if(!has(room.id))text=fightingWarden?'Defeat the Vault Warden':'Search for treasure';
  else if(room.id==='crown')text='Return to the casting hall';
  else if(S.z> -4.6)text='Explore the next chamber';
  else text=unlocked()?'Vault open · North of the hall':'Return to the casting hall'
 }else if(S.zone===1&&S.z>6&&Math.abs(S.x)>2.1)text='Pass through the outer arch';
 if(!S.zone&&inCathedral(S.x,S.z)&&S.z< -19&&!active(S,'vigil')&&S.track!=='call'){
  text=S.x< -2?'Crypt ahead to the north · Nave to the south':S.z< -24.5?'Rest at a bed or speak to Brother Lucan':'Read the Book of Names'
 }
 const passengerBox=$('passenger');
 passengerBox.hidden=!!S.zone||!carrying(S);
 if(!passengerBox.hidden){
  passengerBox.querySelector('meter').value=S.strain;
  passengerBox.firstElementChild.textContent='Merren · '+(S.wind?'Catching her breath':S.strain>76?'Ease off the gallop':'Strain '+Math.round(S.strain)+'%');
  if(!building)text=escortGoal(S)
 }
 const t=$('task');if(t.textContent!==text)t.textContent=text;
 const closeFight=inBattle()&&foes.some(e=>e.obj.visible&&e.aggro&&near(e.x,e.z)<6&&sight(e.x,e.z));
 $('hud').classList.toggle('fighting',!!closeFight);
 const a=action(),p=$('prompt');p.hidden=!a;
 p.classList.toggle('steal',!!a?.steal);
 if(a&&p.dataset.action!==a.label){p.dataset.action=a.label;p.innerHTML='<kbd>'+(touch?'Tap':a.input)+'</kbd> '+a.label}
 $('aim').style.background=time<hit?'#ff5745':'#ffefda';
 if(time>noticeUntil)$('dialog').hidden=true
}
function render(){
 if(S.zone===5&&!reduce)for(const p of W.flood)if(p.visible)p.position.y=.26+.028*Math.sin(time*2);
 if(S.zone===4&&!reduce&&!S.brake)W.flywheel.rotation.z=time*.54;
 if(S.zone===3){
  const elapsed=time-bellStart;
  W.bell.rotation.z=reduce||elapsed>4?0:Math.sin(elapsed*8)*.48*Math.exp(-elapsed)
 }
 W.dust.position.y=Math.sin(.46*time)*.3;
 W.dust.position.x=Math.cos(time*.2)+(S.zone>=3?S.x:0);
 if(S.zone>=3)W.dust.position.z=S.z;
 for(const {model,where:p} of W.objects.values())model.visible=(p.x-S.x)**2+(p.z-S.z)**2<24*24;
 animateLight(W,player,time,S.minutes,S.cured);
 fire.draw(cam,time,spellOpen,S.zone,reduce,W.lantern);
 const age=time-ringTime;echo.visible=age<1.3;
 echo.scale.setScalar(.4+age*radius()/1.1);echo.material.opacity=Math.max(0,.93-age*.75);
 if(film)return film(W,cam,view,time);
 renderer.clear();renderer.render(W.scene,cam);renderer.clearDepth();renderer.render(view.scene,view.camera)
}
let nextFrame=0;
function loop(ts){
 if(mode!=='play')return;
 const elapsed=Math.max(0,(ts-last)/1000);last=ts;
 frameCost+=Math.min(.25,elapsed);
 if(++frames>=24){
  const ratio=renderer.getPixelRatio();
  const minWidth=cinematic?Math.min(960,innerWidth):512;
  if(frameCost>1.15&&canvas.width>minWidth+22)renderer.setPixelRatio(Math.max(minWidth/(canvas.width/ratio),ratio*.81));
  frameCost=frames=0;
 }
 // Bound individual movement steps so slow devices cannot skip through walls.
 const interval=Math.min(.29,elapsed),n=Math.max(1,Math.ceil(interval/.035));
 for(let i=0;i<n&&mode==='play';i++){
  const held=Math.min(freeze,interval/n);freeze-=held;
  const dt=interval/n-held;if(dt<=0)continue;
  time+=dt;
  if(advanceDay(worlds[0],S,dt)&&!S.zone&&!outside(S)&&!rite)nightBell();
  updateHero(dt);burn();
  if(growField(S,worlds[0],dt)){syncField();save()}
  holy.update(dt,inBattle(),foes,spellOpen,smiteImpact,S.zone);
  if(S.zone===1||S.zone>=3)combat(dt);
  else if(S.zone===2)updatePassage();
  else overworld(dt);
 }
 if(mode!=='play')return;
 hud();render();nextFrame=requestAnimationFrame(loop)
}
function look(dx,dy){
 if(dx||dy)autoFace=null;
 if(S.riding&&!reduce)rideTurn=clamp(rideTurn+dx*.0007,-.11,.11);
 S.yaw-=dx*(touch?.005:.0027);S.pitch=clamp(S.pitch-dy*(touch?.005:.0027),-1.25,1.23)
}
addEventListener('keydown',e=>{
 if(!e.repeat&&e.code==='KeyO'&&!e.ctrlKey&&!e.metaKey&&mode==='play'&&!S.zone&&!inBattle()){overlook();return}
 if(mode==='overlook'){
  if(!e.repeat&&(e.code==='KeyO'||e.code==='Escape'))returnTown();
  return
 }
 if(mode==='request'||mode==='oath'||mode==='brew'||mode==='ledger'||mode==='names'){
  if(e.code==='Escape'){speakerKey='';run()}
  else if(!e.repeat&&e.code==='KeyE')accept();
  return
 }
 if((mode==='play'||mode==='inventory')&&!e.repeat&&['Digit1','Digit2'].includes(e.code)){
  const potion=e.code==='Digit1'?'red':'blue';
  if(mode==='inventory')selectedItem=potion;
  applyItem(potion);return
 }
 if(e.code==='KeyK'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){
  if(mode==='skills')run();else openSkills();return
 }
 if(e.code==='KeyI'&&!e.repeat){
  if(mode==='inventory')run();else openPack();return
 }
 if(e.code==='KeyJ'&&!e.repeat&&S&&!e.ctrlKey&&!e.metaKey){
  if(mode==='journal')run();else if(mode==='play')panel('journal');return
 }
 if(e.code==='KeyM'&&!e.repeat&&S){
  if(mode==='map')run();else if(mode==='play')panel('map');return
 }
 if(e.code==='Escape'){
 if(mode==='play')panel('pause');else if(['pause','guide','map','journal','inventory','shop','skills'].includes(mode))accept();else if(mode==='restart')title();return
 }
 if(mode!=='play')return;
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(cinematic&&e.code==='KeyV')$('hud').classList.toggle('scenic');
 if(e.code==='KeyG'&&!e.ctrlKey&&!e.metaKey){message(manageObject(carried(S)[0],'drop'),'Belongings',1.9);return}
 if(e.code==='KeyH')mount();if(e.code==='KeyE')use();if(e.code==='KeyQ')useOffhand();if(e.code==='Space')jump();if(e.code==='KeyF')startStrike('key');if(e.code==='KeyR')mend();
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')dodge();
 if(e.code==='KeyP')panel('pause');
 if(e.code==='KeyL'&&document.pointerLockElement!==canvas)capture(true);

});
addEventListener('keyup',e=>{
 keys.delete(e.code);
 if(e.code==='KeyQ'){stopFire('key');if(guarding==='key')releaseGuard()}
 if(e.code==='KeyF')endStrike('key')
});
addEventListener('blur',()=>{if(mode==='play')panel('pause')});
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===canvas){
  if(mode!=='play'){releaseMouse();return}
  edgeTurn=0;mouseLocked=true;mouseHelp.hidden=true;clickToCapture=false;
  drag=null;stopFire(mainInput('canvas'));if(charge?.input==='canvas')charge=null
 }else{
  const lost=mouseLocked;mouseLocked=false;
  if(lost&&mode==='play')panel('pause');
  else showMouseHelp()
 }
});
document.addEventListener('pointerlockerror',showMouseHelp);
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='play'||document.pointerLockElement)return;
 if(e.button!==0)return;
 const recover=clickToCapture&&e.pointerType!=='touch';
 edgeTurn=0;
 if(!touch&&!recover)startStrike('canvas');
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0,recover};
 canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const {recover,travel}=drag;drag=null;
 if(recover){
  if(travel<5)capture(true)
 }else if(!touch)endStrike('canvas')
});
canvas.addEventListener('pointercancel',e=>{
 if(e.pointerType==='mouse'){stopFire('mouse');stopFire(mainInput('mouse'))}
 if(drag?.id===e.pointerId){drag=null;stopFire(mainInput('canvas'));if(charge?.input==='canvas')charge=null}
});
document.addEventListener('mousedown',e=>{
 if(mode!=='play')return;
 const locked=document.pointerLockElement===canvas;
 if(e.button===0&&locked)startStrike('mouse');
 if(e.button===2&&(locked||e.target===canvas))useOffhand('mouse')
});
document.addEventListener('mouseup',e=>{if(e.button===0)endStrike('mouse');if(e.button===2)stopFire('mouse');if(e.button===2&&guarding==='mouse')releaseGuard()});
canvas.oncontextmenu=e=>e.preventDefault();
// Some embedded browsers won't lock at all. Keep mouse look usable there,
// with horizontal edge turning so the cursor never limits a full turn.
canvas.addEventListener('mouseleave',()=>{edgeTurn=0});
document.addEventListener('mousemove',e=>{
 if(mode!=='play')return;
 if(document.pointerLockElement===canvas){look(e.movementX,e.movementY);return}
 edgeTurn=0;
 if(touch||drag||e.target!==canvas)return;
 look(clamp(e.movementX,-100,100),clamp(e.movementY,-100,100));
 edgeTurn=e.clientX<10?-1:e.clientX>innerWidth-10?1:0
});
const stick=$('stick');
function joystickMove(e){
 const b=stick.getBoundingClientRect();let x=(e.clientX-b.left-52)/42,z=(e.clientY-b.top-52)/42,k=Math.max(1,Math.hypot(x,z));
 walkX=x/k;walkZ=z/k;stick.firstElementChild.style.transform='translate('+walkX*31+'px,'+walkZ*31+'px)'
}
stick.onpointerdown=e=>{joystick=e.pointerId;stick.setPointerCapture(joystick);joystickMove(e)};
stick.onpointercancel=stick.onpointerup=e=>{joystick=null;walkX=walkZ=0;stick.firstElementChild.style.transform=''};
document.addEventListener('pointermove',e=>{
 if(mode!=='play')return;
 if(joystick===e.pointerId)joystickMove(e);
 if(drag?.id===e.pointerId&&!document.pointerLockElement){
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.travel+=Math.abs(dx)+Math.abs(dy);
 if(drag.travel>=5&&charge?.input==='canvas'&&chargeLevel()<.3)charge=null;
 look(dx,dy);drag.x=e.clientX;drag.y=e.clientY
 }
});
$('audio').onclick=()=>{
 muted=!muted;if(!muted)soundStart();if(bus)bus.gain.value=muted?0:.44;
 $('audio').firstElementChild.firstElementChild.setAttribute('href',muted?'#mute':'#sound');if(!muted)chime()
};
$('fullBtn').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})};
if(!document.fullscreenEnabled)$('fullBtn').hidden=true;
$('begin').onclick=()=>begin();$('guide').onclick=()=>panel('guide');$('fresh').onclick=()=>panel('restart');
$('ok').onclick=accept;$('back').onclick=()=>{if(mode==='request'||mode==='brew'||mode==='oath'){speakerKey='';run()}else title()};
$('chart').onclick=()=>panel('map');$('prompt').onclick=use;$('mend').onclick=mend;$('stop').onclick=()=>panel('pause');$('mount').onclick=mount;
$('dodge').onpointerdown=e=>{
 if(!S.riding)return dodge();
 $('dodge').setPointerCapture(e.pointerId);galloping=true
};
$('dodge').onpointerup=$('dodge').onpointercancel=$('dodge').onlostpointercapture=()=>{galloping=false};
const strikeButton=$('hit');
strikeButton.onpointerdown=e=>{
 strikeButton.setPointerCapture(e.pointerId);startStrike(e.pointerId)
};
strikeButton.onpointerup=e=>endStrike(e.pointerId);
strikeButton.onpointercancel=strikeButton.onlostpointercapture=e=>{
 stopFire(mainInput(e.pointerId));
 if(charge?.input===e.pointerId)charge=null
};
const offButton=$('toll');
offButton.onpointerdown=e=>{
 if(S.offhand==='shield'||S.offhand==='fire'){offButton.setPointerCapture(e.pointerId);useOffhand('touch')}
};
offButton.onpointerup=offButton.onlostpointercapture=offButton.onpointercancel=()=>{stopFire('touch');if(guarding==='touch')releaseGuard()};
offButton.onclick=()=>{if(S.offhand!=='shield'&&S.offhand!=='fire')useOffhand()};
addEventListener('resize',resize);addEventListener('pagehide',()=>{stopFire();if(mode==='play')save()});
for(let i=0;i<48;i++){
 let len=i%6===0?46:i%2===0?39:34;
 if(i===0||i===24)continue;
 $('rays').insertAdjacentHTML('beforeend','<path d="M0 -29V-'+len+'" transform="rotate('+7.5*i+')" />')
}
for(let i=0;i<42;i++){let el=document.createElement('i');el.style.cssText='left:'+Math.random()*97+'%;animation-delay:-'+Math.random()*15+'s;animation-duration:'+(5+Math.random()*10)+'s';$('ash').append(el)}
title();
$("begin").disabled=false;
