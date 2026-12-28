// Room bounds drive masonry, map and location labels. Doors also define
// the corridors, so the map always shows the path the player can walk.
export const halls=[
 ['Descent',0,12,'N'],
 ['Crossing',0,-4,'NSEW'],
 ['Bone Choir',0,-20,'NSEW'],
 ['Black Nave',0,-40,'S'],
 ['Vestry',-18,12,'N'],
 ['Ossuary',-18,-4,'NSE'],
 ['Skull Vault',-18,-20,'SE'],
 ['Armory',18,12,'N'],
 ['Cold Baths',18,-4,'NSW'],
 ['Pale Chapel',18,-20,'SW']
].map(([name,x,z,doors])=>({name,x,z,doors,w:z===-40?10:7,d:z===-40?10:6}));
export const hallAt=(x,z)=>halls.find(h=>Math.abs(x-h.x)<h.w&&Math.abs(z-h.z)<h.d);
// IDs are saved, so append future additions. The last member of each tuple
// is the new sheet frame. Unarmored skeletons use the parish sprite.
export const buried=[
 [-2,7,'skeleton'],[2,-1,'skeleton'],[-2,-7,'skeleton',1],[4,-7,'wraith',2],
 [-15,-6,'skeleton'],[-20,-3,'skeleton',1],[-19,10,'wraith',2],
 [-16,13,'skeleton'],[-21,-20,'wraith',2],[-16,-18,'skeleton',1],
 [16,-2,'wraith',2],[21,-6,'skeleton'],[17,9,'skeleton',1],[21,13,'skeleton',1],
 [17,-19,'wraith',2],[22,-22,'skeleton'],
 [-3,-20,'skeleton',1],[3,-20,'skeleton',1],[0,-24,'wraith',2],
 [0,-41,'warden',0]
];
export const prelate=buried.findIndex(a=>a[2]==='warden');
export const choirAlive=s=>buried.filter(([x,z],i)=>hallAt(x,z)===halls[2]&&!s.deepKills.includes(i)).length;
export const caches=[
 {x:4.84,z:-8.6,red:2,gold:12},
 {x:-18,z:16,gear:'frost',red:1,gold:20},
 {x:18,z:16,gear:'plate',gold:25},
 {x:-18,z:-24,gear:'wing',blue:1,gold:18},
 {x:18,z:-24,red:2,blue:2,gold:40},
 {x:0,z:-48,gear:'knell',gold:85}
];
export const deepXP=i=>i===prelate?150:[20,30,35][buried[i]?.[3]??0]||0;
export function deepMap(s){
 const connections=halls.map(({x,z,w,d,doors})=>
  (doors.includes('N')?'<rect x="'+(x-2)+'" y="'+(z-d-4)+'" width="4" height="4"/>':'')+
  (doors.includes('E')?'<rect x="'+(x+w)+'" y="'+(z-2)+'" width="4" height="4"/>':'')).join('');
 const rooms=halls.map(h=>{
  const {x,z,w,d,name}=h;
  const i=caches.findIndex(c=>hallAt(c.x,c.z)===h);
  const sub=h===halls[0]?'Exit':h===halls[2]?s.tolled?'Gate open':'Bell':i<0?'':s.deepLoot.includes(i)?'Claimed':'Chest';
  return '<g transform="translate('+x+' '+z+')"><rect x="'+(-w)+'" y="'+(-d)+'" width="'+2*w+'" height="'+2*d+'" class="'+(hallAt(s.x,s.z)===h?'here':'')+'"/><g transform="scale(.19)"><text y="-2">'+name+'</text><text y="12" class="sub">'+sub+'</text></g></g>'
 }).join('');
 return '<svg class="plan deep" viewBox="-156 -263 312 367" aria-label="Catacombs, north at top"><g transform="scale(5)" stroke-width=".2">'+connections+rooms+'</g>'+
 '<g transform="translate('+s.x*5+' '+s.z*5+') rotate('+(-s.yaw*180/Math.PI)+')"><path class="pin" d="M0 -9L6 6L0 3L-6 6Z"/></g></svg>'+
 '<small>'+s.deepKills.length+' / '+buried.length+' defeated &nbsp; · &nbsp; '+s.deepLoot.length+' / '+caches.length+' treasures</small>'+
 '<p>South stair to the crypt. The bell in the Bone Choir opens the Black Nave.</p>'
}
