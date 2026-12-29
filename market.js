import {carried,pocketsPage} from './belongings.js?v=0.33.0';
import {merchants} from './art.js?v=0.33.0';
import {items,prices,owned,comparison,icon} from './inventory.js?v=0.33.0';

export const vendors=[
 {name:'Garrick',role:'Weaponsmith',stock:['frost','sword','mace','hammer'],line:'A quick blade or a heavy blow? Try the balance.'},
 {name:'Linnea',role:'Apothecary',stock:['red','blue','ruby','beads','book','bell'],line:'Red for wounds, blue for Grace. Take a spare for the road.'},
 {name:'Oswin',role:'Armorer',stock:['wing','plate','helm','hide','mail','crown'],line:'A good helm costs less than a cracked skull.'}
];
function stock(s,vendor){
 return vendor.stock.filter(id=>!['hammer','crown'].includes(id)||s.loot.includes('crown'))
}
const count=(s,id)=>items[id].key?s.potions[id]:Number(owned(s,id));
function quote(s,vendor,id,selling){
 const price=selling?prices[id]/2:prices[id];
 if(!stock(s,vendor).includes(id))return {error:'Unavailable'};
 const n=count(s,id);
 let error='';
 if(selling){
  if(!n)error='None to sell';
  else if(s.equipment[items[id].slot]===id&&!(s.mainFire&&items[id].slot==='Weapon'))error='Equipped'
 }else if(n&&!items[id].key)error='Already owned';
 else if(s.gold<price)error='Need '+(price-s.gold)+' more gold';
 return {price,error}
}
export function trade(s,vendor,id,selling){
 const {price,error}=quote(s,vendor,id,selling);
 if(error)return {ok:false,text:error};
 const step=selling?-1:1;
 if(items[id].key)s.potions[id]+=step;
 else if(selling){
  s.gear.splice(s.gear.indexOf(id),1);
  if(id===s.equipment.Weapon)s.equipment.Weapon='club'
 }
 else s.gear.push(id);
 s.gold-=step*price;
 return {ok:true,text:(selling?'Sold ':'Bought ')+items[id].name+' for '+price+' gold.'}
}
export function browse(s,index,selling=false){
 const list=stock(s,vendors[index]);
 return {index,selling,id:list.find(key=>selling?count(s,key):!owned(s,key)||items[key].key)||list[0]}
}
export function marketPage(s,{index,selling,id},note=''){
 const vendor=vendors[index],item=items[id],{price,error}=quote(s,vendor,id,selling);
 const verb=selling?'Sell':'Buy';
 const list=stock(s,vendor).map(key=>{
  const {price,error}=quote(s,vendor,key,selling);
  const n=count(s,key);
  const info=items[key].key?n+' in pack':error==='Equipped'?'Equipped':n?'Owned':selling?'None in pack':items[key].slot;
  return '<button class="worn" data-goods="'+key+'" aria-pressed="'+(id===key)+'">'+icon(key)+
   '<span>'+items[key].name+'<small>'+info+'</small></span><b>'+price+' g</b></button>'
 }).join('');
 const tip=error==='Equipped'?'Unequip this item in Inventory before selling.':selling?'Sale prices are half the purchase price.':'Equip purchases in Inventory.';
 return '<section class="tradeHead"><span>'+vendor.role+'</span><span class="money">'+s.gold+' gold</span></section>'+
 '<section class="pack market"><section class="portrait"><img alt="" src="'+merchants[index]+'"><h3>'+vendor.name+'</h3><p>“'+vendor.line+'”</p></section>'+
 '<section class="wares"><section class="modes"><button data-side="buy" aria-pressed="'+!selling+'">Buy</button><button data-side="sell" aria-pressed="'+selling+'">Sell</button></section>'+list+'</section>'+
 '<section class="inspect"><figure>'+icon(id)+'</figure><small>'+item.slot+' · '+price+' gold</small><h3>'+item.name+'</h3><p>'+item.detail+'</p>'+
 '<section class="diff">'+comparison(s,id)+'</section><button data-trade="'+id+'" '+(error?'disabled':'')+'>'+(error||verb+' · '+price+' gold')+'</button></section></section>'+
 '<p class="packNote" role="status">'+(note||tip)+'</p>'+(selling&&carried(s).length?'<h3>Belongings</h3>'+pocketsPage(s,'',index):'')
}
