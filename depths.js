// Keep the first four encounter IDs stable for existing checkpoints.
export const spawns=[
 [-7.6,8.7],[7.6,9],[4.6,.5],[-3.1,-4.5],
 [-16,10,'hound'],[-21,8,'hound'],
 [-16,2],[-21,0,'wraith'],[-14,-2,'hound'],
 [-18,-11,'wraith'],[-21,-8],
 [15,11],[20,9,'wraith'],
 [16,1,'hound'],[20,3,'hound'],[22,-2,'wraith'],
 [16,-8],[20,-11,'wraith'],
 [0,-23,'warden']
];
export const enemies={
 piker:{hp:8,speed:1.61,damage:19,delay:1.52,size:2.68},
 tollkeeper:{hp:51,speed:1.54,damage:27,delay:1.13,size:3.88},
 waxbound:{hp:10,speed:1.38,damage:21,delay:1.59,size:2.69,frame:0},
 skeleton:{hp:4,speed:1.65,damage:12,delay:1.55,size:1.95,frame:0},
 husk:{hp:5,speed:2.1,damage:18,delay:1.12,size:1.93},
 hound:{hp:3,speed:3.75,damage:13,delay:1.1,size:1.67,frame:0},
 wraith:{hp:4,speed:1.85,damage:17,delay:1.75,size:2.35,frame:1},
 warden:{hp:26,speed:2.38,damage:32,delay:1.65,size:3.4,frame:2}
};
export const rooms=[
 {name:'Cinder Forge',x:-21,z:13,id:'mace',item:'Ember Mace',benefit:'+1 damage per strike'},
 {name:'Hall of Chains',x:-22,z:-2,id:'mail',item:'Pilgrim’s Mail',benefit:'+25 maximum health'},
 {name:'Sun Reliquary',x:-20,z:-13,id:'sun',item:'Sun Seal',benefit:'The western key to the vault'},
 {name:'Ash Archives',x:22,z:13,id:'book',item:'Book of Hours',benefit:'+1 maximum Grace'},
 {name:'Flooded Cloister',x:13,z:3,id:'bell',item:'Silver Clapper',benefit:'+3 m bell range'},
 {name:'Moon Crypt',x:20,z:-13,id:'moon',item:'Moon Seal',benefit:'The eastern key to the vault'},
 {name:'Vault of Vows',x:0,z:-27,id:'crown',item:'Crown of Mercy',benefit:'Each kill restores 12 health'}
];
export function roomAt(x,z){
 if(z< -15.42)return rooms[6];
 if(Math.abs(x)<10.4)return null;
 return rooms[(x>0?3:0)+(z>5.8?0:z> -4.6?1:2)]
}
export function mapPage(s){
 const has=id=>s.loot.includes(id);
 const here=roomAt(s.x,s.z);
 const px=here&&here!==rooms[6]?Math.sign(s.x)*(62+(Math.abs(s.x)-10.4)*7.62):s.x*(here?7:4.5);
 const py=here===rooms[6]?-77+(s.z+15.42)*3.8:here?s.z*6.37+26:s.z>5.8?60+(s.z-5.8)*6.4:s.z*6+25;
 const chambers=rooms.map(({name,id},i)=>{
  const x=i===6?0:i<3?-116:116,y=i===6?-103:93-i%3*67;
  return '<g transform="translate('+x+' '+y+')"><rect x="-56" y="-27" width="112" height="54" class="'+(rooms[i]===here?'here':'')+'"/><text y="-5">'+name+'</text><text y="14" class="sub">'+(has(id)?'✦ Claimed':i===6&&!(has('moon')&&has('sun'))?'Sealed':'◇ Chest')+'</text></g>'
 }).join('');
 return '<svg class="plan" viewBox="-176 -136 352 269" aria-label="Foundry map, north at top">'+
 '<path d="M-116 92V-41H116V92H33M-33 92H-116M0 -100V0"/><rect x="-48" y="-67" width="96" height="128" class="'+(!here?'here':'')+'"/>'+
 '<text y="-41">Casting Hall</text><text y="-19" class="sub">Sluice · Font</text><text y="39" class="sub">Cathedral stair</text>'+
 '<rect x="-49" y="59" width="35" height="61"/><rect x="14" y="59" width="35" height="61"/><text x="-32" y="113">Mill</text><text x="32" y="113">River</text>'+chambers+
 '<g transform="translate('+px+' '+py+') rotate('+(-s.yaw*180/Math.PI)+')"><path class="pin" d="M0 -9L6 6L0 3L-6 6Z"/></g></svg>'+
 '<small>'+s.kills.length+' / '+spawns.length+' defeated &nbsp; · &nbsp; '+s.loot.length+' / 7 treasures</small>'+
 '<p class="gear">'+(s.loot.length?rooms.filter(r=>has(r.id)).map(r=>'<b>'+r.item+'</b> &nbsp; '+r.benefit).join('<br>'):'Find the Sun and Moon Seals in the north wings.')+'</p>'
}
