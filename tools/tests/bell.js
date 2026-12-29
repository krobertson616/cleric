init();mode='play';muted=true;time=4;
function reload(){save();S=load();assert(S);rebuild()}
function stands(x,z,yaw=0){S.x=x;S.z=z;S.yaw=yaw;rebuild()}
function speak(){
 stands(1.6,5.93);
 assert.equal(action()?.key.key,'call');use();assert.equal(mode,'request');accept()
}
function advance(n){for(let i=0;i<n;i++){time+=.05;advanceDay(W,S,.05);walkTown(W,S,.05)}}
function answer(){
 stands(-1,-15.93);assert.equal(action()?.key,'answer');
 stands(0,-16.58);assert.equal(action()?.key,'answer');use();reload();
 assert(ready(S,'call'));assert(W.lampsOfMercy.every(({glow})=>glow.material.color.getHex()===0xffa72e));
 if(S.minutes%1440>1200){
  stands(2.6,-6.22,PI);assert.equal(action()?.key,'bed');use()
 }
 const gold=S.gold,xp=rank(S).xp;
 speak();assert(done(S,'call'));reload();
 assert.equal(S.gold,gold+65);assert.equal(rank(S).xp,xp+85);
 speakerKey='call';resolveRequest();assert.equal(S.gold,gold+65);
 advance(9100);assert(W.residents.every(r=>r.state==='sleeping'));
 assert(!W.folk.some(f=>f.mist?.visible));reload();assert(done(S,'call'));
 travel(2,0,5,0,'');travel(0,-3.84,-28,PI,'');assert(S.recalled);
}
S=fresh();rebuild();speak();assert(active(S,'call'));assert(!S.met);
stands(2.65,-6.11,PI);assert.equal(action()?.key,'watch');use();
const called=()=>W.residents.filter(r=>r.state==='called');
assert.equal(called().length,2);assert.equal(S.minutes,1320);
assert.match(nightTask(goal(),null),/blue light/);
advance(60);const pos=called().map(r=>r.body.position.toArray());reload();
assert.deepEqual(called().map(r=>r.body.position.toArray()),pos);
const visited=new Set();
for(let i=0;i<2100;i++){
 advance(1);
 for(const r of called()){
  const {x,y,z}=r.body.position;
  if(z< -27)visited.add(r.name);
  if(z< -7.65)assert.equal(y,dais);
 }
}
assert.equal(visited.size,2);assert(W.residents.every(r=>r.state==='sleeping'));
untilMorning(W,S);advance(8700);
advance(1);assert.equal(called().length,2);
for(let i=0;i<1000;i++){
 advance(1);
 const r=called().find(v=>v.body.position.z<1&&v.name==='Edric');
 if(!r)continue;
 const p=r.body.position;stands(p.x,p.z+.64);assert.equal(action()?.key.walker?.name,'Edric');
 use();assert.deepEqual(S.woken,['Edric']);reload();assert.equal(called().length,1);break
}
assert.equal(S.woken.length,1);untilMorning(W,S);
travel(2,0,5,0,'');stands(-1,-.85);use();assert(S.heardAlden);
travel(0,-3.84,-28,PI,'');S.deepKills.push(prelate);answer();
console.log('Night procession, waking, altar, persistent reward and restored routines passed');
// Older saves may already have left by wagon and cleared the Black Nave.
const old={...fresh(),won:true,cured:true,deepKills:[prelate],deepLoot:[5],tolled:true,passage:true};
for(const k of ['recalled','woken','callNight'])delete old[k];
localStorage.setItem(name,JSON.stringify(old));S=load();assert(S);rebuild();
assert(!S.contracts.call);speak();assert(!ready(S,'call'));assert(!calling(S));answer();
console.log('Existing wagon and Prelate save can finish without another boss kill or chest');
