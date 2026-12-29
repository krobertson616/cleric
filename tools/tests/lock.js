init();mode='play';muted=true;time=6;S=fresh();rebuild();
function walk(x,z){
 const steps=Math.ceil(near(x,z)/.09),dx=(x-S.x)/steps,dz=(z-S.z)/steps;
 for(let i=0;i<steps;i++){slide(S,dx,dz);updateJump(.025)}
 assert(near(x,z)<.01,'Blocked to '+[x,z]+' at '+[S.x,S.z])
}
function atKey(k){
 const a=action();assert.equal(a?.key?.key??a?.key?.cache??a?.key,k,'At '+[S.x,S.z]+' got '+a?.label);use()
}
function reload(){save();S=load();assert(S);rebuild();hud()}
function linn(){
 const {x,z}=W.givers.find(g=>g.key==='lock').body.position;
 Object.assign(S,{x,z:z-.79,yaw:PI});atKey('lock');assert.equal(mode,'request');accept()
}
function enter(){
 Object.assign(S,{x:120,z:1.2,yaw:-PI/2});
 walk(125.32,1.2);walk(125.32,0);atKey('lockDoor');assert.equal(S.zone,5);
 assert(mapBody().includes('Flooded'));assert(!open(0,-9));
 for(const e of foes)assert(open(e.x,e.z),'spawn '+e.id+' blocked');
}
const old={...S};for(const k of ['lockKills','lockLoot','flowWest','unbound'])delete old[k];
localStorage.setItem(name,JSON.stringify(old));S=load();rebuild();
assert(!worlds[5]&&!S.unbound&&!S.flowWest&&!S.lockLoot.length&&!S.lockKills.length);
linn();assert(active(S,'lock'));enter();reload();
assert(W.flood[1].visible&&!W.flood[0].visible&&S.zone===5);
walk(3.4,19);atKey(0);walk(0,19);walk(0,2);
atKey('wheel');reload();assert(S.flowWest&&W.flood[0].visible);assert(wet(S,-20,2)&&!wet(S,20,2));
walk(3,2);walk(3,5);
const pike=foes[2],hp=S.hp;
combat(.01);assert(pike.intent?.lane&&pike.obj.warning.visible);assert(inLanes(pike.intent,3,5));
walk(4,5);time+=1;combat(.01);assert.equal(S.hp,hp);assert(!pike.obj.warning.visible);
time+=2;combat(.01);assert(pike.intent?.lane);time+=1;combat(.01);assert.equal(S.hp,hp-pike.stats.damage);
hurtFoe(pike,99);assert(!pike.obj.warning.visible);
walk(3,0);walk(20,0);walk(20,-17);walk(23.45,-17);atKey(2);walk(20,-17);
assert(useItem(S,'tidecoat').ok);assert.equal(attributes().hp,110);
walk(20,-18);walk(5,-18);walk(5,-21.25);atKey(3);assert(!S.lockLoot.includes(3));
walk(0,-22);atKey('cutRope');assert(!S.unbound);reload();assert(!foes[2].obj.visible);
const boss=foes[keeper],before=S.hp;
time+=2;combat(.01);assert(boss.intent?.cross&&boss.obj.warning.visible);
walk(1,-21);time+=1.32;combat(.01);assert.equal(S.hp,before);
hurtFoe(boss,28);time+=2;combat(.01);assert(boss.intent?.cross);
walk(2,-20);time+=1.32;combat(.01);assert(boss.intent?.second);
assert(inLanes(boss.intent,S.x,S.z));walk(3,-21);time+=1;combat(.01);
assert.equal(S.hp,before);assert(!boss.intent);time+=2;combat(.01);
time+=1.32;combat(.01);assert.equal(S.hp,before-boss.stats.damage+attributes().guard);
hurtFoe(boss,99);assert(!boss.obj.warning.visible);
walk(5,-21.25);atKey(3);assert(useItem(S,'saltglass').ok);assert.equal(attributes().hp,95);
walk(0,-22);atKey('cutRope');reload();
assert(ready(S,'lock')&&open(0,-9)&&!W.cord.visible&&!W.flood.some(p=>p.visible));
walk(0,-18);walk(-20,-18);walk(-22.5,-22.4);atKey(1);
assert(useItem(S,'sounder').ok);assert.equal(attributes().range,10.6);
walk(-20,-18);walk(-20,0);walk(-3,0);walk(-3,2);walk(0,2);
time+=2;damage(999);assert.equal(mode,'death');accept();assert(S.zone===5&&S.unbound&&S.lockLoot.length===4);
assert(!S.deepLoot.length&&!S.pressKills.length);walk(0,21.2);atKey('landfall');assert(!S.zone&&open(S.x,S.z));
assert(!W.saltLight.visible);const xp=rank(S).xp;linn();reload();assert.equal(rank(S).xp,xp+115);
assert(useItem(S,'reedknot').ok);S.grace=0;perfectDodge();perfectDodge();assert.equal(S.grace,1);
assert.equal(S.gear.filter(id=>id==='reedknot').length,1);
console.log('Salt Lock save size '+localStorage.getItem(name).length+' characters');
// Find the tower before ever visiting Reedcross. No oath, no journal entry.
S=fresh();rebuild();enter();walk(0,2);walk(-3,2);walk(-3,0);walk(-20,0);
walk(-20,-18);walk(-4,-18);walk(0,-22);hurtFoe(foes[keeper],90);atKey('cutRope');reload();
assert(!S.contracts.lock&&S.unbound&&!S.wardens);
walk(0,-2);walk(2,-2);walk(2,2);walk(0,2);walk(0,21);atKey('landfall');
linn();reload();assert(ready(S,'lock'));const pay=S.gold;linn();reload();talk('lock');
assert(done(S,'lock')&&S.gold===pay+84&&!S.wardens);
S=fresh();S.imprint='ash';S.rescue='home';rebuild();linn();
assert(journal(S,firstGrave,questIcons,icon('bell')).includes('ferry token'));
S.imprint='cast';
const testimony=journal(S,firstGrave,questIcons,icon('bell'));
assert(testimony.includes('Hester')&&testimony.includes('Merren'));
console.log('Salt Lock • both channels, shortcut, early discovery, pike, rotating cross, seal, saves and rewards passed');
