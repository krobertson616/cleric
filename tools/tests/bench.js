// Optional CPU-only sample. No WebGL or pixel output. Verify that fixed
// transforms still match their local coordinates at two player positions.
init();muted=true;mode='play';S=fresh();time=10;last=0;rebuild();
function checkScenery(){
 let nodes=0;W.base.traverse(o=>{
  assert(!o.matrixWorldAutoUpdate&& !o.matrixAutoUpdate);
  const local=new T.Matrix4().compose(o.position,o.quaternion,o.scale);
  assert(local.equals(o.matrix),'A moving object is attached to static scenery');
  assert(new T.Matrix4().multiplyMatrices(o.parent.matrixWorld,local).equals(o.matrixWorld));

  nodes++;
 });
 for(const entry of [W.wheel,W.sails,W.answerBell,W.horse])assert(entry.matrixAutoUpdate);
 assert(nodes>1000)
}
renderer.getPixelRatio=()=>1;renderer.clear=renderer.clearDepth=()=>{};
renderer.render=(scene,cam)=>{scene.updateMatrixWorld();cam.updateMatrixWorld()};
function sample(label,n){
 const ms=[];
 for(let i=0;i<n+10;i++){
  const t=Date.now();loop(last+1000/60);
  if(i>=10)ms.push(Date.now()-t)
 }
 ms.sort((a,b)=>a-b);console.log(label+' '+n+' frames, mean '+(ms.reduce((acc,v)=>acc+v)/n).toFixed(2)+' ms, median '+ms[Math.floor(n*.5)]+' ms, p95 '+ms[Math.floor(n*.95)]+' ms, max '+ms.at(-1)+' ms')
}
sample('Lowmere',120);checkScenery();
Object.assign(S,{x:365,z:112,riding:true});rebuild();sample('Copper Gate',120);checkScenery();
Object.assign(S,{zone:5,x:0,z:20,riding:false});rebuild();sample('Landfall',120);
