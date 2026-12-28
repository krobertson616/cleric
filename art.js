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
const [actors,props,walls,depths,town,walk,travel,items,arms,market,wares,palm,rider,stoneKit]=await Promise.all([
 sheet('actors'),sheet('props'),sheet('surfaces'),sheet('depths'),sheet('town'),sheet('walk'),sheet('travel'),sheet('items'),sheet('arms'),sheet('merchants'),sheet('wares'),sheet('smite'),sheet('rider'),
 fetch(artURL('carvings.json')).then(r=>r.json())
]);
function frame(source,x,y,w,h,size){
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
   if(source!==props){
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
 return tex
}
const makeSheet=(image,width)=>Array.from({length:6},(_,i)=>frame(image,i%3*512,Math.floor(i/3)*512,512,512,width));
const cast=makeSheet(actors,152),nature=makeSheet(props,144),loot=makeSheet(depths,152);
export const [stone,paving,boards,grass]=Array.from({length:4},(_,i)=>frame(walls,i%2*627+4,Math.floor(i/2)*627+4,619,619,128));
const shops=Array.from({length:6},(_,i)=>frame(town,i%3*512,i<3?0:493,512,i<3?493:531,172));
export const walkFrames=[walk,travel].flatMap(image=>Array.from({length:16},(_,i)=>
 frame(image,Math.round(i%4*313.5),Math.round(Math.floor(i/4)*313.5),313,313,116)));
export const itemIcons=Array.from({length:16},(_,i)=>{
 const x=i===0?6:Math.round(i%4*313.5),y=Math.round(Math.floor(i/4)*313.5);
 const tile=frame(items,x,y,313,313,96);
 return tile.image.toDataURL?.()
});
const stalls=makeSheet(market,176);
export const merchants=stalls.slice(3).map(tex=>tex.image.toDataURL?.());
for(let n=0;n<4;n++)itemIcons.push(frame(wares,512+n%2*512,n<2?0:512,512,512,96).image.toDataURL?.());
const travelArt=[frame(rider,10,12,604,561,185),frame(rider,688,18,505,580,146),
 frame(rider,90,635,448,604,150),frame(rider,605,642,643,565,248)];
export const shieldIcon=travelArt[2].image.toDataURL?.();
const offhands={shield:travelArt[2],mercy:cast[4],smite:frame(palm,0,0,320,320,144)};
const weapons={frost:frame(wares,0,0,512,1024,140),club:cast[5],sword:frame(arms,0,0,512,1024,116),
 mace:frame(arms,460,0,540,1024,120),hammer:frame(arms,1000,0,536,1024,120)};
const memo=new Map();
export function sprite(g,kind,id,x,y,z,width,height=width,color=0xffffff){
 const tex=(kind==='travel'?travelArt:kind==='people'?cast:kind==='depths'?loot:kind==='stall'?stalls:kind==='town'?shops:kind==='folk'?walkFrames:nature)[id],key=[kind,id,color].join();
 if(!memo.has(key)){
  memo.set(key,new T.MeshBasicMaterial({map:tex,color,alphaTest:.45,transparent:false,side:T.DoubleSide}))
 }
 const obj=new T.Mesh(plane,memo.get(key));
 obj.position.set(x,y,z);obj.scale.set(width,height,1);g.add(obj);return obj
}
const plane=new T.PlaneGeometry(1,1);

const reliefs=new Map();
// Give irregular pixel silhouettes a closed surface. A distance
// field rounds the sides while keeping the original texels on each face.
export function sculpt(g,kind,id,x,y,z,w,h,depth){
 const body=sprite(g,kind,id,x,y,z,w,h);
 const map=body.material.map;
 const key=[map.uuid,w,h,depth].join();
 if(reliefs.has(key)){
  body.geometry=reliefs.get(key);
  body.material=body.material.clone();body.material.alphaTest=0;
  return body
 }
 const source=map.image,cn=document.createElement('canvas');
 const cols=88,rows=Math.round(cols*h/w),stride=cols+2;
 cn.width=cols;cn.height=rows;
 const ctx=cn.getContext('2d');
 ctx.drawImage(source,0,0,cols,rows);
 const rgba=ctx.getImageData(0,0,cols,rows).data;
 const dist=new Float32Array(stride*(rows+2));
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  if(rgba[(j*cols+i)*4+3]>=115)dist[(j+1)*stride+i+1]=100
 }
 for(const s of [1,-1]){
  for(let i=0;i<dist.length;i++){
   const k=s===1?i:dist.length-i-1;
   if(dist[k])dist[k]=Math.min(dist[k],1+dist[k-s],1+dist[k-s*stride],
    1.414+dist[k-s*stride-1],1.414+dist[k-s*stride+1])
  }
 }
 const pts=[],uv=[],faces=[],corners=new Map();
 function point(i,j){
  const k=j*stride+i;
  if(corners.has(k))return corners.get(k);
  const t=Math.min(1,(dist[k]+dist[k+1]+dist[k+stride]+dist[k+stride+1])/(depth*cols*2/w));
  // Sample inward on cut edges so oblique views show the adjacent
  // fabric, hide or metal instead of stretching transparent black pixels.
  const gx=dist[k+1]+dist[k+stride+1]-dist[k]-dist[k+stride];
  const gy=dist[k+stride]+dist[k+stride+1]-dist[k]-dist[k+1];
  const inset=Math.max(0,1-t*3)/Math.max(1,Math.hypot(gx,gy));
  const r=depth*.5*Math.sqrt(t*(2-t)),index=pts.length/3;
  // The mount's near and far legs are distinct, narrower silhouettes
  // below the saddle blanket. Separate the pairs across its stance.
  const leg=kind==='travel'?T.MathUtils.smoothstep(j/rows,.58,.77):0;
  const offset=leg*(i/cols<.31||i/cols>.76?.118:-.118);
  for(const side of [1,-1]){
   pts.push(i/cols-.5,.5-j/rows,offset+side*r*(1-leg*.68));
   uv.push((i+gx*inset)/cols,1-(j+gy*inset)/rows)
  }
  corners.set(k,index);return index
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const k=(j+1)*stride+i+1;
  if(!dist[k])continue;
  const a=point(i,j),b=point(i,j+1),c=point(i+1,j+1),d=point(i+1,j);
  faces.push(a,b,c,c,d,a,a+1,c+1,b+1,c+1,a+1,d+1);
  const edge=(p,q)=>faces.push(p,q+1,q,p,p+1,q+1);
  if(!dist[k-1])edge(a,b);
  if(!dist[k+stride])edge(b,c);
  if(!dist[k+1])edge(c,d);
  if(!dist[k-stride])edge(d,a)
 }
 if(!faces.length){body.material=body.material.clone();return body}
 const geo=body.geometry=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(faces);geo.computeVertexNormals();
 // Geometry already follows the alpha mask. Keep the dark outline on the
 // narrow edge faces instead of punching holes through the sides.
 reliefs.set(key,geo);
 body.material=body.material.clone();body.material.alphaTest=0;
 return body
}
export function weaponLayer(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,5);
 camera.position.z=1;
 const left=sprite(scene,'people',4,0,0,0,1,1);
 const right=sprite(scene,'people',5,0,0,0,1,1);
 const mane=sprite(scene,'travel',1,0,0,-.1,1,1);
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

