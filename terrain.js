import {posts} from './frontier.js?v=0.33.0';
import * as T from './vendor/three.module.min.js';
import {churchHeight} from './buildings.js?v=0.33.0';
import {shrines} from './marches.js?v=0.33.0';

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const terraces=[12,8,4,6];
function relief(x,z){
 // Level ground underneath Lowmere and the waterline of Mirror Tarn.
 const edge=Math.hypot(Math.max(0,Math.abs(x)-48),Math.max(0,Math.abs(z-6)-42));
 const rise=smooth(edge/27)*smooth((Math.hypot((x-68)/23,(z-40)/19)-1.09)/1.15);
 if(!rise)return 0;
 const upland=6.6+2.8*Math.sin(x*.059+z*.04)+2.4*Math.cos(z*.089-x*.024)
  +1.1*Math.sin(x*.104-z*.102)+.54*Math.cos(z*.18+x*.108);
 // Preserve the local footprints of buildings, plots, and shrines.
 for(let i=0;i<shrines.length;i++){
  const d=Math.hypot(x-shrines[i].x,z-shrines[i].z);
  if(i===2){
   // Level the village green and the cottage foundations. Feather the same
   // terrace back into the hills before reaching the ring road.
   const edge=Math.hypot(Math.max(0,Math.abs(x-8)-25),Math.max(0,Math.abs(z-102)-20));
   if(edge<16)return terraces[i]+(upland*rise-terraces[i])*smooth(edge/16);
   continue
  }
  if(d<43)return terraces[i]+(upland*rise-terraces[i])*smooth((d-17)/26)
 }
 const outer=smooth(Math.max(Math.abs(x)-144,Math.abs(z-5)-115)/100);
 if(!outer)return Math.max(.15,upland)*rise;
 const north=smooth((-z-80)/285);
 const ridge=11+Math.sin(x*.023+z*.019)*6+Math.sin(x*.012-z*.026)*6+
  north*(24+Math.cos(x*.029+z*.013)*11)+8*Math.sin(x*.037)*Math.cos(z*.016);
 const verge=smooth(Math.max(Math.abs(x)-700,Math.abs(z)-508)/50);
 const land=Math.max(.35,upland+outer*ridge+verge*(33+10*Math.sin((x+z)*.04)));
 const hollow=Math.hypot(x-237,z-42);
 if(hollow<26)return 17+(land-17)*smooth((hollow-10)/16);
 const townEdge=Math.hypot(Math.max(0,Math.abs(x-565)-32),Math.max(0,Math.abs(z-300)-22));
 if(townEdge<40)return 12+(land-12)*smooth(townEdge/40);
 for(const [,a,b,h] of posts){
  const d=(x-a)**2+(z-b)**2;
  if(d<3600)return h+(land-h)*smooth((Math.sqrt(d)-15)/45)
 }
 return land
}

const step=1.5,nx=1024,nz=768,stride=nx+1;
const heights=new Float32Array(stride*(nz+1));
for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)
 heights[j*stride+i]=relief((i-nx/2)*step,(j-nz/2)*step);

// Use the exact triangles under the player's feet, including at a crest.
export function elevation(x,z){
 if(Math.abs(x)<46&&Math.abs(z-6)<40)return churchHeight(x,z);
 const a=x/step+nx/2,b=z/step+nz/2;
 const i=Math.floor(a),j=Math.floor(b);
 if(i<0||i>=nx||j<0||j>=nz)return 0;
 const k=i+j*stride,u=a-i,v=b-j;
 if(u+v<=1)return heights[k]*(1-u-v)+heights[k+1]*u+heights[k+stride]*v;
 return heights[k+stride+1]*(u+v-1)+heights[k+1]*(1-v)+heights[k+stride]*(1-u)
}

// Ground and collision share a height field. Separate meshes allow the
// camera to skip distant land without drawing the entire province.
export function landscape(place){
 const span=64;
 for(let a=0;a<nx;a+=span)for(let b=0;b<nz;b+=span){
  const g=new T.PlaneGeometry(span*step,span*step,span,span);
  g.rotateX(-Math.PI/2);
  const pos=g.attributes.position;
  for(let j=0;j<=span;j++)for(let i=0;i<=span;i++){
   pos.setY(i+j*(span+1),heights[(j+b)*stride+i+a]-.015);
  }
  g.computeVertexNormals();g.computeBoundingSphere();
  place(g,(a+span/2-nx/2)*step,(b+span/2-nz/2)*step,span*step)
 }
}

// A wide road needs samples across the slope as well as along its length.
export function roadStrip(pts,uv){
 const geo=new T.BufferGeometry(),pos=[],tex=[],indices=[],cols=6;
 for(let j=0;j<pts.length/6;j++)for(let i=0;i<=cols;i++){
  const t=i/cols,p=j*6;
  const x=pts[p]*(1-t)+pts[p+3]*t,z=pts[p+2]*(1-t)+pts[p+5]*t;
  const k=pos.length/3;
  pos.push(x,elevation(x,z)+pts[p+1]+.038*smooth(Math.max(Math.abs(x)-40,Math.abs(z-5)-26)/6),z);
  tex.push(t,uv[j*4+1]);
  if(i&&j)indices.push(k-cols-2,k-cols-1,k-1,k-1,k-cols-1,k)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
 geo.setIndex(indices);geo.computeVertexNormals();return geo
}
