import * as T from './vendor/three.module.min.js';
import {buildings,beyond,streets,streetZ,inCathedral} from './buildings.js?v=0.22.0';
import {sprite,walkFrames} from './art.js?v=0.22.0';

// A stop is [x, z, seconds to linger]. Keep moving people clear of the quest prompts.
const neighbours=[
 ['Bram',0,1.24,[[-4,3],[-12,3],[-12,-.05,3],[-10,.35],[-7,2.9],[1,2.9,1]],'The hatch under the wheel is open. The smiths kept a good mace in the forge.'],
 ['Agnes',3,1.05,[[1.6,4.9],[7,5.25],[14,4.1,2],[14,2.6],[6,2],[1,2.3],[-6,4.92,2]],'Nell looks pale. A potion of blue feverwort might bring her fever down.'],
 ['Edric',2,.81,[[.93,-3.7],[.9,-6.5,3],[1.25,.55],[1.15,6.9,1],[-.7,6],[-.75,-5.4]],'I used to hear a bell at dusk. Now I hear it whenever I draw water.'],
 ['Sera',1,1.28,[[-1.22,7.3],[-1.22,2],[-4.8,2],[-9.3,1.85,1],[-5.2,4],[-1.38,5],[-1.38,11.2,2]],'The foundry has two ways in. Try the mill west of here or the river tunnel to the east.'],
 ['Hugh',0,1.16,[[12.6,2.62],[21,2.55,2],[28,2.55,2],[22,4],[15,4],[8,2.58,2]],'The wraiths throw blue fire. Step aside as soon as you see it.'],
 ['Mara',3,1.02,[[25.2,1.2],[31,1.2,3.4],[32.7,4.1],[28,6.35],[22.6,5.6],[21.4,1.2,2]],'We bake before sunrise. The millers used to be first in line.'],
 ['Orin',2,.85,[[30.7,6.72],[25,6.5,1],[23,2.94],[32.3,2.94,2]],'Blue feverwort grows wild across the Marches. Try the meadows beyond the trees.'],
 ['Wren',1,1.32,[[26,-7],[26,-10.7,1.8],[25.6,-2.38],[25.6,1.35,2],[27.2,1.35],[26.4,-2.5]],'Sword and helm on the north side of Lantern Market. Look for the blue awning across the way for potions.'],
 ['Nessa',1,1.26,[[-17,3.82],[-22,3.82],[-23.3,5.9],[-29,5.9,2],[-29,0],[-23,0,1],[-22,2],[-12.9,2,3]],'Two seals open the north vault. One bears the sun, the other the moon.'],
 ['Silas',2,.78,[[-25.55,-2],[-25.55,-.16,2],[-27.2,.5],[-27.2,-2,3]],'The candles will burn until dawn.'],
 ['Maud',3,1.12,[[-30,3],[-33,5,2],[-33,1.3],[-28.9,.2,1],[-29,4.8]],'We come to the fountain now. Nobody will touch the well.'],
 ['Dain',0,1.1,[[-18.7,9],[-19.45,20],[-24.3,20,3],[-18.65,18],[-18.65,4.6,2]],'You can interrupt a heavy blow if you ring the bell in time.'],
 ['Bea',3,1.16,[[19.47,17.5],[19.47,6,2],[20.3,9],[20.3,20],[24.5,21,2]],'The south bell used to call the whole town to supper.'],
 ['Ivo',2,.83,[[-2.7,-5.3],[-1.55,-5.3,3],[-3.15,-5.3,3]],'The peal carries all the way down the north road.'],
 ['Elin',1,1.3,[[-14.2,20.14],[14.35,20.14,2],[15.6,21.8],[-14.2,21.8,2]],'The pilgrims take this lane to stay clear of the market carts.'],
 ['Corin',0,1.14,[[.84,18.4],[.84,15.9,1.8],[1.94,16.5],[1.94,21.2],[9,21.2,2],[1,19.8]],'If you hear a hound, ready your mace before it turns the corner.'],
 ['Bess',1,1.08,[[-35,-21.6],[-13.8,-21.6,2],[-8.6,-22],[-8.6,-31.75,2],[-8.6,-22],[-14,-22.7]],'Cloister Lane goes right around the back of the cathedral.'],
 ['Ansel',2,1.23,[[39,-22],[31,-22,2],[38.8,-21.5],[39,3],[39,21,2]],'Follow East Walk south for the cottages on Hearth Row.'],
 ['Eda',3,1.14,[[-39,-21],[-39,3,1],[-39,21],[-39,33],[-24,34,2],[-39,34]],'Take the stairs on your right at the Lion Inn. The bed upstairs is made up.'],
 ['Walt',0,1.22,[[-25,34],[-14,34,2],[2,34],[24,34,1],[33,34,2],[19,33.5],[-15,33.5]],'Hear that? Even down here, you can hear the wheel of the old mill.'],
 ['Greta',1,1.07,[[8,41.8],[8.1,34.4,2],[8,21.4],[19.5,21.4],[19.5,34],[8,34]],'The south road winds through the hills to Candle Farm.'],
 ['Jakob',0,1.18,[[-8.67,-30],[-8.67,-17,2],[-8.67,-3],[-8.67,3,2],[-8.67,-21]],'Follow the cathedral wall north for the abbey road.']
];

