init();muted=true;mode='play';time=5;S=fresh();rebuild();
function go(x,z){
 const n=Math.ceil(near(x,z)/.07),dx=(x-S.x)/n,dz=(z-S.z)/n;
 for(let i=0;i<n;i++){slide(S,dx,dz);updateJump(.025)}
 assert(near(x,z)<.01,'Blocked going to '+[x,z]+' from '+[S.x,S.z])
}
function useHere(k){
 const a=action();assert.equal(a?.key?.key??a?.key?.cache??a?.key,k,'At '+[S.x,S.z]+' got '+a?.label);use()
}
function reload(){save();S=load();assert(S);rebuild();hud()}
function hester(){
 const {x,z}=W.givers.find(g=>g.key==='press').body.position;
 Object.assign(S,{x,z:z-.93,yaw:PI});useHere('press');assert.equal(mode,'request');accept()
}
function enter(){
 Object.assign(S,{x:-11,z:101.2,yaw:PI});
 assert.equal(action()?.key?.door?.title,'Barley Mill');use();
 for(let i=0;i<14;i++){time+=.05;advanceDay(W,S,.05);walkTown(W,S,.05)}
 go(-11,106.24);useHere('millHatch');assert.equal(S.zone,4);
 assert(mapBody().includes('Wheel Pit'));assert(!open(0,-10));
}
function vault(){
 go(0,-21.6);useHere('names');assert.equal(mode,'play');
 for(const i of vaultGuards)hurtFoe(foes[i],50);
 useHere('names');assert.equal(mode,'names');accept();assert(!S.imprint);useHere('names')
}
function leave(){
 go(0,16);useHere('millExit');assert.equal(buildingAt(S.x,S.z)?.title,'Barley Mill');
 assert(open(S.x,S.z));assert(!S.zone)
}
const old={...S};for(const k of ['imprint','brake','pressKills','pressLoot'])delete old[k];
localStorage.setItem(name,JSON.stringify(old));S=load();rebuild();
assert(!S.brake&&!S.imprint&&!S.pressLoot.length&&!S.pressKills.length);
hester();assert(active(S,'press'));enter();
go(0,9);go(3,9);useHere(0);go(0,9);go(0,1);
const wax=foes[1],hp=S.hp;
combat(.01);assert(wax.intent?.pulse&&wax.obj.warning.visible);
time+=1.25;combat(.01);assert.equal(S.hp,hp-wax.stats.damage);assert(!wax.obj.warning.visible);
time+=2;combat(.01);assert(wax.intent?.pulse);go(0,-2);time+=1.25;combat(.01);assert.equal(S.hp,hp-wax.stats.damage);
time+=2;combat(.01);assert(wax.intent&&!wax.intent.pulse);hurtFoe(wax,50);
assert.equal(S.pressKills.length,1);assert(!S.deepKills.length&&!S.kills.length);reload();
go(0,-4);go(14,-4);go(14,-1);go(18,-1);useHere('brake');
reload();assert(S.brake&&open(0,-10));assert(!foes[1].obj.visible);
go(18,14.42);useHere(1);go(18,-1);go(14,-1);go(14,-6);go(18,-6);go(18,-22.4);useHere(2);
go(18,-6);go(14,-6);go(14,-4);go(0,-4);vault();
chooseNames('cast');assert(ready(S,'press'));reload();assert(!W.tablets.visible);
go(-3.42,-21.6);useHere(3);go(0,-21.6);
time+=2;damage(999);assert.equal(mode,'death');accept();
assert.equal(S.zone,4);assert(S.brake&&S.imprint==='cast'&&S.pressLoot.length===4);
assert(foes.every(e=>e.obj.visible===!S.pressKills.includes(e.id)));
assert.equal(S.pressKills.length,3);assert(!S.deepLoot.length&&!S.loot.length);
leave();const xp=rank(S).xp;hester();assert.equal(rank(S).xp,xp+90);assert(done(S,'press'));reload();
assert(W.waxCast.visible&&!W.waxVigil.visible);const before=attributes();
for(const id of ['tapers','signet','apron'])assert(useItem(S,id).ok);
reload();assert.equal(attributes().guard,before.guard+4);assert.equal(attributes().grace,before.grace+1);
assert.equal(attributes().hp,before.hp+25);
assert(inventoryPage(S,'apron').includes('Millwright'));
const paid=S.gold;talk('press');assert.equal(S.gold,paid);assert.equal(S.gear.filter(k=>k==='tapers').length,1);
S=fresh();rebuild();enter();go(0,12);go(18,12);go(18,-1);useHere('brake');
go(14,-1);go(14,-4);go(0,-4);vault();chooseNames('ash');reload();assert(!S.contracts.press);
leave();hester();assert(ready(S,'press'));hester();reload();assert(done(S,'press')&&S.imprint==='ash');
 assert(W.waxVigil.visible&&!W.waxCast.visible);
console.log('Tithe Press • old save, six rooms, ring and safe center, brake, both endings, death, loot and quest order passed');
