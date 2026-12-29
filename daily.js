import * as T from './vendor/three.module.min.js';
import {elevation} from './terrain.js?v=0.33.0';
import {churchHeight,farmhouses,reedHomes,buildings,buildingAt,stair,inCathedral} from './buildings.js?v=0.33.0';
import {sprite,walkFrames,sleepers} from './art.js?v=0.33.0';
import {calling} from './quests.js?v=0.33.0';
import {vendors} from './market.js?v=0.33.0';

export const sunrise=450,rate=2; // Game minutes per second, wake up at 7:30.
export function clockLabel(minutes){
 const m=Math.floor(minutes),h=Math.floor(m/60)%24;
 return (h>=6&&h<19?'☀':'☾')+'  Day '+(1+Math.floor(m/1440))+'  ·  '+(h%12||12)+':'+String(m%60).padStart(2,'0')+(h<12?' AM':' PM')
}

// Keep a continuous street route between a person's day patrol and their
// doorstep. Half-metre cells exclude houses, trees, fences and the burial plots.
function makeGrid(w){
 const n=184*160,walk=new Uint8Array(n);
 for(let i=0;i<n;i++){
  const x=(i%184-92)*.5,z=((i/184|0)-68)*.5;
  if(Math.abs(x)>44||z< -32||z>44||buildingAt(x,z,.35)||inCathedral(x,z,.32))continue;
  if(x>12.6&&x<25.5&&z< -1&&z> -13||x>31&&x<35&&z< -2&&z> -10)continue;
  const walls=w.blocks.get(Math.floor(x/8)*100+Math.floor(z/8));
  if(walls?.some(([l,r,b,f])=>x>l-.3&&x<r+.3&&z>b-.3&&z<f+.3))continue;
  if(w.lamps.some(l=>(l.x-x)**2+(l.z-z)**2<.27))continue;
  walk[i]=w.paved.some(([a,b,d,h])=>Math.abs(x-a)<d*.5&&Math.abs(z-b)<h*.5)?1:3
 }
 return walk
}
function streetRoute(w,start,end){
 const cells=w.navigation??=makeGrid(w);
 const xy=i=>[(i%184-92)*.5,((i/184|0)-68)*.5,0];
 function nearest([x,z]){
  const base=Math.round(x*2)+92+184*(Math.round(z*2)+68);
  let best=Infinity,result;
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
   const i=base+a+184*b;
   if(!cells[i])continue;
   const [u,v]=xy(i),d=(x-u)**2+(z-v)**2;
   if(d<best){best=d;result=i}
  }
  return result
 }
 const from=nearest(start),to=nearest(end);
 if(from===undefined||to===undefined)return [];
 // Integer travel costs favour paved roads over cutting through gardens.
 const cost=new Uint16Array(cells.length),prev=new Int32Array(cells.length);
 const queue=[[from]];cost[from]=1;
 for(let n=0;n<queue.length;n++){
  if(!queue[n])continue;
  for(const i of queue[n]){
   if(cost[i]!==n+1)continue;
   if(i===to){
    const points=[];
    let delta=0;
    for(let at=i;at!==from;at=prev[at]){
     if(at-prev[at]!==delta)points.push(xy(at));
     delta=at-prev[at]
    }
    points.push(xy(from));
    return points.reverse()
   }
   for(const step of [1,-1,184,-184]){
    const next=i+step,weight=cells[next];
    if(!weight||cost[next]&&cost[next]<=n+1+weight)continue;
    cost[next]=n+1+weight;prev[next]=i;
    (queue[n+weight]??=[]).push(next)
   }
  }
 }
 return []
}
const local=(b,a,c,y=0)=>[b.x+a*b.face,b.z+c*b.face,y+elevation(b.x,b.z)];
function homePath(b){
 const route=[local(b,0,4.75),local(b,0,2.38)];
 if(b.loft)route.push(local(b,2,2.38),local(b,2,stair.foot),
  local(b,2,stair.head,stair.rise),local(b,2,-2.26,stair.rise),local(b,0,-2.26,stair.rise));
 route.push(local(b,0,-1,b.loft?stair.rise:0),local(b,-.86,-1,b.loft?stair.rise:0));
 return route
}
function commute(w,r,toBed){
 const inside=homePath(r.home);
 const start=r.shop?local(r.shop,0,4.75):toBed?[r.body.position.x,r.body.position.z]:r.start;
 const lane=r.home.z-6;
 const street=r.home.z>95?[[start[0],lane],[r.home.x,lane]]:streetRoute(w,start,inside[0]);
 const counter=r.shop?[local(r.shop,0,-2.14),local(r.shop,2.25,-2.14),local(r.shop,2.25,.01),local(r.shop,0,.01),start]:[];
 const route=[...counter,...street,...inside];
 for(const p of street)p[2]=elevation(...p);
 if(!r.shop&&!toBed)route.unshift([...r.start,elevation(...r.start)]);
 r.route=toBed?route:route.reverse();
 r.index=0;
 setState(w,r,toBed?'homeward':'returning');
 if(!toBed||r.shop)place(r,r.route[0])
}
function place(r,[x,z,y=elevation(x,z)]){r.body.position.set(x,y,z)}
function setState(w,r,state){
 r.state=state;
 const day=state==='day',asleep=state==='sleeping';
 r.bed.room.visible=asleep;
 r.body.visible=day?!!r.folk:!asleep;
 if(r.folk?.mist)r.folk.mist.visible=state==='called';
 if(r.folk)r.folk.busy=!day;
 else r.station.visible=day;
 if(r.giver)r.giver.away=!day;
 if(r.name==='Nell')w.nellWall[4]=day?Infinity:0;
 if(day){
  place(r,r.start);
  if(r.folk){r.folk.wait=0;r.folk.target=1}
 }
 if(asleep)place(r,local(r.home,-.86,-1,r.home.loft?stair.rise:0))
}
const homes={
 Bram:'Miller’s Rest',Agnes:'Violet House',Edric:'Abbey Lodge',Sera:'Pilgrim House',
 Hugh:'Cooper House',Mara:'The Old Bakery',Orin:'Finch Cottage',Wren:'Garden Cottage',
 Nessa:'Ash House',Silas:'The Sexton’s Loft',Maud:'Bell Cottage',Dain:'The Weavers',
 Bea:'Rose Cottage',Ivo:'Yew Cottage',Elin:'Oak Cottage',Corin:'Carter House',
 Bess:'Tallow House',Ansel:'Holly House',Eda:'Foxglove',Walt:'The Granary',
 Greta:'The Bindery',Jakob:'Candle Cottage',Nell:'Old Mill',Ada:'Bellwarden Hall',
 Garrick:'Rowan House',Linnea:'Mallow House',Oswin:'Willow House',
 Runa:'Candle Farmhouse',Odo:'Crofter’s Cottage',Pip:'Barley Mill',Hester:'Wax House',Brynn:'Warden’s Rest',Linn:'Reed Cottage',Tobin:'Netmaker’s Hall'
};
function residents(w){
 return Object.entries(homes).map(([name,title],i)=>{
  const home=[...buildings,...farmhouses,...reedHomes].find(b=>b.title===title),bed=w.beds.get(title);
  const folk=w.folk.find(f=>f.name===name),shop=buildings.find(b=>vendors[b.merchant]?.name===name);
  const giver=w.givers.find(g=>folk?g.folk===folk:g.key===(name==='Nell'?'herbs':name==='Ada'?'ferry':''));
  const station=shop?w.traders[shop.merchant]:giver?.body;
  const start=folk?folk.path[0].slice(0,2):shop?local(shop,0,-2.14).slice(0,2):[station.position.x,station.position.z];
  const type=folk?.type??({Ada:3,Nell:1,Garrick:0,Linnea:1,Oswin:2})[name];
  const body=folk?.body||new T.Group();
  const art=folk?.art||sprite(body,'folk',type*4,0,.91,0,1.92,1.92,0xffffff,true);
  if(!folk){art.material=art.material.clone();w.scene.add(body)}
  bed.head.material=bed.head.material.clone();bed.head.material.map=sleepers[type];
  w.tints.set(art.material,art.material.color.clone());
  const r={name,folk,body,art,type,home,shop,station,bed,giver,start,phase:0,
   leave:shop?1140:1120+i*17%50,wake:345+i*11%24};
  bed.owner=r;
  return r
 })
}

