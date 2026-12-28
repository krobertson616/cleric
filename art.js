import {cinematic} from './look.js?v=0.23.0';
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
const [vigil,skyline,grove]=cinematic?await Promise.all([sheet('vigil'),sheet('vespers'),sheet('rowan')]):[];
function frame(source,x,y,w,h,size){
 if(cinematic&&source!==items&&size!==96)size=Math.min(w,source===vigil?768:640);
 const c=document.createElement('canvas');c.width=size;c.height=Math.round(size*h/w);
 const g=c.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 if(source===walls||source===palm)g.drawImage(source,x,y,w,h,0,0,c.width,c.height);
 else{
  const raw=document.createElement('canvas');raw.width=w;raw.height=h;
  const ctx=raw.getContext('2d');ctx.drawImage(source,-x,-y);
  // Adjacent weapon silhouettes share a few columns at different heights.
  if(source===arms&&x===0)ctx.clearRect(460,0,52,500);
  if(source===arms&&x===460)ctx.clearRect(0,500,54,524);
  const rgba=ctx.getImageData(0,0,w,h),d=rgba.data;
  for(let i=0;i<d.length;i+=4){
   let r=d[i],v=d[i+1],b=d[i+2];
   if(source===grove){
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
 tex.minFilter=source===walls?T.NearestMipmapLinearFilter:T.NearestFilter;
 tex.generateMipmaps=source===walls;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 if(cinematic){
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
  if(source===walls)tex.anisotropy=8;
  else tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 }
 return tex
}
const makeSheet=(image,width)=>Array.from({length:6},(_,i)=>frame(image,i%3*512,Math.floor(i/3)*512,512,512,width));
const requiem=await sheet('requiem');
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
 const tex=(kind==='undead'?undead:kind==='sacred'?sacred:kind==='monk'?monks:kind==='sleep'?sleepers:kind==='home'?homeArt:kind==='decor'?villageArt:kind==='quest'?questArt:kind==='travel'?travelArt:kind==='people'?cast:kind==='depths'?loot:kind==='stall'?stalls:kind==='town'?shops:kind==='folk'?walkFrames:nature)[id],key=[kind,id,color,fixed].join();
 if(!memo.has(key)){
  const C=fixed?T.MeshBasicMaterial:T.SpriteMaterial;
  const material=new C({map:tex,color,alphaTest:.45,transparent:false,side:T.DoubleSide});
  // Only outdoor scenery is tinted. Lanterns, windows and hand art stay bright.
  material.userData.outdoor=(kind==='prop'&&id<=1)||kind==='town'||kind==='travel'&&id!==1;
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
 const backdrop=cinematic?new T.Texture(skyline):null;
 if(backdrop){backdrop.colorSpace=T.SRGBColorSpace;backdrop.needsUpdate=true}

 return new T.Mesh(new T.SphereGeometry(84,32,24),new T.ShaderMaterial({
 defines:cinematic?{VESPERS:1}:{},
 uniforms:{city:{value:backdrop},clock:{value:0},daylight:{value:0},twilight:{value:0},sun:{value:new T.Vector3()}},side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;
 uniform sampler2D city;
 uniform float clock, daylight, twilight; uniform vec3 sun;
 float hash(vec2 p){return fract(sin(dot(p,vec2(43.212,85.929)))*14903.122);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float cloud(vec2 p){return noise(p)*.55+noise(p*2.2)*.28+noise(p*5.4)*.12+noise(p*13.3)*.05;}
 void main(){
 vec3 d=normalize(dir);float h=d.y;
 #ifdef VESPERS
 float azimuth=atan(d.x,-d.z);
 float a=clamp(.41+azimuth*.318309886,0.,1.);
 float v=.132+asin(h)*1.28;
 vec3 towers=texture2D(city,vec2(a,clamp(v,.001,.998))).rgb;
 vec3 mist=mix(vec3(.052,.122,.245),vec3(.275,.424,.573),daylight);
 vec3 dusk=vec3(.185,.064,.024)*twilight;
 float bank=cloud(d.xz*4.+vec2(clock*.007,1.));
 vec3 high=mix(vec3(.004,.011,.045),vec3(.057,.126,.206),daylight)*(.7+bank);
 vec3 col=mix(mist,high,smoothstep(.0,.76,h));
 float ridge=.04+.37*cloud(d.xz*6.)+.064*noise(d.xz*52.)+.022*noise(d.xz*125.);
 col=mix(col,mist*.57,1.-smoothstep(ridge-.005,ridge,h));
 col=mix(col,mist*.25,1.-smoothstep(.002,.008,h-.52*ridge-.047*noise(d.xz*212.)));
 float seam=smoothstep(.0,.065,min(a,1.-a));
 towers=towers*(1.18+daylight*.64)+mist*(daylight*.36+.065)+dusk*.32;
 col=mix(col,towers,seam*smoothstep(.0,.18,v)*(1.-smoothstep(.86,1.,v)));
 col=mix(col,mist+dusk,.74*(1.-smoothstep(.01,.35,h)));
 gl_FragColor=vec4(col,1.);
 #else
 float lunar=distance(d,-sun),solar=distance(d,sun);
 float glow=twilight*(.24+.76*pow(max(0.,dot(d,sun)),3.));
 float zenith=smoothstep(.02,.83,h);
 vec3 night=mix(vec3(.025,.167,.25),vec3(.003,.008,.046),zenith);
 vec3 noon=mix(vec3(.69,.86,.97),vec3(.052,.27,.62),zenith);
 vec3 col=mix(night,noon,daylight);
 col=mix(col,vec3(1.,.275,.092),glow*(1.-zenith));
 col+=vec3(.074,.32,.36)*pow(max(0.,1.-lunar),4.);
 col+=vec3(1.,.65,.25)*pow(max(0.,1.-solar),7.);
 float clouds=cloud(d.xz/(.21+max(h,0.))*vec2(3.,8.)+vec2(clock*.007,0.));
 float band=floor(smoothstep(.48,.77,clouds)*5.)/5.;
 vec3 cloudShade=mix(vec3(.014,.045,.091),vec3(.89,.94,1.),daylight);
 cloudShade=mix(cloudShade,vec3(.94,.29,.155),twilight*.59);
 col=mix(col,cloudShade,band*.9);
 col+=vec3(.12,.14,.16)*(step(.51,clouds)-step(.54,clouds))*(.41+glow);
 if(lunar<.082)col=mix(vec3(.6,.67,.61),vec3(1.,.98,.76),smoothstep(.31,.44,cloud(d.xy*66.)));
 if(solar<.076)col=vec3(1.,.99,.81);
 float u=atan(d.x,-d.z);
 float farH=.12+.21*noise(vec2(u*4.,3.))+.105*noise(vec2(u*18.,7.))+.035*noise(vec2(u*54.,3.));
 float nearH=.035+.205*noise(vec2(u*6.,1.))+.046*noise(vec2(u*105.,7.));
 if(h<farH)col=mix(vec3(.018,.077,.145),vec3(.054,.186,.24),smoothstep(.0,.27,farH-h));
 if(h<nearH)col=vec3(.012,.042,.084)+max(0.,nearH-h)*.15;
 if(h<farH)col+=vec3(.104,.159,.17)*daylight+vec3(.086,.026,.035)*twilight;
 col=floor(col*vec3(95.,75.,74.)+.5)/vec3(95.,75.,74.);
 gl_FragColor=vec4(col,1.);
 #endif
 #include <colorspace_fragment>
 }`
 }))
}
