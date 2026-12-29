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
