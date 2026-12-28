// Positions are shared by the world, journal, compass and interactions.
export const patches=[
 [5,3.6,'High Street'],[-11.4,-49,'Abbey road'],[61,2.6,'Eastwatch road'],
 [12.5,61,'Farm road'],[-56,-1,'West road']
];
export const graves=[
 {name:'Osric',plot:[-29,-8.75],spawn:[-26,-7.2]},
 {name:'Lysa',plot:[-23,-8.75],spawn:[-21.5,-10.42]},
 {name:'Bramwell',plot:[-29,-12],spawn:[-30.5,-10.42]}
];
export const inYard=({x,z})=>x> -36&&x< -16&&z< -3.3&&z> -17;
export const widow=[-2.45,23.95],letter=[68,29.4];
export const bells=[[-12,-81,'Low',196],[-8,-81,'Middle',294],[-4,-81,'High',392]];
export const song=[2,0,1];
export const quests={
 herbs:{name:'Five for the Fever',place:'Lowmere and the Marches',xp:50,gold:0},
 graves:{name:'Earth to Earth',place:'Parish Yard',xp:45,gold:30},
 ferry:{name:'The Last Crossing',place:'Mirror Tarn',xp:35,gold:25},
 song:{name:'The Abbey Peal',place:'Briar Abbey',xp:60,gold:40}
};
export function newQuests(){
 return {picked:[],buried:[],peal:0,post:0,track:''}
}
export function restoreQuests(s){
 const valid=(arr,n)=>[...new Set(Array.isArray(arr)?arr:[])].filter(i=>Number.isInteger(i)&&i>=0&&i<n);
 // A full dose gathered before the five-plant update still cures Nell.
 s.picked=s.herb||s.nell?patches.map((_,i)=>i):valid(s.picked,patches.length);
 s.herb=s.picked.length===patches.length;
 s.buried=valid(s.buried,graves.length);
 for(const k of ['post','peal'])if(![0,1,2,3].includes(s[k]))s[k]=0;
 if(!Object.hasOwn(quests,s.track)||done(s,s.track))s.track='';
 return s
}
export function done(s,key){
 return {herbs:!!s.nell,graves:s.buried?.length===graves.length,ferry:s.post===3,song:s.peal===song.length}[key]
}
export function sideXP(s){
 return ['graves','ferry','song'].reduce((xp,k)=>xp+(done(s,k)?quests[k].xp:0),0)
}
export function journal(s,first,art,bell){
 const fallen=graves.filter((_,i)=>s.fieldKills.includes(first+i)).length;
 const left=patches.filter((_,i)=>!s.picked.includes(i)).map(p=>p[2]);
 const info={
  herbs:[art[2],s.herb?'Take the cure to Nell':s.picked.length+' / 5 gathered',
   !s.met?'Speak to Nell on High Street. Five blue feverwort plants will make enough medicine for two.':
   s.herb?'Return to Nell near the well. Save the second dose for Tomas.':'Find one blue bloom at each remaining spot. '+left.join(' · ')+'.',
   'Nell can tend the mill again. You made enough medicine for Tomas, too.'],
  graves:[art[0],fallen+' slain · '+s.buried.length+' / 3 buried',
   'Pass under the arch north of Lion Fountain in western Lowmere. Defeat the three skeletons. Carry each set of bones to its blue-lit grave and bury it.',
   'Three candles burn for Osric, Lysa and Bramwell. The dead are quiet.'],
  ferry:[art[3],['Find the letter','Deliver the letter','Ring the south bell'][s.post],
   ['A satchel washed up on the jetty at the north shore of Mirror Tarn. Follow the east road, then ride southeast.',
    '“Ada, when the south bell rings, I’ll know the way home.” Bring the letter to the woman holding a candle beside the south belfry.',
    'Ada asks for one last toll. Ring the south bell beside her.'][s.post],
   'Ada heard the answering call of an oar on the water.'],
  song:[bell,s.peal+' / 3 notes',
   'Silence the guardians at Briar Abbey, north of Lowmere. Sound the three bronze bells in the order carved on the lintel. “First the lark, then the roots, last the heart.” A wrong note resets the peal.',
   'The abbey sings again. The lark, the roots, the heart.']
 };
 return '<div class="questList">'+Object.entries(quests).map(([key,q])=>{
  const [icon,stage,body,end]=info[key],complete=done(s,key),tracked=s.track===key;
  return '<section class="questEntry'+(tracked?' chosen':'')+(complete?' completed':'')+'">'+
   '<header>'+icon+'<div><small>'+q.place+'</small><h3>'+q.name+'</h3></div></header>'+
   '<b>'+(complete?'✦ Completed':stage)+'</b><p>'+(complete?end:body)+'</p>'+
   '<footer><span>'+q.xp+' XP'+(q.gold?' · '+q.gold+' gold':'')+'</span>'+
   (complete?'':'<button data-track="'+key+'" aria-pressed="'+tracked+'">'+(tracked?'Stop tracking':'Track quest')+'</button>')+'</footer></section>'
 }).join('')+'</div><p class="questHelp">'+(s.zone?'Return to the surface to follow these leads.':s.track?'Your compass follows '+quests[s.track].name+'. Stop tracking to resume local guidance.':'Track a quest to guide your compass. You can also explore and complete any lead on your own.')+'</p>'
}

