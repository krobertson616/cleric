import {itemIcons} from './art.js';

const items={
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
 red:{name:'Health Potion',icon:12,slot:'Potion',key:1,detail:'Restores up to 50 health. Press 1 during play to drink.'},
 blue:{name:'Grace Potion',icon:13,slot:'Potion',key:2,detail:'Restores up to 2 Grace. Press 2 during play to drink.'},
 sun:{name:'Sun Seal',icon:14,slot:'Key',detail:'The western key. Collect the Moon Seal to open the Vault of Vows.'},
 moon:{name:'Moon Seal',icon:15,slot:'Key',detail:'The eastern key. Collect the Sun Seal to open the Vault of Vows.'}
};
const basic={Weapon:'club',Armor:'robe',Head:null,Relic:'beads',Bell:null};
const fallback={Weapon:'club',Armor:'robe'};
const slots=Object.keys(basic);
const owned=(s,id)=>Object.hasOwn(items,id)&&(!['mace','mail','book','bell','crown','hammer','sun','moon'].includes(id)||s.loot.includes(id==='hammer'?'crown':id));

export function kit(){
 return {equipment:{...basic},potions:{red:2,blue:1}}
}
export function restoreKit(s,previous){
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
export function stats(e){
 const w=items[e.Weapon];
 return {hp:e.Armor==='mail'?125:100,grace:e.Relic==='book'?4:3,range:e.Bell==='bell'?9.6:6.6,
  guard:(e.Armor==='hide'?2:0)+(e.Head==='helm'?1:0),mend:e.Armor==='robe'?42:34,
  ring:e.Relic==='beads'?1.8:2.3,drain:e.Head==='crown'?12:0,
  damage:w.damage,speed:w.speed,charge:w.charge,reach:w.reach}
}
function cap(s){
 const limit=stats(s.equipment);
 s.hp=Math.min(s.hp,limit.hp);s.grace=Math.min(s.grace,limit.grace)
}
export function storeTreasure(s,id){
 if(s.loot.includes(id))return;
 s.loot.push(id);
 const slot=items[id].slot;
 if(slots.includes(slot))s.equipment[slot]=id;
 if(id==='mail')s.hp+=25;
 if(id==='book')s.grace++;
 if(id==='crown')s.hp=stats(s.equipment).hp;
 const drop=['book','moon','bell'].includes(id)?'blue':'red';
 s.potions[drop]++;cap(s);
 return items[drop].name
}
function nextGear(s,id){
 const slot=items[id].slot;
 return {...s.equipment,[slot]:s.equipment[slot]===id?fallback[slot]||null:id}
}
function blocked(s,id){
 const item=items[id],limit=stats(s.equipment);
 if(item.slot==='Key')return s.loot.includes('sun')&&s.loot.includes('moon')?'Vault unlocked':'Key item';
 if(item.slot==='Potion'){
  if(!s.potions[id])return 'Out of stock';
  if(id==='red'?s.hp>=limit.hp:s.grace>=limit.grace)return id==='red'?'Health full':'Grace full'
 }
 if(fallback[item.slot]===id&&s.equipment[item.slot]===id)return 'Equipped';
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
 s.equipment=nextGear(s,id);cap(s);
 return {ok:true,text:item.name+(s.equipment[item.slot]===id?' equipped':' removed')}
}
export const itemName=id=>items[id].name;


const foundAt={mace:'Cinder Forge',mail:'Hall of Chains',sun:'Sun Reliquary',book:'Ash Archives',bell:'Flooded Cloister',moon:'Moon Crypt',crown:'Vault of Vows',hammer:'Vault of Vows'};
const statLabels={damage:'Strike',speed:'Recovery',reach:'Reach',charge:'Charge',guard:'Damage blocked',hp:'Max health',grace:'Max Grace',range:'Bell radius',mend:'Mend',ring:'Bell cooldown',drain:'Health per kill'};
const units={speed:' s',reach:' m',charge:' s',range:' m',ring:' s'};
function comparison(s,id){
 const item=items[id],slot=item.slot,current=stats(s.equipment);
 if(!slots.includes(slot))return '';
 const active=s.equipment[slot]===id;
 const target=stats({...s.equipment,[slot]:id});
 const keys=slot==='Weapon'?['damage','speed','reach','charge']:
  Object.keys(statLabels).filter(k=>current[k]!==target[k]);
 return keys.map(k=>{
  const better=(target[k]>current[k])!==['speed','charge','ring'].includes(k);
  const change=!active&&target[k]!==current[k];
  return '<p class="compare">'+statLabels[k]+'<span class="'+(change?(better?'gain':'loss'):'')+'">'+
   (change?current[k]+' → ':'')+target[k]+(units[k]||'')+'</span></p>'
 }).join('')
}
const icon=id=>'<img alt="" draggable="false" src="'+itemIcons[items[id].icon]+'">';
export function inventoryPage(s,id,note=''){
 const selected=items[id],e=s.equipment,active=e[selected.slot]===id,available=owned(s,id);
 const st=stats(e),reason=available?blocked(s,id):'Not collected';
 const action=reason||(selected.key?'Drink potion':active?'Unequip':'Equip');
 const equipment=slots.map(slot=>{
  const worn=e[slot],show=worn||Object.keys(items).find(k=>items[k].slot===slot);
  return '<button class="worn" data-item="'+show+'">'+(worn?icon(worn):'<i>◇</i>')+
   '<span><small>'+(slot==='Bell'?'Bell fitting':slot)+'</small>'+(worn?items[worn].name:'Empty')+'</span></button>'
 }).join('');
 const tiles=Object.entries(items).map(([key,item])=>{
  const locked=!owned(s,key),inUse=e[item.slot]===key;
  const badge=locked?'':item.key?'<strong>×'+s.potions[key]+'</strong>':inUse?'<em>✦</em>':'';
  const label=item.name+(locked?' · Uncollected':inUse?' · Equipped':item.key?' × '+s.potions[key]:'');
  return '<button data-item="'+key+'" class="tile'+(locked?' locked':'')+'" title="'+label+'" aria-label="'+label+
   '" aria-pressed="'+(id===key)+'">'+icon(key)+badge+'</button>'
 }).join('');
 const metrics=[['Health',s.hp+' / '+st.hp],['Grace',s.grace+' / '+st.grace],['Strike',st.damage],['Block',st.guard],['Bell',st.range+' m'],['Mend',st.mend]];
 return '<section class="metrics">'+metrics.map(([label,val])=>'<span><small>'+label+'</small>'+val+'</span>').join('')+'</section>'+
 '<section class="pack"><section class="loadout"><h3>Equipped</h3>'+equipment+'</section>'+
 '<section class="satchel"><h3>Collection</h3><section class="tiles">'+tiles+'</section><p>✦ Equipped &nbsp; · &nbsp; Dim items are undiscovered</p></section>'+
 '<section class="inspect"><figure>'+icon(id)+'</figure><small>'+selected.slot+(active?' · Equipped':available&&selected.key?' · ×'+s.potions[id]:'')+'</small>'+
 '<h3>'+selected.name+'</h3><p>'+(available?(selected.slot==='Key'&&s.loot.includes('sun')&&s.loot.includes('moon')?'Both seals are in your keeping. The northern gate is open.':selected.detail):'Found in the '+foundAt[id]+'.')+'</p>'+
 '<section class="diff">'+comparison(s,id)+'</section><button data-use="'+id+'" '+(reason?'disabled':'')+'>'+action+'</button></section></section>'+
 '<p class="packNote" role="status">'+(note||'Potions &nbsp; · &nbsp; 1 Health &nbsp; / &nbsp; 2 Grace &nbsp; · &nbsp; Restock at the blue stall in Lantern Market.')+'</p>'
}
