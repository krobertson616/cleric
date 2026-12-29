import {bagTabs} from './belongings.js?v=0.33.0';
import {fireStats,fireInterval,dualFire} from './fire.js?v=0.33.0';
import {smiteStats} from './smite.js?v=0.33.0';
import {itemIcons,shieldIcon} from './art.js?v=0.33.0';
import {spawns} from './depths.js?v=0.33.0';

export const items={
 club:{name:'Chapel Mace',icon:0,slot:'Weapon',damage:1,speed:.45,reach:3,charge:.7,detail:'A balanced iron mace issued to every cleric of Lowmere.'},
 sword:{name:'Vigil Sword',icon:1,slot:'Weapon',damage:1,speed:.3,reach:2.6,charge:.56,detail:'A short blade for fast strikes at close range.'},
 mace:{name:'Ember Mace',icon:2,slot:'Weapon',damage:2,speed:.45,reach:3,charge:.7,detail:'A coal from the Cinder Forge still burns inside its head.'},
 hammer:{name:'Oathkeeper',icon:3,slot:'Weapon',damage:3,speed:.78,reach:3.3,charge:1.08,detail:'The Warden’s hammer. Slow to lift, devastating on impact.'},
 robe:{name:'Chapel Robes',icon:4,slot:'Armor',detail:'The golden stole strengthens Mend by 8 health.'},
 hide:{name:'Leather Jerkin',icon:5,slot:'Armor',detail:'Hardened leather blocks 2 damage from every hit.'},
 mail:{name:'Pilgrim’s Mail',icon:6,slot:'Armor',detail:'Adds 25 maximum health. Rest or heal to fill any missing health.'},
 helm:{name:'Iron Helm',icon:7,slot:'Head',detail:'A lined iron helm that blocks 1 damage from every hit.'},
 book:{name:'Book of Hours',icon:8,slot:'Relic',detail:'Adds 1 maximum Grace. Rest at a shrine or drink a Grace potion to fill it.'},
 bell:{name:'Silver Clapper',icon:9,slot:'Bell',detail:'Extends the Mercy Bell’s stun radius by 3 meters.'},
 crown:{name:'Crown of Mercy',icon:10,slot:'Head',detail:'Restores 12 health every time you defeat an enemy.'},
 beads:{name:'Prayer Beads',icon:11,slot:'Relic',detail:'Shortens the Mercy Bell’s cooldown by half a second.'},
 frost:{name:'Rimeblade',icon:16,slot:'Weapon',damage:2,speed:.36,reach:2.5,charge:.62,detail:'A quick, close-range blade forged from frost steel.'},
 plate:{name:'Sentinel Plate',icon:17,slot:'Armor',detail:'Blocks 4 damage per hit. The heavy breastplate reduces Mend by 6 more than leather.'},
 wing:{name:'Dawn Helm',icon:18,slot:'Head',detail:'Winged steel adds 15 maximum health and blocks 1 damage per hit.'},
 knell:{name:'Hollow Chime',slot:'Relic',detail:'The Prelate’s cracked bell. Adds 1 melee damage and 1 maximum Grace.'},
 ruby:{name:'Sunheart',icon:19,slot:'Relic',detail:'The ruby returns 5 health per kill. Stacks with the Crown of Mercy.'},
 sounder:{name:'Sounding Bell',slot:'Bell',detail:'Its long note travels 4 metres farther but takes 0.35 seconds longer to recover.'},
 tidecoat:{name:'Ferryman’s Coat',slot:'Armor',detail:'Ignore high water in the Salt Lock. Blocks 3 damage and adds 10 health.'},
 saltglass:{name:'Saltglass Lens',slot:'Relic',detail:'Trade 15 maximum health for 2 extra damage on every weapon strike.'},
 reedknot:{name:'Widow’s Knot',slot:'Relic',detail:'Restore one Grace on a perfect dodge. Mend heals 8 additional health.'},
 watchpin:{name:'Watch Pin',slot:'Relic',detail:'A successful shield parry restores 8 health and 12 additional stamina. Wear it with the Vigil Shield.'},
 outrider:{name:'Outrider’s Mantle',slot:'Armor',detail:'Blocks 2 damage and raises movement speed on foot by 18%. The stitched lining restores 3 health on each kill.'},
 apron:{name:'Millwright’s Apron',slot:'Armor',detail:'Stiff leather blocks 2 damage. Its sliding shoulder straps cut heavy attack charge time by 0.12 seconds.'},
 tapers:{name:'Crown of Tapers',slot:'Head',detail:'Adds 1 maximum Grace and 6 healing to Mend.'},
 signet:{name:'Seal of the Living',slot:'Relic',detail:'Gain 25 maximum health and 2 guard. The seal takes a tithe of 8 healing from each Mend.'},
 sunwick:{name:'Sunwick',slot:'Bell',detail:'A waxed braid that cuts the Mercy Bell cooldown by 0.4 seconds. Stacks with Prayer Beads.'},
 honeycomb:{name:'Honeycomb Heart',slot:'Relic',detail:'A sliver of gold in amber. Mend heals 12 more health and incoming blows deal 1 less damage.'},
 red:{name:'Health Potion',icon:12,slot:'Potion',key:1,detail:'Restores up to 50 health. Press 1 during play to drink.'},
 blue:{name:'Grace Potion',icon:13,slot:'Potion',key:2,detail:'Restores up to 2 Grace. Press 2 during play to drink.'},
 sun:{name:'Sun Seal',icon:14,slot:'Key',detail:'The western key. Collect the Moon Seal to open the Vault of Vows.'},
 moon:{name:'Moon Seal',icon:15,slot:'Key',detail:'The eastern key. Collect the Sun Seal to open the Vault of Vows.'}
};
const basic={Weapon:'club',Armor:'robe',Head:null,Relic:'beads',Bell:null};
const fallback={Weapon:'club',Armor:'robe'};
const slots=Object.keys(basic);
const starter=['club','sword','robe','hide','helm','beads'];
export const prices={sword:24,frost:36,mace:48,hammer:72,hide:18,plate:52,helm:14,wing:38,mail:42,crown:64,red:6,blue:8,beads:18,ruby:32,book:30,bell:28};
export function bounty(kind='husk'){
 return {piker:13,tollkeeper:82,waxbound:16,skeleton:7,husk:8,hound:6,wraith:12,warden:48,drowner:25}[kind]||0
}
export function owned(s,id){
 if(!Object.hasOwn(items,id))return false;
 if(items[id].slot==='Key')return s.loot.includes(id);
 return !!items[id].key||s.gear.includes(id)
}

