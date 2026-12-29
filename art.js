import {cinematic} from './look.js?v=0.33.0';
// The sheets are source art. Sample individual frames on a small integer grid
// and remove the two key colors before passing textures to WebGL.
import * as T from './vendor/three.module.min.js';

const artURL = p => new URL('./art/'+p,import.meta.url);
async function sheet(name){
 const image=new Image();
 image.src=artURL(name+'.webp');
 await image.decode();
 return image;
}
const [actors,props,walls,depths,town,walk,travel,items,arms,market,wares,palm,rider,questSheet,villageSheet,homeSheet,sleepSheet,stoneKit]=await Promise.all([
 sheet('actors'),sheet('props'),sheet(cinematic?'slate':'surfaces'),sheet('depths'),sheet('town'),sheet('walk'),sheet('travel'),sheet('items'),sheet('arms'),sheet('merchants'),sheet('wares'),sheet('smite'),sheet('rider'),sheet('quests'),sheet('lowmere'),sheet('hearth'),sheet('sleep'),
 fetch(artURL('carvings.json')).then(r=>r.json())
]);
export const cathedralGlass=new T.Texture(await sheet('tracery'));
cathedralGlass.colorSpace=T.SRGBColorSpace;
cathedralGlass.magFilter=cinematic?T.LinearFilter:T.NearestFilter;
cathedralGlass.anisotropy=4;
cathedralGlass.needsUpdate=true;
const [vigil,grove]=cinematic?await Promise.all([sheet('vigil'),sheet('rowan')]):[];
const [skyline,masonry,harvest,frontage,stonework]=await Promise.all(['valley','thatch','harvest','frontage','stonework'].map(sheet));
function frame(source,x,y,w,h,size){
 if(cinematic&&source!==items&&size!==96)size=Math.min(w,source===vigil?768:640);
 const surface=source===walls||source===masonry||source===stonework;
 const c=document.createElement('canvas');c.width=size;c.height=Math.round(size*h/w);
 const g=c.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 if(surface||source===palm)g.drawImage(source,x,y,w,h,0,0,c.width,c.height);
 else{
  const raw=document.createElement('canvas');raw.width=w;raw.height=h;
  const ctx=raw.getContext('2d');ctx.drawImage(source,-x,-y);
  // Adjacent weapon silhouettes share a few columns at different heights.
  if(source===arms&&x===0)ctx.clearRect(460,0,52,500);
  if(source===arms&&x===460)ctx.clearRect(0,500,54,524);
  const rgba=ctx.getImageData(0,0,w,h),d=rgba.data;
  for(let i=0;i<d.length;i+=4){
   let r=d[i],v=d[i+1],b=d[i+2];
   if(source===harvest||source===frontage){
    // Remove the magenta matte before downsampling the fine leaves.
    if(b>v+40&&r>v+42&&b>r*.54)d[i+3]=0;
    else if(b>v+6&&r>v+12)d[i+2]=v+6
   }else if(source===grove){
    if(Math.min(r,b)>v+37||b>v+54&&r>v+18)d[i+3]=0;
    else if(b>v+8&&r>v+10)d[i+2]=v+5;
   }else if(source!==props){
    if(v>Math.max(r,b)+29)d[i+3]=0;
    else d[i+1]=Math.min(v,Math.max(r,b)+5)
   }else{
    if(Math.min(r,b)>v+49&&r>108)d[i+3]=0;
    else if(r>v+18&&b>v+16)d[i]=Math.min(r,v+16)
   }
  }
  ctx.putImageData(rgba,0,0);
  g.drawImage(raw,0,0,c.width,c.height)
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 tex.magFilter=T.NearestFilter;
 tex.minFilter=surface?T.NearestMipmapLinearFilter:T.NearestFilter;
 tex.generateMipmaps=surface;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 if(cinematic){
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
  if(surface)tex.anisotropy=8;
  else tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 }
 return tex
}
const makeSheet=(image,width)=>Array.from({length:6},(_,i)=>frame(image,i%3*512,Math.floor(i/3)*512,512,512,width));
const [requiem,tideSheet]=await Promise.all([sheet('requiem'),sheet('tide')]);
// Keep the bell weights in the right-hand frame. The left pike ends at x=730.
const tideFrames=[];
export function tideArt(boss){
 const i=Number(boss);
 return tideFrames[i]??=boss?frame(tideSheet,848,0,926,887,192):frame(tideSheet,0,0,848,887,192)
}
const undead=Array.from({length:4},(_,i)=>frame(requiem,(i%2)*627,Math.floor(i/2)*627,627,627,190));
const [brothers,ornaments]=await Promise.all([sheet('brothers'),sheet('sacred')]);
const sacred=Array.from({length:4},(_,i)=>frame(ornaments,(i%2)*627,Math.floor(i/2)*627,627,627,172));
const monks=Array.from({length:4},(_,i)=>frame(brothers,(i%2)*627,Math.floor(i/2)*627,627,627,184));
const cast=makeSheet(actors,152),nature=makeSheet(props,144),loot=makeSheet(depths,152);
if(cinematic){
 cast[4]=frame(vigil,0,0,887,887,768);
 cast[5]=frame(vigil,887,0,887,887,768)
}
export const [stone,paving,boards,grass]=Array.from({length:4},(_,i)=>frame(walls,i%2*627+4,Math.floor(i/2)*627+4,619,619,128));
const seasons=[harvest,frontage].flatMap(sheet=>Array.from({length:4},(_,i)=>frame(sheet,(i%2)*627+3,(i>>1)*627+3,621,621,226)));
// Cut the repeating scrolls at matching points on the vines.
export const limestone=frame(stonework,4,4,619,619,156),bronze=frame(stonework,631,4,619,619,156);
export const foliageBand=frame(stonework,60,630,398,207,152),scrollwork=frame(stonework,750,630,391,207,152);
export const [shingles,plaster,setts,ashlar]=Array.from({length:4},(_,i)=>frame(masonry,(i%2)*627+4,(i>>1)*627+4,619,619,156));
const shops=Array.from({length:6},(_,i)=>frame(town,i%3*512,i<3?0:493,512,i<3?493:531,172));
export const walkFrames=[walk,travel].flatMap(image=>Array.from({length:16},(_,i)=>
 frame(image,Math.round(i%4*313.5),Math.round(Math.floor(i/4)*313.5),313,313,116)));
export const itemIcons=Array.from({length:16},(_,i)=>{
 const x=i===0?6:Math.round(i%4*313.5),y=Math.round(Math.floor(i/4)*313.5);
 const tile=frame(items,x,y,313,313,96);
 return tile.image.toDataURL?.()
});
const villageArt=Array.from({length:9},(_,i)=>frame(villageSheet,i%3*252,Math.floor(i/3)*252,252,252,144));
const homeArt=Array.from({length:9},(_,i)=>frame(homeSheet,i%3*252,Math.floor(i/3)*252,252,252,136));
export const sleepers=Array.from({length:4},(_,i)=>frame(sleepSheet,i%2*256,Math.floor(i/2)*256,256,256,80));
const questArt=Array.from({length:4},(_,i)=>frame(questSheet,i%2*384,i<2?0:384,384,384,152));
export const questIcons=questArt.map(tex=>'<img alt="" src="'+tex.image.toDataURL?.()+'">');
const stalls=makeSheet(market,176);
export const merchants=stalls.slice(3).map(tex=>tex.image.toDataURL?.());
for(let n=0;n<4;n++)itemIcons.push(frame(wares,512+n%2*512,n<2?0:512,512,512,96).image.toDataURL?.());
const travelArt=[frame(rider,10,12,604,561,185),frame(rider,688,18,505,580,146),
 frame(rider,90,635,448,604,150),frame(rider,605,642,643,565,248)];
export const shieldIcon=travelArt[2].image.toDataURL?.();
if(cinematic){
 shops[3]=frame(grove,0,0,627,627,627);
 nature[0]=frame(grove,627,0,627,627,627);
 travelArt[0]=frame(grove,0,627,627,627,627);
 homeArt[2]=frame(grove,627,627,627,627,627)
}
const castingHand=frame(palm,0,0,320,320,144);
const offhands={shield:travelArt[2],mercy:cast[4],smite:castingHand,fire:castingHand};
const weapons={frost:frame(wares,0,0,512,1024,140),club:cast[5],sword:frame(arms,0,0,512,1024,116),
 mace:frame(arms,460,0,540,1024,120),hammer:frame(arms,1000,0,536,1024,120)};
const memo=new Map();
// Sprite art faces the camera unless attached to a fixed surface or
// explicitly oriented by its parent (walking villagers and the HUD).
export function sprite(g,kind,id,x,y,z,width,height=width,color=0xffffff,fixed=false){
 const tex=(kind==='autumn'?seasons:kind==='undead'?undead:kind==='sacred'?sacred:kind==='monk'?monks:kind==='sleep'?sleepers:kind==='home'?homeArt:kind==='decor'?villageArt:kind==='quest'?questArt:kind==='travel'?travelArt:kind==='people'?cast:kind==='depths'?loot:kind==='stall'?stalls:kind==='town'?shops:kind==='folk'?walkFrames:nature)[id],key=[kind,id,color,fixed].join();
 if(!memo.has(key)){
  const C=fixed?T.MeshBasicMaterial:T.SpriteMaterial;
  const material=new C({map:tex,color,alphaTest:.45,transparent:false,side:T.DoubleSide});
  // Only outdoor scenery is tinted. Lanterns, windows and hand art stay bright.
  material.userData.outdoor=(kind==='autumn'&&id!==6)||(kind==='prop'&&id<=1)||kind==='town'||kind==='travel'&&id!==1;
  memo.set(key,material)
 }
 let obj=fixed?new T.Mesh(plane,memo.get(key)):new T.Sprite(memo.get(key));
 obj.position.set(x,y,z);obj.scale.set(width,height,1);g.add(obj);return obj
}
const plane=new T.PlaneGeometry(1,1);
export function weaponLayer(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,5);
 camera.position.z=1;
 const left=sprite(scene,'people',4,0,0,0,1,1,0xffffff,true);
 const right=sprite(scene,'people',5,0,0,0,1,1,0xffffff,true);
 const mane=sprite(scene,'travel',1,0,0,-.1,1,1,0xffffff,true);
 mane.visible=false;
 return {scene,camera,left,right,weapons,offhands,mane}
}
// The kit uses millimetre integers. Generate the masonry UVs on the dominant
// plane of each carved face so that reveals and bevels also pick up texture.
const carvings={};
export function carved(name){
 if(carvings[name])return carvings[name];
 const [pos,idx]=stoneKit[name],base=new T.BufferGeometry();
 base.setAttribute('position',new T.Float32BufferAttribute(pos.map(i=>i*.001),3));base.setIndex(idx);
 const geom=base.toNonIndexed();base.dispose();geom.computeVertexNormals();
 const a=geom.attributes.position,n=geom.attributes.normal,uv=[];
 for(let j=0;j<a.count;j++){
  const x=Math.abs(n.getX(j)),y=Math.abs(n.getY(j)),z=Math.abs(n.getZ(j));
  uv.push((x>z?a.getZ(j):a.getX(j))*.72,(y>Math.max(x,z)?(x>z?a.getX(j):a.getZ(j)):a.getY(j))*.52)
 }
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));carvings[name]=geom;return geom
}

