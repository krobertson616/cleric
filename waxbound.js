// An empty robe held up by a mass of votive wax. Draw once per world.
// Coordinates are relative to a 256 px square in both graphics modes.
export function drawWaxbound(c,size){
 c.scale(size/256,size/256);c.translate(128,0);
 const dark='#1a101b',wax='#eac183',gold='#b97939';
 function poly(color,...p){
  c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=color;c.fill()
 }
 function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,6.284);c.fill()}
 function candle(x,y,h){
  poly(dark,x-6,y,x-5,y-h-2,x+5,y-h-2,x+7,y);
  poly('#ab6844',x-5,y,x-4,y-h,x+4,y-h,x+5,y);
  poly(wax,x-4,y-6,x-3,y-h,x+3,y-h,x+2,y-h+9,x,y-h+7,x,y-6);
  const flame=y-h-7;
  const glow=c.createRadialGradient(x,flame,0,x,flame,18);
  glow.addColorStop(0,'#ff9b14');glow.addColorStop(1,'#ff830000');dot(x,flame,18,glow);
  poly('#ffe68a',x-4,flame,x+1,flame-10,x+4,flame,x,flame+5);
  dot(x,flame,2.7,'#fffedd')
 }
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  poly(dark,-1,62,27,64,52,76,61,112,43,148,62,222,35,214,46,249,19,237,-1,254);
  for(let i=0;i<5;i++){
   const x=i*7;
   poly(['#462033','#711f2c','#983627','#5e2434','#361b2b'][i],x,85,x+11,110,1.52*x+4,240-i*6,1.2*x,208)
  }
  poly('#ca8235',1,98,9,107,22,221,16,208);
  poly(dark,25,76,54,70,77,97,93,87,99,115,84,162,77,151,74,179,44,142);
  poly('#812531',39,89,51,82,68,103,86,98,79,148,74,128,69,155);
  poly(gold,83,96,95,92,83,136,82,115,71,125);
  for(let i=0;i<4;i++){
   const x=82+i*6,y=81-Math.sin(i)*7;
   poly(dark,x-4,102,x-3,y,x+5,y-4,x+4,97);
   poly(wax,x-2,99,x-1,y,x+3,y-2,x+2,97)
  }
  for(let i=0;i<3;i++)candle(31+i*11,86,25-7*i);
  poly('#693529',0,71,29,62,57,70,65,87,51,83,41,113,36,93,17,127,12,103,0,111);
  poly(wax,0,68,38,66,56,75,61,83,46,80,40,102,37,83,20,98,16,117,13,91,0,101);
  for(let i=0;i<10;i++)dot(5+i*5,107-24*Math.sin(i*.16),2.8,gold);
  c.restore()
 }
 poly(dark,-22,43,0,29,22,43,19,70,0,92,-19,67);
 poly('#a9623d',-18,48,16,48,14,68,1,85,-15,65);
 poly('#f6db95',-16,47,14,49,12,58,3,61,1,75,-3,64,-13,60);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  poly(dark,2,61,16,54,12,64,5,65);dot(8,61,2,'#ffac30');c.restore()
 }
 for(let i=-2;i<=2;i++)candle(10*i,48,30-8*Math.abs(i));
 poly(gold,-27,39,0,46,27,39,20,52,0,55,-21,52);
 dot(0,48,5,'#771522');dot(0,48,2,'#ffbb32');
 dot(0,108,12,gold);dot(0,108,9,'#85201e');
 poly(wax,0,101,5,111,-5,111);dot(0,113,1.8,wax)
}