export function questGoal(s,foes,first){
 const dist=p=>Math.hypot(s.x-p[0],s.z-p[1]);
 const closest=points=>points.sort((a,b)=>dist(a)-dist(b))[0];
 const goal=(text,p,y=1.75)=>[text,p[0],p[1],y];
 if(s.track==='graves'){
  const ready=graves.filter((g,i)=>s.fieldKills.includes(first+i)&&!s.buried.includes(i));
  if(ready.length)return goal('Bury the remains · '+s.buried.length+'/3',closest(ready.map(g=>g.plot)),1.45);
  if(!inYard(s))return goal('Enter Parish Yard',[-26,-5.75],2.65);
  const live=graves.flatMap((g,i)=>s.fieldKills.includes(first+i)?[]:[[foes[first+i].x,foes[first+i].z]]);
  if(live.length)return goal('Defeat the skeletons · '+(3-live.length)+'/3',closest(live),2.2)
 }
 if(s.track==='ferry'){
  if(s.post===2)return goal('Ring the south bell',[0,27.6],3);
  if(s.post===1)return goal('Bring the letter to Ada',widow,2.2);
  return goal('Search the jetty at Mirror Tarn',letter,1.35)
 }
 if(s.track==='song'){
  const guards=foes.filter(e=>e.obj.visible&&e.id<3);
  if(guards.length&&dist(bells[1])<20)return goal('Clear the abbey guard',closest(guards.map(e=>[e.x,e.z])),2.4);
  return goal('Sound the abbey peal · '+s.peal+'/3',bells[1],2.85)
 }
 if(!s.met||s.herb)return goal(s.herb?'Take the cure to Nell':'Speak with Nell',[-2.1,1],2.2);
 const plant=closest(patches.filter((_,i)=>!s.picked.includes(i)));
 return goal('Feverwort · '+s.picked.length+'/5 · '+plant[2],plant,1.45)
}

// Both keyboard and touch use the same proximity prompts.
export function questActions(s,first,at){
 patches.forEach(([x,z],i)=>{
  if(!s.picked.includes(i))at({quest:'herbs',i},x,z,'Gather feverwort · '+s.picked.length+'/5',2.5)
 });
 graves.forEach(({name,plot},i)=>{
  if(s.fieldKills.includes(first+i)&&!s.buried.includes(i))at({quest:'graves',i},...plot,'Bury '+name+'’s bones',2.5)
 });
 if(!s.post)at({quest:'ferry',i:0},...letter,'Search the satchel');
 at({quest:'ferry',i:1},...widow,s.post===1?'Deliver the letter':'Speak with Ada');
 bells.forEach(([x,z,note],i)=>at({quest:'song',i},x,z,'Ring the '+note.toLowerCase()+' bell',2.5))
}

export function questMap(body,s,roads,target){
 const scale=roads?2:4,r=roads?5:3;
 const visible=(x,z)=>roads||(Math.abs(x)<40&&Math.abs(z-5)<26);
 const mark=(x,z,angle=0)=>'transform="translate('+scale*x+' '+scale*z+') rotate('+angle+')"';
 let pins='',legend=[];
 if(s.track==='herbs'&&s.met){
  patches.forEach(([x,z],i)=>{
   if(!s.picked.includes(i)&&visible(x,z))pins+='<circle '+mark(x,z)+' r="'+r+'" style="fill:#6afaff;stroke:#175154"/>'
  });
  if(pins)legend.push('Blue dots mark feverwort')
 }
 if(target){
  const [,x,z]=target;
  if(visible(x,z)){
   pins+='<rect '+mark(x,z,45)+' x="'+(-r)+'" y="'+(-r)+'" width="'+2*r+'" height="'+2*r+'" style="fill:#ffda7f;stroke:#fff2cf"/>';
   legend.push('◆ '+target[0])
  }else legend.push('See countryside map for '+quests[s.track].name)
 }
 return body.replace('</svg>',pins+'</svg>')+(legend.length?'<p class="questKey">'+legend.join(' · ')+'</p>':'')
}
