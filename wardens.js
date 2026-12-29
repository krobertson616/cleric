// An oath is always an explicit decision. Old saves with both fires lit
// keep their standing and get the same offer after reporting to Brynn.
export const wreck=[237,42],merren=[240,44],landing=[575,300];
export const escortQuest={
 name:'The Empty Saddle',giver:'Tobin',role:'Road Warden',home:'Reedcross · Netmaker’s Hall',gold:70,xp:105,
 gear:'outrider',prize:'Outrider’s Mantle',
 offer:'My sister’s horse came back alone. Merren was escorting a wax cart to Eastwatch. The mare had pine pitch on her bit and a strip of red canvas tangled in her bridle.',
 clue:'Follow the north road out of Reedcross to Copper Gate. Stay west toward Eastwatch. Just past the fork to Crown Reach, look for a red wagon in the hollow north of the road.',
 reply:'I thought I’d have to cut another notch in the post. Instead she’s asking for stew. Take my mantle. You’ve earned your place as an outrider.',
 end:'Merren is safe at the Heron Inn. She saw the empty cart roll uphill toward a barred sluice at Eastwatch. You are now an Outrider.'};
export function oathPage(){
 return ['Brynn · Road Wardens','<section class="request"><h3>Keep the roads</h3>'+
 '<blockquote>“One fire to guide a stranger. Two to call for help. Will you ride out when you see the second?”</blockquote>'+
 '<p>Join the Road Wardens to collect a daily field ration at a lit beacon, wear the Watch Pin and take assignments from Tobin. You may join other orders later.</p>'+
 '<footer>First rank &nbsp; <b>Waykeeper</b></footer></section>','Swear the oath','Maybe later']
}
export function serviceRecord(s){
 if(!s.wardens)return s.contracts.signals==='paid'?'<aside class="service"><b>Road Wardens · Invitation</b>Talk to Brynn again in Reedcross to join.</aside>':'';
 const promoted=s.contracts.escort==='paid';
 const fed=s.rationDay===serviceDay(s);
 return '<aside class="service"><b>Road Wardens · '+(promoted?'Outrider':'Waykeeper')+'</b>'+
  (fed?'Next ration at dawn.':'Collect a health potion'+(promoted?' and a Grace potion':'')+' at either lit road beacon.')+
  (promoted?' Merren has news of Eastwatch.':!s.contracts.escort?' Find Tobin at the east end of Reedcross.':'')+'</aside>'
}
export const serviceDay=s=>Math.floor((s.minutes-360)/1440);
export function drawRation(s){
 if(!s.wardens||s.rationDay===serviceDay(s))return '';
 s.rationDay=serviceDay(s);s.potions.red++;
 if(s.contracts.escort==='paid'){s.potions.blue++;return ' · Health and Grace potions +1'}
 return ' · Health potion +1'
}
export const carrying=s=>s.rescue==='riding';
export function escortGoal(s){
 if(s.rescue==='home')return 'Report to Tobin · East Reedcross';
 if(carrying(s))return s.riding?'Heron Inn · '+Math.ceil(Math.hypot(s.x-landing[0],s.z-landing[1]))+' m':'Merren waits on Rowan · Mount up';
 return 'West of Copper Gate · Find the red wagon'
}
export function escortClue(s){
 if(carrying(s))return 'Ride to the striped awning at the Heron Inn. Use the front walk to help Merren down. Galloping raises strain. Ease off to recover or use a lit beacon. Dismounting lets her rest on Rowan.';
 if(s.imprint==='cast')return 'Hester’s wax cast names Merren as the next passenger. Ride west from Copper Gate past the fork for Crown Reach. Her cart has a red roof. Look north of the road at the sharp bend.';
 if(s.imprint==='ash')return 'Flecks of black ash mark the cart that got away. Ride west from Copper Gate past the fork for Crown Reach. Look north of the road for a torn red roof at the sharp bend.';
 return escortQuest.clue
}
// Only distance travelled at a gallop adds strain. A breathless passenger
// forces a brief walk. Releasing Shift early avoids the forced recovery.
export function passenger(s,dt,distance){
 if(!carrying(s))return;
 if(s.riding&&!s.wind&&distance>dt*12)s.strain=Math.min(100,s.strain+distance*.79);
 else s.strain=Math.max(0,s.strain-dt*(s.riding?12:22));
 if(s.strain>=100){s.wind=true;return true}
 if(s.strain<=45)s.wind=false;
 return false
}