// A moving, stepped cloud field, full moon and layered silhouettes at the horizon.
export function nightSky(){
 return new T.Mesh(new T.SphereGeometry(84,32,24),new T.ShaderMaterial({
 uniforms:{clock:{value:0},dawn:{value:0}},side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;
 uniform float clock, dawn;
 float hash(vec2 p){return fract(sin(dot(p,vec2(43.212,85.929)))*14903.122);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float cloud(vec2 p){return noise(p)*.55+noise(p*2.2)*.28+noise(p*5.4)*.12+noise(p*13.3)*.05;}
 void main(){
 vec3 d=normalize(dir);float h=d.y;vec3 moon=normalize(vec3(.47,.48,-1.));
 float radius=distance(d,moon);
 float light=smoothstep(.0,1.,max(0.,1.-radius*1.55));
 vec3 col=mix(vec3(.032,.255,.341),vec3(.002,.005,.039),smoothstep(.01,.67,h));
 col+=vec3(.03,.37,.38)*light*light;
 float cloudiness=cloud((d.xz/(.21+max(h,0.)))*vec2(3.,8.)+vec2(clock*.005,0.));
 float silver=step(.53,cloudiness)-step(.56,cloudiness);
 col+=vec3(.01,.12,.145)*silver*(light+.31);
 col=mix(col,vec3(.009,.034,.076),.88*smoothstep(.55,.7,cloudiness));
 col=mix(col,vec3(.47,.38,.36),dawn*.69);
 if(radius<.097){
 float craters=cloud(d.xy*66.0);
 col=mix(vec3(.65,.66,.44),vec3(1.,.94,.62),smoothstep(.31,.44,craters));}
 if(radius>.096&&radius<.106)col+=vec3(.24,.32,.16);
 float u=atan(d.x,-d.z);
 float farH=.12+.21*noise(vec2(u*4.,3.))+.105*noise(vec2(u*18.,7.))+.035*noise(vec2(u*54.,3.));
 float nearH=.035+.205*noise(vec2(u*6.,1.))+.046*noise(vec2(u*105.,7.));
 if(h<farH)col=mix(vec3(.018,.077,.145),vec3(.054,.186,.24),smoothstep(.0,.27,farH-h));
 if(h<nearH)col=vec3(.012,.042,.084)+max(0.,nearH-h)*.15;
 col=floor(col*vec3(95.,75.,74.)+.5)/vec3(95.,75.,74.);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
 }))
}
