// Candle Farm. Shared interaction sites, clues and ledger entries.
export const lanterns=[[-11,97,'mill'],[25,96,'apiary'],[10.5,110,'inn']];
export const handcart=[-9,91],hive=[25,90];
export const inn='The Amber Wick';
export const candleQuests={
 wick:{name:'Against the Wind',giver:'Runa',role:'Chandler',home:'Candle Farm · west green',xp:60,gold:32,
  prize:'Sunwick',gear:'sunwick',
  offer:'The tower bell rang without a rope. Every lantern went out in the same breath. The last time that happened, three carts took the ditch. Help me keep the road open tonight.',
  clue:'Clear the guardians and light the farm shrine. Take its flame on foot to the black iron lanterns by the mill to the west, the hives to the east and the inn to the south. A burning lantern can renew the flame.',
  reply:'Three pools of light. From the road they look like the stars my father taught me to steer by. Here, take his bell fitting.',
  end:'The lamps burn again. Sunwick is in your pack. Fit it to the Mercy Bell for faster tolls.'},
 wax:{name:'A Borrowed Seal',giver:'Odo',role:'Beekeeper',home:'Candle Farm · east green',xp:65,gold:28,
  prize:'Honeycomb Heart',gear:'honeycomb',
  offer:'Someone stamped a cathedral seal into a shipment of candles for the dead. The prior never ordered them. Four consignments leave the inn today. Which one carries the false seal?',
  clue:'Inspect the open hive at the east edge of the fields and the small handcart north of the mill. Match both traces to a single shipment on the ground floor of the Amber Wick, south of the shrine.',
  reply:'That mark belongs to the old bell foundry. There’s a second impression here, too. A door beneath a sheaf of wheat. What were they sealing up?',
  end:'The false shipment stays here. You received the Honeycomb Heart. Its amber strengthens Mend and protects the wearer.'}
};
export const lots=[
 ['Orchard','heather','red'],['Vespers','clover','blue'],['Matins','heather','blue'],['Wayside','clover','red']
];
export function waxNote(s,inside=false){
 const [,scent,dye]=lots[s.lot];
 return [s.comb?'Wax from the stolen comb smells of '+scent+'.':'Inspect the open hive east of the fields.',
  s.thread?'A '+dye+' thread clings to the seal.':'Search the small cart north of the mill.',
  inside?'':'Compare the evidence at the Amber Wick, south of the shrine.'].join(' ')
}
export function ledger(s){
 return ['The Amber Wick · Shipping book','<section class="request"><h3>Hold one shipment</h3><p>'+waxNote(s,true)+'</p><div class="lots">'+
 lots.map(([name,scent,dye],i)=>'<button data-lot="'+i+'"><b>'+name+'</b><span>'+scent+' wax · '+dye+' thread</span></button>').join('')+
 '</div><p id="verdict" role="status">Both clues must match.</p></section>','Close book',null]
}
export function farmGoal(s,key){
 if(key==='wax')return !s.comb&&!s.thread?'Inspect the open hive and the mill cart':!s.comb?'Inspect the open hive · East field':!s.thread?'Search the cart north of the mill':'Compare shipments · The Amber Wick';
 if(!s.shrines.includes(2))return 'Light the shrine at Candle Farm';
 return s.ember>0?'Flame · '+Math.ceil(s.ember)+'s · '+lanterns.filter((_,i)=>!s.lamps.includes(i)).map(p=>p[2]).join(' / '):'Take flame at shrine or lit lantern · '+s.lamps.length+'/3'
}
