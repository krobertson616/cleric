import {buildings,farmhouses,reedHomes,stair} from './buildings.js?v=0.33.0';
import {inn} from './candle.js?v=0.33.0';

// Dimensions are measured from the support surface. The art shares the
// palette and silhouettes of the corresponding objects in the world.
const types={
 apple:['Orchard apple',2,.27,'Eat',8,'#c43b30','<path d="M23 15Q7 7 7 24Q10 44 23 39Q37 46 41 23Q40 8 23 15Z"/><path d="M23 18L26 6M24 12Q12 12 13 4Q24 3 24 12" fill="#8aaf50"/><path d="M12 25Q12 19 17 18"/>'],
 loaf:['Hearth loaf',4,.2,'Eat',16,'#bc6834','<path d="M3 30Q3 14 24 14T45 30Q45 37 24 37T3 30Z"/><path d="M11 25L18 15M20 25L27 15M29 25L36 16" stroke-width="3"/>'],
 book:['Illuminated psalter',13,.1,'',0,'#762936','<path d="M8 7H36L41 13V42H11L8 39Z"/><path fill="#d0b17c" d="M9 36H38L41 42H11Z"/><path d="M14 7V36M26 13V30M20 19H32"/>'],
 cup:['Gilded chalice',18,.43,'',0,'#c3893e','<path d="M9 7H39Q38 24 26 26V36L35 41H13L22 36V26Q10 24 9 7Z"/><path d="M10 13H38M19 30H29"/><path fill="#8c192c" d="M24 10L28 15L24 20L20 15Z"/>'],
 vial:['Rose tincture',8,.36,'Drink',30,'#a0284c','<path d="M17 9H31V17Q46 25 36 40H12Q2 26 17 17Z"/><path fill="#cd924c" d="M16 6H32V12H16Z"/><path d="M9 30H39M24 24V36"/>'],
 flask:['Moon cordial',10,.36,'Drink','Grace','#267891','<path d="M17 9H31V17Q46 25 36 40H12Q2 26 17 17Z"/><path fill="#cd924c" d="M16 6H32V12H16Z"/><path d="M24 21L31 29L24 37L17 29Z"/>'],
 purse:['Coin purse',7,.32,'Open',7,'#83422a','<path d="M14 5L21 8L28 4L34 6L29 15Q54 40 26 42Q-6 42 19 15Z"/><path d="M16 15H33M16 18H32L37 24"/><circle cx="24" cy="30" r="5" fill="#ce952e"/>'],
 silver:['Silver beaker',11,.31,'',0,'#97a7bb','<path d="M10 7H38L33 40H15Z"/><path d="M11 13H37M15 34H33M19 13L21 34M29 13L27 34"/>']
};
export const goods=new Map();
function place(id,type,x,z,y=0,owner='',zone=0,angle=0){
 const [name,value,height,verb,effect,color,art]=types[type];
 goods.set(id,{id,type,name,value,height,verb,effect,color,art,owner,x,z,y,zone,angle})
}
// Keys belong to a particular place, independent of array order. Only changes
// to these originals need to go into a save.
for(const b of [...buildings,...farmhouses,...reedHomes]){
 const {title,face,kind,loft,merchant}=b;
 const n=[...title].reduce((v,c)=>v+c.charCodeAt(0),0);
 const put=(slot,type,a,c,y=.06)=>place(title+'/'+slot,type,b.x+a*face,b.z+c*face,y,title,0,(n%7-3)*.13);
 if(merchant!==undefined){
  put('left',['silver','flask','cup'][merchant],-.83,-1.08,1.12);
  put('right',['purse','vial','silver'][merchant],.85,-1.05,1.12)
 }else if(kind==='library'){
  put('ink','flask',-.93,-.72,.98);put('desk','book',.91,-.74,.98)
 }else{
  if(loft&&kind!=='study'&&title!==inn){
   put('board',kind==='inn'?'silver':'loaf',-1.65,.45,.916);
   put('supper',kind==='inn'?'loaf':'apple',-2.16,.76,.916)
  }else if(kind==='home'&&!loft&&title!=='Wax House'){
   put('board',['loaf','book','purse'][n%3],1.12,-2.09,.886);
   put('supper',n%2?'apple':'silver',1.57,-1.95,.886)
  }else{
   put('floor',kind==='study'?'book':kind==='bakery'?'loaf':'silver',-.85,1.18)
  }
  put('bed',['purse','cup','book','flask','vial','silver'][n%6],-1.88,-.51,(loft?stair.rise:0)+.88)
 }
}
for(const [id,type,x,z,zone] of [
 ['square','purse',-.35,10.96],['stable','apple',1.52,8.27],['steps','book',3.66,-2.91],
 ['court','apple',-6.2,3.4],['well','silver',-9.1,2.5],['gate','loaf',1.5,42],
 ['row','apple',18.67,21.8],['heron','flask',573.9,301],['mill','loaf',-9.6,101.4],
 ['farm','apple',9,109.2],['north','book',1.2,-31.6],['pilgrim','vial',13,7.1],
 ['foundry','silver',1.2,5,1],['tomb','cup',-1.2,.38,2],['bones','vial',1.1,14,3]
])place(id,type,x,z,0,'',zone,.32);

export function carried(s){
 return Object.keys(s.pockets).filter(id=>goods.has(id)&&s.pockets[id]?.held).reverse()
}
export function salePrice(item,index){
 return !item.owner?item.value:index===2&&item.owner!=='The Gilded Helm'?Math.ceil(item.value/2):0
}
export function bagTabs(s,showing=false){
 return '<section class="bagTabs"><button data-bag="kit" aria-pressed="'+!showing+'">Equipment</button><button data-bag="goods" aria-pressed="'+showing+'">Belongings · '+carried(s).length+'</button></section>'
}
export function pocketsPage(s,note='',index){
 const selling=index!==undefined;
 const rows=carried(s).map(id=>{
  const item=goods.get(id),{name,owner,art,color,verb,effect,value}=item;
  const price=salePrice(item,index);
  const benefit=verb==='Open'?effect+' gold':effect==='Grace'?'1 Grace':effect+' HP';
  const actions=selling?'<button data-sell="'+id+'" '+(price?'':'disabled')+'>'+(price?'Sell · '+price+' g':'Refused')+'</button>':
   (verb?'<button data-consume="'+id+'">'+verb+' · +'+benefit+'</button>':'')+'<button data-drop="'+id+'">Drop</button>';
  return '<section class="keepsake"><svg viewBox="0 0 48 48" style="fill:'+color+'" stroke="#ffe3a1" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">'+art+'</svg><span>'+name+
   '<small class="'+(owner?'contraband':'')+'">'+(owner?'Stolen · '+owner:'Found')+'</small></span><b>'+value+' g</b><section>'+actions+'</section></section>'
 }).join('');
 return (selling?'':bagTabs(s,true))+'<section class="keepsakes">'+(rows||'<p>Aim at a loose object and use the Take or Steal prompt to carry it here.</p>')+
 '</section><p class="packNote" role="status">'+(note||(selling?'Oswin buys stolen goods for half value, except his own.':'Drop places an item on the ground in front of you. Stolen items keep their mark.'))+'</p>'
}
