// The crypt has its own local coordinates. South (+z) is the way back up.
export const priests=[
 {name:'Anselm',x:-4.85,z:-3,verse:'He sold the silver bell to buy grain. For seven winters we rang an iron pot.'},
 {name:'Cuthbert',x:4.85,z:-3,verse:'No boatman would cross in the storm. He took the oars himself.'},
 {name:'Matthias',x:-4.85,z:-9,verse:'He kept a list of the forgotten. His was the last name entered.'},
 {name:'Aldwyn',x:4.85,z:-9,verse:'When the fever came, he turned the choir stalls into beds.'}
];
export const cryptName='Priests’ Crypt';
export const cryptStair=(x,z)=>Math.abs(x)<1.66&&z>1?Math.min(2.56,(z-1)*.64):0;
export function cryptMap(s){
 const stones=priests.map(({name,x,z},i)=>{
  const lit=s.votives.includes(i);
  return '<g transform="translate('+x*13+' '+z*10+')"><rect x="-36" y="-20" width="72" height="40" class="'+(lit?'here':'')+'"/><text y="-2">'+name+'</text><text y="13" class="sub">'+(lit?'Lit':'Tomb')+'</text></g>'
 }).join('');
 const path=s.passage?'<path d="M45 -151V-219"/><text x="45" y="-226">Catacombs</text>':'';
 return '<svg class="plan" viewBox="'+(s.passage?'-132 -242 264 320':'-132 -163 264 240')+'" aria-label="Priests’ crypt, north at top">'+path+'<rect x="-107" y="-153" width="214" height="165"/><path d="M-21 12V61H21V12"/><text y="-132">Chapel of Rest</text>'+stones+
 '<text y="40">Stair up</text><g transform="translate('+s.x*13+' '+s.z*10+') rotate('+(-s.yaw*180/Math.PI)+')"><path class="pin" d="M0 -9L6 6L0 3L-6 6Z"/></g></svg>'+
 '<small>'+s.votives.length+' / 4 memorial candles lit</small><p>Take the south stair back to Brother Ciaran in the north cloister.</p>'
}
