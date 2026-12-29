init();mode='play';muted=true;S=fresh();time=6;rebuild();
const tick=()=>{for(let n=0;n<12;n++){time+=.05;advanceDay(W,S,.05);walkTown(W,S,.05)}};
function go(x,z){
 const n=Math.ceil(near(x,z)/.077),a=(x-S.x)/n,b=(z-S.z)/n;
 for(let i=0;i<n;i++){slide(S,a,b);updateJump(.024)}
 assert(near(x,z)<.012,'blocked to '+[x,z]+' at '+[S.x,S.z,feet])
}
function key(k){assert.equal(action()?.key?.name||action()?.key?.key||action()?.key,k,'at '+S.x+','+S.z+' '+action()?.label)}
function start(x,z,yaw=0){S={...fresh(),x,z,yaw};rebuild()}
go(0,3);go(19,3);go(19,-9.6);assert(inYard(S));go(19,3);go(11.74,3);go(11.74,-22);
start(0,3);go(-4.85,3);go(-4.85,.28);key('well');go(-4.85,3);go(-29.5,3);go(-29.5,.3);key('mill');
start(0,1);go(23.7,1);go(23.7,3);key('fountain');
start(33,3);go(33,-6.3);key('river');
for(const {x,z,building:b} of moves){
 start(b.x,b.z+4.8*b.face,b.face===1?0:PI);
 assert.equal(action()?.key.door?.title,b.title,action()?.label);
 use();tick();go(b.x,b.z+1.32*b.face);assert.equal(buildingAt(S.x,S.z).title,b.title);
 if(b.merchant!==undefined){go(b.x,b.z);key(b.merchant)}
 localStorage.setItem(name,JSON.stringify({...fresh(),x,z,upper:b.loft?b.title:'',autumn:false,gold:76}));
 S=load();assert(S.autumn);rebuild();assert.equal(S.gold,76);assert.equal(buildingAt(S.x,S.z)?.title,b.title,b.title+' '+S.x+','+S.z);
 if(b.loft)assert.equal(feet,stair.rise);
 console.log('door and migration:',b.title)
}
start(0,3);
for(const f of W.folk){
 let collision;
 for(let i=0;i<f.path.length;i++){
 const [a,b]=f.path[i], [c,d]=f.path[(i+1)%f.path.length];
 for(let n=0;n<80;n++){
 let x=a+(c-a)*n/80,z=b+(d-b)*n/80;
 if(!open(x,z,.16,0)){collision=[x,z];break}
 }
 }
 assert(!collision,'Patrol obstacle for '+f.name+' at '+collision)
}
for(let i=0;i<3;i++){
 for(let n=0;n<14400;n++){
  advanceDay(W,S,.05);walkTown(W,S,.05);
  if(n%14400===5600)assert(W.residents.every(r=>r.state==='sleeping'));
 }
 assert(W.residents.every(r=>r.state==='day'))
}
console.log('checked routines for',W.residents.length,'locals and all town checks passed')
start(18.7,.72);key('graves');speakerKey='graves';resolveRequest();
go(19,.72);go(19,-4);
for(const e of foes.slice(firstGrave,firstGrave+graves.length)){assert(open(e.x,e.z),[e.x,e.z].join());assert(inYard(e));hurtFoe(e,99)}
for(const [i,g] of graves.entries()){
 go(19,g.plot[1]);go(g.plot[0]+(i===1?-1.6:1.6),g.plot[1]);assert.equal(action()?.key?.i,i);use();go(19,g.plot[1])
}
assert(ready(S,'graves'));go(19,.72);go(18.7,.72);key('graves');speakerKey='graves';resolveRequest();assert(done(S,'graves'));console.log("graveyard quest paid");
start(-14.5,5.91,PI);use();tick();go(-14.5,9.5);go(-13.8,9.5);key('brew');console.log("brew station open");
start(0,2);
let lastY=0;
for(let n=0;n<=90;n++){
 go(0,-3.25-n*.041);updateCamera(false);
 const h=ground(S.x,S.z);
 assert(h>=lastY && h-lastY<.021);lastY=h;
 assert(Math.abs(player.y-h-1.65)<.08);
}
assert.equal(lastY,dais);assert.equal(action()?.key?.door?.title,'Cathedral of Mercy');
use();tick();go(0,-9.12);go(0,-14.29);key('tomas');
for(let side of [-1,1]){
 go(6.91*side,-14.29);go(6.91*side,-16.91);go(6.91*side,-9.12);go(0,-9.12);go(0,-14.29)
}
go(0,-9.12);go(0,-5.97);go(0,.04);assert.equal(ground(S.x,S.z),0);
console.log("entrance, stair rise, both side aisles, Tomas, exit verified")
for(const [x,z,tx,tz] of [[-14,-15.6,-16.25,-15.6],[-14.5,-5.4,-15.65,-5.4],[7.8,-13,11.76,-13],[15,-7,19,-7],[-3.8,-24,-3.8,-24],[0,-5,0,-5]]){
 let p={...fresh(),x,z,wideNave:false,held:1,coins:57};localStorage.setItem(name,JSON.stringify(p));S=load();rebuild();assert.equal(S.x,tx);assert.equal(S.z,tz);save();S=load();assert.equal(S.x,tx)
}
console.log('legacy cathedral, street, shops and cemetery positions verified');
start(0,-9.55);S.ward=S.treated=true;sync();ring();time+=1;overworld(.05);assert(shadow.position.y>dais);assert(W.ward.position.y>dais&&W.trap.position.y>dais);assert(W.brothers.every(b=>b.body.position.y===dais));console.log('Tomas, monks, ritual and seals verified')
