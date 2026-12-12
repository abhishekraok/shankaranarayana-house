import * as THREE from 'three';

/** Approximate 2011–2013 landscape, based on the original tank photographs.
 * Ground and animated water are supplied by the application. Keep this group
 * at identity: all walkable surfaces and collision bounds use world metres.
 */
// 15.30.09 and the satellite tank width (26.5 m of water): the far bank stands 2 m closer
// than first built. West of FAR_X1 (the shop and east lane stay) everything past FAR_Z0 moves
// FAR_SHIFT toward the house; between FAR_Z0 and FAR_Z1 the side banks stretch linearly. main.js maps its terrain through this.
export const FAR_SHIFT=2,FAR_Z0=-29.5,FAR_Z1=-25.5,FAR_X1=52;
export function farZ(z,x=0){if(x>=FAR_X1)return z;return z<=FAR_Z0?z+FAR_SHIFT:z>=FAR_Z1?z:z+FAR_SHIFT*(FAR_Z1-z)/(FAR_Z1-FAR_Z0);}
export function farZinv(z,x=0){if(x>=FAR_X1)return z;const k=FAR_SHIFT/(FAR_Z1-FAR_Z0);return z<=FAR_Z0+FAR_SHIFT?z-FAR_SHIFT:z>=FAR_Z1?z:(z-k*FAR_Z1)/(1-k);}

export function buildLandscape(K, {mobile=false}={}) {
  const group = new THREE.Group();
  group.name = 'Shankaranarayana · tank and coconut grove';
  let seed = 927131;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const range = (a, b) => a + random() * (b - a);
  const materials = {
    basalt: new THREE.MeshStandardMaterial({ color: '#424743', roughness: 1 }),
    wetStone: new THREE.MeshStandardMaterial({ color: '#293b30', roughness: .95 }),
    mortar: new THREE.MeshStandardMaterial({ color: '#606258', roughness: 1 }),
    oldWhite: new THREE.MeshStandardMaterial({ color: '#e5e2d6', roughness: .95 }),
    roofConcrete: new THREE.MeshStandardMaterial({ color: '#a39986', roughness: 1 }),
    path: new THREE.MeshStandardMaterial({ color: '#958b73', roughness: 1 }),
    redSoil: new THREE.MeshStandardMaterial({ color: '#8e604b', roughness: 1 }),
    darkSoil: new THREE.MeshStandardMaterial({ color: '#25261f', roughness: 1 }), // used for dark window, door and recess openings: it was khaki and they read as painted panels
    turf: new THREE.MeshStandardMaterial({ color: '#536f39', roughness: 1 }),
    moss: new THREE.MeshStandardMaterial({ color: '#4a6638', roughness: 1 }),
    lane: new THREE.MeshStandardMaterial({ color: '#686961', roughness: .98 }),
    trunk: new THREE.MeshStandardMaterial({ color: '#7a7062', roughness: 1 }),
    trunkRings: new THREE.MeshStandardMaterial({ color: '#676555', roughness: 1 }),
    palm: new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .85, side: THREE.DoubleSide }),
    dryPalm: new THREE.MeshStandardMaterial({ color: '#928052', roughness: 1, side: THREE.DoubleSide }),
    green: new THREE.MeshStandardMaterial({ color: '#456239', roughness: .95 }),
    coconut: new THREE.MeshStandardMaterial({ color: '#7d8050', roughness: 1 }),
    grass: new THREE.MeshStandardMaterial({ color: '#708549', roughness: 1, side: THREE.DoubleSide }),
  };
  // Photo review: Mangalore tiles on the neighbouring roofs are dark weathered brown, not khaki.
  const darkTile=K.M.tile.clone();darkTile.color.multiplyScalar(.62); // leave unnamed: its clones would share the name and collide in the game's material table
  const box = (name, x, y, z, w, h, d, mat, solid = false, parent = group) =>
    K.box(parent, name, x, y, z, w, h, d, mat, solid);
  const batches = new Map(),rootedPlants = new Map();
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(.5, .5, 1, 10);
  const sphere = new THREE.IcosahedronGeometry(1, 1);
  const up = new THREE.Vector3(0, 1, 0);
  const transform = new THREE.Object3D();
  function addInstance(collection,key,geometry,material,position,scale,quaternion,color){
    if(!collection.has(key))collection.set(key,{geometry,material,instances:[]});
    transform.position.set(...position);
    transform.scale.set(...scale);
    transform.quaternion.copy(quaternion || new THREE.Quaternion());
    transform.updateMatrix();
    collection.get(key).instances.push({ matrix: transform.matrix.clone(), color });
  }
  const instance=addInstance.bind(null,batches);
  const rooted=addInstance.bind(null,rootedPlants);
  function blockBatch(key, material, x, y, z, w, h, d, color) {
    instance(key, cube, material, [x, y, z], [w, h, d], null, color);
  }
  function segment(key, material, a, b, radiusA, radiusB = radiusA, geometry = cylinder, add = instance) {
    const av = new THREE.Vector3(...a), bv = new THREE.Vector3(...b);
    const direction = bv.clone().sub(av);
    const q = new THREE.Quaternion().setFromUnitVectors(up, direction.clone().normalize());
    add(key, geometry, material, av.add(bv).multiplyScalar(.5).toArray(),
      [radiusA + radiusB, direction.length(), radiusA + radiusB], q);
  }

  // The two front-of-house photographs are opposite views down this same lane.
  // It reaches the adjacent building and bends into the grove at the western end.
  const roadCurve=new THREE.CatmullRomCurve3([[-95,0,-22],[-80,0,-16],[-67,0,-9.5],[-53,0,-5.8],[-36,0,-5],[-18,0,-5],[0,0,-5],[36,0,-5],[57,0,-5]].map(p=>new THREE.Vector3(...p)));
  // 14.58.40: the lane climbs gently after passing the house and car.
  const roadRise=x=>1.9*THREE.MathUtils.smoothstep(-x,12,52)+.4*THREE.MathUtils.smoothstep(-x,70,95);
  const roadSamples=roadCurve.getPoints(130);
  roadSamples.forEach(p=>{p.y=roadRise(p.x);});
  const roadHalfWidth=p=>1.70+.50*THREE.MathUtils.smoothstep(p.x,9,28);
  function roadRibbon(name,extra,height,material){
    const positions=[],uv=[],indices=[],sides=[-1,-.93,.93,1];
    let distance=0;
    roadSamples.forEach((p,i)=>{
      const prev=roadSamples[Math.max(i-1,0)],next=roadSamples[Math.min(i+1,roadSamples.length-1)];
      const dir=next.clone().sub(prev),normal=new THREE.Vector3(-dir.z,0,dir.x).normalize();
      const width=roadHalfWidth(p)+extra+(extra?Math.sin(i*2.7)*.15:Math.sin(i*1.9)*.035);
      distance+=prev.distanceTo(p);
      // Roll the last few centimetres down into the verge. Map by metres
      // along the curve, as spline intervals are much longer by the house.
      for(const side of sides){
        const v=p.clone().addScaledVector(normal,width*side);
        const y=Math.abs(side)<1?height:extra?.004:.027;
        positions.push(v.x,p.y+y,v.z);
        if(extra)uv.push(v.x/5,v.z/5);
        else uv.push(distance/7,(side+1)/2);
      }
      // 15.19.57: the asphalt stops short of the stage, with laterite up to the stair.
      if(i&&(extra||p.x<=47))for(let k=0;k<sides.length-1;k++){
        const a=(i-1)*sides.length+k,b=a+sides.length;
        indices.push(a,a+1,b,a+1,b+1,b);
      }
      if(!extra&&i){
        K.ramp((prev.x+p.x)/2,(prev.z+p.z)/2,p.x-prev.x+.02,width*2+1.4+Math.abs(p.z-prev.z),'-x',p.y+.051,prev.y+.051);
      }
    });
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geometry.setIndex(indices);geometry.computeVertexNormals();
    const ribbon=new THREE.Mesh(geometry,material);
    ribbon.name=name;ribbon.receiveShadow=true;group.add(ribbon);
  }
  // 14.58.35 / 15.00.01: pinkish faded asphalt breaks into loose red gravel.
  // Preserve the placement sequence used to position all subsequent vegetation.
  for(let i=0;i<6000*3;i++)random();
  const smooth=THREE.MathUtils.smoothstep;
  const laneMap=K.weatheredMap(40417,(u,v,n,g)=>{
    const d=Math.min(v,1-v),grain=n(223,125)+g,coarse=n(9,5)+.5*n(24,15);
    const mottling=coarse*.48+n(61,32)*.44+grain*.42;
    const worn=1-smooth(Math.abs(d-.29+.009*coarse),.005,.12);
    const shoulder=1-smooth(d+.026*mottling+.007*g,.004,.056);
    const earth=1-smooth(d+.018*mottling+.007*g,.012,.125);
    const patch=smooth(mottling+.4*n(4,5),.60,1.52);
    const aggregate=12*grain+7*coarse+4*n(102,67);
    const y=117+aggregate+5*worn-12*patch+shoulder*(14*g+6*grain);
    return [y+4+14*earth+24*shoulder,y-3-15*shoulder,y-3-7*earth-23*shoulder];
  },1024,512);
  materials.lane.map=laneMap;materials.lane.color.set('#ffffff');
  // The shoulder, dirt lane and forecourt are the same laterite. Exposed
  // grains and compacted patches should have a consistent physical size.
  const laterite=K.weatheredMap(51137,(u,v,n,g)=>{
    const pebbles=n(210,187)*.7+g;
    const dust=n(7,6)+.58*n(16)+.48*n(44);
    const y=103+11*dust+17*pebbles+22*smooth(pebbles,.92,1.48);
    return [y+48-5*dust,y,y-21+3*dust];
  });
  const shoulder=new THREE.MeshStandardMaterial({map:laterite,roughness:1});
  const forecourtSoil=shoulder.clone();
  forecourtSoil.color.set('#f8eee8');
  forecourtSoil.map=laterite.clone();
  forecourtSoil.map.repeat.set(.4,.4);
  forecourtSoil.map.needsUpdate=true;
  forecourtSoil.userData.worldAnchored=true;
  roadRibbon('Irregular laterite shoulders of the front lane',.70,.029,shoulder);
  roadRibbon('Narrow asphalt lane curving away from the temple',0,.051,materials.lane);
  // The embankment starts under the gravel, even where the shoulder narrows.
  for(const side of [-1,1]){
    const positions=[],indices=[],uv=[];
    roadSamples.forEach((p,i)=>{
      const a=roadSamples[Math.max(0,i-1)],b=roadSamples[Math.min(roadSamples.length-1,i+1)];
      const normal=new THREE.Vector3(-(b.z-a.z),0,b.x-a.x).normalize();
      for(const outer of [false,true]){
        const v=p.clone().addScaledVector(normal,side*(roadHalfWidth(p)+(outer?4.8:.48)));
        positions.push(v.x,outer?.002:p.y+.022,v.z);
        uv.push(v.x/5,v.z/5);
      }
      if(i&&a.x<-12){
        const j=(i-1)*2;
        if(side>0)indices.push(j,j+1,j+2,j+1,j+3,j+2);
        else indices.push(j,j+2,j+1,j+1,j+2,j+3);
      }
    });
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geometry.setIndex(indices);geometry.computeVertexNormals();
    const bank=new THREE.Mesh(geometry,shoulder);
    bank.name='Rising lane earth embankment';bank.receiveShadow=true;group.add(bank);
  }
  // 15.19.57: trodden laterite in front of the stage.
  box('Adjacent building laterite forecourt',56.5,.024,-5,7,.046,15,forecourtSoil);K.surface(56.5,-5,7,15,.047);box('Adjacent building laterite forecourt apron',50,.024,-4.32,6.2,.046,6.24,forecourtSoil);
  // 15.19.57 / 15.13.30: below the white moulded plinth the stage stands on dark, rain-streaked concrete.
  {const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');let n=91813;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
   x.fillStyle='#7d7a75';x.fillRect(0,0,256,128);
   for(let i=0;i<90;i++){const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,`rgba(28,28,26,${.25+r()*.35})`);g.addColorStop(.5+r()*.5,'rgba(28,28,26,0)');x.fillStyle=g;x.fillRect(r()*256,0,1+r()*5,128);}
   for(let i=0;i<1800;i++){x.fillStyle=r()<.5?'rgba(150,146,138,.35)':'rgba(48,50,44,.35)';x.fillRect(r()*256,r()*128,1+r()*2,1+r()*2);}
   x.fillStyle='rgba(60,72,44,.35)';x.fillRect(0,108,256,20);
   const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.wrapS=m.wrapT=THREE.RepeatWrapping;m.repeat.set(.5,1/.62);m.offset.set(0,.5); // K.box maps 2 m per texture: five 4 m tiles along the 20 m face, the canvas once over its 1.24 m height (streaks from the top, moss at the foot)
   box('Adjacent building stained lower plinth face',59.975,.62,-5,.05,1.24,20,new THREE.MeshStandardMaterial({map:m,roughness:1}));}
  // Family correction, 14.58.48: a narrow unpaved road separates the home
  // and the temple's right edge. It branches off the lake-facing asphalt lane.
  const sideRoadSeed=seed; // New grit must not reshuffle the established grove.
  const sideRoadCurve=new THREE.CatmullRomCurve3([[18,-4.6],[18.2,1],[18.2,8],[17.4,18],[17.2,27],[17.0,34]].map(([x,z])=>new THREE.Vector3(x,.043,z)));
  const gravel=new THREE.IcosahedronGeometry(1,0);
  function pebble(name,x,y,z,r,i){
    // Low angular chips half embedded in the soil, irregular in plan.
    const q=new THREE.Quaternion().setFromAxisAngle(up,i*2.4);
    const tint=new THREE.Color().setScalar(.6+.13*(i*7%6));
    instance(name,gravel,materials.path,[x,y,z],[r,.52*r,r*(.5+(i%5)*.12)],q,tint);
  }
  const sideRoadSamples=sideRoadCurve.getPoints(100),sidePositions=[],sideUV=[],sideIndices=[];
  sideRoadSamples.forEach((p,i)=>{
    const tangent=sideRoadCurve.getTangent(i/100),normal=new THREE.Vector3(-tangent.z,0,tangent.x);
    const half=1.65+1.0*(1-THREE.MathUtils.smoothstep(p.z,-3,3))+.06*Math.sin(i*1.3);
    for(const side of [-1.08,-1,1,1.08]){
      const v=p.clone().addScaledVector(normal,half*side);
      sidePositions.push(v.x,Math.abs(side)>1?-.004:v.y,v.z);sideUV.push(v.x/5,v.z/5);
    }
    if(i)for(let k=0;k<3;k++){
      const j=(i-1)*4+k;sideIndices.push(j,j+1,j+4,j+1,j+5,j+4);
    }
    // The sampled spline runs faster past the rear wall. Extend each support
    // up to its neighbours rather than leaving short gaps in the bend.
    if(i%2===0){
      const length=Math.max(p.z-sideRoadSamples[Math.max(0,i-2)].z,
        sideRoadSamples[Math.min(i+2,sideRoadSamples.length-1)].z-p.z);
      K.surface(p.x,p.z,half*2,length+.02,.043);
    }
    if(i%2===0)for(const side of [-1,1]){
      const v=p.clone().addScaledVector(normal,(half+range(.0,.22))*side);
      pebble('Small gravel along temple side road',v.x,.002,v.z,range(.022,.063),i+side);
      random();random(); // retain scatter sequence
    }
  });
  const sideRoadGeometry=new THREE.BufferGeometry();sideRoadGeometry.setAttribute('position',new THREE.Float32BufferAttribute(sidePositions,3));sideRoadGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(sideUV,2));sideRoadGeometry.setIndex(sideIndices);sideRoadGeometry.computeVertexNormals();
  const sideRoadMesh=new THREE.Mesh(sideRoadGeometry,shoulder);sideRoadMesh.name='Dirt road between house and temple';sideRoadMesh.receiveShadow=true;group.add(sideRoadMesh);
  seed=sideRoadSeed;
  for (let i = 0; i < 70; i++) {
    const index=Math.floor(range(3,128)),p=roadSamples[index];
    const dir=roadSamples[index+1].clone().sub(roadSamples[index-1]);
    const offset=(random()<.5?-1:1)*range(roadHalfWidth(p)+.07,roadHalfWidth(p)+.46);
    const v=p.clone().addScaledVector(new THREE.Vector3(-dir.z,0,dir.x).normalize(),offset);
    const r=range(.021,.068);random();
    pebble('loose shoulder stones',v.x,p.y+.026,v.z,r,i);
  }

  // Upper footpaths form a complete loop. The southern path connects to lane.
  const paths = [
    [18, -10.1, 78.4, 2.2], [18, -44.9, 78.4, 2.2],
    [-20.1, -27.5, 2.2, 32.6], [51.5, -27.5, 2.2, 32.6],
    [-20.1, -8.1, 2.2, 2.1], [51.5, -8.1, 2.2, 2.1],
  ];
  // 14.28.19 / 14.58.02: the house-side strip is worn grass over laterite, not paving.
  // Replay the original turf scatter so improving the texture does not move
  // photographed trees. Anchor worn patches in metres across adjoining boxes.
  for(let i=0;i<900*6;i++)random();
  const verge=materials.turf.clone();
  verge.color.set('#ffffff');verge.userData.worldAnchored=true;
  verge.map=K.weatheredMap(60221,(u,v,n,g)=>{
    const grain=n(106,78)+n(245,156)*.66+g;
    const worn=smooth(n(6)+.69*n(14)+.4*n(36)+.24*grain,.36,1.50);
    const y=93+10*n(5,4)+7*n(34)+11*grain+7*g;
    return [y+39*worn,y+20-27*worn,y-36+12*worn];
  });
  verge.map.repeat.set(.42,.42);
  for (const [i, p] of paths.entries()) {
    if(i===0){
      // The old full-width strip covered the water-facing stairs at ground level.
      for(const [a,b] of [[-21.2,-5.05],[49.4,57.2]]){
        const path=box('tank perimeter path 0',(a+b)/2,.026,p[1],b-a,.052,p[3],verge);
        if(b<0){
          const pos=path.geometry.attributes.position;
          for(let j=0;j<pos.count;j++)if(pos.getZ(j)<0&&pos.getY(j)>0)pos.setY(j,0);
          path.geometry.computeVertexNormals();
          K.ramp((a+b)/2,p[1],b-a,p[3],'z',.026,.052);
        }else K.surface((a+b)/2,p[1],b-a,p[3],.052);
      }
      continue;
    }
    if(i===1){
      for(const [a,b] of [[-21.2,-3.5],[-1.1,32.9],[35.1,57.2]]){
        box('tank perimeter path 1',(a+b)/2,.026,p[1],b-a,.052,p[3],materials.path);
        K.surface((a+b)/2,p[1],b-a,p[3],.052);
      }
      continue;
    }
    if(i===3)continue; // this strip now lies under the raised shop lawn
    box(`tank perimeter path ${i}`, p[0], .026+i*.0015, p[1], p[2], .052+i*.003, p[3], i===0||i===3||i===5?verge:materials.path); // each a hair higher, so overlapping corners do not flicker
    K.surface(p[0], p[1], p[2], p[3], .052);
  }
  // A little broken paving, inset into rather than blocking the walking route.
  for (let i = 0; i < 68; i++) {
    const north = i % 2 === 0, x = range(-20.3, 56.3), z = north ? -10.1 : -44.9;
    if(!north){
      const zz=z+range(-.72,.72),w=range(.38,1.0),d=range(.32,.63),color=new THREE.Color().setScalar(range(.77,1.15));
      if(x+w/2>-3.5&&x-w/2<-1.1&&zz+6+d/2>-38.4)continue;
      if(x+w/2>32.9&&x-w/2<35.1&&zz+6+d/2>-38.8)continue;
      // The loose grey slabs this used to scatter on the far-bank path are in no photograph and read as
      // stray manhole covers on the mud road and the lawn terraces; the draws above stay so later seeds hold.
    }
  }

  // Tank retaining courses. An unobstructed inset ledge sits just above water.
  // 15.20.13, 14.59.54 and 15.28.26 place the east wall at x 49.4, where the
  // bathing arcade meets the corner, leaving a wide lawn in front of the shop.
  // Satellite imagery of the site (2026) sets the rest: about 43 x 26.5 m of water,
  // starting in front of the house (family memory: 14.41.43, 15.28.45) with its west wall a
  // path's width from the hall with the Vipra Bhavana sign (15.30.09), and the near
  // bank about 4 m from the lane's centre line.
  const lake = { x: 22.2, z: -23, w: 54.4, d: 28 };
  const tankFooting=-3;
  box('tank basin floor', lake.x, tankFooting-.08, lake.z, lake.w, .18, lake.d, materials.wetStone);
  K.blocker(lake.x, lake.z, lake.w-3.5, lake.d-3.5, -8, -1.95);
  function ringCourse(inset, thickness, top, name, mat, farTop = top) {
    const height=top-tankFooting;
    const w = lake.w - 2 * inset, d = lake.d - 2 * inset;
    // Leave real notches through every course for the side-bank descents.
    for(const [a,b] of [[lake.z-d/2,-23.5],[-20.8,lake.z+d/2]])
      box(`${name} east`,lake.x+w/2-thickness/2,top-height/2,(a+b)/2,thickness,height,b-a,mat);
    // West bank (15.22.00 frontal, 15.23.38): two narrow flights run along the face toward a
    // shared landing. The bank-top strip and the first tier stop either side of the flights (their
    // end faces show in 15.22.00); the two lower tiers open only for the water landing.
    const westNotch=/^(upper|middle)/.test(name)?[-24.2,-18.8]:[-22.15,-20.85];
    for(const [a,b] of [[lake.z-d/2,westNotch[0]],[westNotch[1],lake.z+d/2]])
      box(`${name} west`,lake.x-w/2+thickness/2,top-height/2,(a+b)/2,thickness,height,b-a,mat);
    // Leave the paired stairs and low connecting path exposed, rather than
    // burying them inside the old continuous retaining courses.
    for(const [a,b] of [[lake.x-w/2+thickness,16.4],[29.6,lake.x+w/2-thickness]])
      box(`${name} near`,(a+b)/2,top-height/2,lake.z+d/2-thickness/2,b-a,height,thickness,mat);
    for(const [a,b] of [[lake.x-w/2+thickness,-3.5],[-1.1,12.10],[14.40,32.9],[35.1,lake.x+w/2-thickness]])
      if(b>a)
      box(`${name} far`,(a+b)/2,(farTop+tankFooting)/2,lake.z-d/2+thickness/2,b-a,farTop-tankFooting,thickness,mat);
  }
  // 15.23.35 / 15.30.09: muted grey-brown laterite, with darker damp
  // patches and fine mineral streaks. Keep a continuous scale around corners
  // and across instanced rails, stair risers and the long retaining courses.
  function bankFinish(name,scale,map){
    map.repeat.set(2*scale,2*scale);
    const m=new THREE.MeshStandardMaterial({map,roughness:.96});
    m.name=name;m.userData.worldAnchored=true;
    return K.worldMap(m,scale);
  }
  const tankWall=bankFinish('tank stone',.23,K.weatheredMap(77003,(u,v,n,grit)=>{
    const grain=n(100)+.65*n(251),patch=n(7,9)+.64*n(17)+.46*n(39)+.25*grain;
    const streak=n(47,5)+.5*n(112,13);
    const stain=smooth(patch+.38*streak,-.14,1.16);
    // Subtle chipped seams in the coursing disappear under the wettest patches.
    const row=v*12+.021*grain+.022*n(16,7),col=u*6+(Math.floor(row)%2)*.5+.017*grain;
    const joint=Math.min(Math.abs(row-Math.round(row)),2*Math.abs(col-Math.round(col)));
    const shade=98-34*stain-5*streak+grain*9+grit*18
                -(1-smooth(joint,0,.055))*(22-11*stain);
    return [shade+1-7*stain,shade-5+2*stain,shade-4-7*stain];
  }));
  // 14.57.50 / 14.58.26 / 15.21.56 / 15.22.00: the far bank rises in three tall tiers
  // to a ledge, then a wall to ground level behind it. The user confirmed the
  // water at -2.1 m: keep bank elevations and expose the full retaining height.
  const FAR_LEDGE=.28,FAR_TOP=1.38;
  ringCourse(0, .52, -.08, 'upper dark stone retaining course', tankWall, FAR_LEDGE);
  ringCourse(.50, .45, -.60, 'middle worn stone tread', tankWall, -.35);
  // Photo review: the lowest courses are the same weathered stone as the wall, greened with moss.
  const mossWall=tankWall.clone();mossWall.name='tank mossy stone';mossWall.color.set('#c1bcae');K.worldMap(mossWall,.23); // 15.23.35: grey-brown stone; the green comes from the water's reflection
  ringCourse(.93, .48, -1.15, 'low mossy stone tread', mossWall, -.98);
  ringCourse(1.39, .36, -1.70, 'submerged tank course', mossWall, -1.61);
  for(const [a,b] of [[-4.6,16.4],[29.6,48.8]])K.surface((a+b)/2,-9.73,b-a,.40,-.60);
  for(const [a,b] of [[-4.6,-3.5],[-1.1,12.10],[14.40,32.9],[35.1,48.8]])K.surface((a+b)/2,-36.27,b-a,.40,-.35);
  for(const [a,b] of [[-36.25,-25.15],[-17.85,-9.75]])K.surface(-4.67,(a+b)/2,.40,b-a,-.60);
  for(const [a,b] of [[-36.25,-23.5],[-20.8,-9.75]])K.surface(48.67,(a+b)/2,.40,b-a,-.60);
  // Keep later planting stable when the longer shoreline needs more stones.
  const bankDetailSeed=seed;
  // Faint joints and irregular replacement stones read at human eye height.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 49; i++) {
      const x = -4.1 + i * 1.08;
      const stoneColor=new THREE.Color().setScalar(range(.73,1.23));
      // Keep the seeded planting sequence stable while clearing stair masonry.
      if(side<0&&([[12.1,14.4],[-3.5,-1.1],[32.9,35.1]].some(([a,b])=>x+.515>a&&x-.515<b)))continue;
      blockBatch('bank individual masonry', materials.basalt, x, -.34, side < 0 ? -36.985 : -9.015, 1.03, .34, .027, stoneColor);
    }
    for (let i = 0; i < 25; i++) {
      blockBatch('bank individual masonry', materials.basalt, lake.x + side * (lake.w / 2 - .015), -.34, -36.25 + i * 1.08, .027, .34, 1.03, new THREE.Color().setScalar(range(.73, 1.23)));
    }
  }

  seed=bankDetailSeed;for(let i=0;i<120;i++)random();

  // 14.58.02: substantial whitewashed stone piers and dark masonry rails,
  // with the house-facing run and temple-side access identified separately.
  function agedBoundaryMaterial(whitewash){
    const map=K.weatheredMap(whitewash?721:271,(u,v,n,grit)=>{
      const pores=n(68)+.58*n(173),runoff=n(23,4)+.48*n(91,13);
      const patch=n(5)+.76*n(12)+.45*n(29)+.38*runoff+.25*pores;
      const dark=smooth(patch,-.42,1.15);
      if(whitewash){
        const flake=smooth(patch+.24*grit,.97,1.43);
        const y=221-39*dark-82*flake+5*pores+10*grit;
        return [y+1,y+2,y-5-4*dark];
      }
      const lichen=smooth(-patch-.37*pores,1,1.48);
      const y=84-31*dark+43*lichen+7*pores+14*grit;
      return [y+3-8*dark,y+1,y-3-8*dark-10*lichen];
    });
    return bankFinish(whitewash?'weathered limewash':'weathered parapet stone',.39,map);
  }
  const fenceStone=agedBoundaryMaterial(false),fenceWhite=agedBoundaryMaterial(true);
  function railRun(x1,z1,x2,z2,name){
    const length=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.ceil(length/3.7));
    const horizontal=Math.abs(x2-x1)>Math.abs(z2-z1);
    for(let i=0;i<=n;i++){
      const t=i/n,x=x1+t*(x2-x1),z=z1+t*(z2-z1);
      blockBatch('Tank weathered white masonry pier',fenceWhite,x,.77,z,.32,1.48,.32);
      blockBatch('Tank dark stepped pier foundation',fenceStone,x,.17,z,.53,.34,.53);
      blockBatch('Tank white pier lower moulding',fenceWhite,x,.37,z,.42,.14,.42);
      blockBatch('Tank weathered pier cap',fenceStone,x,1.53,z,.40,.10,.40);
    }
    for(const [y,h] of [[.15,.20],[.55,.13],[1.10,.16]])blockBatch('Tank dark masonry crossrails',fenceStone,(x1+x2)/2,y,(z1+z2)/2,horizontal?length:.16,h,horizontal?.16:length);
    K.blocker((x1+x2)/2,(z1+z2)/2,horizontal?length+.3:.3,horizontal?.3:length+.3,0,1.59);
  }
  // 14.58.02 + 15.23.35: across the house the parapet stands at the water's edge with
  // a grass verge on the lane side. At the bathing gate it jogs about a metre toward
  // the lane: the short run beside the gate's approach is the passage's lane-side wall,
  // and the gap between the two lines opens onto the lake.
  const houseBankZ=-8.3, waterRailZ=-10.0, bathingGateX=16.4, bathingGateZ=-9.65;
  // User's note: no opening from the lane between this run and the gate pier; the lower
  // bank is reached from the bathing arcade stair.
  for(const [a,b,z] of [[-5.05,12.35,waterRailZ],[12.35,16.03,houseBankZ]]){
    // 15.30.02 / 14.28.15 / 14.41.43: a low, dark, mossy wall about 0.7 m high with a heavy coping
    // and two rows of small square holes, not a tall balustrade.
    for(const [y,h,d] of [[.14,.28,.38],[.41,.04,.30],[.60,.16,.42]])box('Tank roadside stone parapet rail',(a+b)/2,y,z,b-a,h,d,fenceStone);
    for(let x=a+.10;x<b;x+=.25)blockBatch('Tank roadside pierced stone parapet',fenceStone,x,.41,z,.16,.24,.29);
    K.blocker((a+b)/2,z,b-a,.39,0,.70);
  }
  // 15.30.02: a grass verge about 2.4 m wide lies between the lake wall and the lane.
  box('House bank grass verge to the water rail',3.65,-.045,-8.65,17.4,.12,2.4,verge);
  K.surface(3.65,-8.65,17.4,2.4,.015);
  // 14.41.43 and house-front-left.jpg: a single weathered cement basin with
  // a thin rim and a visible water line below it.
  {
    const x=-4.2,z=-8.6;
    const cement=bankFinish('verge weathered cement',.61,K.weatheredMap(143,(_u,_v,noise,grit)=>{
      const damp=smooth(noise(9,17)+.46*noise(33,10),-.30,.91);
      const shade=116-31*damp+8*noise(52)+18*grit;
      return [shade+2,shade,shade-6-6*damp];
    }));
    const outline=new THREE.Shape();
    outline.moveTo(-.885,-.285);
    outline.lineTo(.885,-.285);outline.lineTo(.885,.285);outline.lineTo(-.885,.285);outline.closePath();
    const opening=new THREE.Path();
    opening.moveTo(-.805,-.22);
    opening.lineTo(-.805,.22);opening.lineTo(.805,.22);opening.lineTo(.805,-.22);opening.closePath();
    outline.holes.push(opening);
    const geometry=new THREE.ExtrudeGeometry(outline,{depth:.47,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:1});
    const rim=new THREE.Mesh(geometry,cement);
    rim.name='Verge laterite water trough rim';
    rim.rotation.x=-Math.PI/2;
    rim.position.set(x,.015,z);
    rim.castShadow=rim.receiveShadow=true;
    group.add(rim);
    box('Verge trough floor',x,.06,z,1.77,.12,.57,cement);
    // The small environment texture gives the water a sky sheen without a second live reflection pass.
    const canvas=document.createElement('canvas');
    canvas.width=64;canvas.height=32;
    const ctx=canvas.getContext('2d');
    const sky=ctx.createLinearGradient(0,0,0,32);
    sky.addColorStop(0,'#edf0ee');sky.addColorStop(.26,'#c9d3d3');
    sky.addColorStop(.45,'#879896');sky.addColorStop(.58,'#44594c');sky.addColorStop(1,'#423a30');
    ctx.fillStyle=sky;ctx.fillRect(0,0,64,32);
    const reflection=new THREE.CanvasTexture(canvas);
    reflection.colorSpace=THREE.SRGBColorSpace;
    reflection.mapping=THREE.EquirectangularReflectionMapping;
    const surface=new THREE.PlaneGeometry(1.61,.44,32,8);
    const points=surface.attributes.position;
    for(let i=0;i<points.count;i++){
      const x=points.getX(i),y=points.getY(i);
      points.setZ(i,.00064*Math.sin(39*x+19*y+.45*Math.cos(32*y))*Math.sin(27*y-16*x));
    }
    surface.computeVertexNormals();
    const water=new THREE.Mesh(surface,
      new THREE.MeshStandardMaterial({color:'#565f53',roughness:.17,metalness:.47,envMap:reflection,envMapIntensity:.82}));
    water.name='Verge trough inset water';
    water.rotation.x=-Math.PI/2;
    water.position.set(x,.425,z);
    water.receiveShadow=true;
    group.add(water);
    K.blocker(x,z,1.8,.6,0,.5);
  }
  // 15.30.02 / 14.58.02 / 14.58.05: a small yellow notice on a banded pole beside the bathing gate (it stood 2 m further west, large, in front of two photo viewpoints).
  for(let k=0;k<5;k++)K.cylinder(group,'Lake gate notice banded pole',11.6,.13+k*.26,-9.65,.025,.025,.26,new THREE.MeshStandardMaterial({color:k%2?'#222222':'#e0b020',roughness:.8}),8);
  box('Lake gate yellow notice board',11.6,1.48,-9.65,.03,.36,.30,new THREE.MeshStandardMaterial({color:'#d9b545',roughness:.85}));
  box('House bank masonry below the verge',3.65,tankFooting/2,-9.605,17.4,-tankFooting,1.19,fenceStone);
  for(const [x,z] of [[-4.95,waterRailZ],[-1.49,waterRailZ],[1.97,waterRailZ],[5.43,waterRailZ],[8.89,waterRailZ],[12.35,waterRailZ],[12.35,houseBankZ]]){
    // Stubby dark posts with flat caps, a little taller than the wall.
    box('Tank roadside substantial stone pier',x,.44,z,.36,.88,.36,fenceStone,true);
    box('Tank roadside flat pier cap',x,.915,z,.48,.07,.48,fenceStone);
    // 15.23.35 / 15.22.40: from the lake the same posts read as white pilasters running down the wall.
    box('Tank roadside pier white lake face',x,.175,z-.195,.30,1.55,.03,fenceWhite);
  }
  // 15.26.49 / 15.26.55: sparse plants emerge through the dark railing
  // and ledge cracks. Independent placement keeps the surrounding grove stable.
  const creviceLeaf=new THREE.BufferGeometry();
  creviceLeaf.setAttribute('position',new THREE.Float32BufferAttribute([
    0,0,0, -.20,.47,0, 0,.48,.10,
    -.20,.47,0, 0,1,0, 0,.48,.10,
    0,1,0, .20,.47,0, 0,.48,.10,
    .20,.47,0, 0,0,0, 0,.48,.10],3));
  creviceLeaf.computeVertexNormals();
  const creviceGreen=new THREE.MeshStandardMaterial({color:'#687b4b',roughness:.94,side:THREE.DoubleSide});
  for(let plant=0;plant<15;plant++){
    const x=-4.5+plant*1.12+Math.sin(plant*3.7)*.23;
    const onTier=plant%4===0;
    const base=onTier?-.60:.55;
    const z=onTier?-10.4:-10.19;
    for(let shoot=0;shoot<2;shoot++){
      const dx=Math.sin(plant*2.1+shoot*2.4)*.13;
      const height=.15+((plant*3+shoot*5)%7)*.021;
      segment('Lake railing crevice stems',materials.green,[x,base,z],[x+dx,base+height,z-.07],.003);
      for(let pair=0;pair<3;pair++)for(const side of [-1,1]){
        const t=.27+pair*.23,angle=side*(.7+pair*.10);
        const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.35,plant*.83+shoot,angle));
        instance('Lake railing pointed crevice leaves',creviceLeaf,creviceGreen,
          [x+dx*t,base+height*t,z-.07*t],[.073,.068+pair*.012,.072],q);
      }
    }
  }
  // 15.28.13: the entrance crosses the bank at right angles to the
  // house-facing rail. Descend along +X, then follow the low waterside ledge.
  for(const z of [-8.25]){ // user's note: no second (waterside) gate pier
    for(const [y,w,h] of [[.29,.75,.58],[.77,.62,.38],[1.10,.49,.28],[1.31,.39,.14]])box('Tank gate square stepped stone pier',bathingGateX,y,z,w,h,w,fenceWhite,true);
    for(const y of [.55,.96,1.25])box('Tank gate pale worn pier seam',bathingGateX,y,z,.53,.035,.53,fenceStone);
  }
  // User's note (game): the open iron leaf stood out over the water; removed.
  // The slab stops under the roadside parapet (z -8.3): it used to show on the lane side as a tan plank along the wall's foot.
  box('Bathing gate approach masonry',15.18,-.38,-9.5625,2.45,.63,2.525,materials.basalt);
  box('Bathing gate approach landing',15.18,-.005,-9.5625,2.45,.12,2.525,materials.path);
  K.surface(15.18,-9.4,2.45,2.85,.055);
  // Long masonry ledges descend lakeward below the house-side water rail.
  for(const [z,y,d] of [[-10.4,-.65,.3],[-10.7,-1.2,.3],[-11,-1.75,.3]]){
    box('House bank continuous retaining ledge',4.7,(y-2.6)/2,z,18.8,y+2.6,d,fenceStone);
    K.surface(4.7,z,18.8,d,y);
  }
  // The panorama shows the bathing shelter parallel to the temple-facing bank.
  // 14.59.39 / 15.14.07: the lake entrance building. A raised slab open to the
  // lane, square stepped white pillars on red-oxide bases about 2.6 m apart,
  // and at the west end a solid whitewashed block with a tiled dado, the
  // orange sign and a tap. The first bay beside it is the way down to the water.
  box('Bathing arcade raised floor slab',39,-.015,-9.0,19.2,.16,3.1,materials.path);
  K.surface(39,-9.0,19.2,3.1,.065);
  box('Bathing arcade slab worn front edge',39,.032,-7.47,19.2,.07,.06,materials.mortar);
  const dadoTiles=materials.oldWhite.clone();
  if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
    x.fillStyle='#e6e5de';x.fillRect(0,0,64,64);x.strokeStyle='#aaa89e';x.lineWidth=2;for(let i=0;i<=64;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,64);x.moveTo(0,i);x.lineTo(64,i);x.stroke();}
    dadoTiles.map=new THREE.CanvasTexture(c);dadoTiles.map.colorSpace=THREE.SRGBColorSpace;dadoTiles.map.wrapS=dadoTiles.map.wrapT=THREE.RepeatWrapping;dadoTiles.map.repeat.set(3,3);dadoTiles.color.set('#ffffff');}
  const pillarRed=materials.oldWhite.clone();pillarRed.color.set('#9a4a3a');
  // 15.14.02 / 15.14.07 / 15.27.07: three freestanding supports per row,
  // excluding the west end piers and east room. Pitch over the retained roof span
  // is an estimate; the separate question of shortening the arcade stays open.
  for(const x of [34.3,38.5,42.7]){
    const laneZ=-7.77,lakeZ=-10.24;
    box('Bathing arcade red-oxide pillar base',x,.24,laneZ,.50,.35,.50,pillarRed,true);
    box('Bathing arcade lane square white pillar',x,1.415,laneZ,.42,2.0,.42,materials.oldWhite,true);
    for(const [y,w] of [[1.215,.52],[1.495,.65],[1.775,.52]])box('Bathing arcade lane stepped cross collar',x,y,laneZ,w,.28,w,materials.oldWhite,true);
    box('Bathing arcade lane beam bearing',x,2.365,laneZ,.48,.10,.48,materials.oldWhite,true);
    // 15.20.29: lake piers are slender, with a modest collar at the coping;
    // their low white plinth is not the lane row's red foot and multiple collars.
    box('Bathing arcade lake white plinth',x,.13,lakeZ,.44,.13,.44,materials.oldWhite,true);
    box('Bathing arcade lake plain white pillar',x,1.305,lakeZ,.34,2.22,.34,materials.oldWhite,true);
    box('Bathing arcade lake coping collar',x,.99,lakeZ,.44,.15,.44,materials.oldWhite,true);
  }
  // The block holds the lane-side corner; the way down to the water passes behind it.
  // 14.59.39 / 15.11.58: the west end is only a tiled pedestal carrying a stepped white
  // pillar, with a black plaque. 15.14.02 / 15.14.07 / 15.13.26: the east end bay is a
  // whitewashed room under the roof's gable, with the orange sign and the tap on its lane face.
  box('Lake entrance west tiled pedestal',30.15,.065+.55,-7.9,.62,1.1,.62,materials.oldWhite,true); // plain whitewash (15.11.58)
  box('Lake entrance west stepped white pillar',30.15,1.85,-7.9,.3,1.5,.3,materials.oldWhite,true);
  box('Lake entrance west pillar collar',30.15,1.25,-7.9,.38,.16,.38,materials.oldWhite);
  box('Lake entrance black plaque',30.15,1.3,-7.585,.5,.32,.02,new THREE.MeshStandardMaterial({color:'#1b1b1a',roughness:.5}));
  // 15.20.29: the lake side has the same pedestal and stepped pillar under the roof's west end.
  box('Lake entrance west tiled pedestal',30.15,.065+.55,-10.375,.56,1.1,.51,materials.oldWhite,true);
  box('Lake entrance west stepped white pillar',30.15,1.85,-10.38,.3,1.5,.3,materials.oldWhite,true);
  box('Lake entrance west pillar collar',30.15,1.25,-10.38,.38,.16,.38,materials.oldWhite);
  // 15.21.47 / 15.27.07: the lake-facing room wall is pierced white masonry,
  // without a lake doorway or wrapping tiled dado. Build actual holes, not a
  // screen on the old solid box. Room bounds/blocker and lane finishes stay fixed.
  box('Lake entrance east whitewashed room',47.9,1.28,-7.84,2.0,2.45,.18,materials.oldWhite);
  for(const x of [46.99,48.81])box('Lake entrance east room white side wall',x,1.28,-9.09,.18,2.45,2.32,materials.oldWhite);
  K.blocker(47.9,-9.0,2.0,2.5,1.28-2.45/2,1.28+2.45/2);
  const roomHoles=[];
  for(let row=0;row<3;row++)for(let i=0;i<5;i++){
    const x=-.72+i*.36+(row%2)*.04,y=1.20+row*.35;roomHoles.push([x-.06,x+.06,y-.06,y+.06]);
  }
  // A shared rectangular grid keeps the closed hole reveals and both wall faces
  // on identical vertices; collinear hole rows otherwise give earcut T-junctions.
  const roomXs=[...new Set([-1,1,...roomHoles.flatMap(h=>h.slice(0,2))])].sort((a,b)=>a-b),roomYs=[...new Set([.055,2.505,...roomHoles.flatMap(h=>h.slice(2))])].sort((a,b)=>a-b),wallPositions=[];
  const filled=(i,j)=>i>=0&&i<roomXs.length-1&&j>=0&&j<roomYs.length-1&&!roomHoles.some(h=>(roomXs[i]+roomXs[i+1])/2>h[0]&&(roomXs[i]+roomXs[i+1])/2<h[1]&&(roomYs[j]+roomYs[j+1])/2>h[2]&&(roomYs[j]+roomYs[j+1])/2<h[3]);
  const roomQuad=(a,b,c,d)=>{for(const v of [a,b,c,a,c,d])wallPositions.push(...v);};
  for(let i=0;i<roomXs.length-1;i++)for(let j=0;j<roomYs.length-1;j++)if(filled(i,j)){
    const a=roomXs[i],b=roomXs[i+1],c=roomYs[j],d=roomYs[j+1];
    roomQuad([a,c,0],[a,d,0],[b,d,0],[b,c,0]);roomQuad([a,c,.18],[b,c,.18],[b,d,.18],[a,d,.18]);
    if(!filled(i-1,j))roomQuad([a,c,0],[a,c,.18],[a,d,.18],[a,d,0]);if(!filled(i+1,j))roomQuad([b,c,0],[b,d,0],[b,d,.18],[b,c,.18]);
    if(!filled(i,j-1))roomQuad([a,c,0],[b,c,0],[b,c,.18],[a,c,.18]);if(!filled(i,j+1))roomQuad([a,d,0],[a,d,.18],[b,d,.18],[b,d,0]);
  }
  const roomGeometry=new THREE.BufferGeometry();roomGeometry.setAttribute('position',new THREE.Float32BufferAttribute(wallPositions,3));roomGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(wallPositions.flatMap((v,i)=>i%3===0?[v*.5,wallPositions[i+1]*.5]:[]),2));roomGeometry.computeVertexNormals();
  const eastRoomWall=new THREE.Mesh(roomGeometry,materials.oldWhite);eastRoomWall.name='Lake entrance east room pierced lake wall';eastRoomWall.position.set(47.9,0,-10.25);eastRoomWall.castShadow=eastRoomWall.receiveShadow=true;group.add(eastRoomWall);
  box('Lake entrance east room tiled dado',47.9,.065+.55,-7.74,2.04,1.1,.02,dadoTiles);
  for(const x of [46.89,48.91])box('Lake entrance east room side tiled dado',x,.065+.55,-8.90,.02,1.1,2.34,dadoTiles);
  // 14.59.54: the sign is a painted tin sheet, orange at its top and bottom edges and faded pale
  // in between, with big red-and-yellow letters, black number lines above and a blue line below.
  {const c=document.createElement('canvas');c.width=256;c.height=168;const x=c.getContext('2d');
   const g=x.createLinearGradient(0,0,0,168);g.addColorStop(0,'#c9683a');g.addColorStop(.28,'#e6bfa6');g.addColorStop(.74,'#ead0bc');g.addColorStop(1,'#cf7646');x.fillStyle=g;x.fillRect(0,0,256,168);
   x.fillStyle='#2b2523';for(const [y,x0,k] of [[14,96,9],[30,120,7]])for(let i=0;i<k;i++)x.fillRect(x0+i*15,y,10,9);
   x.lineCap='round';
   for(const [w,col] of [[15,'#e3b63a'],[9,'#b3261e']]){x.strokeStyle=col;x.lineWidth=w;
     const A=(cx,cy,rad,a,b)=>{x.beginPath();x.arc(cx,cy,rad,a,b);x.stroke();},L=(x0,y0,x1,y1)=>{x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();};
     A(44,92,17,.6,5.4);L(56,74,66,62);A(100,90,15,2.2,7.2);A(106,118,8,3.4,6.6);A(156,82,10,0,5);A(156,104,12,3.6,8.4);A(210,92,16,1.2,6.0);L(232,68,232,116);}
   x.fillStyle='#2c4f9a';for(let i=0;i<13;i++)x.fillRect(28+i*16,146,10+(i%3)*2,6);
   x.strokeStyle='rgba(60,40,30,.5)';x.lineWidth=3;x.strokeRect(1.5,1.5,253,165);
   const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=4;
   m.repeat.set(2/.95,2/.62);m.offset.set(.5,.5); // K.box maps 2 m of box to one texture: fit the sheet to the sign
   const signMat=new THREE.MeshStandardMaterial({map:m,roughness:.8});signMat.name='lake entrance painted sign';
   box('Lake entrance orange painted sign',47.9,1.55,-7.735,.95,.62,.02,signMat);}
  // 14.59.54: the pipe comes straight out of the wall and turns down to the tap.
  K.beam(group,'Lake entrance brass tap pipe',[48.55,.95,-7.74],[48.55,.95,-7.56],.03,'metal');
  K.beam(group,'Lake entrance brass tap pipe drop',[48.55,.965,-7.56],[48.55,.52,-7.56],.03,'metal');
  // 14.59.39 / 15.11.58: the notice hangs on a yellow-and-black banded pole beside the west pedestal.
  box('Lake entrance yellow notice board',29.55,1.93,-7.35,.04,.72,.75,new THREE.MeshStandardMaterial({color:'#d1a53a',roughness:.85}));
  for(let k=0;k<8;k++)K.cylinder(group,'Lake entrance notice banded pole',29.55,.125+k*.25,-7.35,.035,.035,.25,new THREE.MeshStandardMaterial({color:k%2?'#222222':'#e0b020',roughness:.8}),8);
  box('Lake entrance notice board post',29.2,.72,-7.15,.06,1.44,.06,'metal');
  // 14.59.39 / 15.11.58 show a deeper roof than first built; 14.58.05's end view limits the pitch.
  const arcadeRoof=K.gableRoof(group,'Long lakeside bathing arcade tiled roof',39,-9.0,20.1,3.6,2.57,1.25,darkTile);
  // The helper creates four pitched sheet triangles and two end infills, no
  // bottom ceiling. Remove only this roof's west infill; shared helper untouched.
  const arcadeTiles=arcadeRoof.children.find(o=>o.name==='Long lakeside bathing arcade tiled roof tiles'),roofGeometry=arcadeTiles.geometry,roofPositions=roofGeometry.attributes.position,keep=[];
  for(let i=0;i<roofPositions.count;i+=3)if(![0,1,2].every(j=>Math.abs(roofPositions.getX(i+j)+10.05)<.0001))keep.push(i,i+1,i+2);
  for(const [name,attribute] of Object.entries(roofGeometry.attributes))roofGeometry.setAttribute(name,new THREE.Float32BufferAttribute(keep.flatMap(i=>Array.from({length:attribute.itemSize},(_,j)=>attribute.array[i*attribute.itemSize+j])),attribute.itemSize));
  roofGeometry.computeBoundingBox();roofGeometry.computeBoundingSphere();
  // A tie rests on the retained west piers; both rafters follow the unchanged
  // pitched underside. Short bearings and king post meet their actual triangles.
  const tie=K.beam(group,'Bathing arcade west truss tie',[30.15,2.65,-10.8],[30.15,2.65,-7.2],.10,'wood');
  const trussRafters=[];for(const z of [-10.8,-7.2])trussRafters.push(K.beam(group,'Bathing arcade west truss rafter',[30.15,2.509,z],[30.15,3.759,-9.0],.10,'wood'));
  group.updateMatrixWorld(true);
  for(const z of [-10.38,-9.0,-7.9]){
    const hit=new THREE.Raycaster(new THREE.Vector3(30.15,2.7,z),new THREE.Vector3(0,1,0),0,1.3).intersectObjects(trussRafters,false)[0];
    box(z===-9.0?'Bathing arcade west truss king post':'Bathing arcade west truss pier bearing',30.15,(2.7+hit.point.y)/2,z,.08,hit.point.y-2.7,.08,'wood');
  }
  for(const z of [-10.24,-7.77])K.beam(group,'Bathing arcade dark beam',[29.5,2.5,z],[48.5,2.5,z],.17,'wood',.2);
  // 15.27.07 / 15.27.10: lake-facing pierced masonry beneath the arcade.
  const arcadePlaster=K.M.plaster.clone();arcadePlaster.color.set('#e4e0d6'); // 15.11.58 / 15.22.36: whitewashed
  const arcadeScreen=new THREE.Shape();arcadeScreen.moveTo(-9.10,.20);
  arcadeScreen.lineTo(7.92,.20);arcadeScreen.lineTo(7.92,.89);arcadeScreen.lineTo(-9.10,.89);arcadeScreen.closePath();
  for(let row=0;row<3;row++)for(let x=-8.92+(row%2)*.17;x<7.84;x+=.34){
    const y=.32+row*.18,hole=new THREE.Path();
    hole.moveTo(x-.058,y-.054);hole.lineTo(x-.058,y+.054);
    hole.lineTo(x+.058,y+.054);hole.lineTo(x+.058,y-.054);hole.closePath();arcadeScreen.holes.push(hole);
  }
  const arcadeWall=new THREE.Mesh(new THREE.ExtrudeGeometry(arcadeScreen,{depth:.16,bevelEnabled:false}),arcadePlaster);
  arcadeWall.name='Bathing arcade lake-facing pierced masonry';arcadeWall.position.set(39,0,-10.31);
  arcadeWall.castShadow=arcadeWall.receiveShadow=true;group.add(arcadeWall);
  // Ends meet the room's west wall, with a small concealed masonry overlap;
  // the old long screen/coping must not fill its new perforations.
  box('Bathing arcade lake-facing coping',38.3725,.94,-10.23,17.095,.10,.27,materials.oldWhite);
  box('Bathing arcade pink lower wall band',38.3725,.30,-10.14,17.095,.2,.02,new THREE.MeshStandardMaterial({color:'#c48b83',roughness:.9}));
  box('Bathing arcade dark waterline foundation',39,-1.23,-10.23,18.35,2.74,.27,materials.wetStone);
  K.blocker(39,-10.23,18.35,.27,-2.6,.99);

  // Opposite the mud road, the long low dark wall spans the temple's right wing.
  // User's note: the parapet runs on to the lake entrance pedestal with no gap.
  box('Temple bank dark retaining parapet',23.82,.42,-8.3,12.04,.84,.26,materials.basalt,true);
  for(let x=18.2;x<28.6;x+=2.5)box('Temple bank white vertical joint',x,.45,-8.45,.055,.76,.015,materials.oldWhite);
  // 14.58.26: whitewashed pilaster strips about 5.6 m apart run down the full
  // retaining face, and every tier carries a worn white nosing.
  for(const [a,b] of [[-5.05,-3.5],[-1.1,9.0],[9.7,16.8],[17.5,31.4],[36.6,50.05]]){
    box('Opposite bank solid weathered parapet',(a+b)/2,.71,-37.68,b-a,1.42,.29,tankWall,true);
    box('Opposite bank worn white horizontal seam',(a+b)/2,.34,-37.515,b-a,.075,.024,fenceWhite);
    box('Opposite bank white coping edge',(a+b)/2,1.40,-37.53,b-a,.05,.04,fenceWhite);
    const bays=Math.max(1,Math.round((b-a)/5.6));
    for(let j=0;j<=bays;j++){const x=a+(b-a)*j/bays;
      box('Opposite bank whitewashed pilaster strip',x,.66,-37.515,.16,1.52,.03,fenceWhite);
      for(const [top,z] of [[FAR_LEDGE,-36.47],[-.35,-36.04],[-.98,-35.58],[-1.61,-35.23]])if(x>-4.6&&x<48.7&&!(x>12&&x<14.5)&&!(x>-3.5&&x<-1.1))box('Opposite bank tier pilaster strip',x,top-.30,z,.16,.60,.02,fenceWhite);}
  }
  for(const [a,b] of [[-4.6,-3.5],[-1.1,12.10],[14.40,32.9],[35.1,48.8]])for(const [top,z] of [[FAR_LEDGE,-36.47],[-.35,-36.04],[-.98,-35.58],[-1.61,-35.23]])
    box('Opposite bank white tier nosing',(a+b)/2,top-.02,z,b-a,.045,.03,fenceWhite);
  const LAWN=.45; // 15.13.26 / 14.59.54: the shop lawn stands three risers above the lane end
  // 15.14.07 / 15.21.47 / 15.23.25 / 15.23.35 / 15.23.38 / 15.25.52 / 15.25.55 / 14.57.50: both side
  // banks have a solid dark masonry parapet with tall, capped whitewashed square posts
  // about 3.7 m apart, not open crossrails.
  // West bank: a gap in the parapet at the head of each flight, a post either side (15.21.56, 15.23.38).
  // East bank: north of the lane-end steps the parapet stands on the raised shop lawn (base b).
  for(const [x,z1,z2,name,b=0] of [[50.08,-8.32,-10.6,'East'],[50.08,-10.6,-20.8,'East',LAWN],[50.08,-23.5,-37.68,'East',LAWN],[-5.08,-10.0,-17.85,'West'],[-5.08,-18.95,-24.05,'West'],[-5.08,-25.15,-37.68,'West']]){
    const len=Math.abs(z2-z1),zc=(z1+z2)/2,n=Math.max(1,Math.round(len/3.7));
    box(name+' bank solid dark parapet',x,(.9+b)/2,zc,.3,.9+b,len,fenceStone);
    box(name+' bank parapet coping',x,.93+b,zc,.38,.07,len,fenceStone);
    for(let i=0;i<=n;i++){const z=z1+(z2-z1)*i/n;
      // User's 15.28.26 note: the posts are flush with the parapet faces and stand
      // only a little above its coping (as on the east bank in that photo).
      box(name+' bank whitewashed square post',x,(1.12+b)/2,z,.31,1.12+b,.31,fenceWhite);
      box(name+' bank post cap',x,1.14+b,z,.32,.05,.32,fenceWhite);}
    if(name==='West')K.blocker(x,zc,.31,len,0,1.4);else K.blocker(x,zc,.45,len+.3,0,1.4+b); // the flights pass close under the west wall
  }
  // The ledge behind the top tier, at the foot of the wall, and a low sloped coping
  // standing about 0.4 m above the raised ground behind the wall.
  for(const [a,b] of [[-5.05,-3.5],[-1.1,9.0],[17.5,32.9],[35.1,49.4]]){
    box('Opposite bank ledge at the wall foot',(a+b)/2,FAR_LEDGE-.2,-37.27,b-a,.4,.54,tankWall);K.surface((a+b)/2,-37.27,b-a,.54,FAR_LEDGE);}
  for(const [a,b] of [[-5.05,-3.5],[-1.1,9.0],[9.7,16.8],[17.5,31.4],[36.6,50.05]])
    box('Opposite bank low sloped coping',(a+b)/2,1.62,-37.72,b-a,.4,.36,tankWall);

  function lakeLanding(name,x,z,w,d,top=-1.55,mat=mossWall) {
    box(name,x,(top+tankFooting)/2,z,w,top-tankFooting,d,mat);
    K.surface(x,z,w,d,top);
  }
  function steps(name, x, z, w, d, axis, low, high, count, mat = tankWall) {
    // Shoreline stairs bear on the basin. A shallow footing here leaves
    // daylight between the lowest riser and its reflection at y = -2.10.
    const footing=low<0?tankFooting:low-.15;
    const alongX = axis.endsWith('x'), positive = !axis.startsWith('-');
    for (let i = 0; i < count; i++) {
      const t = (i + .5) / count, rise = low + (high - low) * (i + 1) / count;
      const offset = (positive ? t - .5 : .5 - t) * (alongX ? w : d);
      const stepHeight=rise-footing;
      box(`${name} tread ${i + 1}`, x + (alongX ? offset : 0), footing+stepHeight/2, z + (alongX ? 0 : offset),
        alongX ? w / count+.008 : w, stepHeight, alongX ? d : d / count+.008, mat);
    }
    K.ramp(x, z, w, d, axis, low, high);
  }
  // 14.58.26 / house-upper-right: the central descent is two narrow flights laid
  // along the retaining face, meeting at a landing below a central pilaster, then
  // a short flight to the water ledge. White nosings trace their zig-zag profile.
  const flightZ=-37.2675,flightD=.535,flightRun=3.9,flightSteps=8,flightRise=(FAR_TOP-FAR_LEDGE)/flightSteps;
  for(const [x0,axis] of [[12.9,'-x'],[13.6,'x']]){
    const dir=axis==='x'?1:-1,cx=x0+dir*flightRun/2;
    steps('Opposite bank central flight along the face',cx,flightZ,flightRun,flightD,axis,FAR_LEDGE,FAR_TOP,flightSteps);
    for(let i=0;i<flightSteps;i++){const run=flightRun/flightSteps,near=x0+dir*i*run,h=FAR_LEDGE+(i+1)*flightRise;
      box('Opposite bank flight white tread nosing',near+dir*run/2,h-.018,-36.99,run,.036,.02,fenceWhite);
      box('Opposite bank flight white riser line',near,h-flightRise/2,-36.99,.036,flightRise,.02,fenceWhite);}
    const nx=axis==='x'?[17.0,17.5]:[9.0,9.7];
    box('Opposite bank flight top parapet notch',(nx[0]+nx[1])/2,FAR_TOP/2+.002,-37.97,nx[1]-nx[0],FAR_TOP+.004,.87,materials.path);K.surface((nx[0]+nx[1])/2,-37.97,nx[1]-nx[0],.87,FAR_TOP);
  }
  box('Opposite bank central flight landing',13.25,FAR_LEDGE-.2,flightZ,.72,.4,flightD,tankWall);K.surface(13.25,flightZ,.72,flightD,FAR_LEDGE);
  box('Opposite bank central tall pilaster',13.25,.66,-37.515,.30,1.52,.035,fenceWhite);
  steps('Opposite bank short flight to the water ledge',13.25,-35.90,2.30,2.20,'-z',-1.55,FAR_LEDGE,11);
  lakeLanding('Opposite bank central stair lower landing',13.25,-34.63,2.30,.34);
  // Two opposed flights in 15.28.13: down from the rotated gate and up
  // to the long arcade, joined by the exposed low ledge beside the water.
  steps('near bank bathing steps',17.75,bathingGateZ,2.7,2.1,'-x',-1.55,.055,9);
  // The terrain slab overhangs the bathing recess by 0.4 m and showed as a red shelf over the steps and walkway;
  // a stone coping course wraps that edge (x 16.4..29.6).
  box('Bathing recess stone coping course',23.0,-.2325,-8.81,13.2,.475,.42,tankWall);
  // A single uninterrupted stone ledge spans both stair feet.
  lakeLanding('Temple bank lower connecting walkway',23.44,bathingGateZ,8.78,2.1);
  // Lowering the ledge exposes the bank behind it. Close that retaining face
  // down to the footing instead of leaving a bright gap under the road slab.
  box('Bathing ledge rear retaining wall',23,-1.025,-8.58,13.2,2.15,.18,tankWall,true);
  steps('Bathing arcade approach stair',28.55,bathingGateZ,2.1,2.1,'x',-1.55,.065,9);
  box('Bathing arcade stair top landing',29.7325,-.003,bathingGateZ,.685,.14,2.1,tankWall);
  K.surface(29.80,bathingGateZ,.55,2.1,.065);
  steps('east bank steps', 49.16, -22.15, 2.3, 2.45, 'x', -1.55, .055, 9);
  box('east bank stair threshold',50.35,-.005,-22.15,.20,.12,2.45,materials.basalt);K.surface(50.35,-22.15,.20,2.45,.055);
  lakeLanding('east bank lower landing',47.65,-22.15,.78,2.45);
  // 15.22.00 (frontal) / 15.23.38 / 15.21.56: not one flight through the parapet but two narrow
  // flights of about seven risers along the bank's face, descending toward each other to a
  // shared landing two tiers down, the bank wall and a white pilaster between them.
  steps('west bank south flight',-4.55,-23.25,.9,1.9,'-z',-1.15,.055,7,tankWall);
  steps('west bank north flight',-4.55,-19.75,.9,1.9,'z',-1.15,.055,7,tankWall);
  lakeLanding('west bank stair landing',-4.55,-21.5,.9,1.6,-1.15,tankWall);
  lakeLanding('west bank stair landing',-3.65,-21.5,.9,5.4,-1.15,tankWall);
  lakeLanding('west bank lower landing',-2.35,-21.5,1.7,1.3,-1.50,mossWall);
  box('west bank wall behind the flights',-4.99,-.65,-21.5,.04,1.40,5.4,tankWall); // closes the bank behind the treads and the landing
  box('west bank stair white pilaster',-4.97,-.10,-21.5,.07,2.10,.16,fenceWhite);
  for(const zc of [-24.675,-18.325]){
    box('west bank stair head landing',-4.55,-.0125,zc,.9,.135,.95,materials.basalt);K.surface(-4.55,zc,.9,.95,.055);
    box('west bank stair threshold',-5.18,-.005,zc<-20?-24.6:-18.4,.56,.12,1.1,materials.basalt);K.surface(-5.18,zc<-20?-24.6:-18.4,.56,1.1,.055);
  }
  // The old stair's notch in the bank-top ground strip (cut in main.js) is closed again.
  box('west bank ground behind the parapet',-5.175,-.22,-24,.35,.44,2.4,K.M.earth);K.surface(-5.175,-24,.35,2.4,0);
  steps('far bank corner steps', -2.3, -36.60, 2.25, 3.60, '-z', -1.55, FAR_TOP, 16);
  lakeLanding('far bank lower landing',-2.3,-34.43,2.25,.76);

  // Capture the pavilion and its navigation surfaces so its original detail can
  // be placed on the confirmed near bank, left in the first panorama frame.
  const pavilionChildren=group.children.length,pavilionColliders=K.colliders.length,pavilionSurfaces=K.surfaces.length,pavilionRamps=K.ramps.length;
  const px = -14.7, pz = -39.55, pw = 5.0, pd = 4.45, floor = -.29;
  // 14.58.26: the pavilion stands on grey-brown dressed stone, clearly lighter than the water.
  box('pavilion masonry island', px, -1.025, pz, pw, 1.19, pd, new THREE.MeshStandardMaterial({color:'#5a5852',roughness:1})); // 15.21.56 / 15.30.02: dark wet stone
  box('pavilion pale floor', px, floor - .07, pz, pw, .14, pd, materials.oldWhite);
  K.surface(px, pz, pw, pd, floor);
  // The bank entry is rebuilt in final coordinates below, after placement.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = px + sx * (pw / 2 - .22), z = pz + sz * (pd / 2 - .22);
    box('pavilion white square column', x, .88, z, .31, 2.34, .31, materials.oldWhite, true);
    box('pavilion column capital', x, 2.045, z, .40, .15, .40, materials.oldWhite);
    box('pavilion column foot', x, -.07, z, .39, .43, .39, materials.oldWhite);
  }
  // Low seat-height parapets; west entrance stays open at the centre.
  // 14.58.26: the lane face's seat runs through its middle pier and leaves a slot beside it in the east bay.
  for(const [a,b] of [[-1.925,-.45],[-.17,1.925]]) box('pavilion east parapet', px + pw / 2 - .17, -.035, pz+(a+b)/2, .22, .51, b-a, materials.oldWhite, true);
  // 15.22.06: the east face repeats the west one: a seat through the pier, an opening, a short block.
  for(const [a,b] of [[-2.20,.66],[1.40,2.20]]) box('pavilion rear side parapet', px+(a+b)/2, -.035, pz - (pd / 2 - .17), b-a, .51, .22, materials.oldWhite, true);
  // 15.22.06 (east face) and 14.58.26 (lane face): three pillars and two bays on these faces
  // as well; only the bank face, where one walks in, is a single bay.
  for(const [x,z,w,d] of [[px,pz-(pd/2-.22),.34,.31],[px+pw/2-.22,pz,.31,.34]]) {
    box('pavilion central square pier',x,.88,z,w,2.34,d,materials.oldWhite,true);
    box('pavilion central pier foot',x,-.07,z,.39,.43,.39,materials.oldWhite);
  }
  // 15.28.02/05: the face along the lake bank has two bays, with a
  // low opening in the right bay rather than one uninterrupted seat.
  const pavilionFrontZ=pz+pd/2-.22;
  box('pavilion central square pier',px,.88,pavilionFrontZ,.34,2.34,.31,materials.oldWhite,true);
  box('pavilion central pier foot',px,-.07,pavilionFrontZ,.39,.43,.39,materials.oldWhite);
  for(const [a,b] of [[-2.20,.66],[1.40,2.20]]) {
    box('pavilion split front seat',px+(a+b)/2,-.035,pavilionFrontZ,b-a,.51,.22,materials.oldWhite,true);
    box('pavilion seat coping',px+(a+b)/2,.237,pavilionFrontZ,b-a,.035,.27,materials.oldWhite);
  }
  for (const sz of [-1, 1]) box('pavilion entry short seat', px - pw / 2 + .17, -.035, pz + sz * 1.42, .22, .51, 1.02, materials.oldWhite, true);
  const pavilionRoof = new THREE.Group();
  pavilionRoof.name = 'pavilion flat roof and scalloped fascia';
  group.add(pavilionRoof);
  // Photo review: the slab and its lips are stained grey, not white.
  const pavilionGrey=materials.oldWhite.clone();pavilionGrey.color.set('#9a9a94');
  box('pavilion weathered flat slab', px, 2.205, pz, pw + .54, .19, pd + .54, pavilionGrey, false, pavilionRoof);
  // 15.30.02 / 15.30.06 (from the house's upper floor): the roof top is dark, weathered brown-grey
  // concrete with paler dusty patches and black stains, not a clean tan slab.
  const stainMap=(seed,base,spots,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let n=seed;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    x.fillStyle=base;x.fillRect(0,0,256,256);
    for(const [count,rgb,alpha,r0,r1] of spots)for(let i=0;i<count;i++){const bx=r()*256,by=r()*256,rad=r0+r()*(r1-r0),a=(alpha*(.5+r()*.5)).toFixed(3);
      for(const ox of [-256,0,256])for(const oy of [-256,0,256]){const g=x.createRadialGradient(bx+ox,by+oy,0,bx+ox,by+oy,rad);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(bx+ox-rad,by+oy-rad,rad*2,rad*2);}}
    for(let i=0;i<2600;i++){x.fillStyle=r()<.5?'rgba(255,250,240,.10)':'rgba(20,18,16,.14)';x.fillRect(r()*256,r()*256,1+r()*1.5,1+r()*1.5);}
    const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.wrapS=m.wrapT=THREE.RepeatWrapping;m.repeat.set(rx,ry);m.anisotropy=4;return m;};
  // 15.20.13 / 15.13.26 / 15.22.33: the worn footpaths are trodden laterite, patchy with dust, damp and grass, not one flat salmon.
  const lateritePath=forecourtSoil.clone();lateritePath.name='worn laterite footpath';
  lateritePath.color.set('#eee9dc');
  // 15.11.58: the arcade floor and the gate landing are worn concrete, patchy, not one flat tan.
  {const wornFloor=new THREE.MeshStandardMaterial({map:stainMap(60411,'#978e7f',[[14,'182,174,160',.45,16,50],[16,'112,102,90',.4,10,36],[8,'128,96,78',.3,8,24]]),roughness:1});wornFloor.name='worn concrete floor';
   for(const o of group.children)if(o.name==='Bathing arcade raised floor slab'||o.name==='Bathing gate approach landing')o.material=wornFloor;}
  // 15.30.09: the paths round the tank are stony earth, grey-brown with laterite showing, not clean tan paving.
  {const stonyPath=new THREE.MeshStandardMaterial({map:stainMap(71907,'#84786a',[[26,'150,142,128',.45,6,22],[26,'82,70,58',.5,5,20],[16,'132,88,66',.4,6,20],[8,'96,106,60',.3,4,12]]),roughness:1});stonyPath.name='stony earth path';
   for(const o of group.children)if(/^tank perimeter path [124]$/.test(o.name))o.material=stonyPath;}
  const pavilionRoofTop=new THREE.MeshStandardMaterial({map:stainMap(52711,'#66605e',[[12,'150,144,140',.5,18,55],[20,'36,34,30',.55,10,42],[10,'74,82,52',.35,10,30]]),roughness:1});pavilionRoofTop.name='pavilion weathered roof top';
  box('pavilion exposed concrete roof', px, 2.309, pz, pw + .48, .023, pd + .48, pavilionRoofTop, false, pavilionRoof);
  // 15.22.33: the roof slab's edge band is whitewash stained grey and black in patches; the floor inside is
  // pale grey concrete, darker than the white seats.
  pavilionGrey.map=stainMap(52712,'#8c9092',[[22,'228,229,226',.6,8,30],[26,'50,54,56',.55,6,26]]);pavilionGrey.color.set('#ffffff');pavilionGrey.name='pavilion stained whitewash';
  {const floorMat=new THREE.MeshStandardMaterial({map:stainMap(52713,'#b2aea6',[[10,'205,202,196',.5,20,60],[12,'120,116,108',.4,10,36]]),roughness:1});floorMat.name='pavilion grey concrete floor';
   const f=group.children.find(o=>o.name==='pavilion pale floor');if(f)f.material=floorMat;
   // The stains belong to the weather faces; the ceiling stays plain whitewash.
   const soffit=materials.oldWhite.clone();soffit.color.set('#c4c4be');soffit.name='pavilion whitewashed soffit';
   const s=pavilionRoof.children.find(o=>o.name==='pavilion weathered flat slab');if(s)s.material=[pavilionGrey,pavilionGrey,pavilionGrey,soffit,pavilionGrey,pavilionGrey];
   // 15.22.33 / 14.58.26: the island is coursed dressed stone, blocks and joints showing above the water.
   const isl=group.children.find(o=>o.name==='pavilion masonry island');
   if(isl){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let n=9917;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
     x.fillStyle='#5e5b55';x.fillRect(0,0,256,256);
     for(let row=0;row<8;row++)for(let col=-1;col<4;col++){const x0=col*64+(row%2?32:0),a=(.04+r()*.13).toFixed(3);
       x.fillStyle=r()<.5?`rgba(26,25,23,${a})`:`rgba(150,144,134,${a})`;x.fillRect(x0,row*32,64,32);
       x.fillStyle='rgba(22,21,19,.55)';x.fillRect(x0,row*32,2,32);}
     x.fillStyle='rgba(22,21,19,.55)';for(let row=0;row<8;row++)x.fillRect(0,row*32,256,2);
     for(let i=0;i<1800;i++){x.fillStyle=r()<.5?'rgba(170,164,152,.14)':'rgba(18,17,15,.18)';x.fillRect(r()*256,r()*256,1+r()*2,1+r()*2);}
     const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.wrapS=m.wrapT=THREE.RepeatWrapping;m.anisotropy=4;
     isl.material=new THREE.MeshStandardMaterial({map:m,roughness:1});isl.material.name='pavilion dressed stone plinth';}}
  function scallopedPanel(width, height, count, depth) {
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(width, 0);
    // 15.21.56 / 15.22.06: a flat band with a row of small half-round lobes along its foot.
    const lobe=.08;
    for (let i = count * 12; i >= 0; i--) {
      const t = i / (count * 12);
      shape.lineTo(width * t, -(height - lobe) - lobe * Math.abs(Math.sin(t * count * Math.PI)));
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 2 });
  }
  function fascia(width, x, y, z, rotation, count, height) {
    // The lobed band is the slab's own edge: stained grey like it, the pillars and arches stay white.
    const mesh = new THREE.Mesh(scallopedPanel(width, height, count, .065), pavilionGrey);
    mesh.name = 'scalloped pavilion plaster trim'; mesh.position.set(x, y, z); mesh.rotation.y = rotation;
    pavilionRoof.add(mesh);
  }
  // A raised arch with small cusps under a plain lintel, not a straight hanging fringe.
  // 14.58.26 (level view from the lane): the lintel shows as a white band under the fascia;
  // five clear lobes, the arch crowning about 1.65 m and springing about 1.4 m on the local scale.
  function cuspedArch(width,x,z,rotation,cusps=5,power=.7) {
    const shape=new THREE.Shape(),n=cusps*12;
    shape.moveTo(0,2.11);shape.lineTo(width,2.11);
    for(let i=n;i>=0;i--) {
      const t=i/n;
      shape.lineTo(width*t,1.40+.17*Math.pow(Math.sin(Math.PI*t),power)+.09*Math.abs(Math.sin(cusps*Math.PI*t)));
    }
    shape.closePath();
    const arch=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false}),materials.oldWhite);
    arch.name='pavilion twin scalloped arch';arch.position.set(x,0,z);arch.rotation.y=rotation;pavilionRoof.add(arch);
  }
  for (const sz of [-1, 1]) {
    fascia(pw + .54, px - (pw + .54) / 2, 2.15, pz + sz * (pd + .54) / 2, 0, 29, .15);
    // West (15.23.02) and east (15.22.06) faces: an arch in each bay either side of the middle pier.
    for(const offset of [-2.125,.17]) cuspedArch(1.955,px+offset,pz+sz*(pd/2-.22)-.06,0);
  }
  for (const sx of [-1, 1]) {
    // 14.58.26: 26 lobes along the lane face.
    fascia(pd + .54, px + sx * (pw + .54) / 2, 2.15, pz + (pd + .54) / 2, Math.PI / 2, 26, .15);
    // Lane face (14.58.26): twin arches. Bank face (15.22.06, 15.21.56): one wide arch whose
    // cusped haunches come down on the corner pillars, clear over the entry.
    if(sx>0) for(const z1 of [-.17,1.85]) cuspedArch(1.68,px+pw/2-.22-.06,pz+z1,Math.PI/2);
    else cuspedArch(3.70,px-(pw/2-.22)-.06,pz+1.85,Math.PI/2,11,.35);
  }
  // Low, moss-stained upstand and scattered weathering on the flat roof.
  for (const sz of [-1, 1]) box('pavilion roof lip', px, 2.36, pz + sz * (pd + .39) / 2, pw + .54, .1, .08, pavilionGrey, false, pavilionRoof);
  for (const sx of [-1, 1]) box('pavilion roof lip', px + sx * (pw + .39) / 2, 2.36, pz, .08, .1, pd + .54, pavilionGrey, false, pavilionRoof);
  K.roofs.push(pavilionRoof);
  const pavilionPlacement=new THREE.Group();pavilionPlacement.name='Panorama near-bank pavilion';
  // 14.58.26 (from the lane) and 15.28.26 (from the west wall) both show the pavilion about
  // 1.4x wider than drawn at the same height, so its plan is widened, growing into the water
  // while its entry steps still meet the far bank.
  const PAV_SCALE=1.4;
  // 15.28.05: its floor stays less than a metre above water and its roof below
  // the far bank's tallest posts. Lower the whole pavilion with the water.
  const pavilionTransform=new THREE.Matrix4().makeTranslation(34,-.98,-32.1).multiply(new THREE.Matrix4().makeRotationY(-Math.PI/2)).multiply(new THREE.Matrix4().makeScale(PAV_SCALE,1,PAV_SCALE)).multiply(new THREE.Matrix4().makeTranslation(-px,0,-pz));
  for(const child of group.children.slice(pavilionChildren))pavilionPlacement.add(child);
  pavilionPlacement.applyMatrix4(pavilionTransform);group.add(pavilionPlacement);
  const mapPoint=(x,z)=>new THREE.Vector3(x,0,z).applyMatrix4(pavilionTransform);
  for(const c of K.colliders.slice(pavilionColliders)){
    const a=mapPoint(c.minX,c.minZ),b=mapPoint(c.maxX,c.maxZ);
    c.minX=Math.min(a.x,b.x);c.maxX=Math.max(a.x,b.x);c.minZ=Math.min(a.z,b.z);c.maxZ=Math.max(a.z,b.z);
    c.bottom-=.98;c.top-=.98;
  }
  for(const r of [...K.surfaces.slice(pavilionSurfaces),...K.ramps.slice(pavilionRamps)]){
    const p=mapPoint(r.x,r.z);r.x=p.x;r.z=p.z;[r.w,r.d]=[r.d*PAV_SCALE,r.w*PAV_SCALE];
    if(r.axis){r.lowY-=.98;r.highY-=.98;}else r.y-=.98;
    if(r.axis)r.axis=({'x':'z','-x':'-z','z':'-x','-z':'x'})[r.axis];
  }
  steps('pavilion bank entry',34,-37.25,2.0,3.1,'-z',-1.27,FAR_TOP,15);
  lakeLanding('pavilion entry lower landing',34,-35.62,2,.24,-1.27,tankWall);


  // Ground cover uses irregular silhouettes, avoiding architectural/circulation areas.
  function patch(name, x, z, rx, rz, material, y = .013) {
    const vertices = [x, y, z], indices = [], count = 16;
    for (let i = 0; i <= count; i++) {
      const angle = i / count * Math.PI * 2, radius = .86 + random() * .14;
      vertices.push(x + Math.cos(angle) * rx * radius, y, z + Math.sin(angle) * rz * radius);
      if (i) indices.push(0, i + 1, i);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.setIndex(indices); geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material); mesh.name = name; group.add(mesh);
  }
  // A continuous irregular forest floor extends beneath the distant tree line.
  // Rectangular exclusions protect circulation, the tank loop and all buildings.
  // Vertex colour varies coherently across the ground, avoiding a collection of
  // detached green discs floating in otherwise bare tan terrain.
  {
    const clearings = [
      [-22, 58, -48.8, -8.5], [-125, 125, -8.1, -1.9],
      [-16.5, 59, -2, 25.8], [21, 59, 25.8, 46 + (K.templeShiftZ || 0)],
      [-43, -31, 22.8, 33.2], [-2, 10, -65, -55], [60.5, 73.5, 36.5, 47.5],
    ];
    const positions = [], colors = [], indices = [];
    const green = new THREE.Color('#4c6737'), fern = new THREE.Color('#617345');
    const litter = new THREE.Color('#645a3d'), shaded = new THREE.Color('#3d5734');
    const step = 2.0;
    const wave = (x, z) => Math.sin(x * .19 + z * .11) * .55 + Math.cos(z * .23 - x * .07) * .45;
    for (let z = -120; z < 110; z += step) for (let x = -120; x < 120; x += step) {
      const margin = .35 + Math.max(0, wave(x, z)) * 1.5;
      if (clearings.some(([x0, x1, z0, z1]) => x + step > x0 - margin && x < x1 + margin && z + step > z0 - margin && z < z1 + margin)) continue;
      const base = positions.length / 3;
      for (const [dx, dz] of [[0, 0], [step, 0], [0, step], [step, step]]) {
        const xx = x + dx, zz = z + dz, damp = (wave(xx * .58, zz * .68) + 1) * .5;
        const c = green.clone().lerp(fern, Math.max(0, wave(xx, zz)) * .55);
        c.lerp(litter, Math.max(0, Math.sin(xx * .095 - zz * .16) - .15) * .45);
        c.lerp(shaded, Math.max(0, damp - .43) * .42);
        positions.push(xx, .009, zz); colors.push(c.r, c.g, c.b);
      }
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices); geometry.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 1 });
    const mesh = new THREE.Mesh(geometry, material); mesh.name = 'continuous mottled green and leaf-litter forest floor';
    group.add(mesh);
  }
  patch('laterite rear yard', -1+K.houseShiftX, 23.3, 17, 3.1, materials.redSoil);
  patch('western coconut ground', -33, -24, 9.5, 30, materials.turf);
  patch('grove leaf litter', -4, 44, 25, 18, new THREE.MeshStandardMaterial({ color: '#655c43', roughness: 1 }));
  // The bank now has continuous turf and sloping sides. A flat patch
  // centred at terrace height used to float across the hall's lower yard.
  for(let i=0;i<17;i++)random(); // retain the planting sequence
  patch('east garden soil', 65, 26, 10, 21, materials.redSoil);
  // The continuous floor and raised turf replace the old solid green
  // discs. Keep the four placement and seventeen shape draws per disc.
  for(let i=0;i<23*(4+17);i++)random();
  // Garden retaining walls stay behind the house and beside the eastern grove.
  box('rear laterite garden retaining wall', -2+K.houseShiftX, .29, 24.8, 27, .58, .5, materials.basalt, true);
  box('rear retaining pale coping', -2+K.houseShiftX, .61, 24.8, 27.12, .1, .59, materials.path);
  box('west overgrown boundary wall', -24.1, .31, -26.5, .46, .62, 34, materials.basalt, true);
  box('east garden low boundary', 59.5, .22, 26, .42, .44, 41, materials.basalt, true);

  // A coordinate hash varies the foliage without shifting the scene's random sequence.
  function plantNoise(x, z) {
    const noise = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return noise - Math.floor(noise);
  }

  // A frond has a curved rachis and individually tapered, folded leaflets.
  // Geometry is shared by every coconut and areca crown; no billboard palms.
  function palmFrondGeometry() {
    const positions = [], colors = [], indices = [];
    const greenA = new THREE.Color('#456544'), greenB = new THREE.Color('#829054'), stem = new THREE.Color('#83875a');
    const point = t => new THREE.Vector3(5.25 * t, 1.12 * Math.sin(t * Math.PI) - 1.72 * t * t, .22 * t * t);
    function vertex(v, color) { positions.push(v.x, v.y, v.z); colors.push(color.r, color.g, color.b); return positions.length / 3 - 1; }
    const stemSegments=mobile?10:15,stemSides=mobile?3:5,leafSegments=mobile?2:3;
    for (let i = 0; i <= stemSegments; i++) {
      const t = i / stemSegments, p = point(t), radius = .028 * (1 - t * .88);
      for (let j = 0; j < stemSides; j++) {
        const a = j / stemSides * Math.PI * 2;
        vertex(new THREE.Vector3(p.x, p.y + Math.sin(a) * radius, Math.cos(a) * radius), stem);
        if (i) { const a0 = (i - 1) * stemSides + j, b0 = (i - 1) * stemSides + (j + 1) % stemSides, c0 = i * stemSides + j, d0 = i * stemSides + (j + 1) % stemSides; indices.push(a0, b0, c0, b0, d0, c0); }
      }
    }
    for (let i = 0; i < 21; i++) for (const side of [-1, 1]) {
      const t = .085 + (i + .35 * plantNoise(i, side)) / 21 * .89, p = point(t);
      const length = (.27 + 1.17 * Math.sin(Math.PI * t) ** .63) * (.84 + .32 * plantNoise(side, i));
      const base = positions.length / 3, shade = greenA.clone().lerp(greenB, .15 + .7 * plantNoise(i + 7, side));
      for (let j = 0; j <= leafSegments; j++) {
        const s = j / leafSegments, width = .107 * Math.sin(Math.PI * s) + .016 * (1 - s);
        const center = p.clone().add(new THREE.Vector3(length * .70 * s, -.23 * length * s - .53 * s * s, side * length * s));
        for (const edge of [-1, 0, 1]) vertex(center.clone().add(new THREE.Vector3(width * edge, edge === 0 ? .033 * Math.sin(Math.PI * s) : 0, -side * width * .4 * edge)), shade.clone().multiplyScalar(1 - s * .19));
      }
      for (let j = 0; j < leafSegments; j++) for (let k = 0; k < 2; k++) {
        const a = base + j * 3 + k, b = a + 1, c = a + 3, d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices); geometry.computeVertexNormals(); geometry.computeBoundingSphere();
    return geometry;
  }
  const frond = palmFrondGeometry();
  function clearOppositeBuildings(x,z){
    // Keep inferred palms outside the lane cottage and its pink rear block.
    if(x>-33&&x<-23&&z>-18&&z<-9.4)return -19.8;
    for(const [a,b,c,d] of [[-18,-4.7,-70,-49],[-2.5,16.5,-61,-50],[20,33.4,-68,-55.4],[33.4,46,-68,-55.4]])if(x>a&&x<b&&z>c&&z<d)return c-3.2;
    return z;
  }
  // The earlier footprint adjustment translates whole objects before the
  // final farZ warp. A plant grows from one root on that ground. Sampling
  // each piece at its own location used to separate trunks from their crowns.
  const refitLine=-41.5,refitShift=6;
  const bankEnd=-5.2,bankWidth=4.7,bankEdge=-37.83,bend=bankEdge-1.84,yard=-44.1,shift=-1.1-bankEnd;
  const bankReturn=4.80;
  const westLimit=z=>bankEnd+shift*THREE.MathUtils.clamp((bend-z)/(bend-yard),0,1);
  const lift=(x,z)=>FAR_TOP*THREE.MathUtils.clamp(1-Math.max(0,westLimit(z)-x,x-50.2)/bankWidth,0,1);
  const grade=(x,z)=>FAR_TOP*Math.max(0,1+(x-bankEnd)/bankWidth-Math.max(0,(z-farZ(bankEdge))/bankReturn));
  // The close path follows the coping (15.22.00). A fainter bend past
  // the flowers at 15.23.08 is inferred between the recorded positions.
  const bankTrace=x=>.88+.115*Math.sin(.74*x)+.09*Math.sin(x*1.56+.81)+.077*Math.sin(x*.36);
  const bankBypass=x=>bankTrace(x)+(2.78-.059*(x-17))*smooth(x,10.9,16.75)*(1-smooth(x,26.3,32.8));
  function onBankPath(x,z,r){
    const d=farZ(bankEdge)-z;
    return Math.min(Math.abs(d-bankTrace(x)),Math.abs(d-bankBypass(x)))<r;
  }
  const palmBlocks=[];
  const bark=K.weatheredMap(152335,(u,v,n,g)=>{
    const fibre=n(67,7)+.54*n(138,21)+.38*n(255,61);
    const row=v*13+.21*n(4,13)+.04*fibre+.20*n(2,6);
    const line=row-Math.floor(row);
    const scar=1-smooth(Math.abs(line-.50),.04,.15);
    const lip=1-smooth(Math.abs(line-.37),.024,.13);
    const lichen=smooth(n(6,19)+.7*n(14,37)+.2*fibre,.59,1.42);
    const flake=smooth(n(12,45)+.51*fibre,.39,1.36);
    const c=101+12*n(5,14)+8*fibre+12*g-(19+8*n(13))*scar+10*lip+27*lichen+12*flake;
    return [c+7-13*lichen,c+2,c-1-10*lichen];
  },256,768);
  const trunks=new Map();
  function palmStem(name,x,y,z,radius,height,leanX,leanZ,areca,leanStart=0) {
    // Taper and flare around a shared curved centreline. The rings are
    // part of the bark rather than separate tubes with exposed end caps.
    if(!trunks.has(name))trunks.set(name,{positions:[],normals:[],uvs:[],colors:[],index:[]});
    const {positions,normals,uvs,colors,index}=trunks.get(name);
    const sides=mobile?8:12,rows=areca?6:12,first=positions.length/3;
    const seed=plantNoise(x,z),base=seed*2*Math.PI;
    const n=new THREE.Vector3();
    for(let j=0;j<=rows+2;j++){
      const t=j<2?(j===0?-.085:.21)/height:THREE.MathUtils.lerp(.64/height,1,(j-2)/rows);
      const offset=t*(leanStart+(1-leanStart)*t),slope=leanStart+2*(1-leanStart)*t;
      const r=radius*(1-.48*t)*(j===0?1.39:j===1?1.16:1+.029*Math.sin(j*4.5+base));
      const c=(.84+seed*.30)*(j===0?.55:j===1?.77:1);
      for(let i=0;i<=sides;i++){
        const a=base+i*Math.PI*2/sides,dx=Math.cos(a),dz=Math.sin(a);
        const wide=r*(1+.029*Math.cos(a*3+j*.48)+.018*Math.sin(a*5+3*t));
        const v=positions.length/3;
        positions.push(x+leanX*offset+wide*dx,y+height*t,z+leanZ*offset+wide*dz);
        n.set(dx,(.48*radius-slope*(leanX*dx+leanZ*dz))/height+(j===0?.18:0),dz).normalize();
        normals.push(n.x,n.y,n.z);
        colors.push(c*(areca?.90:1),c*(areca?1.04:1),c);
        uvs.push(i/sides,seed+height*t/(areca?5.4:2.85));
        if(j>0&&i>0)index.push(v-sides-2,v-1,v, v-sides-2,v,v-sides-1);
      }
    }
    const cap=first+(rows+2)*(sides+1);
    for(let i=1;i<sides-1;i++)index.push(first,first+i,first+i+1, cap,cap+i+1,cap+i);
  }
  function finishPalms(){
    const trunkMat=new THREE.MeshStandardMaterial({map:bark,vertexColors:true,roughness:1});
    trunkMat.name='Weathered palm bark';
    for(const [name,{positions,normals,uvs,colors,index}] of trunks){
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geometry.setIndex(index);
      const mesh=new THREE.Mesh(geometry,trunkMat);mesh.name=name;
      mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
    }
    for(const block of palmBlocks)K.blocker(...block);
  }
  const broadleafBark=new THREE.MeshStandardMaterial({
    map:stainMap(21565,'#5e594b',[[55,'123,118,99',.38,5,19],[46,'53,48,40',.40,4,17]],1,1),
    roughness:1,
  });
  function palm(x, z, height, areca = false, reference = null) {
    z=clearOppositeBuildings(x,z);
    // Keep the inferred grove clear of the outbuilding and its overhanging roof.
    if(!areca && x>-42.4 && x<-31.6 && z>23.7 && z<32.3)x=x<-37?-43.4:-30.8;
    let leanX = range(-1.6, 1.6) * (areca ? .38 : 1), leanZ = range(-1.5, 1.5) * (areca ? .38 : 1);
    let radius = areca ? range(.085, .12) : range(.15, .19);
    // Consume the usual seeded draws before applying a photographed tree profile.
    if(reference){leanX=reference.leanX;leanZ=reference.leanZ;radius=reference.radius;}
    const bankZ=z<refitLine?z+refitShift:z,rootZ=farZ(bankZ,x);
    const ground=bankZ<bankEdge?lift(x,bankZ):x<bankEnd?grade(x,rootZ):0;
    const rootY=ground+(reference?.rootY??0);
    palmStem(areca?'areca trunks':'curved coconut trunks',x,rootY,rootZ,radius,height,leanX,leanZ,areca,reference?.leanStart);
    const top=[x+leanX,rootY+height,rootZ+leanZ], size = (areca ? range(.39, .50) : range(.78, 1.13));
    const frondCount = areca ? 8 : 12, rotation = range(0, Math.PI * 2);
    for (let i = 0; i < frondCount; i++) {
      const spread = plantNoise(x + i, z), inner = i % 4 === 0;
      const yaw = rotation + i / frondCount * Math.PI * 2 + range(-.10, .10) + .3 * (spread - .5);
      const lift = inner ? range(.55, .90) : range(-.24, .25);
      const pitch = inner ? lift : lift - (i % 3 === 0 ? .42 : .07);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((spread - .5) * .46, yaw, pitch, 'YXZ'));
      const length = size * (.80 + .32 * spread) * (inner ? .78 : 1);
      rooted('living palm fronds', frond, materials.palm, [top[0], top[1] + range(-.064, -.006), top[2]],
        [length, size * (areca ? .96 : 1.13), size * (areca ? .75 : .91)], q);
    }
    if (!areca) {
      rooted('Palm crown leaf sheaths',sphere,materials.coconut,[top[0],top[1]-.15,top[2]],[.182,.244,.182]);
      for (let i = 0; i < 5; i++) {
        const a = i * 2.4;
        rooted('coconuts under crowns', sphere, materials.coconut, [top[0] + Math.cos(a) * .24, top[1] - .22 - i * .025, top[2] + Math.sin(a) * .24], [.16, .21, .16]);
      }
      if (random() < .65) {
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rotation + 1, -.8, 'YXZ'));
        rooted('occasional dry hanging fronds', frond, materials.dryPalm, top, [size * .75, size, size * .77], q);
      }
      palmBlocks.push([x, rootZ, radius * 2.2, radius * 2.2, rootY, rootY + 2.1]);
    }
  }
  // Foreground coconut spacing follows the bank paths, preserving lake views.
  for (const p of [[-23,-13,13],[-23.5,-25,16],[-22.9,-35,12],[-23,-43,15],[60,-40,14],[58.8,-27,16,false,{leanX:.3,leanZ:4.4,radius:.19,rootY:.486}],[-14,-48,15],[-3.28,-56.22,17],[13,-48,14],[-20,28,15],[-13,29,17],[0,30,14],[13,28,16],[18,35,15]]) palm(...p);
  // 15.23.35 / 15.23.38 / 15.30.09 show palms between the west-bank track and coping.
  // Place two of the photographed row, away from both stair heads and the shop viewpoint.
  {
    const saved=seed;
    seed=152335;
    palm(-5.79,farZinv(-34.02,-5.79),14.3,false,{leanX:.55,leanZ:.18,radius:.16,rootY:.022});
    palm(-5.76,farZinv(-30.26,-5.76),13,false,{leanX:.70,leanZ:-.23,radius:.17,rootY:.022});
    // 15.22.00 / 15.23.08. Sparse leaning palms rise from the water's
    // side of the path, outside the stair heads and the pavilion access.
    for(const [x,z,h,leanX,leanZ,radius] of [
      [6.38,-36.095,16.4,-.32,1.17,.161],[16.63,-36.081,18.1,.66,1.89,.183],
      [20.14,-36.094,14.8,.53,4.45,.169],[29.58,-36.10,15.1,-1.44,1.15,.17],
      [38.69,-36.11,17.21,-1.9,1.81,.168],
    ])palm(x,farZinv(z),h,false,{leanX,leanZ,radius,leanStart:.76});
    seed=saved;
  }
  for (let i = 0; i < 29; i++) {
    const zone = i % 3;
    palm(zone === 0 ? range(-37, 19) : zone === 1 ? range(-43, 29) : range(-42, -29),
      zone === 0 ? range(33, 59) : zone === 1 ? range(-70, -53) : range(-37, 32), zone === 1 ? range(18, 26) : range(10, 18));
  }
  // Slender areca stems rise through the rear understory in irregular rows.
  for (let row = 0; row < 7; row++) for (let col = 0; col < 13; col++) {
    const x = -26 + col * 3.5 + range(-.6, .6), z = 29 + row * 4.5 + range(-.9, .9);
    palm(x, z, range(8, 14), true);
  }
  // 14.57.50: tall palms stand well above the far-bank houses, with sky between their crowns.
  for (let i = 0; i < 32; i++) palm(range(-38, 30), range(-70, -53), range(12, 20), true);

  function crownGeometry(detail) {
    const geometry = new THREE.IcosahedronGeometry(1, detail);
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      const lobe = detail === 1
        ? 1 + .12 * Math.sin(x * 5 + z * 3) * Math.cos(y * 5 - z * 3) + .07 * Math.sin(z * 9 + y * 5)
        : 1 + .11 * Math.sin(x * 11 + z * 4) * Math.cos(y * 8 - z * 6) + .06 * Math.sin(z * 17 + y * 9);
      positions.setXYZ(i, x * lobe, y * lobe * (.94 + x * .09), z * lobe);
    }
    // The sphere duplicates vertices along UV seams. Average the adjacent
    // faces across those seams so a crown never shades as separate triangles.
    geometry.computeVertexNormals();
    const normals = geometry.attributes.normal, sums = new Map(), keys = [];
    const normal = new THREE.Vector3();
    for (let i = 0; i < positions.count; i++) {
      const key = [positions.getX(i), positions.getY(i), positions.getZ(i)]
        .map(value => Math.round(value * 10000)).join(',');
      keys.push(key);
      if (!sums.has(key)) sums.set(key, new THREE.Vector3());
      sums.get(key).add(normal.fromBufferAttribute(normals, i));
    }
    for (const sum of sums.values()) sum.normalize();
    keys.forEach((key, i) => {
      const sum = sums.get(key);
      normals.setXYZ(i, sum.x, sum.y, sum.z);
    });
    geometry.computeBoundingSphere();
    return geometry;
  }
  // Opaque foliage and open leaf clusters share an atlas and one draw material.
  // All leaf clusters are fixed in 3D to their crown, at different orientations.
  const canopyMaterial = new THREE.MeshStandardMaterial({
    roughness: 1, side: THREE.DoubleSide, alphaTest: .46, vertexColors: true,
  });
  {
    const canvas=document.createElement('canvas');
    canvas.width=512; canvas.height=256;
    const ctx=canvas.getContext('2d');
    let state=53261;
    const leafRandom=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
    function drawLeaf(cx,cy,length,width,angle,color) {
      ctx.save();
      ctx.translate(cx,cy);
      ctx.rotate(angle);
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.moveTo(-length*.46,.1);
      ctx.bezierCurveTo(-length*.23,-width*.88,length*.32,-width*.69,length*.55,-.4);
      ctx.bezierCurveTo(length*.31,width*.62,-length*.23,width*.84,-length*.46,.1);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle='#a2a79d';ctx.fillRect(0,0,256,256);
    for(let i=0;i<2100;i++){
      const x=leafRandom()*256,y=leafRandom()*256,length=2+leafRandom()*7,width=1.3+leafRandom()*3.2;
      const angle=leafRandom()*6.283,value=Math.round(128+leafRandom()*116);
      drawLeaf(x,y,length,width,angle,`rgb(${value-3},${value+3},${value-6})`);
    }
    // Four different leaf bunches. Narrow attached twigs show through the gaps.
    for(let tile=0;tile<4;tile++){
      const ox=256+(tile%2)*128,oy=Math.floor(tile/2)*128;
      ctx.save();
      ctx.translate(ox,oy);
      ctx.strokeStyle='#797e63';
      ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(7,65);ctx.quadraticCurveTo(61,53,117,63);ctx.stroke();
      for(let j=0;j<6;j++){
        const pivot=24+j*13;
        for(const side of [-1,1]){
          const tip=pivot+12+leafRandom()*11,row=64+side*(18+leafRandom()*26)*(1-j*.055);
          ctx.beginPath();ctx.moveTo(pivot,61);ctx.quadraticCurveTo(pivot+4,row,tip,row);ctx.stroke();
          for(let k=0;k<6;k++){
            const t=(k+leafRandom()*.81)/6,px=pivot+(tip-pivot)*t,py=61+(row-61)*t;
            const length=15+leafRandom()*13,width=6+leafRandom()*6,angle=side*(.33+leafRandom()*1.12)+(k%2?-.8:.3);
            const y=Math.round(151+leafRandom()*98);
            drawLeaf(px,py,length,width,angle,`rgb(${y-5},${y+2},${y-11})`);
          }
        }
      }
      for(let j=0;j<18;j++){
        const position=leafRandom(),px=12+position*103,py=64+(leafRandom()-.5)*22;
        const length=13+leafRandom()*13,value=Math.round(160+leafRandom()*54);
        drawLeaf(px,py,length,5+leafRandom()*6,leafRandom()*6.283,`rgb(${value-5},${value+3},${value-9})`);
      }
      ctx.restore();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    canopyMaterial.map=map;
  }

  function naturalCanopyGeometry(kind) {
    const shrub=kind==='shrub',distant=kind==='distant',brush=kind==='brush',open=kind==='open'||brush||shrub;
    const core=new THREE.SphereGeometry(1,distant||open?7:10,distant||open?4:5);
    const point=core.attributes.position,normal=core.attributes.normal,uv=core.attributes.uv;
    const positions=[],normals=[],colors=[],uvs=[],indices=Array.from(core.index.array);
    const spread=distant?.93:brush?.53:shrub?.49:open?.64:.83;
    for(let i=0;i<point.count;i++){
      const x=point.getX(i),y=point.getY(i),z=point.getZ(i);
      const lobe=spread+.15*Math.sin(x*5.5+z*3.1)*Math.cos(y*3.5-z*4.7)+.098*Math.cos(x*8.2-y*3.7+z*5.1);
      const insideY=y*lobe*(distant?1.07:shrub?.86:.91);
      positions.push(x*lobe+.055*y,insideY,z*lobe);
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      const tone=.78+.22*THREE.MathUtils.smoothstep(y,-.85,.92)+.055*plantNoise(x+y,z);
      colors.push(tone*.98,tone,tone*.97);
      uvs.push(.014+uv.getX(i)*.455,.018+uv.getY(i)*.964);
    }
    // Leaf bunches start inside the opaque crown and continue out beyond it.
    // The crease keeps the silhouette and lighting varied from all sides.
    const count=distant?9:shrub?(mobile?24:40):brush?(mobile?31:48):open?26:24;
    for(let i=0;i<count;i++){
      const angle=2.399963*i+(shrub?.9:.15),jitter=plantNoise(i,shrub?91:brush?61:38);
      const height=(.94-(i+.5)*1.61/count)+(jitter-.5)*.15;
      const horizontal=Math.sqrt(Math.max(0,1-height*height));
      const axis=new THREE.Vector3(Math.cos(angle)*horizontal,height,Math.sin(angle)*horizontal);
      const tangent=new THREE.Vector3(-Math.sin(angle),.42*Math.sin(i*2.6),Math.cos(angle)).normalize();
      const bend=new THREE.Vector3().crossVectors(axis,tangent).normalize();
      const root=axis.clone().multiplyScalar(open?.22+.22*jitter:.43+.09*jitter);
      root.y*=shrub?.69:.91;
      const edge=axis.clone().multiplyScalar(open?.62+jitter*.12:.54+jitter*.10);
      const width=(brush?.21:shrub?.24:open?.27:.29)+jitter*.19;
      const base=positions.length/3,tile=i%4;
      for(const [along,across,fold,u,v] of [[0,-.34,0,0,0],[1,-1,0,1,0],[1,1,0,1,1],[0,.34,0,0,1],[.56,0,.10,.56,.5]]){
        const p=root.clone().addScaledVector(edge,along).addScaledVector(tangent,width*across).addScaledVector(bend,fold);
        p.y*=shrub?.91:1;
        positions.push(p.x,p.y,p.z);
        // Shade the crease as two sides of a spray. Adjacent bunches have
        // different elevations, so the outside does not read as one sphere.
        const n=bend.clone().multiplyScalar(.70).addScaledVector(axis,.45+fold).addScaledVector(tangent,.35*across).normalize();
        normals.push(n.x,n.y,n.z);
        const tone=.86+.17*height+.24*jitter+.15*along;
        colors.push(tone*.99,tone,tone*.975);
        uvs.push(.503+tile%2*.25+.007+u*.232,.50-(tile>=2?.50:0)+.012+v*.474);
      }
      indices.push(base,base+1,base+4,base+1,base+2,base+4,base+2,base+3,base+4,base+3,base,base+4);
    }
    core.dispose();
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(indices);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  }
  function denseCanopyGeometry(source) {
    const geometry=source.clone(),p=geometry.attributes.position,uv=geometry.attributes.uv,colors=[];
    for(let i=0;i<p.count;i++){
      uv.setXY(i,.014+uv.getX(i)*.455,.018+uv.getY(i)*.964);
      const tone=.77+.22*THREE.MathUtils.smoothstep(p.getY(i),-.88,.95);
      colors.push(tone,tone,tone*.98);
    }
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    return geometry;
  }
  const treeCanopy=naturalCanopyGeometry('tree');
  const shrubCanopy=naturalCanopyGeometry('shrub');
  const distantCanopy=naturalCanopyGeometry('distant');
  const openTreeCanopy=naturalCanopyGeometry('open');
  const brush=naturalCanopyGeometry('brush');
  const leafPalette = ['#294c2b', '#365a30', '#41622f', '#4b6937', '#31563a'];
  const foliageColor = () => new THREE.Color(leafPalette[Math.floor(random() * leafPalette.length)]).multiplyScalar(range(.9, 1.13));
  const sprayMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide });
  const branchWood=new THREE.CylinderGeometry(.32,.53,1,7);
  function broadleaf(x, z, h, radius, roadside = false, canopy = treeCanopy) {
    const lean = range(-1.1, 1.1), count = 8 + Math.floor(random() * 5);
    const trunkTop=[x+lean*.37+.22,h*.82,z+.13*Math.sin(x+z)];
    segment(roadside?'Roadside trunk taper':'distant broadleaf trunks',broadleafBark,
      [x,.005,z],trunkTop,.38,.20,branchWood);
    for(let j=0;j<count;j++){
      const a=j*2.4+range(-.4,.4),outer=j>3,s=outer?range(.26,.55):range(.57,.92);
      const distance=radius*(outer?range(.65,.99):range(.08,.45));
      const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(range(-.5,.5),a,range(-.4,.4)));
      const cx=x+lean+Math.cos(a)*distance,cy=h+range(-radius*.34,radius*.35),cz=z+Math.sin(a)*distance;
      const wide=radius*s,high=wide*range(.66,1.23)*(roadside?.80:1),deep=wide*range(.68,1.14);
      const tint=foliageColor();
      if(outer){
        const y=h*(.53+(j%4)*.065),t=y/trunkTop[1];
        const u=[THREE.MathUtils.lerp(x,trunkTop[0],t),y,THREE.MathUtils.lerp(z,trunkTop[2],t)];
        const tip=[cx,cy-high*.34,cz];
        const joint=[THREE.MathUtils.lerp(u[0],cx,.49),THREE.MathUtils.lerp(y,tip[1],.66),THREE.MathUtils.lerp(u[2],cz,.49)];
        const width=Math.min(.14,radius*.026);
        segment('Broadleaf trunk fork limbs',broadleafBark,u,joint,width,width*.67,branchWood);
        segment('Broadleaf trunk fork limbs',broadleafBark,joint,tip,width*.67,width*.34,branchWood);
        // The old detached sprays are superseded by attached leaf bunches.
        // Consume their draws so this tree and its neighbours keep their positions.
        for(let k=0;k<7;k++)for(let n=0;n<8;n++)random();
      }
      const name=canopy===treeCanopy?'layered broadleaf canopies':'Open small broadleaf canopies';
      instance(name,canopy,canopyMaterial,[cx,cy,cz],[wide,high,deep],q,tint);
    }
  }
  for (let i = 0; i < 14; i++) broadleaf(-49 + i * 7.7 + range(-2.3, 2.3), 65 + range(-4, 14), range(8.5, 18), range(3.7, 7.1));
  for (let i = 0; i < 11; i++) broadleaf(-47 + i * 10 + range(-3, 3), -77 - range(-4, 11), range(8, 17), range(3.4, 6.8));
  for (let i = 0; i < 8; i++) broadleaf(-48 - range(-2, 9), -49 + i * 13 + range(-3, 3), range(8, 17.5), range(3.7, 6.7));
  const shrubSun=new THREE.Color('#687c55');
  function shrub(x, z, size, vergeY = null) {
    z=clearOppositeBuildings(x,z);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(range(-.3, .3), range(0, 6.28), range(-.3, .3)));
    const scale = [size, size * range(.55, .9), size * range(.7, 1.15)], tint = foliageColor().multiplyScalar(range(1, 1.13)).lerp(shrubSun,.29).multiplyScalar(1.14);
    // Nothing grows inside the temple complex, wherever it is placed (same random draws either way).
    {const m = size * 1.2; if (x > 20.5 - m && x < 58.5 + m && z > (K.templeShiftZ || 0) - m && z < 46.2 + (K.templeShiftZ || 0) + m) return;}
    // Nor in the house's clock-side room, which stands out east of the east passage.
    if (x > 7.5 && x < 11.9 + size && z > 8.2 - size && z < 12.8 + size) return;
    // Nor on the straight asphalt of the lane.
    if (x > -40 && x < 20 && Math.abs(z + 5) < 2.1 + size * .5) return;
    if(z< -45.5&&z> -50&&x> -4.8&&x<50&&onBankPath(x,farZ(z+refitShift),.34+.69*size))return;
    if (vergeY !== null) {
      instance('Rising lane low leafy shrubs', shrubCanopy, canopyMaterial,
        [x, vergeY + size*.20, z], [scale[0]*.76, scale[1]*.63, scale[2]*.84], q, tint.clone().multiplyScalar(.83));
      instance('Rising lane low leafy shrubs', shrubCanopy, canopyMaterial,
        [x+size*.32, vergeY+size*.15, z-size*.28], [scale[0]*.53, scale[1]*.51, scale[2]*.64], q, tint);
      return;
    }
    instance('varied understory shrub clusters',shrubCanopy,canopyMaterial,[x,.33*size,z],scale,q,tint);
  }
  for (let i = 0; i < 220; i++) {
    const zone = i % 4;
    shrub(zone === 0 ? range(-27, 19) : zone === 1 ? range(-39, 25) : zone === 2 ? range(-37, -24.8) : range(62, 75),
      zone === 0 ? range(27, 63) : zone === 1 ? range(-70, -48.1) : zone === 2 ? range(-46, 24) : range(4, 60), range(.42, 1.28));
  }
  // 15.22.00 / 15.23.08 / 15.25.49: dense weeds and shrubs fill the ground behind the far-bank
  // footpath, up to the houses (lifted onto the far-bank terrace below). Authored 6 m out:
  // the satellite-refit pass below brings everything past z -41.5 that much nearer.
  const weedSeed = seed;
  for (let i = 0; i < 140; i++) {
    const x = i % 4 ? range(-4.6, 49.6) : range(-21, -5), z = range(-53.8, -46.9);
    if (x > -19.4 && x < -16.4 || x > -17.6 && x < -6.4 && z < -50.4) continue;
    shrub(x, z, range(.45, 1.15));
  }
  seed = weedSeed;
  // Small tufts on the wild edges, kept away from the walking paths.
  const grassPositions=[],grassIndices=[],grassColors=[];
  for(let i=0;i<(mobile?9:14);i++){
    const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a);
    const h=.20+.29*plantNoise(i,21),reach=.17+.19*plantNoise(87,i);
    const green=new THREE.Color(i%7===2?'#948a50':i%2?'#617537':'#536440');
    for(let j=0;j<4;j++){
      const t=j/3,r=.035+reach*t**1.48,w=(.006+.011*plantNoise(i,17))*(1-t*t);
      const y=j===0?-.06:h*(1.60*t-.63*t*t)-reach*t**4*.59;
      const light=.45+.62*t,k=grassPositions.length/3;
      for(const side of j===3?[0]:[-1,1]){
        grassPositions.push(dx*r-side*dz*w,y,dz*r+side*dx*w);
        grassColors.push(light*green.r,light*green.g,light*green.b);
      }
      if(j>0)grassIndices.push(k-2,k-1,k);
      if(j===1||j===2)grassIndices.push(k-1,k+1,k);
    }
  }
  const grassTufts=new THREE.MeshStandardMaterial({roughness:1,side:THREE.DoubleSide,vertexColors:true});
  const grassGeometry=new THREE.BufferGeometry();
  grassGeometry.setAttribute('position',new THREE.Float32BufferAttribute(grassPositions,3));
  grassGeometry.setAttribute('color',new THREE.Float32BufferAttribute(grassColors,3));
  grassGeometry.setIndex(grassIndices);grassGeometry.computeVertexNormals();
  const sampledPavement=group.getObjectByName('Narrow asphalt lane curving away from the temple');
  const downLane=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,8);
  function laneSurface(x,z,meshes) {
    downLane.ray.origin.set(x,4,z);
    return downLane.intersectObjects(meshes,false)[0];
  }
  for (let i = 0; i < 650; i++) {
    const x = i % 2 ? range(-38, -22) : range(-30, 28), z = i % 2 ? range(-47, 23) : range(-68, -47.1), s = range(.55, 1.3);
    const turn=new THREE.Quaternion().setFromAxisAngle(up,range(0,6.28));
    if(i%2&&z>-8&&z<-2&&[[0,0],[.26,0],[-.26,0],[0,.26],[0,-.26]].some(([dx,dz])=>laneSurface(x+dx,z+dz,[sampledPavement])))continue;
    if(clearOppositeBuildings(x,z)===z)instance('grass and weeds along wild banks',grassGeometry,grassTufts,[x,.025,z],[s,s,s],turn);
  }
  const tuftSeed = seed;
  for (let i = 0; i < 700; i++) {
    const x = i % 4 ? range(-4.8, 49.8) : range(-21, -5), z = range(-55, -45.6), s = range(.6, 1.25);
    if (x > -19.2 && x < -16.6 || x > -17.4 && x < -6.6 && z < -50.6) continue;
    const height=s*range(.9,1.3),q=new THREE.Quaternion().setFromAxisAngle(up,range(0,6.28));
    if(x> -4.8&&x<50&&onBankPath(x,farZ(z+refitShift),.35))continue;
    if(clearOppositeBuildings(x,z)===z)instance('grass and weeds along wild banks',grassGeometry,grassTufts,[x,.025,z],[s,height,s],q);
  }
  seed = tuftSeed;
  // 15.25.49: weeds, not bare laterite, between the hall and the tank path, beside its approach.
  // 15.30.09: the weedy ground is rough and mixed, darker and lighter clumps with dry patches, not one flat olive.
  const weedyGround=verge.clone();
  weedyGround.name='weedy ground';weedyGround.color.set('#dde1d6');
  for (const [a, b] of [[-21, -19.2], [-16.6, -9.9]])
    box('Opposite bank weedy ground before the hall', (a + b) / 2, .012, -42.45, b - a, .02, 4.7, weedyGround);
  // 15.25.49 / 15.30.09: west of the tank a dirt path follows the bank wall; weeds and
  // shrubs fill the ground beyond it.
  // The newer 15.25.49 owner note calls for a vehicle-sized mud road. Keep its lake
  // edge fixed; clear the grass westward for the explicit 2.6 +/- .2 m ribbon below.
  box('West bank weedy ground beyond the path', -14.25, .009, -24.4, 9.5, .02, 26.8, weedyGround);
  box('West bank weedy verge beside the wall', -6.18, .009, -24.4, 2.24, .02, 26.8, weedyGround);
  const westSeed = seed;
  for (let i = 0; i < 60; i++) shrub(range(-18.6, -12.8), range(-37, -12), range(.5, 1.25)); // off the track beside the west bank (15.26.49)
  for (let i = 0; i < 260; i++) {
    const s = range(.6, 1.25);
    instance('grass and weeds along wild banks', grassGeometry, grassTufts, [range(-18.8, -10.7), .022, range(-37.5, -11.5)], [s*.72, s * range(.52, .84), s*.72], new THREE.Quaternion().setFromAxisAngle(up, range(0, 6.28)));
  }
  seed = westSeed;

  // A few quiet white service houses frame the site beyond the main buildings.
  function ancillary(name, x, z, w, d, h) {
    box(`${name} stone plinth`, x, .10, z, w + .35, .2, d + .35, materials.basalt, true);
    box(`${name} whitewashed walls`, x, h / 2 + .2, z, w, h, d, 'plaster', true);
    box(`${name} weathered low skirting`, x, .36, z, w + .015, .30, d + .015, materials.mortar);
    K.hipRoof(group, `${name} brown tiled roof`, x, z, w + 1.25, d + 1.30, h + .28, 1.2, darkTile);
    box(`${name} dark doorway`, x - w * .18, 1.1, z - d / 2 - .022, .92, 1.86, .06, 'wood');
    for (const side of [-1, 1]) {
      const wx = x + side * w * .32;
      box(`${name} timber window`, wx, 1.66, z - d / 2 - .03, .93, 1.02, .055, 'wood');
      for (let j = 0; j < 4; j++) blockBatch('ancillary window horizontal slats', materials.mortar, wx, 1.27 + j * .23, z - d / 2 - .065, .85, .032, .025);
    }
  }
  ancillary('western grove outbuilding', -37, 28, 8.8, 6.8, 2.75);
  // 15.30.09/06/02: opposite-bank hall, low white house and the pink/tiled
  // houses form one continuous view from the same upstairs balcony position.
  const oppositeWhite=K.M.plaster.clone();oppositeWhite.color.set('#e9e7de');
  const ow=(n,x,y,z,w,h,d,m=oppositeWhite,solid=false)=>box('Opposite bank '+n,x,y,z,w,h,d,m,solid);
  // 15.30.09 and 15.11.58 show three pairs of dark windows under the
  // projecting rail. The pale strip below them is continuous whitewash.
  const hallWash=K.weatheredMap(153009,(u,v,n,g)=>{
    const h=(1-v)*7.58;
    const wash=n(7,5)+.52*n(18,13)+.39*n(49,37);
    const streak=n(77,7)+.71*n(146,8)+.44*n(238,17);
    const runoff=(1-smooth(h+.21*streak,.04,.99))+
      .52*(1-smooth(Math.abs(h-3.43+.14*streak),.01,.61))+
      .44*(1-smooth(Math.abs(u-.5),.062,.129))*smooth(h,3.3,4.9);
    const y=218+6*wash+3*streak+7*g-(37+14*streak)*runoff;
    return [y+2,y,y-3-4*runoff];
  });
  hallWash.repeat.set(2/9.3,2/7.58);hallWash.offset.set(.5,.5);
  const fadedLime=new THREE.MeshStandardMaterial({map:hallWash,roughness:1});
  fadedLime.name='Hall streaked whitewash';
  const hallTrim=bankFinish('Hall weathered concrete trim',.44,K.weatheredMap(153010,(_u,_v,n,g)=>{
    const grit=n(39,68)+.55*n(87,174)+.32*n(239);
    const y=189+12*grit+9*g-35*smooth(n(11,4)+.55*n(43,10)+.4*grit,.48,1.3);
    return [y+3,y,y-4];
  },256,256));
  const hallDark=new THREE.MeshStandardMaterial({color:'#252427',roughness:.78});
  const iron=new THREE.MeshStandardMaterial({color:'#544942',metalness:.18,roughness:.77});
  ow('hall foundation',-12,.18,-60.1,9.5,.36,18.4,materials.mortar,true);
  // A narrow ledge in front of the upper wall lets both recorded balcony
  // views look out over the bank. Its depth is inferred from the cameras.
  const recess=.94;
  ow('hall white body',-12,1.98,-60.1,9.3,3.24,18,fadedLime,true);
  ow('hall upper white wall',-12,5.77,-60.1-recess/2,9.3,4.34,18-recess,fadedLime,true);
  for(const [x,w] of [[-14.33,1.15],[-11.18,1.63],[-8.60,1.08]]){
    ow('hall ground window',x,1.97,-51.08,w,.97,.056,hallDark);
    for(const j of [-1,0,1])ow('hall ground window mullion',x+j*w/2,1.97,-51.03,.043,1.02,.14,hallTrim);
    for(const y of [1.464,2.476])ow('hall ground window reveal',x,y,-51.043,w+.09,.056,.154,hallTrim);
  }
  ow('hall pale framed notice',-12.77,2.02,-51.065,1.19,.65,.084,iron);
  ow('hall notice behind glass',-12.77,2.02,-51.019,1.11,.56,.013,oppositeWhite);
  ow('hall small wall plate',-7.82,2.10,-51.07,.42,.36,.068,'wood');
  ow('hall ground white canopy',-12,2.57,-50.67,10.0,.14,1.22,hallTrim);
  ow('hall upper balcony slab',-11.8,3.60,-51.095,9.74,.17,1.89,hallTrim);
  for(const x of [-13.99,-10.10]){
    ow('hall upper window dark inset',x,5.43,-51.076-recess,1.81,1.60,.058,hallDark);
    for(const xx of [x-.943,x+.943])ow('hall upper window pale jamb',xx,5.43,-51.03-recess,.093,1.72,.16,hallTrim);
    for(const y of [4.59,6.27])ow('hall upper window pale sill',x,y,-51.01-recess,2.0,.093,.21,hallTrim);
    for(let j=-8;j<=8;j++)ow('hall upper iron window bars',x+j*.104,5.43,-51.002-recess,.021,1.64,.025,iron);
    for(const y of [4.91,5.17,5.44,5.71,5.98])ow('hall upper window grille rail',x,y,-50.981-recess,1.81,.022,.024,iron);
  }
  // The gable is a plastered wall all the way up. Only the two slopes
  // carry sheet roofing, leaving the pale emblem in the same wall plane.
  const hallGable=new THREE.Shape();
  hallGable.moveTo(-4.65,7.94);hallGable.lineTo(0,9.54);hallGable.lineTo(4.65,7.94);hallGable.closePath();
  const peak=new THREE.Mesh(new THREE.ExtrudeGeometry(hallGable,{depth:18-recess,bevelEnabled:false}),oppositeWhite);
  peak.name='Opposite bank hall white front gable';peak.position.set(-12,0,-69.1);group.add(peak);
  const hallRoof=new THREE.Group();hallRoof.name='Opposite bank hall shallow gray roof';
  group.add(hallRoof);K.roofs.push(hallRoof);
  for(const side of [-1,1]){
    const x=-12+side*5.06;
    K.beam(hallRoof,'Hall roof sheet',[x,7.855,-60.1],[-12,9.60,-60.1],.133,materials.roofConcrete,18.84);
    K.beam(hallRoof,'Hall sloping bargeboard',[x,7.83,-50.71],[-12,9.575,-50.71],.30,hallTrim,.184);
  }
  K.box(hallRoof,'Hall ridge capping',-12,9.617,-60.1,.22,.16,18.84,hallTrim);
  for(const y of [2.66,3.15])ow('hall lower balcony white rail',-12,y,-50.15,9.9,.11,.15,hallTrim);
  // The three-dimensional balusters sit in the same frame as the rail.
  const turned=new THREE.LatheGeometry([[.049,-.192],[.046,-.14],[.073,-.061],[.07,.001],[.041,.112],[.063,.16],[.063,.192]].map(p=>new THREE.Vector2(...p)),8);
  for(let i=-26;i<=26;i++){
    instance('Opposite bank hall balcony balusters',turned,hallTrim,[-12+i*.186,2.905,-50.15],[1,1,1]);
  }
  for(const side of [-1,1]){
    ow('hall rail end block',-12+side*4.94,2.91,-50.16,.153,.60,.22,hallTrim);
    ow('hall rail return',-12+side*4.94,2.91,-50.664,.153,.60,.92,hallTrim);
  }
  ow('hall red awning fascia',-12,2.553,-50.06,9.98,.08,.051,'red');
  // The lettering comes from the approved flat sign. Its surround,
  // cap and the spindle shadows are modelled at their actual depths.
  const hallPrint=new THREE.TextureLoader().load('./assets/house-upper-ahead.jpg');
  hallPrint.colorSpace=THREE.SRGBColorSpace;hallPrint.anisotropy=4;
  const ink=new THREE.MeshStandardMaterial({map:hallPrint,roughness:1});
  function hallPhoto(n,x,y,z,w,h,[x0,y0,x1,y1]){
    const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(x0+(x1-x0)*uv.getX(i))/2048,1-(y1-(y1-y0)*uv.getY(i))/1536);
    }
    const panel=new THREE.Mesh(geo,ink);panel.name=n;panel.position.set(x,y,z);group.add(panel);
  }
  const arch=new THREE.Shape();
  arch.moveTo(-1.61,0);arch.lineTo(-1.61,.70);
  arch.quadraticCurveTo(0,1.22,1.61,.70);arch.lineTo(1.61,0);arch.closePath();
  const backing=new THREE.Mesh(new THREE.ExtrudeGeometry(arch,{depth:.095,bevelEnabled:false}),hallTrim);
  backing.name='Opposite bank hall arched sign backing';backing.position.set(-12,2.54,-50.083);group.add(backing);
  hallPhoto('Opposite bank hall original sign',-12,2.936,-49.985,2.29,.687,[492,654,621,694]);
  // Rounded, shallow plaster relief under the peak. Its shadow belongs
  // on the gable itself, without the rectangular patch of photographed sky.
  const plasterLine=points=>{
    const path=new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,0)));
    const curve=new THREE.Mesh(new THREE.TubeGeometry(path,points.length*4,.041,7,false),oppositeWhite);
    curve.name='Opposite bank hall plaster relief';curve.position.set(-12,8.09,-51.088-recess);
    group.add(curve);
  };
  plasterLine([[-.54,.17],[-.47,.31],[-.29,.35],[-.16,.28],[-.16,.13],[-.31,.01],[-.21,.04],[-.057,-.025],[-.064,-.266],[-.235,-.447],[-.47,-.421],[-.61,-.24],[-.537,-.148],[-.32,-.238]]);
  plasterLine([[-.067,-.095],[.093,-.065],[.289,.134],[.47,.103],[.55,-.08],[.502,-.294],[.369,-.372],[.26,-.227],[.297,-.083]]);
  plasterLine([[-.038,.43],[.137,.303],[.316,.29],[.493,.416]]);
  plasterLine([[.202,.495],[.231,.535],[.27,.501],[.242,.463],[.202,.495]]);
  ow('hall side gallery slab',-17.18,3.60,-54.32,1.06,.17,8.48,hallTrim);
  ow('hall left balcony side parapet',-17.62,4.08,-54.4,.17,.80,8.3,hallTrim);
  ow('hall balcony end parapet',-17.18,4.08,-50.16,1.06,.80,.17,hallTrim);
  // 15.11.58 / 15.30.09 (photo review): the hall is as tall as it is wide and runs far back under one
  // grey sheet roof; its east flank is a grey concrete frame, each upper bay a window under red brick lattice.
  {const frame=new THREE.MeshStandardMaterial({color:'#9b9b95',roughness:.95}),lattice=new THREE.MeshStandardMaterial({color:'#a0513a',roughness:.97});
   ow('hall flank grey upper frame',-7.325,5.80,-60.58,.065,4.26,17.0,frame);
   for(let i=0;i<7;i++)ow('hall flank grey post',-7.29,5.80,-52.2-i*2.78,.10,4.26,.25,frame);
   for(let i=0;i<6;i++){const zb=-53.59-i*2.78;
     ow('hall flank window',-7.282,5.2,zb,.05,1.3,.94,hallDark);
     ow('hall flank window sill',-7.23,4.53,zb,.164,.092,1.09,hallTrim);
     for(let j=-3;j<=3;j++)ow('hall flank window bars',-7.248,5.2,zb+.117*j,.024,1.28,.022,iron);
     ow('hall flank lattice recess',-7.287,7.11,zb,.04,1.01,2.39,materials.darkSoil);
     for(let j=0;j<=4;j++)ow('hall flank lattice course',-7.24,6.60+j*.25,zb,.107,.103,2.46,lattice);
     for(let j=0;j<4;j++)for(let k=-4;k<=4;k++){
       blockBatch('Opposite bank hall lattice brick',lattice,-7.24,6.725+j*.25,zb+k*.25+(j%2-.5)*.125,.10,.15,.125);
     }
   }}
  // 15.30.09 and 15.11.58. The low house has a weathered concrete brow,
  // an open return porch and a covered window between two brown shutters.
  const lime=bankFinish('Opposite houses chalky limewash',.21,K.weatheredMap(153011,(_u,_v,n,g)=>{
    const patch=n(6,5)+.58*n(17,12)+.27*n(70,48);
    const mark=n(66,6)+.64*n(147,12)+.42*n(233,33);
    const y=222+9*patch+7*g-21*smooth(.87*patch+mark,.91,2.18);
    return [y+3,y+1,y-4];
  },384,384));
  const concrete=bankFinish('Moss on concrete eaves',.57,K.weatheredMap(153012,(_u,_v,n,g)=>{
    const plant=smooth(n(6,7)+.49*n(27)+.36*n(92)+.23*g,-.31,1.07);
    const y=127+15*n(81,13)+21*g-59*plant;
    return [y+6,y+3+8*plant,y-3-19*plant];
  },256,256));
  const lateriteBlock=bankFinish('Exposed laterite masonry',.48,K.weatheredMap(153013,(u,v,n,g)=>{
    const grain=n(65)+.6*n(187)+g;
    const row=v*10+.014*grain,block=u*5+(Math.floor(row)%2)*.5+.012*grain;
    const joint=Math.min(Math.abs(row-Math.round(row)),2*Math.abs(block-Math.round(block)));
    const grout=1-smooth(joint,.005,.064);
    const y=79+14*grain+12*n(8)+19*grout;
    return [y+48-34*grout,y,y-21+13*grout];
  },384,384));
  const shutter=new THREE.MeshStandardMaterial({color:'#644849',map:lime.map,roughness:.87});
  const louvre=new THREE.MeshStandardMaterial({color:'#906c60',map:lime.map,roughness:.9});
  const tankPlastic=new THREE.MeshStandardMaterial({color:'#24252a',roughness:.66});
  const low=(n,...args)=>ow('low house '+n,...args);
  low('body',6,1.73,-55.4,11.5,2.96,6.0,lime,true);
  low('worn plinth',6,.17,-55.4,11.59,.42,6.09,hallTrim);
  K.roofs.push(low('flat roof',6,3.28,-55.4,12.0,.20,6.5,concrete));
  low('concrete drip edge',6,3.187,-52.16,12.04,.053,.077,hallTrim);
  low('drain outlet',6.06,3.265,-52.118,.27,.127,.098,hallDark);
  const tank=(n,y,r,h)=>K.cylinder(group,'Opposite bank low house '+n,10.9,y,-56.2,r,r,h,tankPlastic,24);
  tank('black water tank',3.93,.5,1.1);
  for(let i=0;i<5;i++)tank('tank reinforcing rib',3.48+i*.213,.519,.058);
  tank('tank lid',4.508,.336,.096);
  low('laterite end room',13.75,1.38,-55.4,4.0,2.84,5.0,lateriteBlock,true);
  K.roofs.push(low('end room slab',13.75,2.865,-55.4,4.3,.15,5.4,concrete));
  for(const x of [2.0,6.0,10.0]){
    low('window reveal',x,1.90,-52.385,1.025,1.35,.046,hallDark);
    for(const y of [1.222,2.585])low('window lintel and sill',x,y,-52.332,1.17,.082,.188,hallTrim);
    low('window rain shade',x,2.657,-52.161,1.49,.081,.607,lime).rotation.x=.087;
    for(const side of [-1,1]){
      low('window shade bracket',x+side*.557,2.48,-52.268,.134,.27,.32,lime);
      low('window shade corbel',x+side*.557,2.29,-52.32,.106,.19,.19,hallTrim);
      if(x!==6){
        low('brown shutter',x+.254*side,1.90,-52.35,.47,1.27,.056,shutter);
        for(let j=0;j<12;j++)low('shutter slat',x+.254*side,1.33+j*.103,-52.304,.409,.073,.047,louvre).rotation.x=.32;
      }
    }
    if(x===6)low('covered window',x,1.916,-52.351,.997,1.289,.051,lime);
  }
  low('porch slab',-.54,.002,-55.0,1.94,.446,5.4,materials.path);K.surface(-.54,-55,1.94,5.4,.225);
  low('porch red floor',-.622,.225,-55.0,1.754,.019,5.39,'red');
  for(const z of [-52.65,-56.9]){
    low('slender porch column',-1.06,1.535,z,.18,2.66,.18,lime,true);
    low('porch column foot',-1.06,.398,z,.225,.35,.225,hallTrim);
    low('porch column capital',-1.06,2.719,z,.284,.29,.284,hallTrim);
  }
  K.roofs.push(low('porch canopy',-.73,2.93,-55,2.25,.16,5.8,concrete));
  low('porch fascia',-.73,2.82,-52.187,2.237,.17,.146,hallTrim);
  low('porch door recess',.229,1.337,-54.29,.063,2.228,1.166,hallDark);
  for(const side of [-1,1]){
    low('porch timber jamb',.181,1.344,-54.29+.557*side,.157,2.245,.09,'wood');
    low('porch door leaf',.186,1.318,-54.29+.256*side,.047,2.147,.493,shutter);
    for(const y of [.83,1.849])low('porch fielded timber panel',.156,y,-54.29+.256*side,.037,.799,.37,'wood');
  }
  low('porch header',.18,2.49,-54.29,.16,.142,1.35,'wood');
  low('porch window',.218,1.74,-56.39,.078,1.10,.88,hallDark);
  for(let i=-3;i<=3;i++)low('porch window bars',.154,1.74,-56.39+.115*i,.061,1.13,.023,iron);
  // Fit the hems to a single sagging cord stretched between two stakes.
  {
    const drop=x=>1.03+.16*((x-6)/2.35)**2,z=-50.95;
    for(const x of [3.65,8.35]){
      low('line stake',x,.62,z,.055,1.31,.062,'wood',true);
      low('line tie',x,drop(x),z,.069,.055,.074,louvre);
    }
    const bow=new THREE.QuadraticBezierCurve3(new THREE.Vector3(3.65,drop(3.65),z),new THREE.Vector3(6,.87,z),new THREE.Vector3(8.35,drop(8.35),z));
    const cord=new THREE.Mesh(new THREE.TubeGeometry(bow,25,.008,5,false),iron);
    cord.name='Opposite bank low house laundry line';group.add(cord);
    for(const [x,w,h,tint] of [[4.93,1.02,.55,'#55565f'],[6.06,.81,.49,'#5bbec1'],[7.07,.92,.57,'#596779']]){
      const cloth=new THREE.PlaneGeometry(w,1,24,10),p=cloth.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i),row=Math.floor(i/25),t=Math.max(0,(row-2)/8);
        const ripple=Math.sin(32*u+2*x+t)+.47*Math.cos(53*u+7*x-2*t);
        const y=drop(x+u)+(row===0?-.14:row===1?.017:-t*(h+.019*ripple+.064*u));
        const depth=row===0?-.044:row===1?0:.016+t*(.034*ripple+.04*u+.035*t);
        p.setXYZ(i,u,y,depth);
      }
      cloth.computeVertexNormals();
      const drape=new THREE.Mesh(cloth,new THREE.MeshStandardMaterial({color:tint,map:lime.map,side:THREE.DoubleSide,roughness:1}));
      drape.name='Opposite bank low house hanging cloth';drape.position.set(x,0,z);group.add(drape);
    }
  }
  // 14.58.26 / 15.30.02 / 15.23.08. The high pink and pale houses
  // continue down to the terrace behind the one-storey front rooms.
  // Rear footprints and the depth under the front awnings are inferred.
  const rose=lime.clone();rose.name='Faded rose limewash';rose.color.set('#ff91b2');
  const pale=lime.clone();pale.name='Blush limewash';pale.color.set('#fff3ed');
  const blueGrey=new THREE.MeshStandardMaterial({color:'#506c77',roughness:.77});
  const fadedBlue=new THREE.MeshStandardMaterial({color:'#638ca1',roughness:.91,map:lime.map});
  function tiledCap(n,x,z,w,d,eave,rise){
    K.hipRoof(group,'Opposite bank '+n,x,z,w,d,eave,rise,darkTile);
    // Soffit closes the thin line of sky between the wall head and fascia.
    K.roofs.push(ow(n+' timber soffit',x,eave-.095,z,w-.062,.103,d-.062,'wood'));
  }
  function narrowWindow(n,x,y,z,w,h,frame){
    ow(n,x,y,z+.019,w,h,.059,hallDark);
    for(const side of [-1,0,1])ow(n+' stile',x+side*w/2,y,z+.065,.047,h+.054,.081,frame);
    for(const side of [-1,1])ow(n+' rail',x,y+side*h/2,z+.055,w+.10,.057,.119,frame);
    for(let j=-3;j<=3;j++)ow(n+' bar',x,y+j*h/8,z+.057,w,.018,.023,iron);
  }
  const pink=(n,...args)=>ow('pink house '+n,...args);
  pink('upper block',25,3.02,-62.3,6,6.11,5,rose,true);
  pink('plinth',25,.14,-62.3,6.09,.329,5.045,concrete);
  pink('blue lower band',25,2.42,-62.303,6.083,.37,5.065,fadedBlue);
  pink('pale band edging',25,2.639,-62.3,6.12,.07,5.09,lime);
  tiledCap('pink house tiled cap',25,-62.3,6.8,5.8,6.14,.82);
  narrowWindow('pink house small upper window',25.1,5.23,-59.8,.90,.65,louvre);
  narrowWindow('pink house stair window',23.08,4.13,-59.8,1.044,.72,shutter);
  pink('window shade',23.08,4.61,-59.53,1.357,.081,.62,rose).rotation.x=.12;
  for(const x of [22.23,24.22,27.83]){
    pink('wall pilaster',x,4.355,-59.771,.128,3.397,.096,rose);
    pink('cornice',x,5.986,-59.736,.212,.129,.16,pale);
  }
  pink('side doorway',21.991,1.19,-61.16,.043,2.20,1.07,'wood');
  for(const z of [-61.99,-63.84]){
    pink('side window',21.986,4.31,z,.058,1.09,.86,shutter);
    pink('side shade',21.82,4.965,z,.461,.09,1.11,rose);
    for(let i=-3;i<=3;i++)pink('side window grille',21.946,4.31,z+i*.107,.022,1.085,.026,iron);
  }
  // A low shop-like return with a deeply stained parapet and sheet awning.
  // It stands forward of the pink house, with its own posts and lintel.
  pink('low white rooms',28.92,1.388,-58.906,8.66,2.847,1.82,lime,true);
  pink('east return',30.625,1.373,-61.677,5.25,2.822,3.764,lime,true);
  pink('front return',31.708,1.373,-57.616,3.08,2.82,.764,lime,true);
  K.roofs.push(pink('front slab',28.92,2.83,-58.476,9.03,.179,2.918,hallTrim));
  K.roofs.push(pink('return slab',30.757,2.834,-61.77,5.355,.169,3.708,concrete));
  pink('stained parapet',27.388,3.125,-57.161,5.853,.505,.209,concrete);
  pink('porch floor',27.38,.056,-57.232,5.62,.163,1.755,tankWall);
  K.surface(27.38,-57.232,5.62,1.755,.138);
  pink('veranda dark recess',27.38,1.39,-57.974,5.55,2.53,.057,hallDark);
  for(let j=0;j<7;j++)pink('folding door panel',26.908+j*.151,1.25,-57.918,.138,2.231,.096,j%2?louvre:shutter);
  pink('door header',27.367,2.417,-57.918,1.207,.112,.138,'wood');
  pink('veranda sheet',27.398,2.53,-57.011,5.827,.065,1.975,hallTrim).rotation.x=.167;
  for(const x of [24.75,28.23,30.02]){
    pink('veranda post',x,1.213,-56.467,.104,2.193,.103,'wood',true);
    pink('veranda post foot',x,.282,-56.467,.213,.31,.21,hallTrim);
    pink('veranda rafter',x,2.439,-57.015,.082,.123,1.99,'wood').rotation.x=.167;
  }
  pink('veranda crossbeam',27.398,2.25,-56.467,5.625,.114,.119,'wood');
  narrowWindow('pink house return window',31.717,1.611,-57.234,.847,.873,shutter);
  const tall=(n,...args)=>ow('tiled house '+n,...args);
  tall('tall rear block',39,2.57,-63.6,7.5,5.24,5.1,pale,true);
  tall('rear stone footing',39,.173,-63.619,7.57,.385,5.135,tankWall);
  tiledCap('tall tiled house roof',39,-63.6,8.4,6.1,5.25,1.10);
  tall('lower rooms',39,1.338,-59.278,10.8,2.776,3.626,pale,true);
  tall('lower footing',39,.155,-59.29,10.88,.353,3.67,concrete);
  tiledCap('low tiled house roof',39,-59.7,11.7,6.9,2.79,.98);
  tall('rear flashing',39,3.43,-61.009,7.577,.135,.119,shutter);
  for(const x of [36.71,41.29])
    narrowWindow('tiled house small upper window',x,4.414,-61.05,.574,.907,blueGrey);
  tall('porch plinth',39,.074,-56.879,10.91,.223,1.318,concrete);
  K.surface(39,-56.879,10.91,1.318,.185);
  tall('porch beam',39,2.565,-56.554,10.902,.18,.169,'wood');
  for(const x of [33.77,36.28,39.01,41.72,44.22]){
    tall('porch timber',x,1.33,-56.554,.129,2.347,.129,'wood',true);
    tall('porch stone base',x,.405,-56.554,.265,.46,.265,hallTrim);
    tall('porch bracket',x,2.423,-56.554,.398,.136,.159,shutter);
  }
  for(const x of [35.08,40.36]){
    tall('dark ground opening',x,1.258,-57.445,1.074,2.144,.085,hallDark);
    for(const side of [-1,1]){
      tall('door jamb',x+side*.533,1.272,-57.384,.075,2.18,.104,'wood');
      tall('door leaf',x+side*.253,1.232,-57.391,.482,2.117,.052,shutter);
    }
    tall('door lintel',x,2.36,-57.39,1.217,.115,.106,'wood');
    narrowWindow('tiled house porch window',x+2.5,1.66,-57.465,1.25,1.19,shutter);
  }
  // Low hedge and a worn footpath separate the buildings from the bank.
  ow('hall dirt approach',-17.9,.024,-48.0,2.4,.045,12.2,lateritePath);
  const neighborSeed=seed;
  for(const [x,z,h] of [[-15.5,-48.6,21],[-6.53,-49.44,21],[1.2,-49.0,20],[14.5,-51.8,23],[21,-54,25],[33,-53.0,22],[46,-52,24]])palm(x,z,h);
  for(let i=0;i<24;i++)shrub(17+i*1.22,-53.3-(i%3)*.8,.65+(i%4)*.12);
  // Tree cover behind and between the buildings, broken into different
  // heights. Retain gaps for the two gables and the low white roof.
  seed=153002;
  for(const [x,z,h,r] of [[17.95,-59.12,7.3,3.68],[19.56,-61.41,10.8,4.1],
    [10.23,-68.13,9.31,4.12],[26.06,-71.24,12.86,5.1],[31.75,-71.38,9.5,3.28],
    [44.63,-73.34,11.2,5.1],[47.82,-59.52,8.2,3.21],[48.89,-65.21,10.8,4.48],
    [4.6,-61.91,6.88,3.17],[-.46,-63.08,9.36,3.76],[-21.9,-60.81,8.35,3.68]]){
    broadleaf(x,z,h,r,false,openTreeCanopy);
  }
  for(let i=0;i<77;i++){
    const x=range(-6.21,49.67),z=range(-77.12,-69.94);
    shrub(x,z,range(1.08,2.89));
  }
  for(let i=0;i<42;i++)
    shrub(i%2?range(16.31,20.36):range(46.4,49.1),range(-62.51,-52.84),range(.88,1.97));
  seed=neighborSeed;
  ancillary('eastern garden service house', 67, 42, 9.1, 6.0, 2.7);

  // The family identifies the house-facing corner as part of the temple.
  // It is modeled in temple.js; the former estimated annex crossed the side road.
  // Family-identified adjacent building, NOT the temple: its two-level white
  // facade faces down the lane. The original temple stays in its prior layout.
  const adjacentStart={children:group.children.length,colliders:K.colliders.length,surfaces:K.surfaces.length,ramps:K.ramps.length};
  const adjacentWhite=new THREE.MeshStandardMaterial({name:'Stage worn whitewash',roughness:.95,map:K.weatheredMap(15210,(_u,_v,n,g)=>{
    const patch=n(6,7)+.38*n(19)+.22*n(91),weather=212+16*patch+6*g;
    return [weather+4,weather+2,weather-4];
  },256,256)});
  adjacentWhite.userData.worldAnchored=true;
  const stagePaleConcrete=new THREE.MeshStandardMaterial({name:'Stage worn pale cement',roughness:.94,map:K.weatheredMap(15211,(_u,_v,n,g)=>{
    const patch=n(5)+.5*n(17,9)+.28*n(43),weather=151+19*patch+8*n(170)+9*g;
    return [weather+5,weather+2,weather-6];
  },256,256)});
  stagePaleConcrete.userData.worldAnchored=true;
  const stageNosings=new THREE.MeshStandardMaterial({name:'Stage dark worn stair nosings',roughness:.88,map:K.weatheredMap(15213,(_u,_v,n,g)=>{
    const weather=86+16*n(8)+7*n(69,36)+10*g;
    return [weather+2,weather,weather-3];
  },256,256)});
  stageNosings.userData.worldAnchored=true;
  const adjacentDark=new THREE.MeshStandardMaterial({color:'#383b39',roughness:.95});
  const stageColumns=[-5.6,-2,2,5.6];
  const ab=(name,a,y,depth,w,h,d,m=adjacentWhite,solid=false)=>box('Adjacent building '+name,60+depth,y,-5-a,d,h,w,m,solid);
  // 15.13.51, corroborated by the dark lower veranda in 15.19.57:
  // nearly black stone with small pale square inlays, not the generic pale grid.
  const hallFloorCanvas=document.createElement('canvas');hallFloorCanvas.width=hallFloorCanvas.height=256;
  const hc=hallFloorCanvas.getContext('2d');hc.fillStyle='#353a38';hc.fillRect(0,0,256,256);
  for(let i=0;i<300;i++){hc.fillStyle=i%3?'#b3b3a70b':'#0d151317';hc.fillRect((i*83)%256,(i*151)%256,3+i%17,1+i%5);}
  hc.strokeStyle='#202a2745';hc.lineWidth=1;hc.strokeRect(.5,.5,255,255);
  hc.fillStyle='#b6b2a0';hc.fillRect(116,116,24,24);
  const hallFloorMap=new THREE.CanvasTexture(hallFloorCanvas);hallFloorMap.colorSpace=THREE.SRGBColorSpace;
  // K.box supplies metre-based UVs at 0.5 units/m on every face.
  hallFloorMap.wrapS=hallFloorMap.wrapT=THREE.RepeatWrapping;hallFloorMap.repeat.set(2/.70,2/.70);
  const hallFloorStone=new THREE.MeshStandardMaterial({name:'Adjacent hall dark stone with pale inlays',map:hallFloorMap,roughness:.64});
  // 14.59.26 / 15.12.15: the plinth is weathered pale concrete, not dark basalt.
  const stagePlinth=stagePaleConcrete;
  ab('raised dark foundation',0,.76,2.9,20,1.52,5.8,stagePlinth,true);
  ab('ground veranda floor',0,1.56,2.9,20,.12,5.8,hallFloorStone);K.surface(62.9,-5,5.8,20,1.62);
  // 14.59.26: the deep two-level veranda reads as grey shade behind the white
  // front, under a flat white ceiling rather than the bare tile underside.
  const adjacentShade=adjacentWhite.clone();adjacentShade.name='Stage shaded rear whitewash';adjacentShade.color.set('#e0dad3');
  const stageSoffit=K.M.plaster.clone();stageSoffit.name='Stage veranda soffit';stageSoffit.bumpScale=.003;
  const stageGalleryFinish=[adjacentWhite,adjacentWhite,adjacentWhite,stageSoffit,adjacentWhite,adjacentWhite];
  ab('rear wall',0,4.98,5.87,20,6.72,.22,adjacentShade,true);
  const upperCeiling=ab('upper veranda flat ceiling',0,8.22,2.9,20,.14,6.0,stageSoffit);K.roofs.push(upperCeiling);
  for(const a of [-9.94,9.94])ab('side wall',a,4.98,3,.20,6.72,6,adjacentWhite,true);
  ab('upper gallery slab',0,4.95,2.9,20,.20,6.0,stageGalleryFinish);K.surface(62.9,-5,6,20,5.05);
  // 14.59.26 / 15.12.15: the statue-bearing centre projects one metre
  // ahead of the side bays on both levels. Keep the existing central stair
  // clear between the two lower side landings.
  for(const a of [-2.05,2.05]){
    ab('projecting porch raised dark foundation',a,.76,-.45,.90,1.52,1.10,stagePlinth,true);
    ab('projecting porch lower landing',a,1.56,-.45,.90,.12,1.10,hallFloorStone);
    K.surface(59.55,-5-a,1.10,.90,1.62);
  }
  ab('projecting porch upper slab',0,4.95,-.45,4.8,.20,1.10,stageGalleryFinish);
  K.surface(59.55,-5,1.10,4.8,5.05);
  for(const y of [1.82,2.10,2.38,2.62])ab('worn foundation course',0,y,-.03,20.3,.075,.14,stagePaleConcrete); // world heights: the terraces hide the wall below 1.7 m
  for(let i=0;i<10;i++){
    const x=56.9+(i+.5)*.31,y=(i+1)*.162,width=i===9?3.2:3.8;
    // The top tread fits between the side landings, whose surfaces are at the same level.
    box('Adjacent building central stair riser',x,y/2,-5,.31,y,width,stagePaleConcrete);
    box('Adjacent building central stair dark tread',x,y+.012,-5,.315,.024,i===9?width:width+.03,stageNosings);
  }
  K.ramp(58.45,-5,3.1,3.8,'x',0,1.62);
  const stageTileCanvas=document.createElement('canvas');stageTileCanvas.width=stageTileCanvas.height=128;
  const stageTileContext=stageTileCanvas.getContext('2d');stageTileContext.fillStyle='#cbc7b9';stageTileContext.fillRect(0,0,128,128);stageTileContext.fillStyle='#475a67';
  stageTileContext.beginPath();stageTileContext.moveTo(64,4);stageTileContext.lineTo(124,64);stageTileContext.lineTo(64,124);stageTileContext.lineTo(4,64);stageTileContext.closePath();stageTileContext.fill();
  let tileSeed=15223;
  const tileRand=()=>{tileSeed=(Math.imul(tileSeed,1664525)+1013904223)>>>0;return tileSeed/4294967296;};
  for(let i=0;i<2200;i++){
    stageTileContext.fillStyle=i%3===0?'rgba(64,57,48,.14)':'rgba(197,187,165,.14)';
    stageTileContext.fillRect(tileRand()*128,tileRand()*128,1+tileRand()*3,1+tileRand()*3);
  }
  const stageTileMap=new THREE.CanvasTexture(stageTileCanvas);stageTileMap.colorSpace=THREE.SRGBColorSpace;stageTileMap.wrapS=THREE.RepeatWrapping;stageTileMap.repeat.x=12;
  const stageTileMat=new THREE.MeshStandardMaterial({map:stageTileMap,roughness:.9});
  for(let i=0;i<10;i++){
    const width=i===9?3.17:3.77,geometry=new THREE.PlaneGeometry(width,.162),uv=geometry.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setX(j,.5+(uv.getX(j)-.5)*width/3.77);
    const riser=new THREE.Mesh(geometry,stageTileMat);riser.name='Stage blue-white diamond stair riser';riser.rotation.y=-Math.PI/2;riser.position.set(56.889+i*.31,(i+.5)*.162,-5);riser.receiveShadow=true;group.add(riser);
  }
  // 15.12.15 / 15.13.30: whitewashed pedestals carrying black stone elephants flank the stair.
  // 15.13.30 (measured): matt dark grey stone, about 0.2 of the whitewash beside it, not glossy black.
  const elephantStone=new THREE.MeshStandardMaterial({color:'#343536',roughness:.88});
  // 15.13.30: both elephants stand on the same (south) side, one above the other on stepped
  // pedestals beside the plain lower flight; the north side is clear.
  // 15.19.57: an elephant stands 0.68 of a door-guardian's height (about 1.2 m), so 1.25x the first
  // model; 15.13.30: each stands on a dark slab with a calf under its trunk.
  // Closed procedural stone forms. The photographed silhouettes guide anatomy,
  // not identity or engraving; dimensions stay inside the existing sculpture envelopes.
  function stoneMesh(parent,name,geo,m,position=[0,0,0],scale=[1,1,1]){
    const o=new THREE.Mesh(geo,m);o.name=name;o.position.set(...position);o.scale.set(...scale);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
  }
  function stoneEllipsoid(parent,name,p,r,m){return stoneMesh(parent,name,new THREE.SphereGeometry(1,24,16),m,p,r);}
  function closedStoneRings(parent,name,centers,rings,m){
    const pos=rings.flatMap(r=>r.flatMap(p=>p.toArray())),idx=[],n=rings[0].length;
    const face=(a,b,c,outward)=>{const pa=new THREE.Vector3(...pos.slice(a*3,a*3+3)),pb=new THREE.Vector3(...pos.slice(b*3,b*3+3)),pc=new THREE.Vector3(...pos.slice(c*3,c*3+3));if(pb.clone().sub(pa).cross(pc.clone().sub(pa)).dot(outward)<0)idx.push(a,c,b);else idx.push(a,b,c);};
    // One consistent side winding avoids isolated reversed triangles on tight bends.
    const p0=rings[0][0],p1=rings[1][0],p2=rings[1][1],radial=p0.clone().add(p2).sub(centers[0]).sub(centers[1]);
    const reverse=p1.clone().sub(p0).cross(p2.clone().sub(p0)).dot(radial)<0;
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){
      const a=j*n+k,b=(j+1)*n+k,c=(j+1)*n+(k+1)%n,d=j*n+(k+1)%n;
      if(reverse)idx.push(a,c,b,a,d,c);else idx.push(a,b,c,a,c,d);
    }
    for(const j of [0,rings.length-1]){
      const cap=pos.length/3;pos.push(...centers[j].toArray());const outward=centers[j].clone().sub(centers[j===0?1:j-1]);
      for(let k=0;k<n;k++)face(cap,j*n+k,j*n+(k+1)%n,outward);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return stoneMesh(parent,name,geo,m);
  }
  function stoneTube(parent,name,points,radii,m,steps=20){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),frames=curve.computeFrenetFrames(steps,false),centers=Array.from({length:steps+1},(_,j)=>curve.getPoint(j/steps)),rings=[];
    // Keep the inside of every bend open: a ring must be narrower than its local
    // centreline curvature radius, otherwise tight trunks/elbows fold through themselves.
    const bendRadius=centers.map((p,j)=>{if(j===0||j===steps)return Infinity;const a=centers[j-1].clone().sub(p),b=centers[j+1].clone().sub(p),cross=a.clone().cross(b).length();return cross<1e-10?Infinity:a.length()*b.length()*centers[j-1].distanceTo(centers[j+1])/(2*cross);});
    for(let j=0;j<=steps;j++){
      const t=j/steps,v=t*(radii.length-1),a=Math.min(radii.length-2,Math.floor(v)),requested=THREE.MathUtils.lerp(radii[a],radii[a+1],v-a),r=Math.min(requested,.6*Math.min(...bendRadius.slice(Math.max(0,j-1),Math.min(steps+1,j+2)))),center=centers[j];
      rings.push(Array.from({length:12},(_,k)=>center.clone().addScaledVector(frames.normals[j],r*Math.cos(k*Math.PI/6)).addScaledVector(frames.binormals[j],r*Math.sin(k*Math.PI/6))));
    }
    return closedStoneRings(parent,name,centers,rings,m);
  }
  function stoneLoft(parent,name,sections,axis,m){
    const centers=[],rings=[];for(const [h,a,b,r1,r2] of sections){const center=axis==='y'?new THREE.Vector3(a,h,b):new THREE.Vector3(h,a,b);centers.push(center);
      rings.push(Array.from({length:24},(_,k)=>{const c=Math.cos(k*Math.PI/12),s=Math.sin(k*Math.PI/12);return axis==='y'?new THREE.Vector3(a+r1*c,h,b+r2*s):new THREE.Vector3(h,a+r1*c,b+r2*s);}));}
    return closedStoneRings(parent,name,centers,rings,m);
  }
  function stoneBentArm(parent,name,points,radii,m){
    stoneTube(parent,name,points.slice(0,2),radii.slice(0,2),m,8);
    stoneTube(parent,name+' forearm',points.slice(1),radii.slice(1),m,8);
    stoneEllipsoid(parent,name+' elbow',points[1],[radii[1],radii[1],radii[1]],m);
  }
  for(const [z,x0,top] of [[-7.35,58.0,1.7],[-7.35,55.2,.75]]){ // 15.13.30: the upper one stands at terrace height
    box('Stage stair elephant pedestal',x0,top/2,z,1.7,top,.7,adjacentWhite,true);
    const el=new THREE.Group();el.name='Stage stair black stone elephant';el.position.set(x0,top,z);el.scale.setScalar(1.25);group.add(el);
    K.box(el,'Elephant base slab',-.06,.03,0,1.3,.06,.44,elephantStone);
    // 15.13.30 / 15.13.26: arched back, fan ear and a curved trunk enclosing
    // negative space above the standing calf; not a straight hanging cylinder.
    stoneLoft(el,'Elephant arched body',[[-.44,.54,0,.19,.16],[-.31,.54,0,.28,.22],[-.10,.55,0,.31,.24],[.15,.55,0,.30,.225],[.36,.54,0,.23,.19],[.48,.54,0,.04,.045]],'x',elephantStone);
    stoneEllipsoid(el,'Elephant rounded forehead',[-.50,.76,0],[.195,.18,.19],elephantStone);
    stoneEllipsoid(el,'Elephant lower cheek',[-.50,.65,0],[.15,.14,.17],elephantStone);
    stoneTube(el,'Elephant curled trunk',[[-.63,.76,0],[-.76,.66,0],[-.80,.47,0],[-.78,.32,0],[-.66,.30,0],[-.58,.43,0]],[.080,.065,.042,.030,.025,.021],elephantStone,30);
    const earShape=new THREE.Shape();earShape.moveTo(-.54,.80);earShape.bezierCurveTo(-.48,.94,-.29,.91,-.25,.74);earShape.bezierCurveTo(-.22,.62,-.34,.54,-.48,.58);earShape.bezierCurveTo(-.58,.61,-.59,.71,-.54,.80);
    const earGeo=new THREE.ExtrudeGeometry(earShape,{depth:.025,bevelEnabled:true,bevelSize:.008,bevelThickness:.007,bevelSegments:2,curveSegments:16});
    for(const s of [-1,1])stoneMesh(el,'Elephant broad fan ear',earGeo,elephantStone,[0,0,s*.20-.0125]);
    for(const dx of [-.30,.30])for(const dz of [-.12,.12]){
      const footX=dx<0?dx-.025:dx+.015;
      stoneMesh(el,'Elephant ground-bearing foot',new THREE.CylinderGeometry(.078,.083,.13,16),elephantStone,[footX,.125,dz]);
      stoneTube(el,'Elephant tapered leg',[[footX,.15,dz],[dx,.30,dz*.94],[dx,.55,dz*.90]],[.077,.065,.095],elephantStone,12);
    }
    stoneTube(el,'Elephant short curled tail',[[.39,.64,.04],[.47,.55,.04],[.46,.39,.04]],[.032,.024,.018],elephantStone,12);
    stoneEllipsoid(el,'Elephant calf standing body',[-.52,.22,0],[.17,.115,.105],elephantStone);
    stoneEllipsoid(el,'Elephant calf raised head',[-.65,.30,0],[.10,.09,.09],elephantStone);
    for(const s of [-1,1])stoneEllipsoid(el,'Elephant calf broad ear',[-.59,.30,s*.085],[.045,.075,.028],elephantStone);
    stoneTube(el,'Elephant calf small trunk',[[-.72,.29,0],[-.76,.23,0],[-.73,.17,0]],[.024,.015,.010],elephantStone,12);
    for(const dx of [-.62,-.43])for(const dz of [-.06,.06])stoneMesh(el,'Elephant calf ground-bearing leg',new THREE.CylinderGeometry(.030,.035,.14,12),elephantStone,[dx,.13,dz]);
  }
  // 15.13.51 / 15.19.57: the lower hall has two rows of square columns;
  // the upper gallery keeps its lighter front row. Depth 4 puts the inner row
  // 3.5 m behind the front row without changing the building or its plinth.
  const lowerColumnRows=[.50,4.0],columnQuilts=[];
  // 15.13.51, also visible in 15.12.15: shallow floral carving on the
  // outer front pedestals. Draw an approximate palmette/scroll pattern rather
  // than copying a private photograph or inventing the deity engravings.
  function pedestalFloral(kind){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const c=canvas.getContext('2d');c.fillStyle='#e8e6df';c.fillRect(0,0,512,512);
    c.strokeStyle='#c5bfb3';c.lineWidth=2;c.strokeRect(19,19,474,474);
    const stroke=(start,curves)=>{c.beginPath();c.moveTo(...start);for(const curve of curves)c.bezierCurveTo(...curve);c.stroke();};
    for(const side of [-1,1]){
      c.save();c.translate(256,477);c.scale(side*470,-450);c.strokeStyle='#a58c75';c.lineWidth=.0065;
      if(kind==='palmette'){
        stroke([.015,.29],[[.025,.48,.10,.73,.38,.81],[.28,.69,.31,.65,.42,.64],[.27,.61,.26,.57,.36,.53],[.19,.53,.14,.43,.07,.30]]);
        stroke([.045,.34],[[.11,.48,.29,.50,.29,.39],[.29,.28,.13,.27,.13,.36],[.13,.43,.22,.43,.22,.36]]);
        stroke([0,.38],[[0,.65,.035,.78,.13,.83],[.06,.86,.05,.91,0,.97]]);
        stroke([.03,.75],[[.045,.81,.06,.83,.075,.84]]);
        stroke([.025,.29],[[.17,.34,.22,.25,.16,.20],[.08,.15,.10,.12,.13,.13]]);
      }else{
        stroke([0,.11],[[.13,.28,.02,.42,.12,.56],[.21,.69,.36,.76,.29,.87],[.24,.96,.10,.92,.14,.84],[.17,.78,.24,.82,.22,.86]]);
        stroke([.055,.21],[[.27,.18,.39,.33,.31,.46],[.23,.56,.11,.47,.16,.39],[.21,.32,.29,.37,.24,.41]]);
        stroke([.08,.53],[[.02,.65,.04,.76,.10,.82]]);
        stroke([.31,.55],[[.42,.67,.37,.74,.33,.73]]);
      }
      stroke([0,.09],[[.10,.22,.33,.18,.31,.06],[.29,-.01,.11,.00,.10,.08],[.10,.15,.23,.14,.21,.08]]);
      c.restore();
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({name:'Adjacent pedestal '+kind+' carving',map,bumpMap:map,bumpScale:.004,roughness:.92});
  }
  const pedestalPalmette=pedestalFloral('palmette'),pedestalScroll=pedestalFloral('scroll');
  for(const depth of lowerColumnRows)for(const a of stageColumns){
    const base=1.62;
    if(depth<1&&Math.abs(a)===2){
      ab('porch statue column white foot',a,base+.18,-.50,.66,.36,.66);
      ab('porch statue column shaft',a,base+1.64,-.50,.43,2.76,.43,adjacentWhite,true);
      for(const [y,w] of [[.40,.64],[2.70,.60],[2.85,.74],[3.02,.88]])ab('porch statue column capital',a,base+y,-.50,w,.13,w);
      K.blocker(59.5,-5-a,.66,.66,base,base+.40);
      continue;
    }
    const inner=depth>1,panelHeight=inner?1.04:.72;
    ab('lower column dark foot',a,base+.06,depth,.94,.12,.94,adjacentDark);
    ab('lower column carved base',a,base+.48,depth,.84,.72,.84);
    if(!inner){
      const front=new THREE.Mesh(new THREE.PlaneGeometry(.69,.61),pedestalPalmette);
      front.name='Adjacent front pedestal floral face';front.rotation.y=-Math.PI/2;
      front.position.set(60+depth-.423,base+.48,-5-a);front.receiveShadow=true;group.add(front);
      const side=new THREE.Mesh(new THREE.PlaneGeometry(.69,.61),pedestalScroll);
      side.name='Adjacent front pedestal outer scroll face';side.rotation.y=a>0?Math.PI:0;
      side.position.set(60+depth,base+.48,-5-a-Math.sign(a)*.423);side.receiveShadow=true;group.add(side);
    }
    ab('lower column square shaft',a,base+1.86,depth,.54,2.12,.54);
    ab('lower column panel block',a,base+1.70,depth,.82,panelHeight,.82);
    for(const [y,w] of [[.84,.94],[.93,.79],[inner?1.14:1.30,.91],[inner?1.21:1.37,.86],[inner?2.25:2.09,.91],[inner?2.33:2.17,.79],[2.94,.90],[3.05,1.0]])ab('lower column moulded collar',a,base+y,depth,w,.09,w);
    for(const side of [-1,1]){
      ab('lower column dark inset panel',a,base+1.70,depth+side*.414,.58,panelHeight-.17,.014,adjacentDark);
      ab('lower column dark side panel',a+side*.414,base+1.70,depth,.014,panelHeight-.17,.58,adjacentDark);
    }
    // Low-relief diamond facets are shared instances, not individual draw calls.
    for(const y of inner?[1.04,2.46,2.63,2.80]:[1.05,1.22,2.31,2.48,2.65,2.82])for(const u of [-.135,.135])for(let face=0;face<4;face++){
      const angle=face*Math.PI/2;
      columnQuilts.push([60+depth+.274*Math.cos(angle)-u*Math.sin(angle),base+y,-5-a+.274*Math.sin(angle)+u*Math.cos(angle),angle]);
    }
    K.blocker(60+depth,-5-a,.94,.94,base,base+.98);
    K.blocker(60+depth,-5-a,.82,.82,base+.98,base+3.14);
  }
  {const facets=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),adjacentWhite,columnQuilts.length),pose=new THREE.Object3D();facets.name='Adjacent building lower column diamond relief';
    columnQuilts.forEach(([x,y,z,a],i)=>{pose.position.set(x,y,z);pose.rotation.set(0,-a,0);pose.scale.set(.022,.084,.13);pose.updateMatrix();facets.setMatrixAt(i,pose.matrix);});facets.instanceMatrix.needsUpdate=true;facets.castShadow=facets.receiveShadow=true;group.add(facets);}
  for(const base of [5.05])for(const a of stageColumns){
    if(Math.abs(a)===2){
      ab('upper porch statue column foot',a,base+.17,-.50,.61,.34,.61);
      ab('upper porch statue column shaft',a,base+1.64,-.50,.40,2.78,.40,adjacentWhite,true);
      for(const [y,w] of [[.40,.59],[2.72,.59],[2.88,.74]])ab('upper porch statue column collar',a,base+y,-.50,w,.12,w);
      continue;
    }
    ab('square column foot',a,base+.14,.50,.62,.28,.62,adjacentDark);
    ab('white column shaft',a,base+1.50,.50,.30,2.8,.30,adjacentWhite,true);
    ab('column central block',a,base+1.23,.50,.57,.61,.57);
    ab('dark inset column panel',a,base+1.23,.19,.35,.39,.025,adjacentDark);
    for(const y of [.38,.83,1.63,2.70,2.94])ab('projecting column collar',a,base+y,.50,.64,.105,.61);
  }
  // 14.59.26: statue pillars flank the stair at about ±2 m, with a second pair near ±5.6 m.
  for(const y of [4.67,8.08])ab('plain white lintel',0,y,.51,20,.23,.40);
  ab('projecting porch lower lintel',0,4.67,-.50,4.70,.23,.43);
  for(const y of [6.27]){
    for(const a of [-8,-5.5,5.5,8])ab('back wall dark window',a,y,5.73,.68,1.08,.04,adjacentDark);
    for(const a of [-2.4,0,2.4])ab('recessed back door',a,y-.10,5.70,1.02,2.13,.06,adjacentDark);
    ab('dark horizontal wall band',0,y+1.03,5.73,19.8,.22,.04,adjacentDark);
  }
  // 15.13.51 / 15.12.15 / 14.59.26: the inner columns stand beside a
  // whitewashed rear dais, with three central steps and high green vents.
  // The 0.60 m rise is estimated from the three risers; the building/plinth
  // and existing saved photo poses are unchanged.
  const daisFront=3.60,daisBack=5.75,daisTop=2.22;
  ab('rear dais white masonry',0,1.905,(daisFront+daisBack)/2,19.8,.57,daisBack-daisFront,adjacentWhite,true);
  ab('rear dais dark stone top',0,2.205,(daisFront+daisBack)/2,19.8,.03,daisBack-daisFront,hallFloorStone);
  K.surface(60+(daisFront+daisBack)/2,-5,daisBack-daisFront,19.8,daisTop);
  ab('rear dais dark foot',0,1.675,daisFront-.012,19.8,.11,.026,adjacentDark);
  for(let i=0;i<3;i++){
    const top=1.62+(i+1)*.20,depth=2.4+(i+.5)*.4;
    ab('rear dais access stair',0,(1.62+top)/2,depth,1.90,top-1.62,.405,adjacentDark);
    ab('rear dais stair worn nosing',0,top+.006,depth-.19,1.92,.012,.025,materials.mortar);
  }
  K.ramp(63.0,-5,1.20,1.90,'x',1.62,daisTop);
  // A closed dark rear panel and smaller wall pictures are visible below the
  // vents; do not invent three full-height entrances behind the raised floor.
  const rearPanel=new THREE.MeshStandardMaterial({color:'#493c38',roughness:.92});
  ab('lower hall rear dark panel',0,2.88,5.735,1.02,1.31,.028,rearPanel);
  for(const a of [-7.1,-4.7,4.7,7.1])ab('lower hall small wall panel',a,3.13,5.735,.58,.83,.028,adjacentDark);
  const ventTimber=new THREE.MeshStandardMaterial({color:'#685848',roughness:.9});
  const ventGlass=new THREE.MeshStandardMaterial({color:'#708276',roughness:.56});
  for(const a of [-6.3,-2.1,2.1,6.3]){
    ab('lower hall clerestory dark recess',a,4.27,5.735,2.34,.48,.035,adjacentDark);
    ab('lower hall green vent glass',a,4.27,5.707,2.18,.36,.025,ventGlass);
    for(const dy of [-.215,.215])ab('lower hall vent timber frame',a,4.27+dy,5.68,2.34,.055,.07,ventTimber);
    for(const da of [-1.14,-.38,.38,1.14])ab('lower hall vent timber mullion',a+da,4.27,5.68,.048,.43,.07,ventTimber);
    for(const dy of [-.12,0,.12])ab('lower hall horizontal vent bars',a,4.27+dy,5.66,2.26,.022,.036,adjacentDark);
  }
  for(const y of [5.14,5.89]){
    for(const a of [-5.875,5.875])ab('white balcony rail',a,y,.26,7.75,.12,.24);
    ab('central projecting balcony rail',0,y,-.90,4.0,.12,.24);
    for(const a of [-2,2])ab('projecting balcony return rail',a,y,-.32,.24,.12,1.16);
  }
  K.blocker(59.10,-5,.24,4,5.05,5.97);
  for(const a of [-2,2])K.blocker(59.68,-5-a,1.16,.24,5.05,5.97);

  // 15.19.57: a sloping terracotta sunshade with a scalloped lip runs under the
  // balcony; its centre bay projects farther beneath the gabled porch.
  const terracotta=new THREE.MeshStandardMaterial({name:'Stage rain-worn terracotta',roughness:.93,map:K.weatheredMap(15215,(_u,_v,n,g)=>{
    const weather=126+21*n(6,9)+11*n(61,13)+11*g;
    return [weather+34,weather-19,weather-36];
  },256,256)});
  const stageRoof=darkTile.clone();stageRoof.name='Stage weathered Mangalore tile';stageRoof.color.set('#c8a69a');stageRoof.side=THREE.DoubleSide;
  const chajja=(z0,z1,out,top)=>{const depth=out,drop=.36,len=z1-z0;
    const slab=new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(depth,drop),.07,len),terracotta);slab.name='Adjacent building terracotta sunshade';
    slab.rotation.z=Math.atan2(drop,depth);slab.position.set(60.35-depth/2,top-drop/2,(z0+z1)/2);slab.castShadow=slab.receiveShadow=true;group.add(slab);
    const lip=new THREE.Shape(),n=Math.max(2,Math.round(len/.34)),step=len/n;lip.moveTo(0,0);lip.lineTo(len,0);lip.lineTo(len,-.10);
    for(let i=n;i>0;i--){const x=i*step;lip.quadraticCurveTo(x-step/2,-.26,x-step,-.10);}lip.closePath();
    const fascia=new THREE.Mesh(new THREE.ExtrudeGeometry(lip,{depth:.05,bevelEnabled:false,curveSegments:4}),terracotta);fascia.name='Adjacent building scalloped sunshade lip';
    fascia.rotation.y=Math.PI/2;fascia.position.set(60.35-depth-.02,top-drop+.03,z1);fascia.castShadow=true;group.add(fascia);
    const ribs=Math.round(len/.62);for(let i=0;i<=ribs;i++)box('Adjacent building sunshade relief rib',60.35-depth/2,top-drop/2+.05,z0+len*i/ribs,Math.hypot(depth,drop)*.9,.04,.05,terracotta).rotation.z=Math.atan2(drop,depth);
  };
  chajja(-15.3,-7.4,.95,5.02);chajja(-2.6,5.3,.95,5.02);chajja(-7.4,-2.6,1.70,5.12);
  ab('red balcony cornice',0,4.85,.0,20.65,.17,.9,'red');
  for(const a of [-5.925,5.925])ab('red balcony coping',a,5.97,.26,7.85,.08,.27,'red');
  ab('projecting balcony red coping',0,5.97,-.90,4.0,.08,.27,'red');
  for(const a of [-2,2])ab('projecting balcony red return coping',a,5.97,-.32,.27,.08,1.16,'red');
  // 14.28.15 (level view from the lane) and 15.26.12: the tiled roof stands about 0.4 of the
  // upper storey high and its ridge is only about half as long as the eave. The helper ties
  // the hip run to the depth, so the hip is built here, every face wound to look up.
  const STAGE_ROOF_RISE=2.0,STAGE_HIP_RUN=5.0;
  {const sub=new THREE.Group();sub.name='Adjacent building weathered tiled roof';group.add(sub);
   const e=8.35,x0=59.35,x1=66.45,z0=-15.55,z1=5.55,xr=62.9,yr=e+STAGE_ROOF_RISE,za=z0+STAGE_HIP_RUN,zb=z1-STAGE_HIP_RUN;
   const A=[x0,e,z0],B=[x1,e,z0],C=[x1,e,z1],D=[x0,e,z1],E=[xr,yr,za],F=[xr,yr,zb],pos=[],uv=[];
   for(const v of [A,D,F,A,F,E,C,B,E,C,E,F,B,A,E,D,C,F]){pos.push(...v);uv.push(v[2]*.36,v[0]*.36);}
   const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geom.computeVertexNormals();
   const tiles=new THREE.Mesh(geom,stageRoof);tiles.name='Adjacent building weathered tiled roof tiles';tiles.castShadow=tiles.receiveShadow=true;sub.add(tiles);
   for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]])K.beam(sub,'Adjacent building weathered tiled roof fascia',[a[0],e-.08,a[2]],[b[0],e-.08,b[2]],.15,terracotta,.12);
   K.beam(sub,'Adjacent building weathered tiled roof ridge',[xr,yr+.025,za],[xr,yr+.025,zb],.15,stageRoof,.17);
   K.roofs.push(sub);}
  // Same photographs: the gable is 0.31 of the facade wide, overhanging the two porch pillars,
  // its apex 1.4-1.5 m above the main eave (level with the ridge as seen from the lane), with
  // a narrow round-headed niche rather than an opening as wide as the porch.
  const adjacentGable=new THREE.Shape();
  adjacentGable.moveTo(-3.1,7.99);adjacentGable.lineTo(-3.1,8.70);adjacentGable.lineTo(0,9.85);adjacentGable.lineTo(3.1,8.70);adjacentGable.lineTo(3.1,7.99);adjacentGable.lineTo(.95,7.99);adjacentGable.lineTo(.95,8.50);adjacentGable.quadraticCurveTo(0,10.0,-.95,8.50);adjacentGable.lineTo(-.95,7.99);adjacentGable.closePath();
  box('Adjacent building gable niche back',59.40,8.72,-5,.06,1.10,2.0,new THREE.MeshStandardMaterial({color:'#b9b8b2',roughness:.95})); // shaded recess (15.19.57)
  const gableMesh=new THREE.Mesh(new THREE.ExtrudeGeometry(adjacentGable,{depth:.22,bevelEnabled:false,curveSegments:16}),adjacentWhite);gableMesh.rotation.y=Math.PI/2;gableMesh.position.set(59.0,0,-5);gableMesh.name='Adjacent building central arched gable';group.add(gableMesh);K.roofs.push(gableMesh);
  box('Stage central porch lintel',59.50,8.07,-5,.43,.20,4.70,adjacentWhite);
  for(const side of [-1,1])K.beam(group,'Adjacent building red gable edge',[58.96,8.74,-5+side*3.17],[58.96,9.93,-5],.15,terracotta,.21);
  // Two roof slopes, open at the ends so the arched white gable is not
  // filled with the helper roof's triangular tile end-cap.
  {const positions=[],uv=[];
   for(const side of [-1,1]){const corners=[[58.92,8.75,-5+side*3.22],[62.4,8.75,-5+side*3.22],[62.4,9.96,-5],[58.92,9.96,-5]];
    for(const i of [0,1,2,0,2,3]){positions.push(...corners[i]);uv.push(corners[i][0]*.5,corners[i][2]*.5);}}
   const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geom.computeVertexNormals();
   const roof=new THREE.Mesh(geom,stageRoof);roof.name='Stage projecting gable roof slopes';roof.castShadow=roof.receiveShadow=true;group.add(roof);K.roofs.push(roof);}
  // 15.13.51 / 15.19.57: curled brackets project beyond the capital collars
  // in both beam directions. Starting at the centre hid the old small profile
  // inside the one-metre collar; anchor these at the shaft face instead.
  const corbelShape=new THREE.Shape();corbelShape.moveTo(0,0);corbelShape.lineTo(.60,0);
  corbelShape.quadraticCurveTo(.60,-.16,.52,-.22);corbelShape.lineTo(.43,-.22);
  corbelShape.bezierCurveTo(.52,-.29,.46,-.43,.39,-.40);
  corbelShape.bezierCurveTo(.29,-.38,.31,-.20,0,-.20);corbelShape.closePath();
  const corbelGeometry=new THREE.ExtrudeGeometry(corbelShape,{depth:.18,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:10});
  corbelGeometry.translate(0,0,-.09);
  for(const [base,depth] of [[1.62,.50],[1.62,4.0],[5.05,.50]])for(const a of stageColumns){
    const front=depth<1&&Math.abs(a)===2?-.50:depth;
    for(let face=0;face<4;face++){
      const angle=face*Math.PI/2;
      const bracket=new THREE.Mesh(corbelGeometry,adjacentWhite);bracket.name='Stage shaped column capital bracket';
      bracket.rotation.y=angle;bracket.position.set(60+front+.24*Math.cos(angle),base+3.16,-5-a-.24*Math.sin(angle));
      bracket.castShadow=bracket.receiveShadow=true;group.add(bracket);
    }
  }
  // 15.12.15 / 14.59.26 / 15.19.57: a flat pierced screen with slender
  // stems and forked shoulders, rather than round hourglass spindles.
  const baluster=new THREE.Shape();baluster.moveTo(-.062,0);baluster.lineTo(.062,0);
  baluster.lineTo(.062,.054);baluster.lineTo(.035,.095);baluster.lineTo(.035,.365);
  baluster.lineTo(.052,.401);baluster.lineTo(.052,.434);baluster.lineTo(.026,.463);
  baluster.lineTo(.026,.505);baluster.quadraticCurveTo(.054,.55,.108,.582);
  baluster.quadraticCurveTo(.066,.598,.087,.66);baluster.quadraticCurveTo(.024,.655,0,.584);
  baluster.quadraticCurveTo(-.024,.655,-.087,.66);baluster.quadraticCurveTo(-.066,.598,-.108,.582);
  baluster.quadraticCurveTo(-.054,.55,-.026,.505);baluster.lineTo(-.026,.463);
  baluster.lineTo(-.052,.434);baluster.lineTo(-.052,.401);baluster.lineTo(-.035,.365);
  baluster.lineTo(-.035,.095);baluster.lineTo(-.062,.054);baluster.closePath();
  const screenGeometry=new THREE.ExtrudeGeometry(baluster,{depth:.09,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1,curveSegments:8});screenGeometry.translate(0,0,-.045);
  const spindlePositions=[];for(let i=0;i<77;i++){const z=-14.5+i*.25;spindlePositions.push([z>-7&&z<-3?59.10:60.255,5.18,z,Math.PI/2]);}
  for(const z of [-7,-3])for(let i=1;i<=4;i++)spindlePositions.push([59.1+i*.23,5.18,z,0]);
  const stageSpindles=new THREE.InstancedMesh(screenGeometry,adjacentWhite,spindlePositions.length);stageSpindles.name='Adjacent building shaped white balcony balusters';
  const stagePose=new THREE.Object3D();spindlePositions.forEach(([x,y,z,angle],i)=>{stagePose.position.set(x,y,z);stagePose.rotation.set(0,angle,0);stagePose.updateMatrix();stageSpindles.setMatrixAt(i,stagePose.matrix);});stageSpindles.instanceMatrix.needsUpdate=true;stageSpindles.castShadow=stageSpindles.receiveShadow=true;group.add(stageSpindles);
  // Tile relief follows the existing hipped roof, keeping its profile and alignment.
  const roofCourses=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),stageRoof,25*65);roofCourses.name='Stage overlapping roof tile courses';
  const tileTint=new THREE.Color();
  for(let i=0;i<25;i++)for(let j=0;j<65;j++){
    const x=-3.42+i*.284,z=-10.35+j*.323,fx=(3.55-Math.abs(x))/3.55,fz=(10.55-Math.abs(z))/STAGE_HIP_RUN;
    const h=STAGE_ROOF_RISE*Math.max(0,Math.min(fx,fz,1));stagePose.position.set(62.9+x,8.39+h,-5+z);stagePose.rotation.set(fz<fx?Math.sign(z)*Math.atan(STAGE_ROOF_RISE/STAGE_HIP_RUN):0,0,fz<fx?0:-Math.sign(x)*Math.atan(STAGE_ROOF_RISE/3.55));stagePose.scale.set(.35,.048,.36);stagePose.updateMatrix();roofCourses.setMatrixAt(i*65+j,stagePose.matrix);
    // 14.28.15: dull straw and moss on parts of the right roof and at the ridge.
    const patch=.6*Math.sin(z*1.28+x*2.10)+.4*Math.cos(z*.63-x*2.35);
    const dry=THREE.MathUtils.smoothstep(patch,.18,.81)*THREE.MathUtils.smoothstep(z,-.6,4.1);
    const variation=.07*Math.sin(i*11.17+j*47.3);
    tileTint.setRGB(.86+.32*dry+variation,.86+.42*dry+variation,.86+.06*dry+variation);
    roofCourses.setColorAt(i*65+j,tileTint);
  }
  roofCourses.instanceMatrix.needsUpdate=true;roofCourses.instanceColor.needsUpdate=true;group.add(roofCourses);K.roofs.push(roofCourses);
  // 14.28.15 / 14.28.19 / 15.28.45: the building stands on a plinth about 2.8 m high, not
  // 1.6 m, and 15.13.30 shows plain treads below the tiled flight. Everything above the
  // plinth rises by ADY, the foundation grows, and a plain lower flight is added.
  {const ADY=1.2,b3=new THREE.Box3(),kids=group.children.slice(adjacentStart.children);group.updateMatrixWorld(true);
   for(const o of kids){b3.setFromObject(o);if(b3.isEmpty())continue;
     if(/raised dark foundation/.test(o.name)){o.scale.y*=(1.52+ADY)/1.52;o.position.y=(1.52+ADY)/2;continue;}
     if(/worn foundation course|elephant|Elephant/.test(o.name))continue;
     if(/central stair|diamond stair riser/.test(o.name)||b3.min.y>.3)o.position.y+=ADY;}
   for(const c of K.colliders.slice(adjacentStart.colliders)){if(c.bottom>.3){c.bottom+=ADY;c.top+=ADY;}else if(c.top>1.4&&c.top<1.7)c.top+=ADY;}
   for(const r of K.surfaces.slice(adjacentStart.surfaces))if(r.y>1)r.y+=ADY;
   // Replace the original outside stair ramp, preserving raised interior stairs.
   K.ramps.splice(adjacentStart.ramps,1);
   for(const r of K.ramps.slice(adjacentStart.ramps)){r.lowY+=ADY;r.highY+=ADY;}
   box('Adjacent building stair solid base',58.45,ADY/2,-5,3.1,ADY,3.8,stagePaleConcrete);
   const n=7,run=.314,x0=56.9-n*run;
   // 14.28.15 / 15.13.30: the bottom three steps are plain pale concrete and flare wider; the
   // diamond-tiled risers begin on the fourth and run on to the top.
   for(let i=0;i<n;i++){const x=x0+(i+.5)*run,y=(i+1)*ADY/n;
     box('Adjacent building plain lower stair tread',x,y/2,-5,run+.005,y,i<3?4.8:3.8,stagePaleConcrete);
     if(i>=3){const riser=new THREE.Mesh(new THREE.PlaneGeometry(3.77,ADY/n),stageTileMat);riser.name='Stage blue-white diamond stair riser';riser.rotation.y=-Math.PI/2;riser.position.set(x-run/2-.011,y-ADY/n/2,-5);riser.receiveShadow=true;group.add(riser);}}
   K.ramp(x0+n*run/2,-5,n*run,3.8,'x',0,ADY);K.ramp(58.45,-5,3.1,3.8,'x',ADY,1.62+ADY);}
  // 15.13.30 / 15.19.57 / 14.28.15: the four door-guardians are free-standing grey granite
  // figures on lotus bases, clear of the pillars: the lower pair on white pedestals at the stair
  // head, the upper pair on brackets outside the balcony rail. Modelled in stone (measured in
  // the photos at 0.4-0.5 of the whitewash, bluish), not photographs on planes. World heights.
  {const figureStone=new THREE.MeshStandardMaterial({color:'#59646e',roughness:.85});
   // 15.12.15 / 15.19.57 / 15.13.30: separated legs and bent arms, a waist
   // and skirt outline, crowned heads; the upper left has a projecting animal
   // muzzle. Anatomy/robes are estimates, without identifying or engraving figures.
   const baseGeo=new THREE.CylinderGeometry(.23,.28,.16,14),maceGeo=new THREE.CylinderGeometry(.035,.05,1.0,8);
   const figure=(name,x,y,z,folded,side,animalHead=false)=>{
     const f=new THREE.Group();f.name=name;f.position.set(x,y,z);group.add(f);
     stoneMesh(f,'Stage figure lotus base',baseGeo,figureStone,[0,.08,0]);
     for(const s of [-1,1]){
       stoneLoft(f,'Stage figure bearing foot',[[.16,-.045,s*.105,.09,.06],[.19,-.045,s*.105,.105,.065],[.22,-.045,s*.105,.08,.05]],'y',figureStone);
       const knee=folded?s*.10:s*(s===side?.17:.09);
       stoneTube(f,'Stage figure distinct leg',[[-.02,.215,s*.105],[.012,.47,knee],[0,.75,s*.12]],[.050,.063,.079],figureStone,14);
     }
     stoneLoft(f,'Stage figure skirt outline',[[.47,0,0,.095,.155],[.55,0,0,.125,.18],[.70,0,0,.13,.195],[.79,0,0,.115,.145],[.84,0,0,.10,.13]],'y',figureStone);
     stoneLoft(f,'Stage figure shaped torso',[[.78,0,0,.10,.135],[.88,0,0,.12,.16],[1.04,0,0,.15,.205],[1.15,0,0,.145,.21],[1.23,0,0,.085,.12]],'y',figureStone);
     stoneEllipsoid(f,'Stage figure neck',[0,1.285,0],[.06,.095,.07],figureStone);
     stoneEllipsoid(f,'Stage figure head',[0,1.435,0],[.10,.13,.11],figureStone);
     if(animalHead){
       stoneEllipsoid(f,'Stage upper animal muzzle',[-.10,1.435,0],[.095,.055,.062],figureStone);
       for(const s of [-1,1])stoneLoft(f,'Stage upper animal pointed ear',[[1.49,.015,s*.09,.038,.038],[1.56,.02,s*.125,.030,.020],[1.63,.03,s*.13,.007,.007]],'y',figureStone);
     }else stoneEllipsoid(f,'Stage figure plain facial profile',[-.092,1.425,0],[.045,.064,.066],figureStone);
     stoneLoft(f,'Stage figure broad tiered crown',[[1.54,.018,0,.105,.145],[1.59,.018,0,.105,.145],[1.61,.018,0,.095,.12],[1.70,.018,0,.090,.115],[1.72,.018,0,.078,.093],[1.80,.018,0,.025,.032],[1.82,.018,0,.009,.011]],'y',figureStone);
     for(const s of [-1,1]){
       if(folded){stoneBentArm(f,'Stage figure bent prayer arm',[[0,1.12,s*.18],[-.045,.99,s*.22],[-.155,1.105,s*.027]],[.063,.049,.036],figureStone);stoneEllipsoid(f,'Stage figure joined prayer hand',[-.17,1.125,s*.019],[.031,.071,.020],figureStone);}
       else if(s===side){stoneBentArm(f,'Stage figure lowered staff arm',[[0,1.12,s*.18],[-.04,.94,s*.255],[-.095,.76,s*.29]],[.063,.050,.036],figureStone);stoneEllipsoid(f,'Stage figure staff hand',[-.10,.75,s*.30],[.042,.06,.045],figureStone);}
       else{stoneBentArm(f,'Stage figure raised bent arm',[[0,1.12,s*.18],[-.045,1.015,s*.25],[-.115,1.255,s*.28]],[.063,.033,.032],figureStone);stoneEllipsoid(f,'Stage figure raised open hand',[-.12,1.29,s*.282],[.034,.071,.046],figureStone);}
     }
     if(!folded)stoneMesh(f,'Stage figure mace',maceGeo,figureStone,[-.10,.66,side*.31]);
   };
   for(const [n,z,side] of [['left',-7.15,-1],['right',-2.85,1]]){
     box('Stage statue pedestal',58.8,1.485,z,.5,2.97,.5,adjacentWhite,true);
     figure('Stage lower '+n+' stone figure',58.8,2.97,z,false,side);
   }
   for(const [n,z] of [['left',-7],['right',-3]]){
     box('Stage statue bracket',58.8,6.35,z,.42,.3,.42,adjacentWhite);
     figure('Stage upper '+n+' stone figure',58.8,6.5,z,true,0,n==='left');
   }}
  // 14.28.15 (frontal) / 15.19.57 / 15.13.30: either side of the stair a stained concrete terrace
  // stands 1.7 m high (0.6 of the stair height) between white stair cheeks, and the building's
  // plinth above it is white, stepping back in three courses. A dark side flight with white inlays
  // climbs from the south terrace to the porch landing. World heights, after the ADY pass.
  {
   const terraceMap=K.weatheredMap(40127,(_u,v,n,g)=>{
     const runoff=n(36,4)+.55*n(179,12),patch=n(8,6)+.5*n(31,17);
     const wet=THREE.MathUtils.smoothstep(.66*runoff+.46*patch,-.24,.81);
     const moss=THREE.MathUtils.smoothstep(v,.79,.995)*THREE.MathUtils.smoothstep(patch,-.55,.57);
     const value=128-44*wet+15*patch+11*n(127)+9*g-21*moss;
     return [value+6-7*moss,value+1,value-7-4*moss];
   },512,256);
   terraceMap.repeat.set(.5,2/1.7);terraceMap.offset.y=.5;
   const terraceSide=new THREE.MeshStandardMaterial({name:'Stage damp cement terrace sides',map:terraceMap,roughness:1});
   const terraceTop=new THREE.MeshStandardMaterial({name:'Stage weathered terrace paving',map:stainMap(40128,'#898074',[[12,'160,154,144',.4,16,43],[18,'60,56,50',.4,10,36],[8,'74,86,52',.3,8,24]]),roughness:1});
   const terraceFinish=[terraceSide,terraceSide,terraceTop,terraceSide,terraceSide,terraceSide];
   // 14.59.54: north of the stair the terrace stops at the low concrete platform (0.8 m, kept);
   // from there on only the building's own plinth shows behind it.
   for(const [zc,len] of [[-9.05,2.7],[.8,7.2]]){
     box('Adjacent building forecourt terrace',58.35,.85,zc,3.3,1.7,len,terraceFinish,true);K.surface(58.35,zc,3.3,len,1.7);} // x 56.7..60: clear of the tour's path at x 56.2
   for(const [zc,d,top] of [[-7.3,.8,1.69],[-2.95,.3,1.7]]){
     // Recess the cheek faces where the separate figure pedestals align with them.
     box('Adjacent building stair white cheek',57.85,top/2,zc,2.3,top,d-.006,stagePaleConcrete);
     K.blocker(57.85,zc,2.3,d,0,top);K.surface(57.85,zc,2.3,d,top);}
   for(const [za,zb] of [[-15,-7.5],[-.7,5]])for(const [k,proj] of [.30,.18,.06].entries())
     box('Adjacent building white moulded plinth',60-proj/2,1.87+k*.34,(za+zb)/2,proj,.34,zb-za,k===0?stagePaleConcrete:adjacentWhite);
   box('Adjacent building white moulded plinth',59.97,2.21,-1.6,.06,1.02,1.8,adjacentWhite);
   for(const z of [-7.05,-2.95])box('Adjacent building porch pier white facing',58.99,2.21,z,.02,1.02,.92,adjacentWhite);
   steps('Adjacent building terrace side flight',59.55,-1.6,1.1,1.8,'-z',1.7,2.82,6,new THREE.MeshStandardMaterial({color:'#3c3f42',roughness:.6}));
   // its forecourt side is whitewashed like the plinth courses (14.28.15 shows no dark flank there)
   for(let i=0;i<6;i++)box('Adjacent building side flight white flank',58.995,1.7+(i+1)*1.12/12,-.85-i*.3,.02,(i+1)*1.12/6,.308,adjacentWhite);
   for(let i=0;i<6;i++)for(const dx of [-.25,.25])box('Adjacent building side flight white inlay',59.55+dx,1.7+(i+.5)*1.12/6,-.696-i*.3,.12,.05,.008,adjacentWhite);}
  K.labels.push({text:'Adjacent building',position:[60,11.7,-5]});
  // 15.20.13 and 15.28.26: the same shop, beside the adjacent two-storey
  // building, on the lake's eastern edge. The frontage faces -X, like its neighbor.
  // In the across-lake view, the shop is left of the adjacent building (-Z).
  const shopCream=K.M.plaster.clone();shopCream.color.set('#ebe8e0'); // 14.59.54 / 15.02.00: whitewashed, not cream
  const shopWhite=K.M.plaster.clone();shopWhite.color.set('#e4e0d5');
  const shopBlue=K.M.blue.clone();shopBlue.color.set('#849b96');
  const shopWood=K.M.wood.clone();shopWood.color.set('#665046');
  const sb=(n,a,y,depth,w,h,d,m=shopWhite,solid=false)=>box('Shop '+n,60+depth,y,-25-a,d,h,w,m,solid);
  // The shop is authored on level ground and lifted with its lawn at the end of this block.
  const shopLift=[[group.children.length,K.colliders.length,K.surfaces.length]];
  sb('long white shopfront body',0,1.79,4.2,18.4,3.08,4.0,shopWhite,true);
  sb('dark damp wall base',0,.46,2.185,18.45,.48,.06,materials.basalt);
  sb('raised veranda slab',0,.19,1.14,18.8,.22,2.65,materials.path);
  K.surface(61.14,-25,2.65,18.8,.30);
  sb('mossy platform front',0,.15,-.20,18.9,.22,.12,materials.wetStone);
  // 15.20.13 / 14.59.54: a broad mown lawn runs from the tank rail to the shop,
  // crossed lengthwise by a worn red laterite footpath about 3 m from the veranda.
  // 15.13.26 / 14.59.54: the lawn lies three risers above the lane end (in 14.59.54 the three
  // step edges only space evenly, about 0.85 m apart, if each is 0.15 m higher than the last),
  // so it is a slab LAWN high from the tank parapet to the shop and the stage. It stops short
  // of the east bank stair's head, where one more step comes up from the stair's threshold.
  shopLift.push([group.children.length,K.colliders.length,K.surfaces.length]);
  const lawnTop=LAWN+.036;
  for(const [xa,za,zb] of [[50.24,-43.5,-23.5],[50.85,-23.5,-20.8],[50.24,-20.8,-12.3]]){
    box('Shop-front lawn beside the tank',(xa+60)/2,lawnTop/2,(za+zb)/2,60-xa,lawnTop,zb-za,verge);
    K.surface((xa+60)/2,(za+zb)/2,60-xa,zb-za,lawnTop);}
  box('east bank lawn step',50.65,.135,-22.15,.4,.27,2.7,materials.basalt);K.surface(50.65,-22.15,.4,2.7,.27);
  // The path starts beside the far end of the veranda and bends toward the lane steps.
  {const path=box('Shop-front worn laterite footpath',56.75,lawnTop-.015,-24.3,1.35,.04,22.4,lateritePath);path.rotation.y=-.165;
    K.surface(56.75,-24.3,2.6,22.4,lawnTop+.005);}
  box('Footpath widening at the lane steps',55.0,lawnTop-.014,-13.5,2.2,.04,1.4,lateritePath);
  // 15.20.13: in front of the shop's south half the path spreads into a broad, irregular worn patch
  // that narrows towards the far end of the veranda. Own seed, so no later planting shifts.
  {let n=44021;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
   for(const [k,[cx,cz,rx,rz]] of [[55.7,-15.4,1.3,2.1],[56.4,-18.8,1.7,3.4],[57.3,-23.2,1.4,3.0],[58.7,-24.2,1.1,1.2],[57.6,-27.6,1.0,2.2]].entries()){
     const y=lawnTop+.008+k*.002,pos=[cx,y,cz],uv=[cx*.5,cz*.5],idx=[],rad=Array.from({length:20},()=>.68+r()*.32);
     for(let i=0;i<=20;i++){const a=i/20*Math.PI*2,q=rad[i%20],vx=cx+Math.cos(a)*rx*q,vz=cz+Math.sin(a)*rz*q;pos.push(vx,y,vz);uv.push(vx*.5,vz*.5);if(i)idx.push(0,i+1,i);}
     const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
     const m=new THREE.Mesh(g,lateritePath);m.name='Shop-front worn laterite patch';m.receiveShadow=true;group.add(m);}}
  // 14.59.54 / 15.13.26: three broad concrete steps climb from the lane end to the lawn. A raised
  // concrete platform with a drain opening stands to their right.
  const laneConcrete=materials.mortar.clone();laneConcrete.color.set('#8d877c');
  steps('Lane-end concrete steps up to the lawn',52.4,-8.95,5.0,3.3,'-z',0,lawnTop,3,laneConcrete);
  box('Lane-end top landing',52.7,lawnTop/2,-11.45,5.6,lawnTop,1.7,laneConcrete);K.surface(52.7,-11.45,5.6,1.7,lawnTop);
  // 14.59.54: beside the steps lies a low run of grey cover slabs with a square drain opening, about
  // level with the lawn; behind it stands a taller block, whitewashed and black-stained.
  box('Lane-end raised concrete platform',57.1,.28,-11.6,1.0,.56,2.4,laneConcrete,true);
  for(const z of [-11.2,-12.0])box('Platform cover slab joint',57.1,.561,z,1.0,.004,.025,materials.darkSoil);
  box('Lane-end stained whitewashed block',58.25,.575,-11.6,1.3,1.15,2.4,pavilionGrey,true);
  box('Platform dark drain opening',56.595,.30,-11.0,.02,.2,.3,materials.darkSoil);
  // 14.59.54: the steps are weathered concrete, pink-brown with laterite dust on the treads, with
  // paler worn patches and darker soiled risers; the platform is grey on top with black-stained sides.
  {const mk=(name,map)=>{const m=new THREE.MeshStandardMaterial({map,roughness:1});m.name=name;return m;};
   const tread=mk('lane-end concrete tread',stainMap(7741,'#8f7d75',[[10,'196,182,172',.5,20,60],[16,'118,74,54',.4,10,40],[12,'58,54,48',.35,8,30]],3,1));
   const riser=mk('lane-end concrete riser',stainMap(7742,'#6c594f',[[14,'38,34,30',.5,10,40],[12,'128,78,56',.4,10,36],[6,'150,138,128',.3,10,30]],3,1));
   const platTop=mk('lane-end platform top',stainMap(7743,'#7e7e7c',[[8,'170,170,168',.45,20,60],[14,'52,50,46',.45,10,36],[6,'70,80,52',.3,10,30]]));
   const platSide=mk('lane-end platform stained side',stainMap(7744,'#5f5955',[[18,'26,25,23',.6,12,46],[8,'120,116,110',.35,10,30],[8,'62,74,44',.35,10,28]],2,1));
   for(const o of group.children){if(!o.isMesh||o.material!==laneConcrete||!o.geometry.groups||o.geometry.groups.length!==6)continue;
     const plat=o.name.includes('platform'),s=plat?platSide:riser,t=plat?platTop:tread;o.material=[s,s,t,s,s,s];}}
  shopLift.push([group.children.length,K.colliders.length,K.surfaces.length]);
  // User's note: no wooded mound, hill stair, white block or shed beyond the tank's
  // south-east corner (the earlier reading of 15.20.13 / 15.28.26 is withdrawn).
  // Broken grassy edges and the narrow concrete threshold step.
  sb('front entry shallow step',-.8,.075,-.42,2.1,.15,.42,materials.mortar);K.surface(59.58,-24.2,.42,2.1,.15);
  // 15.20.13: no masonry post stands in front of the cream block or the first shutter bay; the
  // tiles end on a bracket there and the sheet beyond hangs on one thin pole.
  for(const a of [-1.7,2.4,6.7,9.0]){
    sb('white veranda post',a,1.64,.12,.22,2.68,.24,shopWhite,true);
    sb('black veranda post foot',a,.69,.12,.25,.78,.27,materials.basalt);
  }
  // 15.20.13 (good pose) / 14.59.54: the cream end block is one plane from eave to ground,
  // about 0.45 m proud of the shop wall, with a black damp base. The veranda runs on in front
  // of it under a corrugated sheet; there is no window in its lower wall.
  sb('cream end lower block',-7.2125,1.55,1.975,3.975,3.1,.45,shopCream,true);
  sb('cream end lower block damp base',-7.2125,.33,1.735,3.975,.66,.04,materials.basalt);
  // Shutter bays. 15.20.13: the bay beside the cream block spans z -23.4..-20.2, pale blue-grey
  // boards either side of a dark brown barred centre about 1.9 m wide (measured: boards 0.57 of
  // the lit wall beside them, centre almost black).
  const shopBoardBlue=K.M.plaster.clone();shopBoardBlue.color.set('#8a9aa2');
  const shopBrown=K.M.plaster.clone();shopBrown.color.set('#4a332b'); // the wood map renders black here
  for(const [a,w] of [[-3.2,3.2],[.4,3.2],[4.4,2.3]]){
    const first=a<-3;
    sb('pale shutter surround',a,1.82,2.14,w+.28,2.37,.12,shopBlue);
    sb('recessed dark shutter bay',a,1.82,2.055,w,2.16,.035,materials.darkSoil);
    for(let i=0;i<Math.round(w/.32);i++){
      const off=-w/2+.16+i*.32;
      sb('vertical timber shutter board',a+off,1.82,2.02,.27,2.09,.04,first?(Math.abs(off)<.9?shopBrown:shopBoardBlue):shopWood);
    }
    for(const y of [.80,2.74])sb('shutter timber crossbar',a,y,1.98,first?1.92:w,.075,.05,first?shopBrown:shopWood);
  }
  for(const a of [.4,4.4]){
    for(let j=0;j<13;j++)sb('shopfront vertical grille',a-1.12+j*.185,1.64,1.86,.024,2.05,.028,materials.mortar);
    sb('shopfront grille middle rail',a,1.28,1.83,2.3,.04,.03,materials.mortar);
  }
  sb('small far-left window',7.7,1.86,2.165,.62,1.01,.075,shopWood);
  // Long mossy tiled lean-to with a patched sheet strip along the lower eave.
  const shopAwning=new THREE.Group();shopAwning.name='Shop long weathered awning';group.add(shopAwning);K.roofs.push(shopAwning);
  // 15.20.13: the tiles stop at the cream block (z about -19.5); a corrugated sheet goes on from there.
  const awningPoints=[59.48,2.87,-34.65,59.48,2.87,-19.67,63.65,4.40,-19.67,63.65,4.40,-34.65];
  const awningGeo=new THREE.BufferGeometry();awningGeo.setAttribute('position',new THREE.Float32BufferAttribute(awningPoints,3));awningGeo.setIndex([0,2,1,0,3,2]);awningGeo.computeVertexNormals();
  const roofMaterial=darkTile.clone();roofMaterial.side=THREE.DoubleSide;
  const awningBase=new THREE.Mesh(awningGeo,roofMaterial);awningBase.name='Shop sloping awning underside';shopAwning.add(awningBase);
  const tileGeo=new THREE.BoxGeometry(1,1,1),tileCols=52,tileCount=12*tileCols;
  const shopTiles=new THREE.InstancedMesh(tileGeo,roofMaterial,tileCount);shopTiles.name='Shop overlapping weathered tile courses';
  const tilePose=new THREE.Object3D(),slope=Math.atan2(1.53,4.17);
  for(let row=0;row<12;row++)for(let col=0;col<tileCols;col++){
    const x=59.57+row*.344,z=-34.5+col*.288;
    tilePose.position.set(x,2.87+(x-59.48)*1.53/4.17+.025,z);tilePose.rotation.set(0,0,slope);tilePose.scale.set(.40,.055,.278);tilePose.updateMatrix();shopTiles.setMatrixAt(row*tileCols+col,tilePose.matrix);
    shopTiles.setColorAt(row*tileCols+col,new THREE.Color().setHSL(.07+(col%4)*.008,.12+(row%3)*.055,.20+((row*13+col*7)%11)*.018));
  }
  shopTiles.instanceMatrix.needsUpdate=true;shopTiles.instanceColor.needsUpdate=true;shopAwning.add(shopTiles);
  for(const a of [-.6,3.2]){
    const sheet=sb('patched corrugated eave',a,3.02,.15,2.0,.06,1.12,materials.mortar);sheet.rotation.z=slope;group.remove(sheet);shopAwning.add(sheet);
    for(let j=0;j<15;j++){
      const rib=sb('patch sheet narrow ridge',a-.94+j*.134,3.055,.15,.028,.025,1.12,materials.basalt);rib.rotation.z=slope;group.remove(rib);shopAwning.add(rib);
    }
  }
  for(const a of [-5.3,-1.7,2.4,6.7,9])K.beam(shopAwning,'Shop exposed awning rafter',[59.45,2.80,-25-a],[63.60,4.32,-25-a],.075,shopWood);
  // 15.20.13 (pixels projected through its pose): a dark corrugated sheet over the veranda in
  // front of the cream block, z -19.6..-15.3, meeting the wall at 3.3 m just under the vent and
  // falling to 2.6 m at its outer edge. Measured in the photo at 0.45 of the lit wall beside it.
  {const sheetMat=new THREE.MeshStandardMaterial({color:'#48484b',roughness:.9}),ribMat=new THREE.MeshStandardMaterial({color:'#39393b',roughness:.9}),tilt=Math.atan2(.7,2.15),len=Math.hypot(2.15,.7);
   const sheet=box('Shop corrugated end awning',60.675,2.95,-17.45,len,.03,4.3,sheetMat,false,shopAwning);sheet.rotation.z=tilt;
   for(let i=0;i<20;i++){const rib=box('Shop corrugated end awning rib',60.675,2.972,-19.49+i*.215,len,.022,.06,ribMat,false,shopAwning);rib.rotation.z=tilt;}}
  const dryTufts=new THREE.InstancedMesh(new THREE.ConeGeometry(.025,1,3),materials.dryPalm,160);dryTufts.name='Shop dry grass in weathered roof tiles';
  for(let i=0;i<160;i++){
    const centers=[[60.10,-33.1,.55,1.0],[61.75,-23.8,.65,1.25],[62.50,-22.2,.43,.75]];
    const [cx,cz,rx,rz]=centers[i%3],angle=i*2.39996,r=Math.sqrt(((i*37)%157)/157);
    const x=cx+Math.cos(angle)*rx*r,z=cz+Math.sin(angle)*rz*r,h=.16+(i%9)*.045;
    tilePose.position.set(x,2.87+(x-59.48)*1.53/4.17+h/2,z);tilePose.rotation.set(.18*Math.sin(i),i*2.4,.22*Math.cos(i));tilePose.scale.set(1,h,1);tilePose.updateMatrix();dryTufts.setMatrixAt(i,tilePose.matrix);
  }
  dryTufts.instanceMatrix.needsUpdate=true;shopAwning.add(dryTufts);
  // Higher rear block to photo-left and the small cream tower beside the neighbor.
  sb('upper white rear block',4.2,4.58,4.65,8.8,2.52,4.5,shopWhite,true);
  const shopUpperRoof=K.hipRoof(group,'Shop rear tiled roof',0,0,9.55,5.05,5.91,1.13,darkTile);shopUpperRoof.rotation.y=Math.PI/2;shopUpperRoof.position.set(64.65,0,-29.2);
  // 15.20.13 / 14.59.54: the weathered concrete terrace box is not on top of the tiled rear
  // block but beside it, between that block and the cream end block (z -24.8..-19.8, about
  // 4.45..5.8 m up), with a lilac-washed wall under it behind the lean-to.
  {const terraceGrey=K.M.plaster.clone();terraceGrey.color.set('#c6c7c3');
   const lilac=K.M.plaster.clone();lilac.color.set('#9a879e');
   sb('upper lilac link wall',-2.7125,3.885,4.3,5.025,1.13,3.8,lilac);
   sb('upper terrace slab',-2.7125,4.53,4.1,5.025,.16,4.2,terraceGrey);
   sb('upper weathered terrace parapet',-2.7125,5.125,2.1,5.025,1.35,.2,terraceGrey);
   sb('upper terrace side parapet',-2.7125,5.125,6.1,5.025,1.35,.2,terraceGrey);}
  // The ventilator is recessed through the front shell of the cream block. Front plane x 61.75
  // from eave to ground and the end wall one plane at z -15.8 (14.59.54); the jali is a tall
  // narrow one, 0.5 x 1.05 m centred 3.86 m up, just above the sheet (15.20.13 projected).
  sb('cream end upper block',-7.2175,4.16,4.58,3.985,2.12,3.74,shopCream,true);
  for(const [a,w] of [[-8.23,1.96],[-5.9875,1.525]])sb('cream ventilator side masonry',a,4.16,2.23,w,2.12,.96,shopCream,true);
  sb('cream ventilator lower masonry',-7,3.2175,2.23,.5,.235,.96,shopCream,true);
  sb('cream ventilator upper masonry',-7,4.8025,2.23,.5,.835,.96,shopCream,true);
  K.hipRoof(group,'Shop cream end hipped tile roof',64.1,-17.79,5.5,4.75,5.25,1.02,darkTile);
  sb('end block ventilator dark interior',-7,3.86,2.30,.50,1.05,.018,materials.darkSoil);
  // 14.59.54: the end wall facing the stage has a small square pierced vent high up and a
  // dark damp band along its foot.
  box('Shop end wall pierced ventilator',63.5,3.85,-15.79,.5,.5,.03,materials.darkSoil);
  for(const o of [-.085,.085]){box('Shop end wall ventilator bar',63.5+o,3.85,-15.775,.035,.5,.03,shopCream);box('Shop end wall ventilator bar',63.5,3.85+o,-15.775,.5,.035,.03,shopCream);}
  box('Shop end wall damp stain',64.0,.42,-15.785,4.5,.84,.02,new THREE.MeshStandardMaterial({color:'#3f4238',roughness:1}));
  const shopVentShape=new THREE.Shape();
  shopVentShape.moveTo(-.25,-.525);shopVentShape.lineTo(.25,-.525);shopVentShape.lineTo(.25,.525);shopVentShape.lineTo(-.25,.525);shopVentShape.closePath();
  // Six rows of chamfered openings retain the diagonals visible in 15.20.13.
  for(let row=0;row<6;row++)for(let col=0;col<3;col++){
    const x=(col-1)*.155,y=(row-2.5)*.166,hole=new THREE.Path();
    for(const [i,[dx,dy]] of [[-.056,-.047],[-.028,-.069],[.056,-.047],[.056,.047],[.028,.069],[-.056,.047]].entries()) {
      if(i===0)hole.moveTo(x+dx,y+dy);else hole.lineTo(x+dx,y+dy);
    }
    hole.closePath();shopVentShape.holes.push(hole);
  }
  const shopVent=new THREE.Mesh(new THREE.ExtrudeGeometry(shopVentShape,{depth:.075,bevelEnabled:false}),shopCream);
  shopVent.name='Shop pierced cream masonry ventilator';shopVent.rotation.y=-Math.PI/2;shopVent.position.set(61.94,3.86,-18);group.add(shopVent);
  // The photo separates a plank bench on laterite blocks from a grey stone seat.
  const benchLaterite=K.M.plaster.clone();benchLaterite.color.set('#99634c');
  const benchStone=K.M.plaster.clone();benchStone.color.set('#777970');
  // Both benches stand in front of the blue shutter bay (15.20.13), clear of the cream block.
  for(const a of [-3.15,-1.65])for(const y of [.415,.605])sb('laterite bench support course',a,y,1.03,.45,.18,.63,benchLaterite);
  sb('short timber shop bench',-2.40,.735,1.03,2.22,.08,.76,shopWood);
  sb('long grey masonry bench slab',-4.25,.76,1.53,1.9,.14,.62,benchStone);
  for(const a of [-5.0,-3.5])sb('grey masonry bench leg',a,.505,1.53,.24,.41,.55,benchStone);
  for(let j=0;j<24;j++){
    const a=2.6+(j%5)*.21,y=.42+Math.floor(j/8)*.15,depth=1.44+(Math.floor(j/5)%3)*.19;
    instance('Shop coconut pile',sphere,materials.coconut,[60+depth,y+LAWN,-25-a],[.14,.17,.15]);
  }
  sb('yellow bottle crate',-8,.52,1.22,.70,.41,.55,new THREE.MeshStandardMaterial({color:'#b4a33d',roughness:.94}));
  for(let i=0;i<6;i++)K.cylinder(group,'Shop green glass bottle',61.1+(i%2)*.15,.84,-17.22+Math.floor(i/2)*.15,.045,.054,.28,materials.wetStone,8);
  sb('small shop wooden stool top',-7.0,.90,.70,.66,.10,.55,shopWood);
  for(const a of [-7.24,-6.76])for(const depth of [.48,.92])sb('shop stool leg',a,.59,depth,.07,.58,.07,shopWood);
  // Original hanging sign: UV crop of lettering only, preserving the photograph.
  const shopSignMap=new THREE.TextureLoader().load('./assets/shop-temple-side.jpg');shopSignMap.colorSpace=THREE.SRGBColorSpace;
  const shopSignGeo=new THREE.PlaneGeometry(.47,.31),signUV=shopSignGeo.attributes.uv; // 15.20.13: the board is about a fifth of the pole's height
  const signCorners=[[1460,635],[1534,703],[1422,678],[1500,745]];
  for(let i=0;i<4;i++)signUV.setXY(i,signCorners[i][0]/1824,1-signCorners[i][1]/1368);
  const shopSign=new THREE.Mesh(shopSignGeo,new THREE.MeshStandardMaterial({map:shopSignMap,roughness:1,side:THREE.DoubleSide}));
  shopSign.name='Shop photographed hanging sign';shopSign.position.set(59.82,1.38,-16.6);shopSign.rotation.y=-Math.PI/2;shopSign.rotateZ(-.34);group.add(shopSign);
  K.cylinder(group,'Shop slender sign pole',59.87,1.37,-16.6,.024,.027,2.64,materials.mortar,8); // carries the sheet's outer edge
  // Rain gutter/drain beside the end block, with an open ditch behind its lip.
  box('Shop side open drain bottom',64.0,.025,-15.24,7.5,.04,.34,materials.wetStone);
  for(const z of [-15.47,-15.02])box('Shop side drain concrete lip',64,.11,z,7.5,.18,.12,materials.mortar);
  // Lift the shop (everything above except the lawn and the lane-end pieces) onto the lawn,
  // and raise the ground it stands on.
  {const end=[group.children.length,K.colliders.length,K.surfaces.length];
   for(const [a,b] of [[shopLift[0],shopLift[1]],[shopLift[2],end]]){
     for(const o of group.children.slice(a[0],b[0]))o.position.y+=LAWN;
     for(const c of K.colliders.slice(a[1],b[1])){c.bottom+=LAWN;c.top+=LAWN;}
     for(const s of K.surfaces.slice(a[2],b[2]))s.y+=LAWN;}
   box('Shop raised ground',64.15,lawnTop/2,-25.75,8.3,lawnTop,21.5,K.M.earth);K.surface(64.15,-25.75,8.3,21.5,lawnTop);}
  K.labels.push({text:'Lakeside shop',position:[60.1,3.6+LAWN,-25]});
  // 15.20.13: a big dark broadleaf tree stands beyond the veranda's north end, its crown over the
  // far half of the lean-to. Own seed, restored after, so the other planting keeps its placement.
  {const saved=seed;seed=152013;broadleaf(61.5,-38.5,12,5.5);seed=saved;}
  // 15.13.26 / 15.14.07: a concrete lamp pole stands on the lawn just inside the tank's
  // south-east corner, its lamp arm over the bank, wires running to the shop eave and the
  // stage; a thinner pole stands further along the lawn.
  {K.cylinder(group,'Lawn concrete utility pole',50.9,LAWN+3.75,-12.6,.09,.11,7.5,materials.mortar,9,true);
   box('Lawn utility pole crossarm',50.9,LAWN+6.9,-12.6,.08,.08,1.25,materials.mortar);
   K.beam(group,'Lawn utility pole lamp arm',[50.9,LAWN+6.6,-12.6],[49.7,LAWN+6.75,-12.6],.04,'metal');
   box('Lawn utility pole lamp',49.62,LAWN+6.72,-12.6,.34,.07,.14,materials.mortar);
   K.cylinder(group,'Lawn thin utility pole',52.5,LAWN+3.35,-32.5,.07,.08,6.7,materials.mortar,9,true);
   for(const [to,sag,dz] of [[[61.5,5.2+LAWN,-17.6],.45,-.5],[[61.5,5.2+LAWN,-16.8],.5,.5],[[59.4,9.4,-9],.6,0]]){
     const a=new THREE.Vector3(50.9,LAWN+6.9,-12.6+dz),b=new THREE.Vector3(...to),mid=a.clone().lerp(b,.5);mid.y-=sag;
     const wire=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,mid,b]),18,.009,4,false),materials.mortar);wire.name='Lawn utility pole wires';group.add(wire);}
   // The thin pole stood bare in the lawn: a short crossarm and two lines from the lamp pole carry the run on.
   box('Lawn thin pole crossarm',52.5,LAWN+6.55,-32.5,.9,.07,.07,materials.mortar);
   for(const dx of [-.4,.4]){const a=new THREE.Vector3(50.9+dx*.3,LAWN+7.2,-12.6),b=new THREE.Vector3(52.5+dx,LAWN+6.6,-32.5),mid=a.clone().lerp(b,.5);mid.y-=.8;
     const wire=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,mid,b]),22,.009,4,false),materials.mortar);wire.name='Lawn utility pole wires';group.add(wire);}}
  // The roofed tank-side structure is the long bathing arcade above.
  // There is no separate tiny gatehouse on the intervening boundary.
  function laneHouse(name,x,z,w,d,h,front){ // roofs use darkTile, defined with the materials
    box(name+' white walls',x,h/2+.15,z,w,h,d,'plaster',true);
    box(name+' red oxide base',x,.40,z,w+.03,.55,d+.03,'red');
    K.hipRoof(group,name+' weathered tiled roof',x,z,w+1.1,d+1.2,h+.25,1.15,darkTile);
    const face=z+front*(d/2+.025);
    box(name+' dark doorway',x-.8,1.2,face,.87,2.1,.04,'wood');
    for(const xx of [x-2.1,x+1.45])box(name+' dark small window',xx,1.65,face,.56,.85,.04,'wood');
  }
  // Its placement is estimated; keep this low outbuilding clear of the now
  // family-confirmed road on the house-facing side of the temple.
  // 15.19.57: nothing stands between the temple entrance's east end and the stage building.
  // User's note (lane-right.jpg): the houses along the lane stand further off. The cottage is
  // about 27 m from the house's west end and the porch at the bend about 52 m, so the cottage,
  // the salmon house behind it and the bend itself move west.
  const cottageShift=-12,cottageMark=[[group.children.length,K.colliders.length,K.surfaces.length]];
  laneHouse('Western lane right cottage',-28,-13.0,8.2,5.4,2.6,1);
  // 14.28.26 / 15.15.26: a salmon-pink two-storey house stands up the slope behind the western
  // cottage, its roof above the cottage's. Placement estimated; its base runs below grade.
  {const salmon=K.M.plaster.clone();salmon.color.set('#e7a08e');
   box('Slope salmon-pink house walls',-36,2.2,-21.5,7.2,6.4,6.4,salmon,true);
   for(const xx of [-38.2,-33.8])for(const y of [1.6,4.2])box('Slope salmon-pink house window',xx,y,-18.28,1.0,1.1,.05,'wood');
   // lane-right / 15.14.02 / 15.11.58 resolve a flat pink parapet and a black tank,
   // not a tiled hip. Retain the reviewed walls/placement; parapet/tank sizes are estimates.
   const roofStart=group.children.length;
   box('Slope salmon-pink house flat roof slab',-36,5.48,-21.5,7.4,.16,6.6,materials.roofConcrete);
   for(const z of [-24.615,-18.385])box('Slope salmon-pink house flat roof parapet',-36,5.80,z,7.2,.48,.17,salmon);
   for(const x of [-39.515,-32.485])box('Slope salmon-pink house flat roof parapet',x,5.80,-21.5,.17,.48,6.06,salmon);
   const tankMat=new THREE.MeshStandardMaterial({color:'#252825',roughness:.88});
   K.cylinder(group,'Slope salmon-pink house black roof tank',-36.6,6.01,-22.1,.43,.43,.90,tankMat,20);
   for(const y of [5.79,6.06,6.33])K.cylinder(group,'Slope salmon-pink house tank rib',-36.6,y,-22.1,.446,.446,.026,tankMat,20);
   K.cylinder(group,'Slope salmon-pink house tank lid',-36.6,6.475,-22.1,.44,.44,.03,tankMat,20);
   K.roofs.push(...group.children.slice(roofStart));}
  cottageMark[0].push(group.children.length,K.colliders.length,K.surfaces.length);
  // 15.28.49: a small tiled shed with bare laterite walls stands against the house's west end,
  // beside the foot of the outside stair (14.46.51 shows the neighbouring house, not this ground).
  {const lat=new THREE.MeshStandardMaterial({color:'#9c6048',roughness:.97});
   // Photo review (close view 15.28.49): pale limewash worn through to the laterite, a gable roof
   // with its ridge along the house wall, and a low hatch under the eave rather than a door.
   const limewash=new THREE.MeshStandardMaterial({color:'#c3d2cd',roughness:.97});
   box('House west shed limewashed walls',-20.2,.95,2.0,3.8,1.9,4.0,limewash,true);
   for(const [x,y,w,h] of [[-21.6,.5,.3,.25],[-21.0,.75,.4,.2],[-20.5,.4,.25,.3],[-19.9,.85,.35,.15],[-19.4,.55,.3,.3],[-19.0,.3,.2,.2],[-18.6,.7,.15,.25]])box('House west shed exposed laterite patch',x,y,-.012,w,h,.02,lat);
   box('House west shed damp base band',-20.2,.25,-.014,3.8,.5,.02,new THREE.MeshStandardMaterial({color:'#3a3d33',roughness:1}));
   box('House west shed dark hatch',-20.3,1.68,-.005,1.85,.45,.03,materials.darkSoil);
   box('House west shed east doorway',-18.29,.9,2.0,.03,1.7,.7,materials.darkSoil);
   const r=K.gableRoof(group,'House west shed weathered tiled roof',-20.0,1.9,5.4,5.0,1.9,1.55,darkTile);K.roofs.push(r);}
  // 14.46.51 resolves the roadside facade: raised door between barred
  // windows and a shallow white projection with a half-height brown shutter.
  const cottageWood=new THREE.MeshStandardMaterial({color:'#664239',roughness:.96});
  cottageMark.push([group.children.length,K.colliders.length,K.surfaces.length]);
  box('Western cottage dark raised foundation',-28,.225,-13,8.24,.45,5.44,materials.wetStone);
  // 14.46.51: the red dado runs about 0.8 m up the wall above the dark foundation.
  box('Western cottage red dado',-28,.83,-13,8.25,.76,5.45,'red');
  group.getObjectByName('Western lane right cottage dark doorway').position.y=1.50;
  for(let i=0;i<3;i++){
    const top=.45-i*.15,z=-10.275+.14+i*.28;
    box('Western cottage worn doorstep',-28.8,top/2,z,1.05,top,.30,materials.path);
    K.surface(-28.8,z,1.05,.30,top);
  }
  for(const x of [-30.1,-26.55]){
    for(let j=0;j<7;j++)box('Western cottage narrow window iron bar',x-.22+j*.073,1.65,-10.24,.017,.78,.018,materials.mortar);
    for(const dx of [-.31,.31])box('Western cottage small window timber jamb',x+dx,1.65,-10.24,.055,.94,.08,cottageWood);
  }
  box('Western cottage projecting white shutter bay',-24.95,1.48,-10.15,1.95,2.35,.36,'plaster');
  box('Western cottage shutter bay dark sill',-24.95,.345,-9.951,1.95,.08,.045,materials.wetStone);
  box('Western cottage recessed brown half shutter',-24.95,2.04,-9.951,1.25,.71,.045,cottageWood);
  for(let j=0;j<9;j++)box('Western cottage shutter horizontal louvre',-24.95,1.72+j*.077,-9.915,1.20,.018,.025,materials.darkSoil);
  // 14.46.51 shows a continuous low corrugated awning over the door/window/shutter
  // facade, with the tiled hip immediately behind it. Roof ownership behind the cottage
  // is ambiguous: keep that hip rather than replacing it with a full-building sheet roof.
  // The 1.3 m depth / .22 m fall are conservative estimates at the existing facade bounds.
  {const x0=-32.65,x1=-23.35,back=-10.6,front=-9.3,fall=.22,thickness=.032,steps=248;
   const positions=[],uv=[];
   const ridge=x=>.006*(1+Math.cos((x-x0)*Math.PI*2/.15));
   const y=(x,z)=>2.87-fall*(z-back)/(front-back)+ridge(x);
   const vertex=p=>{positions.push(...p);uv.push(p[0]*.5,p[2]*.5);};
   const quad=(a,b,c,d)=>{for(const p of [a,b,c,a,c,d])vertex(p);};
   for(let i=0;i<steps;i++){
     const a=x0+(x1-x0)*i/steps,b=x0+(x1-x0)*(i+1)/steps;
     const ab=[a,y(a,back),back],af=[a,y(a,front),front],bb=[b,y(b,back),back],bf=[b,y(b,front),front];
     const lower=p=>[p[0],p[1]-thickness,p[2]],alb=lower(ab),alf=lower(af),blb=lower(bb),blf=lower(bf);
     quad(ab,af,bf,bb);quad(alb,blb,blf,alf); // outward top and underside
     quad(af,alf,blf,bf);quad(alb,ab,bb,blb); // front and rear thickness
   }
   for(const [x,left] of [[x0,true],[x1,false]]){
     const a=[x,y(x,back),back],b=[x,y(x,back)-thickness,back],c=[x,y(x,front)-thickness,front],d=[x,y(x,front),front];
     if(left)quad(a,b,c,d);else quad(d,c,b,a);
   }
   const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
   const sheetMat=new THREE.MeshStandardMaterial({color:'#8e8e80',roughness:.94});
   const canopy=new THREE.Mesh(geometry,sheetMat);canopy.name='Western cottage continuous corrugated front awning';canopy.castShadow=canopy.receiveShadow=true;group.add(canopy);K.roofs.push(canopy);
   box('Western cottage awning wall bearing',-28,2.775,-10.3,8.2,.05,.12,cottageWood);
   const slope=Math.atan(fall/(front-back)),depth=Math.hypot(front-back,fall);
   for(const x of [-31.6,-30.4,-29.2,-28,-26.8,-25.6,-24.4]){
     const r=box('Western cottage awning timber rafter',x,2.76+ridge(x)-thickness-.025/Math.cos(slope),(back+front)/2,.055,.05,depth,cottageWood);
     r.rotation.x=slope;K.roofs.push(r);
   }
   K.roofs.push(group.getObjectByName('Western cottage awning wall bearing'));}
  cottageMark[1].push(group.children.length,K.colliders.length,K.surfaces.length);
  for(const [m0,c0,s0,m1,c1,s1] of cottageMark){const rise=roadRise(-28+cottageShift)-roadRise(-28);
    for(const m of group.children.slice(m0,m1)){m.position.x+=cottageShift;m.position.y+=rise;}
    for(const c of K.colliders.slice(c0,c1)){c.minX+=cottageShift;c.maxX+=cottageShift;c.top+=rise;}
    for(const f of K.surfaces.slice(s0,s1)){f.x+=cottageShift;f.y+=rise;}}

  // 14.46.51: a single-storey house under its hipped tile roof; no pink upper floor over it.
  const bendMeshes=group.children.length,bendColliders=K.colliders.length,bendSurfaces=K.surfaces.length;
  laneHouse('White porch at the lane bend',-44.5,-.7,6.4,5.4,2.7,-1);
  box('Lane bend porch red parapet',-44.5,.70,-4.65,5.8,.65,.20,'red');
  for(const x of [-47.25,-41.75])box('Lane bend porch white column',x,1.8,-4.62,.23,2.8,.25,'plaster',true);
  K.gableRoof(group,'Lane bend little porch roof',-44.5,-4.1,7.0,2.4,3.2,.6,darkTile);
  const bendShift=-19.5,bendRise=roadRise(-44.5+bendShift);
  for(const m of group.children.slice(bendMeshes)){m.position.y+=bendRise;m.position.x+=bendShift;}
  for(const c of K.colliders.slice(bendColliders)){c.bottom+=bendRise;c.top+=bendRise;c.minX+=bendShift;c.maxX+=bendShift;}
  for(const f of K.surfaces.slice(bendSurfaces)){f.y+=bendRise;f.x+=bendShift;}
  box('Lane bend raised laterite terrace',-44.5+bendShift,bendRise/2,-1.2,9.0,bendRise,8.0,materials.redSoil);
  K.surface(-44.5+bendShift,-1.2,9.0,8.0,bendRise);
  // Poles and four sagging wires on photo-left when looking away from temple.
  // Clear the house eave with the full crossarm and all four outgoing wires.
  const poles=[[-15,-2.59],[-36,-1.0],[-57,-2.6],[-80,-11.6]];
  for(const [x,z] of poles){
    K.cylinder(group,'Lane slender utility pole',x,3.55,z,.055,.085,7.1,materials.trunkRings,9,true);
    box('Utility pole short crossarm',x,6.62,z,.10,.11,1.25,'wood');
  }
  for(let i=1;i<poles.length;i++)for(let wire=0;wire<4;wire++){
    const [ax,az]=poles[i-1],[bx,bz]=poles[i],points=[];
    for(let j=0;j<=12;j++){const t=j/12;points.push(new THREE.Vector3(THREE.MathUtils.lerp(ax,bx,t),6.66-.46*Math.sin(t*Math.PI),THREE.MathUtils.lerp(az,bz,t)+(wire-1.5)*.29));}
    const cable=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),points.length*2,.008,4),new THREE.MeshStandardMaterial({color:'#343c32',roughness:.8}));cable.name='Sagging roadside utility wire';group.add(cable);
  }
  // The photographed canopy encloses the lane instead of sitting far behind it.
  for(const [x,z,h,r] of [[-23.4,6.5,10,4.7],[-29.5,3,11,5.0],[-37,3.5,12,5.4],[-53,1.5,10,4.5],[-74,-4,12,5],[-41,-19,9,4.3],[-60,-25,10,5]])broadleaf(x,z,h,r,true);
  for(const p of [[-24,-13,15],[-31,-11,16],[-35,-19,17],[-46.5,-13.5,14],[-55,-23,16]])palm(...p);
  const laneLand=group.children.filter(o=>o.name==='Rising lane earth embankment'
    ||o.name==='Irregular laterite shoulders of the front lane'||o.name==='Lane bend raised laterite terrace');
  group.updateMatrixWorld(true);
  function lanePlant(t,side,gap) {
    const p=roadCurve.getPoint(t),tangent=roadCurve.getTangent(t),offset=side*(roadHalfWidth(p)+gap);
    const x=p.x-tangent.z*offset,z=p.z+tangent.x*offset;
    const y=laneSurface(x,z,laneLand)?.point.y??0;
    return [x,y-(y>.06?.13:.026),z];
  }
  for(let i=0;i<230;i++){
    const t=range(0,.59),side=i%2?1:-1,off=range(2.45,4.15),size=range(.4,1.15);
    const [x,y,z]=lanePlant(t,side,Math.max(1.24,off-1.7));
    shrub(x,z,size,y);
    if(i%3===0){
      const h=range(.7,1.65),turn=range(0,6.28);
      const root=lanePlant(t,side,Math.max(.50,off-2.05));
      instance('Roadside irregular grass tufts',grassGeometry,grassTufts,root,[.71,h*.55,.71],new THREE.Quaternion().setFromAxisAngle(up,turn));
    }
  }
  // Each weed clump has three connected stems and leaves, with the stem bases at ground level.
  const roadWeed=new THREE.BufferGeometry(),weedPositions=[],weedTriangles=[];
  const addWeedVertex=v=>{weedPositions.push(v.x,v.y,v.z);return weedPositions.length/3-1;};
  for(let j=0;j<3;j++){
    const angle=j*2.4,dx=Math.cos(angle),dz=Math.sin(angle);
    const point=t=>new THREE.Vector3(dx*(.05+.27*t*t),.82*t,dz*(.05+.27*t*t));
    for(let i=0;i<2;i++){
      const start=point(i/2),end=point((i+1)/2),edge=new THREE.Vector3(-.013*dz,0,.013*dx);
      const a=addWeedVertex(start.clone().add(edge));
      addWeedVertex(start.clone().sub(edge));addWeedVertex(end.clone().add(edge));addWeedVertex(end.clone().sub(edge));
      weedTriangles.push(a,a+1,a+2,a+1,a+3,a+2);
    }
    for(let i=0;i<4;i++){
      const side=i%2?-1:1,start=point(.26+i*.17),size=.42-i*.052;
      const leaf=new THREE.Vector3(dx*.54-dz*.84*side,.22,dz*.54+dx*.84*side).multiplyScalar(size);
      const across=new THREE.Vector3(-leaf.z,0,leaf.x).multiplyScalar(.19);
      const a=addWeedVertex(start),mid=start.clone().addScaledVector(leaf,.48);
      addWeedVertex(mid.clone().add(across));addWeedVertex(start.clone().add(leaf));addWeedVertex(mid.sub(across));
      weedTriangles.push(a,a+1,a+2,a,a+2,a+3);
    }
  }
  roadWeed.setAttribute('position',new THREE.Float32BufferAttribute(weedPositions,3));
  roadWeed.setIndex(weedTriangles);
  roadWeed.computeVertexNormals();
  {
    let n=70921;
    const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    const sunlit=new THREE.Color('#697b47');
    const weedTints=leafPalette.map(c=>new THREE.Color(c).lerp(sunlit,.45));
    for(let i=0,count=mobile?320:900;i<count;i++){
      const t=.02+r()*.615,p=roadCurve.getPoint(t),side=r()<.5?-1:1;
      const gap=.73+Math.pow(r(),1.6)*(2.9-1.5*Math.sin(t*39)**2),h=.16+r()*.39;
      if(p.x>-14&&p.z+side*(roadHalfWidth(p)+gap)>-2.6)continue;
      const root=lanePlant(t,side,gap);
      const yaw=new THREE.Quaternion().setFromAxisAngle(up,r()*Math.PI*2);
      const width=.36+r()*.43;
      instance('Lane rooted low undergrowth',roadWeed,sprayMaterial,root,[width,h,width],yaw,weedTints[i%weedTints.length]);
    }
  }
  const flowerMat=new THREE.MeshStandardMaterial({color:'#9d7a98',roughness:1});
  for(let i=0;i<190;i++){
    const t=range(.20,.62),side=i%2?1:-1,gap=range(.90,2.3),h=range(.28,.8)*.60;
    if(i%3!==0)continue;
    const [x,y,z]=lanePlant(t,side,gap);
    segment('Fine roadside flowering stems',materials.grass,[x,y,z],[x+.04,y+h,z],.004);
    for(let j=0;j<2;j++)instance('Small purple roadside flowers',sphere,flowerMat,
      [x+.038-.015*j,y+h-.056*j,z+.021*j],[.013,.010,.013]);
  }
  // The grove behind the stage has gaps and groups of palms at several heights.
  for(let row=0;row<7;row++)for(let col=0;col<14;col++){
    const x=67+row*2.75+range(-.7,.7),z=-30+col*3.2+range(-.8,.8),height=range(22,30);
    const groupHeight=Math.sin(z*.24+Math.cos(row)) * 3.6;
    palm(x + 3.5 + 2.5 * (plantNoise(row,col)-.25),
      z + 4.2 * (plantNoise(col,row+7)-.5), height * .83 + groupHeight,true);
  }
  for(const p of [[72,-28,28],[77,-13,29],[69,12,26],[82,4,30]])palm(...p);
  for(let i=0;i<10;i++)broadleaf(72+range(-2,11),-30+i*5.2,range(13,19),range(4,6));
  for(let i=0;i<100;i++)shrub(range(66,83),range(-31,17),range(.8,1.5));

  // The upper-gallery temple photos show dense palms directly behind the court.
  // Keep this grove behind the established temple footprint, separate from the
  // neighboring building's grove; individual tree positions are estimated.
  const groveEdge=Math.max(50.5,47.2+K.templeShiftZ);
  for(let row=0;row<4;row++)for(let col=0;col<12;col++)palm(24+col*3.4+range(-.6,.6),groveEdge+row*4.0+range(-.7,.7),range(14,21),true);
  for(const p of [[28,51.5,19],[37,55.5,23],[45,51.3,21],[55,52.5,20],[60,58.5,23],[33,66.5,22],[50,67.5,22]])palm(...p);
  for(let i=0;i<12;i++)broadleaf(25+i*3.3,55.5+range(0,12),range(9,14),range(3,4.3));
  for(let i=0;i<65;i++)shrub(range(24,64),range(48.5,64.5),range(.9,1.6));

  // Dense greenery on the house side of the small road, as in 14.58.48.
  // The near end is occupied by the white tiled block seen in 14.59.36.
  for(const p of [[12.55,9.5,18],[12.8,16.5,17],[13.4,23.8,16]])palm(...p);
  for(let i=2;i<16;i++){
    const x=range(12.7,14.1),z=3+i*1.6;
    palm(z>9&&z<15?Math.min(x,12.65):x,z,range(11,17),true);
  }
  for(let i=0;i<76;i++){
    const z=range(2,28),x=range(12.9,14.4);
    // Leave the photographed taps and long washing trough accessible at the roadside.
    if(z<8.5+(K.templeShiftZ||0))continue;
    if(z>9.4+(K.templeShiftZ||0)&&z<14.4+(K.templeShiftZ||0))continue;
    shrub(x,z,range(.75,1.30));
  }
  for(let i=2;i<7;i++)broadleaf(i<4?12.9:13.6,2.5+i*3.8+(i<4?0:(K.templeShiftZ||0)),range(4.7,6.5),range(1.9,2.3));
  for(const [z,y] of [[3.9,5.5],[9.3,5.0],[16.7,5.5]]){
    const line=new THREE.CatmullRomCurve3([new THREE.Vector3(20.15,y,z),new THREE.Vector3(17,y-.32,z+1.2),new THREE.Vector3(13.3,y+.10,z+2)]);
    const wire=new THREE.Mesh(new THREE.TubeGeometry(line,18,.009,4,false),materials.mortar);wire.name='Thin wires above the temple side road';group.add(wire);
  }

  // 14.59.36 and house-front-left.jpg: tall wine-red hatchback, nose away from the temple.
  {const car=new THREE.Group();
   car.name='Maroon hatchback beside the house';car.position.set(5.8+K.houseShiftX,.03,-2.35);group.add(car);
   const paint=new THREE.MeshStandardMaterial({color:'#642535',roughness:.161,metalness:.24});
   const paintedBody=paint.clone();paintedBody.vertexColors=true;
   const rubber=new THREE.MeshStandardMaterial({color:'#222323',roughness:.94});
   const trim=new THREE.MeshStandardMaterial({color:'#303235',roughness:.71});
   const seams=new THREE.MeshStandardMaterial({color:'#4c242b',roughness:.75});
   const silver=new THREE.MeshStandardMaterial({color:'#92918d',roughness:.36,metalness:.54});
   const glass=new THREE.MeshStandardMaterial({color:'#111a20',roughness:.04,transparent:true,opacity:.82,
     side:THREE.DoubleSide,depthWrite:false});
   const inner=trim.clone();inner.color.set('#141217');inner.side=THREE.DoubleSide;
   const seats=trim.clone();seats.color.set('#302d2c');
   const lamp=new THREE.MeshStandardMaterial({color:'#cbd7df',vertexColors:true,roughness:.19,metalness:.38});
   const tail=new THREE.MeshStandardMaterial({color:'#a53033',roughness:.28});
   const reflector=new THREE.MeshStandardMaterial({color:'#d7d7c3',roughness:.38});
   for(const [material,gain] of [[paint,.73],[paintedBody,.73],[glass,2.9],[silver,.63],[lamp,.72],[tail,.76]])
     material.userData.lacquer=gain;
   const wheelXs=[-1.19,1.17],archRadius=.344;
   const shape=[
     [-1.86,.651,.47,.29,.41],[-1.835,.746,.58,.243,.49],[-1.76,.821,.669,.228,.576],
     [-1.59,.907,.744,.208,.655],[-1.29,.947,.782,.214,.708],[-.99,.969,.799,.213,.737],
     [-.65,1.013,.800,.208,.745],[.05,1.039,.798,.203,.748],[.61,1.066,.796,.20,.743],
     [1.09,1.085,.795,.205,.733],[1.42,1.091,.762,.216,.697],[1.64,1.075,.719,.229,.644],
     [1.758,1.022,.661,.251,.57],[1.82,.932,.60,.265,.512],[1.86,.756,.45,.293,.431]
   ];
   const at=x=>{
     let end=shape.findIndex(s=>s[0]>=x);
     if(end<1)end=end===0?1:shape.length-1;
     const a=shape[end-1],b=shape[end],t=THREE.MathUtils.clamp((x-a[0])/(b[0]-a[0]),0,1);
     return a.slice(1).map((v,i)=>THREE.MathUtils.lerp(v,b[i+1],t));
   };
   function section(x){
     const [belt,width,sill,footWidth]=at(x);
     let rise=0;
     for(const axle of wheelXs){
       const offset=(x-axle)/archRadius;
       if(Math.abs(offset)<1)rise=Math.max(rise,Math.sqrt(1-offset*offset));
     }
     const lowerY=THREE.MathUtils.lerp(sill,.637,rise);
     const lowerWidth=THREE.MathUtils.lerp(footWidth,width,rise);
     // Keep the rolled lip independent of the underside so a reflection
     // doesn't run off the sill, up under the arch and into the door.
     return [[lowerY,lowerWidth-.025],[lowerY+.011,lowerWidth+.003],
       [lowerY+.034,lowerWidth+.007],[lowerY+(belt-lowerY)*.41,width-.003],
       [belt-.086,width+.006],[belt-.048,width+.002],[belt+.004,width*.891],
       [belt+.030,width*.47],[belt+.035,0]];
   }
   function add(name,geometry,material,castShadow=false){
     const mesh=new THREE.Mesh(geometry,material);mesh.name='Hatchback '+name;
     mesh.castShadow=castShadow;mesh.receiveShadow=true;car.add(mesh);return mesh;
   }
   function panel(name,point,material,outward,columns=6,rows=4,tint=null){
     const p=[],c=[],indices=[];
     for(let v=0;v<=rows;v++)for(let u=0;u<=columns;u++){
       p.push(...point(u/columns,v/rows));
       if(tint){const color=tint(u/columns,v/rows);c.push(color.r,color.g,color.b);}
     }
     const vec=i=>new THREE.Vector3().fromArray(p,i*3);
     const reverse=vec(1).sub(vec(0)).cross(vec(columns+1).sub(vec(0))).dot(new THREE.Vector3(...outward))<0;
     for(let v=0;v<rows;v++)for(let u=0;u<columns;u++){
       const a=v*(columns+1)+u,b=a+1,c=a+columns+1,d=c+1;
       if(reverse)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
     }
     const g=new THREE.BufferGeometry();
     g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();
     if(tint)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
     return add(name,g,material,material===paint);
   }
   const rings=shape.map(s=>s[0]);
   for(const axle of wheelXs)for(let i=0;i<=18;i++)rings.push(axle-archRadius*Math.cos(i*Math.PI/18));
   const stations=[...new Set(rings)].sort((a,b)=>a-b),bodyP=[],bodyC=[],bodyI=[];
   const tints=[.26,.56,.74,.91,1.03,1.12,1.09,1.06,1.07];
   const tones=[...tints,...tints.slice(0,-1).reverse()];
   const count=tones.length;
   for(const x of stations){
     const cross=section(x);
     for(const [i,[y,z]] of [...cross.map(([y,z])=>[y,-z]),...cross.slice(0,-1).reverse()].entries()){
       bodyP.push(x,y,z);bodyC.push(tones[i],tones[i],tones[i]);
     }
   }
   for(let k=1;k<stations.length;k++)for(let i=0;i<count-1;i++){
     const a=(k-1)*count+i,b=a+1,c=a+count,d=b+count;
     bodyI.push(a,b,c,b,d,c);
   }
   for(const [index,reverse] of [[0,true],[stations.length-1,false]]){
     const start=index*count,center=bodyP.length/3;
     bodyP.push(stations[index],(bodyP[start*3+1]+bodyP[(start+tints.length-1)*3+1])*.5,0);bodyC.push(.94,.94,.94);
     for(let i=0;i<count;i++){
       const a=start+i,b=start+(i+1)%count;
       if(reverse)bodyI.push(center,b,a);else bodyI.push(center,a,b);
     }
   }
   const bodyGeom=new THREE.BufferGeometry();
   bodyGeom.setAttribute('position',new THREE.Float32BufferAttribute(bodyP,3));
   bodyGeom.setAttribute('color',new THREE.Float32BufferAttribute(bodyC,3));
   bodyGeom.setIndex(bodyI);bodyGeom.computeVertexNormals();
   add('sculpted body with open wheel arches',bodyGeom,paintedBody,true);

   // A dark wheelhouse liner with its own normals, plus the recessed pan.
   panel('arched underbody',(u,v)=>{
     const x=carStation(u),[y,w]=section(x)[0];return [x,y,(2*v-1)*w];
   },rubber,[0,-1,0],stations.length-1,1);
   function carStation(u){return stations[Math.round(u*(stations.length-1))];}
   K.box(car,'Hatchback inset chassis',0,.28,0,3.44,.197,.94,rubber);

   // Shared cabin sections keep the glazing and frames on the same curved shell.
   const cabin=[
     [[-1.120,.951,.685],[-.546,1.509,.591]],
     [[.064,1.027,.710],[.142,1.551,.596]],
     [[1.346,1.070,.671],[1.247,1.533,.565]],
     [[1.747,1.001,.593],[1.493,1.457,.522]]
   ];
   const carLerp=THREE.MathUtils.lerp;
   const roofLine=new THREE.CatmullRomCurve3(cabin.map(s=>new THREE.Vector3(...s[1])),false,'catmullrom',.36);
   const sidePoint=(from,to,side)=>(u,v)=>{
     const low=cabin[from][0].map((n,i)=>carLerp(n,cabin[to][0][i],u));
     const high=roofLine.getPoint((from+(to-from)*u)/(cabin.length-1)).toArray();
     return [carLerp(low[0],high[0],v),carLerp(low[1],high[1],v),
       side*(carLerp(low[2],high[2],v)+.012*u*(1-u)+.016*v*(1-v))];
   };
   const endPoint=(section,direction)=>(u,v)=>{
     const across=u*2-1,crown=1-across*across,low=cabin[section][0],high=cabin[section][1];
     return [carLerp(low[0],high[0],v)+direction*crown*.064,
       carLerp(low[1],high[1],v)+carLerp(.016,.049,v)*crown,across*(carLerp(low[2],high[2],v)+.016*v*(1-v))];
   };
   // Open the painted shell at each pane. A continuous seal bridges the
   // paint to slightly inset glass, leaving a narrow black centre pillar.
   paint.side=THREE.DoubleSide;trim.side=THREE.DoubleSide;
   const glazed=(name,point,outward,u0,u1,v0,v1)=>{
     function opening(border,recess){
       return (u,v)=>{
         const corner=.085*(1-v*2)**6;
         const a=u0+border+(u0<.02?0:corner),b=u1-border-(u1>.98?0:corner);
         const p=point(carLerp(a,b,u),carLerp(v0+border*1.8,v1-border*1.8,v));
         return p.map((n,i)=>n-outward[i]*recess);
       };
     }
     const seal=opening(0,0),pane=opening(.022,.008);
     for(const [outer,inside,material,part] of [[point,seal,paint,' frame'],[seal,pane,trim,' dark seal']]){
       for(const [edge,n] of [[t=>[0,t],8],[t=>[1,t],8],[t=>[t,0],10],[t=>[t,1],10]]){
         panel(name+part,(u,v)=>{
           const uv=edge(u),a=outer(...uv),b=inside(...uv);
           return a.map((x,i)=>carLerp(x,b[i],v));
         },material,outward,n,1);
       }
     }
     panel(name,pane,glass,outward,10,8);
     return pane;
   };
   for(const side of [-1,1]){
     glazed('front side glass',sidePoint(0,1,side),[0,0,side],.072,.994,.109,.941);
     glazed('rear side glass',sidePoint(1,2,side),[0,0,side],.006,.938,.124,.934);
     panel('cab rear pillar',sidePoint(2,3,side),paint,[0,0,side],10,8);
   }
   const windscreen=glazed('curved windscreen',endPoint(0,-1),[-1,0,0],.047,.953,.096,.952);
   const rearPane=glazed('rear hatch glass',endPoint(3,1),[1,0,0],.123,.877,.122,.918);
   const crownPoint=(u,v)=>{
     const [x,y,width]=roofLine.getPoint(v).toArray();
     const across=u*2-1,crown=1-across*across;
     const endSweep=.064*(Math.max(0,3*v-2)-Math.max(0,1-3*v));
     return [x+crown*endSweep,y+.049*crown,width*across];
   };
   panel('crowned roof skin',crownPoint,paint,[0,1,0],10,30);
   const hubGeo=new THREE.SphereGeometry(1,12,7);
   // Below the tint only the dashboard, steering rim and seat tops read.
   panel('dark cabin lining',(u,v)=>{
     const x=carLerp(-1.043,1.67,u),[belt]=at(x);
     return [x,belt+.047,(v*2-1)*(.651-.091*u**6)];
   },inner,[0,1,0],32,6);
   for(const side of [-1,1]){
     for(const x of [.12,1.01]){
       const seat=add('upholstered seat back',hubGeo,seats);
       seat.position.set(x,1.083,side*.312);seat.scale.set(.09,.214,.236);seat.rotation.z=-.20;
       const rest=add('seat head rest',seat.geometry,seats);
       rest.position.set(x+.045,1.325,side*.312);rest.scale.set(.065,.114,.121);
     }
   }
   const rim=add('steering rim',new THREE.TorusGeometry(.165,.016,6,24),inner);
   rim.position.set(-.408,1.079,-.315);rim.rotation.y=Math.PI/2;rim.rotation.order='ZYX';rim.rotation.z=-.41;
   outline('dashboard steering column',[[-.69,1.02,-.315],[-.408,1.079,-.315]],inner,.047);
   outline('steering crosspiece',[[-.408,1.079,-.48],[-.408,1.079,-.15]],inner,.024);

   const tyreShape=[[.165,-.089],[.246,-.089],[.272,-.075],[.291,-.052],[.294,-.033],
     [.294,.033],[.291,.052],[.272,.075],[.246,.089],[.165,.089],[.165,-.089]];
   const tyreGeo=new THREE.LatheGeometry(tyreShape.map(p=>new THREE.Vector2(...p)),24,Math.PI/24);
   const tread=tyreGeo.attributes.position;
   for(let i=0;i<tread.count;i++)if(tread.getZ(i)>.290)tread.setZ(i,.290);
   tyreGeo.computeVertexNormals();tyreGeo.rotateX(Math.PI/2);
   const rimShape=new THREE.Shape();rimShape.absarc(0,0,.175,0,Math.PI*2,false);
   for(let i=0;i<7;i++){
     const angle=i*Math.PI*2/7,s=Math.sin(angle),c=Math.cos(angle);
     const h=new THREE.Path(),hole=(r,w)=>[c*r-s*w,s*r+c*w];
     h.moveTo(...hole(.074,-.010));h.lineTo(...hole(.145,-.024));
     h.quadraticCurveTo(...hole(.160,0),...hole(.145,.024));
     h.lineTo(...hole(.074,.010));h.closePath();rimShape.holes.push(h);
   }
   const rimGeo=new THREE.ShapeGeometry(rimShape,10);
   const rotorGeo=new THREE.CircleGeometry(.166,24);
   const beadGeo=new THREE.TorusGeometry(.174,.009,6,28);
   for(const side of [-1,1])for(const x of wheelXs){
     const axleY=side<0 ? .289 : .260;
     const yaw=x<0?-.33:0,offset=side*.663;
     function wheel(mesh,depth){
       mesh.position.set(x+side*depth*Math.sin(yaw),axleY,offset+side*depth*Math.cos(yaw));
       mesh.rotation.y=yaw+(side<0?Math.PI:0);
       return mesh;
     }
     wheel(add('rounded seated tyre',tyreGeo,rubber,true),0);
     wheel(add('shadowed wheel dish',rotorGeo,trim),.073);
     wheel(add('seven-spoke silver wheel cover',rimGeo,silver),.086);
     wheel(add('rounded wheel centre',hubGeo,silver),.089).scale.set(.047,.047,.014);
     wheel(add('silver wheel bead',beadGeo,silver),.081);
     for(let i=0;i<4;i++){
       const stud=wheel(add('wheel bolt',hubGeo,trim),.094);
       const dx=.054*Math.cos(i*Math.PI/2);
       stud.position.x+=dx*Math.cos(yaw);stud.position.z-=dx*Math.sin(yaw);
       stud.position.y+=.054*Math.sin(i*Math.PI/2);
       stud.scale.set(.011,.011,.008);
     }
   }
   function outline(name,points,material,radius){
     const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
     return add(name,new THREE.TubeGeometry(curve,points.length*2,radius,5,false),material);
   }
   function inset(name,points,material,outward,surface=null){
     const center=new THREE.Vector3();
     for(const p of points)center.add(new THREE.Vector3(...p));
     center.divideScalar(points.length);
     if(surface)center.y=surface(center.x,center.z)+.023;
     const reversed=new THREE.Vector3(...points[0]).sub(center).cross(new THREE.Vector3(...points[1]).sub(center)).dot(new THREE.Vector3(...outward))<0;
     const g=new THREE.BufferGeometry(),indices=[];
     const p=[...center.toArray(),...points.flat()];
     for(let i=0;i<points.length;i++){
       const a=i+1,b=(i+1)%points.length+1;
       if(reversed)indices.push(0,b,a);else indices.push(0,a,b);
     }
     g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();
     add(name,g,material);
   }
   const ovalDetail=(name,x,y,z,rx,ry,rz,material)=>{
     const mesh=add(name,hubGeo,material);
     mesh.position.set(x,y,z);mesh.scale.set(rx,ry,rz);
   };
   const bareBody=new THREE.Mesh(bodyGeom,paintedBody);
   const projection=new THREE.Raycaster();
   const down=new THREE.Vector3(0,-1,0);
   const hoodSurface=(x,z)=>{
     projection.set(new THREE.Vector3(x,2,z),down);
     const hit=projection.intersectObject(bareBody,false)[0];
     return hit?.point.y??at(x)[0];
   };
   // Wrap both lamps around the bonnet instead of spanning the curved
   // metal with a single flat pane. Two fluted reflector cups sit beneath
   // each bright rim in the close view looking along the lane.
   for(const side of [-1,1]){
     const lens=(u,v)=>{
       const tip=(2*u-1)**4,round=(2*v-1)**6;
       const x=-1.851+.389*v+.037*tip*(1-2*v);
       const width=carLerp(.525+.179*v+.041*round,.945+.046*v-.059*round,u);
       const z=side*at(x)[1]*width;
       return [x,hoodSurface(x,z)+.009+.011*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),z];
     };
     panel('swept clear headlamp',lens,lamp,[-1,1,side*.3],18,24,(u,v)=>{
       const radius=Math.min(Math.hypot((u-.51)*2.52,(v-.354)*3.72),Math.hypot((u-.57)*3.52,(v-.748)*5.56));
       const edge=Math.min(u,v,1-u,1-v);
       const value=edge<.028 ? .25 : radius<.22 ? 1.38 : radius<.34 ? .31 :
         radius<.90 ? .68+.31*Math.sin(u*35+v*9) : radius<1.06 ? 1.3 : .54+.07*Math.cos(62*v);
       return new THREE.Color(value*.97,value,value*1.035);
     });
     const corners=[];
     for(const edge of [t=>[t,0],t=>[1,t],t=>[1-t,1],t=>[0,1-t]])
       for(let i=0;i<8;i++)corners.push(lens(...edge(i/8)));
     outline('headlamp chrome surround',[...corners,corners[0]],silver,.006);
     const marker=[-1.075,.872,side*(at(-1.075)[1]+.007)];
     ovalDetail('wing indicator rim',...marker,.036,.023,.006,trim);
     ovalDetail('wing indicator',marker[0],marker[1],marker[2]+side*.004,.028,.017,.005,reflector);
     const back=endPoint(3,1);
     const tailPoint=(u,v)=>{
       const [x,y,z]=back(.5+side*(.376+u*.116),.12+v*.83);
       return [x+.024,y,z];
     };
     panel('vertical rear lamp',tailPoint,tail,[1,0,0],3,8);
     panel('rear lamp clear section',(u,v)=>{
       const [x,y,z]=tailPoint(.11+u*.78,.094+v*.16);
       return [x+.006,y,z];
     },reflector,[1,0,0],2,2);
     for(const x of [-.14,.97]){
       const [belt,width]=at(x);
       ovalDetail('painted pull handle',x,belt-.08,side*(width+.009),.083,.018,.024,paint);
     }
     // Fit the shut lines to the actual stamped surface, including the
     // lower corner over the rear wheel. Keep their curves off the tyres.
     for(const points of [
       [[-.987,.944],[-.914,.802],[-.817,.65],[-.791,.386],[-.736,.278]],
       [[.067,1.027],[.095,.91],[.108,.72],[.096,.49],[.068,.278]],
       [[1.332,1.07],[1.312,.965],[1.11,.80],[.887,.669],[.785,.57],[.722,.31],[.688,.278]],
       [[-.736,.278],[-.3,.269],[.068,.278],[.38,.281],[.688,.278]]
     ]){
       const path=[];
       for(let i=0;i<points.length-1;i++)for(let j=0;j<=6;j++){
         if(i&&j===0)continue;
         const [x,y]=points[i].map((n,k)=>carLerp(n,points[i+1][k],j/6));
         projection.set(new THREE.Vector3(x,y,side),new THREE.Vector3(0,0,-side));
         const hit=projection.intersectObject(bareBody,false)[0];
         if(hit)path.push([x,y,hit.point.z+side*.001]);
       }
       outline('door shut line',path,seams,.0036);
     }
     ovalDetail('side mirror black mount',-.863,1.085,side*.723,.090,.052,.069,trim);
     ovalDetail('painted mirror housing',-.865,1.091,side*.810,.117,.070,.086,paint);
     ovalDetail('mirror inset',-.823,1.091,side*.818,.033,.054,.067,silver);
   }
   const grille=(name,y,w,h,x)=>{
     inset(name,[[x,y-h*.40,-w*.5],[x,y+h*.47,-w*.47],[x,y+h*.47,w*.47],[x,y-h*.40,w*.5]],trim,[-1,0,0]);
   };
   grille('small upper radiator grille',.578,.76,.139,-1.865);
   grille('lower bumper intake',.382,.79,.096,-1.864);
   for(let i=0;i<3;i++){
     const y=.544+i*.036;
     outline('fine grille bar',[[-1.872,y,-.33],[-1.877,y,0],[-1.872,y,.33]],rubber,.007);
   }
   K.box(car,'Hatchback front plate surround',-1.869,.459,0,.014,.103,.39,trim);
   K.box(car,'Hatchback blank front plate',-1.878,.459,0,.018,.082,.354,reflector);
   // Recess and lower lip separate the hatch from its bumper in 14.59.36.
   K.box(car,'Hatchback rear plate surround',1.862,.663,0,.012,.134,.423,seams);
   K.box(car,'Hatchback rear plate light',1.871,.749,0,.031,.027,.396,paint);
   for(const [y,w] of [[.48,.45],[.852,.39]]){
     const path=[];
     for(let i=-24;i<=24;i++){
       const z=i*w/24;
       projection.set(new THREE.Vector3(2,y,z),new THREE.Vector3(-1,0,0));
       const p=projection.intersectObject(bareBody,false)[0];
       if(p)path.push([p.point.x+.001,y,z]);
     }
     outline('rear hatch seam',path,seams,.005);
   }
   K.box(car,'Hatchback blank rear plate',1.87,.665,0,.018,.098,.392,reflector);
   function wiper(name,pane,direction,u0,v0,u1,v1,seat){
     const edge=(u,v,delta)=>{const p=pane(u,v);p[0]+=direction*delta;return p;};
     const blade=[];
     for(let i=0;i<=12;i++)blade.push(edge(carLerp(u0,u1,i/12),carLerp(v0,v1,i/12),.012));
     outline(name,blade,rubber,.011);
     const link=edge(seat,-.066,.028);
     outline(name+' arm',[link,edge(seat,.017,.026),edge((u0+u1)/2,(v0+v1)/2,.024)],trim,.009);
     ovalDetail(name+' spindle',...link,.029,.017,.018,trim);
   }
   wiper('windscreen wiper',windscreen,-1,.034,.104,.496,.046,.32);
   wiper('windscreen wiper',windscreen,-1,.509,.114,.961,.067,.78);
   wiper('rear window wiper',rearPane,1,.305,.05,.812,.12,.48);
   const aerial=crownPoint(.5,.073);
   ovalDetail('roof aerial foot',...aerial,.061,.021,.03,trim);
   outline('roof aerial',[aerial,[aerial[0]+.373,aerial[1]+.182,0]],trim,.005);

   // Fit the dark footprint to the ground as it rises across the gravel
   // strip. Keep four tighter patches at the flattened contact surfaces.
   const shade=document.createElement('canvas');shade.width=256;shade.height=128;
   const ctx=shade.getContext('2d'),span=4.55,depth=2.32;
   const patch=(x,z,w,d,alpha)=>{
     ctx.save();ctx.translate((x/span+.5)*shade.width,(z/depth+.5)*shade.height);
     ctx.scale(w/span*shade.width,d/depth*shade.height);
     const falloff=ctx.createRadialGradient(0,0,0,0,0,1);
     for(const [r,a] of [[0,1],[.45,.88],[.69,.57],[.83,.23],[1,0]])
       falloff.addColorStop(r,`rgba(24,16,13,${alpha*a})`);
     ctx.fillStyle=falloff;ctx.fillRect(-1,-1,2,2);ctx.restore();
   };
   for(const dx of [-.81,0,.81])patch(dx,0,1.43,1.09,.74);
   for(const side of [-1,1])for(const x of wheelXs)patch(x,side*.663,.315,.204,.96);
   const shadowMap=new THREE.CanvasTexture(shade);shadowMap.colorSpace=THREE.SRGBColorSpace;
   const shadowGeom=new THREE.PlaneGeometry(span,depth,18,48);shadowGeom.rotateX(-Math.PI/2);
   const shadowP=shadowGeom.attributes.position;
   const road=['Irregular laterite shoulders of the front lane','Narrow asphalt lane curving away from the temple'].map(n=>group.getObjectByName(n));
   for(let i=0;i<shadowP.count;i++){
     const x=car.position.x+shadowP.getX(i),z=car.position.z+shadowP.getZ(i);
     projection.set(new THREE.Vector3(x,1,z),down);
     const h=projection.intersectObjects(road,false)[0]?.point.y||0;
     shadowP.setY(i,h+.003-car.position.y);
   }
   shadowGeom.computeVertexNormals();
   add('soft contact on the laterite',shadowGeom,new THREE.MeshBasicMaterial({
     map:shadowMap,transparent:true,opacity:.96,alphaTest:.02,depthWrite:false
   }));
  }
  K.blocker(5.8+K.houseShiftX,-2.35,3.85,1.88,.03,1.78);

  // house-front-left.jpg and lakeleft.jpg: small mauve flowers among narrow
  // pointed leaves in uneven clumps on the grass side of the coping.
  {
    let state=81233;
    const randomPlant=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
    const foliage=new THREE.MeshStandardMaterial({roughness:.94,side:THREE.DoubleSide});
    const flower=new THREE.MeshStandardMaterial({roughness:.95,side:THREE.DoubleSide,vertexColors:true});
    const leaves=new THREE.BufferGeometry();
    leaves.setAttribute('position',new THREE.Float32BufferAttribute([
      0,0,0,.35,.025,-.15,.73,.005,-.11,1,-.05,0,.73,.005,.11,.35,.025,.15,.44,.10,0,
    ],3));
    leaves.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);
    leaves.computeVertexNormals();
    const positions=[],colors=[],triangles=[];
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5,width=i===0?.62:.49,length=i===0?1.1:.86+.10*(i%2);
      const base=positions.length/3;
      positions.push(0,0,-.19);
      colors.push(.61,.48,.48);
      for(const [offset,radius,depth] of [[-width,.57,.02],[-width*.72,.93,.02],[0,1,.13],[width*.72,.92,.055],[width,.55,.025]]){
        positions.push(Math.cos(a+offset)*radius*length,Math.sin(a+offset)*radius*length,depth);
        colors.push(1,.91,.98);
      }
      for(let j=1;j<5;j++)triangles.push(base,base+j,base+j+1);
    }
    const bloom=new THREE.BufferGeometry();
    bloom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    bloom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    bloom.setIndex(triangles);
    bloom.computeVertexNormals();
    const stem=new THREE.MeshStandardMaterial({color:'#6d784d',roughness:.95});
    const leafTints=['#4a623d','#687943','#71894d','#566d45'].map(color=>new THREE.Color(color));
    const flowerTints=['#a455a0','#c279ae','#b88cbc','#e2a7ca'].map(color=>new THREE.Color(color));
    const planting=[
      [-4.50,-9.44,.43,.25,.71,19],[-4.35,-9.10,.27,.16,.66,14],[-3.74,-9.53,.43,.20,.80,30],
      [-3.58,-9.14,.32,.17,.68,12],[-2.97,-9.40,.47,.24,.73,32],
      [-2.12,-9.57,.46,.15,.63,15],[-1.48,-9.35,.42,.23,.66,20],[-.74,-9.50,.34,.20,.58,13],
      [-.03,-9.46,.43,.19,.66,17],[.72,-9.44,.41,.14,.55,14],[1.38,-9.50,.32,.14,.41,8],
    ];
    // The two paired stair heads are kept clear. Flowers in 15.23.38
    // spill over the upper masonry. The verge in 15.23.08 is taller and
    // broken by bare patches along both sides of the narrow path.
    for(const [z,reach,h,density] of [[-10.2,.85,.95,54],[-11.3,.84,1.05,43],[-13.15,1.24,.84,47],
      [-15.2,1.25,.68,30],[-16.9,.56,.54,13],[-19.94,.63,.72,28],[-21.27,.86,.99,42],
      [-22.81,.76,.83,33],[-26.65,1.0,.82,35],[-28.0,1,.96,40],[-30.56,1.34,1.04,54],
      [-32.52,1.0,.91,33],[-33.55,.63,.72,18]]){
      planting.push([-5.75+.15*Math.sin(z),z,.43,reach,h,density]);
    }
    for(const [start,end] of [[-.7,11.6],[14.8,32.5],[35.6,49.1]]){
      for(let x=start+.55;x<end;x+=.94+plantNoise(x,end)*.79){
        const h=.74+plantNoise(end,x)*.61;
        const z=farZ(bankEdge)-bankTrace(x);
        planting.push([x,z-1.03-.35*plantNoise(x,22),.83,.45,h,31]);
        if(plantNoise(8,x)>.18)planting.push([x-.13,-36.04,.63,.149,h*.76,18]);
        if(x>15&&x<30)planting.push([x+.27,farZ(bankEdge)-bankBypass(x)-.84,.75,.42,h*.86,28]);
      }
    }
    const twig=new THREE.CylinderGeometry(.36,.55,1,4,1,true);
    for(const [cx,cz,rx,rz,maxHeight,count] of planting)for(let i=0;i<count;i++){
      const angle=randomPlant()*Math.PI*2,radius=Math.sqrt(randomPlant());
      const x=cx+Math.cos(angle)*rx*radius,z=cz+Math.sin(angle)*rz*radius;
      const h=maxHeight*(.43+.57*randomPlant())*(1-.17*radius);
      const dx=(randomPlant()-.5)*.24,dz=(randomPlant()-.28)*.22;
      // Final coordinates let both parts of a stem share the same grade.
      const y=cx>bankEnd?(cz< -30?FAR_TOP:.015):Math.max(.013,grade(x,z)-.021);
      const root=[x,y,z],mid=[x+dx*.31,y+h*.55,z+dz*.31],top=[x+dx,y+h,z+dz];
      const farBank=cz<-35.8;
      const keep=(!mobile||i%2===0||cz> -10)&&(!farBank||!onBankPath(x,z,.35));
      if(keep){
        segment('Verge balsam rooted stems',stem,root,mid,.005,.0035,twig,rooted);
        segment('Verge balsam rooted stems',stem,mid,top,.0035,.0018,twig,rooted);
      }
      const rotation=randomPlant()*Math.PI*2;
      for(let j=0;j<6;j++){
        const t=.20+j*.14;
        const base=t<.55?root:mid,end=t<.55?mid:top,weight=t<.55?t/.55:(t-.55)/.45;
        const point=base.map((value,index)=>THREE.MathUtils.lerp(value,end[index],weight));
        const yaw=rotation+j*2.4+(randomPlant()-.5)*.7;
        const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(.20,yaw,.05+randomPlant()*.62,'YXZ'));
        const size=((farBank?.156:.115)+randomPlant()*.082)*(1-t*.36);
        if(keep)rooted('Verge balsam narrow leaves',leaves,foliage,point,[size,size,size],q,leafTints[(i+j)%leafTints.length]);
      }
      if(randomPlant()<.63){
        const yaw=rotation+(randomPlant()-.5)*1.3;
        const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.2-randomPlant()*.8,yaw,randomPlant()*2,'YXZ'));
        const size=(farBank?.026:.018)+randomPlant()*.015;
        if(keep)rooted('Verge balsam small mauve flowers',bloom,flower,top,[size,size,size],q,flowerTints[i%flowerTints.length]);
      }
    }
  }
  // 15.20.01: one recessed stepped-outline pond, right of the temple entrance.
  // main.js cuts out the ground beneath this basin, so the water is below grade.
  // 15.27.07 (the pond lies in front of the third and fourth porch piers from the road corner,
  // x 27.6 and 31.3) and 15.14.02 (from above: a cross with thick dark walls and a grass ring,
  // well clear of the porch): centre x 29.5, 1.2 m clear of the porch, about 4.6 x 4.0 m. It
  // needs the forecourt the temple's set-back opened, so it is only built at that placement.
  if((K.templeShiftZ||0)>=3.4){
  const PX=29.5,PZ=-3.5+(K.templeShiftZ||0); // the pond belongs to the temple forecourt and follows it
  const pondOutline=[[-1.4,-2],[1.4,-2],[1.4,-1.3],[2.3,-1.3],[2.3,1.3],[1.4,1.3],[1.4,2],[-1.4,2],[-1.4,1.3],[-2.3,1.3],[-2.3,-1.3],[-1.4,-1.3]];
  // Reusable procedural finish: mineral patches interrupted by long wet streaks.
  const pondCanvas=document.createElement('canvas');pondCanvas.width=256;pondCanvas.height=256;
  const pondContext=pondCanvas.getContext('2d'),pondPixels=pondContext.getImageData(0,0,256,256);
  const pondHash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v);};
  const pondNoise=(x,y)=>{
    const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
    return (pondHash(ix,iy)*(1-sx)+pondHash(ix+1,iy)*sx)*(1-sy)+(pondHash(ix,iy+1)*(1-sx)+pondHash(ix+1,iy+1)*sx)*sy;
  };
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const streak=pondNoise(x/9,y/110),patch=pondNoise(x/38,y/25),grain=pondHash(x,y);
    const lime=Math.max(0,Math.min(1,(streak*.20+patch*.62+pondNoise(x/4,y/7)*.18-.48)*4.2));
    const down=y/255,wetLine=Math.exp(-Math.pow((down-.92)/.075,2));
    const value=57+patch*32+streak*14+lime*(27+30*down)+grain*18-wetLine*21;
    const i=(y*256+x)*4;pondPixels.data[i]=value+2;pondPixels.data[i+1]=value;pondPixels.data[i+2]=value-4;pondPixels.data[i+3]=255;
  }
  pondContext.putImageData(pondPixels,0,0);
  const pondTexture=new THREE.CanvasTexture(pondCanvas);pondTexture.colorSpace=THREE.SRGBColorSpace;pondTexture.wrapS=pondTexture.wrapT=THREE.RepeatWrapping;
  const pondStone=new THREE.MeshStandardMaterial({map:pondTexture,roughness:.97});
  const pondCoping=new THREE.MeshStandardMaterial({roughness:.96,map:stainMap(15200,'#96938c',[[26,'67,64,59',.52,8,34],[25,'198,192,178',.42,4,27],[54,'112,104,93',.50,1,5]])});
  pondCoping.userData.worldAnchored=true;
  function pondWallUV(wall){
    const p=wall.geometry.attributes.position,uv=wall.geometry.attributes.uv,n=wall.geometry.attributes.normal;
    for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?p.getZ(i)+wall.position.z:p.getX(i)+wall.position.x)*.75,(p.getY(i)+wall.position.y+1.05)/1.37);
    uv.needsUpdate=true;
  }
  const planPath=points=>points.map(([x,z])=>new THREE.Vector2(x,-z));
  const pondShape=new THREE.Shape(planPath(pondOutline));
  // Low, murky water has soft grazing highlights. Approximate the piece of sky visible
  // above the walls on the same surface, fading to the muddy shade where water meets masonry.
  const pondWater=new THREE.MeshStandardMaterial({name:'Temple pond murky water',roughness:.42,metalness:.05,
    map:stainMap(15202,'#4a4b3e',[[16,'78,78,64',.18,12,58],[18,'43,47,39',.24,12,42]])});
  const pondClock={value:0};
  pondWater.onBeforeCompile=shader=>{
    shader.uniforms.pondTime=pondClock;
    shader.vertexShader='varying vec2 pondLocal;varying vec3 pondWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      pondLocal=position.xy;pondWorld=(modelMatrix*vec4(position,1.)).xyz;`);
    shader.fragmentShader='uniform float pondTime;varying vec2 pondLocal;varying vec3 pondWorld;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 q=abs(pondLocal);
      float edge=-min(max(q.x-2.16,q.y-1.16),max(q.x-1.26,q.y-1.86));
      float drift=sin(dot(pondLocal,vec2(2.3,1.7)))+.6*sin(dot(pondLocal,vec2(-3.1,2.6)));
      float a=dot(pondLocal,vec2(5.,19.))+1.4*drift+.7*pondTime;
      float b=dot(pondLocal,vec2(9.,30.))+1.1*drift+.95*pondTime;
      vec3 n=normalize(vec3(.012*cos(a)+.008*cos(b),1.,.025*cos(a)+.012*cos(b)));
      vec3 eye=normalize(cameraPosition-pondWorld),sky=reflect(-eye,n);
      float wave=.65*sin(a)+.35*sin(b);
      float open=smoothstep(.06,1.05,edge),glint=.23+.58*pow(1.-max(0.,dot(eye,n)),2.);
      float skyPatch=smoothstep(.28,.72,sky.y+.065*wave);
      vec3 reflected=mix(vec3(.028,.029,.024),vec3(.26,.279,.282),skyPatch);
      outgoingLight=mix(outgoingLight,reflected,open*glint)*mix(.50,1.,smoothstep(-.02,.38,edge));
      #include <opaque_fragment>`);
  };
  pondWater.customProgramCacheKey=()=> 'temple-pond-water';
  const water=new THREE.Mesh(new THREE.ShapeGeometry(pondShape),pondWater);
  water.name='Temple small pond recessed water';water.rotation.x=-Math.PI/2;water.position.set(PX,-.94,PZ);
  water.onBeforeRender=()=>{pondClock.value=performance.now()*.001;};
  group.add(water);
  const soil=new THREE.Shape([new THREE.Vector2(-2.5,-2.1),new THREE.Vector2(2.5,-2.1),new THREE.Vector2(2.5,2.1),new THREE.Vector2(-2.5,2.1)]); // the opening main.js leaves in the ground
  soil.holes.push(new THREE.Path(planPath(pondOutline)));
  const surround=new THREE.Mesh(new THREE.ShapeGeometry(soil),K.M.earth);surround.name='Temple small pond earth surround';surround.rotation.x=-Math.PI/2;surround.position.set(PX,0,PZ);group.add(surround);
  box('Temple small pond deep bottom',PX,-1.11,PZ,4.98,.12,4.18,materials.wetStone);
  for(let i=0;i<pondOutline.length;i++){
    const a=pondOutline[i],b=pondOutline[(i+1)%pondOutline.length],x=PX+(a[0]+b[0])/2,z=PZ+(a[1]+b[1])/2;
    const w=Math.abs(a[0]-b[0])+.28,d=Math.abs(a[1]-b[1])+.28,top=.32; // 15.14.02: walls about 0.3 m thick, one level
    pondWallUV(box('Temple small pond weathered retaining wall',x,(top-1.05)/2,z,w,top+1.05,d,pondStone,true));
    box('Temple small pond worn pale coping',x,top,z,w,.05,d,pondCoping);
  }
  // 15.20.01 shows a shallow formed ledge below the rim, inside the basin.
  const insetOutline=distance=>pondOutline.map(([x,z],i)=>{
    const [prevX,prevZ]=pondOutline.at(i-1),[nextX,nextZ]=pondOutline[(i+1)%pondOutline.length];
    return [x-distance*(Math.sign(z-prevZ)+Math.sign(nextZ-z)),z+distance*(Math.sign(x-prevX)+Math.sign(nextX-x))];
  });
  const shelfShape=new THREE.Shape(planPath(insetOutline(.13)));
  shelfShape.holes.push(new THREE.Path(planPath(insetOutline(.195))));
  const shelf=new THREE.Mesh(new THREE.ExtrudeGeometry(shelfShape,{depth:.065,bevelEnabled:false}),pondStone);
  shelf.name='Temple small pond inner coping ledge';shelf.rotation.x=-Math.PI/2;shelf.position.set(PX,.055,PZ);shelf.receiveShadow=true;group.add(shelf);
  // Prevent walking into the open water while retaining the visible depth.
  K.blocker(PX,PZ,4.9,4.3,-1.1,.35);
  // Short grass hugs the damp wall foot and feathers unevenly into the laterite approach.
  const distanceToPond=(x,z)=>{
    const d=(a,b)=>{const dx=Math.abs(x)-a,dz=Math.abs(z)-b;return Math.hypot(Math.max(0,dx),Math.max(0,dz))+Math.min(0,Math.max(dx,dz));};
    return Math.min(d(2.3,1.3),d(1.4,2));
  };
  const vergeX=3.25,vergeZ=2.85;
  const vergeCanvas=document.createElement('canvas');vergeCanvas.width=vergeCanvas.height=256;
  const vergeContext=vergeCanvas.getContext('2d'),vergePixels=vergeContext.getImageData(0,0,256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const dx=(x/255*2-1)*vergeX,dz=(y/255*2-1)*vergeZ;
    const roots=pondNoise(x/17,y/17),grain=pondHash(x,y),d=distanceToPond(dx,dz);
    const soil=THREE.MathUtils.clamp((roots-.32)*1.65+(d-.30)*.38,0,1),damp=Math.exp(-Math.max(0,d-.14)*8);
    const texture=roots*18+grain*23-damp*30,i=(y*256+x)*4;
    vergePixels.data[i]=67+soil*51+texture;
    vergePixels.data[i+1]=88-soil*12+texture;
    vergePixels.data[i+2]=44+soil*7+texture*.7;
    const reach=.59+roots*.31-(dz>0?.19:0);
    vergePixels.data[i+3]=255*(1-THREE.MathUtils.smoothstep(d,reach-.21,reach));
  }
  vergeContext.putImageData(vergePixels,0,0);
  const vergeTexture=new THREE.CanvasTexture(vergeCanvas);vergeTexture.colorSpace=THREE.SRGBColorSpace;vergeTexture.anisotropy=4;
  const vergeShape=new THREE.Shape(planPath([[-vergeX,-vergeZ],[vergeX,-vergeZ],[vergeX,vergeZ],[-vergeX,vergeZ]]));
  vergeShape.holes.push(new THREE.Path(planPath(pondOutline)));
  const vergeGeometry=new THREE.ShapeGeometry(vergeShape),points=vergeGeometry.attributes.position,uv=vergeGeometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+points.getX(i)/(2*vergeX),.5+points.getY(i)/(2*vergeZ));
  const grassVerge=new THREE.Mesh(vergeGeometry,new THREE.MeshStandardMaterial({map:vergeTexture,transparent:true,depthWrite:false,roughness:1}));
  grassVerge.name='Temple pond grassy verge';grassVerge.rotation.x=-Math.PI/2;grassVerge.position.set(PX,.028,PZ);grassVerge.receiveShadow=true;group.add(grassVerge);
  {let n=15201;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
   for(let i=0;i<130;i++){
     const x=(r()*2-1)*vergeX,z=(r()*2-1)*vergeZ,d=distanceToPond(x,z);
     if(d<.24||d>(z<0?.67:.46))continue;
     const s=.13+r()*.16;
     instance('Temple pond verge grass tufts',grassGeometry,grassTufts,[PX+x,.029,PZ+z],[s,s*.6,s],new THREE.Quaternion().setFromAxisAngle(up,r()*Math.PI*2));
   }}
  }

  // Overlapping distant belts close the horizon when panning from the house.
  // Planting is inferred, beyond the photographed buildings and walking routes.
  // Separate low-detail batches keep the background inexpensive on phones.
  seed=591307;
  const farCrown=crownGeometry(1);
  const lowerCanopy=denseCanopyGeometry(farCrown);
  const farLeaves=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,side:THREE.DoubleSide});
  const farFrondPositions=[],farFrondIndices=[];
  const frondHeight=t=>1.4*Math.sin(t*Math.PI)-1.65*t*t;
  for(let i=0;i<=4;i++){
    const t=i/4,x=t*5.25,y=frondHeight(t),w=.075*(1-.92*t);
    farFrondPositions.push(x,y,-w,x,y,w);
    if(i){const a=(i-1)*2;farFrondIndices.push(a,a+2,a+1,a+1,a+2,a+3);}
  }
  // Eight separated leaf groups on either side keep the palm silhouette
  // readable at a distance. The frond still has forty triangles.
  for(let i=0;i<8;i++)for(const side of [-1,1]){
    const t=.085+i*.102,x=t*5.25,y=frondHeight(t),width=(.26+.85*Math.sin(t*Math.PI))*side;
    const a=farFrondPositions.length/3;
    farFrondPositions.push(x,y,0,x+.49,y-.09,width*.63,
      x+.95,y-.46,width,x+.63,y-.17,width*.49);
    farFrondIndices.push(a,a+1,a+2,a,a+2,a+3);
  }
  const farFrond=new THREE.BufferGeometry();
  farFrond.setAttribute('position',new THREE.Float32BufferAttribute(farFrondPositions,3));
  farFrond.setIndex(farFrondIndices);farFrond.computeVertexNormals();
  for(let row=0;row<3;row++)for(let i=0;i<80;i++){
    const angle=(i+row*.42)/80*Math.PI*2+range(-.012,.012);
    const x=12+(94+row*14+range(-2,2))*Math.cos(angle);
    const z=-8+(91+row*12+range(-2,2))*Math.sin(angle);
    const h=range(13,23)+row*1.5,radius=range(5.2,7.6);
    segment('Horizon tree trunks',materials.trunkRings,[x,0,z],[x+.45,h*.77,z],.25);
    for(let j=0;j<7;j++){
      const a=j*2.4,spread=j?radius*.57:0;
      const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(range(-.2,.2),a,range(-.15,.15)));
      instance('Horizon overlapping broadleaf crowns',distantCanopy,canopyMaterial,
        [x+Math.cos(a)*spread,h-radius*.45+range(-2,2),z+Math.sin(a)*spread],
        [radius*range(.62,.86),radius*range(.64,.96),radius*range(.65,.91)],q,foliageColor());
    }
    for(let j=0;j<3;j++)instance('Horizon dense lower foliage',lowerCanopy,canopyMaterial,
      [x+(j-1)*3,range(2.7,4.2),z+range(-3,3)],
      [range(4,6.5),range(4.3,6.5),range(4,6.5)],null,foliageColor());
    if(i%3===0){
      const palmHeight=h+range(5,10),lean=range(-1.4,1.4),top=[x+lean,palmHeight,z];
      segment('Horizon tree trunks',materials.trunk,[x,0,z],[x+lean*.25,palmHeight*.52,z],.20);
      segment('Horizon tree trunks',materials.trunk,[x+lean*.25,palmHeight*.52,z],top,.14);
      for(let j=0;j<9;j++){
        const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,j/9*Math.PI*2+angle,range(-.12,.35)-(j%3)*.18,'YXZ'));
        const scale=range(.8,1.3);
        instance('Horizon coconut fronds',farFrond,farLeaves,top,[scale,scale,scale],q,foliageColor());
      }
    }
  }

  // 15.22.36 / 15.26.12: a steep forested hill rises behind the temple and house,
  // filling the view north across the tank. Its shape is inferred from those views.
  seed=77121;
  // 15.23.35 / 15.22.33 / 15.22.36 / 15.22.40: behind the house and the corner building there is open sky
  // between coconut palms; the forested hill stands only to the north-east.
  function hillY(x,z){
    const rise=THREE.MathUtils.smoothstep(z,62,122);
    const fall=1-.48*THREE.MathUtils.smoothstep(z,122,170);
    const flank=THREE.MathUtils.smoothstep(x,45,89)*(1-.78*THREE.MathUtils.smoothstep(x,99,161));
    const ridge=38+3.8*Math.cos(x*.105+z*.038)+2.6*Math.sin(z*.107-x*.05);
    return ridge*rise*fall*flank;
  }
  const hillGeometry=new THREE.PlaneGeometry(300,112,60,20);hillGeometry.rotateX(-Math.PI/2);
  const hp=hillGeometry.attributes.position,hillColors=[];
  const shade=new THREE.Color('#203c2a'),leaves=new THREE.Color('#405a3b');
  for(let i=0;i<hp.count;i++){
    const x=hp.getX(i)+10,z=hp.getZ(i)+115;
    hp.setXYZ(i,x,hillY(x,z)-.6,z);
    const color=shade.clone().lerp(leaves,.25+.2*Math.sin(x*.29+z*.42)+.24*plantNoise(x,z));
    hillColors.push(color.r,color.g,color.b);
  }
  hillGeometry.setAttribute('color',new THREE.Float32BufferAttribute(hillColors,3));
  hillGeometry.computeVertexNormals();
  const hill=new THREE.Mesh(hillGeometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));hill.name='Distant forested hill slope';group.add(hill);
  for(let z=66;z<150;z+=mobile?13:10)for(let x=-130;x<150;x+=mobile?13:10){
    const px=x+range(-3.5,3.5),pz=z+range(-3.5,3.5),r=range(5.2,7.5)*(random()<.12?1.3:1);
    const crownTint=foliageColor().multiplyScalar(range(.74,1.06)),crownTurn=range(0,6.3),crownSquash=range(.53,.83),crownLift=range(0,2.4);
    if(px<48)continue; // the western skyline stays low behind the house
    const layer=plantNoise(px,pz),height=hillY(px,pz);
    const y=height+r*.12+crownLift*.75;
    const turn=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,crownTurn,0));
    instance('Horizon overlapping broadleaf crowns',distantCanopy,canopyMaterial,
      [px,y,pz],[r,r*crownSquash,r*.96],turn,crownTint);
    const size=r*(.43+layer*.21);
    instance('Horizon overlapping broadleaf crowns',distantCanopy,canopyMaterial,
      [px+Math.cos(crownTurn)*r*.68,y+r*.24,pz+Math.sin(crownTurn)*r*.68],
      [size,size*.84,size*.93],turn,crownTint.clone().multiplyScalar(.91+layer*.22));
  }

  // User (15.21.53 centre, 14.58.48): a dense clump of trees and undergrowth fills the ground
  // behind the temple-side wing, between the house and the temple road. Own seed, restored
  // after, so the rest of the vegetation keeps its placement.
  {const saved=seed;seed=40517;
   for(const [x,z,h,r] of [[13.9,8.2,6.8,2.9],[14.6,13.2,7.6,3.2],[13.4,18.4,6.4,2.8],[15.1,8.3,5.2,2.2],[16.1,9.6,6.2,2.7],[15.9,12.0,5.6,2.5]])broadleaf(x,z,h,r,false,openTreeCanopy);
   for(let i=0;i<46;i++){const x=range(12.2,16.1),z=range(6.2,20.5),size=range(.7,1.45);if(x>13.2&&Math.abs(z-7.2)<1.3)continue;shrub(x,z,size);} // the roadside taps stay open
   seed=saved;}
  function addBatches(collection,parent=group){
    for (const [name, batch] of collection) {
      const mesh = new THREE.InstancedMesh(batch.geometry, batch.material, batch.instances.length);
      mesh.name = name;
      batch.instances.forEach((entry, i) => {
        mesh.setMatrixAt(i, entry.matrix);
        if (entry.color) mesh.setColorAt(i, entry.color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingBox(); mesh.computeBoundingSphere();
      mesh.castShadow=mesh.receiveShadow=true;
      parent.add(mesh);
    }
  }
  addBatches(batches);
  group.traverse(object => { if (object.isMesh) { const far=/^(Horizon |Distant forested)/.test(object.name); object.castShadow = !far; object.receiveShadow = !far; } });
  K.labels.push({ text: 'Temple tank · stepped stone banks', position: [0, .4, -11.0] });
  K.labels.push({ text: 'Coconut and areca grove', position: [-6, 1.3, 31] });
  group.userData.referenceNotes = '2011 tank: dark stone courses, white posts, near-bank flat-roof scalloped pavilion; approximate coconut and areca planting. No water or base terrain mesh.';
  // The satellite refit brought the far bank 6 m nearer the lane (z -43 -> -37). Objects
  // wholly beyond the old bank line keep their distance from it: whole meshes move, and
  // instanced groves move only their instances south of the line.
  {const FAR_SHIFT=refitShift,line=refitLine,box3=new THREE.Box3(),m=new THREE.Matrix4(),p=new THREE.Vector3();
   group.updateMatrixWorld(true);
   for(const o of group.children){
     if(!o.isMesh&&!o.isGroup)continue;
     if(o.isInstancedMesh){let moved=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,m);p.setFromMatrixPosition(m);if(p.z<line){m.elements[14]+=FAR_SHIFT;o.setMatrixAt(k,m);moved=true;}}
       if(moved){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere?.();o.computeBoundingBox?.();}continue;}
     box3.setFromObject(o);if(box3.max.z<line)o.position.z+=FAR_SHIFT;
   }
   for(const c of K.colliders)if(c.maxZ<line){c.minZ+=FAR_SHIFT;c.maxZ+=FAR_SHIFT;}
   for(const r of [...K.surfaces,...K.ramps])if(r.z+r.d/2<line)r.z+=FAR_SHIFT;
   for(const l of K.labels)if(l.position[2]<line)l.position=[l.position[0],l.position[1],l.position[2]+FAR_SHIFT];}
  // The ground behind the far bank stands at the wall top (FAR_TOP): everything beyond it
  // is lifted, and earth slopes fall away at both ends of the tank.
  // At the west end the slope wraps behind the corner steps. This keeps
  // the hall forecourt low and the earth clear of its ground-floor windows.
  {const x0=bankEnd,x1=50.2,fall=bankWidth,edge=bankEdge,back=-117,b3=new THREE.Box3(),m=new THREE.Matrix4(),p=new THREE.Vector3(),c=new THREE.Vector3();
   group.updateMatrixWorld(true);
   for(const o of [...group.children]){
     if(o.name.startsWith('Opposite bank hall'))continue; // the hall stays rigid on its own ground (its east parts were being lifted piecemeal)
     if(o.isInstancedMesh){let moved=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,m);p.setFromMatrixPosition(m);
       if(p.z<edge-.05){const l=lift(p.x,p.z);if(l){m.elements[13]+=l;o.setMatrixAt(k,m);moved=true;}}}
       if(moved){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere?.();o.computeBoundingBox?.();}continue;}
     if(!o.isMesh&&!o.isGroup)continue;
     // These steps already rise to FAR_TOP; translating their upper blocks a
     // second time separates the visible flight from its continuous nav ramp.
     if(/^(far bank corner steps|pavilion bank entry)/.test(o.name))continue;
     b3.setFromObject(o);if(b3.isEmpty()||b3.max.z>=edge-.05)continue;
     b3.getCenter(c);
     o.position.y+=lift(c.x,c.z);}
   for(const q of K.colliders)if(q.maxZ<edge-.05){const l=lift((q.minX+q.maxX)/2,(q.minZ+q.maxZ)/2);q.bottom+=l;q.top+=l;}
   for(const r of K.surfaces)if(r.z+r.d/2<edge)r.y+=lift(r.x,r.z);
   for(const r of K.ramps)if(r.z+r.d/2<edge){const l=lift(r.x,r.z);r.lowY+=l;r.highY+=l;}
   for(const l of K.labels)if(l.position[2]<edge)l.position[1]+=lift(l.position[0],l.position[2]);
   // Weedy ground rather than bare laterite, with a worn footpath along the bank top.
   const earth=verge.clone();earth.color.set('#d7d9c3'); // the same worn turf as the other banks, a little duller (it was one flat olive)
   // Make the trails the actual earth surface. A second, thin strip
   // over the bank used to flash through both upper stair landings.
   const depth=5.35;
   const trail=new THREE.MeshStandardMaterial({roughness:1,map:K.weatheredMap(152308,(u,v,n,g)=>{
     const x=x0+(x1-x0)*u,d=depth*v;
     const grit=n(247,29)+.77*n(137,23)+g;
     const dust=n(51,5)+.56*n(134,12)+.23*grit;
     const drift=.074*n(22,3)+.037*n(86,9);
     const wear=(w,r)=>1-smooth(Math.abs(d-w+drift)+.054*dust+.053*grit,.095,r);
     const growth=smooth(n(141,12)+.62*n(227,19)+.3*grit,.25,1.73);
     const worn=Math.max(wear(bankTrace(x),.52),.86*wear(bankBypass(x),.48))*(1-.64*growth);
     const dustY=91+13*dust+9*grit+19*g;
     const turf=79+14*dust+8*grit+21*g;
     return [turf+3+(dustY+39-turf)*worn,turf+16+(dustY-turf-16)*worn,turf-29+(dustY+7-turf)*worn];
   },2048,224)});
   trail.name='Narrow far bank earth trail';
   trail.map.wrapS=trail.map.wrapT=THREE.ClampToEdgeWrapping;
   function terrace(name,a,b,start,end){
     const x=(a+b)/2,limit=Math.max(edge-depth,end);
     const path=box(name,x,(FAR_TOP-.3)/2,(start+limit)/2,b-a,FAR_TOP+.3,start-limit,earth);
     path.material=[earth,earth,trail,earth,earth,earth];
     const {position,normal,uv}=path.geometry.attributes;
     for(let i=0;i<position.count;i++)if(normal.getY(i)>.5){
       uv.setXY(i,(x+position.getX(i)-x0)/(x1-x0),1+(path.position.z+position.getZ(i)-edge)/depth);
     }
     if(end<limit)box(name,x,(FAR_TOP-.3)/2,(limit+end)/2,b-a,FAR_TOP+.3,limit-end,earth);
     K.surface(x,(start+end)/2,b-a,start-end,FAR_TOP);
   }
   for(const [a,b,end] of [[x0,-3.5,bend],[-1.1,32.9,back],[35.1,x1,back]])
     terrace('Far bank raised earth terrace',a,b,edge,end);
   // The slope swings east behind the landing, clear of the low canopy.
   terrace('Far bank earth behind corner stair',-3.5,-1.1,-38.4,bend);
   terrace('Far bank earth behind pavilion entry',32.9,35.1,-38.8,back);
   // A continuous wedge on each side bears against the terrace. Keep the
   // full width of each ramp together at the far-bank remap boundary.
   for(const side of [-1,1]){
     const x=side<0?x0+shift-fall/2:x1+fall/2;
     const front=side<0?yard:edge;
     const z=(front+back)/2+farZ(front)-farZ(front,x);
     const slope=box('Far bank earth slope',x,(FAR_TOP-.3)/2,z,fall,FAR_TOP+.3,front-back,earth);
     const pos=slope.geometry.attributes.position;
     for(let i=0;i<pos.count;i++)if(pos.getY(i)>0&&pos.getX(i)*side>0)
       pos.setY(i,-slope.position.y);
     slope.geometry.computeVertexNormals();
     K.ramp(x,z,fall,front-back,side<0?'x':'-x',0,FAR_TOP);
   }

  }
  // Bring the far bank closer (see farZ): move what lies beyond, stretch what spans.
  {const b3=new THREE.Box3(),m=new THREE.Matrix4(),p=new THREE.Vector3();
   group.updateMatrixWorld(true);
   for(const o of group.children){
     if(o.isInstancedMesh){let moved=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);p.setFromMatrixPosition(m);const z=farZ(p.z,p.x);
       if(z!==p.z){m.elements[14]=z;o.setMatrixAt(i,m);moved=true;}}
       if(moved){o.instanceMatrix.needsUpdate=true;o.computeBoundingBox?.();o.computeBoundingSphere?.();}continue;}
     b3.setFromObject(o);if(b3.isEmpty()||b3.min.z>=FAR_Z1||(b3.min.x+b3.max.x)/2>=FAR_X1)continue;
     if(b3.max.z<=FAR_Z0){o.position.z+=FAR_SHIFT;continue;}
     const z0=farZ(b3.min.z),z1=farZ(b3.max.z),f=(z1-z0)/(b3.max.z-b3.min.z),e=o.rotation;
     const flat=Math.abs(Math.abs(e.x)-Math.PI/2)<1e-3&&Math.abs(e.y)<1e-3&&Math.abs(e.z)<1e-3,upright=Math.abs(e.x)<1e-3&&Math.abs(e.z)<1e-3;
     if(o.isMesh&&flat)o.scale.y*=f;
     else if(o.isMesh&&upright&&Math.abs(Math.sin(e.y))<1e-3)o.scale.z*=f;
     else if(o.isMesh&&upright&&Math.abs(Math.cos(e.y))<1e-3)o.scale.x*=f;
     else{o.position.z+=farZ((b3.min.z+b3.max.z)/2)-(b3.min.z+b3.max.z)/2;continue;}
     o.updateMatrixWorld(true);b3.setFromObject(o);o.position.z+=z0-b3.min.z;}
   for(const c of K.colliders){if(c.minZ<FAR_Z1&&(c.minX+c.maxX)/2<FAR_X1){c.minZ=farZ(c.minZ);c.maxZ=farZ(c.maxZ);}}
   for(const r of [...K.surfaces,...K.ramps])if(r.z-r.d/2<FAR_Z1&&r.x<FAR_X1){const z0=farZ(r.z-r.d/2),z1=farZ(r.z+r.d/2);r.z=(z0+z1)/2;r.d=z1-z0;}
   for(const l of K.labels)if(l.position[2]<FAR_Z1)l.position=[l.position[0],l.position[1],farZ(l.position[2],l.position[0])];}
  // 15.23.35 / 15.23.38: the west bank steps down in broad tiers (~0.9 m treads), not the
  // steep 0.45 m courses that read as one wall from across the water.
  {const spans={'upper dark stone retaining course west':[-5,-4.1],'middle worn stone tread west':[-4.1,-3.2],
     'low mossy stone tread west':[-3.2,-2.3],'submerged tank course west':[-2.3,-1.5]},b3=new THREE.Box3();group.updateMatrixWorld(true);
   for(const o of group.children){const t=spans[o.name];if(!t||!o.isMesh)continue;b3.setFromObject(o);
     o.scale.x*=(t[1]-t[0])/(b3.max.x-b3.min.x);o.position.x+=(t[0]+t[1])/2-(b3.min.x+b3.max.x)/2;
     // The far-corner stair (x -3.4..-1.2, z < -32.8) stays clear of the wider tiers.
     if(t[1]>-3.5&&b3.min.z<-32.8){const z0=-32.75;o.scale.z*=(b3.max.z-z0)/(b3.max.z-b3.min.z);o.position.z+=(z0-b3.min.z)/2;}}}
  // Same on the house bank (15.23.35, 15.23.38): broad tiers under the parapet posts; the thin
  // ledges that stood in front of the old courses are folded into them.
  {const spans={'upper dark stone retaining course near':[-9.9,-9.0],'middle worn stone tread near':[-10.8,-9.9],
     'low mossy stone tread near':[-11.7,-10.8],'submerged tank course near':[-12.5,-11.7]},b3=new THREE.Box3();group.updateMatrixWorld(true);
   for(const o of [...group.children]){if(o.name==='House bank continuous retaining ledge'){group.remove(o);continue;}
     const t=spans[o.name];if(!t||!o.isMesh)continue;b3.setFromObject(o);
     o.scale.z*=(t[1]-t[0])/(b3.max.z-b3.min.z);o.position.z+=(t[0]+t[1])/2-(b3.min.z+b3.max.z)/2;}}
  // User's 15.30.09 note: the hall (Vipra Bhavan) stands a little further right, about 2 m east.
  {const DX=2;
   for(const o of group.children){
     if(o.name.startsWith('Opposite bank hall')&&!o.name.endsWith('dirt approach'))o.position.x+=DX;
   }
   for(const c of K.colliders)if(c.minX>-17.2&&c.maxX<-6.8&&c.minZ>-62&&c.maxZ<-42.5){c.minX+=DX;c.maxX+=DX;}}
  // 15.11.58 / 15.30.09 against 15.23.35: the treads are dark (wet, mossy) and the faces greyer, so the
  // top face of every tank course gets its own darker material. Done last, after the passes that move courses.
  {const treadTop=tankWall.clone();treadTop.name='tank tread top';treadTop.color.setRGB(.64,.66,.61);K.worldMap(treadTop,.23);
   for(const o of group.children)if(o.isMesh&&!o.isInstancedMesh&&(o.material===tankWall||o.material===mossWall)&&o.geometry.groups&&o.geometry.groups.length===6)
     o.material=[o.material,o.material,treadTop,o.material,o.material,o.material];}
  // 15.25.49 (owner note, Oct 4) / 15.26.49: a brown/gravel vehicle corridor,
  // then high irregular greenery, not a neat red footpath across mown grass.
  // Add at final world coordinates so the older far-bank warp cannot distort this belt.
  // Width (2.6 +/- .2 m) and 5..8 m foliage height are estimates. The return
  // follows the foot of the raised bank without moving the wall or steps.
  // Stop 5 cm before the retained north connecting path's raised edge (z -11.2).
  {const north=-11.25,south=-35.8,lakeEdge=-7.25,steps=31,p=[],uv=[];
   const west=z=>lakeEdge-(2.6+.2*Math.sin((z-north)*.48));
   const add=v=>{p.push(...v);uv.push(0,0);};
   const quad=(a,b,c,d)=>{for(const v of [a,b,c,a,c,d])add(v);};
   for(let i=0;i<steps;i++){
     const a=north+(south-north)*i/steps,b=north+(south-north)*(i+1)/steps;
     const section=z=>[[west(z),.017,z],[west(z)+.135,.026,z],[lakeEdge-.135,.026,z],[lakeEdge,.017,z]];
     const A=section(a),B=section(b),low=([x,y,z])=>[x,0,z];
     for(let j=0;j<3;j++){
       quad(A[j],A[j+1],B[j+1],B[j]);
       quad(low(A[j]),low(B[j]),low(B[j+1]),low(A[j+1]));
       if(i===0)quad(A[j],low(A[j]),low(A[j+1]),A[j+1]);
       if(i===steps-1)quad(B[j],B[j+1],low(B[j+1]),low(B[j]));
     }
     quad(A[0],B[0],low(B[0]),low(A[0]));
     quad(A[3],low(A[3]),low(B[3]),B[3]);
   }
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   // One continuous colour field follows the road, gravel shoulders, verge
   // and the turn below Vipra Bhavan. Texture coordinates are world metres.
   const mud=new THREE.MeshStandardMaterial({map:K.weatheredMap(152549,(u,v,n,g)=>{
     const x=-21.5+21*u,z=-44.7+38*v;
     const stones=n(173,239)+.58*n(227,193)+g;
     const fines=.76*n(9,18)+.61*n(33,55)+.36*n(57,99)+.18*stones;
     const turn=smooth(-z,33,38.6);
     const center=-8.6-.17*Math.cos(z*.60)+.10*n(8,12)-2.1*turn;
     const offset=(x-center)/(1+.85*smooth(z,-13,-8.7)+.55*turn);
     const grass=n(17,34)+.65*n(36,70)+.55*n(84,169)+.28*stones;
     const lane=smooth(z+.25*grass,-9.68,-7.67);
     const farPath=1-smooth(Math.abs(z+36.58+.10*fines)+.045*stones,.17,.56+.41*smooth(-x,5.5,9.2));
     const apron=smooth(-z+.35*fines,38.0,42.2)*(1-smooth(x+.40*grass,-8.1,-6.1));
     const sidePath=1-smooth(Math.abs(x+17.75)+.10*fines,.58,1.80);
     const width=Math.abs(offset)+.12*grass+.09*fines;
     const ruts=1-smooth(Math.abs(Math.abs(offset)-.70+.11*fines),.045,.34);
     const trail=(1-smooth(width,1.01,1.62))*(1-smooth(-z,38.5,41.1));
     const moss=smooth(grass+1.3*Math.max(0,.49-width)-1.3*ruts,.65,1.75);
     const bare=Math.max(lane,farPath,apron,trail*(1-.45*moss),sidePath*smooth(-z,33,36));
     const flecks=32*smooth(stones,1.15,1.94)-38*smooth(-stones,1.28,2.12);
     const gravel=(1-lane)*(.82*smooth(-offset+.54*fines,.05,1.28)+.33*smooth(fines,.32,1.43));
     const soil=95+10*fines+(5+6*lane)*stones+13*ruts*(1-lane)+flecks+4*turn+4*g+5*lane;
     const lime=94+9*grass+11*stones+9*g-18*smooth(-x,10,11.4)-10*smooth(x,-6.7,-5.6);
     const litter=smooth(fines+.34*grass,.17,1.46);
     return [lime+22*litter+(soil+33-15*gravel+15*lane-lime-22*litter)*bare,
       lime+13-7*litter+(soil+3+9*gravel-lime-13+7*litter)*bare,
       lime-32+10*litter+(soil-15+26*gravel-6*lane-lime+32-10*litter)*bare];
   },768,1536),roughness:1});
   mud.name='west bank brown gravel road';
   mud.map.wrapS=mud.map.wrapT=THREE.ClampToEdgeWrapping;
   const spread=o=>{
     const {position,uv}=o.geometry.attributes;
     const v=new THREE.Vector3();
     o.updateMatrixWorld(true);
     for(let i=0;i<position.count;i++){
       v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
       uv.setXY(i,(v.x+21.5)/21,1-(v.z+44.7)/38);
     }
     o.material=mud;
   };
   for(const o of group.children){
     if(o.name==='West bank weedy ground beyond the path'||o.name==='West bank weedy verge beside the wall'||
        o.name==='Opposite bank weedy ground before the hall'||
        (o.name.startsWith('tank perimeter path ')&&o.position.x< -6&&o.position.x> -19))spread(o);
   }
   const road=new THREE.Mesh(g,mud);road.name='West bank vehicle-width brown mud road';road.receiveShadow=true;group.add(road);
   spread(road);
   // The old x-slope ended at a vertical cut, slicing the returning walk
   // through the bank. The final triangle falls away towards the lane.
   const right=bankEnd,left=right-bankWidth,corner=farZ(bankEdge),run=bankReturn,end=corner+run;
   const face=[];
   const A=[left,0,corner],B=[right,FAR_TOP,corner],C=[right,0,end],D=[right,0,corner];
   face.push(...A,...C,...B,...B,...C,...D);
   function obliqueRamp(minX,maxX,z0,z1,baseX,shiftX){
     K.ramps.push({x:(minX+maxX)/2,z:(z0+z1)/2,w:maxX-minX,d:z1-z0,
       axis:'oblique',lowY:0,highY:FAR_TOP,baseX,shiftX,run:bankWidth});
   }
   obliqueRamp(left,right,corner,end,left,bankWidth);
   const near=farZ(bend),far=farZ(yard);
   const E=[left,0,near],F=[right,FAR_TOP,near],G=[left+shift,0,far],H=[right+shift,FAR_TOP,far];
   face.push(...A,...B,...E,...E,...B,...F,...E,...F,...G,...G,...F,...H,
     ...F,...[right+shift,FAR_TOP,near],...H);
   K.ramp((left+right)/2,(near+corner)/2,bankWidth,corner-near,'x',0,FAR_TOP);
   obliqueRamp(left,right+shift,far,near,left+shift,-shift);
   // Join both edges of the near path to the track and shoulder. The
   // taper runs into the existing soil just before the asphalt begins.
   for(const [z0,z1,y0,y1,x0,x1] of [
     [-11.25,-11.20,.025,.026,-19,-5.06],
     [-38.13,-37.87,.018,.052,-16.59,-9.89],
     [-35.80,-35.58,.052,.019,-16.59,-9.66],
     [-9,-7.03,.052,-.016,-18.98,-5.06],
   ]){
     const a=[x0,y0,z0],b=[x0,y1,z1],c=[x1,y1,z1],d=[x1,y0,z0];
     face.push(...a,...b,...c,...a,...c,...d);
   }
   const dirt=new THREE.BufferGeometry();
   dirt.setAttribute('position',new THREE.Float32BufferAttribute(face,3));
   dirt.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(face.length/3*2),2));
   dirt.computeVertexNormals();
   const join=new THREE.Mesh(dirt,mud);join.name='West bank graded shoulders';
   join.receiveShadow=true;group.add(join);spread(join);
   let n=152649;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
   // Fine gravel accumulates along the wheel ruts. The same ground height
   // is used by the road, the chips, and the stem bases on the slopes.
   const spin=angle=>new THREE.Quaternion().setFromAxisAngle(up,angle);
   const chips=['#816050','#9b8174','#987c69','#b59c83','#766959','#a6a098','#736964'].map(c=>new THREE.Color(c));
   for(let i=0;i<(mobile?260:660);i++){
     const z=-11.39-r()*23.82,edge=r()<.62?-1:1;
     const center=-8.6-.17*Math.cos(z*.60);
     const x=center+edge*(.64+r()*.59)+.11*Math.cos(z*3.7);
     const size=.007+.026*r()**2;
     rooted('West bank scattered gravel',gravel,sprayMaterial,[x,Math.max(.024,grade(x,z)-.004),z],
       [size,.43*size,size*(.65+.64*r())],spin(i*2.40),chips[i%chips.length]);
   }
   // Prickly low growth fills the gaps between flowers while leaving the
   // stair heads, the vehicle path and the opening into the lane clear.
   const herbTints=['#626d40','#576737','#777948','#5d723b','#787844','#748446'].map(c=>new THREE.Color(c));
   const tuftTints=['#8a9362','#95a875','#7b9559','#819147','#8d9868'].map(c=>new THREE.Color(c));
   function thicket(x,z,y,width,height,k){
     const tint=tuftTints[k%tuftTints.length];
     rooted('Wild bank low leafy clumps',brush,canopyMaterial,[x,y+.24*height,z],
       [width,.69*height,width*.87],spin(k*2.4),tint);
   }
   for(let i=0;i<(mobile?190:413);i++){
     const z=-10.37-r()*24.59;
     const lakeside=i%4!==0;
     if(lakeside&&(Math.abs(z+18.42)<.98||Math.abs(z+24.6)<.89))continue;
     const x=lakeside?(-5.49-r()*.98):(-10.56-r()*1.32);
     const size=.17+.37*r(),y=Math.max(.012,grade(x,z)-.029);
     rooted('West bank low herbs on the lake-side verge',roadWeed,sprayMaterial,[x,y,z],
       [size,.19+r()*.37,size],spin(r()*Math.PI*2),herbTints[i%herbTints.length]);
     if(i%6===1&&x> -6.29)thicket(x,z,y,.30+size*.57,.42+size*.79,i);
     if(i%8===0)thicket(x,z,y,.36+size*.48,.58+size,i);
   }
   for(let i=0;i<(mobile?79:144);i++){
     const x=-.56+r()*49.5,z=-37.64-r()*.88;
     if(onBankPath(x,z,.62))continue;
     if(Math.abs(x-13.2)<1.8||Math.abs(x-34.05)<1.73)continue;
     thicket(x,z,FAR_TOP,.37+r()*.44,.43+.60*r(),i);
   }

   // Low plants fill in the soil between the taller flowers. The two
   // stair landings and the path under the palms retain their open width.
   {n=152300;
    for(let i=0;i<(mobile?435:880);i++){
      const x=-.65+r()*50,z=-36.01-r()*5.14;
      if(onBankPath(x,z,.44)||Math.abs(x-34)<1.65||Math.abs(x-13.25)<1.54||
        z>-37.71&&(Math.abs(x-9.35)<.65||Math.abs(x-17.25)<.61))continue;
      const size=.19+r()*.39;
      rooted('Far bank low herbs and weeds',roadWeed,sprayMaterial,[x,FAR_TOP-.012,z],
        [size,.19+r()*.57,size],spin(r()*Math.PI*2),herbTints[i%herbTints.length]);
      if(i%6===1&&z< -37.51&&!onBankPath(x,z,.74))
        thicket(x,z,FAR_TOP,.32+r()*.43,.66+r()*.61,i);
    }
   }
   // Keep the established tree positions independent of mobile grass
   // density, the number of wildflowers and the placement of gravel.
   n=591957542;
   const belt=new THREE.Group();belt.name='West bank tall roadside green belt';group.add(belt);
   const detail=new Map(),place=addInstance.bind(null,detail);
   const tint=()=>new THREE.Color(leafPalette[Math.floor(r()*leafPalette.length)]).lerp(shrubSun,.34).multiplyScalar(1.06+.47*r());
   // Keep the whole crown (including its folded outer leaves) clear of
   // the vehicle envelope, and connect the branch at its final centre.
   function crown(name,shape,x,y,z,sx,sy,sz,q){
     const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(sx,sy,sz));
     const b=shape.boundingBox.clone().applyMatrix4(m);
     x-=Math.max(0,b.max.x+10.77);
     z+=Math.max(0,-35.74-b.min.z)-Math.max(0,b.max.z+11.12);
     y-=Math.max(0,b.max.y-7.87);
     place(name,shape,canopyMaterial,[x,y,z],[sx,sy,sz],q,tint());
     return [x,y,z];
   }
   const buttress=new THREE.CylinderGeometry(.24,.53,1,7);
   function limb(a,b,radius){
     segment('West bank roadside tree limbs',broadleafBark,a,b,radius,radius,branchWood,place);
   }
   for(let i=0;i<7;i++){
     const x=-12.64-r()*1.46,z=-14.07-i*3.06+.55*Math.cos(i*1.72),h=4.82+r()*1.43;
     const fork=[x+.22*r(),h*(.46+.18*r()),z+.17*r()],radius=.096+r()*.052;
     limb([x,0,z],fork,radius);
     const limbs=[[x-.43,h*.79,z+.37],[x+.54,h*.77,z-.36]];
     for(const tip of limbs)limb(fork,tip,radius*.64);
     for(let j=0;j<3;j++){
       const a=j*2.4+i*.92;
       segment('West bank tree basal root flares',broadleafBark,
         [x+Math.cos(a)*.38,-.043,z+Math.sin(a)*.38],[x,.43,z],.095,.095,buttress,place);
     }
     for(let j=0;j<11;j++){
       const a=j*2.4+r()*.64,radius=.59+r()*.82,hanging=j>=7;
       const cx=x+Math.cos(a)*radius,cy=h+(hanging?-2.1:-.66)+r()*1.17,cz=z+Math.sin(a)*radius;
       const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(r()*.46,a,r()*.46));
       const tip=crown('West bank irregular tall foliage',brush,cx,cy,cz,.9+r()*.5,.86+r()*.55,.93+r()*.54,q);
       limb(hanging?fork:limbs[j%2],tip,.024+r()*.021);
     }
   }
   for(let i=0;i<(mobile?49:79);i++){
     const x=-11.72-r()*2.85,z=-12.03-r()*22.97;
     const sy=.61+r()**1.4*1.15+.63*(.5+.5*Math.cos(z*1.14));
     const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(r()-.5,r()*6.28,r()-.5));
     crown('West bank varied tall understory',brush,x,.47*sy,z,.71+r()*.66,sy,.69+r()*.82,q);
   }
   addBatches(detail,belt);
  }
  // Broad, wind-split banana leaves behind the far-bank path (15.23.08
  // and 15.30.02). A folded sheet either side of a pale midrib, with
  // the petiole growing out of the top of the overlapping leaf sheaths.
  {
    const stemMat=new THREE.MeshStandardMaterial({roughness:.98,map:K.weatheredMap(152304,(u,v,n,g)=>{
      const fibre=n(106,7)+.67*n(205,15)+.21*g;
      const peel=smooth(n(16,3)+.41*fibre+.55*n(49,5),.44,1.62);
      const age=.47+.53*v,light=12*fibre+23*n(5,1)-37*age;
      return [99+light+23*peel,122+light-32*peel,64+light-26*peel];
    },256,384)});
    const leafMat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.86,map:K.weatheredMap(152308,(u,v,n,g)=>{
      const side=Math.abs(u-.5)*2,t=1-v;
      const vein=t*71-4.4*side+.51*n(3,23)+.22*side*n(2,97);
      const stria=8*Math.cos(6.283*vein)+4*Math.cos(6.283*vein*2.07);
      const center=1-smooth(side,.016,.025+.033*v);
      const fleck=12*n(5,11)+8*n(21,8)+5*n(40,68)+7*g;
      const scar=smooth(side,.83,1)*smooth(n(12,71)+.37*g,.23,1.2);
      const y=103+stria+fleck+18*side+30*center;
      return [y-46+42*center+23*scar,y-24*scar,y-58-24*scar];
    },192,512)});
    const stem=new THREE.CylinderGeometry(.34,.60,1,9);
    function blade(torn){
      const p=[],uv=[],tri=[],count=mobile?14:24;
      function row(t,tear=0){
        const arch=.28*Math.sin(t*Math.PI)-.18*t**3;
        const half=t<.185?.006:.003+.136*Math.max(0,Math.sin((t-.185)*Math.PI/.815))**.57;
        for(const u of [-1,-.59,-.04,0,.04,.59,1]){
          const span=(tear*u>0?.23:1)*u;
          const width=half*span,fold=Math.abs(width);
          const rib=t*21+Math.abs(span)*1.37;
          p.push(t+fold*.43,arch-fold*(.24+.10*Math.sin(rib))-.019*fold*Math.sin(4*rib)
            +.004*width*Math.cos(rib)+.025*t*Math.sin(t*11)*u+(u===0?.004:0),width);
          uv.push(.5+.494*span,.012+t*.976);
        }
        if(t===0)return;
        const b=p.length/3-7;
        for(let k=b;k<b+6;k++)tri.push(k-7,k-6,k,k-6,k+1,k);
      }
      for(let j=0;j<=count;j++){
        row(j/count);
        if(torn&&j>5&&j<count-1&&plantNoise(j,18)<.29){
          row((j+.11)/count,j%2?1:-1);
          row((j+.21)/count);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(tri);g.computeVertexNormals();return g;
    }
    const blades=[blade(false),blade(true)];
    for(const [cx,cz,h] of [[18.36,-47.2,3.31],[20.26,-51.1,2.91],[34.64,-45.1,2.57],
      [43.64,-42.82,3.56],[46.16,-44.08,4.05],[47.93,-48.77,3.16],[1.36,-54.8,2.96]]){
      for(let j=0;j<3;j++){
        const a=cx+j*2.38,x=cx+.57*Math.cos(a),z=cz+.52*Math.sin(a);
        const rise=h*(j===0?1:.53+.27*plantNoise(cx,j));
        const top=[x+.18*Math.cos(a),FAR_TOP+rise,z+.26*Math.sin(a)];
        segment('Banana grove trunk sheaths',stemMat,[x,FAR_TOP-.04,z],top,.132,.091,stem,rooted);
        for(let k=0;k<10;k++){
          const angle=a+k*2.4,opened=k/9;
          const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(.16*Math.cos(angle),angle,1.28-1.71*opened,'YXZ'));
          const s=(.48+.25*plantNoise(cx+k,z))*(.96+.29*Math.sin(opened*3))*rise;
          const tip=[top[0],top[1]-.17*opened,top[2]],torn=k>=3;
          const tint=new THREE.Color(.92,1,.96).multiplyScalar(1.14-.53*opened+.24*plantNoise(z,k));
          rooted(torn?'Banana split leaves':'Banana young leaves',blades[+torn],leafMat,tip,[s,s*(.3+.52*opened),s*(.63+.46*opened)],q,tint);
        }
      }
    }
  }
  addBatches(rootedPlants);
  finishPalms();
  return group;
}