// Automatic visits do not permanently change doors the player opened.
function inWay(d,x,z){
 return Math.abs(x-d.x)<d.width+.3&&Math.abs(z-d.z)<.54
}
function pose(d){
 const t=d.amount*d.amount*(3-2*d.amount);
 d.wall[4]=d.amount>=.72?0:Infinity;
 for(const leaf of d.leaves)leaf.pivot.rotation.y=leaf.side*d.dir*t*1.56
}
export function doorAction(w,s,at){
 if(s.upper||s.riding)return;
 for(const d of w.doors){
  const x=d.x-s.x,z=d.z-s.z;
  if(Math.abs(x)>d.width+.64||Math.abs(z)>2.24)continue;
  if(Math.abs(x)>d.width&&Math.abs(z)<.45)continue;
  const dot=-x*Math.sin(s.yaw)-z*Math.cos(s.yaw);
  if(dot<.12||d.amount>.72&&inWay(d,s.x,s.z))continue;
  at({door:d},d.x,d.z,(d.amount>.72?'Close · ':'Open · ')+d.title,2.45)
 }
}
export function toggleDoor(d,s){
 const opening=d.amount<.72;
 if(!opening&&(d.hold>0||inWay(d,s.x,s.z)))return false;
 if(opening&&d.amount===0)d.dir=s.z>d.z?-1:1;
 d.manual=opening;
 if(opening&&!s.openDoors.includes(d.title))s.openDoors.push(d.title);
 if(!opening)s.openDoors=s.openDoors.filter(title=>title!==d.title);
 return true
}
function updateDoors(w,s,dt){
 for(const d of w.doors){
  d.hold=Math.max(0,d.hold-dt);
  const keep=!s.zone&&inWay(d,s.x,s.z)&&d.amount>.7;
  const step=dt*3.4;
  const next=d.manual||d.hold||keep?Math.min(1,d.amount+step):Math.max(0,d.amount-step);
  if(next!==d.amount){d.amount=next;pose(d)}
 }
}
function walk(r,s,dt){
 const p=r.body.position;
 for(const d of r.doors){
  if(Math.abs(p.x-d.x)>.92||Math.abs(p.z-d.z)>1.61||p.y-d.root.position.y>1&&d.title!=='Cathedral of Mercy')continue;
  if(!d.hold&&!d.amount)d.dir=p.z>d.z?-1:1;
  d.hold=1.25;
  if(d.amount<.8&&Math.abs(p.z-d.z)<1.12)return false
 }
 const [x,z,y]=r.route[r.index],dx=x-p.x,dz=z-p.z,dy=y-p.y;
 const distance=Math.hypot(dx,dz,dy),step=Math.min(distance,dt*(r.state==='called'?1.24:1.94));
 if(distance){
  p.x+=dx*step/distance;p.z+=dz*step/distance;p.y+=dy*step/distance
 }
 const ax=s.x-p.x,az=s.z-p.z;
 r.phase=(r.phase+step/1.55)%1;
 const dot=(dx*ax+dz*az)/(Math.hypot(dx,dz)*Math.hypot(ax,az)||1);
 const side=Math.abs(dot)<.6;
 r.art.material.map=walkFrames[side?r.type*4+Math.floor(r.phase*4):16+r.type*4+(dot<0?2:0)+(r.phase>.5?1:0)];
 r.art.scale.x=r.art.scale.y*(side?(dx*az-dz*ax<0?-1:1):r.phase>.5?-1:1);
 r.body.rotation.y=Math.atan2(ax,az);
 r.body.visible=Math.hypot(ax,az)>.35;
 if(step===distance)r.index++;
 return r.index>=r.route.length
}
// Send the actual residents from their own beds through the square.
const toll=22*60;
function summon(w,r){
 const house=homePath(r.home).reverse(),side=r.name==='Edric'?-.38:.38;
 const street=streetRoute(w,house.at(-1),[side,3]);
 const nave=[[side,3],[side,-3.35],[side,-6.65],[side,-9.3],[side,-14.2],
  [-3.8+side,-14.2],[-3.8+side,-28.5]];
 r.route=house.concat(street.concat(nave).map(([x,z])=>[x,z,churchHeight(x,z)]));
 r.index=0;
 setState(w,r,'called')
}
export function sendHome(w,r){
 if(r.state!=='called')return;
 r.route=r.route.slice(0,Math.max(1,r.index)).reverse();
 r.index=0;
 setState(w,r,'homeward')
}
export function waitForBell(w,s){
 const elapsed=(toll-s.minutes%1440+1440)%1440;
 s.minutes+=elapsed;
 for(const r of w.residents)setState(w,r,'sleeping');
 updateDoors(w,s,2);
 advanceDay(w,s,0);
 return elapsed/rate
}
function night(r,m){return m>=r.leave||m<r.wake}
export function startDay(w,s){
 if(!Number.isFinite(s.minutes)||s.minutes<0)s.minutes=1020;
 if(!Array.isArray(s.openDoors))s.openDoors=[];
 // Pre-cathedral saves used the old church name as the door identifier.
 s.openDoors=s.openDoors.map(t=>t==='Chapel of Mercy'?'Cathedral of Mercy':t);
 if(w.session===s)return;
 w.session=s;
 w.residents??=residents(w);
 for(const d of w.doors){
  d.manual=s.openDoors.includes(d.title);d.hold=0;
  d.amount=d.manual||!s.zone&&inWay(d,s.x,s.z)&&Math.abs(d.z-s.z)<.37?1:0;
  d.dir=1;
  pose(d)
 }
 for(const r of w.residents){
  r.doors=w.doors.filter(d=>d.title===r.home.title||d.title===r.shop?.title||r.folk?.mist&&d.title==='Cathedral of Mercy');
  const record=s.routines?.[r.name];
  const asleep=night(r,s.minutes%1440);
  setState(w,r,asleep?'sleeping':'day');
  if((record?.state===(asleep?'homeward':'returning')||asleep&&record?.state==='called'&&r.folk?.mist)&&record.route?.length&&record.route[record.index]){
   setState(w,r,record.state);place(r,record.pos);r.index=record.index;r.route=record.route;
   for(const d of r.doors)if(inWay(d,r.body.position.x,r.body.position.z)){d.hold=1;d.amount=1;pose(d)}
  }else if(r.folk&&!asleep&&record?.state==='day'){
   place(r,record.pos);r.folk.target=record.target
  }
 }
}
export function saveRoutines(w,s){
 if(w?.session!==s)return;
 s.routines={};
 for(const r of w.residents){
  if(r.state==='sleeping'||r.state==='day'&&!r.folk)continue;
  const p=r.body.position;
  s.routines[r.name]={state:r.state,pos:[p.x,p.z,p.y],...(r.state==='day'?{target:r.folk.target}:{index:r.index,route:r.route})}
 }
}
export function advanceDay(w,s,dt){
 s.minutes+=dt*rate;
 const m=s.minutes%1440,day=Math.floor(s.minutes/1440);
 const ring=m>=toll&&m<toll+1&&s.callNight!==day&&calling(s)&&s.woken.length<2;
 if(ring)s.callNight=day;
 for(const r of w.residents){
  if(ring&&r.folk?.mist&&r.state==='sleeping'&&!s.woken.includes(r.name))summon(w,r);
  if(r.state==='called'&&!calling(s))sendHome(w,r);
  if(r.state==='day'&&night(r,m))commute(w,r,true);
  if(r.state==='sleeping'&&!night(r,m))commute(w,r,false);
  if(r.state==='sleeping'){
   r.bed.quilt.scale.y=1+.038*Math.sin(s.minutes*1.29+r.leave)
  }else if(r.state!=='day'&&walk(r,s,dt)){
   if(r.state==='called')sendHome(w,r);
   else setState(w,r,r.state==='homeward'?'sleeping':'day')
  }
 }
 updateDoors(w,s,dt);
 return ring
}
export function untilMorning(w,s){
 const skip=1440-(s.minutes-sunrise+1440)%1440;
 s.minutes+=skip;
 for(const r of w.residents)setState(w,r,'day');
 updateDoors(w,s,2);
 return skip/rate
}
