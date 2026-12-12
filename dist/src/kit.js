import * as THREE from 'three';

let seed=1827;
function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function canvasTexture(kind, color){
  if(kind==='tile'){
    // Weathered Mangalore tile. One repeat covers 12 pans by 12 courses.
    // The channel runs downhill. A rounded lower lip shades the course below.
    return weatheredMap(93521,(u,v,noise,grit)=>{
      const x=u*12,y=v*12,s=x%1,t=y%1,i=Math.floor(x),j=Math.floor(y);
      const baked=Math.sin(37*i+17*j+Math.cos(5*j+9*i)*11);
      const pan=Math.cos(4*Math.PI*s),ridge=Math.max(0,pan);
      const lip=.946+.022*pan+.005*grit;
      const edge=Math.exp(-(((t-lip)*39)**2)),recess=t>lip+.016?1:Math.max(0,1-13*t);
      const patina=noise(5,4)*8+noise(24,12)*7+noise(55,32)*6+noise(163,176)*9+grit*8;
      const dry=Math.max(0,noise(11,6)+.35*noise(89,75)-.32);
      const light=89+patina+baked*9+pan*9+ridge*4+edge*36-recess*42;
      return [light+9+dry*21,light+dry*23,light+4+dry*9];
    });
  }
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,512,512);
  const im=ctx.getImageData(0,0,512,512),d=im.data;
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const i=(y*512+x)*4,n=(random()-.5)*13+Math.sin(x*.034)*Math.sin(y*.052)*4;
    for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,d[i+k]+n));
  }
  ctx.putImageData(im,0,0);
  if(kind==='wood'){
    for(let i=0;i<380;i++){
      ctx.strokeStyle=i%3?'#13141010':'#bdaa8412';ctx.lineWidth=random()*2+.3;ctx.beginPath();let x=random()*512;ctx.moveTo(x,0);
      for(let y=0;y<=512;y+=32)ctx.lineTo(x+Math.sin(y*.015+x)*4,y);ctx.stroke();
    }
  }else if(kind==='stone'){
    for(let y=0;y<512;y+=128)for(let x=-128;x<512;x+=256){const off=(y/128%2)*128;ctx.strokeStyle='#161e1980';ctx.lineWidth=4;ctx.strokeRect(x+off,y,256,128);ctx.strokeStyle='#b4b6a033';ctx.lineWidth=2;ctx.strokeRect(x+off+3,y+3,250,121);}
  }else if(kind==='plaster'){
    for(let i=0;i<90;i++){ctx.fillStyle=i%3?'#676f6309':'#f0e1bd0b';ctx.beginPath();ctx.ellipse(random()*512,random()*512,random()*50,random()*15,random()*Math.PI,0,Math.PI*2);ctx.fill();}
  }else if(kind==='red'){
    for(let i=0;i<100;i++){ctx.fillStyle='#c8926820';ctx.fillRect(random()*512,random()*512,random()*80,1);}
  }
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}

// A tileable, deterministic colour field for surfaces seen at walking distance.
// All scales of wear are baked into the same mipmapped albedo at build time.
// The integer periods wrap at both edges, independent of texture resolution.
function weatheredMap(seed,paint,width=512,height=512){
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
  const grid=new Float32Array(256*256);
  for(let i=0;i<grid.length;i++)grid[i]=random();
  const c=document.createElement('canvas');c.width=width;c.height=height;
  const ctx=c.getContext('2d'),im=ctx.getImageData(0,0,width,height);
  let u,v;
  function noise(nx,ny=nx){
    const x=u*nx,y=v*ny,i=x|0,j=y|0;
    const a=i+1===nx?0:i+1,b=j+1===ny?0:j+1;
    const dx=x-i,dy=y-j,s=dx*dx*(3-2*dx),t=dy*dy*(3-2*dy);
    return (grid[j*256+i]*(1-s)+grid[j*256+a]*s)*(1-t)
         + (grid[b*256+i]*(1-s)+grid[b*256+a]*s)*t;
  }
  for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i+=4){
    u=(x+.5)/width;v=(y+.5)/height;
    const rgb=paint(u,v,noise,random());
    im.data[i]=rgb[0];im.data[i+1]=rgb[1];im.data[i+2]=rgb[2];im.data[i+3]=255;
  }
  ctx.putImageData(im,0,0);
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

