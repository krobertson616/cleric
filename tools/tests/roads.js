init();mode='play';muted=true;time=7;S=fresh();rebuild();

function place(x,z,riding=false){Object.assign(S,{x,z,riding,yaw:PI});rebuild()}
function go(x,z){
 const d=near(x,z),n=Math.ceil(d/.16),dx=(x-S.x)/n,dz=(z-S.z)/n;
 for(let i=0;i<n;i++){slide(S,dx,dz);updateJump(.016)}
 assert(near(x,z)<.01,'Blocked on road to '+[x,z]+' at '+[S.x,S.z]);return d
}
function reload(){save();S=load();assert(S);rebuild();hud()}
function talkToBrynn(){
 const {x,z}=W.givers.find(g=>g.key==='signals').body.position;
 place(x,z-.92);assert.equal(action()?.key?.key,'signals');use();accept()
}
assert(!open(745,0)&&!open(0,553));
for(const road of ways){
 place(...road[0],true);let d=0;
 for(const [x,z] of road.slice(1)){
  d+=go(x,z);updateCamera(true);animateLight(W,player,time,S.minutes);
  assert(Number.isFinite(player.y)&&W.forestPool.length<1600)
 }
 console.log('Ride to '+road.at(-1)+' measured '+Math.round(d)+' m');
 reload();assert(S.riding&&near(...road.at(-1))<.01)
}
// Follow the southern branch with the actual acceleration and gallop controls.
// Drive an ideal line. No detours, menus or combat stops count toward this time.
place(10,98,true);
const depart=time;
keys.add('KeyW');keys.add('ShiftLeft');
let travelDistance=0;
for(const [x,z] of ways[1]){
 while(near(x,z)>.33){
  S.yaw=Math.atan2(S.x-x,S.z-z);
  const a=S.x,b=S.z;
  time+=1/60;updateHero(1/60);travelDistance+=Math.hypot(S.x-a,S.z-b);
  assert(time-depart<90,'Ride blocked at '+[S.x,S.z])
 }
}
clearKeys();assert(reedcross(S.x,S.z));reload();
assert(S.riding&&reedcross(S.x,S.z));
console.log('Candle Farm to Reedcross • scripted gallop '+travelDistance.toFixed(1)+' m in '+(time-depart).toFixed(1)+' simulated seconds');
place(565,300);panel('map');assert(mapBody().includes('Reedcross'));run();
for(const d of W.doors.filter(b=>b.z>270)){
 place(d.x,d.z-1.56);assert.equal(action()?.key?.door?.title,d.title);use();
 for(let j=0;j<12;j++){time+=.05;advanceDay(W,S,.05);walkTown(W,S,.05)}
 go(d.x,d.z+1.6);assert.equal(buildingAt(S.x,S.z).title,d.title);reload();
 assert.equal(ground(S.x,S.z),12);go(d.x,d.z-1.6)
}
talkToBrynn();assert(active(S,'signals'));
for(const [i,[label,x,z]] of posts.entries()){
 place(x,z+5.13,true);assert.equal(action()?.key?.postId,i);use();
 if(i>=4){
  assert(!S.signals.includes(i-4));assert.equal(remaining(i).length,3);
  for(const e of remaining(i)){assert(open(e.x,e.z),'blocked guard '+e.id);hurtFoe(e,100)}
  use()
 }
 reload();assert(W.roadFires[i].visible,label);
 const before=S.gold;use();assert.equal(S.gold,before)
}
assert(ready(S,'signals'));talkToBrynn();reload();assert(done(S,'signals'));
assert.equal(S.fieldKills.length,6);assert.equal(S.outposts.length,4);
console.log('Outer routes, 4 inns and homes, waystones, 6 sentries, Brynn and riding saves passed');
// Simulate a pre-faction character who has already helped Brynn.
const previous={...S};for(const key of ['wardens','rescue','rationDay','strain','wind'])delete previous[key];
localStorage.setItem(name,JSON.stringify(previous));S=load();rebuild();assert(!S.wardens);
function visit(k){
 const {x,z}=W.givers.find(g=>g.key===k).body.position;
 place(x,z-.82);assert.equal(action()?.key?.key,k);use()
}
assert(journal(S,firstGrave,questIcons,icon('bell')).includes('Road Wardens · Invitation'));
visit('escort');assert(!S.contracts.escort);assert.equal(mode,'play');
visit('signals');assert.equal(mode,'oath');$('back').onclick();assert(!S.wardens);reload();
visit('signals');accept();reload();assert(S.wardens&&W.wardenPennant.visible);assert(useItem(S,'watchpin').ok);
visit('signals');assert.equal(mode,'play');assert.equal(S.gear.filter(k=>k==='watchpin').length,1);
const enlisted=journal(S,firstGrave,questIcons,icon('bell'));
assert(enlisted.includes('Road Wardens · Waykeeper')&&!enlisted.includes('Invitation')&&!enlisted.includes('wish to join'));
const hpBefore=S.potions.red;
function resupply(i){
 const [,x,z]=posts[i];place(x,z+5.2);assert.equal(action()?.key?.postId,i);use();reload()
}
resupply(4);resupply(5);assert.equal(S.potions.red,hpBefore+1);
// Guard a blow facing the attacker. The pin stacks with ordinary parry stamina.
S.hp=55;S.offhand='shield';S.yaw=0;stamina=48;guarding=true;guardAt=time;
assert(defend({x:S.x,z:S.z-2,obj:{visible:false}}));assert.equal(S.hp,63);assert.equal(stamina,72);releaseGuard();
visit('escort');assert.equal(mode,'request');accept();reload();
assert(active(S,'escort')&&W.patient.visible);
place(240,46,true);assert.equal(action()?.key,'passenger');use();assert(!carrying(S));
assert.equal(remaining(6).length,3);
for(const e of remaining(6)){assert(open(e.x,e.z));hurtFoe(e,100)}
mount();use();assert(!carrying(S));mount();use();assert(carrying(S));reload();
assert(!W.patient.visible&&carrying(S)&&S.riding);
let stopped=false;
function ride(x,z){
 const start=time;
 while(near(x,z)>.35){
  S.yaw=Math.atan2(S.x-x,S.z-z);time+=1/60;updateHero(1/60);
  if(S.wind)stopped=true;
  assert(time-start<22,'blocked at '+[S.x,S.z])
 }
}
keys.add('KeyW');keys.add('ShiftLeft');ride(238,49);ride(285,61);ride(312,98);
clearKeys();assert(S.strain>40);const savedStrain=S.strain;reload();
assert.equal(S.strain,savedStrain);assert.equal(S.rescue,'riding');
keys.add('KeyW');keys.add('ShiftLeft');
for(const point of ways[0].slice(7))ride(...point);
ride(...landing);clearKeys();
assert(stopped);assert.equal(action()?.key,'unload');use();reload();assert(!S.riding&&W.innGuest.visible&&ready(S,'escort'));
visit('escort');const pay=S.gold;accept();reload();assert(done(S,'escort'));assert.equal(S.gold,pay+70);
visit('escort');assert.equal(S.gold,pay+70);assert(useItem(S,'outrider').ok);assert.equal(attributes().drain,3);
const p=S.potions.blue;S.minutes+=1440;resupply(5);resupply(4);assert.equal(S.potions.blue,p+1);
assert(journal(S,firstGrave,questIcons,icon('bell')).includes('Outrider'));
console.log('Wardens • invitation, oath, daily rations, parry, rescue, mid-ride save, promotion and pay passed');
