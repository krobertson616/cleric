import * as T from './vendor/three.module.min.js';
import {sprite,walkFrames} from './art.js?v=0.13.3';

// A stop is [x, z, seconds to linger]. Keep moving people clear of the quest prompts.
const neighbours=[
 ['Bram',0,1.24,[[-4,3],[-12,3],[-12,-.05,3],[-10,.35],[-7,2.9],[1,2.9,1]],'The hatch under the wheel is open. The smiths kept a good mace in the forge.'],
 ['Agnes',3,1.05,[[1.6,4.9],[7,5.25],[14,4.1,2],[14,2.6],[6,2],[1,2.3],[-6,4.92,2]],'Nell looks pale. The blue flowers near the road might bring her fever down.'],
 ['Edric',2,.81,[[.93,-3.7],[.9,-6.5,3],[1.25,.55],[1.15,6.9,1],[-.7,6],[-.75,-5.4]],'I used to hear a bell at dusk. Now I hear it whenever I draw water.'],
 ['Sera',1,1.28,[[-1.22,7.3],[-1.22,2],[-4.8,2],[-9.3,1.85,1],[-5.2,4],[-1.38,5],[-1.38,11.2,2]],'The foundry has two ways in. Try the mill west of here or the river tunnel to the east.'],
 ['Hugh',0,1.16,[[12.6,2.62],[21,2.55,2],[28,2.55,2],[22,4],[15,4],[8,2.58,2]],'The wraiths throw blue fire. Step aside as soon as you see it.'],
 ['Mara',3,1.02,[[25.2,1.2],[31,1.2,3.4],[32.7,4.1],[28,6.35],[22.6,5.6],[21.4,1.2,2]],'We bake before sunrise. The millers used to be first in line.'],
 ['Orin',2,.85,[[30.7,6.72],[25,6.5,1],[23,2.94],[32.3,2.94,2]],'The herb garden lies just behind the stalls.'],
 ['Wren',1,1.32,[[26,-7],[26,-10.7,1.8],[25.6,-2.38],[23.78,-2.32],[23.78,1.35,2],[28.73,1.35],[28.73,-2.32],[26.4,-2.5]],'Three merchants still brave the market. Some nights they trade by candlelight.'],
 ['Nessa',1,1.26,[[-17,3.82],[-22,3.82],[-23.3,5.9],[-29,5.9,2],[-29,0],[-23,0,1],[-22,2],[-12.9,2,3]],'Two seals open the north vault. One bears the sun, the other the moon.'],
 ['Silas',2,.78,[[-25.55,-9],[-25.55,-14,3],[-26.52,-9],[-26.52,-.16,2],[-25.55,-2]],'Each candle is a name. I light them all again at sundown.'],
 ['Maud',3,1.12,[[-30,3],[-33,5,2],[-33,1.3],[-28.9,.2,1],[-29,4.8]],'We come to the fountain now. Nobody will touch the well.'],
 ['Dain',0,1.1,[[-18.7,9],[-19.45,20],[-24.3,20,3],[-18.65,18],[-18.65,4.6,2]],'You can interrupt a heavy blow if you ring the bell in time.'],
 ['Ada',3,1.16,[[19.47,17.5],[19.47,6,2],[20.3,9],[20.3,20],[24.5,21,2]],'The south bell used to call the whole town to supper.'],
 ['Ivo',2,.83,[[5,21],[.92,21],[.92,25.65,3],[-1,25.4],[-1,22],[-9.45,21.6,2]],'This bell is older than the chapel. Ring it and listen to the hills answer.'],
 ['Elin',1,1.3,[[-14.2,20.14],[14.35,20.14,2],[15.6,21.8],[-14.2,21.8,2]],'The pilgrims take this lane to stay clear of the market carts.'],
 ['Corin',0,1.14,[[.84,18.4],[.84,15.9,1.8],[1.94,16.5],[1.94,21.2],[9,21.2,2],[1,19.8]],'If you hear a hound, ready your mace before it turns the corner.']
];

export function populate(W,shade){
 W.folk=neighbours.map(([name,type,speed,path,line],index)=>{
  const body=new T.Group();W.scene.add(body);
  const size=[1.98,1.9,1.82,1.84][type]*(1+.027*(index%3-1));
  const art=sprite(body,'folk',type*4,0,size*.472,0,size,size);
  art.material=art.material.clone();
  art.material.color.setHex([0xffffff,0xffd6b8,0xc7e2ff,0xdeb4eb][Math.floor(index/4)]);
  shade(body,0,0,1.34,.84);
  body.position.set(path[0][0],0,path[0][1]);
  return {name,type,speed,path,line,body,art,target:1,wait:0,phase:0,heading:0,view:0}
 })
}

