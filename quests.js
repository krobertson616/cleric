// Positions are shared by the world, journal and interactions.
export const patches=[
 [5,3.6,'High Street'],[-11.4,-49,'Abbey road'],[61,2.6,'Eastwatch road'],
 [12.5,61,'Farm road'],[-56,-1,'West road']
];
// One random pick per district keeps Nell's directions useful. Save coordinates,
// not just a seed, so a revision of the planting sites cannot move old blooms.
const beds=[
 [[-4.6,3.96],[5.4,4.2],[-4.6,6.4],[5.3,6.6],[-4.9,10.3],[4.9,11.2],[-4.9,14.6],[4.8,15.5],[-3.1,18.6],[3.1,18.25]],
 [[-5,-30],[-11,-32],[-7.7,-41],[-14.5,-42],[-16.8,-51],[-11.1,-54],[-16.8,-58],[-11,-61],[-9.1,-67],[-15,-67.5]],
 [[47,-2],[50,4],[55,-2],[59,4],[63,-4],[70,-1],[76,-9],[85,-3],[90,-9],[98,-1.1]],
 [[5,38],[11,42],[7,49],[15.8,54],[11,59],[18,63],[12,69],[18,74],[10,80],[15,82]],
 [[-46,4],[-50,-2],[-57,5.3],[-64,1.6],[-71,10.5],[-76,6],[-82,12],[-87,6],[-94,12],[-100,3.3]]
];
function scatter(){
 return beds.map(pool=>pool[Math.floor(Math.random()*pool.length)].slice())
}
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
 herbs:{name:'Five for the Fever',giver:'Nell',role:'Millwright',home:'High Street',xp:50,gold:0,
  offer:'My brother and I took sick after drinking from the well. Five blue feverwort blooms will make two doses. Will you gather them for us?',
  clue:'Search the grass along High Street and both sides of each road beyond the gates. One bloom grows along each route.',
  reply:'My hands have stopped shaking. Take the other dose to Tomas in the chapel. Please, hurry.',
  end:'Nell is back on her feet. You made enough medicine for Tomas, too.'},
 graves:{name:'Earth to Earth',giver:'Silas',role:'Gravedigger',home:'Lion Square',xp:45,gold:30,
  offer:'I buried Osric, Lysa and Bramwell myself. Last night all three came walking out of the yard. Will you put them to rest?',
  clue:'Pass under the arch north of Lion Fountain. Defeat the skeletons and bury the bones on each of the three stones. A candle will burn for each soul.',
  reply:'I counted three flames from the gate tonight. For the first time in weeks, I can leave my shovel by the door.',
  end:'Three candles burn in Parish Yard. The dead are quiet.'},
 ferry:{name:'The Last Crossing',giver:'Ada',role:'Ferryman’s widow',home:'South belfry',xp:35,gold:25,
  offer:'I’ve kept this candle burning since the fog took my husband. They found his boat on Mirror Tarn. Did anything else wash ashore?',
  clue:'Take the east road, then turn southeast. Search the jetty on the north shore of Mirror Tarn for the ferryman’s satchel.',
  reply:'Did you hear it too? The splash of his oar, just as the bell fell silent. I can put the candle out now.',
  end:'Ada heard an oar answer the bell across the still water.'},
 song:{name:'The Abbey Peal',giver:'Ivo',role:'Bell keeper',home:'Chapel steps',xp:60,gold:40,
  offer:'The bells of Briar Abbey once called travelers home before nightfall. Drive off the guardians and sound the old peal for me.',
  clue:'Follow the north road to Briar Abbey. Clear the guardians and ring the three bells in order. “First the lark, then the roots, last the heart.” A wrong note resets the peal.',
  reply:'I heard it all the way from the chapel steps. Now even a stranger lost on the north road can find shelter.',
  end:'The abbey sings again. The lark, the roots, the heart.'}
};
export function newQuests(){
 return {flowers:scatter(),picked:[],buried:[],peal:0,post:0,track:'',contracts:{}}
}
export const active=(s,key)=>s.contracts?.[key]==='active';
export const done=(s,key)=>s.contracts?.[key]==='paid';
function objectiveMet(s,key){
 switch(key){
  case 'herbs':return !!s.herb;
  case 'graves':return s.buried.length===graves.length;
  case 'ferry':return s.post===3;
  case 'song':return s.peal===song.length
 }
}
export const ready=(s,key)=>active(s,key)&&objectiveMet(s,key);
export function restoreQuests(s,raw=s){
 const valid=(arr,n)=>[...new Set(Array.isArray(arr)?arr:[])].filter(i=>Number.isInteger(i)&&i>=0&&i<n);
 s.picked=s.herb||s.nell?patches.map((_,i)=>i):valid(s.picked,patches.length);
 s.herb=s.picked.length===patches.length;
 s.buried=valid(s.buried,graves.length);
 for(const k of ['post','peal'])if(![0,1,2,3].includes(s[k]))s[k]=0;
 // Old side quests paid immediately. Preserve both those payouts and unfinished work.
 const previous=raw.contracts;
 // Migrate existing searches with stable sites and pick IDs.
 const original=patches.map(([x,z])=>[x,z]);
 if(!Array.isArray(raw.flowers)&& (s.picked.length||s.met))s.flowers=original;
 else if(Array.isArray(raw.flowers))s.flowers=beds.map((pool,i)=>{
  const p=raw.flowers[i];
  return [...pool,original[i]].find(([x,z])=>x===p?.[0]&&z===p?.[1])||original[i]
 });
 const started={herbs:s.met||s.picked.length,graves:s.buried.length,ferry:s.post,song:s.peal};
 s.contracts={};
 for(const key of Object.keys(quests)){
  const paid=key==='herbs'?s.nell:objectiveMet(s,key)&&(!previous||previous[key]==='paid');
  if(paid)s.contracts[key]='paid';
  else if(started[key]||previous?.[key]==='active')s.contracts[key]='active'
 }
 s.met=!!s.contracts.herbs;
 if(!active(s,s.track))s.track='';
 return s
}
export function sideXP(s){
 return ['graves','ferry','song'].reduce((xp,k)=>xp+(done(s,k)?quests[k].xp:0),0)
}
export function questGoal(s,key,first){
 const q=quests[key];
 if(ready(s,key))return 'Return to '+q.giver+' · '+q.home;
 if(key==='herbs')return 'Gather feverwort · '+s.picked.length+'/5';
 if(key==='graves'){
  const fallen=graves.filter((_,i)=>s.fieldKills.includes(first+i)).length;
  return 'Parish Yard · '+fallen+'/3 slain · '+s.buried.length+'/3 buried'
 }
 if(key==='ferry')return ['Search the jetty at Mirror Tarn','Bring the letter to Ada','Ring the south bell'][s.post];
 return 'Briar Abbey · '+s.peal+'/3 notes'
}
function clue(s,key){
 if(key==='ferry'&&s.post===1)return '“Ada, when the south bell rings, I’ll know the way home.” Deliver the letter to Ada at the south belfry.';
 if(key==='ferry'&&s.post===2)return 'Ada asks for one last toll. Ring the south bell beside her.';
 if(key==='herbs'&&s.picked.length)return 'Look for blue flowers. Still to search — '+patches.filter((_,i)=>!s.picked.includes(i)).map(p=>p[2]).join(' · ')+'.';
 return quests[key].clue
}
function reward(q){return q.xp+' XP'+(q.gold?' · '+q.gold+' gold':'')}
function artFor(key,art,bell){return {herbs:art[2],graves:art[0],ferry:art[3],song:bell}[key]}
export function conversation(s,key,art,bell){
 const q=quests[key],turnIn=ready(s,key),deliver=key==='ferry'&&active(s,key)&&s.post===1;
 const quote=turnIn?q.reply:deliver?'That’s his handwriting… Would you ring the south bell once for him?':active(s,key)?'Have you found your way, cleric?':q.offer;
 const detail=turnIn?'':deliver?'Hand Ada the ferryman’s letter.':clue(s,key);
 const body='<section class="request"><header>'+artFor(key,art,bell)+'<h3>'+q.name+'</h3></header>'+
  '<blockquote>“'+quote+'”</blockquote>'+(detail?'<p>'+detail+'</p>':'')+
  '<footer>'+(turnIn?'Claim':'Reward')+' &nbsp; <b>'+reward(q)+'</b></footer></section>';
 return [q.giver+' · '+q.role,body,turnIn?'Claim reward':deliver?'Give letter':active(s,key)?'Back':'Accept quest',turnIn||deliver||!active(s,key)?'Maybe later':null]
}
export function journal(s,first,art,bell){
 const keys=Object.keys(quests).filter(k=>active(s,k)||done(s,k)).sort((a,b)=>Number(done(s,a))-Number(done(s,b)));
 if(!keys.length)return '<section class="blankJournal"><strong>!</strong><h3>No quests yet</h3><p>Look for a gold exclamation point above a villager. Start with Nell on High Street near the well.</p><p>Return to the same villager when a gold question mark appears to collect your reward.</p></section>';
 return '<div class="questList">'+keys.map(key=>{
  const q=quests[key],complete=done(s,key),tracked=s.track===key;
  const body=complete?q.end:ready(s,key)?'Speak with '+q.giver+' to collect your reward.':clue(s,key);
  return '<section class="questEntry'+(tracked?' chosen':'')+(complete?' completed':'')+'">'+
   '<header>'+artFor(key,art,bell)+'<div><small>'+q.giver+' · '+q.home+'</small><h3>'+q.name+'</h3></div></header>'+
   '<b>'+(complete?'✦ Completed':questGoal(s,key,first))+'</b><p>'+body+'</p>'+
   '<footer><span>'+reward(q)+'</span>'+
   (complete?'':'<button data-track="'+key+'" aria-pressed="'+tracked+'">'+(tracked?'Hide progress':'Show progress')+'</button>')+'</footer></section>'
 }).join('')+'</div><p class="questHelp">! &nbsp; Quest available &nbsp; · &nbsp; ? &nbsp; Return for reward</p>'
}

// World encounters remain playable independently of accepting a request.
export function questActions(s,first,at){
 if(active(s,'herbs'))s.flowers.forEach(([x,z],i)=>{
  if(!s.picked.includes(i))at({quest:'herbs',i},x,z,'Gather feverwort · '+s.picked.length+'/5',2.5)
 });
 if(active(s,'graves'))graves.forEach(({name,plot},i)=>{
  if(s.fieldKills.includes(first+i)&&!s.buried.includes(i))at({quest:'graves',i},...plot,'Bury '+name+'’s bones',2.5)
 });
 if(active(s,'ferry')&&!s.post)at({quest:'ferry',i:0},...letter,'Search the satchel');
 if(s.contracts.song)bells.forEach(([x,z,note],i)=>at({quest:'song',i},x,z,'Ring the '+note.toLowerCase()+' bell',2.5))
}
