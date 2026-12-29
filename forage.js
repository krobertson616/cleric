import {cell,halfWidth,halfDepth} from './frontier.js?v=0.31.0';
import {buildingAt,beyond,inCathedral} from './buildings.js?v=0.31.0';

export const population=320,regrowth=60;
export const cauldron={a:-1.95,c:1.22}; // Local coordinates inside Bluebell Remedies.

// Draw continuous world coordinates. Landmarks only rule out unsafe ground,
// never allocate plants or guarantee a find along a particular route.
function clear(w,x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>halfWidth-3||Math.abs(z)>halfDepth-3)return false;
 const ax=Math.abs(x);
 if(buildingAt(x,z,1)||z>99&&z<104&&x> -1&&x<16)return false;
 if(!beyond(x,z)){
  // Exclude the cathedral, graveyard, canal and town paving.
  if(inCathedral(x,z,1)||x>12.6&&x<25.5&&z< -1&&z> -13||x>31&&x<35&&z< -2&&z> -10)return false;
  if(w.paved.some(([a,b,width,depth])=>Math.abs(x-a)<width/2+.6&&Math.abs(z-b)<depth/2+.6))return false
 }
 if([552,578].some(a=>((x-a)/11)**2+((z-290)/5.88)**2<1))return false;
 if(((x-68)/22.5)**2+((z-40)/15)**2<1||Math.abs(x-68)<2.5&&z>20&&z<31)return false;
 if(Math.abs(x-8)<15&&z>85&&z<100)return false; // Raised farm beds
 if(w.walls.some(([l,r,b,f])=>x>l-1&&x<r+1&&z>b-1&&z<f+1))return false;
 if(w.lamps.some(l=>(x-l.x)**2+(z-l.z)**2<2.25))return false;
 if(w.groves.get(cell(x,z))?.some(([a,b])=>(a-x)**2+(b-z)**2<1))return false;
 return !w.routes.some(p=>{
  const t=Math.max(0,Math.min(1,((x-p.x)*p.dx+(z-p.z)*p.dz)/(p.len*p.len)));
  return (x-p.x-t*p.dx)**2+(z-p.z-t*p.dz)**2<8.41
 })
}
function plant(w,flowers,old,index){
 const near=index<96;
 for(let attempt=0;attempt<128;attempt++){
  const x=Math.round(((Math.random()*2-1)*(near?151:halfWidth-3))*100)/100;
  const z=Math.round(((Math.random()*2-1)*(near?114:halfDepth-3)+(near?5:0))*100)/100;
  if(old&&(x-old[0])**2+(z-old[1])**2<30**2)continue;
  if(flowers.some(p=>p&&(x-p[0])**2+(z-p[1])**2<7**2))continue;
  if(clear(w,x,z))return [x,z,0]
 }
 return null
}
// Each slot stores its coordinates and remaining seconds of active play.
// Retain the old location while dormant so it cannot sprout in place.
export function seedField(s,w){
 const saved=Array.isArray(s.flowers)?s.flowers:[];
 const field=[];
 for(let i=0;i<population;i++){
  const p=saved[i];
  if(Array.isArray(p)&&Number.isFinite(p[2])&&p[2]>=0&&p[2]<=regrowth&&clear(w,p[0],p[1])&&
    !field.some(q=>q&&(p[0]-q[0])**2+(p[1]-q[1])**2<49))field[i]=p
 }
 for(let i=0;i<population;i++)if(!field[i])field[i]=plant(w,field,null,i);
 s.flowers=field
}
export function growField(s,w,dt){
 let changed=false;
 for(let i=0;i<s.flowers.length;i++){
  const p=s.flowers[i];
  if(p){
   if(p[2]===0)continue;
   p[2]-=dt;
   if(p[2]>0)continue
  }
  const next=plant(w,s.flowers,p,i);
  if(next){s.flowers[i]=next;changed=true}
  else if(p)p[2]=1
 }
 return changed
}
export function gather(s,i){
 const p=s.flowers[i];
 if(!s.met||!p||p[2])return false;
 p[2]=regrowth;s.feverwort++;return true
}
export function recipe(s){
 const quest=!s.herb&&!s.nell;
 const cost=quest?5:3;
 return {quest,cost,canBrew:s.met&&s.feverwort>=cost}
}
export function brew(s){
 const {quest,cost,canBrew}=recipe(s);
 if(!canBrew)return false;
 s.feverwort-=cost;
 // Keep the two patients' doses out of the drinkable and sellable stack.
 if(quest)s.herb=true;
 else s.potions.red++;
 return true
}
