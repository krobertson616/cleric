import {ways,posts,relays} from './frontier.js?v=0.31.0';
import {graves} from './quests.js?v=0.31.0';
// World coordinates are shared by the roads, map, shrines and their defenders.
import {beyond} from './buildings.js?v=0.31.0';
export const outside=({x,z})=>beyond(x,z);
export const shrines=[
 {name:'Briar Abbey',x:-8,z:-86,guard:[[1,9,'husk'],[-4,4,'wraith'],[4,1,'husk']]},
 {name:'Eastwatch',x:123,z:0,guard:[[-9,2,'hound'],[-6,-4,'hound'],[-2,2,'wraith']]},
 {name:'Candle Farm',x:8,z:98,guard:[[-2,-8,'husk'],[3,-3,'hound']]},
 {name:'Ashen Graves',x:-123,z:1,guard:[[9,0,'husk'],[4,4,'husk'],[2,-4,'wraith']]}
];
export const defenders=shrines.flatMap(({x,z,guard},site)=>guard.map(([a,b,kind])=>[x+a,z+b,kind,site]));
// Append to keep field kill IDs stable across checkpoints.
export const firstGrave=defenders.length;
defenders.push(...graves.map(g=>[...g.spawn,'skeleton',-1]));
relays.forEach(([,x,z],i)=>{
 for(const [dx,dz,kind] of [[-8,-2,'hound'],[5,6,i?'wraith':'husk'],[7,-5,i?'husk':'wraith']])
  defenders.push([x+dx,z+dz,kind,4+i])
});
// Append the wreck guard after the beacon patrols to preserve saved kill IDs.
defenders.push([231,47,'hound',6],[244,41,'wraith',6],[233,40,'husk',6]);
export const roads=[
 [[-8,-32],[-8,-37],[-14,-49],[-14,-62],[-8,-77],[-8,-86]],
 [[44,3],[59,1],[73,-6],[92,-6],[112,0],[123,0]],
 [[8,44],[8,49],[15,61],[15,76],[8,90],[8,98]],
 [[-44,3],[-54,1],[-75,9],[-94,9],[-114,1],[-123,1]],
 [[-8,-86],[35,-83],[63,-70],[98,-68],[113,-42],[123,0],[123,38],[102,68],[68,85],[42,85],[8,98],
 [-35,93],[-60,79],[-94,76],[-119,48],[-123,1],[-116,-32],[-95,-58],[-59,-71],[-8,-86]],...ways
];
export function nearestShrine(s){
 const dist=p=>Math.hypot(s.x-p.x,s.z-p.z);
 return shrines.reduce((a,b)=>dist(a)<dist(b)?a:b)
}
export function provinceMap(s){
 const xy=(a,b)=>a*.39+' '+b*.39;
 const line=p=>'<path d="M'+p.map(([x,z])=>xy(x,z)).join('L')+'"/>';
 const label=(name,x,z,lit=false,dy=-11)=>'<g transform="translate('+xy(x,z)+')"><circle class="'+(lit?'done':'')+'" r="5"/><text y="'+dy+'">'+name+'</text></g>';
 return '<svg class="plan trails province" viewBox="-317 -234 634 468" aria-label="The outer roads, north at top">'+
  '<rect x="-292" y="-216" width="584" height="432" rx="12"/>'+
  roads.map(line).join('')+label('Lowmere',0,0,true)+label('Candle Farm',8,98,true,20)+label('Reedcross',565,300,true,20)+
  posts.map(([name,x,z],i)=>label(name,x,z,i<4?s.outposts.includes(i):s.signals.includes(i-4),i===5?21:-13)).join('')+
  '<g transform="translate('+xy(s.x,s.z)+') rotate('+(-s.yaw*180/Math.PI)+')"><path class="pin" d="M0 -11L7 8L0 3L-7 8Z"/></g></svg>'+
  '<small>Outer roads · '+s.outposts.length+'/4 waystones · '+s.signals.length+'/2 beacons</small><p>Reedcross lies southeast beyond Mirror Tarn. Hold Shift on horseback to gallop.</p>'
}
export function trailMap(s){
 const pin=(x,z)=>2*x+' '+2*z;
 return '<svg class="plan trails" viewBox="-320 -230 640 484" aria-label="The Lowmere Marches, north at top">'+
 '<rect x="-312" y="-226" width="624" height="472" rx="9"/>'+
 '<ellipse cx="136" cy="81" rx="42" ry="27" fill="#1b435c"/>'+
 roads.slice(0,5).map(line=>'<path d="M'+line.map(([x,z])=>pin(x,z)).join('L')+'"/>').join('')+
 '<rect x="-92" y="-68" width="184" height="160" rx="4" class="here"/><text y="14">Lowmere</text>'+
 shrines.map(({x,z,name},i)=>'<g transform="translate('+pin(x,z)+')"><circle class="'+(s.shrines.includes(i)?'done':'')+'" r="7"/><text y="-17">'+name+'</text></g>').join('')+
 '<text x="136" y="85">Mirror Tarn</text>'+
 (!s.riding?'<text transform="translate('+pin(s.horse.x,s.horse.z)+')" y="27">Rowan</text>':'')+
 '<g transform="translate('+pin(s.x,s.z)+') rotate('+(-s.yaw*180/Math.PI)+')"><path class="pin" d="M0 -12L8 8L0 3L-8 8Z"/></g></svg>'+
 '<small>'+s.shrines.length+' / 4 shrines restored · Gold marks the unlit shrines</small>'+
 '<p>Leave through any gate. Defeat each shrine’s guardians and kindle its flame. The ring road connects all four.</p>'
}
