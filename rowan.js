import * as T from './vendor/three.module.min.js';

// Rowan faces local -X. Each ring is [x,y,z,profile radius,half width].
// Paint the coat around the rings, including the ends of the muzzle and
// chest. No face of the model samples the edge of a side-view sprite.
const {sin,cos,PI,abs}=Math, tau=2*PI;
const bay=0xad5429, brown=0x84371f, dark=0x361c20, mane=0x242133,
      leather=0x52271b, piping=0x99532c, gold=0xf4b74f, ebony=0x140e18;
const mix=(a,b,t)=>a+(b-a)*t;
function model(){
 const pos=[],rgb=[],faces=[],color=new T.Color();
 let seed=101;
 const random=()=> (seed=seed*16807%2147483647)/2147483647;
 // Each patch has a constant pigment and broad, stepped highlights,
 // matching the palette and texel size of the town's painted surfaces.
 function patch(a,b,c,d,hex,shade){
  color.setHex(hex).multiplyScalar(shade);
  const n=pos.length/3;
  for(const p of [a,b,c,d]){
   pos.push(...p);rgb.push(color.r,color.g,color.b)
  }
  faces.push(n,n+1,n+2,n,n+2,n+3)
 }
 function loft(rings,paint,around=20,steps=2,horizontal=false){
  let prev;
  for(let j=0;j<=(rings.length-1)*steps;j++){
   const k=Math.min(rings.length-2,Math.floor(j/steps));
   const [x,y,z,r,w]=rings[k].map((a,i)=>mix(a,rings[k+1][i],j/steps-k));
   const row=[];
   for(let i=0;i<around;i++){
    const a=tau*i/around;
    row.push(horizontal?[x,y+r*cos(a),z+w*sin(a)]:[x-r*cos(a),y,z+w*sin(a)])
   }
   if(prev)for(let i=0;i<around;i++){
    const b=(i+1)%around,a=tau*(i+.5)/around;
    const u=cos(a),v=sin(a);
    const tone=typeof paint==='function'?paint(x,y,z,u,v,i,j):paint;
    const light=horizontal?.58+.38*u+.08*abs(v):.50+.18*u+.23*abs(v);
    const grain=(random()-.5)*.17+.052*sin(19*i+Math.floor(j/4));
    patch(prev[i],prev[b],row[b],row[i],tone,
     Math.max(.14,Math.round(10*(light+grain))/10))
   }
   prev=row
  }
 }
 function oval(x,y,z,rx,ry,rz,tone,n=12){
  const rings=[];
  for(let i=0;i<=8;i++){
   const a=PI*i/8;
   rings.push([x,y-ry*cos(a),z,rx*sin(a),rz*sin(a)])
  }
  loft(rings,tone,n,1)
 }
 // Round traces, rings and straps share the same mesh as the coat.
 function cord(pts,r,tone){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const tube=new T.TubeGeometry(curve,Math.max(5,pts.length*2),r,6,false);
  const n=pos.length/3;
  for(let i=0;i<tube.attributes.position.count;i++){
   const p=new T.Vector3().fromBufferAttribute(tube.attributes.position,i);
   const normal=new T.Vector3().fromBufferAttribute(tube.attributes.normal,i);
   color.setHex(tone).multiplyScalar(.67+.37*normal.y-.14*normal.x+.09*random());
   pos.push(...p.toArray());rgb.push(color.r,color.g,color.b)
  }
  for(const i of tube.index.array)faces.push(n+i);
  tube.dispose()
 }
 function loop(x,y,z,rx,ry,tone,r){
  cord(Array.from({length:17},(_,i)=>[x+rx*cos(i*PI/8),y+ry*sin(i*PI/8),z]),r,tone)
 }
 function finish(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(faces);
  return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 }
 return {loft,oval,cord,loop,finish}
}

