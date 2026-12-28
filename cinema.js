import * as T from './vendor/three.module.min.js';
import {buildingAt,inCathedral} from './buildings.js?v=0.26.0';

// The mirror is flat only on Lowmere's level streets. Use the actual view
// from below the flagstones so lights stay fixed when the player turns.
const wet=new Set(),mirrorVP={value:new T.Matrix4()},mirrorMap={value:null},rainTime={value:0};
export function surface(map,color,road,relief){
 const mat=new T.MeshPhongMaterial({map,color,bumpMap:map,bumpScale:relief,
  shininess:road?36:14,specular:road?0x45516b:0x181921});
 if(!road)return mat;
 wet.add(mat);
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{mirrorVP,mirrorMap,rainTime});
  shader.vertexShader='varying vec3 street;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 q=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    q=instanceMatrix*q;
   #endif
   street=(modelMatrix*q).xyz;`);
  shader.fragmentShader=`
   varying vec3 street;
   uniform mat4 mirrorVP;
   uniform sampler2D mirrorMap;
   uniform float rainTime;
   vec2 drops(vec2 p, float seed){
    vec2 id=floor(p);
    float h=fract(sin(dot(id,vec2(33.19,17.73)))*1713.4);
    float age=fract(rainTime*1.37+h+seed);
    vec2 r=fract(p)-.22-.56*fract(h*vec2(5.13,8.51));
    float t=length(r)-age*.24;
    return r*(1.-age)*sin(t*115.)*(1.-smoothstep(0.,.055,abs(t)));
   }
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec4 p=mirrorVP*vec4(street.x,.022,street.z,1.);
   vec2 at=.5+.5*p.xy/max(.001,p.w);
   float edge=smoothstep(.0,.055,min(min(at.x,1.-at.x),min(at.y,1.-at.y)));
   vec2 uv=street.xz;
   vec2 splash=drops(uv*1.3,.0)+drops(uv*1.59+.43,.41);
   float grain=texture2D(map,vMapUv).g;
   vec2 perturb=vec2(grain-texture2D(map,vMapUv+.004).g,grain-.13);
   vec2 shift=perturb*vec2(.042,.085)+.38*splash;
   vec3 reflected=texture2D(mirrorMap,at+shift).rgb;
   float fresnel=1.-max(0.,normalize(cameraPosition-street).y);
   float film=smoothstep(.025,.15,texture2D(map,uv*.117).r);
   float wetness=(.094+.25*film+.23*fresnel)*edge;
   outgoingLight=outgoingLight*(.79-.21*film)+wetness*reflected+vec3(.42,.67,1.)*length(splash);
   #include <opaque_fragment>`);
 };
 return mat
}

export function basinWater(){
 return new T.ShaderMaterial({
  uniforms:{rainTime},
  vertexShader:`varying vec3 p;
   void main(){
    vec4 q=vec4(position,1.);
    #ifdef USE_INSTANCING
     q=instanceMatrix*q;
    #endif
    p=(modelMatrix*q).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying vec3 p;uniform float rainTime;
   void main(){
    vec2 a=p.xz-vec2(-26.,3.);
    float r=length(a),t=rainTime;
    float waves=sin(46.*r-5.*t+sin(a.y*31.+t))+sin(a.x*35.-t*2.+sin(22.*a.y-t));
    float foam=pow(max(0.,.5*waves),6.);
    vec3 c=mix(vec3(.01,.055,.086),vec3(.068,.206,.32),.5+.25*waves);
    gl_FragColor=vec4(c+foam*vec3(.49,.63,.79),1.);
    #include <colorspace_fragment>
   }`
 })
}

