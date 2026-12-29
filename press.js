// The undercroft has its own permanent encounter IDs. A player can find
// the names before accepting Hester's quest. Keep both states independent.
export const pressName='The Tithe Press';
export const workshops=[
 ['Hatch',0,12,'NE'],['Stamping Hall',0,-4,'NSE'],['Name Vault',0,-20,'S'],
 ['Cooperage',18,12,'NW'],['Wheel Pit',18,-4,'NSW'],['Wick Chapel',18,-20,'S']
].map(([name,x,z,doors])=>({name,x,z,doors,w:7,d:6}));
export const shopAt=(x,z)=>workshops.find(h=>Math.abs(x-h.x)<h.w&&Math.abs(z-h.z)<h.d);
export const crew=[
 [-3,7,'husk'],[1,-3,'waxbound'],[-3,-7,'hound'],
 [14,10,'hound'],[21,13,'husk'],[15,-5,'skeleton'],[21,-6,'wraith'],
 [18,-20,'waxbound'],[21,-23,'skeleton'],[-3,-20,'waxbound'],[3,-22,'wraith']
];
export const vaultGuards=crew.flatMap(([x,z],i)=>shopAt(x,z)===workshops[2]?[i]:[]);
export const crates=[
 {x:4.9,z:9,red:2,gold:9},{x:18,z:16,gear:'apron',gold:17},
 {x:18,z:-24,blue:2,red:1,gold:44},{x:-5,z:-22,gear:'signet',gold:28}
];
export const pressQuest={name:'For Every Living Soul',giver:'Hester',role:'Waxworker',home:'Candle Farm · east hives',xp:90,gold:45,prize:'Crown of Tapers',gear:'tapers',
 offer:'I made a funeral candle for my brother. Yesterday I found a second one stamped with his name. He was beside me when I found it. Pip hears a press beneath his mill. Will you look?',
 clue:'Inside Barley Mill, look down by the hearth. Stop the drive wheel in the east pit to lift the gate in Stamping Hall. Follow the red carpet north to the Name Vault.',
 reply:'The wheel has fallen silent.',
 end:'Hester has stopped making candles for the cathedral.'};
export const answer=s=>s.imprint==='ash'?'The dead have no use for a list of the living. My brother says he slept without a dream. I saved the ashes in his candle tin.':'I held the casting to the light. My brother’s name is here, and so is mine. Below them, in a different hand, someone has written “Eastwatch”.';
export const outcome=s=>s.imprint==='ash'?'The tablets are ash. Hester lights a vigil for the village.':'Hester keeps the cast. A line of tiny letters points to Eastwatch.';
export const pressGoal=s=>s.imprint?'Return south to the hatch · Find Hester':s.brake?'Stamping Hall · North to the Name Vault':'Stop the drive wheel · East pit';
export function namesPage(){
 return ['Name Vault · Last impression','<section class="request"><h3>The living tithe</h3><p>There are no dates of death. Each tablet bears a living villager’s name beside the mark of a bell without a rope. A shipping tag reads “Eastwatch”.</p><p>The mould cracks in your hands. You have one chance.</p><div class="lots"><button data-imprint="ash"><b>Burn the wax</b><span>Erase every name</span></button><button data-imprint="cast"><b>Take a cast</b><span>Keep the evidence</span></button></div></section>','Decide later',null]
}
export function pressMap(s){
 const tile=(x,z,w,h,cl='')=>'<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+h+'" class="'+cl+'"/>';
 const rooms=workshops.map(h=>{
  const {x,z,w,d,name,doors}=h,i=workshops.indexOf(h);
  const note=['Exit',s.brake?'Gate raised':'Gate shut',s.imprint?'Silent':'Names','Stores',s.brake?'Stopped':'Brake','Altar'][i];
  return (doors.includes('N')?tile(x-2,z-d-4,4,4):'')+(doors.includes('E')?tile(x+w,z-2,4,4):'')+
   tile(x-w,z-d,2*w,2*d,h===shopAt(s.x,s.z)?'here':'')+'<g transform="translate('+x+' '+z+') scale(.17)"><text y="-3">'+name+'</text><text y="13" class="sub">'+note+'</text></g>'
 }).join('');
 return '<svg class="plan deep" viewBox="-50 -142 190 243" aria-label="Tithe Press, north at top"><g transform="scale(5)" stroke-width=".2">'+rooms+'</g><g transform="translate('+s.x*5+' '+s.z*5+') rotate('+(-s.yaw*180/Math.PI)+')"><path class="pin" d="M0 -9L6 6L0 3L-6 6Z"/></g></svg><small>'+s.pressKills.length+' / '+crew.length+' defeated · '+s.pressLoot.length+' / '+crates.length+' chests</small><p>'+pressGoal(s)+'</p>'
}