export function kit(){
 return {mainFire:false,offhand:'mercy',gold:25,gear:[...starter],equipment:{...basic},potions:{red:2,blue:1}}
}
export function restoreKit(s,previous){
 s.mainFire=s.mainFire===true;
 if(!['smite','shield','fire'].includes(s.offhand))s.offhand='mercy';
 // Award old checkpoints the same gold as new runs, once.
 if(!Number.isFinite(previous.gold)){
  s.gold=25+(s.shell?bounty('drowner'):0);
  for(const id of new Set(s.kills))if(spawns[id])s.gold+=bounty(spawns[id][2])
 }
 if(!previous.gear||!previous.equipment){
  s.gear=starter.concat(s.loot.filter(id=>slots.includes(items[id]?.slot)));
  if(s.loot.includes('crown'))s.gear.push('hammer')
 }
 // Original saves stored every upgrade as a permanent effect.
 if(!previous.equipment){
  s.equipment={...basic};
  for(const id of s.loot)if(slots.includes(items[id]?.slot))s.equipment[items[id].slot]=id
 }else{
  for(const slot of slots){
   const id=s.equipment[slot];
   if(!owned(s,id)||items[id].slot!==slot)s.equipment[slot]=fallback[slot]||null
  }
 }
 cap(s);return s
}
export function stats(e,skills=[]){
 const w=items[e.Weapon];
 const result={hp:(e.Armor==='mail'?125:100)+(e.Head==='wing'?15:0),grace:['book','knell'].includes(e.Relic)?4:3,range:e.Bell==='bell'?9.6:6.6,
  guard:(e.Armor==='hide'?2:e.Armor==='plate'?4:0)+(['helm','wing'].includes(e.Head)?1:0),mend:e.Armor==='robe'?42:e.Armor==='plate'?28:34,
  ring:e.Relic==='beads'?1.8:2.3,drain:(e.Head==='crown'?12:0)+(e.Relic==='ruby'?5:0),
  damage:w.damage+Number(e.Relic==='knell'),speed:w.speed,charge:w.charge,reach:w.reach};
 if(e.Bell==='sounder'){result.range+=4;result.ring+=.35}
 if(e.Armor==='tidecoat'){result.hp+=10;result.guard+=3}
 if(e.Relic==='saltglass'){result.hp-=15;result.damage+=2}
 if(e.Relic==='reedknot')result.mend+=8;
 if(e.Head==='tapers'){result.grace++;result.mend+=6}
 if(e.Armor==='outrider'){result.guard+=2;result.drain+=3}
 if(e.Armor==='apron'){result.guard+=2;result.charge=+(result.charge-.12).toFixed(2)}
 if(e.Relic==='signet'){result.hp+=25;result.guard+=2;result.mend-=8}
 if(e.Bell==='sunwick')result.ring=+(result.ring-.4).toFixed(2);
 if(e.Relic==='honeycomb'){result.mend+=12;result.guard++}
 if(skills.includes('mend'))result.mend+=16;
 if(skills.includes('guard'))result.guard+=3;
 if(skills.includes('grace'))result.grace++;
 if(skills.includes('haste'))result.charge=+(result.charge-.15).toFixed(2);
 if(skills.includes('reach'))result.reach=+(result.reach+.6).toFixed(1);
 if(skills.includes('resound'))result.range+=2;
 if(skills.includes('echo'))result.ring=+(result.ring-.4).toFixed(1);
 return result
}
function cap(s){
 const limit=stats(s.equipment,s.skills);
 s.hp=Math.min(s.hp,limit.hp);s.grace=Math.min(s.grace,limit.grace)
}
export function storeTreasure(s,id){
 if(s.loot.includes(id))return;
 s.loot.push(id);
 const slot=items[id].slot;
 let coins=0;
 if(slots.includes(slot)){
  if(owned(s,id)){
   coins=prices[id]/2;s.gold+=coins
  }else{
   s.gear.push(id);
   if(slot!=='Weapon'||!s.mainFire)s.equipment[slot]=id;
   if(id==='mail')s.hp+=25;
   if(id==='book')s.grace++;
   if(id==='crown')s.gear.push('hammer')
  }
 }
 if(id==='crown')s.hp=stats(s.equipment,s.skills).hp;
 const drop=['book','moon','bell'].includes(id)?'blue':'red';
 s.potions[drop]++;cap(s);
 return {potion:items[drop].name,coins}
}
const equipped=(s,id)=>s.equipment[items[id].slot]===id&&!(items[id].slot==='Weapon'&&s.mainFire);
function nextGear(s,id){
 const slot=items[id].slot;
 return {...s.equipment,[slot]:equipped(s,id)?fallback[slot]||null:id}
}
function blocked(s,id){
 const item=items[id],limit=stats(s.equipment,s.skills);
 if(item.slot==='Key')return s.loot.includes('sun')&&s.loot.includes('moon')?'Vault unlocked':'Key item';
 if(item.slot==='Potion'){
  if(!s.potions[id])return 'Out of stock';
  if(id==='red'?s.hp>=limit.hp:s.grace>=limit.grace)return id==='red'?'Health full':'Grace full'
 }
 if(fallback[item.slot]===id&&equipped(s,id))return 'Equipped';
 return ''
}
export function useItem(s,id){
 if(!owned(s,id))return {ok:false,text:'Item unavailable'};
 const item=items[id],reason=blocked(s,id);
 if(reason)return {ok:false,text:reason};
 if(item.slot==='Potion'){
  const key=id==='red'?'hp':'grace',before=s[key];
  s[key]+=id==='red'?50:2;cap(s);s.potions[id]--;
  return {ok:true,text:'Restored '+(s[key]-before)+(id==='red'?' health':' Grace')}
 }
 s.equipment=nextGear(s,id);
 if(item.slot==='Weapon')s.mainFire=false;
 cap(s);
 return {ok:true,text:item.name+(s.equipment[item.slot]===id?' equipped':' removed')}
}
export const itemName=id=>items[id].name;


