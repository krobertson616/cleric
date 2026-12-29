import {lockQuest,lockGoal,lockClue,tideGuard,salvage,keeper} from './salt.js?v=0.32.0';
import {escortQuest,escortGoal,escortClue,serviceRecord} from './wardens.js?v=0.32.0';
import {signalQuest} from './frontier.js?v=0.32.0';
import {pressQuest,answer,outcome,crew,crates,pressGoal} from './press.js?v=0.32.0';
import {candleQuests,waxNote,farmGoal} from './candle.js?v=0.32.0';
import {prelate} from './catacombs.js?v=0.32.0';
import {priests} from './vigil.js?v=0.32.0';
export const graves=[
 {name:'Osric',plot:[16,-5.4],spawn:[19,-5.9]},
 {name:'Lysa',plot:[22,-5.4],spawn:[21.6,-7.42]},
 {name:'Bramwell',plot:[16,-9.4],spawn:[17.8,-10.2]}
];
export const inYard=({x,z})=>x>13&&x<25&&z< -1.6&&z> -12.5;
export const widow=[-1.49,23.75],letter=[68,29.4];
export const bells=[[-12,-81,'Low',196],[-8,-81,'Middle',294],[-4,-81,'High',392]];
export const song=[2,0,1];
export const watchSite=[2.68,-6.95];
export const silent=s=>s.deepKills?.includes(prelate);
export const calling=s=>active(s,'call')&&!silent(s);
export const quests={
 ...candleQuests,lock:lockQuest,signals:signalQuest,escort:escortQuest,press:pressQuest,
 call:{name:'When the Bell Calls',giver:'Agnes',role:'Lamplighter',home:'Cathedral Square',xp:85,gold:65,
  offer:'Edric has the fever. This morning I found grave dust on my son’s feet. He swears he never left his bed. Last night I followed him. When the bell sounded under the stones, Sera came too. Will you find out who is calling them?',
  clue:'At the top of the cathedral steps, use the blue light on the right to keep watch until ten. Look back toward the square. Call the walkers by name to wake them. Or take the arch left of the altar and follow the cloister down to Brother Alden in the crypt.',
  reply:'I sat up with Edric all night. He slept through every bell. This morning he asked me why I was still holding his hand.',
  end:'The sleepwalkers are home. Agnes lights two gold lamps on the cathedral steps each night.'},
 herbs:{name:'Five for the Fever',giver:'Nell',role:'Millwright',home:'High Street',xp:50,gold:0,
  offer:'My brother and I took sick after drinking from the well. Will you gather five blue feverwort blooms and brew us two healing potions? Linnea will lend you her cauldron.',
  clue:'Look for blue flower clusters in open grass across Lowmere and the Marches. They grow back elsewhere. Bring five to Bluebell Remedies in Lantern Market.',
  reply:'My hands have stopped shaking. Take the other dose to Tomas in the cathedral. Please, hurry.',
  end:'Nell is back on her feet. Use three spare blooms at Bluebell Remedies to brew a Health Potion for yourself.'},
 graves:{name:'Earth to Earth',giver:'Silas',role:'Gravedigger',home:'Lion Square',xp:45,gold:30,
  offer:'I buried Osric, Lysa and Bramwell myself. Last night all three came walking out of the yard. Will you put them to rest?',
  clue:'Pass under the arch east of the cathedral, west of Lion Fountain. Defeat the skeletons and bury the bones on each of the three stones. A candle will burn for each soul.',
  reply:'I counted three flames from the gate tonight. For the first time in weeks, I can leave my shovel by the door.',
  end:'Three candles burn in Parish Yard. The dead are quiet.'},
 ferry:{name:'The Last Crossing',giver:'Ada',role:'Ferryman’s widow',home:'South belfry',xp:35,gold:25,
  offer:'I’ve kept this candle burning since the fog took my husband. They found his boat on Mirror Tarn. Did anything else wash ashore?',
  clue:'Take the east road, then turn southeast. Search the jetty on the north shore of Mirror Tarn for the ferryman’s satchel.',
  reply:'Did you hear it too? The splash of his oar, just as the bell fell silent. I can put the candle out now.',
  end:'Ada heard an oar answer the bell across the still water.'},
 song:{name:'The Abbey Peal',giver:'Ivo',role:'Bell keeper',home:'Cathedral steps',xp:60,gold:40,
  offer:'The bells of Briar Abbey once called travelers home before nightfall. Drive off the guardians and sound the old peal for me.',
  clue:'Follow the north road to Briar Abbey. Clear the guardians and ring the three bells in order. “First the lark, then the roots, last the heart.” A wrong note resets the peal.',
  reply:'I heard it all the way from the cathedral steps. Now even a stranger lost on the north road can find shelter.',
  end:'The abbey sings again. The lark, the roots, the heart.'},
 vigil:{name:'A Light for Each Name',giver:'Brother Ciaran',role:'Prior',home:'North Cloister',xp:45,gold:35,
  offer:'Every dusk we light a candle for each priest who served here. Tonight the brothers are tending the sick. Will you keep our vigil?',
  clue:'Go through the arch left of the cathedral altar. Take the stair at the end of the north cloister, light a candle at each of the four tombs and return to Brother Ciaran.',
  reply:'Anselm, Cuthbert, Matthias, Aldwyn. They stayed when the fever came. Thank you for keeping watch with them.',
  end:'Four flames burn for the priests of Lowmere.'}
};
export function newQuests(){
 return {lockKills:[],lockLoot:[],flowWest:false,unbound:false,wardens:false,rationDay:null,rescue:'',strain:0,wind:false,signals:[],outposts:[],brake:false,imprint:'',pressKills:[],pressLoot:[],lamps:[],ember:0,comb:false,thread:false,lot:0,detained:false,woken:[],recalled:false,callNight:-1,votives:[],flowers:[],feverwort:0,herb:false,buried:[],peal:0,post:0,track:'',contracts:{}}
}
export const active=(s,key)=>s.contracts?.[key]==='active';
export const done=(s,key)=>s.contracts?.[key]==='paid';
function objectiveMet(s,key){
 switch(key){
  case 'lock':return s.unbound;
  case 'escort':return s.rescue==='home';
  case 'signals':return s.signals.length===2;
  case 'press':return !!s.imprint;
  case 'wick':return s.lamps.length===3;
  case 'wax':return s.detained;
  case 'call':return silent(s)&&s.recalled;
  case 'vigil':return s.votives?.length===priests.length;
  case 'herbs':return !!s.herb;
  case 'graves':return s.buried.length===graves.length;
  case 'ferry':return s.post===3;
  case 'song':return s.peal===song.length
 }
}
export const ready=(s,key)=>active(s,key)&&objectiveMet(s,key);
export function restoreQuests(s,raw=s){
 const valid=(arr,n)=>[...new Set(Array.isArray(arr)?arr:[])].filter(i=>Number.isInteger(i)&&i>=0&&i<n);
 // Earlier saves tracked five individual sites. Keep gathered ingredients,
 // retire those sites, and leave completed turn-ins intact.
 const legacy=!Number.isSafeInteger(raw.feverwort)||raw.feverwort<0;
 s.feverwort=legacy?(s.nell?0:s.herb?5:valid(raw.picked,5).length):raw.feverwort;
 s.herb=!!(s.nell||(!legacy&&s.herb));
 if(legacy)s.flowers=[];
 delete s.picked;
 s.wardens=s.wardens===true&&raw.contracts?.signals==='paid';
 if(!Number.isSafeInteger(s.rationDay))s.rationDay=null;
 if(!s.wardens||!raw.contracts?.escort||!['riding','home'].includes(s.rescue))s.rescue='';
 if(s.rescue!=='riding'||!Number.isFinite(s.strain)||s.strain<0||s.strain>100)s.strain=0;
 s.wind=s.wind===true&&s.strain>45;
 s.signals=valid(s.signals,2);s.outposts=valid(s.outposts,4);
 s.lockKills=valid(s.lockKills,tideGuard.length);s.lockLoot=valid(s.lockLoot,salvage.length);
 s.flowWest=s.flowWest===true;s.unbound=s.unbound===true&&s.lockKills.includes(keeper);
 s.pressKills=valid(s.pressKills,crew.length);
 s.pressLoot=valid(s.pressLoot,crates.length);
 s.brake=s.brake===true;
 if(!['cast','ash'].includes(s.imprint))s.imprint='';
 s.lamps=valid(s.lamps,3);
 if(![0,1,2,3].includes(s.lot))s.lot=0;
 if(!Number.isFinite(s.ember)||s.ember<0||s.ember>14)s.ember=0;
 s.woken=['Edric','Sera'].filter(name=>Array.isArray(s.woken)&&s.woken.includes(name));
 s.recalled=!!(silent(s)&&s.recalled&&raw.contracts?.call);
 s.votives=valid(s.votives,priests.length);
 s.buried=valid(s.buried,graves.length);
 for(const k of ['post','peal'])if(![0,1,2,3].includes(s[k]))s[k]=0;
 // Old side quests paid immediately. Preserve both those payouts and unfinished work.
 const previous=raw.contracts;
 const started={herbs:s.met||s.feverwort||s.herb,graves:s.buried.length,ferry:s.post,song:s.peal};
 s.contracts={};
 for(const key of Object.keys(quests)){
  if(key==='escort'&&!s.wardens)continue;
  const paid=key==='herbs'?s.nell:objectiveMet(s,key)&&(!previous||previous[key]==='paid');
  if(paid)s.contracts[key]='paid';
  else if(started[key]||previous?.[key]==='active')s.contracts[key]='active'
 }
 s.met=!!s.contracts.herbs;
 if(!active(s,s.track))s.track='';
 return s
}
export function sideXP(s){
 return ['lock','signals','escort','press','wick','wax','call','graves','ferry','song','vigil'].reduce((xp,k)=>xp+(done(s,k)?quests[k].xp:0),0)
}
export function questGoal(s,key,first){
 const q=quests[key];
 if(ready(s,key))return 'Return to '+q.giver+' · '+q.home;
 if(key==='lock')return s.zone===5?lockGoal(s):'Eastwatch · Enter the tower behind the shrine';
 if(key==='escort')return escortGoal(s);
 if(key==='signals')return !s.signals.length?'Light both road beacons · 0/2':s.signals.includes(0)?'Pilgrim Ford · West of Reedcross':'Copper Gate · North of Reedcross';
 if(key==='press')return s.zone===4?pressGoal(s):'Find the hatch · Barley Mill, Candle Farm';
 if(candleQuests[key])return farmGoal(s,key);
 if(key==='call'){
  if(silent(s))return 'Ring the answering bell at the high altar';
  if(s.tolled)return 'Defeat the Hollow Prelate in the Black Nave';
  if(s.passage)return 'Beyond the crypt · Find the Bone Choir';
  if(s.heardAlden)return 'Chapel of Rest · Search beside the angel';
  if(s.woken.length||s.callNight>=0)return 'Find Brother Alden below the north cloister';
  return 'Keep watch on the steps or find Brother Alden'
 }
 if(key==='vigil')return 'Priests’ crypt · '+s.votives.length+'/4 candles lit';
 if(key==='herbs')return s.feverwort>=5?'Brew at Bluebell Remedies · Lantern Market':'Gather feverwort · '+s.feverwort+'/5';
 if(key==='graves'){
  const fallen=graves.filter((_,i)=>s.fieldKills.includes(first+i)).length;
  return 'Parish Yard · '+fallen+'/3 slain · '+s.buried.length+'/3 buried'
 }
 if(key==='ferry')return ['Search the jetty at Mirror Tarn','Bring the letter to Ada','Ring the south bell'][s.post];
 return 'Briar Abbey · '+s.peal+'/3 notes'
}
function clue(s,key){
 if(key==='lock')return lockClue(s);
 if(key==='escort')return escortClue(s);
 if(key==='wax'&&active(s,key))return waxNote(s);
 if(key==='call'){
  if(silent(s))return 'The Hollow Prelate is dead. Return to the altar beneath the great rose window in Lowmere. Sound the answering bell there to call the sleepers home. Any off hand works.';
  if(s.tolled)return 'The north gate is open. The Prelate strikes twice when wounded. Dodge again when his echo finds you.';
  if(s.passage)return 'Through the hidden passage, go north. Silence the three guardians of the Bone Choir and ring the hanging bell to enter the Black Nave.';
  if(s.heardAlden)return 'Brother Alden heard a bell behind the angel on the right of the crypt rose window. Press the blue stone and descend to find its keeper.';
  if(s.woken.length)return '“He counts us among the dead.” Go left of the cathedral altar, follow the cloister north and descend the stair. Ask Brother Alden about the bell.'
 }
 if(key==='ferry'&&s.post===1)return '“Ada, when the south bell rings, I’ll know the way home.” Deliver the letter to Ada at the south belfry.';
 if(key==='ferry'&&s.post===2)return 'Ada asks for one last toll. Ring the south bell beside her.';
 if(key==='herbs'&&s.feverwort>=5)return 'Go west from the well to Lantern Market. Enter the shop with the blue awning on the south side. Use the bubbling cauldron on your left to brew two healing potions.';
 return quests[key].clue
}
function reward(q){return q.xp+' XP'+(q.gold?' · '+q.gold+' gold':'')+(q.prize?' · '+q.prize:'')}
function artFor(key,art,bell){return {lock:bell,escort:art[3],signals:bell,press:art[3],wick:bell,wax:art[3],herbs:art[2],graves:art[0],ferry:art[3],song:bell,call:bell,vigil:art[0]}[key]}
export function conversation(s,key,art,bell){
 const q=quests[key],turnIn=ready(s,key),deliver=key==='ferry'&&active(s,key)&&s.post===1;
 const quote=key==='lock'&&!turnIn&&s.unbound?'You have my husband’s seal. Tell me what became of the roll.':key==='press'&&turnIn?answer(s):key==='press'&&s.imprint?'You found the press? Please, tell me what you did with those names.':turnIn?q.reply:key==='call'&&silent(s)?'You put an end to the voice below. Now ring the bell at the high altar. Let my boy hear the way home.':deliver?'That’s his handwriting… Would you ring the south bell once for him?':active(s,key)?'Have you found your way, cleric?':q.offer;
 const detail=turnIn||key==='press'&&s.imprint?'':deliver?'Hand Ada the ferryman’s letter.':clue(s,key);
 const body='<section class="request"><header>'+artFor(key,art,bell)+'<h3>'+q.name+'</h3></header>'+
  '<blockquote>“'+quote+'”</blockquote>'+(detail?'<p>'+detail+'</p>':'')+
  '<footer>'+(turnIn?'Claim':'Reward')+' &nbsp; <b>'+reward(q)+'</b></footer></section>';
 return [q.giver+' · '+q.role,body,turnIn?'Claim reward':deliver?'Give letter':active(s,key)?'Back':'Accept quest',turnIn||deliver||!active(s,key)?'Maybe later':null]
}
export function journal(s,first,art,bell){
 const keys=Object.keys(quests).filter(k=>active(s,k)||done(s,k)).sort((a,b)=>Number(done(s,a))-Number(done(s,b)));
 if(!keys.length)return '<section class="blankJournal"><strong>!</strong><h3>No quests yet</h3><p>Look for a gold exclamation point above a villager. Find Agnes in Cathedral Square or Nell near the well.</p><p>Return to the same villager when a gold question mark appears to collect your reward.</p></section>';
 return serviceRecord(s)+'<div class="questList">'+keys.map(key=>{
  const q=quests[key],complete=done(s,key),tracked=s.track===key;
  const body=complete&&key==='press'?outcome(s):complete?q.end:ready(s,key)?'Speak with '+q.giver+' to collect your reward.':clue(s,key);
  return '<section class="questEntry'+(tracked?' chosen':'')+(complete?' completed':'')+'">'+
   '<header>'+artFor(key,art,bell)+'<div><small>'+q.giver+' · '+q.home+'</small><h3>'+q.name+'</h3></div></header>'+
   '<b>'+(complete?'✦ Completed':questGoal(s,key,first))+'</b><p>'+body+'</p>'+
   '<footer><span>'+reward(q)+'</span>'+
   (complete?'':'<button data-track="'+key+'" aria-pressed="'+tracked+'">'+(tracked?'Hide progress':'Show progress')+'</button>')+'</footer></section>'
 }).join('')+'</div><p class="questHelp">! &nbsp; Quest available &nbsp; · &nbsp; ? &nbsp; Return for reward</p>'
}

// World encounters remain playable independently of accepting a request.
export function questActions(s,first,at){
 if(s.met)s.flowers.forEach((p,i)=>{
  if(p&&!p[2]&&Math.abs(s.x-p[0])<=2.5&&Math.abs(s.z-p[1])<=2.5)
   at({quest:'herbs',i},p[0],p[1],'Gather feverwort · '+s.feverwort+(s.herb||s.feverwort>=5?' held':'/5'),2.5)
 });
 if(active(s,'graves'))graves.forEach(({name,plot},i)=>{
  if(s.fieldKills.includes(first+i)&&!s.buried.includes(i))at({quest:'graves',i},...plot,'Bury '+name+'’s bones',2.5)
 });
 if(active(s,'ferry')&&!s.post)at({quest:'ferry',i:0},...letter,'Search the satchel');
 if(s.contracts.song)bells.forEach(([x,z,note],i)=>at({quest:'song',i},x,z,'Ring the '+note.toLowerCase()+' bell',2.5))
}
