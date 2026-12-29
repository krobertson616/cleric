// The two branches remain passable in either direction, even at high water.
export const lockName='The Salt Lock';
export const basins=[
 ['Landfall',0,17,9,6,'N'],['Headworks',0,0,9,7,'NSWE'],
 ['Salt Pans',-20,0,7,7,'EN'],['The Scales',-20,-18,7,7,'SE'],
 ['Reed Beds',20,0,7,7,'WN'],['Ferry Dock',20,-18,7,7,'SW'],
 ['Toll House',0,-18,9,7,'WES']
].map(([name,x,z,w,d,doors])=>({name,x,z,w,d,doors}));
export const basinAt=(x,z)=>basins.find(b=>Math.abs(x-b.x)<b.w&&Math.abs(z-b.z)<b.d);
export const tideGuard=[
 [-3.7,14,'skeleton'],[5,13,'skeleton'],[3,0,'piker'],[-5,-4,'hound'],
 [-18,3,'husk'],[-23,-4,'piker'],[-24,-15,'wraith'],[-17,-21,'skeleton'],
 [16,4,'hound'],[23,0,'hound'],[18,-16,'piker'],[22,-20,'wraith'],
 [0,-18,'tollkeeper']
];
export const keeper=tideGuard.length-1;
export const salvage=[
 {x:3.4,z:21,red:2,blue:1,gold:11},{x:-24,z:-23,gear:'sounder',gold:28},
 {x:25,z:-17,gear:'tidecoat',gold:31},{x:6,z:-23,gear:'saltglass',gold:66}
];
export const wet=(s,x,z)=>!s.unbound&&Math.abs(x)>13&&Math.sign(x)===(s.flowWest?-1:1)&&z<7&&z> -25;
export const lowSide=s=>s.flowWest?'east':'west';
export function lockGoal(s){
 if(s.unbound)return 'South through the open grate · Exit at Landfall';
 if(s.lockKills.includes(keeper))return 'Cut the bell rope · North wall of the Toll House';
 if(basinAt(s.x,s.z)===basins[6])return 'Tollkeeper · Step diagonally out of the cross';
 if(wet(s,s.x,s.z))return 'High water slows you · Follow the channel north';
 if(s.z< -11)return 'Turn inward to the Toll House';
 return 'Reach the Toll House · '+(s.flowWest?'East':'West')+' channel dry'
}
export const lockQuest={name:'The Sunken Roll',giver:'Linn',role:'Reed cutter',home:'Reedcross · village green',xp:115,gold:84,gear:'reedknot',prize:'Widow’s Knot',
 offer:'My husband drowned at Eastwatch six winters ago. His voice came up through a reed this morning. He was reading the names of children here in the village. Please make him stop.',
 clue:'Take the north road to Copper Gate, then follow the west road to Eastwatch. Enter the tower behind the shrine. A wheel sends water down one of two channels. Both reach the bell.',
 reply:'That was his work, reading the roll at the ferry. I knew every name until you got to the last one. Northglass. That is where the ferrymen took their orders.',
 end:'The reeds are quiet. The order to carry living souls came from Northglass, in the far northwest.'};
export function lockClue(s){
 if(s.unbound)return 'The severed rope bears a lead seal from Northglass. Take it to Linn on the green at Reedcross.';
 if(s.zone===5)return lockGoal(s)+'. The brass wheel in Headworks changes the water level.';
 const evidence=s.imprint==='cast'?'Hester’s cast shows a passage through the west salt pans. ':s.imprint==='ash'?'A brass ferry token survived the fire. It shows a wheel and two channels. ':'';
 return evidence+(s.rescue==='home'?'Merren remembers a blue lamp over the sluice directly behind Eastwatch shrine. Follow the road west from Copper Gate.':lockQuest.clue)
}
export function lockMap(s){
 const rect=(x,z,w,d,k='')=>'<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+d+'" class="'+k+'"/>';
 const plan=basins.map(b=>{
  const {x,z,w,d,name,doors}=b;
  const status=b===basins[0]?'Exit':b===basins[1]?'Wheel':b===basins[6]?(s.unbound?'Silent':'Bell'):wet(s,x,z)?'Flooded':'Dry';
  return (doors.includes('N')?rect(x-2,z-d-4,4,4):'')+(doors.includes('E')?rect(x+w,z-2,4,4):'')+
   rect(x-w,z-d,w*2,d*2,basinAt(s.x,s.z)===b?'here':'')+
   '<g transform="translate('+x+' '+z+') scale(.17)"><text y="-3">'+name+'</text><text y="13" class="sub">'+status+'</text></g>'
 }).join('');
 return '<svg class="plan deep" viewBox="-148 -135 296 265" aria-label="Salt Lock, north at top"><g transform="scale(5)" stroke-width=".18">'+plan+
 (s.unbound?'':'<path d="M-2 -9H2" style="stroke:#f37048;stroke-width:.8"/>')+
 '</g><g transform="translate('+s.x*5+' '+s.z*5+') rotate('+(-s.yaw*180/Math.PI)+')"><path class="pin" d="M0 -9L6 6L0 3L-6 6Z"/></g></svg><small>'+s.lockKills.length+' / '+tideGuard.length+' defeated · '+s.lockLoot.length+' / '+salvage.length+' chests</small><p>'+lockGoal(s)+'</p>'
}