function buildBody(){
 const {loft,oval,cord,loop,finish}=model();
 // Shoulders, barrel, flanks and rump.
 loft([[-.773,1.15,0,0,0],[-.737,1.14,0,.185,.15],[-.65,1.145,0,.305,.23],
  [-.5,1.16,0,.37,.294],[-.33,1.17,0,.378,.329],[-.13,1.145,0,.364,.342],
  [.11,1.14,0,.36,.35],[.31,1.16,0,.347,.332],[.51,1.19,0,.354,.347],
  [.67,1.195,0,.346,.323],[.785,1.21,0,.28,.257],[.86,1.24,0,.18,.18],
  [.897,1.25,0,0,0]],(x,y,z,u)=>u<-.59?brown:bay,52,6,true);
 // The neck broadens into the chest below the mane.
 loft([[-.47,1.05,0,0,0],[-.53,1.18,0,.22,.215],[-.51,1.34,0,.255,.26],
  [-.508,1.478,0,.266,.22],[-.54,1.61,0,.225,.177],[-.63,1.765,0,.189,.147],
  [-.733,1.89,0,.144,.117],[-.814,1.939,0,.077,.078],[-.85,1.95,0,0,0]],
  (x,y,z,u)=>u<-.72?mane:u>.83?brown:bay,40,6);
 // Banded, overlapping mane locks along both sides of the crest.
 for(let i=0;i<13;i++){
  const t=i/12,x=-.79+.58*t,y=1.966-.42*t*t;
  for(const s of [-1,1]){
   const w=.095+.07*t;
   loft([[x+.08,y-.185-.025*sin(i*4),s*w,0,0],
    [x+.034,y-.096,s*w,.05,.032],[x,y-.028,s*w*.6,.067,.065],
    [x-.02,y+.019,0,.058,.048],[x-.032,y+.029,0,0,0]],
    i%3?mane:0x343146,10,1)
  }
 }
 // Four independent legs, with knees, hocks, pasterns and dark hooves.
 for(const s of [-1,1])for(const rear of [false,true]){
  const x=rear?.56:-.49,z=s*(rear?.19:.168),step=s*(rear?.094:-.059);
  const hoof=x+step+(rear?.105:-.015);
  const leg=(dx,y,r,w=r)=>[x+dx,y,z,r,w];
  loft([leg(step+(rear?.10:-.004),.06,.043),leg(step+(rear?.135:.024),.162,.052),
   leg(step+(rear?.154:.035),.21,.062),leg(step+(rear?.151:.035),.277,.044),
   leg(step*.75+(rear?.145:.026),.463,.043),leg(step*.65+(rear?.148:.023),.555,.069),
   leg(step*.57+(rear?.1:.017),.631,.067),leg(step*.43+(rear?.017:.018),.755,.096),
   leg(rear?-.037:.012,.883,rear?.163:.118,.098),leg(0,1.027,rear?.224:.169,.13),
   leg(.01,1.2,rear?.241:.178,.145),leg(.01,1.37,.159,.081),leg(0,1.465,0)],
   (a,y)=>y<.35?dark:y<.57?0x50231c:y<.7?brown:bay,18,4);
  loft([[hoof-.01,.019,z,0,0],[hoof-.01,.019,z,.093,.072],[hoof-.01,.052,z,.093,.072],
   [hoof+.012,.111,z,.07,.057],[hoof+.015,.135,z,.049,.05],[hoof+.02,.146,z,0,0]],
   (a,y)=>y<.047?ebony:y<.06?0x867672:0x433638,16,2)
 }
 // Tail is anchored high on the croup, narrowing to several loose ends.
 for(let i=-3;i<=3;i++){
  const z=.034*i;
  loft([[.947+.047*sin(i*2),.265+.038*abs(i),z,0,0],[.994,.447,z,.052,.032],
   [1.015,.694,z,.081,.04],[.946,1.016,z*.91,.082,.044],[.911,1.236,z*.79,.075,.041],
   [.836,1.408,z*.44,.059,.044],[.77,1.43,0,0,0]],
   i%3?mane:0x393144,10,2)
 }
 // Indigo caparison with a brass border and embroidered crosses.
 loft([[-.36,1.17,0,.394,.345],[-.19,1.15,0,.393,.368],[.04,1.143,0,.392,.377],
  [.26,1.151,0,.389,.361],[.48,1.173,0,.398,.369]],
  (x,y,z,u,v,i,j)=>{
   if(u<-.65)return 0x291821;
   if(abs(u+.583)<.052||j<=2||j>=54)return gold;
   if(abs(u+.45)<.045||j===5||j===51)return 0xb07630;
   if(abs(x-.296)<.024&&abs(u-.012)<.32||abs(u-.133)<.054&&abs(x-.296)<.106)return gold;
   if(abs(x+.183)<.055)return leather;
   return u>.32?0x283663:0x172451
  },72,14,true);
 // Rolled leather seat, pommel, saddlebags, stirrup irons and girth.
 oval(.018,1.522,0,.356,.074,.297,leather,30);
 oval(.01,1.572,0,.316,.05,.224,piping,26);
 oval(.216,1.614,0,.093,.098,.225,leather,22);
 oval(-.226,1.623,0,.063,.09,.148,leather,22);
 for(const s of [-1,1]){
  oval(-.047,1.402,s*.288,.18,.186,.067,leather,20);
  cord([[-.193,1.423,s*.313],[-.11,1.271,s*.365],[.063,1.275,s*.365],[.114,1.414,s*.331]],.014,piping);
  cord([[-.102,1.426,s*.35],[-.075,1.196,s*.402],[-.072,1.013,s*.412]],.031,leather);
  loop(-.074,.927,s*.412,.068,.092,gold,.013);
  cord([[-.142,.852,s*.412],[-.071,.846,s*.412],[-.006,.852,s*.412]],.018,piping);
  oval(.391,1.394,s*.278,.142,.119,.077,leather,20);
  oval(.39,1.451,s*.319,.143,.073,.054,piping,20);
  cord([[.38,1.494,s*.363],[.38,1.42,s*.38],[.38,1.348,s*.353]],.018,leather);
  oval(.38,1.392,s*.376,.024,.024,.015,gold);
  // Breast collar.
  cord([[-.182,1.42,s*.31],[-.457,1.245,s*.32],[-.659,1.135,s*.246],[-.781,1.033,0]],.036,leather);
  cord([[-.182,1.43,s*.337],[-.457,1.259,s*.349],[-.677,1.15,s*.264],[-.807,1.053,0]],.009,gold)
 }
 oval(-.81,1.037,0,.03,.082,.078,gold);
 oval(-.838,1.037,0,.012,.055,.052,0x325491);
 return finish()
}