const foundAt={sounder:'The Scales · Salt Lock',tidecoat:'Ferry Dock · Salt Lock',saltglass:'Toll House · Salt Lock',reedknot:'Linn · Reedcross',watchpin:'Join the Road Wardens in Reedcross',outrider:'Tobin · The Empty Saddle',apron:'Cooperage · Tithe Press',signet:'Name Vault · Tithe Press',tapers:'Hester · Candle Farm',sunwick:'Runa · Candle Farm',honeycomb:'Odo · Candle Farm',knell:'Black Nave beneath the cathedral',mace:'Cinder Forge',mail:'Hall of Chains',sun:'Sun Reliquary',book:'Ash Archives',bell:'Flooded Cloister',moon:'Moon Crypt',crown:'Vault of Vows',hammer:'Vault of Vows'};
const statLabels={damage:'Strike',speed:'Recovery',reach:'Reach',charge:'Charge',guard:'Damage blocked',hp:'Max health',grace:'Max Grace',range:'Bell radius',mend:'Mend',ring:'Bell cooldown',drain:'Health per kill'};
const units={speed:' s',reach:' m',charge:' s',range:' m',ring:' s'};
export function comparison(s,id){
 const item=items[id],slot=item.slot,current=stats(s.equipment,s.skills);
 if(!slots.includes(slot))return '';
 const active=equipped(s,id);
 const target=stats({...s.equipment,[slot]:id},s.skills);
 const keys=slot==='Weapon'?['damage','speed','reach','charge']:
  Object.keys(statLabels).filter(k=>current[k]!==target[k]);
 return keys.map(k=>{
  const better=(target[k]>current[k])!==['speed','charge','ring'].includes(k);
  const change=!active&&target[k]!==current[k]&&!(slot==='Weapon'&&s.mainFire);
  return '<p class="compare">'+statLabels[k]+'<span class="'+(change?(better?'gain':'loss'):'')+'">'+
   (change?current[k]+' → ':'')+target[k]+(units[k]||'')+'</span></p>'
 }).join('')
}
const knellIcon='<svg viewBox="0 0 64 64" width="100%" height="100%" aria-label="Hollow Chime"><g stroke="#ffdc8c" stroke-width="2" fill="#a05a29"><circle cx="32" cy="10" r="5"/><circle cx="32" cy="51" r="6"/><path d="M10 49Q17 42 18 29C20 8 44 8 46 29Q47 42 54 49L54 52H10Z"/><path fill="#32192a" d="M24 16L35 30L30 35L40 50L36 34L41 30L30 15"/><path d="M14 45H50M19 26H28"/></g></svg>';
const engraving=(name,detail)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>'+name+'</title><g fill="#aa5920" stroke="#ffdf8a" stroke-width="2" stroke-linejoin="round">'+detail+'</g></svg>';
const seals={knell:knellIcon,
 sounder:engraving('Sounding Bell','<path fill="#296e73" d="M10 47Q20 39 18 23Q32 4 46 23Q44 39 54 47Z"/><circle cx="32" cy="11" r="5"/><path d="M17 38H47M14 43H50M27 49Q32 60 37 49"/>'),
 tidecoat:engraving('Ferryman’s Coat','<path fill="#38485c" d="M19 7L32 21L45 7L57 19L53 39L45 32L50 55H14L19 32L11 39L7 19Z"/><path d="M32 21V54M18 33H46M21 22L42 28M42 22L21 28"/>'),
 saltglass:engraving('Saltglass Lens','<circle cx="29" cy="27" r="21" fill="#196d7a"/><circle cx="29" cy="27" r="16"/><path d="M18 27Q20 17 30 16M41 44L52 58L58 52L45 40" fill="#cf9256"/>'),
 reedknot:engraving('Widow’s Knot','<path fill="#20614c" d="M32 32C-15 -8 71 4 32 32S7 1 32 32S83 53 32 32S41 83 32 32Z"/><circle cx="32" cy="32" r="6" fill="#7ee3d7"/>'),
 watchpin:engraving('Watch Pin','<circle cx="32" cy="30" r="23" fill="#214956"/><path d="M13 48L50 11M32 11L36 26L52 30L36 34L32 49L28 34L12 30L28 26Z" fill="#f4bd5a"/><circle cx="32" cy="30" r="5" fill="#e7fbfa"/>'),
 outrider:engraving('Outrider’s Mantle','<path fill="#266063" d="M18 16L24 6H40L46 16L57 23L49 34L54 58L32 52L10 58L15 34L7 23Z"/><path d="M18 15Q32 35 46 15M11 25L32 35L53 25M27 33L19 53M37 33L45 53"/><circle cx="32" cy="28" r="6" fill="#ffc356"/>'),
 apron:engraving('Millwright’s Apron','<path fill="#8e4727" d="M15 10L23 5L26 18H38L42 5L50 10L46 32L54 57H10L18 32Z"/><path d="M17 30H47V36H17ZM24 43H40V52H24Z" fill="#603125"/><circle cx="32" cy="33" r="4" fill="#f9c577"/>'),
 tapers:engraving('Crown of Tapers','<path fill="#fcca63" d="M7 25L21 37L32 18L43 37L57 25L52 52H12Z"/><path d="M12 46H52M32 32L38 39L32 46L26 39Z"/><path fill="#fff4bb" d="M32 2Q20 17 32 17Q42 17 32 2 M9 9Q0 21 9 21Q18 21 9 9 M55 9Q46 21 55 21Q64 21 55 9"/>'),
 signet:engraving('Seal of the Living','<circle cx="32" cy="37" r="21" fill="none" stroke-width="7"/><path fill="#992939" d="M16 7H48L54 22L42 31H22L10 22Z"/><path fill="#ffca67" d="M32 9L39 18L32 27L25 18Z"/>'),
 sunwick:engraving('Sunwick','<path d="M26 59V31H38V59Z M33 31Q12 27 33 3Q33 13 42 17Q48 33 33 31Z" fill="#efa73c"/><path d="M24 37L40 42L24 47L40 52M20 59H44" stroke="#ffe2a3"/><circle cx="32" cy="21" r="4" fill="ivory"/>'),
 honeycomb:engraving('Honeycomb Heart','<circle cx="32" cy="11" r="7"/><path d="M32 14L54 26V48L32 61L10 48V26Z"/><path fill="#e9a637" d="M32 21L48 30V45L32 54L16 45V30Z"/><path d="M32 28L41 33V42L32 47L23 42V33Z"/><path d="M16 30L23 33M41 33L48 30M32 47V54"/>')
};
export const icon=id=>seals[id]?'<img alt="" draggable="false" src="data:image/svg+xml,'+encodeURIComponent(seals[id])+'">':'<img alt="" draggable="false" src="'+itemIcons[items[id].icon]+'">';
const flameIcon='<svg class="fireIcon" aria-hidden="true"><use href="#holyFlame"/></svg>';
function handChoices(s,st,smite){
 const active=s.offhand==='smite',spell=fireStats(s),dual=dualFire(s);
 const weapon=s.equipment.Weapon;
 const main=(id,title,art,on)=>'<button data-mainhand="'+id+'" aria-pressed="'+on+'">'+art+
  '<strong>'+title+'</strong><i>'+(on?'✓':'')+'</i></button>';
 const hint=dual?'Dual cast · '+spell.damage/fireInterval+' dmg/s · '+spell.range+' m · '+spell.cost/fireInterval+' stamina/s':
  'Equip Holy Fire in both hands for a stronger stream.';
 const choice=(id,title,art,detail,on)=>'<button data-offhand="'+id+'" aria-pressed="'+on+'">'+art+
  '<span><strong>'+title+'</strong><small>'+detail+'</small></span><i>'+(on?'✓':'')+'</i></button>';
 return '<section class="offhands mainChoice" aria-label="Main hand"><h3>Main hand</h3>'+
  main('weapon',items[weapon].name,icon(weapon),!s.mainFire)+main('fire','Holy Fire',flameIcon,s.mainFire)+
  '<span class="castHint'+(dual?' dual':'')+'">'+hint+'</span></section>'+
  '<section class="offhands secondaryChoice" aria-label="Off hand"><h3>Off hand</h3>'+
  choice('mercy','Mercy Bell',icon('bell'),'Stun · '+st.range+' m · '+st.ring+' s',s.offhand==='mercy')+
  choice('fire','Holy Fire',flameIcon,'Hold · '+spell.range+' m cone',s.offhand==='fire')+
  choice('smite','Holy Smite','<img alt="" src="art/smite.webp">',smite.damage+' dmg · '+smite.range+' m · '+smite.cooldown+' s'+(smite.jumps?' · '+(smite.jumps+1)+' targets':''),active)+
  choice('shield','Vigil Shield','<img alt="" src="'+shieldIcon+'">','Hold to block · Time to parry',s.offhand==='shield')+'</section>'
}
export function inventoryPage(s,id,note=''){
 const selected=items[id],e=s.equipment,active=equipped(s,id),available=owned(s,id);
 const smite=smiteStats(s.skills),st=stats(e,s.skills),reason=available?blocked(s,id):'Not collected';
 const action=reason||(selected.key?'Drink potion':active?'Unequip':'Equip');
 const equipment=slots.map(slot=>{
  if(slot==='Weapon'&&s.mainFire)return '<button class="worn" data-mainhand="fire">'+flameIcon+'<span><small>Main hand</small>Holy Fire</span></button>';
  const worn=e[slot],show=worn||Object.keys(items).find(k=>items[k].slot===slot);
  return '<button class="worn" data-item="'+show+'">'+(worn?icon(worn):'<i>◇</i>')+
   '<span><small>'+(slot==='Bell'?'Bell fitting':slot)+'</small>'+(worn?items[worn].name:'Empty')+'</span></button>'
 }).join('');
 const tiles=Object.entries(items).map(([key,item])=>{
  const locked=!owned(s,key),inUse=equipped(s,key);
  const badge=locked?'':item.key?'<strong>×'+s.potions[key]+'</strong>':inUse?'<em>✦</em>':'';
  const label=item.name+(locked?' · Uncollected':inUse?' · Equipped':item.key?' × '+s.potions[key]:'');
  return '<button data-item="'+key+'" class="tile'+(locked?' locked':'')+'" title="'+label+'" aria-label="'+label+
   '" aria-pressed="'+(id===key)+'">'+icon(key)+badge+'</button>'
 }).join('');
 const spell=fireStats(s);
 const metrics=[['Health',s.hp+' / '+st.hp],['Grace',s.grace+' / '+st.grace],s.mainFire?[dualFire(s)?'Dual fire':'Fire',spell.damage/fireInterval+' dmg/s']:['Strike',st.damage],['Armor',st.guard],dualFire(s)?['Reach',spell.range+' m']:s.offhand==='fire'?['Fire',spell.damage/fireInterval+' dmg/s']:s.offhand==='shield'?['Parry','0.22 s']:s.offhand==='smite'?['Smite',smite.damage+' dmg']:['Bell',st.range+' m'],['Mend',st.mend]];
 return bagTabs(s)+'<section class="metrics"><span class="money"><small>Gold</small>'+s.gold+'</span>'+metrics.map(([label,val])=>'<span><small>'+label+'</small>'+val+'</span>').join('')+'</section>'+
 handChoices(s,st,smite)+'<section class="pack"><section class="loadout"><h3>Equipped</h3>'+equipment+'</section>'+
 '<section class="satchel"><h3>Collection</h3>'+(s.met?'<p>Feverwort × '+s.feverwort+(s.herb&&!s.treated?' &nbsp; · &nbsp; Healing doses × '+(s.nell?1:2):'')+'</p>':'')+'<section class="tiles">'+tiles+'</section><p>✦ Equipped &nbsp; · &nbsp; Dim items are unowned</p></section>'+
 '<section class="inspect"><figure>'+icon(id)+'</figure><small>'+selected.slot+(active?' · Equipped':available&&selected.key?' · ×'+s.potions[id]:'')+'</small>'+
 '<h3>'+selected.name+'</h3><p>'+(available?(selected.slot==='Key'&&s.loot.includes('sun')&&s.loot.includes('moon')?'Both seals are in your keeping. The northern gate is open.':selected.detail):(foundAt[id]&&!s.loot.includes(id==='hammer'?'crown':id)?'Found in the '+foundAt[id]+'.':'Available at Lantern Market from the '+({Weapon:'weaponsmith',Head:'armorer',Armor:'armorer'}[selected.slot]||'apothecary')+'.'))+'</p>'+
 '<section class="diff">'+comparison(s,id)+'</section><button data-use="'+id+'" '+(reason?'disabled':'')+'>'+action+'</button></section></section>'+
 '<p class="packNote" role="status">'+(note||(dualFire(s)?'Hold either attack to channel both hands.':s.mainFire?'Hold your main attack to cast Holy Fire.':'Choose a spell or equip a weapon from your collection.'))+'</p>'
}
