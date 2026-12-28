import {spawns} from './depths.js?v=0.10.1';

// XP is derived from permanent milestones, including pre-skill checkpoints.
const thresholds=[0,50,110,180,260,350,450,560,680,800];
const rewards={husk:25,hound:20,wraith:35,warden:100};
export function rank(s){
 let xp=(s.nell?50:0)+(s.treated?50:0)+(s.free?50:0)+(s.shell?75:0);
 for(const id of new Set(s.kills)){
  if(Number.isInteger(id)&&spawns[id])xp+=rewards[spawns[id][2]||'husk']
 }
 const level=thresholds.filter(n=>n<=xp).length,base=thresholds[level-1],next=thresholds[level];
 return {xp,level,maxed:!next,points:level-1-s.skills.length,fill:next?(xp-base)/(next-base):1,
  label:next?(xp-base)+' / '+(next-base)+' XP':'Max level · '+xp+' XP'}
}

const paths=[
 ['Mercy','Healing',['mend','grace','guard','haven']],
 ['Zeal','Melee',['haste','reach','step','wrath']],
 ['Chimes','Mercy Bell',['resound','echo','stun','toll']]
];
const skills={
 mend:['Kind Hands','robe','Mend restores 16 more health.'],
 grace:['Devotion','book','Gain 1 maximum Grace. Rest at a shrine or drink a potion to fill it.'],
 guard:['Shelter','plate','Block 3 more damage from every hit.'],
 haven:['Sanctuary','crown','Mend also stuns visible enemies within 5 m for 2 seconds and interrupts the Warden.'],
 haste:['Fervor','sword','Charge heavy attacks 0.15 seconds faster.'],
 reach:['Long Arm','frost','Extend your melee reach by 0.6 m with any weapon.'],
 step:['Swift Step','wing','Reduce the dodge cooldown from 1 second to 0.7 seconds.'],
 wrath:['Judgment','hammer','Heavy attacks deal four times your weapon damage instead of triple.'],
 resound:['Resonance','bell','Extend your bell’s radius by 2 m.'],
 echo:['Quick Peal','beads','Reduce the bell cooldown by 0.4 seconds.'],
 stun:['Dissonance','moon','Bell stuns last 1 second longer, or 0.4 seconds longer against the Warden.'],
 toll:['Death Knell','sun','Your bell deals 1 damage to every enemy it stuns. Kills award gold and XP.']
};
const required={};
for(const [,,[start,a,b,end]] of paths){
 required[start]=[];required[a]=required[b]=[start];required[end]=[a,b]
}
function missing(s,id){return required[id].filter(k=>!s.skills.includes(k))}
export function learn(s,id){
 if(!Object.hasOwn(skills,id)||s.skills.includes(id)||missing(s,id).length||rank(s).points<1)return false;
 s.skills.push(id);return true
}
export function restoreSkills(s){
 const saved=s.skills;
 s.skills=[];
 if(Array.isArray(saved))for(const id of saved)learn(s,id);
 return s
}

export function skillPage(s,selected,confirm,icon){
 const {level,points,label,fill,maxed}=rank(s),has=id=>s.skills.includes(id);
 const [name,,effect]=skills[selected],needs=missing(s,selected);
 const branch=paths.findIndex(p=>p[2].includes(selected));
 function node(id){
  const [title,image]=skills[id],state=has(id)?'learned':missing(s,id).length?'locked':'open';
  return '<button class="node '+state+'" data-skill="'+id+'" aria-pressed="'+(selected===id)+'" aria-label="'+title+' · '+state+'">'+
   '<span>'+icon(image)+(has(id)?'<i>✓</i>':'')+'</span>'+title+'</button>'
 }
 function tree([path,tag,ids],i){
  const [root,a,b,end]=ids;
  const lines=[[root,a,0],[root,b,1],[a,end,2],[b,end,3]].map(([from,to,j])=>
   '<path class="'+(has(to)?'lit':has(from)?'ready':'')+'" d="'+['M50 16 24 50','M50 16 76 50','M24 50 50 84','M76 50 50 84'][j]+'"/>').join('');
  return '<section class="tree path'+i+(branch===i?' active':'')+'"><h3>'+path+'</h3><small>'+tag+'</small>'+
   '<section class="nodes"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+ids.map(node).join('')+'</section></section>'
 }
 const action=has(selected)?'Learned':needs.length?'Locked':!points?'No points':'Learn · 1 point';
 const info=needs.length?'Requires '+needs.map(k=>skills[k][0]).join(' and '):has(selected)?'Learned':points?'Available':maxed?'Reset to reassign points':'Earn another level to learn';
 return '<section class="rank"><strong>Level '+level+'</strong><section>'+label+'<span class="xpLine"><i style="width:'+100*fill+'%"></i></span></section>'+
  '<strong>✦ '+points+' skill point'+(points===1?'':'s')+'</strong></section>'+
  '<section class="pathTabs">'+paths.map(([path,,ids],i)=>'<button aria-pressed="'+(branch===i)+'" data-skill="'+ids[0]+'">'+path+'</button>').join('')+'</section>'+
  '<section class="grove">'+paths.map(tree).join('')+'</section>'+
  '<section class="skillInfo" aria-live="polite"><section><small>'+info+'</small><h3>'+name+'</h3></section>'+
  '<p>'+effect+'</p><button data-learn="'+selected+'" '+(needs.length||!points||has(selected)?'disabled':'')+'>'+action+'</button></section>'+
  '<section class="refund">'+(confirm?'Refund all points and remove skill bonuses? <button data-refund="yes">Refund all</button><button data-refund="no">Cancel</button>':
  (maxed?'All chapter XP earned.':'Heal villagers and defeat enemies to earn XP.')+(s.skills.length?' <button data-refund="ask">Reset skills for free</button>':''))+'</section>'
}