// A camera-relative volume of short streaks, depth tested against the scene.
function weather(scene){
 const geo=new T.BufferGeometry(),positions=[],tip=[];
 for(let i=0;i<2100;i++){
  const x=Math.random()*24,y=Math.random()*12,z=Math.random()*24;
  positions.push(x,y,z,x,y,z);tip.push(0,1)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('tip',new T.Float32BufferAttribute(tip,1));
 const drops=new T.LineSegments(geo,new T.ShaderMaterial({
  uniforms:{rainTime},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float rainTime; attribute float tip; varying float amount;
  void main(){
   vec3 span=vec3(24.,12.,24.);
   vec3 p=mod(position+vec3(.72,-10.-fract(position.x)*2.,.18)*rainTime-cameraPosition,span)-span*.5;
   p+=vec3(-.011,.16,-.003)*tip;
   amount=(1.-tip*.94)*smoothstep(.45,2.2,length(p))*(1.-smoothstep(6.,12.,length(p)));
   gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);
  }`,
  fragmentShader:`varying float amount;void main(){gl_FragColor=vec4(.54,.75,1.,amount*.36);}`
 }));
 drops.frustumCulled=false;scene.add(drops);return drops
}

function pass(uniforms,fragmentShader){
 const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 v;\n'+fragmentShader
 }));
 m.frustumCulled=false;return m
}
export function cinemaRenderer(renderer,town,reduce){
 const reflection=new T.WebGLRenderTarget(640,360,{colorSpace:T.SRGBColorSpace});
 mirrorMap.value=reflection.texture;
 const camera=new T.PerspectiveCamera(),planes=[new T.Plane(new T.Vector3(0,1,0),-.039)];
 const rain=weather(town.scene);
 const color=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace});
 const glow=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
 const uniforms={source:{value:color.texture},glow:{value:glow.texture},pixel:{value:new T.Vector2()}};
 const highlights=pass({source:uniforms.source,pixel:uniforms.pixel},`
  uniform sampler2D source;uniform vec2 pixel;
  void main(){
   vec3 sum=vec3(0.);
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec3 c=texture2D(source,v+vec2(float(i),float(j))*pixel*.34).rgb;
    sum+=c*smoothstep(.45,.92,max(c.r,max(c.g,c.b)));
   }
   gl_FragColor=vec4(sum/9.,1.);
  }`);
 const grade=pass(uniforms,`
  uniform sampler2D source,glow; uniform vec2 pixel;
  void main(){
   vec3 c=texture2D(source,v).rgb;
   vec3 bleed=texture2D(glow,v).rgb*.2;
   for(int i=0;i<10;i++){
    float theta=2.4*float(i);
    vec2 d=vec2(cos(theta),sin(theta))*pixel*(1.+.48*float(i));
    bleed+=texture2D(glow,v+d).rgb*.08;
   }
   c+=bleed*.52;
   c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.09);
   c=c*(1.+.32*c)/(1.+.64*c);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`);
 // Only static architecture casts a shadow. Update the map when the sun
 // moves appreciably instead of drawing it again for each mirrored view.
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 const key=town.moon;
 key.castShadow=true;
 const shadow=key.shadow;
 shadow.mapSize.set(2048,2048);
 Object.assign(shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:179});
 shadow.camera.updateProjectionMatrix();
 shadow.normalBias=.043;shadow.bias=-.00024;shadow.autoUpdate=false;
 town.base.traverse(mesh=>{
  if(mesh.isMesh&&(mesh.material.isMeshLambertMaterial||mesh.material.isMeshPhongMaterial)){
   mesh.receiveShadow=true;
   mesh.castShadow=!wet.has(mesh.material)
  }
 });
 const direction=new T.Vector3();
 let next=-1,frame=0;
 return (W,cam,view,time)=>{
  const {width,height}=renderer.domElement,p=cam.position;
  if(color.width!==width||color.height!==height){
   color.setSize(width,height);glow.setSize(Math.ceil(width/5),Math.ceil(height/5));
   uniforms.pixel.value.set(1/glow.width,1/glow.height);
   reflection.setSize(Math.min(768,width),Math.round(Math.min(768,width)/cam.aspect));
   next=-1
  }
  if(W===town&&direction.distanceToSquared(key.position)>5){
   direction.copy(key.position);shadow.needsUpdate=true
  }
  rainTime.value=reduce?0:time;
  const outdoors=W===town&&!buildingAt(p.x,p.z)&&!inCathedral(p.x,p.z);
  if(outdoors&&W.lantern.intensity===12)W.lantern.intensity=3.4;
  rain.visible=false;
  // At the adaptive resolution floor, cap mirror work on slower GPUs.
  const low=renderer.getPixelRatio()<.78;
  if(W===town&&Math.abs(p.x)<69&&Math.abs(p.z)<72&&(!view||time>=next)&&
    (!view||next<0||!low||++frame%3===0)){
   next=view?time+.065:-1;
   camera.copy(cam);camera.position.y=.044-p.y;
   camera.rotation.set(-cam.rotation.x,cam.rotation.y,-cam.rotation.z,'YXZ');
   camera.updateMatrixWorld();
   mirrorVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   renderer.clippingPlanes=planes;
   for(const m of wet)m.visible=false;
   renderer.setRenderTarget(reflection);renderer.clear();renderer.render(W.scene,camera);
   for(const m of wet)m.visible=true;
   renderer.clippingPlanes=[]
  }
  rain.visible=outdoors&&!reduce&&town.dome.material.uniforms.daylight.value<.32&&p.y<5;
  renderer.setRenderTarget(color);renderer.clear();renderer.render(W.scene,cam);
  renderer.setRenderTarget(glow);renderer.render(highlights,cam);
  renderer.setRenderTarget(null);renderer.clear();renderer.render(grade,cam);
  if(view){renderer.clearDepth();renderer.render(view.scene,view.camera)}
 }
}
