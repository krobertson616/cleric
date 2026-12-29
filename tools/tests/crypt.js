init();mode='play';muted=true;S=fresh();S.x=1.6;S.z=5.93;S.minutes=1040;time=6;rebuild();
const tick=()=>{for(let n=0;n<12;n++){time+=.05;advanceDay(worlds[0],S,.05);walkTown(worlds[0],S,.05)}};
function go(x,z){
 const n=Math.ceil(near(x,z)/.077),a=(x-S.x)/n,b=(z-S.z)/n;
 for(let i=0;i<n;i++){slide(S,a,b);updateJump(.024)}
 assert(near(x,z)<.012,'blocked to '+[x,z]+' at '+[S.x,S.z,feet])
}
function key(k){assert.equal(action()?.key?.name||action()?.key?.key||action()?.key,k,'at '+S.x+','+S.z+' '+action()?.label)}
function reload(){save();S=load();assert(S);rebuild();hud()}
key('call');use();assert.equal(mode,'request');accept();assert(active(S,'call'));
go(0,5.93);go(0,-5.9);
delete S.deepKills;delete S.deepLoot;delete S.passage;delete S.tolled;reload();
use();tick();go(0,-14.19);go(-3.8,-14.19);go(-3.8,-24.46);key('vigil');
speakerKey='vigil';resolveRequest();assert(active(S,'vigil'));
go(-3.8,-28.6);key('crypt');use();assert.equal(S.zone,2);assert(!inBattle());hud();
go(0,.05);go(-1,-.85);key('Brother Alden');use();assert(S.heardAlden);go(0,.05);
for(const [i,p] of priests.entries()){
 const side=Math.sign(p.x);
 go(0,p.z);go(side*3.43,p.z);
 assert.equal(action()?.key?.memorial,i);
 use();use();assert.equal(S.votives.length,i+1);reload();assert(W.votives[i].visible);
 go(0,p.z)
}
go(0,-11);go(3.68,-11);go(3.68,-13.5);key('stone');assert(!open(3.45,-15.26));assert(!mapBody().includes("Catacombs"));use();assert(mapBody().includes("Catacombs"));time+=1.5;updatePassage();assert(open(3.45,-15.26));reload();go(3.45,-20.7);key('deep');use();assert.equal(S.zone,3);hud();assert(inBattle());assert(!action());
assert.equal(S.fieldKills.length+S.kills.length,0);S.contracts.graves='active';S.blessed=true;
for(const e of foes)assert(open(e.x,e.z),'enemy blocked '+e.id);
assert(!open(0,-26));assert(!sight(0,-40));assert.equal(foes.length,20);
combat(.02);go(0,8);combat(.02);assert(foes[0].intent);time+=.71;combat(.02);assert(S.hp<maxHP());hurtFoe(foes[0],10);assert.equal(S.deepKills.length,1);
time+=2;damage(200);assert.equal(mode,'death');accept();assert.equal(S.zone,3);assert.equal(S.hp,maxHP());assert(!foes[0].obj.visible);assert.equal(S.z,15);go(0,-3);ring();assert(!lure);assert(mapBody().includes('Skull Vault'));
for(const e of foes.slice(1,16))hurtFoe(e,20);
function chest(i){
 assert.equal(action()?.key?.cache,i,'chest '+i+' got '+action()?.label);
 const g=S.gold;use();assert(S.gold>g);const result=S.gold;
 openCache(i);assert.equal(S.gold,result);reload();assert(!W.treasure[i].visible)
}
go(4.8,-7.2);chest(0);go(0,-4);
for(const side of [-1,1]){
 go(0,-2.75);go(6*side,-2.75);go(6*side,-4);go(18*side,-4);go(18*side,14.6);chest(side<0?1:2);
 go(18*side,-22.6);chest(side<0?3:4);
 go(18*side,-20);go(7*side,-20);go(7*side,-18.8);go(1.5*side,-18.8);
 if(side<0){go(0,-18.8);key('choir');use();assert(!S.tolled);go(0,-4)}
}
for(const e of foes.slice(16,19))hurtFoe(e,20);
go(1.52,-20);key('choir');use();assert(S.tolled);assert.equal(S.hp,maxHP());reload();assert(open(0,-26));go(1.52,-22);go(0,-22);go(0,-46.4);
use();assert(!S.gear.includes('knell'));go(0,-37);const boss=foes[prelate];hurtFoe(boss,22);combat(.02);assert(boss.intent);const hp=S.hp;
time=boss.intent.release+.02;combat(.02);assert(S.hp<hp);assert(boss.intent.echo);hud();go(4,-37);time=boss.intent.release+.02;combat(.02);assert.equal(S.hp,hp-26);
hurtFoe(boss,20);assert(!boss.obj.visible);assert.equal(S.deepKills.length,20);
go(0,-46.4);chest(5);assert(inventoryPage(S,'knell').includes('Hollow Chime'));assert(useItem(S,'knell').ok);assert.equal(attributes().damage,2);assert.equal(maxGrace(),4);reload();
assert.equal(S.fieldKills.length+S.kills.length+S.loot.length,0);assert.equal(S.deepLoot.length,6);assert(foes.every(e=>!e.obj.visible));console.log('XP',rank(S).xp,'gold',S.gold);
go(0,-23);go(1.44,-23);go(1.44,-17);go(0,-17);go(0,16);key('ascend');use();assert.equal(S.zone,2);go(3.45,-11);go(0,-11);go(0,5.41);key('cloister');use();assert.equal(S.zone,0);go(-3.8,-24.46);key('vigil');assert(ready(S,'vigil'));speakerKey='vigil';resolveRequest();assert(done(S,'vigil'));
go(-3.8,-15.62);go(-1.29,-15.62);go(-1.29,-16.55);key('answer');use();reload();assert(ready(S,'call'));key('altar');
go(-1.29,-14.19);go(0,-14.19);go(0,-5.9);go(0,5.93);
go(1.6,5.93);key('call');use();accept();assert(done(S,'call'));reload();assert(done(S,'call'));
go(0,5.93);go(0,-14.19);go(3,-14.19);go(3,-16.55);S.gate=true;key('down');use();assert.equal(S.zone,1);combat(.02);assert(foes.every(e=>e.obj.visible));assert(!S.shell);console.log('All route, inventory, combat and save checks passed');