// Solar direction, horizon glow and the light on the ground share one clock.
export function villageSky(){
 const backdrop=new T.Texture(skyline);
 if(backdrop){backdrop.colorSpace=T.SRGBColorSpace;backdrop.needsUpdate=true}

 return new T.Mesh(new T.SphereGeometry(84,32,24),new T.ShaderMaterial({
 defines:cinematic?{}:{RETRO:1},
 uniforms:{overlook:{value:0},city:{value:backdrop},clock:{value:0},daylight:{value:0},twilight:{value:0},sun:{value:new T.Vector3()}},side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;
 uniform sampler2D city;
 uniform float clock, daylight, twilight, overlook; uniform vec3 sun;
 float hash(vec2 p){return fract(sin(dot(p,vec2(43.212,85.929)))*14903.122);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float cloud(vec2 p){return noise(p)*.55+noise(p*2.2)*.28+noise(p*5.4)*.12+noise(p*13.3)*.05;}
 void main(){
 vec3 d=normalize(dir);float h=d.y;
 float azimuth=atan(d.x,-d.z);
 // Mirror the valley at its sides so it wraps without a hard join.
 float height=overlook;
 float a=abs(fract(.274-azimuth*.1591549431-height*.031)*2.-1.);
 float v=clamp(.023+height*.281+asin(clamp(h,-1.,1.))*.76,.002,.998);
 vec2 uv=vec2(a,v);
 #ifdef RETRO
 uv=floor(uv*vec2(520.,342.))/vec2(520.,342.);
 #endif
 vec3 painted=texture2D(city,uv).rgb;
 float bank=cloud(d.xz*4.+vec2(clock*.007,1.));
 vec3 high=vec3(.109,.157,.225)*(.62+bank);
 painted=mix(painted,high,smoothstep(.82,1.,v));
 float luma=dot(painted,vec3(.23,.65,.12));
 vec3 night=vec3(.009,.018,.055)+luma*vec3(.108,.21,.41);
 vec3 col=mix(night,painted*1.20,daylight);
 col+=vec3(.58,.203,.047)*twilight*(.25+luma)*(1.-smoothstep(.05,.71,h));
 col+=vec3(.12,.23,.41)*pow(max(0.,dot(d,-sun)),44.)*(1.-daylight);
 col=mix(col,mix(vec3(.025,.05,.12),vec3(.28,.326,.355),daylight),1.-smoothstep(-.11,.021,h+.39*height));
 #ifdef VALLEY_MIST
 gl_FragColor=vec4(col,smoothstep(-.427,-.295,h));
 #else
 gl_FragColor=vec4(col,1.);
 #endif
 #include <colorspace_fragment>
 }`
 }))
}