export function createKit(){
  const defs={plaster:['plaster','#d6d6cd'],aqua:['plaster','#9fd6d4'],red:['red','#833d30'],wood:['wood','#43372a'],blue:['wood','#277b91'],tile:['tile','#61513e'],stone:['stone','#5c6256'],paleStone:['stone','#b8b8a1'],cream:['plaster','#ded7bb'],pink:['plaster','#ba9690'],earth:['plain','#7a4c3a'],grass:['plain','#677344']};
  const M={};for(const [n,[kind,color]]of Object.entries(defs)){
    const t=canvasTexture(kind,color);M[n]=new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:kind==='tile'?.022:kind==='wood'?.012:.006,roughness:kind==='red'?.62:.91});
  }
  M.tile.color.setRGB(.87,.85,.80);
  Object.assign(M,{gold:new THREE.MeshStandardMaterial({color:0xb99548,metalness:.66,roughness:.38}),leaf:new THREE.MeshStandardMaterial({color:0x4f6b31,roughness:.86,side:THREE.DoubleSide}),metal:new THREE.MeshStandardMaterial({color:0x616258,metalness:.65,roughness:.6}),black:new THREE.MeshStandardMaterial({color:0x242b25,roughness:.84}),glass:new THREE.MeshStandardMaterial({color:0xa0b6aa,roughness:.15,transparent:true,opacity:.4}),water:new THREE.MeshStandardMaterial({color:0x377651,roughness:.2,metalness:.28})});
  // The razed house sat about 3.8 m further from the temple than first modelled (15.22.40:
  // its long temple-side wing and the side road). House geometry is authored at x=0.
  const K={M,weatheredMap,colliders:[],surfaces:[],ramps:[],roofs:[],labels:[],houseShiftX:-3.8,
    // 15.15.26 (user's note): the house front stands ahead of the temple's porch pillars, so the
    // temple complex, authored on the house's front line, is placed this far back from the lane.
    templeShiftZ:4.5};
  const resolve=m=>typeof m==='string'?M[m]:m;
  function finish(g,geom,mat,name,x=0,y=0,z=0){const mesh=new THREE.Mesh(geom,resolve(mat));mesh.name=name;mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;}
  // Materials flagged userData.worldAnchored (weathering maps) take the box's
  // position into account, so stains run continuously across adjoining boxes.
  function worldUV(geom,ox=0,oy=0,oz=0){const p=geom.attributes.position,n=geom.attributes.normal,uv=geom.attributes.uv;if(!uv||!n)return geom;for(let i=0;i<p.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),x=p.getX(i)+ox,y=p.getY(i)+oy,z=p.getZ(i)+oz;if(ny>.5)uv.setXY(i,x*.5,z*.5);else if(nx>.5)uv.setXY(i,z*.5,y*.5);else uv.setXY(i,x*.5,y*.5);}return geom;}
  // Samples a material's map from world position (per face axis) in the shader, so
  // scaled instanced cubes and merged batches keep a true metre scale, unstretched.
  K.worldMap=(material,scale=.5)=>{
    material.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 vTpPos;varying vec3 vTpNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 tpP=vec4(transformed,1.);vec3 tpN=objectNormal;
#ifdef USE_INSTANCING
tpP=instanceMatrix*tpP;tpN=mat3(instanceMatrix)*tpN;
#endif
vTpPos=(modelMatrix*tpP).xyz;vTpNormal=mat3(modelMatrix)*tpN;`);
      s.fragmentShader='varying vec3 vTpPos;varying vec3 vTpNormal;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 tpA=abs(normalize(vTpNormal));vec2 tpUv=tpA.y>.5?vTpPos.xz:(tpA.x>.5?vTpPos.zy:vTpPos.xy);
diffuseColor*=texture2D(map,tpUv*${scale.toFixed(4)});`);
    };
    material.customProgramCacheKey=()=>'worldMap'+scale;
    return material;
  };
  // Monsoon splash-back: whitewash darkens in irregular vertical streaks up to
  // about a metre above the ground, computed from world height in the shader.
  K.baseGrime=(material,{top=1.05,strength=.5,tint=[.62,.64,.56]}={})=>{
    const previous=material.onBeforeCompile;
    material.onBeforeCompile=(s,r)=>{previous?.call(material,s,r);
      s.vertexShader='varying vec3 vGrimePos;\n'+s.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
vec4 grimeP=vec4(transformed,1.);
#ifdef USE_INSTANCING
grimeP=instanceMatrix*grimeP;
#endif
vGrimePos=(modelMatrix*grimeP).xyz;`);
      s.fragmentShader='varying vec3 vGrimePos;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{float along=vGrimePos.x+vGrimePos.z;float streak=.55+.45*sin(along*5.3+sin(along*1.7)*2.)*sin(along*11.9+1.3);
 float reach=${top.toFixed(3)}*(.55+.45*streak);float g=(1.-smoothstep(reach*.35,reach,vGrimePos.y))*step(-.2,vGrimePos.y);
 diffuseColor.rgb*=mix(vec3(1.),vec3(${tint.map(v=>v.toFixed(3)).join(',')}),g*${strength.toFixed(3)});}`);
    };
    const key=material.customProgramCacheKey?.bind(material);
    material.customProgramCacheKey=()=>(key?key():'')+'grime'+top+strength;
    return material;
  };
  K.blocker=(x,z,w,d,bottom,top)=>K.colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,bottom,top});
  K.surface=(x,z,w,d,y)=>K.surfaces.push({x,z,w,d,y});
  K.ramp=(x,z,w,d,axis,lowY,highY)=>K.ramps.push({x,z,w,d,axis,lowY,highY});
  K.box=(g,name,x,y,z,w,h,d,mat,solid=false)=>{const anchored=resolve(mat)?.userData?.worldAnchored;const m=finish(g,anchored?worldUV(new THREE.BoxGeometry(w,h,d),x,y,z):worldUV(new THREE.BoxGeometry(w,h,d)),mat,name,x,y,z);if(solid)K.blocker(x,z,w,d,y-h/2,y+h/2);return m;};
  K.cylinder=(g,name,x,y,z,rt,rb,h,mat,segments=12,solid=false)=>{const m=finish(g,new THREE.CylinderGeometry(rt,rb,h,segments),mat,name,x,y,z);if(solid)K.blocker(x,z,Math.max(rt,rb)*2,Math.max(rt,rb)*2,y-h/2,y+h/2);return m;};
  K.beam=(g,name,a,b,w,mat,d=w)=>{const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.clone().sub(av);const m=finish(g,worldUV(new THREE.BoxGeometry(w,delta.length(),d)),mat,name);m.position.copy(av.add(bv).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;};
  K.column=(g,name,x,z,b,h,r=.16,mat='wood')=>{
    const sub=new THREE.Group();sub.name=name;g.add(sub);
    K.box(sub,name+' foot',x,b+.08,z,r*2.8,.16,r*2.8,mat);
    K.cylinder(sub,name+' base',x,b+.22,z,r*1.15,r*1.5,.14,mat,12);
    // Fixed-height plinth and capital. The timber continues through all five
    // turned mouldings, including on shorter posts under the front awning.
    const foot=b+.265,neck=b+h-.12;
    K.cylinder(sub,name+' shaft',x,(foot+neck)/2,z,r*.86,r,neck-foot,mat,8);
    for(let j=0;j<5;j++)K.cylinder(sub,name+' carved band',x,b+h-.42+j*.07,z,r*(1.05+Math.sin(j/4*Math.PI)*.45),r*(1.05+Math.sin(j/4*Math.PI)*.45),.048,mat,8);
    K.box(sub,name+' capital',x,b+h-.07,z,r*3,.14,r*3,mat);
    K.blocker(x,z,r*2.2,r*2.2,b,b+h);return sub;
  };
  K.railing=(g,name,x1,z1,x2,z2,b,h,mat='blue')=>{
    const sub=new THREE.Group();sub.name=name;g.add(sub);const length=Math.hypot(x2-x1,z2-z1),count=Math.ceil(length/.28);
    K.beam(sub,name+' top',[x1,b+h,z1],[x2,b+h,z2],.075,mat,.095);K.beam(sub,name+' bottom',[x1,b+.17,z1],[x2,b+.17,z2],.055,mat,.075);
    for(let i=0;i<=count;i++){const t=i/count;K.box(sub,name+' baluster',x1+(x2-x1)*t,b+h/2,z1+(z2-z1)*t,.043,h,.043,mat);}
    K.blocker((x1+x2)/2,(z1+z2)/2,Math.max(.08,Math.abs(x2-x1)),Math.max(.08,Math.abs(z2-z1)),b,b+h);return sub;
  };
  // Run each pan straight down its own pitch. Measuring along the face
  // preserves the course spacing across hips with different slopes.
  K.tileUV=(geom,eave=0)=>{
    const {position:p,normal:n}=geom.attributes;
    const uv=new THREE.BufferAttribute(new Float32Array(p.count*2),2);
    for(let i=0;i<p.count;i++){
      const nx=n.getX(i),nz=n.getZ(i),slope=Math.hypot(nx,nz);
      const along=Math.abs(nx)>Math.abs(nz)?p.getZ(i):p.getX(i);
      // The vertical infill of a closed gable gets a quiet dark clay swatch.
      if(n.getY(i)<.001||slope<.001)uv.setXY(i,.023,.042);
      else uv.setXY(i,along/(12*.25),(p.getY(i)-eave)/(slope*12*.34));
    }
    geom.setAttribute('uv',uv);
    return geom;
  };
  // Half-round covering rolls the joint over at the ridge and each hip.
  // The lower part of the round sits inside the two adjoining roof faces.
  K.tileRidge=(g,name,a,b,mat='tile')=>{
    const start=new THREE.Vector3(...a),delta=new THREE.Vector3(...b).sub(start);
    const length=delta.length(),geom=new THREE.CylinderGeometry(.109,.109,length,10);
    const {position:p,uv}=geom.attributes;
    for(let i=0;i<p.count;i++){
      uv.setXY(i,.0417+p.getX(i)*.09,(p.getY(i)+length/2)/(12*.34));
    }
    const m=finish(g,geom,mat,name);
    m.position.copy(start).addScaledVector(delta,.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    return m;
  };
  function roof(g,name,x,z,w,d,eave,rise,mat,hip,caps=true){
    const sub=new THREE.Group();sub.name=name;g.add(sub);const p=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2]];let faces;
    if(!hip||w>=d){const inset=hip?Math.min(d*.45,w*.4):0;p.push([-w/2+inset,rise,0],[w/2-inset,rise,0]);faces=[[0,4,5],[0,5,1],[1,5,2],[2,5,4],[2,4,3],[3,4,0]];}
    else{const inset=Math.min(w*.45,d*.4);p.push([0,rise,-d/2+inset],[0,rise,d/2-inset]);faces=[[0,4,1],[1,4,5],[1,5,2],[2,5,3],[3,5,4],[3,4,0]];}
    const pos=[],uv=[];for(const face of faces)for(const i of face){const v=p[i];pos.push(v[0],v[1],v[2]);uv.push(v[0]*.36,v[2]*.36);}
    const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geom.computeVertexNormals();
    const material=resolve(mat).clone(),tiled=material.map===M.tile.map;
    if(tiled)K.tileUV(geom);
    material.side=THREE.DoubleSide;finish(sub,geom,material,name+' tiles',x,eave,z);
    for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];K.beam(sub,name+' fascia',[x+a[0],eave-.08,z+a[2]],[x+b[0],eave-.08,z+b[2]],.15,'wood',.12);}
    const ridgeA=[x+p[4][0],eave+rise+.025,z+p[4][2]],ridgeB=[x+p[5][0],eave+rise+.025,z+p[5][2]];
    if(tiled){
      K.tileRidge(sub,name+' ridge',ridgeA,ridgeB,mat);
      if(hip&&caps)for(let i=0;i<4;i++){
        const end=w>=d?(i===0||i===3):(i<2);
        K.tileRidge(sub,name+' hip ridge',[x+p[i][0],eave+.021,z+p[i][2]],end?ridgeA:ridgeB,mat);
      }
    }else K.beam(sub,name+' ridge',ridgeA,ridgeB,.15,mat,.17);
    K.roofs.push(sub);return sub;
  }
  K.hipRoof=(g,n,x,z,w,d,e,r,m='tile',caps=true)=>roof(g,n,x,z,w,d,e,r,m,true,caps);
  K.gableRoof=(g,n,x,z,w,d,e,r,m='tile')=>roof(g,n,x,z,w,d,e,r,m,false);
  return K;
}
