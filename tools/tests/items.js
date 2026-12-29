init();mode='play';muted=true;time=7;S=fresh();rebuild();
function aimAt(id,x,z){
 const {model,item}=W.objects.get(id);
 const p=model.position;
 S.x=x;S.z=z;feet=floorAt(x,z);
 S.yaw=Math.atan2(x-p.x,z-p.z);
 S.pitch=Math.atan2(p.y+item.height*.5-ground(x,z)-feet-1.65,near(p.x,p.z));
 return S.pitch>=-1.25&&open(x,z,.29,feet)&&action()?.key?.pickup===id
}
function reachable(id){
 const {where:p}=W.objects.get(id);
 S.upper=p.y>=stair.rise?buildingAt(p.x,p.z).title:'';
 for(const d of [1.44,1,.75,1.82])for(let i=0;i<20;i++)
  if(aimAt(id,p.x+d*Math.sin(i*PI/10),p.z+d*Math.cos(i*PI/10)))return true;
 return false
}
function reloadGoods(){save();S=load();rebuild();hud()}
delete S.pockets;reloadGoods();
assert.deepEqual(S.pockets,{});
const blocked=[];
for(const item of goods.values()){
 if(item.zone!==S.zone){S.zone=item.zone;S.x=0;S.z=0;rebuild()}
 if(!item.owner&&!open(item.x,item.z,.19))blocked.push(item.id+' inside wall');
 if(!reachable(item.id))blocked.push(item.id)
}
assert.deepEqual(blocked,[]);
S=fresh();rebuild();
assert(aimAt('square',0,13));use();
assert.deepEqual(carried(S),['square']);assert(!W.objects.has('square'));
reloadGoods();assert(!W.objects.has('square'));
inputs.keydown({code:'KeyG'});assert(!carried(S).length);
const spot=S.pockets.square;assert(spot.z<13);reloadGoods();
assert.deepEqual(W.objects.get('square').where,spot);
assert(aimAt('square',0,13));use();
const purseGold=S.gold;
manageObject('square','consume');manageObject('square','consume');
assert.equal(S.gold,purseGold+7);reloadGoods();assert(!W.objects.has('square'));
const id='Redsteel Forge/right';
S.gold=30;
assert(aimAt(id,-14.8,-5.25));assert.match(action().label,/Steal.*Garrick/);use();
assert.equal(S.gold,25);assert.match(pocketsPage(S),/Stolen · Redsteel Forge/);
S.zone=1;S.x=0;S.z=5;S.yaw=0;rebuild();
manageObject(id,'drop');reloadGoods();
assert(aimAt(id,0,5));assert.match(action().label,/Recover/);use();
assert.equal(S.gold,25);S.zone=0;S.x=0;S.z=13;rebuild();
assert(!W.objects.has(id));
mode='shop';shop=browse(S,0,true);shopClick({dataset:{sell:id}});
assert.equal(S.gold,25);assert(S.pockets[id].held);
shop=browse(S,2,true);shopClick({dataset:{sell:id}});
assert.equal(S.gold,29);assert(!S.pockets[id].held);
mode='play';S.minutes=120;reloadGoods();
assert(reachable('Bluebell Remedies/right'));assert.doesNotMatch(action().label,/Seen/);
use();assert.equal(S.gold,29);
S.hp=10;manageObject('Bluebell Remedies/right','consume');assert.equal(S.hp,40);
const highId='Pilgrim House/bed';
assert(reachable(highId));const upper=feet;assert.equal(upper,stair.rise);
S.upper='';feet=0;assert(!goodsAction());
assert(reachable(highId));use();S.yaw=0;S.x=14.45;S.z=11.92;
manageObject(highId,'drop');assert(S.pockets[highId].y>=stair.rise);reloadGoods();
assert(reachable(highId));use();
S.riding=true;manageObject(highId,'drop');assert(S.pockets[highId].held);
console.log('Belongings OK · '+goods.size+' reachable finds, old saves, ownership, trade, consumption, loft and dungeon drops');
S=fresh();rebuild();
assert(aimAt('square',0,13));use();
Object.assign(S,{x:-14.8,z:-5.25,yaw:0,pitch:-.3});
manageObject('square','drop');
assert(!S.pockets.square.held);
assert(S.pockets.square.z>-6.05&&open(S.pockets.square.x,S.pockets.square.z,.23));
assert(aimAt('square',S.x,S.z));
use();
assert(S.pockets.square.held);
assert(!W.objects.has('square'));
console.log('Counter collision and recovery passed');