export function walkTown(W,player,dt){
 for(const f of W.folk){
  const p=f.body.position,[x,z,wait=0]=f.path[f.target];
  const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
  const ax=player.x-p.x,az=player.z-p.z,range=Math.hypot(ax,az);
  const step=Math.min(d,dt*f.speed);
  const toward=(dx*ax+dz*az)/(d*range||1);
  const walking=f.wait<=0&&!(range<1.15&&toward>.05);
  if(walking&&d>0){
   f.heading=Math.atan2(dx,dz);
   p.x+=dx/d*step;p.z+=dz/d*step;
   f.phase=(f.phase+step/1.43)%1;
   if(step===d){f.target=(f.target+1)%f.path.length;f.wait=wait}
  }else f.wait=Math.max(0,f.wait-dt);
  // Project the current stride into the viewer's frame. A small dead band
  // avoids flickering between a profile and a head-on pose at corners.
  const facing=(Math.sin(f.heading)*ax+Math.cos(f.heading)*az)/(range||1);
  if(Math.abs(facing)>.77)f.view=facing>0?1:2;
  else if(Math.abs(facing)<.63)f.view=0;
  let frame;
  if(f.view===0){
   frame=f.type*4+Math.floor(f.phase*4)
  }else{
   frame=16+f.type*4+(f.view===2?2:0)+(walking&&f.phase>=.5?1:0)
  }
  f.art.material.map=walkFrames[frame];
  // Orient the body along the path. Select the matching fixed profile
  // or end view without continuously rotating the actor towards the camera.
  f.art.scale.x=f.art.scale.y*(f.view!==0&&walking&&f.phase>=.5?-1:1);
  f.body.rotation.y=f.heading;
  f.art.rotation.y=f.view===0?-Math.PI/2:0;
  f.body.visible=range>.4;
  f.body.position.y=walking?.029*Math.abs(Math.sin(f.phase*2*Math.PI)):0
 }
}

export function neighbourhood({x,z,cured}){
 if(z>18.2)return 'South Green';
 if(x>17)return z< -3?'Herb Gardens':'Lantern Market';
 if(x< -17)return z< -4.5?'Parish Yard':'Lion Square';
 if(x< -7&&z<1.5)return 'Old Mill';
 if(Math.abs(x)<5&&z< -8)return 'Chapel of Mercy';
 return cured?'Lowmere restored':'Lowmere'
}

export function townMap(s){
 const labels=[
  [-26,-12,'Parish Yard'],[0,-15,'Chapel'],[26,-11,'Gardens'],
  [-26,3,'Lion Square'],[26,3,'Market'],[0,26,'Belfry']
 ].map(([x,z,label])=>'<g transform="translate('+x*4+' '+z*4+')"><rect x="-34" y="-10" width="68" height="20"/><text y="4">'+label+'</text></g>').join('');
 return '<svg class="plan townplan" viewBox="-164 -93 328 220" aria-label="Lowmere map, north at top">'+
 '<rect x="-157" y="-81" width="314" height="202" rx="3"/>'+
 '<path d="M0 -61V108M-104 12H104M-104 -47V12M104 -44V-10H95V12M-79 12V84H79V12M-43 12V-8M52 12V-34"/>'+
 '<path d="M-32 -81V-30M32 84V121M-157 5H-131M129 5H157"/>'+
 labels+'<text x="-43" y="-15">Mill</text><text x="52" y="-41">River</text><text x="15" y="-16">Well</text>'+
 '<text x="38" y="49">High Street</text><text x="-39" y="77">South Green</text>'+
 (Math.abs(s.x)>39.6||Math.abs(s.z-5)>25.6?'':'<g transform="translate('+(s.x*4)+' '+(s.z*4)+') rotate('+(-s.yaw*180/Math.PI)+')"><path class="pin" d="M0 -8L5 5L0 2L-5 5Z"/></g>')+'</svg>'+
 '<p>Take the west road to the mill wheel. The hatch at its base leads straight to the Drowned Foundry.</p><small>North is up &nbsp; · &nbsp; Ride east or west along the market road, north beside the chapel or south past the belfry.</small>'
}
