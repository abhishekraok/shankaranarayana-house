import {installPhotoAlignment} from './photo-alignment.js';
import {installModelNotes} from './model-notes.js';
import {optimizeStaticScene} from './optimize.js';
import {bakeContacts} from './contact.js';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {Reflector} from '../vendor/Reflector.js';
import {createKit} from './kit.js';
import {buildHouse} from './house.js';
import {buildTemple} from './temple.js';
import {buildLandscape,farZ,farZinv} from './landscape.js';
import {createPhotoTour} from './tour.js';

const $=id=>document.getElementById(id);
const K=createKit(),scene=new THREE.Scene();
// Overcast September monsoon light, as in every 2011 photograph.
scene.background=new THREE.Color(0xc4ccc8);scene.fog=new THREE.FogExp2(0xcbd6dc,.0048);
const phoneMode=matchMedia('(pointer: coarse)').matches;
let renderScale=phoneMode?1:Math.min(devicePixelRatio,1.6);
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:!phoneMode,alpha:false,powerPreference:'high-performance'});}catch(e){$('loading').hidden=true;$('error').hidden=false;$('error').textContent='This browser could not start 3D graphics. Please open the walkthrough in Chrome or Edge with hardware acceleration enabled.';throw e;}
renderer.setPixelRatio(renderScale);renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;renderer.setClearColor(0xb0c2bd);
$('world').appendChild(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','3D scene. Click to look around; WASD or arrow keys to walk.');
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.06,400);camera.position.set(-11.8,4.2,-20);camera.lookAt(-2.8,2.1,5);
const hemiLight=new THREE.HemisphereLight(0xe0eaf5,0x806e63,2.12);scene.add(hemiLight);
const ambientLight=new THREE.AmbientLight(0xece3df,.85);scene.add(ambientLight);
const sun=new THREE.DirectionalLight(0xfff3dc,1.6);sun.position.set(36,63,52);sun.target.position.set(12,0,0);scene.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(phoneMode?2048:4096,phoneMode?2048:4096);Object.assign(sun.shadow.camera,{left:-70,right:70,top:65,bottom:-65,near:1,far:160});sun.shadow.normalBias=.04;sun.shadow.bias=-.00015;sun.shadow.radius=3;
const fill=new THREE.DirectionalLight(0xcddff3,.4);fill.position.set(-35,20,-35);scene.add(fill);
// One small, repeatable field for soft cloud cover and wind on the tank.
// Mips average out subpixel ripples when looking along the water.
const weather=(()=>{
 const bytes=new Uint8Array(128*128*4);
 let seed=713;
 for(let i=0;i<bytes.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;bytes[i]=seed>>>24;}
 const field=new THREE.DataTexture(bytes,128,128);
 field.wrapS=field.wrapT=THREE.RepeatWrapping;field.generateMipmaps=true;
 field.minFilter=THREE.LinearMipMapLinearFilter;field.magFilter=THREE.LinearFilter;field.needsUpdate=true;
 return field;
})();
const sky=new THREE.Mesh(new THREE.SphereGeometry(220,32,16),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,
 uniforms:{weather:{value:weather},sunDir:{value:sun.position.clone().sub(sun.target.position).normalize()}},
 vertexShader:`varying vec3 ray;
 void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   ray=w.xyz-cameraPosition;
   gl_Position=projectionMatrix*viewMatrix*w;
 }`,
 fragmentShader:`varying vec3 ray;
 uniform sampler2D weather;
 uniform vec3 sunDir;
 void main(){
   vec3 d=normalize(ray);
   float h=max(d.y,0.);
   // A high, broken overcast. Fade its detail into the haze at the horizon.
   vec2 p=d.xz/(h+.18);
   float cloud=texture2D(weather,p*.019).r*.55+texture2D(weather,p*.045).g*.30+texture2D(weather,p*.1).b*.15;
   float glow=pow(max(dot(d,sunDir),0.),6.);
   vec3 light=mix(vec3(1.45,1.55,1.61),vec3(.38,.57,.74),sqrt(h));
   light+=vec3(.55,.53,.49)*(smoothstep(.21,.76,cloud)-.30)*smoothstep(.02,.35,h);
   gl_FragColor=vec4(light+glow*vec3(.6,.52,.4),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
}));scene.add(sky);

// The ground is cut out below the lake rather than covering its descending banks.
const terrain=new THREE.Group();terrain.name='Ground';scene.add(terrain);
// Open ground is red laterite broken by patchy monsoon grass and grit.
const groundMat=K.M.earth.clone();
groundMat.map=K.weatheredMap(90127,(u,v,n,grit)=>{
  const rough=n(49,64)+.72*n(181)+grit;
  const soil=n(7)+.65*n(21)+.43*rough;
  const grass=THREE.MathUtils.smoothstep(soil,.29,1.12);
  const y=88+11*n(4)+9*rough+6*grit;
  return [y+48-49*grass,y+12*grass,y-21-13*grass];
});
groundMat.map.repeat.set(.39,.39);
groundMat.userData.worldAnchored=true;
groundMat.bumpMap=null;
groundMat.color.set('#ffffff');
function ground(x,z,w,d){const z0=farZ(z-d/2,x),z1=farZ(z+d/2,x);z=(z0+z1)/2;d=z1-z0;const m=K.box(terrain,'Earth',x,-.22,z,w,.44,d,groundMat);m.receiveShadow=true;}
ground(-73.675,0,136.65,240);ground(-5.175,-72.6,.35,94.8);ground(-5.175,48.6,.35,142.8);ground(108,0,108,240);
// Shallow notch below the far-bank stair's first below-grade risers.
ground(-4.25,-77,1.5,80);ground(5.5,-77,13.2,80);ground(-2.3,-77.7,2.4,78.6);ground(23.65,-77,18.5,80);ground(44.55,-77,18.9,80);ground(34,-79.4,2.2,81.2);ground(13.25,-77.1,2.3,79.8);
// Leave an actual opening under the small forecourt pond (21.2..26.2, 3 m deep, set back with the temple).
ground(24.5,-6,59,6);ground(52.175,-23,3.65,28);ground(49.875,-30.25,.95,13.5);ground(49.875,-14.9,.95,11.8);ground(24.5,K.templeShiftZ/2-4.3,59,K.templeShiftZ-2.6);ground(24.5,K.templeShiftZ-.7,59,1.4);ground(24.5,60+K.templeShiftZ/2,59,120-K.templeShiftZ);ground(11,K.templeShiftZ-3.5,32,4.2);ground(43,K.templeShiftZ-3.5,22,4.2);
const landscape=buildLandscape(K,{mobile:phoneMode});scene.add(landscape);const house=buildHouse(K);scene.add(house);const temple=buildTemple(K);scene.add(temple);
const contacts=bakeContacts([terrain,house,temple,landscape],K.roofs,renderer,phoneMode);
const optimization=[house,temple,landscape].map(root=>optimizeStaticScene(root,K.roofs,phoneMode?12:24,phoneMode?16:32));

// The green in the 2011 tank is strongest in open water. Reflections of the
// white arcade and the dark retaining walls both survive the surface ripples.
const waterShader={
 uniforms:{tDiffuse:{value:null},textureMatrix:{value:new THREE.Matrix4()},color:{value:null},time:{value:0},
  weather:{value:null},halfSize:{value:new THREE.Vector2(27.2,(farZ(-9)-farZ(-37))/2)}},
 vertexShader:`uniform mat4 textureMatrix;
 varying vec4 vUv;
 varying vec3 wp;
 varying vec2 local;
 void main(){
   vUv=textureMatrix*vec4(position,1.);
   local=position.xy;
   vec4 w=modelMatrix*vec4(position,1.);
   wp=w.xyz;
   gl_Position=projectionMatrix*viewMatrix*w;
 }`,
 fragmentShader:`uniform sampler2D tDiffuse,weather;
 uniform float time;
 uniform vec3 color;
 uniform vec2 halfSize;
 varying vec4 vUv;
 varying vec3 wp;
 varying vec2 local;
 void main(){
   vec2 q=wp.xz;
   vec3 view=normalize(cameraPosition-wp);
   // Crossed wind ripples, stretched along the crests. Keep the broad
   // swells in world space so they do not track the viewer's footsteps.
   vec2 wind=mat2(.94,.342,-.342,.94)*q;
   vec2 swell=texture2D(weather,wind*vec2(.012,.029)+time*vec2(.0008,.003)).rg-.5;
   vec2 fine=texture2D(weather,wind*vec2(.047,.154)+swell*.006+time*vec2(-.002,.012)).ba-.5;
   vec2 chop=texture2D(weather,q*vec2(.128,.206)+time*vec2(.01,-.018)).rg-.5;
   vec2 slopes=swell*.011+fine*.019+chop*.009;
   vec2 uv=vUv.xy/vUv.w;
   vec2 offset=vec2(dot(slopes,vec2(view.z,-view.x))*.55,dot(slopes,view.xz));
   vec3 mirror=texture2D(tDiffuse,clamp(uv+offset,.001,.999)).rgb;
   // The masonry projects 1.75 m into the tank. Water close to the
   // submerged treads and the pavilion plinth receives less skylight.
   vec2 edge=halfSize-abs(local);
   float island=length(max(abs(q-vec2(34.,-30.1))-vec2(3.115,3.5),0.));
   float distanceToStone=min(min(edge.x,edge.y)-1.75,island);
   float open=smoothstep(-.45,2.4,distanceToStone+swell.x*.32);
   float variation=texture2D(weather,q*.0021).b-.5;
   vec3 body=color*(.91+.16*variation+.08*swell.y+.055*fine.y)*mix(.42,1.,open);
   float facing=clamp(view.y+dot(view.xz,slopes),0.,1.);
   float fresnel=.13+.64*pow(1.-facing,3.);
   gl_FragColor=vec4(mix(body,mirror,fresnel),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
};
const water=new Reflector(new THREE.PlaneGeometry(54.4,farZ(-9)-farZ(-37)),{color:0x628963,textureWidth:phoneMode?384:768,textureHeight:phoneMode?384:768,multisample:0,clipBias:.004,shader:waterShader});const waterMat=water.material;waterMat.uniforms.weather.value=weather;water.rotation.x=-Math.PI/2;water.position.set(22.2,-2.1,(farZ(-9)+farZ(-37))/2);water.name='Reflective lake water';scene.add(water);
// Phone reflections update every other frame; ripples still animate each frame.
// The mirror camera only draws layer 1. It omits enclosed interiors (house rooms
// behind the front wall, the temple court behind its frontage), ground-level
// surfaces away from the banks, and detail too small to survive the
// low-resolution, rippled reflection.
{const box=new THREE.Box3(),size=new THREE.Vector3(),hidden=b=>(b.min.x>-12.6&&b.max.x<12.6&&b.min.z>1.9&&b.max.z<19&&b.max.y<3.9)||(b.min.x>20&&b.max.x<58&&b.min.z>6.5&&b.max.z<40&&b.max.y<4.6)||
   (b.max.y<.3&&(b.max.y<water.position.y||b.max.x<-5||b.min.x>49.4||b.min.z>-9||b.max.z<farZ(-37)))||b.getSize(size).length()<.9;
 // The reflected scene needs the same lights as the main camera. Without
 // them, all shaded materials are black in the reflection except for fog.
 scene.traverse(o=>{
  if(o.isLight){o.layers.enable(1);return;}
  if(!(o.isMesh||o.isLine||o.isPoints)||o===water)return;
  if(o.isInstancedMesh){o.computeBoundingBox();box.copy(o.boundingBox).applyMatrix4(o.matrixWorld);}
  else box.setFromObject(o);
  if(!hidden(box))o.layers.enable(1);
 });
 water.camera.layers.set(1);}
const reflectFrame=water.onBeforeRender;let reflectionFrame=0;
water.onBeforeRender=function(...args){if(!phoneMode||reflectionFrame++%2===0)reflectFrame.apply(this,args);};

// Sky occlusion. Ambient and hemisphere light are not shadowed, so without this every room and
// veranda ceiling is as bright as open ground. A height map of the built area, drawn once from
// straight above, records where a roof stands overhead and how high; every lit material dims its
// indirect light under one, and the exposure follows the camera indoors (eye adaptation), so a
// room is dark from outside and readable from inside. SKY_OCCLUSION=false restores the old light.
// SKY_FLOOR is the share of indirect light left where no sky is seen; SKY_INDOOR_GAIN multiplies the
// outdoor exposure (set on the renderer above, and never changed in the open) for a wholly roofed view.
const SKY_OCCLUSION=true,SKY_FLOOR=.18,SKY_INDOOR_GAIN=3.6,SKY_ADAPT_SECONDS=.62;
const skyShade=SKY_OCCLUSION?(()=>{
 // 10 cm texels over house, temple, lakeside buildings and pavilion (20 cm on phones).
 // Walls look for the roof's edge along TAPS samples, STEP metres apart: fewer and coarser on phones.
 // Cover the far porches and rear hall as well. The old boundary cut
 // through the front of the hall and left the whole return in open light.
 const N=phoneMode?576:1152,X0=-34,Z0=-64,S=115.2,Y0=-12,YR=64,px=S/N,OCCLUDER=3,TAPS=phoneMode?4:6,STEP=phoneMode?1.05:.7;
 const cover=new Float32Array(N*N),roofSum=new Float32Array(N*N),top=new Float32Array(N*N),tmp=new Float32Array(N*N),floor=new Float32Array(N*N),walls=[new Float32Array(N*N),new Float32Array(N*N)];
 const bytes=new Uint8Array(N*N*4),half=new Uint16Array(N*N*4),halfTop=new Uint16Array(N*N*2);
 // skyMap: roof cover, cover x roof height (both blurred), ground-storey walls, upper-storey walls.
 // skyTop: roof height, sharp; and whether any roof stands within reach, so open country skips the work.
 const map=new THREE.DataTexture(half,N,N,THREE.RGBAFormat,THREE.HalfFloatType),topMap=new THREE.DataTexture(halfTop,N,N,THREE.RGFormat,THREE.HalfFloatType);map.magFilter=map.minFilter=topMap.magFilter=topMap.minFilter=THREE.LinearFilter;
 const uniforms={skyMap:{value:map},skyTop:{value:topMap},contactMap:{value:contacts.map}},skyRect=`vec3(${X0.toFixed(1)},${Z0.toFixed(1)},${(1/S).toFixed(8)})`,skyDim=(1-SKY_FLOOR).toFixed(3);
 const target=new THREE.WebGLRenderTarget(N,N),eye=new THREE.OrthographicCamera(-S/2,S/2,S/2,-S/2,1,200);
 eye.position.set(X0+S/2,120,Z0+S/2);eye.rotation.x=-Math.PI/2;eye.layers.set(OCCLUDER);
 // Height goes out as 16 bits in two colour bytes, so the read-back needs no float target.
 const heightMaterial=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:`varying float h;
void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;h=(p.y-(${Y0.toFixed(1)}))/${YR.toFixed(1)};gl_Position=vec4((p.x-(${X0.toFixed(1)}))/${S.toFixed(1)}*2.-1.,(p.z-(${Z0.toFixed(1)}))/${S.toFixed(1)}*2.-1.,1.-2.*h,1.);}`,fragmentShader:'varying float h;void main(){float v=clamp(h,0.,1.)*65535.,hi=floor(v/256.);gl_FragColor=vec4(hi/255.,(v-hi*256.)/255.,0.,1.);}'});
 // Trees, shrubs and palms shade nothing here: open ground stays exactly as it was calibrated.
 // A porch canopy is a roof. Match the broadleaf crowns explicitly.
 const plant=/frond|trunk|broadleaf|leaves|leafy|shrub|grass|weed|foliage|crown|coconut|palm|areca|\btrees?\b|tulsi|creeper/i;
 for(const root of [house,temple,landscape])root.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!plant.test(o.userData.sourceNames?.[0]||o.name))o.layers.enable(OCCLUDER);});
 const sweep=(src,dst,r,pick,dx,dy)=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++){let v=src[j*N+i];for(let k=1;k<=r;k++){const a=i-k*dx,b=j-k*dy,c=i+k*dx,d=j+k*dy;if(a>=0&&b>=0)v=pick(v,src[b*N+a]);if(c<N&&d<N)v=pick(v,src[d*N+c]);}dst[j*N+i]=v;}};
 const blur=(a,r)=>{const w=2*r+1,at=i=>Math.min(N-1,Math.max(0,i));for(let pass=0;pass<3;pass++){
  for(let j=0;j<N;j++){const o=j*N;let s=0;for(let i=-r;i<=r;i++)s+=a[o+at(i)];for(let i=0;i<N;i++){tmp[o+i]=s/w;s+=a[o+at(i+r+1)]-a[o+at(i-r)];}}
  for(let i=0;i<N;i++){let s=0;for(let j=-r;j<=r;j++)s+=tmp[at(j)*N+i];for(let j=0;j<N;j++){a[j*N+i]=s/w;s+=tmp[at(j+r+1)*N+i]-tmp[at(j-r)*N+i];}}}};
 function build(){
  const was={target:renderer.getRenderTarget(),background:scene.background,auto:renderer.shadowMap.autoUpdate,need:renderer.shadowMap.needsUpdate,color:renderer.getClearColor(new THREE.Color()),alpha:renderer.getClearAlpha()};
  scene.background=null;scene.overrideMaterial=heightMaterial;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
  renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(scene,eye);renderer.readRenderTargetPixels(target,0,0,N,N,bytes);
  renderer.setRenderTarget(was.target);renderer.setClearColor(was.color,was.alpha);scene.background=was.background;scene.overrideMaterial=null;renderer.shadowMap.autoUpdate=was.auto;renderer.shadowMap.needsUpdate=was.need;
  for(let k=0;k<N*N;k++)top[k]=bytes[k*4+3]?Y0+(bytes[k*4]*256+bytes[k*4+1])/65535*YR:-50;
  // Opening (erode, then dilate): posts, railings, wall tops and wires under about half a metre wide are not roofs.
  const thin=Math.max(1,Math.round(.25/px));
  sweep(top,tmp,thin,Math.min,1,0);sweep(tmp,top,thin,Math.min,0,1);sweep(top,tmp,thin,Math.max,1,0);sweep(tmp,top,thin,Math.max,0,1);
  // A roof is whatever stands more than 1.9 m above the lowest floor one can walk on below it
  // (the parked car, at 1.7 m under the front eave, is not one).
  floor.fill(Infinity);
  const mark=(x,z,w,d,y)=>{const i0=Math.max(0,Math.floor((x-w/2-X0)/px)),i1=Math.min(N-1,Math.floor((x+w/2-X0)/px)),j0=Math.max(0,Math.floor((z-d/2-Z0)/px)),j1=Math.min(N-1,Math.floor((z+d/2-Z0)/px));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(y<floor[j*N+i])floor[j*N+i]=y;};
  for(const s of K.surfaces)mark(s.x,s.z,s.w,s.d,s.y);for(const r of K.ramps)mark(r.x,r.z,r.w,r.d,r.lowY);
  for(let k=0;k<N*N;k++){if(floor[k]===Infinity)floor[k]=0;const roof=top[k]-floor[k]>1.9?1:0;cover[k]=roof;roofSum[k]=roof*top[k];}
  const soft=Math.max(1,Math.round(.25/px));blur(cover,soft);blur(roofSum,soft);
  // Walls stop sky light on its way in under a roof: every walk collider of wall length that fills
  // most of a storey's height. A thin wall is widened across its thickness, so that sight-line
  // samples one STEP apart cannot straddle it, and shortened a little so its ends do not reach
  // through the wall it meets.
  walls.forEach((wall,storey)=>{const lo=storey?3.9:.3,hi=storey?6:2.8;wall.fill(0);
   for(const c of K.colliders){const w=c.maxX-c.minX,d=c.maxZ-c.minZ;if(Math.min(c.top,hi)-Math.max(c.bottom,lo)<1.5||Math.max(w,d)<.9)continue;
    const gx=w>=STEP?(d<STEP?-.12:0):STEP/2-.05,gz=d>=STEP?(w<STEP?-.12:0):STEP/2-.05,i0=Math.max(0,Math.round((c.minX-gx-X0)/px)),i1=Math.min(N,Math.round((c.maxX+gx-X0)/px)),j0=Math.max(0,Math.round((c.minZ-gz-Z0)/px)),j1=Math.min(N,Math.round((c.maxZ+gz-Z0)/px));for(let j=j0;j<j1;j++)wall.fill(1,j*N+i0,j*N+i1);}
   blur(wall,phoneMode?1:2);});
  // Coarse cells (about 0.8 m) with a roof within the walls' reach.
  const cell=Math.round(.8/px),M=N/cell,near=new Uint8Array(M*M),reach=Math.ceil((TAPS*STEP+.8)/(cell*px));
  for(let k=0;k<N*N;k++)if(cover[k]>.001){const i=Math.floor(k%N/cell),j=Math.floor(Math.floor(k/N)/cell);if(!near[j*M+i]){near[j*M+i]=1;k+=cell-1-k%cell;}}
  for(const [dx,dy] of [[1,0],[0,1]]){const src=near.slice();for(let j=0;j<M;j++)for(let i=0;i<M;i++){let v=0;for(let r=-reach;r<=reach&&!v;r++){const a=i+r*dx,b=j+r*dy;if(a>=0&&b>=0&&a<M&&b<M)v=src[b*M+a];}near[j*M+i]=v;}}
  const h=THREE.DataUtils.toHalfFloat,one=h(1);
  for(let k=0;k<N*N;k++){half[k*4]=h(cover[k]);half[k*4+1]=h(roofSum[k]);half[k*4+2]=h(walls[0][k]);half[k*4+3]=h(walls[1][k]);halfTop[k*2]=h(top[k]);halfTop[k*2+1]=near[Math.floor(Math.floor(k/N)/cell)*M+Math.floor(k%N/cell)]?one:0;}
  map.needsUpdate=topMap.needsUpdate=true;
 }
 // Is the point (x,y,z) below a roof? The same test on the CPU, for the exposure meter.
 const at=(a,x,z)=>{const i=Math.floor((x-X0)/px),j=Math.floor((z-Z0)/px);return i<0||j<0||i>=N||j>=N?0:a[j*N+i];};
 const roofed=(x,z)=>at(cover,x,z)>.5,below=(x,y,z)=>roofed(x,z)&&y<at(roofSum,x,z)/at(cover,x,z)-.2;
 // The exposure meters the view as a camera does: the share of a 6 x 4 grid of sight lines that
 // end on a surface under a roof. Walls and posts come from the walk colliders; roofs, ceilings
 // and open ground from the map.
 const ray=new THREE.Vector3(),o=[0,0,0],d=[0,0,0],boxes=new Float32Array(K.colliders.flatMap(c=>[c.minX,c.bottom,c.minZ,c.maxX,c.top,c.maxZ]));
 function meter(camera){
  const t=Math.tan(camera.fov*Math.PI/360),p=camera.position;let dark=0;p.toArray(o);
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   ray.set((i-2.5)/3*t*camera.aspect,(j-1.5)/2*t,-1).applyQuaternion(camera.quaternion).normalize().toArray(d);
   let far=30;
   for(let k=0;k<boxes.length;k+=6){let t0=0,t1=far;
    for(let a=0;a<3&&t0<=t1;a++){const lo=boxes[k+a],hi=boxes[k+3+a];if(Math.abs(d[a])<1e-6){if(o[a]<lo||o[a]>hi)t0=Infinity;}else{const u=(lo-o[a])/d[a],v=(hi-o[a])/d[a];t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));}}
    if(t0<=t1&&t0>0)far=t0;}
   let under=below(p.x,p.y,p.z);
   for(let s=.5;s<far;s+=.5){const x=p.x+ray.x*s,y=p.y+ray.y*s,z=p.z+ray.z*s,now=below(x,y,z);
    // A roof line can drop away past a balcony. Count a ceiling hit
    // only if the ray climbed through it in this step.
    if(under&&!now&&ray.y>0&&below(x,y-.5*ray.y,z))break;
    under=now;if(y<=(under?at(floor,x,z):Math.max(0,at(top,x,z)))+.05)break;}
   dark+=under;}
  return dark/24;}
 // Floors and ceilings look straight up. A wall looks out along its normal for the edge of the roof
 // it stands under: it sees sky only below the line to that edge, so a facade under its eave stays
 // lit, the back wall of a veranda is dim and darkest at the top, and a room, whose light would
 // have to come through a wall, is dark. A roof that starts above the wall's face still covers it
 // further out where it has sloped lower; a roof well below the wall (a lean-to under it) does not.
 const glsl=`float skyKeep=1.;
if(textureLod(skyTop,(vSkyP.xz-skyRect.xy)*skyRect.z,0.).g>0.){vec3 skyN=inverseTransformDirection(nonPerturbedNormal,viewMatrix);float skyY=vSkyP.y,skyUp=smoothstep(.35,.7,skyN.y),skyDown=smoothstep(.35,.7,-skyN.y),skySide=1.-skyUp-skyDown;
 vec4 skyT=SKY_AT(vSkyP.xz+skyN.xz*.3);float skyH=skyT.g/max(skyT.r,.001)-skyY,skyOcc=skyT.r*(skyUp*smoothstep(.5,1.2,skyH)+skyDown*smoothstep(-.8,-.3,skyH));
 if(skySide>.01){vec2 skyDir=skyN.xz/max(length(skyN.xz),.0001);float skyUnder=smoothstep(0.,.1,textureLod(skyTop,(vSkyP.xz+skyDir*.15-skyRect.xy)*skyRect.z,0.).r-skyY),skyStorey=smoothstep(3.6,3.85,skyY),skyRest=1.,skyPass=1.,skySlope=8.,skySeen=0.;
  for(int k=0;k<${TAPS};k++){float d=${STEP.toFixed(2)}*float(k+1);vec4 s=SKY_AT(vSkyP.xz+skyDir*d);float h=s.g/max(s.r,.001)-skyY,c=s.r*mix(smoothstep(.05,.25,h),smoothstep(-.8,-.4,h),skyUnder);
   skyPass*=1.-mix(s.b,s.a,skyStorey)*c;skySeen+=skyRest*(1.-c)*skyPass*(1.-exp(-1.6*skySlope));skySlope=min(skySlope,mix(8.,max(h,0.)/d,c));skyRest*=c;}
  skyOcc+=skySide*(1.-skySeen);}
 // A ceiling is lit from below by the ground outside: the more sides of it stand open within reach (walls block
 // the search, as above), the more light it keeps. An open pavilion's soffit is grey, not black; a room's stays dark.
 if(skyDown>.01&&skyOcc>.01){float skyOpen=0.,skyLvl=smoothstep(3.6,3.85,skyY-.5);
  for(int a=0;a<4;a++){vec2 dir=a==0?vec2(1.,0.):a==1?vec2(0.,1.):a==2?vec2(-1.,0.):vec2(0.,-1.);float pass=1.,best=0.;
   for(int k=1;k<=${Math.min(TAPS,4)};k++){vec4 s=SKY_AT(vSkyP.xz+dir*(${STEP.toFixed(2)}*float(k)));pass*=1.-mix(s.b,s.a,skyLvl);best=max(best,pass*(1.-s.r)*(1.-.18*float(k-1)));}
   skyOpen+=best;}
  skyOcc*=1.-.55*skyDown*min(1.,skyOpen*.5);}
 skyKeep=1.-skyDim*skyOcc;}
${contacts.shader}`+THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`getDirectionalLightInfo( directionalLight, directLight );
#if ( UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS )
directLight.color*=skyKeep; // the unshadowed sky fill is hidden by a roof as well
#endif`)+`
#if defined( RE_IndirectDiffuse )
irradiance*=skyKeep;
#endif`;
 // The landscape's plants keep their plain shader: they hold most of the scene's vertices and stand in the open.
 const wild=new Set();landscape.traverse(o=>{if(o.isMesh&&plant.test(o.userData.sourceNames?.[0]||o.name))wild.add(o);});
 // Small glossy surfaces reflect the surrounding roofline using the
 // height map already used for daylight. Only those materials trace a ray.
 const glint=`
 {
   vec3 sight=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
   vec3 surface=inverseTransformDirection(normal,viewMatrix);
   vec3 ray=reflect(-sight,surface);
   float clearSky=smoothstep(-.02,.16,ray.y);
   for(int j=0;j<10;j++){
     float t=float(j),d=.42+t*(.43+t*.115);
     vec3 p=vSkyP+d*ray;
     float roof=textureLod(skyTop,(p.xz-skyRect.xy)*skyRect.z,0.).r;
     clearSky=min(clearSky,smoothstep(-.32,.46,p.y-roof));
   }
   float grazing=pow(clamp(1.-dot(surface,sight),0.,1.),4.);
   vec3 tint=mix(vec3(.074,.067,.055),vec3(.83,.94,1.02),clearSky);
   outgoingLight=mix(outgoingLight,tint,.26+.65*grazing);
 }
 #include <opaque_fragment>`;
 const lit=new Set();scene.traverse(o=>{if(o.isMesh&&!wild.has(o))for(const m of [].concat(o.material))if(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial)lit.add(m);});
 for(const m of lit){const compile=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=function(s,r){compile.call(this,s,r);Object.assign(s.uniforms,uniforms);
   s.vertexShader='varying vec3 vSkyP;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
vec4 skyP=vec4(transformed,1.);
#ifdef USE_INSTANCING
skyP=instanceMatrix*skyP;
#endif
vSkyP=(modelMatrix*skyP).xyz;`);
   s.fragmentShader=`uniform sampler2D skyMap,skyTop;uniform highp sampler3D contactMap;varying vec3 vSkyP;const vec3 skyRect=${skyRect};const float skyDim=${skyDim};
#define SKY_AT(p) textureLod(skyMap,((p)-skyRect.xy)*skyRect.z,0.)
`+s.fragmentShader.replace('#include <lights_fragment_begin>',glsl);
   if(m.userData.reflectSky)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',glint);
  };
  m.customProgramCacheKey=function(){return key.call(this)+(this.userData.reflectSky?'|glint':'|sky');};}
 build();
 return {N,X0,Z0,S,cover,roofSum,top,walls,uniforms,build,below,meter};
})():null;
// A camera that is placed (teleport, photo viewpoint, alignment, capture tool) settles at once, so
// fixed-camera captures are deterministic; a camera that walks or flies adapts over half a second.
// Allow for peripheral daylight. A close wall may fill the view at a porch edge
// or at the top of an open stair, but our eyes are still adapted to the outdoors.
const surround=Array.from({length:12},(_,i)=>[2*Math.cos(i*Math.PI/6),2*Math.sin(i*Math.PI/6)]);
let skyAdapted=-1,skyMetered=0,skyFrame=0;const skyOutdoor=renderer.toneMappingExposure,skyLast=new THREE.Vector3(),skyTurn=new THREE.Quaternion();
function adaptExposure(dt){
 if(!skyShade)return;
 const p=camera.position,placed=skyAdapted<0||aligning||p.distanceTo(skyLast)>1.5||camera.quaternion.angleTo(skyTurn)>.5;
 if(placed||!phoneMode||skyFrame++%3===0){
  let shelter=skyShade.below(p.x,p.y,p.z)?2:0;
  for(const [dx,dz] of surround)if(skyShade.below(p.x+dx,p.y,p.z+dz))shelter++;
  const indoors=THREE.MathUtils.smoothstep(shelter,5,14);
  skyMetered=indoors?indoors*THREE.MathUtils.smoothstep(skyShade.meter(camera),.46,.86):0;
 }
 skyAdapted=placed?skyMetered:skyMetered+(skyAdapted-skyMetered)*Math.exp(-3*dt/SKY_ADAPT_SECONDS);skyLast.copy(p);skyTurn.copy(camera.quaternion);
 // Smooth in exposure stops so that a single bright opening does not
 // cause a much larger jump in the deep interior than it does outdoors.
 renderer.toneMappingExposure=skyOutdoor*Math.pow(SKY_INDOOR_GAIN,skyAdapted);
}

const orbit=new OrbitControls(camera,renderer.domElement);orbit.enabled=false;orbit.enableDamping=true;orbit.dampingFactor=.09;orbit.target.set(8,1,-7);orbit.minDistance=4;orbit.maxDistance=145;orbit.maxPolarAngle=Math.PI*.48;orbit.minPolarAngle=.04;
orbit.enableZoom=false;
const keys=new Set();let aligning=false,mode='tour',entered=true,drag=false,lastMouse=null,yaw=Math.PI,pitch=0,feet=0,speed=2.6,sensitivity=1,lifted=false,walkPosition=new THREE.Vector3(-3.8,1.62,-2),lastSafe=new THREE.Vector3(-3.8,1.62,-2),currentPhoto='house',wheelTravel=0,tourTime=0,tourPaused=false,tourLabel='In front of the house';
const directions={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
const destinations={
 front:{p:[-3.8,0,-2],target:[-3.8,1.6,9]},
 courtyard:{p:[-7.2,.035,6.12],target:[-8.94,1.03,9.52],fov:69},
 kitchen:{p:[-13.28,.45,15.44],target:[-14.7,1.34,17.1],fov:69},
 upstairs:{p:[-6.45,3.85,1],target:[-6.45,4.9,-18]},
 lake:{p:[15.92,.055,-9.6],target:[23.65,-1.26,-12.52],fov:66},
 pavilion:{p:[36.11,-1.27,-31.68],target:[29.9,.74,-23],fov:62},
 temple:{p:[39,0,-2],target:[39,3.7,9.5]},
 templecourt:{p:[32.7,.1,17.6],target:[41,2.7,16.2],fov:74}
};
// Family correction: all four veranda views are BEFORE the main door at z=2.05.
// Entering faces +Z, so the photographer's left is +X; the room wall is on the right.
const photos={house:{url:'house-front.jpg',caption:'September 2011 · The front of the house · 15.28.36',p:[-7.49,0,-11.82],target:[-3.2,3.73,1.2],fov:60},veranda:{url:'veranda.jpg',caption:'September 2011 · Before the main door, left veranda · 14.56.30',p:[-3.8,.079,1.18],target:[0.5,1.70,.35],fov:72},lake:{url:'lake.jpg',caption:'September 2011 · The lake, pavilion and temple',p:[-7,2,-34],target:[30,2,4.5]},temple:{url:'temple-entrance.jpg',caption:'September 2011 · Temple entrance, from slightly left · 15.19.41',p:[42.3,.051,-2],target:[38.8,3.85,3.3],fov:84}};
photos.houseleft={url:'house-front-left.jpg',caption:'September 2011 · Front of the house, looking left towards the temple · 15.28.45',p:[-6,.051,-7.6],target:[40,3.2,-1.5],fov:76};
destinations.house=photos.house;destinations.houseleft=photos.houseleft;
photos.verandaleft={url:'veranda-left-passage.jpg',caption:'September 2011 · Before the main door, along the left walkway · 14.56.07',p:[-1.9,.455,-.25],target:[0.4,1.68,1.05],fov:68};
photos.verandaseat={url:'veranda-left-seat.jpg',caption:'September 2011 · Before the main door, left sitting bay · 14.56.22',p:[-3.75,.079,1.32],target:[0.3,1.65,1.15],fov:72};
photos.verandaright={url:'veranda-right.jpg',caption:'September 2011 · Before the main door, right sitting bay · 14.56.47',p:[-3.85,.079,1.32],target:[-7.9,1.65,1.15],fov:72};
for(const key of ['veranda','verandaleft','verandaseat','verandaright'])destinations[key]=photos[key];
destinations.templesanctum={p:[35.25,.55,25.15],target:[35.81,2.07,30.39],fov:72};
destinations.templesanctumfront={p:[43,.55,25.5],target:[39,2.25,20.8],fov:76};
destinations.templeupperhall={p:[43.74,4.09,6.09],target:[37,4.68,5.54],fov:73};
destinations.templesidebay={p:[28.2,.112,16.1],target:[25.48,1.78,14.4],fov:72};
destinations.templehall={p:[24.6,.10,18.9],target:[22.3,2.1,12.3],fov:76};
destinations.templehallbay={p:[25.7,.10,16],target:[24.6,2.1,11.35],fov:70};
destinations.courtpassage={p:[-13.65,.45,11.8],target:[-13.3,1.8,5.7],fov:68};
// Preserve the old bookmark after the side desk was removed. Face the
// carved jamb and scroll stairs from the sitting platform.
destinations.godroomdesk={p:[-8.25,.45,4.79],target:[-4.7,1.83,6.18],fov:63};
destinations.godroomshelf={p:[-3.8,1.08,8.65],target:[-3.8,3.77,7.05],fov:48};
destinations.courtstair={p:[-7.8,.035,12],target:[-8.1,1.8,6.2],fov:72};
destinations.courtstairtop={p:[-9.45,3.85,6.5],target:[-7.6,1.5,14.55],fov:72};
photos.courtyard={url:'courtyard.jpg',caption:'September 2011 · The Tulsi and courtyard',p:[-7.2,.035,6.85],target:[-8.8,1.2,11]};
photos.godroom={url:'god-room.jpg',caption:'September 2011 · Just inside the house, in front of the God room',p:[-3.8,.081,4.45],target:[-3.8,1.80,6.92],fov:92};
photos.laneleft={url:'lane-left.jpg',caption:'September 2011 · Front of the house, left towards the adjacent building',p:[4.2,0,-7],target:[60,3.5,-5],fov:54};
photos.laneright={url:'lane-right.jpg',caption:'September 2011 · Front of the house, right away from the temple',p:[-10.8,.051,-5],target:[-42,2.6,-5.6],fov:60};
photos.templeleft={url:'temple-upper-left.jpg',caption:'September 2011 · Temple upper gallery, looking left at the inner building',p:[44.53,4.08,12.76],target:[46.58,1.54,23.5],fov:45};
photos.templecenter={url:'temple-upper-center.jpg',caption:'September 2011 · Temple upper gallery, facing the inner building',p:[38.03,4.08,12.76],target:[38.56,2.31,23.45],fov:46};
photos.templeright={url:'temple-upper-right.jpg',caption:'September 2011 · Temple upper gallery, looking right at the inner building',p:[36.85,4.08,12.76],target:[30.47,2.52,23.44],fov:43};
photos.templeroad={url:'temple-side-road.jpg',caption:'September 2011 · Small road between the house and the temple, beside its right edge',p:[20.5,.051,-6.5],target:[17.5,2.4,11.5],fov:72};
photos.templehouse={url:'temple-towards-house.jpg',caption:'September 2011 · In front of the temple, looking right towards the house',p:[23,.051,-3],target:[-30,1.8,-6],fov:80};
destinations.templehouse=photos.templehouse;
// Manual views from the newly identified photos; source images remain local references.
destinations.templebellreturn={p:[40.6,.1,13.7],target:[36.6,2.0,12.1],fov:72};
destinations.templebellwide={p:[34.8,.1,16.32],target:[36.75,2.15,12.2],fov:68};
destinations.templepoles={p:[45.8,.1,18.8],target:[30.5,2.6,15.2],fov:74};
destinations.templebell={p:[39.74,.1,12.28],target:[36.6,1.8,12.1],fov:66};

photos.templeoldwall={url:'temple-old-wall.jpg',caption:'September 2011 · The older inner wall and standing stone',p:[49.9,.1,26.9],target:[46.4,1.85,33.2],fov:76};
photos.templeoutershrines={url:'temple-outer-shrines.jpg',caption:'September 2011 · The three vaulted shrine bays',p:[49,.1,44.7],target:[56.2,2.95,44.2],fov:76};
photos.templeouterrear={url:'temple-outer-rear.jpg',caption:'September 2011 · Around the rear of the inner building',p:[40,.1,45],target:[24.6,1.9,47.2],fov:68};
photos.templeouterreturn={url:'temple-outer-return.jpg',caption:'September 2011 · Looking back along the outer circuit',p:[49.8,.1,33.2],target:[48.9,1.9,14],fov:68};
for(const key of ['templeoldwall','templeoutershrines','templeouterrear','templeouterreturn'])destinations[key]=photos[key];
destinations.templeroad=photos.templeroad;
destinations.godroom=photos.godroom;destinations.laneleft=photos.laneleft;destinations.laneright=photos.laneright;
destinations.templeleft=photos.templeleft;destinations.templecenter=photos.templecenter;destinations.templeright=photos.templeright;
photos.templedoor={url:'temple-doorway.jpg',caption:'September 2011 · Just before the temple entrance door · 15.15.51',p:[39,.20,7.55],target:[39,2.18,10.6],fov:84};
photos.adjacent={url:'temple.jpg',caption:'September 2011 · The building adjacent to the temple · 15.19.57',p:[51,.047,-5],target:[60,5,-5],fov:75};
destinations.temple=photos.temple;destinations.templedoor=photos.templedoor;
photos.lakeleft={url:'lakeleft.jpg',caption:'September 2011 · Across the lake, left of the temple · 15.22.33',p:[23.1,1.38,-37.4],target:[44,2.3,-2],fov:60};
photos.lakemiddle={url:'lakemiddle.jpg',caption:'September 2011 · Across the lake, right side of the temple · 15.22.36',p:[23.1,1.38,-37.4],target:[25,2.3,-1],fov:54};
photos.lakehouse={url:'lakehouse.jpg',caption:'September 2011 · Across the lake, the house · 15.22.40',p:[23.1,1.38,-37.4],target:[1,2.8,1],fov:50};
for(const key of ['lakeleft','lakemiddle','lakehouse'])destinations[key]=photos[key];
photos.templepicturesleft={url:'temple-ganesh-shiva.jpg',caption:'September 2011 · Ganesh and Shiva, left of the entrance · 15.14.30',p:[42.2,.39,7.75],target:[42.2,2.0,10.32],fov:76};
photos.templevishnu={url:'temple-vishnu.jpg',caption:'September 2011 · Vishnu, right of the entrance · 15.15.11',p:[36.55,.39,7.75],target:[36.55,2.0,10.32],fov:58};
photos.templehanuman={url:'temple-hanuman.jpg',caption:'September 2011 · Hanuman, far right · 15.15.17',p:[35.0,.39,7.75],target:[35.0,2.0,10.32],fov:58};
photos.templepond={url:'temple-front-pond.jpg',caption:'September 2011 · Small pond in front of the temple · 15.20.01',p:[29.5,.051,-2.4],target:[29.5,-.25,1.0],fov:78};
photos.templeacross={url:'temple-across-lake.jpg',caption:'September 2011 · Temple frontage from across the lake · 15.22.12',p:[42,1.38,-37.4],target:[36,3.6,5.5],fov:58};
for(const key of ['templepicturesleft','templevishnu','templehanuman','templepond','templeacross'])destinations[key]=photos[key];
photos.shop={url:'shop-temple-side.jpg',caption:'September 2011 · Shop beside the adjacent building, from outside the temple · 15.20.13',p:[54.37,.486,-12.6],target:[59.6,2.57,-21.1],fov:60};
photos.shoplake={url:'shop-across-lake.jpg',caption:'September 2011 · Shop and adjacent building from across the lake · 15.28.26',p:[-6.3,0,-23],target:[59.8,-.8,-25.4],fov:34};
destinations.shop=photos.shop;destinations.shoplake=photos.shoplake;
destinations.lakefence={p:[9.8,0,-7.6],target:[56,3.2,-7],fov:74};
photos.upperahead={url:'house-upper-ahead.jpg',caption:'September 2011 · House upstairs, directly ahead · 15.30.09',p:[-4.78,3.85,.64],target:[.65,1.22,-52],portrait:[-9.32,1.93,-43.6],fov:27};
photos.upperright={url:'house-upper-right.jpg',caption:'September 2011 · Same upstairs position, looking right · 15.30.06',p:[-4.78,3.85,.64],target:[24.1,-2.53,-39.1],portrait:[32.8,-2.05,-34.25],fov:30};
destinations.upstairs=photos.upperahead;destinations.upperahead=photos.upperahead;destinations.upperright=photos.upperright;
destinations.upperfarther={p:[-4.78,3.85,.64],target:[53,-5.4,-33.4],portrait:[48.85,-3.85,-28.3],fov:34};
destinations.houseexitleft={p:[5.4,.051,-5.3],target:[-40,2.8,-6.8],fov:68};
destinations.templeentryreturn={p:[48.4,.1,15.75],target:[44.67,2.12,11.95],fov:70};
const tour=createPhotoTour(photos,supportY,K.houseShiftX,K.templeShiftZ);
// Change only the entry time: the route, segment order and loop stay intact.
const tourStartTime=tour.spans.find(s=>s.a.label==='Along the lane').start;
tourTime=tourStartTime;
// The opening flight (tour.intro) plays once before the loop, on load and on Tour.
let introClock=0;
// Limit the extra height to the parapet walk. Return to eye level before the low porch eaves.
function lakeCameraLift(x,z){z=farZinv(z,x);
 return .5*THREE.MathUtils.smoothstep(-z,37,38.5)*(1-THREE.MathUtils.smoothstep(-z,40,43.7))
   *THREE.MathUtils.smoothstep(x,-8.5,-6.5)*(1-THREE.MathUtils.smoothstep(x,58,60));
}

function inside(x,z,r){return Math.abs(x-r.x)<=r.w/2+.001&&Math.abs(z-r.z)<=r.d/2+.001;}
function terrainY(x,z){z=farZinv(z,x);if(x>32.9&&x<35.1&&z>-38.8&&z<=-37)return -8;if(x>-5.35&&x<=-5&&z>-25.2&&z<-22.8||x>=49.4&&x<50.35&&z>-23.5&&z<-20.8||x>-3.5&&x<-1.1&&z>-38.4&&z<=-37||x>12.10&&x<14.40&&z>-37.20&&z<=-37)return -8;if(K.templeShiftZ>=3.4&&x>27.2&&x<31.8&&z>K.templeShiftZ-5.5&&z<K.templeShiftZ-1.5)return -1.05;return x>-5&&x<49.4&&z>-37&&z<-9?-8:0;}
function supportY(x,z,previous){let best=terrainY(x,z);for(const s of K.surfaces){if(inside(x,z,s)&&s.y<=previous+.38&&s.y>best)best=s.y;}
 for(const r of K.ramps)if(inside(x,z,r)){
  // An oblique ramp's low edge shifts along X as the path turns.
  const u=(x-r.x)/r.w+.5,v=(z-r.z)/r.d+.5;
  let t=r.axis==='oblique'?(x-r.baseX-r.shiftX*v)/r.run:r.axis.endsWith('x')?u:v;
  if(r.axis.startsWith('-'))t=1-t;
  const h=THREE.MathUtils.lerp(r.lowY,r.highY,THREE.MathUtils.clamp(t,0,1));
  if(h<=previous+.38&&h>best)best=h;
 }
 return best;
}
function collision(x,z,y){const radius=.23;return K.colliders.some(c=>x+radius>c.minX&&x-radius<c.maxX&&z+radius>c.minZ&&z-radius<c.maxZ&&y+1.57>c.bottom+.025&&y+.12<c.top);}
function blockedRise(x,z,y){return K.surfaces.some(s=>inside(x,z,s)&&s.y>y+.38&&s.y<y+1.57);}
function lookAt(target){camera.lookAt(new THREE.Vector3(...target));const e=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');yaw=e.y;pitch=e.x;}
function syncLook(){camera.quaternion.setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));}
function setLens(fov=58){if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}}
function updateModeUI(){ $('walk-btn').classList.toggle('active',mode==='walk');$('orbit-btn').classList.toggle('active',mode==='orbit');$('tour-btn').classList.toggle('active',mode==='tour');$('mode-label').textContent={walk:'WALK',orbit:'AERIAL',tour:'TOUR',fly:'FREE FLIGHT'}[mode];$('crosshair').style.display=mode==='walk'||mode==='fly'?'block':'none';$('tour-controls').hidden=mode!=='tour';$('tour-pause').textContent=tourPaused?'Resume':'Pause';document.body.dataset.mode=mode; }
function release(){keys.clear();wheelTravel=0;if(document.pointerLockElement)document.exitPointerLock();}
function capture(){if(aligning||!['walk','fly'].includes(mode))return;renderer.domElement.focus();try{const p=renderer.domElement.requestPointerLock?.();p?.catch(()=>{});}catch{/* Drag-to-look remains available without pointer lock. */}}
function startTour(){release();mode='tour';orbit.enabled=false;entered=true;tourPaused=false;updateModeUI();}
function takeFlight(){if(mode==='tour'){release();mode='fly';orbit.enabled=false;const e=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');yaw=e.y;pitch=e.x;updateModeUI();}}
function setMode(value){if(value===mode&&entered)return;const wasWalking=entered&&mode==='walk';release();entered=true;walkLens=null;setLens();
 if(value==='orbit'){if(wasWalking)walkPosition.copy(camera.position);mode='orbit';orbit.enabled=true;camera.position.set(54,62,-68);orbit.target.set(10,0,-8);orbit.update();}
 else{mode='walk';orbit.enabled=false;camera.position.copy(walkPosition);feet=camera.position.y-1.62-lakeCameraLift(camera.position.x,camera.position.z);lookAt([camera.position.x, camera.position.y, camera.position.z+5]);}updateModeUI();
}
// On a portrait screen a tight horizontal crop can lose both landmarks.
// Pan toward the subject from the same spot and open the lens a little.
function frameDestination(dest){
 const narrow=dest.portrait?1-THREE.MathUtils.smoothstep(camera.aspect,.64,1.26):0;
 const aim=narrow?dest.target.map((v,i)=>THREE.MathUtils.lerp(v,dest.portrait[i],narrow)):dest.target;
 setLens((dest.fov||58)+6*narrow);lookAt(aim);
 const balcony=dest.portrait||[photos.templeleft,photos.templecenter,photos.templeright].includes(dest);
 walkLens=balcony?{x:camera.position.x,z:camera.position.z,opening:false}:null;
}
function teleport(dest,captureMouse=false){
 release();entered=true;mode='walk';orbit.enabled=false;feet=dest.p[1];
 camera.position.set(dest.p[0],feet+1.62,dest.p[2]);
 const h=supportY(camera.position.x,camera.position.z,feet);if(h>-5)feet=h;
 camera.position.y=feet+1.62+lakeCameraLift(camera.position.x,camera.position.z);
 frameDestination(dest);
 const photoKey=Object.keys(photos).find(key=>photos[key]===dest);if(photoKey)showPhoto(photoKey);
 walkPosition.copy(camera.position);lastSafe.copy(camera.position);updateModeUI();if(captureMouse)capture();
}
// Walk carries on from where the tour is (during the opening flight: where it lands), or from a free look taken at standing height, instead of jumping back to the last walked spot.
function walkOn(){let view=camera;if(mode==='tour'&&introClock!==null){view=tour.intro.sample(tour.intro.duration);introClock=null;tourTime=tourStartTime;}const x=view.position.x,z=view.position.z,f=view.position.y-1.62-lakeCameraLift(x,z),h=supportY(x,z,f);if(mode!=='tour'&&!(h>-4&&Math.abs(f-h)<.6&&!collision(x,z,h))){setMode('walk');return;}const e=new THREE.Euler().setFromQuaternion(view.quaternion,'YXZ');walkPosition.copy(view.position);setMode('walk');yaw=e.y;pitch=THREE.MathUtils.clamp(e.x,-.6,.6);syncLook();}
// Phone toolbar disclosure: collapsed initially, dismissed after choosing an action.
const compactControls=matchMedia('(max-width:740px), (max-width:950px) and (max-height:500px)');
const controlsToggle=$('controls-toggle'),exploreControls=$('explore-controls');
function setControlsExpanded(expanded,restoreFocus=false){
 const open=compactControls.matches&&expanded;
 document.body.classList.toggle('controls-expanded',open);
 controlsToggle.setAttribute('aria-expanded',String(open));
 exploreControls.hidden=compactControls.matches&&!open;
 if(restoreFocus&&compactControls.matches)controlsToggle.focus({preventScroll:true});
}
controlsToggle.onclick=()=>{
 const open=controlsToggle.getAttribute('aria-expanded')!=='true';
 if(open){$('settings').hidden=true;$('settings-btn').setAttribute('aria-expanded','false');}
 setControlsExpanded(open);
};
exploreControls.addEventListener('click',e=>{if(e.target.closest('button'))setControlsExpanded(false,exploreControls.contains(document.activeElement));});
exploreControls.addEventListener('change',e=>{if(e.target.id==='destination')setControlsExpanded(false,true);});
addEventListener('keydown',e=>{if(e.key==='Escape'&&controlsToggle.getAttribute('aria-expanded')==='true'){setControlsExpanded(false,true);}});
compactControls.addEventListener('change',()=>setControlsExpanded(false,exploreControls.contains(document.activeElement)));
setControlsExpanded(false);
$('walk-btn').onclick=()=>{if(!entered)teleport(destinations.front,true);else{if(mode==='tour'||mode==='fly')walkOn();else setMode('walk');capture();}};
$('orbit-btn').onclick=()=>setMode('orbit');
$('tour-btn').onclick=()=>{if(mode==='tour'){tourTime=tourStartTime;introClock=0;}startTour();};// Returning from a walk resumes the tour where it was left; pressing Tour while it runs restarts it.
$('tour-pause').onclick=()=>{tourPaused=!tourPaused;updateModeUI();};
$('tour-next').onclick=()=>{const next=tour.spans.find(s=>s.a.photo&&s.start>tourTime%tour.duration+.5)||tour.spans.find(s=>s.a.photo);tourTime=next.start;introClock=null;startTour();};
$('destination').onchange=e=>{if(destinations[e.target.value])teleport(destinations[e.target.value]);e.target.value='';};
$('reset').onclick=()=>teleport(destinations.front);
$('roof-btn').onclick=()=>{lifted=!lifted;K.roofs.forEach(r=>r.visible=!lifted);skyShade?.build();renderer.shadowMap.needsUpdate=true;$('roof-btn').setAttribute('aria-pressed',String(lifted));$('roof-btn').textContent=lifted?'Replace roofs':'Lift roofs';};
$('settings-btn').onclick=()=>{release();$('settings').hidden=!$('settings').hidden;$('settings-btn').setAttribute('aria-expanded',String(!$('settings').hidden));};
$('close-settings').onclick=()=>{$('settings').hidden=true;$('settings-btn').setAttribute('aria-expanded','false');};
// Escape closes an open panel first (Settings, then Photographs); only with none open does it go on to pause the tour.
addEventListener('keydown',e=>{if(e.key!=='Escape'||aligning||document.querySelector('dialog[open]'))return;if(!$('settings').hidden)$('close-settings').click();else if(!$('photos').hidden)$('close-photos').click();else return;e.stopImmediatePropagation();});
$('speed').oninput=e=>{speed=+e.target.value;$('speed-label').textContent=speed<2.2?'Slow':speed<3.5?'Gentle':'Brisk';};
$('sensitivity').oninput=e=>sensitivity=+e.target.value;
$('shadows').onchange=e=>{renderer.shadowMap.enabled=e.target.checked;renderer.shadowMap.needsUpdate=true;scene.traverse(o=>{if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.needsUpdate=true);}});};
$('photos-btn').onclick=()=>{release();$('photos').hidden=!$('photos').hidden;$('photos-btn').setAttribute('aria-pressed',String(!$('photos').hidden));};
$('close-photos').onclick=()=>{$('photos').hidden=true;$('photos-btn').setAttribute('aria-pressed','false');};
function showPhoto(key){currentPhoto=key;const p=photos[key];$('photo-select').value=key;$('reference-photo').src='./assets/'+p.url;$('reference-photo').alt=p.caption;$('photo-caption').textContent=p.caption;$('photo-view').textContent='Go to a similar viewpoint ↗';}
$('photo-select').onchange=e=>{if(mode==='tour'){tourPaused=true;updateModeUI();}showPhoto(e.target.value);};
$('photo-view').onclick=()=>teleport(photos[currentPhoto]);
const photoAlignment=installPhotoAlignment({camera,photos,release,groundY:(x,z,y)=>supportY(x,z,y),setAligning:v=>{aligning=v;},resize:(w,h)=>{camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);},enter:()=>{
 release();keys.clear();wheelTravel=0;mode='fly';orbit.enabled=false;entered=true;
 const e=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');yaw=e.y;pitch=e.x;updateModeUI();
}});

// Local-only model notes (N): hidden unless served by server.mjs on this machine.
installModelNotes({camera,release,isBusy:()=>aligning,place:()=>location(camera.position.x,camera.position.z,camera.position.y),teleport:c=>{
 release();entered=true;mode='fly';orbit.enabled=false;
 camera.position.fromArray(c.position);camera.quaternion.fromArray(c.quaternion);setLens(c.verticalFov);
 const e=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');yaw=e.y;pitch=e.x;updateModeUI();
}});
$('about-btn').onclick=()=>{release();$('about').showModal();};$('close-about').onclick=()=>$('about').close();$('about').onclick=e=>{if(e.target===$('about'))$('about').close();};
$('fullscreen').onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch{}};

addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName)||$('about').open)return;if(e.code==='Escape'&&mode==='tour'){tourPaused=true;updateModeUI();}const code=directions[e.code]||e.code;if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(code)){takeFlight();keys.add(code);e.preventDefault();}});
addEventListener('keyup',e=>keys.delete(directions[e.code]||e.code));addEventListener('blur',()=>keys.clear());
document.addEventListener('pointerlockchange',()=>{keys.clear();updateModeUI();});
renderer.domElement.addEventListener('pointerdown',e=>{takeFlight();if(!['walk','fly'].includes(mode))return;drag=true;lastMouse=[e.clientX,e.clientY];if(e.pointerType==='mouse'&&!document.pointerLockElement)capture();});
addEventListener('pointerup',()=>{drag=false;lastMouse=null;});
addEventListener('pointermove',e=>{if(!['walk','fly'].includes(mode))return;let dx=0,dy=0;if(document.pointerLockElement===renderer.domElement){dx=e.movementX;dy=e.movementY;}else if(drag&&lastMouse){dx=e.clientX-lastMouse[0];dy=e.clientY-lastMouse[1];lastMouse=[e.clientX,e.clientY];}else return;yaw-=dx*.0019*sensitivity;pitch=THREE.MathUtils.clamp(pitch-dy*.0019*sensitivity,-1.35,1.35);syncLook();});
for(const btn of document.querySelectorAll('[data-move]')){btn.addEventListener('pointerdown',e=>{e.preventDefault();takeFlight();keys.add(btn.dataset.move);btn.setPointerCapture(e.pointerId);});for(const name of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(name,()=>keys.delete(btn.dataset.move));}
renderer.domElement.addEventListener('wheel',e=>{if(e.ctrlKey||$('about').open)return;e.preventDefault();takeFlight();const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);wheelTravel=THREE.MathUtils.clamp(wheelTravel-pixels*.006,-4,4);},{passive:false});

function translateWalk(dx,dz){const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.09));for(let i=0;i<count;i++)for(const axis of ['x','z']){const x=camera.position.x+(axis==='x'?dx/count:0),z=camera.position.z+(axis==='z'?dz/count:0);const h=supportY(x,z,feet);if(h<-4||h>feet+.38||blockedRise(x,z,feet)||Math.abs(x)>115||z>105||z<-95)continue;if(!collision(x,z,Math.max(h,feet-.12))){camera.position.x=x;camera.position.z=z;feet=h;}}}
function translateFlight(delta){const n=Math.max(1,Math.ceil(delta.length()/.09)),step=delta.clone().divideScalar(n);for(let i=0;i<n;i++){const p=camera.position.clone().add(step);if(p.y<.25||p.y>90||Math.abs(p.x)>115||p.z>105||p.z<-95)break;// Photo alignment may pass through gates and walls to reach a photographer's spot.
const hit=!aligning&&K.colliders.some(c=>p.x+.18>c.minX&&p.x-.18<c.maxX&&p.z+.18>c.minZ&&p.z-.18<c.maxZ&&p.y+.18>c.bottom&&p.y-.18<c.top);if(hit)break;camera.position.copy(p);}}
function moveWheel(dt){if(Math.abs(wheelTravel)<.0001)return;const distance=wheelTravel*(1-Math.exp(-12*dt));wheelTravel-=distance;const direction=camera.getWorldDirection(new THREE.Vector3());if(mode==='walk')translateWalk(-Math.sin(yaw)*distance,-Math.cos(yaw)*distance);else if(mode==='fly')translateFlight(direction.multiplyScalar(distance));else if(mode==='orbit'){const old=camera.position.clone();translateFlight(direction.multiplyScalar(distance));orbit.target.add(camera.position.clone().sub(old));}}

// Xbox-style gamepad while aligning photos: left stick walks level (eye height stays
// fixed), right stick looks, D-pad up/down adjusts height, LT finer, RT faster.
let padPrevious=[];
function alignPad(dt){
 const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);if(!pad)return;
 const dz=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85,[lx,ly,rx,ry]=[0,1,2,3].map(i=>dz(pad.axes[i]||0));
 const held=i=>!!pad.buttons[i]?.pressed,value=i=>pad.buttons[i]?.value||0,rate=(1+value(7)*3)*(1-value(6)*.8);
 if(lx||ly){const v=2.2*rate*dt;camera.position.x+=(Math.sin(yaw)*ly+Math.cos(yaw)*lx)*v;camera.position.z+=(Math.cos(yaw)*ly-Math.sin(yaw)*lx)*v;}
 if(rx||ry){const r=1.3*(1-value(6)*.8)*dt;yaw-=rx*r;pitch=THREE.MathUtils.clamp(pitch-ry*r,-1.35,1.35);syncLook();}
 if(held(12))camera.position.y+=.5*rate*dt;if(held(13))camera.position.y-=.5*rate*dt;
 const press=i=>held(i)&&!padPrevious[i];
 for(const [i,name] of [[0,'saveNext'],[1,'skip'],[2,'ghost'],[3,'eye'],[4,'prev'],[5,'skip']])if(press(i))photoAlignment.command(name);
 padPrevious=pad.buttons.map(b=>b.pressed);
}
// Xbox-style gamepad outside the align tool: left stick walks, right stick looks, RT runs.
// Y starts the tour and A pauses or resumes it; touching a stick or B leaves the tour and
// walks on from wherever the tour camera is.
function walkPad(dt){
 const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);if(!pad)return;
 const dz=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85,[lx,ly,rx,ry]=[0,1,2,3].map(i=>dz(pad.axes[i]||0));
 const held=i=>!!pad.buttons[i]?.pressed,value=i=>pad.buttons[i]?.value||0,press=i=>held(i)&&!padPrevious[i];
 if(press(3))startTour();
 else if(press(0)&&mode==='tour'){tourPaused=!tourPaused;updateModeUI();}
 if((lx||ly||rx||ry||press(1))&&!['walk','fly'].includes(mode)){
  const q=camera.quaternion.clone();if(mode==='tour'||!entered){
   // Leaving during the opening flight walks on from its landing spot, not the far-bank roof.
   if(introClock!==null){walkPosition.copy(tour.intro.sample(tour.intro.duration).position);introClock=null;tourTime=tourStartTime;}else walkPosition.copy(camera.position);}setMode('walk');
  const e=new THREE.Euler().setFromQuaternion(q,'YXZ');yaw=e.y;pitch=e.x;syncLook();
 }
 if(['walk','fly'].includes(mode)){
  if(lx||ly){const v=speed*(1+value(7)*1.2)*dt,f=-ly,s=lx,dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*v,dz2=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*v;
   if(mode==='walk')translateWalk(dx,dz2);else translateFlight(new THREE.Vector3(dx,0,dz2));}
  if(rx||ry){yaw-=rx*2.2*dt;pitch=THREE.MathUtils.clamp(pitch-ry*1.6*dt,-1.35,1.35);syncLook();}
 }
 padPrevious=pad.buttons.map(b=>b.pressed);
}
// Resume a normal walking lens once we leave a close balcony view.
let walkLens=null;
function move(dt){if(aligning)alignPad(dt);else if(['walk','fly'].includes(mode))walkPad(dt);moveWheel(dt);if(!['walk','fly'].includes(mode))return;let forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
 if(forward||side){const n=Math.hypot(forward,side);forward/=n;side/=n;const v=speed*(keys.has('ShiftLeft')||keys.has('ShiftRight')?1.7:1)*dt;const dx=(-Math.sin(yaw)*forward+Math.cos(yaw)*side)*v,dz=(-Math.cos(yaw)*forward-Math.sin(yaw)*side)*v;
  if(mode==='walk')translateWalk(dx,dz);else{const delta=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(forward*v);delta.add(new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion).multiplyScalar(side*v));translateFlight(delta);}
 }
 if(mode==='fly')return;
 if(walkLens&&!aligning){
   if(Math.hypot(walkLens.x-camera.position.x,walkLens.z-camera.position.z)>.06)walkLens.opening=true;
   if(walkLens.opening){
     setLens(THREE.MathUtils.damp(camera.fov,58,4.8,dt));
     if(camera.fov>57.85){setLens();walkLens=null;}
   }
 }
 const h=supportY(camera.position.x,camera.position.z,feet);if(h>-4)feet=h;camera.position.y=THREE.MathUtils.damp(camera.position.y,feet+1.62+lakeCameraLift(camera.position.x,camera.position.z),16,dt);walkPosition.copy(camera.position);if(!collision(camera.position.x,camera.position.z,feet))lastSafe.copy(camera.position);
}
function location(x,z,y){z=farZinv(z,x);const hx=x-K.houseShiftX;if(hx>-8&&hx<9.8&&z>-.9&&z<=0&&y<4.3)return 'The front veranda';const tz=z-K.templeShiftZ;if(x>14.6&&x<21&&z>-7&&z<34+K.templeShiftZ)return x>17.3&&tz>11&&tz<20&&y>2.5?'Temple exterior stair':'The road between house and temple';if(x>55&&x<67&&z>-16&&z<6)return 'The adjacent building';if(x>21&&x<58.2&&tz>-1&&tz<45.8){if(y>4.3&&tz<9.2)return 'The temple upper gallery';if(tz<6.5)return 'The temple entrance';if(tz>37.8)return x>50?'The three vaulted shrines':'The rear temple circuit';if(tz>16&&(x<31.5||x>46.5))return 'The outer temple circuit';return 'The temple courtyard';}if(hx>-12&&hx<16.4&&z>0&&z<18){if(y>4.3)return 'The upper floor';if(hx<-8&&z>14)return 'The kitchen';if(Math.abs(hx)<2.6&&z>=4.1&&z<6.95)return 'In front of the God room';if(z<5)return z<2.05?'The front veranda':'The front hall';if(hx<-3&&z>7&&z<14)return 'The courtyard & Tulsi';if(Math.abs(hx)<2.1&&z<12)return 'The God room';if(z>14.5)return 'The rear veranda';if(z>=6&&hx<7.3&&hx>-8.4)return 'The courtyard';return 'The inner veranda';}if(z<-7.5&&x<58&&x>-8.5)return x>30.5&&x<37.5&&z<-28.4?'The lakeside pavilion':'Around the lake';if(z>20)return 'Behind the house';return hx>-16&&hx<17&&z>-7.5?'The lane in front of the house':'The lane by the lake';}
const clock=new THREE.Clock();let frames=0,elapsed=0;
let qualityFrames=0,qualityTime=0,qualityWarmup=0;
function adaptPhoneResolution(frameTime){
  if(!phoneMode||document.hidden||frameTime>.25)return;
  if(qualityWarmup<120){qualityWarmup++;return;}
  qualityTime+=frameTime;qualityFrames++;
  if(qualityFrames<120)return;
  const average=qualityTime/qualityFrames;
  if(average>1/32&&renderScale>.75){renderScale=Math.max(.75,renderScale-.125);renderer.setPixelRatio(renderScale);}
  qualityTime=0;qualityFrames=0;
}
function animate(){requestAnimationFrame(animate);const frameTime=clock.getDelta();adaptPhoneResolution(frameTime);const dt=Math.min(frameTime,.10);elapsed+=dt;if(!aligning&&!['walk','fly'].includes(mode))walkPad(dt);if(mode==='tour'){const step=!tourPaused&&!$('about').open?Math.min(frameTime,1):0;if(introClock!==null){introClock+=step;if(introClock>=tour.intro.duration)introClock=null;}else tourTime+=step;const view=introClock!==null?tour.intro.sample(introClock):tour.sample(tourTime);camera.position.copy(view.position);if(introClock===null)camera.position.y+=lakeCameraLift(camera.position.x,camera.position.z);camera.quaternion.copy(view.quaternion);setLens(view.fov);tourLabel=view.label;if(view.photo&&!tourPaused&&currentPhoto!==view.photo)showPhoto(view.photo);}else move(dt);if(mode==='orbit')orbit.update();waterMat.uniforms.time.value=elapsed;adaptExposure(frameTime);renderer.render(scene,camera);renderer.shadowMap.autoUpdate=false;if(frames++%8===0){$('location').textContent=mode==='tour'?tourLabel.replace(/ · \d\d\.\d\d\.\d\d$/,''):mode==='orbit'?'Seen from above':location(camera.position.x,camera.position.z,camera.position.y);}}
// A parked car reflects the lane that surrounds it. One small, static
// capture serves the glass, clear coat and chrome throughout the walk.
// Keep mirrors out of the capture and draw shadows only once for the cube.
function reflectLane(){
 const car=landscape.getObjectByName('Maroon hatchback beside the house');
 const target=new THREE.WebGLCubeRenderTarget(128);
 const eye=new THREE.CubeCamera(.07,320,target);
 eye.position.copy(car.position).add(new THREE.Vector3(-.39,1.25,-.21));
 const auto=renderer.shadowMap.autoUpdate;
 try{
  car.visible=false;water.visible=false;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.setRenderTarget(target);
  renderer.compile(scene,eye.children[0]);
  renderer.setRenderTarget(null);
  eye.update(renderer,scene);
 }finally{
  renderer.setRenderTarget(null);
  renderer.shadowMap.autoUpdate=auto;
  car.visible=water.visible=true;
 }
 car.traverse(o=>{
  const m=o.material;
  if(!m?.userData.lacquer)return;
  m.envMap=target.texture;m.envMapIntensity=m.userData.lacquer;
 });
}
reflectLane();
// Queue the material programs together before the first draw. Waiting for each
// shader at its first use serializes compilation, especially for the lake.
renderer.compile(scene,camera);
renderer.setRenderTarget(water.getRenderTarget());
renderer.compile(scene,water.camera);
renderer.setRenderTarget(null);
// Do not charge startup time to the opening pan.
startTour();animate();clock.start();$('loading').hidden=true;
// ?align opens the photo alignment tool directly; ?align=14.59.54 jumps to that photo.
{const find=new URLSearchParams(window.location.search).get('align');if(find!==null)photoAlignment.open(find);}
addEventListener('resize',()=>{if(aligning)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});

// Shared with the visible controls for reproducible navigation checks and future edits.
window.houseWalk={ready:true,optimization,phoneMode,skyShade,K,scene,camera,renderer,house,temple,landscape,teleport,setMode,destinations,photos,tour,collision,supportY,blockedRise,getState:()=>({mode,entered,feet,position:camera.position.toArray(),direction:camera.getWorldDirection(new THREE.Vector3()).toArray(),tourTime,tourPaused,tourLabel,wheelTravel,location:location(camera.position.x,camera.position.z,camera.position.y),roofLifted:lifted,colliders:K.colliders.length,surfaces:K.surfaces.length,ramps:K.ramps.length,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),moveFor:(code,seconds)=>{keys.add(code);for(let t=0;t<seconds;t+=1/60)move(1/60);keys.delete(code);return window.houseWalk.getState();}};
if(document.modelContext?.registerTool){
 const c=document.modelContext;
 try{Promise.resolve(c.registerTool({name:'visit_place',description:'Move to a place in the Shankaranarayana reconstruction, using the same destinations as the Go to menu.',inputSchema:{type:'object',properties:{place:{type:'string',enum:Object.keys(destinations)}},required:['place'],additionalProperties:false},annotations:{readOnlyHint:false},execute(input){if(!input||!destinations[input.place]||Object.keys(input).length!==1)throw new Error('Choose a listed place.');teleport(destinations[input.place]);return window.houseWalk.getState();}})).catch(()=>{});}catch{}
}