export function populate(W,shade){
 W.folk=neighbours.map(([name,type,speed,path,line],index)=>{
  const body=new T.Group();W.scene.add(body);
  const size=[1.98,1.9,1.82,1.84][type]*(1+.027*(index%3-1));
  const art=sprite(body,'folk',type*4,0,size*.472,0,size,size,0xffffff,true);
  art.material=art.material.clone();
  art.material.color.setHex([0xffffff,0xffd6b8,0xc7e2ff,0xdeb4eb][Math.floor(index/4)%4]);
  shade(body,0,0,1.34,.84);
  body.position.set(path[0][0],0,path[0][1]);
  return {name,type,speed,path,line,body,art,target:1,wait:0,phase:0,side:1,view:0}
 })
}

export function walkTown(W,player,dt){
 for(const f of W.folk){
  if(f.busy)continue;
  const p=f.body.position,[x,z,wait=0]=f.path[f.target];
  const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
  const ax=player.x-p.x,az=player.z-p.z,range=Math.hypot(ax,az);
  const step=Math.min(d,dt*f.speed);
  const toward=(dx*ax+dz*az)/(d*range||1);
  const walking=f.wait<=0&&!(f.givesQuest?range<2.6:range<1.15&&toward>.05);
  if(walking&&d>0){
   p.x+=dx/d*step;p.z+=dz/d*step;
   f.phase=(f.phase+step/1.43)%1;
   if(step===d){f.target=(f.target+1)%f.path.length;f.wait=wait}
  }else f.wait=Math.max(0,f.wait-dt);
  // Project the current stride into the viewer's frame. A small dead band
  // avoids flickering between a profile and a head-on pose at corners.
  const facing=walking?toward:1;
  if(Math.abs(facing)>.77)f.view=facing>0?1:2;
  else if(Math.abs(facing)<.63)f.view=0;
  let frame;
  if(f.view===0){
   f.side=dx*az-dz*ax<0?-1:1;
   frame=f.type*4+Math.floor(f.phase*4)
  }else{
   frame=16+f.type*4+(f.view===2?2:0)+(walking&&f.phase>=.5?1:0)
  }
  f.art.material.map=walkFrames[frame];
  f.art.scale.x=f.art.scale.y*(f.view===0?f.side:walking&&f.phase>=.5?-1:1);
  f.body.rotation.y=Math.atan2(ax,az);
  f.body.visible=range>.4;
  f.body.position.y=walking?.029*Math.abs(Math.sin(f.phase*2*Math.PI)):0
 }
}

export function neighbourhood({x,z,cured}){
 if(inCathedral(x,z))return z> -19?'Cathedral of Mercy':x< -2?'North Cloister':z> -24.5?'Monastic Library':'Infirmary';
 if(z<-19)return 'Cloister Lane';
 if(z>31)return 'Hearth Row';
 if(Math.abs(x)>37)return x>0?'East Walk':'West Walk';
 if(z>18.2)return 'South Green';
 if(x>17)return z< -3?'Herb Gardens':'Lantern Market';
 if(x< -17)return z< -4.5?'Parish Yard':'Lion Square';
 if(x< -7&&z<1.5)return 'Old Mill';
 return cured?'Lowmere restored':'Lowmere'
}

export function townMap(s){
 // Draw the very same roads, house footprints and front steps used in play.
 const rect=(x,z,w,h,style)=>'<rect class="'+style+'" x="'+((x-w/2)*5)+'" y="'+((z-h/2)*5)+'" width="'+w*5+'" height="'+h*5+'"/>';
 const labels=[
  [-24,-22,'Cloister Lane'],[0,-13,'Cathedral'],[0,-25,'Cloister'],[25,-11,'Gardens'],
  [-26,-10,'Parish Yard'],[-14,-4.3,'Mill'],[13,-7,'River'],
  [-26,3,'Lion Square'],[26,3,'Market'],[0,10.7,'High Street'],
  [-26,12,'Lion Inn'],[26,12,'Remedies'],[0,27.4,'Belfry'],
  [-14.2,21,'South Green'],[22,34,'Hearth Row']
 ].map(([x,z,label])=>'<text x="'+x*5+'" y="'+(z*5+4)+'">'+label+'</text>').join('');
 return '<svg class="plan townplan" viewBox="-242 -182 484 424" aria-label="Lowmere streets and entrances, north at top">'+
 rect(0,6,92,80,'border')+streets.map(p=>rect(...p,'street')).join('')+
 buildings.map(b=>{const door=b.z+3.2*b.face,to=streetZ(b);
  return rect(b.x,(to+door)/2,1.7,Math.abs(door-to),'street')+rect(b.x,b.z,6.4,6.4,b.loft?'loft':'house')+rect(b.x,door,1.76,.88,'entry')
 }).join('')+
 rect(0,-19,12.1,22,'house')+rect(0,-8,3.8,1,'entry')+rect(-3.8,-19,2,1,'entry')+
 labels+'<circle cx="21.5" cy="-14" r="5" fill="#60a8bf"/>'+
 (beyond(s.x,s.z)?'':'<g transform="translate('+(s.x*5)+' '+(s.z*5)+') rotate('+(-s.yaw*180/Math.PI)+')"><path class="pin" d="M0 -10L6 6L0 3L-6 6Z"/></g>')+'</svg>'+
 '<small>North is up &nbsp; · &nbsp; Gold thresholds mark doors &nbsp; · &nbsp; Copper roofs have stairs</small>'+
 '<p>Walk left of the cathedral altar to reach the monks and the priests’ crypt. Shops face Lantern Market. The mill hatch is beside the wheel.</p>'
}
