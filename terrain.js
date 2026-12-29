import * as T from './vendor/three.module.min.js';
import {churchHeight} from './buildings.js?v=0.29.0';
import {shrines} from './marches.js?v=0.29.0';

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
 return Math.max(.15,upland)*rise
}

const step=1.5,nx=240,nz=192,stride=nx+1;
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

export function landscape(){
 const g=new T.PlaneGeometry(nx*step,nz*step,nx,nz);
 g.rotateX(-Math.PI/2);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,heights[i]-.015);
 g.computeVertexNormals();
 return g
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
