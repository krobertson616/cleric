init();mode='play';muted=true;S=fresh();time=5;rebuild();
const tick=(n=12)=>{for(let i=0;i<n;i++){time+=.05;advanceDay(W,S,.05);walkTown(W,S,.05)}};
function start(x,z,yaw=0){Object.assign(S,{x,z,yaw});rebuild()}
function go(x,z){
 const n=Math.ceil(near(x,z)/.073),dx=(x-S.x)/n,dz=(z-S.z)/n;
 for(let i=0;i<n;i++){slide(S,dx,dz);updateJump(.025)}
 assert(near(x,z)<.01,'Blocked toward '+[x,z]+' at '+[S.x,S.z,feet])
}
function key(k){const a=action();assert.equal(a?.key?.key??a?.key,k,'At '+[S.x,S.z]+' got '+a?.label)}
function useAt(k){key(k);use()}
function reload(){save();S=load();assert(S);rebuild();hud()}
function talkTo(k){
 const {x,z}=W.givers.find(g=>g.key===k).body.position;
 start(x,z-.9,PI);useAt(k);assert.equal(mode,'request');accept();reload()
}
start(8,40,PI);mount();assert(S.riding);go(8,49);go(15,61);go(15,76);go(8,90);go(8,96);
mount();assert(!S.riding);key('shrine');use();assert(!S.shrines.includes(2));
for(const e of remaining(2))hurtFoe(e,100);
for(const b of W.doors.filter(d=>d.z>95&&d.z<130)){
 start(b.x,b.z-1.63,PI);
 assert.equal(action()?.key?.door?.title,b.title,b.title+' entrance '+action()?.label);
 use();tick();go(b.x,b.z+1.64);assert.equal(buildingAt(S.x,S.z).title,b.title);
 assert.equal(ground(S.x,S.z),4);
 go(b.x,b.z-1.67)
}
talkTo('wick');assert(active(S,'wick'));start(8,96);useAt('shrine');assert(S.ember>0);
overworld(15);assert.equal(S.ember,0);useAt('shrine');
function carry(x,z){
 const distance=near(x,z);go(x,z);overworld(distance/2.9);assert(S.ember>0,'Flame expired en route')
}
for(const i of [0,1,2]){
 if(i===1)carry(8,94.75);
 if(i===2){carry(10,95);carry(10,100);carry(8,101);carry(8,108.68)}
 const [x,z]=lanterns[i];carry(x,z-1.32);S.yaw=PI;assert.equal(action()?.key?.lamp,i);use();reload();
 assert(W.wickLights[i].visible)
}
assert(ready(S,'wick'));assert(!S.ember);talkTo('wick');assert(done(S,'wick'));
assert(useItem(S,'sunwick').ok);assert.equal(attributes().ring,1.4);
talkTo('wax');const lot=S.lot;
start(25,91.4);useAt('waxHive');reload();assert(S.comb);assert.equal(S.lot,lot);
start(-9,92.7);useAt('waxCart');assert(S.thread);
start(8,110.53,PI);go(8,114.42);go(8.77,114.42);useAt('ledger');assert.equal(mode,'ledger');
holdLot((lot+1)%4);assert(!S.detained);holdLot(lot);assert(S.detained);reload();
talkTo('wax');assert(done(S,'wax'));
const before=attributes();assert(useItem(S,'honeycomb').ok);reload();
assert.equal(attributes().mend,before.mend+12);assert.equal(attributes().guard,before.guard+1);
assert(inventoryPage(S,'sunwick').includes('Honeycomb Heart'));
start(8,96);tick(8400);assert(W.residents.filter(r=>r.home.z>95).every(r=>r.state==='sleeping'&&r.bed.room.visible&&r.bed.room.position.y>=4));
untilMorning(W,S);reload();
for(const r of W.residents.filter(r=>r.home.z>95))assert.equal(r.body.position.y,elevation(r.home.x,r.home.z));
assert.equal(S.lamps.length,3);assert(S.detained);
console.log('Candle Farm • horseback route, five entrances, two contracts, lamps, shipping book, gear and beds passed');