function buildHead(){
 const {loft,oval,cord,loop,finish}=model();
 // Coordinates relative to the tilted bridge of the nose. The blaze is
 // painted along the centre of the face, from forehead to muzzle.
 const skull=[[0,-.337,0,0,0],[-.015,-.318,0,.077,.085],[-.023,-.282,0,.113,.109],
  [-.025,-.233,0,.127,.12],[-.02,-.161,0,.119,.112],[.004,-.087,0,.136,.115],
  [.029,.013,0,.171,.14],[.036,.128,0,.19,.167],[.03,.214,0,.166,.149],
  [.035,.281,0,.124,.114],[.039,.314,0,.08,.081],[.041,.329,0,0,0]];
 loft(skull,(x,y,z,u,v,i,j)=>{
  const edge=.22+.19*Math.exp(-((y-.138)**2)/.003)+.048*sin(j*.48);
  if(y<-.278)return 0x36212b;
  if(y<-.212)return 0x624043;
  if(y<.197&&u>0&&abs(v)<edge)return y<-.136?0xdaa884:0xffe4ba;
  if(u<-.15||abs(v)>.94)return brown;
  return bay
 },60,5);
 for(const s of [-1,1]){
  // Outer ear and the recessed velvet centre.
  loft([[.025,.208,s*.088,0,0],[.027,.272,s*.094,.053,.047],
   [-.008,.348,s*.118,.049,.045],[-.066,.424,s*.145,.028,.029],
   [-.102,.459,s*.151,0,0]],(x,y,z,u)=>u>.62&&y>.287&&y<.426?dark:bay,18,4);
  // Brow, dark eye socket, amber iris and reflection.
  oval(-.092,.123,s*.12,.067,.052,.046,brown);
  oval(-.118,.119,s*.133,.047,.033,.034,ebony);
  oval(-.144,.116,s*.142,.027,.024,.023,0xb36b33);
  oval(-.152,.12,s*.146,.023,.021,.019,0x100b17);
  oval(-.17,.13,s*.149,.008,.008,.008,0xffebcd,8);
  oval(-.122,-.224,s*.068,.04,.052,.046,0x6a4844);
  oval(-.149,-.227,s*.075,.021,.034,.028,ebony);
  // Leather cheekpieces join the browband to the noseband.
  cord([[.07,.268,s*.111],[.015,.169,s*.166],[-.004,.048,s*.151],[-.014,-.136,s*.118],[-.032,-.257,s*.116]],.016,leather);
  cord([[.068,.268,s*.122],[.015,.17,s*.179],[-.004,.05,s*.163],[-.014,-.135,s*.132]],.004,gold);
  for(const [x,y,z] of [[.025,.198,.163],[-.015,-.134,.124]]){
   oval(x,y,s*z,.026,.026,.013,gold)
  }
  loop(-.023,-.264,s*.128,.044,.044,gold,.009)
 }
 for(const [y,x,r,w] of [[.207,.03,.173,.157],[-.134,-.016,.126,.121]]){
  const band=(h,d)=>Array.from({length:17},(_,i)=>{
   const a=tau*i/16;return [x-(r+d)*cos(a),h,(w+d)*sin(a)]
  });
  cord(band(y,0),.022,leather);
  for(const sign of [-1,1])cord(band(y+sign*.016,.013),.0048,gold)
 }
 cord([[-.067,-.295,-.091],[-.131,-.294,-.048],[-.141,-.296,0],[-.131,-.294,.048],[-.067,-.295,.091]],.006,ebony);
 for(let i=-3;i<=3;i++){
  const z=.024*i;
  loft([[-.151,.188+.014*abs(i),z-.017,0,0],[-.115,.257,z,.025,.027],
   [-.065,.312,z+.014,.054,.034],[.036,.333,z,.062,.024],[.087,.316,z,0,0]],i%2?mane:0x373549,10,2)
 }
 return finish()
}

export function makeRowan(parent){
 const body=buildBody(),head=buildHead(),tack=model();
 parent.add(body,head);
 head.position.set(-.993,1.657,0);
 head.rotation.z=-.52;
 for(const s of [-1,1]){
  tack.cord([[-1.144,1.44,s*.128],[-.909,1.234,s*.208],[-.662,1.26,s*.273],
   [-.397,1.444,s*.259],[-.206,1.627,s*.108]],.012,leather)
 }
 parent.add(tack.finish());
 return head
}
