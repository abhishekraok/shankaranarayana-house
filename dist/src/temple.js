import * as THREE from 'three';

/**
 * Shankaranarayana temple, approximate 2011–2013 visible architecture.
 * Sources: 2011-09-21 15.19.41, 15.15.51, 15.02.27, 15.03.33 and the upper-gallery
 * views 15.13.07, 15.12.56, 15.13.11, identified by the family.
 * Dimensions and courtyard connectivity are inferred, not surveyed. The carved
 * figures/panels are simplified silhouettes; unseen rooms are not reconstructed.
 * All solids and walkable rectangles use world coordinates, in metres.
 */
export function buildTemple(K) {
  const g = new THREE.Group();
  const navStart={colliders:K.colliders.length,surfaces:K.surfaces.length,ramps:K.ramps.length,labels:K.labels.length};
  // Move an authored assembly with its walkable surfaces and blockers. Keeping
  // these scopes explicit avoids stretching ornament or moving the inner shrine.
  const markAssembly=()=>({children:g.children.length,colliders:K.colliders.length,surfaces:K.surfaces.length,ramps:K.ramps.length});
  function moveAssembly(start,dx,dz){
    for(const o of g.children.slice(start.children)){o.position.x+=dx;o.position.z+=dz;}
    for(const c of K.colliders.slice(start.colliders)){c.minX+=dx;c.maxX+=dx;c.minZ+=dz;c.maxZ+=dz;}
    for(const r of [...K.surfaces.slice(start.surfaces),...K.ramps.slice(start.ramps)]){r.x+=dx;r.z+=dz;}
  }
  g.name = 'Shankaranarayana temple — 2011–2013';
  g.userData.notes = [
    'Estimated dimensions; courtyard arrangement and the connection behind the portico are inferred from the photo sequence.',
    'The wide blue-and-white inner building and asymmetric side halls follow the three upper-gallery photographs.',
    'Gallery stair location is inferred. Unseen temple rooms are enclosed; ornamental carving is simplified.'
  ];
  const mat = (color, roughness = .85, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const white = mat('#deded4');
  const whiteTrim = mat('#eee9dc', .73);
  const blue = mat('#348fac');
  const paleBlue = mat('#9cc5cc');
  const red = mat('#953e33');
  const dark = mat('#262a2a');
  const oldStone = mat('#55554c');
  const darkRoof = (K.M.tile?.clone?.() || mat('#554d42'));
  darkRoof.color.set('#554b40');
  const brass = mat('#8c7142', .49, { metalness: .52 });
  const stoneFloor = mat('#b7b0a0');
  const blackFloor = mat('#ffffff', .62); // worn brown tiles (user's note); the name is historical
  const oxideFloor = mat('#834b3c', .69);

  // Repeatable, geometry-native canvas finishes avoid hundreds of paving meshes.
  // The random sequence is fixed so a regenerated scene keeps the same weathering.
  let seed = 19;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  function canvasMap(size, draw, repeatX = 1, repeatY = 1) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas'); c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY); t.anisotropy = 8;
    return t;
  }
  stoneFloor.map = canvasMap(1024, (c, s) => {
    c.fillStyle = '#6c6b60'; c.fillRect(0, 0, s, s);
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const x = col * 128, y = row * 128;
        const n = Math.floor(rand() * 24);
        c.fillStyle = `rgb(${177+n},${172+n},${155+n})`;
        c.fillRect(x+3, y+3, 122, 122);
        c.strokeStyle = 'rgba(244,235,206,.33)'; c.lineWidth = 2;
        c.strokeRect(x+5, y+5, 118, 118);
        for(let a=0;a<24;a++) {
          const r = 2 + rand()*10;
          c.fillStyle = `rgba(70,77,62,${.015+rand()*.06})`;
          c.beginPath(); c.ellipse(x+rand()*128,y+rand()*128,r*2,r,rand()*3,0,Math.PI*2); c.fill();
        }
      }
    }
  }, .45, .45);
  stoneFloor.color.set('#ffffff');
  // Every 2011 photograph shows monsoon mildew on the whitewash: sparse grey-green
  // drips and damp patches. A separate generator keeps other textures unchanged.
  let mildewSeed=6151;const mildew=()=>{mildewSeed=(Math.imul(mildewSeed,1664525)+1013904223)>>>0;return mildewSeed/4294967296;};
  white.map=canvasMap(512,(c,s)=>{
    c.fillStyle='#deded4';c.fillRect(0,0,s,s);
    for(let i=0;i<40;i++){const x=mildew()*s,y=mildew()*s,r=30+mildew()*100;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(96,104,84,${.06+mildew()*.10})`);g.addColorStop(1,'rgba(96,104,84,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
    for(let i=0;i<120;i++){const x=mildew()*s,y=mildew()*s,h=20+mildew()*110;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,`rgba(52,60,46,${.03+mildew()*.07})`);g.addColorStop(1,'rgba(52,60,46,0)');c.fillStyle=g;const dw=4+mildew()*12;c.beginPath();c.moveTo(x,y);c.lineTo(x+dw,y);c.lineTo(x+dw*.62,y+h);c.lineTo(x+dw*.38,y+h);c.fill();}
    for(let i=0;i<220;i++){c.fillStyle=`rgba(60,66,54,${.015+mildew()*.03})`;c.fillRect(mildew()*s,mildew()*s,2+mildew()*5,2+mildew()*5);}
  },.35,.35);white.color.set('#ffffff');white.userData.worldAnchored=true;K.baseGrime(white,{top:1.8,strength:.55});
  blackFloor.map = canvasMap(256, (c,s) => {
    c.fillStyle='#6f5242';c.fillRect(0,0,s,s);
    for(let x=0;x<4;x++)for(let y=0;y<4;y++){
      c.strokeStyle='#8c705d';c.lineWidth=1;c.strokeRect(x*64,y*64,64,64);
      c.fillStyle='#d5cfba';c.save();c.translate(x*64+32,y*64+32);c.rotate(Math.PI/4);c.fillRect(-4,-4,8,8);c.restore();
    }
  }, 8, 3);
  const relief = mat('#f1eee7'); // 15.10.34 / 15.02.27: whitewashed stone with shallow carving, not a tan plaque
  relief.map = canvasMap(256, (c,s) => {
    c.fillStyle='#e9e6dd';c.fillRect(0,0,s,s);
    c.strokeStyle='#aea899';c.lineWidth=2.4;
    c.strokeRect(10,10,s-20,s-20);
    c.beginPath();c.moveTo(128,224);c.bezierCurveTo(104,180,152,139,128,42);c.stroke();
    for(let i=0;i<4;i++)for(const side of [-1,1]){
      const y=65+i*39;c.beginPath();c.moveTo(128,y+35);
      c.bezierCurveTo(128+side*80,y+20,128+side*80,y-36,128+side*27,y-18);
      c.bezierCurveTo(128+side*10,y-5,128+side*40,y+8,128,y+35);c.stroke();
    }
  });
  const plaque = mat('#202827', .79);
  plaque.map = canvasMap(256, (c,s) => {
    c.fillStyle='#202827';c.fillRect(0,0,s,s);c.strokeStyle='#aaa99a';c.lineWidth=2;
    c.strokeRect(9,9,238,238);c.beginPath();c.ellipse(128,132,82,104,0,0,Math.PI*2);c.stroke();
    // Floral/crowned relief evokes the inset panels without inventing painted portraits.
    c.beginPath();c.moveTo(74,186);c.quadraticCurveTo(104,135,128,56);c.quadraticCurveTo(149,137,183,186);c.closePath();c.stroke();
    for(let i=0;i<7;i++){const a=i*Math.PI/3.5;c.beginPath();c.ellipse(128+Math.cos(a)*37,142+Math.sin(a)*35,12,29,a,0,Math.PI*2);c.stroke();}
    c.beginPath();c.arc(128,75,16,0,Math.PI*2);c.stroke();
  });
  const box = (n,x,y,z,w,h,d,m=white,solid=false) => K.box(g,n,x,y,z,w,h,d,m,solid);
  const cyl = (n,x,y,z,rt,rb,h,m=white,seg=12,solid=false) => K.cylinder(g,n,x,y,z,rt,rb,h,m,seg,solid);
  function mesh(n,geo,m,x=0,y=0,z=0,parent=g){
    const o=new THREE.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
  }
  function floor(n,x,z,w,d,top,m,thickness=.18){box(n,x,top-thickness/2,z,w,thickness,d,m);K.surface(x,z,w,d,top);}
  function steps(n,x,z,w,d,low,high,axis='z',count=4,treadMat=stoneFloor,riserMat=oldStone){
    const alongX = axis.includes('x'), sign = axis.startsWith('-') ? -1 : 1;
    for(let i=0;i<count;i++){
      const t=(i+.5)/count-.5, h=low+(high-low)*(i+1)/count;
      const cap=Math.min(.12,h-low),baseHeight=h-cap-low;
      box(`${n} tread ${i+1}`, x+(alongX?sign*t*w:0),h-cap/2,z+(alongX?0:sign*t*d),alongX?w/count:w,cap,alongX?d:d/count,treadMat);
      // Shallow first steps need only a cap. Never generate inverted boxes or
      // bury a staircase's infill below the landing it actually rises from.
      if(baseHeight>1e-6)box(`${n} riser ${i+1}`,x+(alongX?sign*t*w:0),low+baseHeight/2+.001,z+(alongX?0:sign*t*d),alongX?w/count:w,baseHeight+.002,alongX?d:d/count,riserMat);
    }
    K.ramp(x,z,w,d,axis,low,high);
  }
  // A single instanced mesh per repeated detail keeps facade/paving draw calls low.
  function instances(n,geo,m,transforms){
    const o=new THREE.InstancedMesh(geo,m,transforms.length);o.name=n;
    const dummy=new THREE.Object3D();
    transforms.forEach((t,i)=>{dummy.position.set(t[0],t[1],t[2]);dummy.rotation.set(t[6]||0,t[7]||0,t[8]||0);dummy.scale.set(t[3]||1,t[4]||1,t[5]||1);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);});
    o.instanceMatrix.needsUpdate=true;o.castShadow=o.receiveShadow=true;g.add(o);return o;
  }
  // Solid scalloped spandrel above an open bay; leaves full human-height clearance.
  function scallop(n,x,z,w,topY,depth,m=whiteTrim,drop=.65){
    const s=new THREE.Shape();s.moveTo(-w/2,topY);s.lineTo(w/2,topY);s.lineTo(w/2,topY-drop);
    const seg=6;
    for(let i=seg;i>0;i--){
      const right=-w/2+w*i/seg,left=right-w/seg;
      const curveHeight=.2*Math.sin(Math.PI*(i-.5)/seg);
      s.quadraticCurveTo((right+left)/2,topY-drop+curveHeight+.15,left,topY-drop+curveHeight);
    }
    s.lineTo(-w/2,topY);s.closePath();
    return mesh(n,new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:4}),m,x,0,z-depth/2);
  }
  function panel(n,x,y,z,w,h,m=relief,side=false){
    return box(n,x,y,z,side?.018:w,h,side?w:.018,m);
  }
  function carvedColumn(n,x,z,baseY,height,scale=1){
    const s=scale;
    // The square block, narrow shaft and multiple projecting collars match the facade.
    box(n+' foot',x,baseY+.075,z,.65*s,.15,.65*s,dark);
    box(n+' base',x,baseY+.45*s,z,.53*s,.74*s,.53*s,whiteTrim);
    panel(n+' base carving',x,baseY+.45*s,z-.27*s,.40*s,.57*s);
    const shaftBottom=baseY+.85*s, capY=baseY+height-.35*s;
    box(n+' shaft',x,(shaftBottom+capY)/2,z,.31*s,capY-shaftBottom,.31*s,whiteTrim);
    const blockY=baseY+height*.50;
    box(n+' inset block',x,blockY,z,.60*s,.65*s,.60*s,whiteTrim);
    // 15.02.27: the column blocks carry carved relief panels, not black plaques.
    panel(n+' black inset',x,blockY,z-.308*s,.43*s,.45*s);
    panel(n+' side inset',x+.308*s,blockY,z,.43*s,.45*s,relief,true);
    for(const [yy,ww,hh] of [[shaftBottom,.65,.10],[blockY-.38*s,.65,.12],[blockY+.38*s,.65,.12],[capY,.50,.15],[baseY+height-.13*s,.67,.16]]){
      box(n+' moulding',x,yy,z,ww*s,hh*s,ww*s,whiteTrim);
    }
    box(n+' abacus',x,baseY+height-.03,z,.84*s,.13,.72*s,whiteTrim);
    // Two curled bracket silhouettes under the beam.
    for(const sign of [-1,1]){
      const b=box(n+' corbel',x+sign*.35*s,baseY+height-.17*s,z,.39*s,.20*s,.29*s,whiteTrim);b.rotation.z=sign*.24;
    }
    K.blocker(x,z,.65*s,.65*s,baseY,baseY+height);
  }
  function blueColumn(n,x,z,base=.6,h=2.85){
    // 15.03.55 / 15.11.17 / 15.03.38: the red base is a painted band flush with the shaft and about
    // 0.4 m high, not a wider block.
    box(n+' red base',x,base+.21,z,.27,.42,.27,red);
    box(n+' blue shaft',x,base+(h+.42)/2,z,.25,h-.42,.25,paleBlue);
    box(n+' capital',x,base+h-.055,z,.46,.11,.43,paleBlue);
    K.blocker(x,z,.37,.37,base,base+h);
  }
  function frontDoor(n,x,z,base=.6,w=1.65,h=2.4,open=false){
    box(n+' left frame',x-w/2-.07,base+h/2,z,.14,h+.14,.22,blue);
    box(n+' right frame',x+w/2+.07,base+h/2,z,.14,h+.14,.22,blue);
    box(n+' lintel',x,base+h+.04,z,w+.3,.18,.23,blue);
    if(!open){box(n+' blue timber',x,base+h/2,z+.035,w,h,.08,blue,true);box(n+' centre stile',x,base+h/2,z-.02,.065,h,.08,dark);}
    else for(const side of [-1,1])box(n+' open leaf',x+side*(w/2+.12),base+h/2,z+.34,.1,h,.78,blue);
    if(!open)for(let i=0;i<4;i++)box(n+' recessed panel',x+(i%2?1:-1)*w*.24,base+.43+Math.floor(i/2)*1.16,z-.017,w*.36,.67,.02,paleBlue);
  }
  function blueWindow(n,x,z,w=1.4,y=2,side=false){
    const a=box(n+' dark opening',x,y,z,side?.05:w,1.2,side?w:.05,dark);
    box(n+' top sill',x,y+.65,z,side?.12:w+.18,.09,side?w+.18:.12,blue);
    box(n+' lower sill',x,y-.65,z,side?.12:w+.18,.09,side?w+.18:.12,blue);
    const bars=[];
    for(let i=0;i<7;i++)bars.push([x+(side?0:(i-3)*w/7),y,z+(side?(i-3)*w/7:0),side?.055:.035,1.2,side?.035:.055]);
    instances(n+' blue grille',new THREE.BoxGeometry(1,1,1),blue,bars);
    return a;
  }

  // Main raised portico: four front bays and an open central passage into the court.
  // 15.15.51: a low central entry between broad raised marble platforms.
  // 15.19.41: the platform fronts are dark laterite blocks with red-painted joints.
  const laterite=mat('#ffffff',.95);
  laterite.map=canvasMap(512,(c,s)=>{
    c.fillStyle='#9b4337';c.fillRect(0,0,s,s);
    const rows=3,cols=4,h=s/rows,w=s/cols;
    for(let r=0;r<rows;r++)for(let k=-1;k<cols;k++){
      const x=k*w+(r%2)*w/2,v=62+rand()*26|0;
      c.fillStyle=`rgb(${v},${v-3|0},${v-10|0})`;c.fillRect(x+3,r*h+3,w-6,h-6);
      for(let i=0;i<40;i++){c.fillStyle=`rgba(${rand()<.5?20:150},${rand()<.5?30:110},25,${.05+rand()*.12})`;c.fillRect(x+7+rand()*(w-20),r*h+7+rand()*(h-20),3+rand()*9,2+rand()*6);}
    }
  },7.8/1.6,1);
  const EP=.85, entranceLow=.39, entranceLedgeZ=3.95;
  // 15.15.51: the raised side platforms are polished green-grey veined marble.
  const greenMarble=mat('#ffffff',.42);
  greenMarble.map=canvasMap(512,(c,s)=>{let n=5821;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    c.fillStyle='#8f9c93';c.fillRect(0,0,s,s);
    for(let i=0;i<26;i++){c.fillStyle=`rgba(${r()<.5?'170,182,172':'92,108,98'},${.18+r()*.25})`;c.fillRect(0,r()*s,s,4+r()*26);}
    c.lineWidth=1;for(let i=0;i<70;i++){c.strokeStyle=`rgba(${r()<.6?'225,232,226':'54,66,58'},${.2+r()*.35})`;let x=0,y=r()*s;c.beginPath();c.moveTo(x,y);while(x<s){x+=8+r()*20;y+=r()*10-5;c.lineTo(x,y);}c.stroke();}
    for(let x=0;x<=s;x+=s/2){c.fillStyle='rgba(40,48,42,.5)';c.fillRect(x-1,0,2,s);}
  });
  K.worldMap(greenMarble,.3);
  // 15.16.09 (owner): the high marble ledge is at the rear doorway only. In front of it,
  // the red-oxide floor is one riser above the aisle, with a broad grey kerb.
  const entranceOxide=mat('#8c4a3e',.8),entranceKerb=mat('#9a968c',.85);
  const reliefPink=mat('#a65a4e',.95),reliefPanel=mat('#d9a590',.95),reliefRed=mat('#9a4a40',.9);
  for(const [a,b,lowA,lowB] of [[30,38.33,30,37.45],[39.67,48,40.55,48]]){
    const x=(a+b)/2,w=b-a,zc=(entranceLedgeZ+6.2)/2,d=6.2-entranceLedgeZ;
    box('Entrance raised ledge stone core',x,(entranceLow+EP-.18)/2,zc,w,EP-.18-entranceLow,d,reliefPink);
    floor('Entrance raised side marble platform',x,zc,w,d,EP,greenMarble);
    const floorA=a<39?lowA:lowA+.45,floorB=a<39?lowB-.45:lowB;
    box('Entrance low side floor',(floorA+floorB)/2,(.20+entranceLow)/2,(-1.55+entranceLedgeZ)/2,floorB-floorA,entranceLow-.20,entranceLedgeZ+1.55,entranceOxide);
    K.surface((lowA+lowB)/2,(-2+entranceLedgeZ)/2,lowB-lowA,entranceLedgeZ+2,entranceLow);
    const kerbX=a<39?lowB-.225:lowA+.225;
    box('Entrance low side floor aisle kerb',kerbX,(.20+entranceLow)/2,(-1.55+entranceLedgeZ)/2,.45,entranceLow-.20,entranceLedgeZ+1.55,entranceKerb);
    box('Entrance low side floor front kerb',(lowA+lowB)/2,(.20+entranceLow)/2,-1.775,lowB-lowA,entranceLow-.20,.45,entranceKerb);
    box('Entrance side platform laterite riser',(lowA+lowB)/2,.10,-1.95,lowB-lowA,.20,.24,laterite);
    box('Entrance side platform white moulding',(lowA+lowB)/2,.12,-1.99,lowB-lowA+.1,.13,.34,whiteTrim);
    // The ledge's carved front now faces the lane, rather than continuing along the whole aisle.
    box('Entrance ledge front marble slab edge',x,.805,entranceLedgeZ-.025,w+.08,.09,.05,greenMarble);
    box('Entrance ledge front red reeded moulding',x,.73,entranceLedgeZ-.03,w,.06,.06,reliefRed);
    box('Entrance ledge front white band',x,.65,entranceLedgeZ-.025,w,.10,.05,whiteTrim);
    box('Entrance ledge front carved relief band',x,.495,entranceLedgeZ-.025,w,.21,.05,reliefPink);
    for(let px=a+.16;px<b-.1;px+=.32)box('Entrance ledge front relief panel',px,.495,entranceLedgeZ-.056,.20,.18,.012,reliefPanel);
  }
  floor('Entrance recessed middle passage',39,(-2+entranceLedgeZ)/2,3.1,entranceLedgeZ+2,.20,blackFloor);
  floor('Entrance recessed middle passage',39,(entranceLedgeZ+6.2)/2,1.34,6.2-entranceLedgeZ,.20,blackFloor);
  // 15.15.51: the rear ledges meet the door-width passage, with carved faces beside the leaves.
  for(const x of [38.33,39.67]){
    const zc=(entranceLedgeZ+6.2)/2,d=6.2-entranceLedgeZ,s=x<39?1:-1;
    box('Entrance marble platform slab edge',x+s*.025,.805,zc,.05,.09,d,greenMarble);
    box('Entrance marble platform red edge',x+s*.025,.73,zc,.05,.06,d,reliefRed);
    box('Entrance marble platform carved pink relief band',x+s*.025,.55,zc,.05,.30,d,reliefPink);
    for(let z=entranceLedgeZ+.16;z<6.1;z+=.32)box('Entrance platform relief panel',x+s*.055,.55,z,.012,.24,.20,reliefPanel);
    box('Entrance marble platform lower red course',x+s*.025,.34,zc,.05,.12,d,reliefRed);
    box('Entrance marble platform stone plinth',x+s*.05,.24,zc,.10,.08,d,oldStone);
  }
  steps('Front central stair',39,-2.75,2.7,1.5,0,.20,'z',2);
  floor('Stair upper landing',39,-1.77,2.4,.45,.20,blackFloor);
  // Two low steps reach the rear ledges from the side floors. The gallery starts on the low floor.
  for(const x of [33.4,44.6])steps('Entrance ledge access',x,entranceLedgeZ-.225,.9,.45,entranceLow,EP,'z',2,entranceOxide,reliefPink);
  // The deeper service porch occupies the rear corner below the gallery.
  // Keep the upper wall but open its lower rear section into the porch.
  box('Portico west wall',30.1,3.70,3.355,.24,6.2,2.99,white,true);
  box('Portico west wall above service porch',30.1,5.275,5.725,.24,3.05,1.75,white,true);
  box('Portico east wall',47.9,3.70,2.3,.24,6.2,8.6,white,true);
  for(const x of [33.72,44.28]){
    // 15.15.51 (ceiling height as ruler): the doorway is only 1.05 m clear, so the wall runs in to
    // x 39 +/- .66 on each side.
    const w=x<39?6.04:8.195,cx=x<39?35.32:43.7575;
    box('Ground rear wall',cx,2.26,6.1,w,3.32,.24,white,true);
    // 15.14.30 / 15.15.11: grey veined marble dado under the paintings, not red skirting.
    // Both photos show the dado at about 0.22 of a frame's height: 0.3 m, not 0.4.
    box('Rear grey marble dado',cx,1.0,5.955,w,.30,.05,mat('#9a9a92',.4));
    box('Upper wall white band',cx,3.62,5.955,w,.19,.05,white); // 15.14.30: plain white up to the ceiling
  }
  box('Open passage header',39,3.345,6.1,1.32,1.15,.25,white);
  // The actual entrance door (15.15.51), with an open view into the courtyard.
  const doorPlinth=mat('#9a9a92',.4),doorwayBlue=mat('#294c57'),doorLeafWood=mat('#3a2518',.75),doorLeafBlue=mat('#2e5f96',.72),doorStud=mat('#b8a26a',.45,{metalness:.6}),silver=mat('#ffffff',.63,{metalness:.25});
  // Silver-painted carved stone: flutes, recessed relief panels and worn edges.
  silver.map=canvasMap(256,(c,s)=>{let n=4409;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    c.fillStyle='#c3c9ca';c.fillRect(0,0,s,s);
    for(let x=6;x<s;x+=16){c.fillStyle='rgba(70,76,78,.35)';c.fillRect(x,0,3,s);c.fillStyle='rgba(245,248,248,.35)';c.fillRect(x+3,0,2,s);}
    for(let i=0;i<4;i++){const y=i*64+8;
      for(let k=0;k<30;k++){c.fillStyle=`rgba(${r()<.5?'70,76,78':'240,244,244'},${.08+r()*.12})`;c.beginPath();c.ellipse(40+r()*(s-80),y+10+r()*28,2+r()*7,2+r()*6,r()*3,0,7);c.fill();}}
    for(let i=0;i<300;i++){c.fillStyle=`rgba(50,56,58,${r()*.2})`;c.fillRect(r()*s,r()*s,1+r()*3,1+r()*3);}
  });
  K.worldMap(silver,.5);
  // 15.15.51 / 15.16.13 (photo review, ceiling height 3.69 m as ruler: opening 345 px, painted
  // surround 820 px, pillars 1200 px apart): the painted panels meet a slim jamb at a 1.05 m
  // opening, the whole surround is about 2.5 m wide, not 3.7, with a taller inscription header,
  // and the silver pillars stand close beside it on broad red pedestals.
  for(const s of [-1,1]){
    box(s<0?'Entrance doorway left blue surround':'Entrance doorway right blue surround',39+s*.95,1.81,5.87,.58,1.92,.23,doorwayBlue);
    box('Entrance doorway surround marble plinth',39+s*.95,.525,5.87,.58,.65,.23,doorPlinth);}
  box('Entrance doorway blue inscription header',39,3.19,5.87,2.48,.84,.24,doorwayBlue);
  floor('Entrance door threshold slab',39,5.76,1.34,.45,.32,mat('#8d8a82'));
  for(const side of [-1,1]){
    // User: full-length timber doors stand open against the passage sides (the earlier teal
    // reveals read as blue half-doors in front of hidden leaves).
    box('Entrance doorway timber frame',39+side*.6275,1.545,5.87,.065,2.45,.23,doorLeafWood,true);
    box('Entrance doorway red inner jamb',39+side*.56,1.545,5.73,.07,2.45,.17,red);
    // 15.16.13 / 15.16.09: the leaves are painted blue and studded with rows of metal bosses.
    box('Entrance doorway open timber leaf',39+side*.54,1.545,6.18,.08,2.45,.78,doorLeafBlue);
    {const studs=[];for(let y=.55;y<2.72;y+=.29)for(let z=5.9;z<6.5;z+=.18)studs.push([39+side*.495,y,z,.035,.035,.035]);
     instances('Entrance door leaf metal studs',new THREE.SphereGeometry(1,6,4),doorStud,studs);}
    for(const y of [.90,1.545,2.20])box('Entrance doorway leaf panel rail',39+side*.49,y,6.18,.03,.08,.74,K.M.wood);
    const x=39+side*1.57;
    box('Entrance doorway pillar red base',x,1.15,5.36,.75,.60,.75,red,true);
    box('Entrance doorway silver carved shaft',x,2.20,5.36,.40,1.67,.40,silver);
    box('Entrance doorway silver relief block',x,1.71,5.36,.50,.52,.50,silver);
    for(const y of [1.52,2.04,2.50,2.91,3.25])box('Entrance doorway silver carved collar',x,y,5.36,.52,.14,.52,silver);
    // 15.15.51 / 15.16.13: white capital and three white stepped corbel tiers carry the beam.
    box('Entrance doorway silver capital',x,3.38,5.36,.72,.18,.66,whiteTrim);
    [.60,.75,.92].forEach((w,i)=>box('Entrance doorway white stepped corbel',x,3.54+i*.14,5.36,w,.14,.66,whiteTrim));
    K.blocker(x,5.36,.78,.78,.6,3.5);
  }
  scallop('Entrance doorway scalloped white beam',39,5.37,2.74,3.64,.24,whiteTrim,.30);
  // The scalloped valance runs on from the pillars to the side walls.
  for(const s of [-1,1])for(let i=0;i<3;i++)scallop('Entrance hall scalloped white valance',39+s*(1.77+2.343*(i+.5)),5.37,2.343,3.64,.24,whiteTrim,.30);
  box('Entrance doorway fluorescent tube',39,3.37,5.49,1.22,.075,.08,whiteTrim);
  // Preserve the photographed paintings and inscription using UV regions of the
  // unchanged original, rather than inventing sacred images or lettering.
  const doorTexture=new THREE.TextureLoader().load('./assets/temple-doorway.jpg');
  doorTexture.colorSpace=THREE.SRGBColorSpace;
  function doorPhoto(n,x,y,z,w,h,rect,glow=.9){
    const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
    const [u0,v0,u1,v1]=rect;
    for(let i=0;i<uv.count;i++)uv.setXY(i,u0+uv.getX(i)*(u1-u0),1-v1+uv.getY(i)*(v1-v0));
    // The source photograph is underexposed: the painted panels rendered at 24,32,33 beside a white
    // wall at 187,194,186, where 15.15.51 has them at half the wall's value (54,59,63 / 112,111,104).
    const material=new THREE.MeshStandardMaterial({map:doorTexture,roughness:.9}); // no self-light: the game turns any emissive material into a plain white glow, and the doorway became a bright blank
    const o=mesh(n,geo,material,x,y,z);o.rotation.y=Math.PI;return o;
  }
  // Rectify the four photographed frames with a projective UV map. Source
  // photographs remain unchanged; subdivision preserves the perspective warp.
  // 15.14.30 / 15.15.11 / 15.15.51: the frames hang a hand above the marble dado and end a little
  // below the door head (measured on 15.15.51 against the 2.48 m surround: about 1.35 m tall, top
  // about 0.2 m under the opening's head; they were 2 m); the outer pair (Ganesh, Hanuman) is about 1.3 times
  // as wide as the inner pair, which starts some 0.4 m beyond a notched white pilaster at the
  // door surround, with about 0.4 m of wall between frames.
  function deityPhoto(name,x,url,corners,w,h=1.35){
    const yc=1.22+h/2; // bottom 7 cm above the dado; top 0.25 m under the door head, as in 15.15.51
    const tex=new THREE.TextureLoader().load('./assets/'+url);tex.colorSpace=THREE.SRGBColorSpace;
    const q=corners.map(([u,v])=>[u/1824,v/1368]);
    const [a,b,c,d]=q,dx1=b[0]-c[0],dx2=d[0]-c[0],dx3=a[0]-b[0]+c[0]-d[0];
    const dy1=b[1]-c[1],dy2=d[1]-c[1],dy3=a[1]-b[1]+c[1]-d[1];
    const det=dx1*dy2-dx2*dy1,hg=(dx3*dy2-dx2*dy3)/det,hh=(dx1*dy3-dx3*dy1)/det;
    const geo=new THREE.PlaneGeometry(w-.11,h-.11,16,20),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=1-uv.getY(i),den=hg*u+hh*v+1;
      uv.setXY(i,((b[0]-a[0]+hg*b[0])*u+(d[0]-a[0]+hh*d[0])*v+a[0])/den,
        1-((b[1]-a[1]+hg*b[1])*u+(d[1]-a[1]+hh*d[1])*v+a[1])/den);
    }
    const o=mesh(name,geo,new THREE.MeshStandardMaterial({map:tex,roughness:.92}),x,yc,5.82);o.rotation.y=Math.PI;
    box(name+' timber frame',x,yc,5.86,w,h,.055,K.M.wood);
    o.userData.source=url;o.userData.photoCorners=corners;
  }
  // Facing into the temple, +X is the viewer's left: Ganesh, Shiva, Vishnu, Hanuman.
  // Ganesh: the lower corners stop under the caption, above the red pedestal that stood in front
  // of the frame's corner in the source photograph.
  // Sizes: inner pair 1.0 x 1.35 (portrait, width/height .72-.74 in the near-frontal 15.15.11 and in
  // 15.14.30), outer pair 1.35 square; the inner frames' door-side edges lie just behind the
  // pillars as seen in 15.15.51 (1.95 m from the axis).
  deityPhoto('Entrance Ganesh original painting',42.975,'temple-ganesh-shiva.jpg',[[283,421],[838,352],[863,902],[312,917]],1.35);
  deityPhoto('Entrance doorway left original painting',41.45,'temple-ganesh-shiva.jpg',[[991,306],[1515,269],[1550,966],[1037,985]],1.0);
  deityPhoto('Entrance doorway right original painting',36.55,'temple-vishnu.jpg',[[333,54],[1085,100],[1104,1061],[365,1113]],1.0);
  deityPhoto('Entrance Hanuman original painting',35.025,'temple-hanuman.jpg',[[459,3],[1549,179],[1598,1116],[469,1283]],1.35);
  // 15.16.13 / 15.14.30: white pilaster with projecting blocks between the surround and the first
  // painting on each side; the marble dado returns round its foot.
  for(const s of [-1,1]){
    box('Entrance rear wall notched pilaster',39+s*1.37,2.125,5.89,.26,2.55,.18,whiteTrim);
    for(const y of [1.55,2.30,3.05])box('Entrance rear wall pilaster block',39+s*1.56,y,5.89,.12,.35,.18,whiteTrim);
    box('Entrance rear wall pilaster marble foot',39+s*1.43,1.0,5.875,.40,.30,.20,doorPlinth);}
  doorPhoto('Entrance doorway original inscription',39,3.19,5.738,2.40,.70,[.306,.133,.690,.283],.2); // the header reads darker than the side panels (27,30,30 against 54,59,63)
  // The painted blue marbling and red drapes of the surround, from the same photograph.
  doorPhoto('Entrance doorway original painted left surround',39.95,1.81,5.745,.58,1.92,[.2975,.27,.395,.70]);
  doorPhoto('Entrance doorway original painted right surround',38.05,1.81,5.745,.58,1.92,[.6175,.27,.705,.70]);
  const flowers=[];
  for(let i=0;i<=45;i++){
    const t=i/45,x=38.47+1.06*t,y=2.80-.45*Math.sin(t*Math.PI);
    flowers.push([x,y,5.60,.042,.045,.043]);
  }
  instances('Entrance doorway flower garland',new THREE.SphereGeometry(1,6,4),mat('#d1ad49'),flowers);

  steps('Courtyard descending stair',39,6.92,2.5,1.56,.1,.20,'-z',2);
  floor('Courtyard exit landing',39,7.9,2.5,.45,.1,stoneFloor);
  // temple-entrance.jpg: the two piers at the gate stand directly under the blue arch piers, with a
  // further pier either side; the gate bay is as narrow as its neighbours.
  const colX=[32,34.9,37.5,40.5,43.1,46];
  for(const x of colX){
    box('Entrance square white pier',x,2.11,-1.42,.48,3.02,.48,white,true);
    box('Entrance pier stone foot',x,(entranceLow+1.30)/2,-1.42,.53,1.30-entranceLow,.54,stoneFloor);
    box('Entrance pier white capital',x,3.49,-1.42,.80,.25,.70,whiteTrim);
    if(x===32||x===46)blueColumn('Entrance upper pale blue pier',x,-1.42,4.08,2.25);
  }
  // White pierced scroll brackets in the upper corners of each front opening.
  const bracketShape=new THREE.Shape();
  bracketShape.moveTo(0,0);bracketShape.lineTo(.36,0);bracketShape.bezierCurveTo(.36,-.09,.20,-.07,.15,-.19);
  bracketShape.bezierCurveTo(.11,-.28,.13,-.36,.05,-.42);bracketShape.lineTo(0,-.42);bracketShape.closePath();
  const eye=new THREE.Path();eye.absarc(.10,-.11,.04,0,Math.PI*2,true);bracketShape.holes.push(eye);
  const bracketGeometry=new THREE.ExtrudeGeometry(bracketShape,{depth:.07,bevelEnabled:false,curveSegments:8});
  const brackets=[];
  colX.forEach((x,i)=>{for(const side of [-1,1]){if(!((i===1&&side>0)||(i===2&&side<0)||(i===3&&side>0)||(i===4&&side<0)))continue; // only in the two bays beside the gate
    brackets.push([x+side*.24,2.87,-1.47,side,1,1]);}});
  instances('Entrance white scroll brackets',bracketGeometry,whiteTrim,brackets);
  // The ledge and soffit carry these rear piers. The east corbels stop beside
  // the gallery stair instead of projecting through the handrail and treads.
  for(const [x,z] of [[32.6,4.25],[44.90,5.03]])carvedColumn('Rear carved column',x,z,EP,3.886-EP-.035,.87);
  box('Front flat ground lintel',39,3.59,-1.39,14.5,.24,.38,whiteTrim);
  box('Front flat upper lintel',39,6.38,-1.39,14.5,.24,.35,whiteTrim);
  // Perimeter mouldings, not a solid slab across the stairwell.
  for(const z of [-2.03,6.15])box('First storey cornice',39,3.76,z,18.35,.24,.20,whiteTrim);
  box('First storey side cornice',48.06,3.76,2.05,.20,.24,8.4,whiteTrim);
  // West side: only along the portico's west wall (it hung in the air in front of the road frontage).
  box('First storey side cornice',29.94,3.76,4.025,.20,.24,4.45,whiteTrim);
  // The family identifies the inner-building photos as views from this gallery.
  // Open its courtyard side and leave a real stairwell in the upper floor.
  const galleryFront=-1.92,galleryBack=6.08,wellLeft=45.435,wellRight=46.955;
  const wellCenter=(wellLeft+wellRight)/2,wellWidth=wellRight-wellLeft;
  const galleryStairStart=1.06,galleryStairEnd=5.92;
  floor('Upper gallery main floor',(30.175+wellLeft)/2,2.08,wellLeft-30.175,8.0,4.08,oxideFloor);
  floor('Upper gallery stair-side strip',47.39,2.08,.87,8.0,4.08,oxideFloor);
  // 15.15.51: from the entrance hall the gallery slab reads as a whitewashed ceiling.
  const galleryDeckFinish=[white,white,oxideFloor,white,white,white]; // +Y tile; plaster edges and underside.
  floor('Upper gallery front bridge',wellCenter,(galleryFront+galleryStairStart)/2,wellWidth,galleryStairStart-galleryFront,4.08,galleryDeckFinish);
  floor('Upper gallery stair landing',wellCenter,(galleryStairEnd+galleryBack)/2,wellWidth,galleryBack-galleryStairEnd,4.08,galleryDeckFinish);
  box('Entrance hall whitewashed ceiling under gallery',37.79,3.892,2.08,15.23,.012,8.0,white);
  box('Entrance hall whitewashed ceiling under gallery',47.39,3.892,2.08,.87,.012,8.0,white);
  // The stair's solid flank and risers are whitewashed masonry like the hall around them (15.13.51: an
  // all-white hall); in the default dark riser stone the flank was a 3.5 m olive triangle on the white wall.
  const galleryTread=mat('#ada99b',.93,{map:K.M.plaster.map});
  steps('Temple gallery access stair',wellCenter,(galleryStairStart+galleryStairEnd)/2,wellWidth,galleryStairEnd-galleryStairStart,entranceLow,4.08,'z',22,galleryTread,white);
  // Rails stay inside the stair well and stop at the landing, clear of the
  // gallery slab and the upper stairwell guard.
  for(const x of [45.50,46.86]){K.beam(g,'Gallery stair timber handrail',[x,entranceLow+.98,1.06],[x,5.01,5.80],.065,K.M.wood);
    box('Gallery stair handrail newel post',x,entranceLow+.51,1.06,.09,1.02,.09,K.M.wood);box('Gallery stair handrail newel post',x,4.56,5.80,.09,.96,.09,K.M.wood);}
  K.railing(g,'Upper stairwell guard',45.33,1.25,45.33,5.35,4.08,.94,paleBlue);
  // Courtyard-facing balcony in 15.02.27 / 15.03.51, distinct from the street facade.
  box('Courtyard gallery red balcony base',41.65,4.16,6.13,12.1,.16,.27,red);
  box('Courtyard gallery red balcony coping',41.65,5.04,6.13,12.1,.16,.27,red);
  const courtLace=[];
  for(let i=0;i<=7;i++)box('Courtyard gallery red balcony pier',35.60+i*12.1/7,4.60,6.13,.17,1.0,.25,red);
  for(let i=0;i<7;i++)courtLace.push([35.60+(i+.5)*12.1/7,4.60,6.14,.80,.77,1]);
  instances('Courtyard gallery white floral lattice',openworkGeometry(),whiteTrim,courtLace);
  K.blocker(41.65,6.13,12.1,.26,4.08,5.12);
  // 15.10.34 / 15.02.27: west of the balcony the upper storey is a plain wall flush over the
  // stair-door wall, with its blue windows in that face and a red string course at floor level.
  box('Courtyard gallery left white upper wall',33.0,5.37,7.45,5.7,2.46,.3,white,true);
  box('Courtyard gallery red string course',33.0,4.16,7.61,5.7,.16,.04,red);
  floor('Upper stair block floor',33.0,6.76,5.7,1.37,4.08,oxideFloor);
  for(const x of [31.4,33.25,35.0]){
    box('Courtyard upper blue window frame',x,5.45,7.61,1.12,1.65,.14,blue);
    box('Courtyard upper window dark recess',x,5.45,7.70,.94,1.47,.04,dark);
    for(let y=4.78;y<6.15;y+=.15)box('Courtyard upper horizontal window grille',x,y,7.75,.94,.025,.025,whiteTrim);
    for(const dx of [-.52,.52]){
      const leaf=box('Courtyard upper open timber shutter',x+dx,5.45,7.94,.065,1.59,.55,K.M.wood);leaf.rotation.y=dx<0?-.22:.22;
    }
  }
  // Dark upper rooms and diamond transoms behind the shaded balcony.
  for(const [a,b] of [[35.75,41.16],[42.44,44.35]])box('Courtyard gallery shaded upper back',(a+b)/2,5.36,3.7,b-a,2.40,.18,oldStone,true);
  box('Gallery hall doorway header',41.8,6.40,3.7,1.28,.32,.18,oldStone,true);
  for(const x of [37.8]){
    box('Courtyard gallery upper timber doorway',x,5.22,3.83,1.28,2.12,.11,K.M.wood);
    box('Courtyard gallery upper doorway shadow',x,5.02,3.91,1.08,1.55,.035,dark);
    for(let j=0;j<6;j++)for(const sign of [-1,1])K.beam(g,'Courtyard upper doorway diamond transom',[x-.45+j*.18,5.68,3.96],[x-.45+j*.18+sign*.24,6.10,3.96],.034,whiteTrim);
  }

  for(const x of [30.48,47.53])box('Upper courtyard gallery end post',x,5.19,6.04,.23,2.22,.24,white,true);
  box('Upper courtyard gallery lintel',39,6.32,6.04,17.65,.24,.29,K.M.wood);

  // 15.19.41: red-framed floral balcony, pale-blue scalloped opening,
  // weathered flat canopy and open metal gates. The gabled building is adjacent.
  // The photographed screens are mostly solid white, pierced by mirrored
  // paisleys, leaves and a central rosette; holes are real alpha cut-outs.
  const entranceLace=whiteTrim.clone();entranceLace.side=THREE.DoubleSide;entranceLace.alphaTest=.5;
  entranceLace.map=(()=>{
    if(typeof document==='undefined')return null;
    const W=512,H=236,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    x.fillStyle='#f2efe6';x.fillRect(0,0,W,H);
    for(let i=0;i<260;i++){x.fillStyle=`rgba(70,74,62,${.02+rand()*.07})`;x.fillRect(rand()*W,rand()*H,1+rand()*3,2+rand()*14);}
    x.globalCompositeOperation='destination-out';x.fillStyle='#000';
    const drop=(px,py,len,wid,ang,curl=0)=>{x.save();x.translate(px,py);x.rotate(ang);x.beginPath();
      x.moveTo(0,-len/2);x.bezierCurveTo(wid*(1+curl),-len/4,wid,len/3,0,len/2);x.bezierCurveTo(-wid,len/3,-wid*(1-curl),-len/4,0,-len/2);x.fill();x.restore();};
    const cx=W/2,cy=H/2;
    for(let i=0;i<8;i++){const a=i*Math.PI/4;drop(cx+Math.cos(a)*27,cy+Math.sin(a)*27,30,9,a+Math.PI/2);}
    for(const sx of [-1,1])for(const sy of [-1,1]){
      drop(cx+sx*78,cy+sy*42,62,15,sx*sy*1.05,.5);
      drop(cx+sx*132,cy+sy*62,44,11,-sx*sy*.55,.4);
      drop(cx+sx*176,cy+sy*30,52,12,sx*sy*.35,.5);
      drop(cx+sx*210,cy+sy*72,26,8,sx*sy*.9);
      drop(cx+sx*104,cy+sy*84,24,7,sx*sy*1.4);
      x.beginPath();x.arc(cx+sx*148,cy+sy*14,7,0,Math.PI*2);x.fill();
      x.beginPath();x.arc(cx+sx*60,cy+sy*88,6,0,Math.PI*2);x.fill();
    }
    for(const sx of [-1,1]){drop(cx+sx*222,cy,36,10,0);drop(cx+sx*46,cy,22,7,Math.PI/2);}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
  })();
  const screenGeometry=new THREE.PlaneGeometry(1.86,.86);
  const entryPanels=[];
  for(const [a,b] of [[30.3,37.6],[40.4,47.7]]){
    const count=Math.round((b-a)/1.8),step=(b-a)/count;
    box('Entrance balcony red base',(a+b)/2,4.12,-1.88,b-a,.20,.40,red);
    box('Entrance balcony red coping',(a+b)/2,5.11,-1.88,b-a+.12,.15,.36,red);
    for(let i=0;i<=count;i++)box('Entrance balcony red post',a+i*step,4.62,-1.88,.16,1.02,.25,red);
    for(let i=0;i<count;i++)entryPanels.push([a+(i+.5)*step,4.62,-1.91,(step-.18)/1.86,.96,1]);
    K.blocker((a+b)/2,-1.88,b-a,.3,4.08,5.20);
  }
  instances('Entrance balcony white pierced screens',screenGeometry,entranceLace,entryPanels);
  box('Entrance central balcony low wall',39,4.44,-1.72,2.8,.7,.19,white);
  K.blocker(39,-1.72,2.8,.19,4.08,4.79);
  for(const x of [37.48,40.52])box('Entrance upper blue arch pier',x,5.30,-1.66,.35,2.44,.40,paleBlue,true);
  const arch=new THREE.Shape();
  arch.moveTo(-1.7,7.61);arch.lineTo(1.7,7.61);arch.lineTo(1.7,5.60);
  arch.lineTo(1.36,5.60);arch.quadraticCurveTo(1.50,6.18,1.04,6.24);
  arch.quadraticCurveTo(1.02,6.83,.60,6.59);arch.quadraticCurveTo(.48,7.12,0,7.20);
  arch.quadraticCurveTo(-.48,7.12,-.60,6.59);arch.quadraticCurveTo(-1.02,6.83,-1.04,6.24);
  arch.quadraticCurveTo(-1.50,6.18,-1.36,5.60);arch.lineTo(-1.7,5.60);arch.closePath();
  const entranceArch=mesh('Entrance upper blue scalloped arch',new THREE.ExtrudeGeometry(arch,{depth:.30,bevelEnabled:false,curveSegments:12}),paleBlue,39,4.08*(1-.72),-1.80);entranceArch.scale.y=.72;
  // 15.21.47: the upper storey is enclosed behind its shallow front balcony.
  // Its courtyard-facing gallery remains usable for the three interior views.
  const upperRoomWall=mat('#807c70'),upperTimber=mat('#413e36');
  const upperInside=K.M.plaster.clone();upperInside.color.set('#dcd8c7');
  const upperRoomFinish=[upperInside,upperInside,upperInside,upperInside,upperInside,upperRoomWall];
  // 15.12.22: the central bay is open from the balcony back into the hall, round a stair
  // well; only the side bays are walled.
  // 15.12.42: daylight falls through the barred windows in the enclosed wing.
  const hallWindows=[42.7,45.0],windowSill=4.64,windowHead=6.16,windowHalf=.51;
  const upperWall=(a,b,y0,y1)=>box('Entrance upper enclosed room wall',(a+b)/2,(y0+y1)/2,-.22,b-a,y1-y0,.24,upperRoomFinish);
  upperWall(40.7,47.78,4.08,windowSill);
  upperWall(40.7,47.78,windowHead,6.50);
  let wallStart=40.7;
  for(const x of hallWindows){upperWall(wallStart,x-windowHalf,windowSill,windowHead);wallStart=x+windowHalf;}
  upperWall(wallStart,47.78,windowSill,windowHead);
  K.blocker(44.24,-.22,7.08,.24,4.08,6.50);
  box('Entrance upper wall lower band',44.24,4.30,-.36,7.08,.44,.06,white);
  for(const x of hallWindows){
    for(const dx of [-.54,.54])box('Entrance upper timber window frame',x+dx,5.40,-.35,.085,1.62,.11,upperTimber);
    for(const y of [windowSill,windowHead])box('Entrance upper timber window frame',x,y,-.35,.995,.075,.11,upperTimber);
  }
  // 15.12.42: upper entrance hall, looking along blue windows past rows
  // of folding chairs and narrow tables. Arrangement is inferred in this wing.
  const galleryChair=mat('#287d91',.48,{metalness:.22}),galleryTable=mat('#96988d',.35);
  const upperConcrete=K.M.plaster.clone();upperConcrete.color.set('#8c8b81');upperConcrete.roughness=.86;
  floor('Upper hall worn gray concrete floor',37.8,1.65,15.2,3.48,4.09,upperConcrete,.01);
  const backShape=new THREE.Shape();backShape.moveTo(-.23,-.18);backShape.lineTo(.23,-.18);backShape.lineTo(.23,.08);backShape.quadraticCurveTo(.23,.20,.11,.20);backShape.lineTo(-.11,.20);backShape.quadraticCurveTo(-.23,.20,-.23,.08);backShape.closePath();
  const chairBackGeometry=new THREE.ExtrudeGeometry(backShape,{depth:.022,bevelEnabled:true,bevelSize:.012,bevelThickness:.007,bevelSegments:2,steps:1});
  box('Upper hall red interior wall skirt',44.2,4.35,-.088,7,.54,.026,red);
  for(const x of hallWindows){
    for(const dx of [-.55,.55])box('Upper hall blue inner window jamb',x+dx,5.40,-.06,.09,1.65,.11,blue);
    for(const y of [windowSill,windowHead])box('Upper hall blue inner window rail',x,y,-.055,1.19,.09,.13,blue);
    const bars=[];
    for(let y=4.76;y<windowHead-.05;y+=.16)bars.push([x,y,-.11,1.035,.022,.025]);
    instances('Upper hall white horizontal window bars',new THREE.BoxGeometry(1,1,1),whiteTrim,bars);
  }
  for(const x of [31.8,34.2,36.6,39,41.4,43.8]){
    box('Upper hall square plaster column',x,5.32,2.08,.35,2.48,.35,upperInside,true);
    box('Upper hall square column red foot',x,4.42,2.08,.37,.68,.37,red);
    const crossBeam=box('Upper hall white transverse beam',x,6.34,1.65,.36,.28,3.5,upperInside);K.roofs.push(crossBeam);
  }
  const upperCeiling=box('Upper hall flat plaster ceiling',37.8,6.53,1.62,15.2,.12,3.55,upperInside);K.roofs.push(upperCeiling);
  // Tubular crossed legs and curved metal back distinguish folding chairs
  // from the plastic stacks in the downstairs hall.
  for(let i=0;i<17;i++){
    const x=32.0+i*.67,z=1.61;if(x<36||(x>36.9&&x<41))continue; // Clear walkway behind the stair well; the corner block's upper front stands west of x 36.
    box('Upper hall folding chair seat',x,4.53,z,.49,.045,.43,galleryChair);
    const back=mesh('Upper hall folding chair rounded blue back',chairBackGeometry,galleryChair,x,4.84,z+.23);back.rotation.x=-.12;
    for(const dx of [-.225,.225]){
      K.beam(g,'Upper hall folding chair crossed leg',[x+dx,4.1,z-.30],[x+dx,4.61,z+.20],.023,galleryChair);
      K.beam(g,'Upper hall folding chair back leg',[x+dx,4.1,z+.32],[x+dx,5.04,z+.19],.023,galleryChair);
    }
    K.blocker(x,z,.53,.62,4.08,5.07);
  }
  for(const x of [43.0]){
    box('Upper hall narrow folding tabletop',x,4.81,.88,2.38,.045,.48,galleryTable);
    for(const dx of [-.82,.82]){
      K.beam(g,'Upper hall table folding leg',[x+dx-.20,4.1,.63],[x+dx+.20,4.79,1.08],.027,dark);
      K.beam(g,'Upper hall table crossed leg',[x+dx+.20,4.1,.63],[x+dx-.20,4.79,1.08],.027,dark);
    }
    K.blocker(x,.88,2.38,.48,4.08,4.84);
  }
  box('Upper hall low inner roof white base',38.8,4.43,2.94,4.65,.70,1.35,upperInside,true);
  const hallRoofTile=K.M.tile.clone();hallRoofTile.color.set('#bc7951');
  K.hipRoof(g,'Upper hall photographed small tiled roof',38.8,2.94,5.1,1.65,4.80,.65,hallRoofTile);
  for(const x of [33.8,37.8,42.0]){
    cyl('Upper hall fan suspension',x,6.16,1.25,.015,.015,.44,dark,8);
    cyl('Upper hall ceiling fan motor',x,5.92,1.25,.11,.11,.08,dark,12);
    for(let j=0;j<3;j++){
      const a=j*Math.PI*2/3,b=box('Upper hall ceiling fan blade',x+.29*Math.cos(a),5.92,1.25+.29*Math.sin(a),.48,.022,.09,dark);b.rotation.y=-a;
    }
    box('Upper hall tube light',x,6.18,.03,1.25,.055,.065,whiteTrim);
  }
  // Diamond transoms are genuinely open, leaving the interior visible below.
  const diamonds=[];
  // User's note (temple-entrance.jpg): the gate bay has no transom or brackets; it is open up to the slab.
  for(const [a,b] of [[35.14,37.26],[40.74,42.86]]){
    box('Entrance white transom lower rail',(a+b)/2,2.93,-1.43,b-a,.12,.20,whiteTrim);
    for(let x=a+.12;x<b-.12;x+=.30)for(const sign of [-1,1])diamonds.push([x,3.22,-1.43,.043,.64,.045,0,0,sign*.50]);
  }
  instances('Entrance white diamond transoms',new THREE.BoxGeometry(1,1,1),whiteTrim,diamonds);
  const flatCanopy=box('Entrance weathered flat canopy',39,6.62,.2,18.5,.24,5.0,K.M.plaster);K.roofs.push(flatCanopy);
  box('Entrance flat canopy dark fascia',39,6.61,-2.27,18.7,.29,.16,oldStone);
  const leftGalleryRoof=box('Courtyard left flat upper roof',32.8,6.62,5.04,5.9,.24,5.44,white);K.roofs.push(leftGalleryRoof);
  const galleryRoof=new THREE.Group();galleryRoof.name='Courtyard gallery sloping corrugated roof';g.add(galleryRoof);K.roofs.push(galleryRoof);
  // One closed sheet retains the pitch and ribs without overlapping coplanar strips.
  const sheetCenter=41.98,sheetFront=2.55,sheetRun=4.49,sheetRise=7.02,sheetFall=.69;
  const roofRib=x=>.018*Math.cos(2*Math.PI*(x-sheetCenter+.08)/.16);
  const sheetHeight=(x,z)=>sheetRise-sheetFall*(z-sheetFront)/sheetRun+roofRib(x);
  const gallerySheet=new THREE.BoxGeometry(12.805,.035,sheetRun,320,1,1);
  const sheetPosition=gallerySheet.attributes.position;
  for(let i=0;i<sheetPosition.count;i++){
    const x=sheetPosition.getX(i)+sheetCenter,z=sheetPosition.getZ(i)+sheetFront+sheetRun/2;
    sheetPosition.setY(i,sheetPosition.getY(i)+sheetHeight(x,z)-sheetRise);
  }
  gallerySheet.computeVertexNormals();
  const galleryZinc=mat('#606058',.88,{map:K.M.plaster.map,metalness:.14});
  mesh('Courtyard gallery dark corrugated sheet',gallerySheet,galleryZinc,sheetCenter,sheetRise,sheetFront+sheetRun/2,galleryRoof);
  for(const x of [36,38.4,40.8,43.2,45.6,48]){
    const rafterHeight=z=>sheetHeight(x,z)-.084;
    K.beam(galleryRoof,'Courtyard gallery exposed timber rafter',[x,rafterHeight(sheetFront),sheetFront],[x,rafterHeight(7.16),7.16],.09,K.M.wood,.14);
    K.beam(g,'Courtyard gallery slender timber support',[x,4.08,6.02],[x,6.41,6.02],.065,K.M.wood);
  }

  for(const z of [-1.7,.2,2.1,4,5.9])box('Entrance exposed canopy beam',39,6.39,z,17.8,.21,.18,z>0&&z<3?upperInside:K.M.wood);
  box('Entrance balcony projecting white slab',39,3.94,-1.96,18.45,.21,1.02,white);
  box('Entrance balcony red slab edge',39,4.03,-2.46,18.55,.16,.12,red);
  // The two leaves are open along the sides of the low central approach.
  const gateMetal=mat('#a5a9a4',.45,{metalness:.6});
  for(const side of [-1,1]){
    const x=39+side*1.2;
    for(let i=0;i<7;i++)box('Entrance open gate vertical bar',x,.99,-2.88+i*.17,.033,1.48,.035,gateMetal);
    for(const y of [.26,.70,1.54])box('Entrance open gate crossrail',x,y,-2.37,.045,.043,1.05,gateMetal);
    const curve=new THREE.EllipseCurve(0,0,.52,.28,0,Math.PI,false,0);
    const pts=curve.getPoints(20).map(p=>new THREE.Vector3(x,1.53+p.y,-2.37+p.x));
    mesh('Entrance open gate arched top',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,.026,6,false),gateMetal);
    K.blocker(x,-2.38,.06,1.1,0,1.84);
  }
  // Projecting entrance portico: the wash wall is its right-hand side (-X).
  // Both wall and basin reach the ground and meet the existing wing at the rear.
  box('Entrance wash wall',30.1,.85,-.09,.24,1.70,3.9,white,true);
  box('Entrance wash wall damp base',29.965,.20,-.09,.035,.40,3.9,oldStone);
  box('Entrance wash trough grounded base',29.66,.14,-.09,.80,.28,3.9,oldStone);
  box('Entrance wash trough',29.66,.31,-.09,.80,.06,3.9,stoneFloor);
  for(const z of [1.21,.41,-.39,-1.19]){
    K.beam(g,'Entrance wash tap spout',[29.96,1.04,z],[29.72,1.04,z],.035,gateMetal);
    box('Entrance wash tap handle',29.85,1.073,z,.03,.026,.15,gateMetal); // sits on the spout; it hovered 5 cm above it
  }
  box('Entrance projecting corner white pier',30.1,2.13,-1.82,.37,3.06,.37,white,true);
  box('Entrance projecting corner stone foot',30.1,.86,-1.82,.45,.52,.45,stoneFloor);
  box('Entrance projecting side slab',30.07,3.94,-.1,.60,.21,4.25,white);
  blueColumn('Entrance projecting upper side pier',30.1,-1.82,4.08,2.25);
  box('Entrance projecting balcony side base',30.1,4.12,-.68,.26,.20,2.4,red);
  box('Entrance projecting balcony side coping',30.1,5.11,-.68,.26,.15,2.4,red);
  for(const z of [-1.88,-.68,.52])box('Entrance projecting balcony side post',30.1,4.62,z,.23,1.02,.16,red);
  const sideLace=instances('Entrance projecting side pierced screens',screenGeometry,entranceLace,
    [[30.1,4.62,-1.28,.56,.96,1,0,Math.PI/2,0],[30.1,4.62,-.08,.56,.96,1,0,Math.PI/2,0]]);
  K.blocker(30.1,-.68,.26,2.4,4.08,5.20);
  // 15.12.22: pierced balustrades with red posts and coping round the stair well in the
  // open central bay, and the temple's blue name board on its far side.
  {const y0=4.09,top=5.08,wellScreens=[];
   for(const x of [37.5,40.4]){
     box('Upper stair well red coping',x,top,-.7,.2,.1,2.0,red);
     K.blocker(x,-.7,.2,2.0,y0,top+.05);
     for(const z of [-1.7,-.7,.3])box('Upper stair well red post',x,(y0+top)/2,z,.2,top-y0,.2,red);
     for(const z of [-1.2,-.2])wellScreens.push([x,4.55,z,.44,.82,1,0,Math.PI/2,0]);}
   box('Upper stair well red coping',38.95,top,.3,3.1,.1,.2,red);K.blocker(38.95,.3,3.1,.2,y0,top+.05);
   for(const x of [38.23,39.67])wellScreens.push([x,4.55,.3,.66,.82,1,0,0,0]);
   instances('Upper stair well white pierced screens',screenGeometry,entranceLace,wellScreens);
   const boardX=38.95,boardY=5.56,boardZ=.327,boardW=3.38,boardH=.82;
   const boardBack=mat('#777a72',.78,{metalness:.14,map:K.M.plaster.map});
   const boardFrame=mat('#9b9b90',.77,{metalness:.19});
   box('Temple name board box',boardX,boardY,boardZ,boardW,boardH,.086,boardBack);
   box('Temple name board blue face',boardX,boardY,boardZ-.045,boardW-.026,boardH-.026,.012,mat('#2a45a8'));
   for(const y of [boardY-boardH/2+.011,boardY+boardH/2-.011])
     box('Temple name board white edge',boardX,y,boardZ-.046,boardW,.022,.016,whiteTrim);
   for(const x of [boardX-boardW/2+.011,boardX+boardW/2-.011])
     box('Temple name board white edge',x,boardY,boardZ-.046,.022,boardH-.044,.016,whiteTrim);
   for(const x of [37.51,40.39]){
     box('Temple name board mounting foot',x,5.135,.327,.12,.010,.12,boardFrame);
     box('Temple name board mounting angle',x,5.22,.369,.06,.17,.030,boardFrame);
   }
   // 15.12.22: white Kannada lettering on the road-side face (the donor line is left off).
   const lettering=canvasMap(1024,(c,S)=>{
     c.fillStyle='#2a45a8';c.fillRect(0,0,S,S);c.fillStyle='#f2f2ee';c.textAlign='center';c.textBaseline='middle';
     // The square canvas spans a 3.3 x 0.76 m face: squeeze x so the glyphs keep their shape.
     const k=.76/3.3,W=S/k;c.scale(k,1);
     const font=px=>`bold ${px}px "Noto Sans Kannada","Nirmala UI","Tunga","Kannada Sangam MN",sans-serif`;
     c.font=font(96);c.fillText('॥ ಶ್ರೀ ಶಂಕರನಾರಾಯಣ ಪ್ರಸನ್ನ ॥',W/2,S*.13);
     c.font=font(360);c.fillText('ಶ್ರೀ ಶಂಕರನಾರಾಯಣ ದೇವಸ್ಥಾನ',W/2,S*.46,W*.94);
     c.font=font(120);c.fillText('ಶ್ರೀ ಕ್ಷೇತ್ರ, ಶಂಕರನಾರಾಯಣ, ಕುಂದಾಪುರ ತಾ॥',W/2,S*.8);
   });
   if(lettering){lettering.wrapS=lettering.wrapT=THREE.ClampToEdgeWrapping;
     const face=mesh('Temple name board lettering',new THREE.PlaneGeometry(3.3,.76),mat('#ffffff',.8,{map:lettering}),boardX,boardY,boardZ-.052);face.rotation.y=Math.PI;}}

  // 15.01.44–15.05.48: a rectangular, open-air circuit, with distinct shrine
  // bays on raised verandas. Extend the inferred rear court to leave a real
  // passage behind the older inner building; the entrance alignment is fixed.
  const agedWhite=white.clone();agedWhite.map=canvasMap(512,(c,s)=>{
    c.fillStyle='#e1e0d6';c.fillRect(0,0,s,s);
    for(let i=0;i<1600;i++){const x=rand()*s,y=rand()*s;c.fillStyle=`rgba(42,52,37,${.015+rand()*.15})`;c.fillRect(x,y,1+rand()*5,3+rand()*27);}
  });agedWhite.color.set('#ffffff');
  const outlinedPlinth=white.clone();outlinedPlinth.map=canvasMap(512,(c,s)=>{
    c.fillStyle='#ddd9cd';c.fillRect(0,0,s,s);c.strokeStyle='#a0584e';c.lineWidth=6;
    for(let row=0;row<4;row++)for(let col=-1;col<5;col++)c.strokeRect(col*128+(row%2)*64,128*row,128,128);
    for(let i=0;i<600;i++){c.fillStyle=`rgba(42,56,35,${rand()*.16})`;c.fillRect(rand()*s,rand()*s,2+rand()*8,2+rand()*17);}
  },1.15,1.15);outlinedPlinth.color.set('#ffffff');
  // 15.01.44–15.03.38: pale grey granite slabs, about 0.5–1 m by 0.4–0.5 m,
  // laid in running rows across the courtyard with thin dark joints, a faint
  // warm cast and soft grey-green weathering; not a regular tile grid.
  const flagstones=mat('#b4afa7',.9); // 15.03.47 / 15.12.56 / 15.05.42 / 15.04.55: grey-brown granite, well below the walls
  flagstones.map=canvasMap(1024,(c,s)=>{
    c.fillStyle='#5d5a53';c.fillRect(0,0,s,s);
    let y=0;
    while(y<s){const h=Math.min(s-y,58+rand()*20);let x=-rand()*120;
      // 15.03.33 / 15.04.55 / 15.11.08: weathered grey-brown granite, darker than fresh stone.
      while(x<s){const w=78+rand()*72,v=140+rand()*30|0,t=rand()*8-3|0;
        for(const ox of [0,s])if(x+ox<s+160){c.fillStyle=`rgb(${v+t+10},${v+t+3},${v-9})`;c.fillRect(x+ox+1.2,y+1.2,w-2.4,h-2.4);}
        for(let k=0;k<4;k++){c.fillStyle=`rgba(${rand()<.3?80:60},${rand()<.3?88:66},62,${.04+rand()*.09})`;c.beginPath();c.ellipse(x+rand()*w,y+rand()*h,4+rand()*18,3+rand()*9,rand()*3,0,Math.PI*2);c.fill();}
        c.fillStyle='rgba(245,242,230,.12)';c.fillRect(x+4,y+3,w-8,2);
        c.fillStyle='rgba(60,60,52,.10)';c.fillRect(x+3,y+h-5,w-6,3);
        x+=w;}
      y+=h;}
    for(let i=0;i<70;i++){c.fillStyle=`rgba(52,58,48,${.03+rand()*.06})`;c.beginPath();c.ellipse(rand()*s,rand()*s,20+rand()*70,10+rand()*40,rand()*3,0,Math.PI*2);c.fill();}
  },.3,.3);
  // User confirmed wider side passages and a more distant rear range (27 Sep).
  // East receives +4 m in the placement pass below, previously +1.5 m.
  floor('Courtyard large stone paving',38.25,25.85,31,39.5,.1,flagstones);
  // Each entry is a continuous veranda section. The broad shaded front hall
  // remains on photo-right; the other stretches have slimmer flat-roof walks.
  const verandaRuns=[
    // 15.04.55: no access stair in front of the blue box at z 27.2; the plinth runs on.
    {side:1,wall:53.86,edge:51.05,a:6.4,b:45.4,stairs:[16.2,21.4,40.6]},
    {side:-1,wall:24.14,edge:28.45,a:6.4,b:16.2,stairs:[12],round:true},
    // User's note: the west veranda's court edge lines up with the covered hall's platform (x 24.2).
    {side:-1,wall:22.64,edge:24.2,a:16.2,b:45.4,stairs:[38.9],wallA:19.9},
  ];
  for(const r of verandaRuns){
    const xc=(r.wall+r.edge)/2,zc=(r.a+r.b)/2,d=r.b-r.a,w=Math.abs(r.wall-r.edge);
    if(r.side>0){
      // The small shrine stairs are recessed into the raised veranda.
      // Split both the visible slab and walkable surface around their slots.
      let start=r.a;
      for(const z of [16.2,21.4]){
        floor('Outer circuit raised red veranda',xc,(start+z-.72)/2,w,z-.72-start,.6,oxideFloor);
        floor('Outer shrine rear threshold',(52.45+r.wall)/2,z,r.wall-52.45,1.44,.6,oxideFloor);
        for(const side of [-1,1])box('Outer shrine recessed stair side riser',51.75,.35,z+side*.73,1.40,.50,.045,oldStone);
        start=z+.72;
      }
      floor('Outer circuit raised red veranda',xc,(start+r.b)/2,w,r.b-start,.6,oxideFloor);
    }else if(!r.round)floor('Outer circuit raised red veranda',xc,zc,w,d,.6,oxideFloor);
    // The west wall starts behind the covered hall's deepened stage bay (wallA).
    {const wa=r.wallA??r.a;
    if(!r.round)box('Outer circuit weathered white wall',r.wall,2.05,(wa+r.b)/2,.27,2.9,r.b-wa,agedWhite,true);
    if(!r.round)box('Outer circuit red wall skirting',r.wall-r.side*.16,.90,(wa+r.b)/2,.065,.6,r.b-wa,red);}
    // Real notches in the plinth align with steps instead of blocking them.
    const cuts=[r.a,...r.stairs.flatMap(z=>[z-.72,z+.72]),r.b];
    for(let i=0;!r.round&&i<cuts.length-1;i+=2){const lo=cuts[i],hi=cuts[i+1];
      box('Outer circuit white red-outlined plinth',r.edge,.30,(lo+hi)/2,.22,.40,hi-lo,outlinedPlinth);
      box('Outer circuit plinth white coping',r.edge,.56,(lo+hi)/2,.29,.09,hi-lo,whiteTrim);
      box('Outer circuit damp plinth foot',r.edge,.14,(lo+hi)/2,.24,.16,hi-lo,oldStone);
    }
    const count=Math.round(d/2.8);
    for(let i=0;i<=count;i++){
      const z=r.a+.2+(d-.4)*i/count;
      if(r.side>0&&[16.2,21.4].some(center=>Math.abs(z-center)<2.5))continue;
      if(r.side>0&&z>35.7&&z<43.7)continue; // Four shared piers frame the three vaulted bays below.
      if(r.side>0&&z<16)continue; // 15.01.44 / 15.02.23: only the shutter bay's own piers stand here.
      if(r.round&&z>8&&z<15)continue; // 15.02.00 / IMG_20130720_180653: the mid-span column stands at z 10.1 (added below).
      if(r.round){cyl('Right hall round red column foot',r.edge,.36,z,.19,.19,.52,red,16);cyl('Right hall round cyan column',r.edge,1.96,z,.14,.17,2.68,paleBlue,16);K.blocker(r.edge,z,.38,.38,.1,3.4);}
      else blueColumn('Outer circuit pale blue column',r.edge,z,.6,2.85);
      if(!r.round&&i%3===1)box('Outer circuit small blue donation box',r.edge,1.20,z+.28,.20,.33,.27,blue); // 15.04.59: a small box fixed to the column's side face (it floated outside the plinth)
    }
    if(r.round){const z=10.1;cyl('Right hall round red column foot',r.edge,.36,z,.19,.19,.52,red,16);cyl('Right hall round cyan column',r.edge,1.96,z,.14,.17,2.68,paleBlue,16);K.blocker(r.edge,z,.38,.38,.1,3.4);}
    if(r.side>0)for(const center of [16.2,21.4])for(const side of [-1,1])
      blueColumn('Outer shrine flanking pale blue pier',r.edge,center+side*1.25,.6,2.85);
    for(const z of r.round?[]:r.stairs){
      if(r.side>0&&[16.2,21.4].includes(z)){
        steps('Outer shrine recessed access stair',51.75,z,1.4,1.4,.1,.6,'x',3);
      }else{
        steps('Outer circuit veranda access stair',r.edge-r.side*.57,z,1.2,1.4,.1,.6,r.side<0?'-x':'x',3,oxideFloor,red); // 15.05.42: red-painted steps
        floor('Outer circuit stair landing',r.edge+r.side*.12,z,.38,1.4,.6,oxideFloor);
      }
    }
    const rg=new THREE.Group();rg.name='Outer circuit veranda roof';g.add(rg);K.roofs.push(rg);
    if(!r.round){
      // 15.02.23 / 15.01.44: the tall blue porch (z 8.3..11.7) interrupts the east veranda's roof, red
      // fascia and parapet; its own slab stands a metre higher.
      for(const [sa,sb] of r.side>0?[[r.a,8.3],[11.7,r.b]]:[[r.a,r.b]]){const sc=(sa+sb)/2,sd=sb-sa;
        K.box(rg,'Outer circuit flat white soffit',xc,3.57,sc,w+.5,.24,sd+.18,agedWhite);
        // 15.05.42 / 15.04.59: a 0.3 m red band standing clear of the soffit edge. 15.02.23: the short
        // stretch north of the blue porch has a plain white slab edge, no red band.
        if(!(r.side>0&&sb<=8.3))K.box(rg,'Outer circuit red roof fascia',r.edge-r.side*.27,3.47,sc,.19,.30,sd+.20,red);
        if(r.side>0)K.box(rg,'Outer circuit weathered terrace parapet',r.edge,4.01,sc,.22,.76,sd,agedWhite);}
      if(r.side<0){
        // 15.11.17: pierced white parapet and blue scallops above the west aisle.
        const pitch=(d-.4)/count;
        const panel=new THREE.Shape();panel.moveTo(-pitch/2+.14,-.32);panel.lineTo(pitch/2-.14,-.32);panel.lineTo(pitch/2-.14,.32);panel.lineTo(-pitch/2+.14,.32);panel.closePath();
        for(let x=-pitch/2+.28;x<pitch/2-.22;x+=.18)for(const y of [-.18,0,.18]){
          const hole=new THREE.Path();hole.moveTo(x,y+.07);hole.lineTo(x+.07,y);hole.lineTo(x,y-.07);hole.lineTo(x-.07,y);hole.closePath();panel.holes.push(hole);
        }
        const geo=new THREE.ExtrudeGeometry(panel,{depth:.10,bevelEnabled:false});
        for(let i=0;i<count;i++){
          const z=r.a+.2+pitch*(i+.5);
          const lattice=mesh('West veranda pierced parapet',geo,agedWhite,r.edge,4.05,z,rg);lattice.rotation.y=Math.PI/2;
          const arch=scallop('West veranda blue scalloped bay',0,0,pitch-.15,3.42,.18,paleBlue,.40);arch.rotation.y=Math.PI/2;arch.position.set(r.edge,0,z);
        }
        for(let i=0;i<=count;i++)K.box(rg,'West veranda parapet pier',r.edge,4.04,r.a+.2+pitch*i,.25,.84,.20,agedWhite);
        for(const y of [3.68,4.43])K.box(rg,'West veranda parapet continuous coping',r.edge,y,zc,.27,.10,d,agedWhite);
        K.blocker(r.edge,zc,.12,d,3.69,4.48);
      }
    }
    for(const [sa,sb] of r.side>0?[[r.a,8.3],[11.7,r.b]]:[[r.a,r.b]])box('Outer circuit pale blue lintel',r.edge,3.35,(sa+sb)/2,.28,.21,sb-sa,agedWhite); // white beam under the red band (name kept)
  }
  // Rear range is authored at its final X extents, then translated 7.5 m in Z.
  const rearStart=markAssembly();
  floor('Rear circuit raised red veranda',40.25,36.65,35,2.65,.6,oxideFloor);
  box('Rear circuit weathered white wall',40.25,2.05,37.98,35,2.9,.28,agedWhite,true);
  box('Rear circuit red dado',40.25,.90,37.8,35,.60,.08,red);
  // 15.11.17: the gate bay has a blue pier on its stair side only (x 29.6); the white window wall
  // starts straight from the gate's other edge, so there is no column at x 26.7.
  for(const x of [23.8,29.6,32.5,35.4,38.3,41.2,44.1,47,49.9,52.8,55.7,57.1])blueColumn('Rear circuit blue column',x,35.32);
  for(const [a,b] of [[22.75,52.9],[54.3,57.75]]){
    box('Rear circuit outlined plinth',(a+b)/2,.30,35.3,b-a,.40,.22,outlinedPlinth);
    box('Rear circuit white plinth coping',(a+b)/2,.56,35.3,b-a,.09,.29,whiteTrim);
  }
  // 15.11.17 / 15.11.08: the plinth runs unbroken past the open stair bay (no red flight at
  // x 31.1); a grey stone block lies in front of the closed blue gate instead.
  steps('Rear circuit access stair',53.6,34.75,1.4,1.15,.1,.6,'z',3,oxideFloor,red);
  box('Rear west gate grey stone step',28.15,.225,35.0,1.15,.25,.38,mat('#a09a96'));K.surface(28.15,35.0,1.15,.38,.35);
  const rearRoof=new THREE.Group();rearRoof.name='Rear circuit flat roof';g.add(rearRoof);K.roofs.push(rearRoof);
  // A real stairwell interrupts the slab, leaving the front terrace continuous.
  for(const [x,z,w,d] of [[40.25,35.65,35.5,1.22],[26.3,37.21,7.6,1.9],[44.55,37.21,26.9,1.9]]){
    K.box(rearRoof,'Rear circuit flat soffit',x,3.57,z,w,.24,d,agedWhite);
    K.surface(x,z,w,d,3.69);
  }
  K.box(rearRoof,'Rear circuit red roof fascia',40.25,3.47,35.02,35.5,.30,.20,red);
  K.box(rearRoof,'Rear circuit weathered parapet',40.25,4.01,35.28,35.5,.76,.22,agedWhite);
  // The blue doorway and little upper balcony terminate the long left aisle.
  // 15.05.42 / 15.11.08: an upper room occupies the west part of the rear range,
  // distinct from the east corner pavilion, with open bays and a broad jali screen,
  // not the former solid wall or the unsupported room above the west passage.
  // 15.11.17: the open upper terrace and the open ground bay read at about a third or less of the
  // sunlit wall beside them (23,28,32 and 52,46,47 against 136,155,186); '#73766d' rendered at half.
  // The sky occlusion now supplies part of this shade. Painted '#4e514b' as well, the bay's back wall rendered
  // 34,40,32 from the 15.11.17 pose beside a sunlit wall at 151,166,171, where the photo has 52,46,47 beside
  // 136,155,186, and it read as an unlit olive slab from the veranda. Plain plaster ('#b4b6ad') rendered
  // 130,140,124, far too light; this warm mid grey (58,51,43 from that pose) lands on the photo's ratio.
  const shadedRearPlaster=agedWhite.clone();shadedRearPlaster.color.set('#6b5d59');
  {const x0=24.8,x1=34.7,xm=(x0+x1)/2,w=x1-x0,zf=35.35,y0=3.69,y1=6.55;
   const XJ=28.15; // 15.11.17: the jali and the dome stand over the gate bay (x 26.7..29.6)
   K.box(rearRoof,'Rear upper storey back wall',xm,(y0+y1)/2,37.90,w,y1-y0,.22,shadedRearPlaster,true);
   for(const x of [x0+.11,x1-.11])K.box(rearRoof,'Rear upper storey side return',x,(y0+y1)/2,36.6,.22,y1-y0,2.6,agedWhite,true);
   K.box(rearRoof,'Rear upper storey red skirting',xm,y0+.25,37.77,w,.5,.03,red);
   K.box(rearRoof,'Rear upper storey flat slab',xm,y1+.08,36.6,w+.6,.16,3.6,agedWhite);
   K.box(rearRoof,'Rear upper storey red slab edge',xm,y1+.08,34.82,w+.6,.18,.12,red);
   K.box(rearRoof,'Rear upper storey solid west facade',25.7,(y0+y1)/2,zf,1.8,y1-y0,.22,agedWhite,true);
   for(const x of [24.91,26.6,29.7,34.59])K.box(rearRoof,'Rear upper open veranda pier',x,(y0+y1)/2,zf,.22,y1-y0,.24,agedWhite,true);
   for(const x of [25.4,32.5]){
     K.box(rearRoof,'Rear upper storey blue window frame',x,5.15,37.77,1.05,1.05,.05,mat('#3d7fa3'));
     K.box(rearRoof,'Rear upper storey dark window glass',x,5.15,37.74,.85,.85,.02,dark);}
   const screen=new THREE.Shape();screen.moveTo(-1.49,-1.02);screen.lineTo(1.49,-1.02);screen.lineTo(1.49,1.02);screen.lineTo(-1.49,1.02);screen.closePath();
   for(let row=0;row<10;row++)for(let col=0;col<15;col++){
     const x=(col-7)*.19,y=(row-4.5)*.19,hole=new THREE.Path();
     hole.moveTo(x,y+.078);hole.lineTo(x+.078,y);hole.lineTo(x,y-.078);hole.lineTo(x-.078,y);hole.closePath();screen.holes.push(hole);
   }
   mesh('Rear upper storey pierced jali panel',new THREE.ExtrudeGeometry(screen,{depth:.09,bevelEnabled:false}),whiteTrim,XJ,5.32,zf-.045,rearRoof);
   K.blocker(XJ,zf,2.98,.09,4.30,6.34);
   // The gallery photograph retains the dome behind this screen, supported by
   // the upper roof. Its exact position remains inferred from the oblique views.
   K.box(rearRoof,'Rear dome square roof base',XJ,6.80,37.25,2.35,.28,2.1,whiteTrim);
   mesh('Rear dome white drum',new THREE.CylinderGeometry(.92,1.06,.38,24),whiteTrim,XJ,7.10,37.25,rearRoof);
   const domeProfile=[[.60,0],[.73,.10],[.87,.29],[.88,.42],[.77,.57],[.55,.73],[.26,.85],[.13,.96]].map(p=>new THREE.Vector2(...p));
   mesh('Rear pale turquoise dome',new THREE.LatheGeometry(domeProfile,32),paleBlue,XJ,7.29,37.25,rearRoof);
   mesh('Rear dome finial',new THREE.CylinderGeometry(.025,.09,.30,12),brass,XJ,8.38,37.25,rearRoof);
  }
  // User's note with 15.11.17: no sideways stair across the open bay. The photo's steep
  // flight climbs straight back beside the door pier and vanishes into the floor above;
  // it is shown but not walkable.
  // 15.11.17: the flight stands in the bay's shade (43,38,39 beside the sunlit wall's 130,144,170);
  // the default pale treads rendered as bright as that wall.
  steps('Rear upper storey access stair',30.6,36.85,1.0,1.9,.6,3.45,'z',12,oldStone,oldStone);
  K.blocker(30.6,36.85,1.0,1.9,.6,3.5);
  // 15.11.08 / 15.11.17: enclosed white door/window bay in front of the
  // rear wall, with the stair bay open immediately to its east.
  // 15.11.17 and the owner's note on 15.11.08 (no wall left of the gate): the gate fills the
  // whole bay from the blue pier at x 29.6 to the window wall, right under the jali. It is a dark
  // double door between two barred side lights that stand on a solid blue panel over the red
  // dado. The window beside it has closed blue louvred shutters reaching up to the beam.
  for(const [a,b] of [[24.8,24.925],[25.875,26.85]])
    box('Rear west enclosed white facade',(a+b)/2,2.025,35.48,b-a,2.85,.20,agedWhite,true);
  box('Rear west window white sill wall',25.4,1.15,35.48,.95,1.10,.20,agedWhite,true);
  box('Rear west window white head wall',25.4,3.425,35.48,.95,.05,.20,agedWhite,true);
  box('Rear west door white header',28.15,3.2,35.48,2.6,.50,.20,agedWhite,true);
  box('Rear west facade red dado',25.825,.85,35.36,2.05,.50,.045,red);
  {const shutterBlue=mat('#27456a'),shutterSlat=mat('#3f678f'); // 15.11.17: 20,38,52 beside the white wall's 136,155,186
   // Measured on 15.11.17 against the 2.9 m gate bay: about .95 wide, from 1.7 m up to the beam.
   box('Rear west blue louvred window frame',25.4,2.55,35.36,.95,1.7,.06,shutterBlue);
   box('Rear west blue louvred window meeting stile',25.4,2.55,35.325,.07,1.62,.03,shutterBlue);
   for(const s of [-1,1])for(let i=0;i<11;i++)box('Rear west blue louvred window slat',25.4+s*.235,1.88+i*.134,35.322,.34,.05,.025,shutterSlat);}
  // The open stair bay is in deep shade (52,46,47 against the sunlit wall's 136,155,186), and the
  // gate room's side wall closes it on the gate side.
  box('Rear open bay shaded back wall',32.5,2.325,37.825,5.8,2.25,.02,shadedRearPlaster);
  box('Rear west gate room side wall',29.6,2.025,36.71,.2,2.85,2.26,shadedRearPlaster,true);
  box('Rear west doorway dark recess',28.15,1.775,35.62,2.6,2.35,.025,dark);
  // From the veranda inside the gate room the recess sheet was a black slab; its room side is plaster.
  box('Rear west gate room inner face',28.15,1.775,35.645,2.6,2.35,.012,shadedRearPlaster);
  {const gateNavy=mat('#1b2836'),gatePanel=mat('#5b8ca6'),xl=27.62,xr=28.67;
   for(const x of [xl,xr])box('Rear west gate blue upright',x,1.78,35.34,.075,2.35,.075,blue);
   box('Rear west gate dark meeting stile',28.145,1.75,35.34,.06,2.3,.07,gateNavy);
   for(const x of [27.885,28.41]){
     box('Rear west gate lower dark panel',x,1.12,35.34,.47,1.0,.05,gateNavy);
     for(const y of [1.66,2.86])box('Rear west gate dark rail',x,y,35.34,.47,.07,.06,gateNavy);
     for(let i=0;i<5;i++)box('Rear west gate slender dark bar',x-.18+i*.09,2.26,35.34,.024,1.2,.03,gateNavy);}
   for(const [a,b] of [[26.85,xl],[xr,29.45]]){const xm=(a+b)/2,w=b-a;
     box('Rear west gate side light red dado',xm,.85,35.36,w,.50,.08,red);
     box('Rear west gate side light blue panel',xm,1.36,35.36,w,.52,.08,gatePanel);
     for(const y of [1.65,2.74])box('Rear west gate side light blue rail',xm,y,35.34,w,.07,.075,blue);
     for(let i=1;i<7;i++)box('Rear west gate side light pale bar',a+i*w/7,2.195,35.34,.02,1.03,.03,paleBlue);}
   box('Rear west gate blue upright',26.885,1.78,35.34,.07,2.35,.075,blue);}
  K.blocker(28.15,35.34,2.6,.09,.6,3.0);
  scallop('Rear west doorway scallops',28.15,35.35,2.6,3.36,.20,paleBlue,.6);
  const cornerStart=markAssembly(),cornerRoofStart=rearRoof.children.length;
  frontDoor('Rear corner blue barred door',49.6,37.77,.6,1.25,2.35);
  scallop('Rear corner doorway scallops',49.6,35.35,2.9,3.36,.20,paleBlue,.47);
  for(const x of [48.05,51.15])K.box(rearRoof,'Rear corner upper pavilion pier',x,4.86,35.30,.22,1.70,.26,white);
  K.box(rearRoof,'Rear corner upper pavilion roof',49.6,5.75,36.42,3.8,.22,3.1,agedWhite);
  K.box(rearRoof,'Rear corner upper pavilion red edge',49.6,5.76,34.88,3.8,.16,.16,red);
  const rearArch=scallop('Rear corner upper scalloped opening',49.6,35.3,2.9,5.59,.22,white,.53);g.remove(rearArch);rearRoof.add(rearArch);
  K.box(rearRoof,'Rear corner white balcony base',49.6,4.04,35.30,3.1,.19,.22,whiteTrim);
  const rr=[];for(let i=0;i<16;i++)rr.push([48.16+i*.192,4.37,35.30,.055,.55,.055]);
  instances('Rear corner upper white balusters',new THREE.CylinderGeometry(.65,1,1,6),whiteTrim,rr);
  // 15.03.38: a small white room stands behind the balustrade under the red-edged roof.
  K.box(rearRoof,'Rear corner upper room back wall',49.6,4.84,37.85,3.1,1.62,.18,white);
  for(const x of [48.12,51.08])K.box(rearRoof,'Rear corner upper room side wall',x,4.84,36.6,.18,1.62,2.5,white);
  K.box(rearRoof,'Rear corner upper room blue window',49.6,4.75,37.75,.9,.8,.05,blue);
  // 15.03.33 (user): this two-storey bay sits centred at the end of the east passage (x 51.6).
  moveAssembly(cornerStart,2,0);
  for(const o of rearRoof.children.slice(cornerRoofStart))o.position.x+=2;
  moveAssembly(rearStart,0,7.5);
  const rearObjects=new Set(g.children.slice(rearStart.children));
  const rearNav=new Set([...K.colliders.slice(rearStart.colliders),...K.surfaces.slice(rearStart.surfaces),...K.ramps.slice(rearStart.ramps)]);

  // Inner building seen from the entrance's upper gallery: a broad flat-fronted
  // veranda, floral parapet, corrugated shelter and a small tower behind it.
  const innerWhite=K.M.plaster.clone();innerWhite.color.set('#f0f0ff');
  const vividBlue=mat('#087ead'),maroon=mat('#633a38'),pink=mat('#b57d80');
  const dado=K.M.paleStone.clone();dado.color.set('#c6cbd0');
  const greenBand=mat('#435b55'),sheet=mat('#929ea2',.91,{side:THREE.DoubleSide});
  const greySheet=mat('#4f5452',.96,{side:THREE.DoubleSide}); // 15.13.11: dark grey corrugated sheets
  const weathered=K.M.stone.clone();weathered.color.set('#83857f');
  const metalPole=mat('#b7af91',.5,{metalness:.45});
  // Ribbons form actual openings in the floral lattice, not an opaque picture.
  function openworkGeometry(){
    const positions=[];
    function ribbon(points,width){for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
      const nx=-dy/l*width/2,ny=dx/l*width/2;
      for(const v of [[a[0]+nx,a[1]+ny],[a[0]-nx,a[1]-ny],[b[0]+nx,b[1]+ny],[b[0]+nx,b[1]+ny],[a[0]-nx,a[1]-ny],[b[0]-nx,b[1]-ny]])positions.push(...v,0);
    }}
    function loop(cx,cy,rx,ry,angle=0){const p=[];for(let i=0;i<=32;i++){const a=i*Math.PI/16,x=Math.cos(a)*rx,y=Math.sin(a)*ry;p.push([cx+x*Math.cos(angle)-y*Math.sin(angle),cy+x*Math.sin(angle)+y*Math.cos(angle)]);}ribbon(p,.027);}
    ribbon([[-.93,-.43],[.93,-.43],[.93,.43],[-.93,.43],[-.93,-.43]],.045);
    for(const sx of [-1,1]){
      const p=[];for(let i=0;i<=48;i++){const t=i/48;p.push([sx*(.1+.69*t+.06*Math.sin(t*12)), -.38+.75*t]);}ribbon(p,.035);
      for(let j=0;j<4;j++){const x=sx*(.16+j*.19),y=-.3+j*.19;loop(x,y,.10,.18,-sx*.72);loop(x+sx*.13,y-.04,.10,.11,sx*.45);}
      for(const y of [-.24,.24])loop(sx*.68,y,.15,.13);
    }
    for(let i=0;i<6;i++){const a=i*Math.PI/3;loop(Math.cos(a)*.15,Math.sin(a)*.15,.1,.16,a-Math.PI/2);}
    loop(0,0,.055,.055);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.computeVertexNormals();return geo;
  }
  const lace=whiteTrim.clone();lace.side=THREE.DoubleSide;
  const floral=openworkGeometry();
  function corrugatedRoof(n,x,z,w,d,eave,rise,material,slot=0){
    // Ridge along Z. Corrugation is physical, including the visible gable end.
    const pos=[],step=.14,front=z-d/2,back=z+d/2;
    const height=xx=>eave+rise*(1-Math.abs(xx-x)/(w/2));
    const spans=slot?[[x-w/2,x-slot],[x+slot,x+w/2]]:[[x-w/2,x+w/2]];
    for(const [left,right] of spans){const count=Math.ceil((slot?right-left:w)/step);for(let i=0;i<count;i++){
      const a=left+(right-left)*i/count,b=left+(right-left)*(i+1)/count;
      const ya=height(a)+(i%2?.035:0),yb=height(b)+(i%2?0:.035);
      pos.push(a,ya,front,a,ya,back,b,yb,front,b,yb,front,a,ya,back,b,yb,back);
    }}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
    const roof=mesh(n,geo,material);K.roofs.push(roof);
    return {height,front};
  }
  function corrugatedGable(n,x,z,w,eave,rise,slot=0){
    const pos=[],ribs=[];
    const spans=slot?[[x-w/2,x-slot],[x+slot,x+w/2]]:[[x-w/2,x+w/2]];
    for(const [left,right] of spans){const count=slot?Math.ceil((right-left)/(w/120)):120;for(let i=0;i<count;i++){
      const a=left+(right-left)*i/count,b=left+(right-left)*(i+1)/count,ya=eave+rise*(1-Math.abs(a-x)/(w/2)),yb=eave+rise*(1-Math.abs(b-x)/(w/2));
      pos.push(a,eave,z,a,ya,z,b,yb,z,a,eave,z,b,yb,z,b,eave,z);
      ribs.push([(a+b)/2,(eave+(ya+yb)/2)/2,z-.025,.025,Math.max(.02,(ya+yb)/2-eave),.035]);
    }}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
    mesh(n,geo,sheet);instances(n+' vertical seams',new THREE.BoxGeometry(1,1,1),greySheet,ribs);
  }
  // 15.13.03 / 15.12.56 (from the gallery): the plinth is cut at the door and the dark steps lie
  // inside the cut; nothing projects into the court.
  floor('Inner front building foundation',39,18.3575,18.65,3.775,.55,oldStone);
  for(const [a,b] of [[29.675,38.2],[39.8,48.325]])floor('Inner front building foundation',(a+b)/2,15.8325,b-a,1.275,.55,oldStone);
  for(const [a,b] of [[29.6,38.2],[39.8,48.4]]){
    floor('Inner front marble veranda',(a+b)/2,15.86,b-a,1.45,.57,dado);
    box('Inner front weathered plinth',(a+b)/2,.27,15.15,b-a,.44,.18,weathered);
    box('Inner plinth red trim',(a+b)/2,.5,15.12,b-a+.05,.065,.12,red);}
  steps('Inner central threshold stairs',39,15.585,1.6,.9,.1,.57,'z',3,oldStone,oldStone);
  floor('Inner central threshold landing',39,16.31,1.6,.55,.57,oldStone);
  for(const x of [38.17,39.83])box('Inner plinth cut end face',x,.33,15.765,.06,.46,1.41,weathered);
  // The photographed stone interior is open behind this facade.
  // 15.03.55: the windows are about 1.5 m wide, not 2 m.
  // 15.08.10 shows a flat white ceiling with beams bearing on the existing carved caps.
  // 3.99 is a support-derived estimate, not the older rough-pose recipe's 4.55 m measurement.
  const innerHallSoffit=3.99,innerHallBeamDepth=.30,innerHallBeamXs=[34.8,37.3,40.7,43.2];
  const frontHoles=[[32.88,34.42],[35.51,37.05],[38.12,39.88],[40.95,42.49],[43.58,45.12]];
  let frontEdge=29.8;
  for(const [left,right] of [...frontHoles,[48.2,48.2]]){
    if(left>frontEdge)box('Inner front facade pier',(frontEdge+left)/2,(.55+innerHallSoffit)/2,16.57,left-frontEdge,innerHallSoffit-.55,.20,innerWhite,true);
    if(right>left&&left!==38.12){
      box('Inner front window sill wall',(left+right)/2,.88,16.57,right-left,.66,.20,innerWhite,true);
      box('Inner front window lintel wall',(left+right)/2,(2.63+innerHallSoffit)/2,16.57,right-left,innerHallSoffit-2.63,.20,innerWhite,true);
      K.blocker((left+right)/2,16.57,right-left,.2,.55,innerHallSoffit);
    }
    frontEdge=right;
  }
  box('Inner doorway overhead wall',39,(2.79+innerHallSoffit)/2,16.57,1.76,innerHallSoffit-2.79,.20,innerWhite,true);
  // 15.11.08: the west end is open to the corridor; only the east end has a side wall.
  box('Inner front side wall',48.1,(.55+innerHallSoffit)/2,18.35,.20,innerHallSoffit-.55,3.65,innerWhite,true);
  for(const x of [33.96,44.04])box('Inner facade gray marble dado',x,.86,16.47,8.32,.58,.10,dado);
  for(const x of [33.96,44.04])box('Inner facade green dado cap',x,1.19,16.40,8.32,.10,.10,greenBand);
  // Openings are layered on the enclosed facade; the unseen sanctuary stays dark.
  function innerWindow(x){
    // Grilles are open to daylight on both sides of the wall.
    for(const dx of [-.72,0,.72])box('Inner blue window upright',x+dx,1.91,16.27,.105,1.44,.16,vividBlue);
    for(const y of [1.22,1.91,2.6])box('Inner blue window crossrail',x,y,16.25,1.55,.10,.17,vividBlue);
    const bars=[];for(let i=0;i<14;i++)bars.push([x-.68+i*1.36/13,1.91,16.28,.021,1.28,.03]);
    instances('Inner window white bars',new THREE.BoxGeometry(1,1,1),whiteTrim,bars);
  }
  for(const x of [33.65,36.28,41.72,44.35])innerWindow(x);
  for(const x of [31.05,46.95]){
    frontDoor('Inner service door',x,16.35,.57,1.18,2.12);
    box('Inner service door face',x,1.63,16.25,1.16,2.10,.025,x<39?blue:vividBlue);
    if(x>39)for(const dx of [-.29,.29])for(const y of [1.11,2.17])box('Service door white inset',x+dx,y,16.225,.18,.73,.022,whiteTrim);
    steps('Inner service door steps',x,14.84,1.35,.85,.1,.57,'z',2);
  }
  // Central doorway remains open into the stone hall.
  for(const x of [38.25,39.75])box('Inner decorated blue door jamb',x,1.75,16.19,.30,2.4,.14,vividBlue);
  box('Inner central doorway lintel',39,2.79,16.20,1.8,.18,.17,vividBlue);
  // Original photo regions are used intact as surface details. No invented text/iconography.
  const sourceTexture=new THREE.TextureLoader().load('./assets/temple-upper-center.jpg');sourceTexture.colorSpace=THREE.SRGBColorSpace;
  function referencePanel(n,x,y,z,w,h,region){
    const geometry=new THREE.PlaneGeometry(w,h),uv=geometry.attributes.uv;
    const [l,t,r,b]=region;for(let i=0;i<uv.count;i++)uv.setXY(i,l+uv.getX(i)*(r-l),1-b+uv.getY(i)*(b-t));
    // Lit and single-sided, facing the entrance (-z): back faces and unlit panels render black in Unreal.
    const m=new THREE.MeshStandardMaterial({map:sourceTexture,roughness:.9});
    const panel=mesh(n,geometry,m,x,y,z);panel.rotation.y=Math.PI;return panel;
  }
  // 15.03.55: the framed painting hangs on the back wall over the garlanded door, behind the posts
  // (it used to stand at the post line, filling the central bay).
  box('Inner doorway painting backing',39,3.25,16.42,2.1,.8,.10,white);
  referencePanel('Photographed inner doorway painting',39,3.25,16.36,2.0,.74,[.414,.458,.518,.568]);
  // temple-upper-center.jpg: the dark board stands on the veranda's front edge, leaning on the fourth column;
  // the pale notice hangs from the transom sill beside the first column, not across it. Each has a thin back
  // board, so neither hovers in front of the plinth nor vanishes when seen from the veranda behind it.
  box('Dark temple notice board back',43.2,1.59,15.098,.9,2.12,.02,dark);
  referencePanel('Photographed dark temple notice board',43.2,1.59,15.085,.9,2.12,[.11,.589,.183,.79]);
  box('Pale temple notice board back',33.95,2.69,15.119,1.0,1.12,.016,white);
  referencePanel('Photographed pale temple notice board',33.95,2.69,15.105,1.0,1.12,[.799,.486,.9,.608]);
  const garland=[];for(let i=0;i<38;i++){const t=i/37;garland.push([38.12+t*1.76,2.74-.13*Math.abs(Math.sin(t*Math.PI*3)),16.08,.03,.033,.035]);}
  instances('Doorway flower garland',new THREE.SphereGeometry(1,6,4),mat('#d6b76b'),garland);
  const columns=[29.88,32.1,34.85,37.55,40.45,43.15,45.9,48.12];
  for(const x of columns){
    blueColumn('Inner veranda cyan column',x,15.25,.57,3.05);
    for(const side of [-1,1]){
      const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x+side*.12,2.95,15.23),new THREE.Vector3(x+side*.18,3.19,15.23),new THREE.Vector3(x+side*.53,3.28,15.23),new THREE.Vector3(x+side*.45,3.08,15.23),new THREE.Vector3(x+side*.32,3.18,15.23)]);
      mesh('Inner bright blue curled bracket',new THREE.TubeGeometry(curve,14,.043,5,false),vividBlue);
      K.beam(g,'Inner bracket diagonal',[x+side*.12,3.02,15.24],[x+side*.57,3.42,15.24],.08,vividBlue);
    }
  }
  const transom=[];
  for(let i=0;i<columns.length-1;i++){
    const a=columns[i]+.16,b=columns[i+1]-.16;
    for(const y of [3.18,3.63])box('Maroon pierced transom frame',(a+b)/2,y,15.25,b-a,.07,.08,maroon);
    for(let x=a;x<=b;x+=.135){transom.push([x,3.40,15.25,.037,.4,.047]);}
  }
  instances('Maroon pierced transom uprights',new THREE.BoxGeometry(1,1,1),maroon,transom);
  for(const x of [33.78,44.22])box('Inner cyan transom sill',x,3.14,15.25,8.1,.12,.25,paleBlue);
  // 15.13.03 / 15.12.56: the centre three parapet bays project toward the court.
  // Keep the support-derived slab height; the visible front edge steps forward .66 m.
  const innerParapetPitch=18.9/13,innerCanopyLeft=29.55+5*innerParapetPitch,innerCanopyRight=29.55+8*innerParapetPitch;
  // End the veranda stone inside the facade wall; it used to project into the white hall.
  const innerCanopyFront=14.295,innerCanopyBack=16.66,wingFront=14.955;
  for(const [a,b] of [[29.425,innerCanopyLeft-.20],[innerCanopyRight+.20,48.575]])
    box('Inner veranda flat cornice',(a+b)/2,3.76,(wingFront+innerCanopyBack)/2,b-a,.22,innerCanopyBack-wingFront,weathered);
  const innerCanopy=box('Inner central entrance projecting canopy',39,3.76,(innerCanopyFront+innerCanopyBack)/2,innerCanopyRight-innerCanopyLeft+.40,.22,innerCanopyBack-innerCanopyFront,weathered);K.roofs.push(innerCanopy);
  // The slab's dark stone underside rendered as a black void over the veranda. Like the circuit
  // verandas (15.05.42) it gets a whitewashed ceiling, from the red fascia back to the wall.
  box('Inner veranda whitewashed soffit',40.135,3.64,15.735,16.87,.02,1.47,agedWhite);
  for(const [a,b] of [[29.4,innerCanopyLeft-.20],[innerCanopyRight+.20,48.6]])box('Inner veranda red fascia',(a+b)/2,3.70,14.94,b-a,.14,.12,red);
  box('Inner central canopy red front edge',39,3.70,innerCanopyFront-.015,innerCanopyRight-innerCanopyLeft+.45,.14,.12,red);
  for(const x of [innerCanopyLeft-.20,innerCanopyRight+.20])box('Inner central canopy red return edge',x,3.70,(innerCanopyFront+14.955)/2,.10,.14,14.955-innerCanopyFront,red);
  box('Inner central canopy whitewashed soffit',39,3.64,(innerCanopyFront+15.00)/2,innerCanopyRight-innerCanopyLeft+.40,.02,15.00-innerCanopyFront,agedWhite);
  const parapetPosts=[];
  for(let i=0;i<=13;i++){
    const x=29.55+i*innerParapetPitch;if(x<31.7)continue;
    parapetPosts.push([x,4.31,i>=5&&i<=8?14.70:15.36,.40,.95,.22]);
  }
  parapetPosts.push([31.80,4.31,15.36,.20,.95,.22]);
  for(const x of [innerCanopyLeft,innerCanopyRight])parapetPosts.push([x,4.31,15.36,.40,.95,.22]);
  instances('Inner parapet red posts',new THREE.BoxGeometry(1,1,1),red,parapetPosts);
  for(const [a,b,z] of [[31.7,innerCanopyLeft,15.36],[innerCanopyLeft,innerCanopyRight,14.70],[innerCanopyRight,48.55,15.36]])box('Inner parapet red coping',(a+b)/2,4.81,z,b-a,.12,.29,red);
  for(const x of [innerCanopyLeft,innerCanopyRight])box('Inner parapet red return coping',x,4.81,15.03,.29,.12,.66,red);
  // 15.13.03 / 15.12.56 / 15.03.55: the parapet panels are white pierced slabs, mostly solid, like
  // the entrance balcony's screens. Five panels span the three lower column bays in 15.13.07.
  for(let i=0;i<13;i++){
    const a=Math.max(31.90,29.55+i*innerParapetPitch+.20),b=29.55+(i+1)*innerParapetPitch-.20;if(b<=a)continue;
    mesh('Inner parapet white floral openwork',new THREE.PlaneGeometry(b-a,.86*.88),entranceLace,(a+b)/2,4.31,i>=5&&i<8?14.70:15.36);
  }
  for(const x of [innerCanopyLeft,innerCanopyRight]){
    const panel=mesh('Inner parapet white floral return',new THREE.PlaneGeometry(.44,.86*.88),entranceLace,x,4.31,15.03);panel.rotation.y=Math.PI/2;
  }
  // 15.13.03 / 15.13.07: two narrow grey-blue half-gables, set well behind the floral parapet,
  // with a real central slot exposing the stone tower. Keep the established eave estimate.
  corrugatedRoof('Inner corrugated shelter roof',39,21.2,13,3.4,4.16,1.60,sheet,1.25);
  corrugatedGable('Inner blue-gray corrugated gable',39,19.5,13,4.16,1.60,1.25);
  const innerHallRoof=box('Inner front hall flat white roof',39.95,innerHallSoffit+.075,17.985,16.5,.15,3.03,innerWhite);K.roofs.push(innerHallRoof);
  for(const x of innerHallBeamXs)box('Inner front hall white ceiling downstand',x,innerHallSoffit-innerHallBeamDepth/2,18.085,.25,innerHallBeamDepth,2.83,innerWhite,true);
  box('Inner front hall rear white ceiling beam',39.95,innerHallSoffit-innerHallBeamDepth/2,19.375,16.5,innerHallBeamDepth,.25,innerWhite,true);
  // 15.13.03 / .07 / .12.56: low dark pierced parapets stand on the flat roof beside the sheet.
  const innerDarkLace=entranceLace.clone();innerDarkLace.color.set('#4a4d4a');
  const innerParapetStone=weathered.clone();innerParapetStone.color.set('#4a4d4a');
  for(const [a,b] of [[31.7,32.5],[45.5,48.2]]){
    const base=innerHallSoffit+.15,top=base+.60,count=Math.max(1,Math.ceil((b-a)/1.15)),pitch=(b-a)/count;
    for(const y of [base+.035,top-.035])box('Inner roof dark parapet coping',(a+b)/2,y,19.37,b-a,.07,.22,innerParapetStone);
    for(let i=0;i<=count;i++)box('Inner roof dark parapet pier',a+.06+i*(b-a-.12)/count,(base+top)/2,19.37,.12,top-base,.22,innerParapetStone);
    for(let i=0;i<count;i++)mesh('Inner roof dark pierced parapet',new THREE.PlaneGeometry(pitch-.12,.46),innerDarkLace,a+(i+.5)*pitch,(base+top)/2,19.25);
  }
  // The short rust-red pent roof covers the bottom of the open slot; its frame is grounded
  // on the actual slab / concealed roof junction after the old roof is complete below.
  const innerRust=mat('#8a4a36',.94,{side:THREE.DoubleSide}),innerRustFront=18.70,innerRustBack=19.90;
  const innerRustHeight=z=>4.50+(z-innerRustFront)/(innerRustBack-innerRustFront)*.22;
  const rustPositions=[],rustUV=[];
  for(let i=0;i<24;i++){
    const a=37.75+i*2.5/24,b=37.75+(i+1)*2.5/24;
    const vertex=(x,z,offset)=>[x,innerRustHeight(z)+offset,z];
    const p=vertex(a,innerRustFront,i%2?.025:0),q=vertex(a,innerRustBack,i%2?.025:0),r=vertex(b,innerRustFront,i%2?0:.025),s=vertex(b,innerRustBack,i%2?0:.025);
    for(const v of [p,q,r,r,q,s]){rustPositions.push(...v);rustUV.push((v[0]-37.75)/2.5,(v[2]-innerRustFront)/1.2);}
  }
  const rustGeometry=new THREE.BufferGeometry();rustGeometry.setAttribute('position',new THREE.Float32BufferAttribute(rustPositions,3));rustGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(rustUV,2));rustGeometry.computeVertexNormals();
  const innerRustRoof=mesh('Inner slot rust corrugated lean-to',rustGeometry,innerRust);K.roofs.push(innerRustRoof);
  // Beyond the blue facade: older, narrower construction with red walls,
  // arched pale panels, black stone sill and deep, layered protective eaves.
  const wornRed=red.clone();wornRed.map=canvasMap(512,(c,s)=>{
    // 15.03.33 / 15.04.55: a dark, weathered maroon rather than fresh red.
    c.fillStyle='#5e4640';c.fillRect(0,0,s,s); // 15.03.38 / 15.04.55: dark weathered brown, not brick red
    for(let i=0;i<2100;i++){c.fillStyle=i%4===0?'#cfad8e35':'#27352827';c.fillRect(rand()*s,rand()*s,1+rand()*7,2+rand()*16);}
  });wornRed.color.set('#ffffff');
  // 15.11.08 / 15.11.17: the wall facing the open court is a laterite red-brown, redder than the
  // east side (sampled 64,35,28 against this model's 69,51,43), and its plastered recesses sit in
  // the eave's shade (141,136,140 against 190,195,188), stained dark along the foot.
  const courtLaterite=mat('#6e4236',.95);courtLaterite.map=canvasMap(256,(c,s)=>{let n=733;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    c.fillStyle='#ffffff';c.fillRect(0,0,s,s);
    for(let i=0;i<520;i++){c.fillStyle=`rgba(34,24,20,${.05+r()*.25})`;c.fillRect(r()*s,r()*s,1+r()*6,3+r()*20);}
  });
  const courtPanel=white.clone();courtPanel.color.set('#ada5a8');courtPanel.map=canvasMap(512,(c,s)=>{let n=5081;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    c.fillStyle='#e1e0d6';c.fillRect(0,0,s,s);
    for(let i=0;i<900;i++){c.fillStyle=`rgba(42,52,37,${.02+r()*.12})`;c.fillRect(r()*s,r()*s,1+r()*5,3+r()*27);}
    // The panels' shape coordinates are metres; with repeat .5 the canvas spans y 0..2, so the damp
    // foot of a recess (y 1.1..1.45) is the band from .275s to .45s and the canvas below it is its base.
    const gr=c.createLinearGradient(0,.275*s,0,.45*s);gr.addColorStop(0,'rgba(40,40,36,0)');gr.addColorStop(1,'rgba(40,40,36,.55)');c.fillStyle=gr;c.fillRect(0,.275*s,s,.175*s);
    c.fillStyle='rgba(40,40,36,.55)';c.fillRect(0,.45*s,s,.18*s);
  },1,.5);
  // 15.03.38 / 15.04.55: its red east wall is flush with the white front block (x 48.1), so the
  // shrine is wider on the east than the sanctum's axis; SX/SH are its centre and half-width.
  const SX=39.96,SH=8.14,SE=SH-7.18;
  floor('Old inner shrine black stone platform',SX,24.73,15.7+2*SE,10.6,.54,weathered);
  for(const x of [SX-SH,SX+SH])box('Old inner shrine red side wall',x,1.83,24.73,.24,2.57,9.95,x<SX?courtLaterite:wornRed,true);
  box('Old inner shrine red rear wall',SX,1.83,29.58,14.6+2*SE,2.57,.24,wornRed,true);
  const stainedRecess=mat('#5a4a42',.95),eastPanel=courtPanel.clone();eastPanel.color.set('#cfc6b8'); // 15.04.51 / temple-old-wall.jpg: the recesses read near-white against the red wall
  for(const side of [-1,1]){
    const x=SX+side*(7.34+SE);
    box('Old inner shrine dark continuous sill',x,.63,24.8,.25,.20,10.1,oldStone);
    for(let i=0;i<7;i++){
      const z=20.45+i*1.39,shape=new THREE.Shape();
      shape.moveTo(-.53,.87);shape.lineTo(.53,.87);shape.lineTo(.53,2.18);shape.absarc(0,2.18,.53,0,Math.PI,false);shape.closePath();
      // East side (15.03.38, lit; 15.04.55, in shadow): the recesses are plastered too, a stained
      // cream at about half the value of the white block beside them (93,80,77 against 149,154,164),
      // over a red foot band; they are not dark brown like the piers.
      // Court side (15.11.08, 15.11.17): a wide plain panel in the first bay and a doorway in the
      // fifth replace their arches (both are built after the lengthening pass below); every other
      // recess has a laterite-red foot band.
      if(side>0||(i!==0&&i!==4)){
        const painted=mesh(side>0?'Old inner shrine east stained cream recess':'Old inner shrine pale arched wall panel',new THREE.ShapeGeometry(shape,16),side>0?eastPanel:courtPanel,x+side*.012,0,z);painted.rotation.y=side*Math.PI/2;
        box('Old inner shrine recess red foot band',x+side*.03,.925,z,.03,.35,1.06,side<0?courtLaterite:wornRed);
      }
      box('Old inner shrine red dividing pier',x+side*.08,1.88,z+.63,.18,2.45,.13,side<0?courtLaterite:wornRed);
      K.beam(g,'Old inner shrine projecting eave corbel',[x,2.84,z+.62],[x+side*.65,3.12,z+.62],.17,weathered,.23);
    }
    for(const z of side>0?[22,25.8,28.6]:[]){ // 15.11.08: no lamp racks stand along the court side
      for(const zz of [z-.52,z+.52])K.beam(g,'Old inner shrine metal lamp rack leg',[x+side*.30,.55,zz],[x+side*.30,1.52,zz],.028,K.M.metal);
      for(const y of [.65,1.50])K.beam(g,'Old inner shrine lamp rack rail',[x+side*.30,y,z-.54],[x+side*.30,y,z+.54],.029,K.M.metal);
      for(let i=0;i<7;i++)cyl('Small unlit rack oil dish',x+side*.30,1.53,z-.46+i*.15,.045,.023,.035,oldStone,8);
    }
  }
  // 15.08.04 / old-wall photo: long pale grey stone slabs laid in overlapping
  // courses down each slope, streaked black with mould below every joint.
  const slabRoof=mat('#ffffff',.95);
  slabRoof.map=canvasMap(512,(c,s)=>{let n=90331;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    c.fillStyle='#96968e';c.fillRect(0,0,s,s);
    for(let col=0;col<8;col++){const x=col*64;
      for(let y=0;y<s;){const h=40+r()*90,v=r()*26-13|0;c.fillStyle=`rgb(${150+v},${150+v},${142+v})`;c.fillRect(x+2,y+1,60,h-2);
        const g=c.createLinearGradient(x,0,x+22,0);g.addColorStop(0,'rgba(38,40,36,.55)');g.addColorStop(1,'rgba(38,40,36,0)');c.fillStyle=g;c.fillRect(x+2,y+1,22,h-2);
        for(let k=0;k<6;k++){c.fillStyle=`rgba(${r()<.6?'40,44,38':'92,104,70'},${.08+r()*.18})`;c.fillRect(x+4+r()*50,y+r()*h,2+r()*6,6+r()*30);}
        y+=h;}
      c.fillStyle='rgba(30,32,28,.8)';c.fillRect(x,0,2,s);}
  },1,1);
  const oldRoof=K.hipRoof(g,'Old inner shrine deep sloping roof',SX,24.85,16.65+2*SE,11.6,3.13,2.92,slabRoof);
  // 15.08.04 and 15.08.42 show daylight through corrugated translucent
  // strips above the lowered aisles. Cut the opaque roof itself so an extra
  // bright plane cannot leave an invisible solid roof blocking the skylight.
  const lightWells=[[34.4,36.1],[41.9,43.6]],wellFront=21,wellBack=28.2;
  const roofHeight=(x,z)=>3.13+2.92*Math.max(0,Math.min(1,(8.325+SE-Math.abs(x-SX))/5.22,(5.8-Math.abs(z-24.85))/5.8));
  const opaque=[],clear=[],roofUV=[];
  const xs=[SX-8.325-SE,34.4,36.1,41.9,43.6,SX+8.325+SE],zs=[19.05,21,28.2,30.65];
  for(let xi=0;xi<xs.length-1;xi++)for(let zi=0;zi<zs.length-1;zi++){
    const left=xs[xi],right=xs[xi+1],front=zs[zi],back=zs[zi+1];
    const translucent=zi===1&&(xi===1||xi===3);
    const nx=Math.ceil((right-left)/.14),nz=Math.ceil((back-front)/.35);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const point=(u,v)=>{const x=left+(right-left)*u,z=front+(back-front)*v;return [x,roofHeight(x,z)+(translucent?.018+.018*Math.cos(u*nx*Math.PI):0),z];};
      const a=point(i/nx,j/nz),b=point((i+1)/nx,j/nz),c=point(i/nx,(j+1)/nz),d=point((i+1)/nx,(j+1)/nz);
      const target=translucent?clear:opaque;
      for(const v of [a,c,b,b,c,d]){target.push(...v);if(!translucent)roofUV.push((v[0]-39)*.36,(v[2]-24.85)*.36);}
    }
  }
  const oldTiles=oldRoof.getObjectByName('Old inner shrine deep sloping roof tiles');
  const cutGeometry=new THREE.BufferGeometry();cutGeometry.setAttribute('position',new THREE.Float32BufferAttribute(opaque,3));cutGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(roofUV,2));cutGeometry.computeVertexNormals();
  oldTiles.geometry.dispose();oldTiles.geometry=cutGeometry;oldTiles.position.set(0,0,0);
  const clearGeometry=new THREE.BufferGeometry();clearGeometry.setAttribute('position',new THREE.Float32BufferAttribute(clear,3));clearGeometry.computeVertexNormals();
  const translucentRoof=mesh('Inner aisle translucent corrugated skylights',clearGeometry,mat('#e3e4d8',.65,{side:THREE.DoubleSide,transparent:true,opacity:.97,emissive:'#c2c9c2',emissiveIntensity:.35}));
  translucentRoof.userData.noShadow=true;K.roofs.push(translucentRoof);
  for(const [left,right] of lightWells){
    for(const x of [left,right])K.beam(oldRoof,'Inner skylight longitudinal frame',[x,roofHeight(x,wellFront)-.04,wellFront],[x,roofHeight(x,24.85)-.04,24.85],.045,dark);
    for(const x of [left,right])K.beam(oldRoof,'Inner skylight rear longitudinal frame',[x,roofHeight(x,24.85)-.04,24.85],[x,roofHeight(x,wellBack)-.04,wellBack],.045,dark);
    for(const z of [21,23.4,25.8,28.2])K.beam(oldRoof,'Inner skylight transverse frame',[left,roofHeight(left,z)-.045,z],[right,roofHeight(right,z)-.045,z],.045,dark);
    // Local diffuse fill approximates light scattered by the translucent sheets.
    const fill=new THREE.PointLight('#e2e5de',7,9,2);fill.name='Inner skylight diffuse daylight';fill.position.set((left+right)/2,4.35,24.5);g.add(fill);
    K.beam(oldRoof,'Inner aisle pale drain pipe',[left,3.55,21],[left,3.55,28.2],.085,whiteTrim);
  }
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const t=j/6,xx=SX+side*(8.28+SE-t*4.65),yy=3.18+t*2.57;
    const course=K.box(oldRoof,'Old inner shrine overlapping gray roof course',xx,yy,24.85,.89,.12,10.9-j*.32,weathered);course.rotation.z=-side*.51;
  }
  for(const side of [-1,1])for(let z=19.6;z<30.3;z+=.48)K.beam(oldRoof,'Old inner shrine dark exposed rafters',[SX+side*(7.2+SE),3.1,z],[SX+side*(8.43+SE),2.96,z],.08,K.M.wood,.12);
  const carvedGrain=canvasMap(256,(c,s)=>{
    let state=8173;
    const grain=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
    c.fillStyle='#dedbd0';c.fillRect(0,0,s,s);
    for(let i=0;i<850;i++){
      const x=grain()*s,y=grain()*s,r=.4+5*grain();
      c.fillStyle=i%4===0?'rgba(246,244,216,.44)':'rgba(66,69,57,.10)';
      c.beginPath();c.ellipse(x,y,r,r*(.45+grain()),grain()*Math.PI,0,Math.PI*2);c.fill();
    }
    for(let i=0;i<28;i++){
      const x=grain()*s,y=grain()*s,r=5+grain()*18;
      const fading=c.createRadialGradient(x,y,1,x,y,r);
      fading.addColorStop(0,i%2?'rgba(74,82,59,.32)':'rgba(250,246,235,.52)');
      fading.addColorStop(1,'rgba(174,171,154,0)');c.fillStyle=fading;c.fillRect(x-r,y-r,2*r,2*r);
    }
  });
  const towerStone=mat('#787570',.96,{map:carvedGrain,bumpMap:carvedGrain,bumpScale:.009,flatShading:true});
  towerStone.userData.worldAnchored=true;
  function squareStoneCourse(n,x,y,z,profile,material){
    const rings=profile.map(([width,height])=>new THREE.Vector2(width*Math.SQRT1_2,height));
    const geo=new THREE.LatheGeometry(rings,4);geo.rotateY(Math.PI/4);
    return mesh(n,geo,material,x,y,z);
  }
  const archOutline=(path,width,bottom,spring,rise)=>{
    path.moveTo(-width/2,bottom);path.lineTo(width/2,bottom);path.lineTo(width/2,spring);
    path.quadraticCurveTo(0,spring+2*rise,-width/2,spring);path.closePath();return path;
  };
  const archFrame=archOutline(new THREE.Shape(),1,0,.57,.36);
  const archOpeningInStone=archOutline(new THREE.Path(),.76,.11,.53,.26);
  archFrame.holes.push(archOpeningInStone);
  const archFrameStone=new THREE.ExtrudeGeometry(archFrame,{depth:.068,bevelEnabled:false,curveSegments:12});
  const archRecessStone=new THREE.ShapeGeometry(archOutline(new THREE.Shape(),.79,.095,.54,.28),12);
  const archShadow=mat('#65615a',.96,{map:carvedGrain});
  function addStoneNiche(n,x,y,z,yaw,w,h,stone,depth=1){
    const surround=mesh(n+' moulded arch',archFrameStone,stone,x,y,z);surround.rotation.y=yaw;surround.scale.set(w,h,depth);
    const inset=.023*depth,back=mesh(n+' inset',archRecessStone,archShadow,x+inset*Math.sin(yaw),y,z+inset*Math.cos(yaw));
    back.rotation.y=yaw;back.scale.set(w,h,1);back.castShadow=false;
  }
  // 15.13.03: mottled stone, moulded courses and shallow arched niches above the sheet shelter.
  for(let i=0;i<5;i++){
    const w=3.45-i*.49,y=4.82+i*1.0;
    box('Inner tower dark tier',39,y,23.1,w,1.0,w,towerStone);
    squareStoneCourse('Inner tower projecting course',39,y-.49,23.1,
      [[0,-.06],[w+.06,-.06],[w+.19,-.015],[w+.19,.04],[w+.08,.09],[0,.09]],towerStone);
    if(i===0)continue;
    squareStoneCourse('Inner tower upper moulding',39,y+.33,23.1,
      [[0,0],[w,0],[w+.09,.05],[w+.09,.09],[w,.13],[0,.13]],towerStone);
    for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2])
      addStoneNiche('Inner tower stone niche',39+(w/2-.012)*Math.sin(yaw),y-.29,23.1+(w/2-.012)*Math.cos(yaw),yaw,.30+w*.16,.54,towerStone);
  }
  mesh('Inner tower dark rounded cap',new THREE.SphereGeometry(.62,20,12,0,Math.PI*2,0,Math.PI/2),towerStone,39,9.05,23.1);
  cyl('Inner tower finial stem',39,9.85,23.1,.09,.15,.45,brass);
  const finial=mesh('Inner tower gold bulb',new THREE.SphereGeometry(1,12,9),brass,39,10.13,23.1);finial.scale.set(.19,.25,.19);
  cyl('Inner tower finial tip',39,10.43,23.1,.012,.1,.31,brass);
  // Photo-right is world -X when looking into the courtyard (+Z).
  // Upper hall stands behind the veranda roof, leaving its broad lean-to exposed.
  // 15.13.11: the tall hall is three windows long (z 6.4-19.4); beyond it stands a lower
  // flat-roofed block with a red-post balustrade.
  // Keep this entrance-side hall aligned with the existing porch and street wall.
  // Passage widening belongs to the outer range beyond the hall, not this corner.
  const hallEnd=19.4,hallLen=hallEnd-6.4;
  box('Right hall tall white upper storey',22.27,5.59,6.4+hallLen/2,4.1,3.37,hallLen,innerWhite,true);
  box('Right hall lower block flat roof',22.3,3.62,21.25,4.1,.24,3.7,innerWhite);
  box('Right hall lower block roof red edge',24.33,3.6,21.25,.08,.2,3.7,red);
  // 15.13.11 (and the heavy red-edged slab in 15.11.17): this block is a first-floor room, not a
  // roof terrace. White walls with two jali screens to the court stand on the old roof slab, a
  // red-edged slab lies at about 5.3 m, and the red-post balustrade stands on that.
  {const lace=[],dz=.0958,rowH=.2833,len=Math.hypot(rowH,dz),tilt=Math.atan2(dz,rowH);
   box('Right hall south room court wall',24.25,4.47,21.25,.2,1.46,3.7,innerWhite,true);
   box('Right hall south room lane wall',20.35,4.47,21.25,.2,1.46,3.7,innerWhite,true);
   box('Right hall south room end wall',22.3,4.47,23.0,3.7,1.46,.2,innerWhite,true);
   for(const z of [20.55,21.95]){
     box('Right hall south room jali dark backing',24.355,4.675,z,.02,.85,1.15,dark);
     for(let row=0;row<3;row++)for(let j=0;j<13;j++)for(const s of [-1,1]){if((s>0&&j===12)||(s<0&&j===0))continue;
       lace.push([24.375,4.25+rowH*(row+.5),z-.575+j*dz+s*dz/2,.022,len,.03,s*tilt,0,0]);}
     for(const y of [4.25,5.10])box('Right hall south room jali white rail',24.375,y,z,.03,.05,1.19,whiteTrim);
     for(const dzz of [-.585,.585])box('Right hall south room jali white rail',24.375,4.675,z+dzz,.03,.90,.05,whiteTrim);}
   instances('Right hall south room jali lattice',new THREE.BoxGeometry(1,1,1),whiteTrim,lace);
   const slab=box('Right hall south room roof slab',22.3,5.30,21.3,4.3,.20,3.8,innerWhite);K.roofs.push(slab);
   box('Right hall south room slab red edge',24.47,5.30,21.3,.05,.20,3.8,red);
   box('Right hall south room slab red edge',22.3,5.30,23.225,4.3,.20,.05,red);}
  box('Right hall lower block balustrade red coping',24.22,5.85,21.25,.2,.1,3.7,red);
  for(const z of [19.5,21.25,23.0])box('Right hall lower block balustrade red post',24.22,5.65,z,.2,.5,.2,red);
  instances('Right hall lower block pierced balustrade',screenGeometry,entranceLace,[[24.22,5.61,20.37,.88,.44,1,0,Math.PI/2,0],[24.22,5.61,22.12,.88,.44,1,0,Math.PI/2,0]]);
  for(const z of [8.1,12.3,16.5]){
    box('Right hall pink window border',24.36,5.59,z,.09,1.23,1.86,pink);
    box('Right hall dark window inset',24.42,5.59,z,.025,1.03,1.66,maroon);
    const bars=[];for(let j=0;j<13;j++)bars.push([24.45,5.59,z-.76+j*.126,.04,1.07,.043]);
    instances('Right hall pink window grille',new THREE.BoxGeometry(1,1,1),pink,bars);
    box('Right hall pink grille middle rail',24.46,5.59,z,.06,.07,1.70,pink);
  }
  // 15.03.47 / 15.13.11 / 15.02.00: the vents under the eave are a continuous row of white
  // diamond-lattice panels between narrow white piers (eight of 1.35 m), not one wide grey-latticed
  // vent over each window.
  {const lattice=[],dz=.1125,rowH=.245,len=Math.hypot(rowH,dz),tilt=Math.atan2(dz,rowH);
   for(let k=0;k<8;k++){const z=7.2+k*1.6;
     box('Right hall dark attic vent',24.39,7.04,z,.045,.57,1.35,dark);
     for(let row=0;row<2;row++)for(let j=0;j<13;j++)for(const s of [-1,1]){if((s>0&&j===12)||(s<0&&j===0))continue;
       lattice.push([24.44,6.79+rowH*(row+.5),z-.675+j*dz+s*dz/2,.022,len,.03,s*tilt,0,0]);}}
   instances('Right hall attic diamond lattice',new THREE.BoxGeometry(1,1,1),whiteTrim,lattice);}
  corrugatedRoof('Right hall pitched gray upper roof',22.25,6.4+hallLen/2,5.4,hallLen+.8,7.45,1.25,greySheet);
  // Close the attic between the masonry and pitched roof. The roof overhang
  // remains outside this shell; the existing lattice vents stay below it.
  const hallAtticSection=new THREE.Shape();
  const hallRoofY=x=>7.45+1.25*(1-Math.abs(x-22.25)/2.7);
  hallAtticSection.moveTo(20.22,7.27);
  hallAtticSection.lineTo(24.32,7.27);
  hallAtticSection.lineTo(24.32,hallRoofY(24.32)+.01);
  hallAtticSection.lineTo(22.25,8.71);
  hallAtticSection.lineTo(20.22,hallRoofY(20.22)+.01);
  hallAtticSection.closePath();
  const hallAtticGeometry=new THREE.ExtrudeGeometry(hallAtticSection,{depth:hallLen,bevelEnabled:false,steps:1});
  // Keep only the enclosing walls and underside. A second sloping top skin
  // would intersect the corrugations and produce bright flickering stripes.
  const atticPositions=hallAtticGeometry.attributes.position,atticNormals=hallAtticGeometry.attributes.normal,atticFaces=[];
  for(let i=0;i<atticPositions.count;i+=3)if(atticNormals.getY(i)<=0)for(let j=0;j<3;j++)atticFaces.push(i+j);
  hallAtticGeometry.setIndex(atticFaces);
  mesh('Right hall continuous attic closure',hallAtticGeometry,innerWhite,0,0,6.4);

  // Low lean-to over the shaded passage beneath the tall hall.
  const leanPos=[];for(let i=0;i<90;i++){
    const z=6.2+i*10.0/90,zz=z+10.0/90,a=i%2?.035:0,b=i%2?0:.035;
    leanPos.push(24.1,4.14+a,z,24.1,4.14+b,zz,29.1,3.50+a,z,24.1,4.14+b,zz,29.1,3.50+b,zz,29.1,3.50+a,z); // wound so the normals point up
  }
  const leanGeo=new THREE.BufferGeometry();leanGeo.setAttribute('position',new THREE.Float32BufferAttribute(leanPos,3));leanGeo.computeVertexNormals();
  const leanRoof=mesh('Right hall low corrugated veranda awning',leanGeo,greySheet);K.roofs.push(leanRoof);
  K.beam(g,'Right hall white gutter',[29.12,3.48,6.2],[29.12,3.48,16.2],.105,whiteTrim);
  // 15.02.00 / 15.10.43 / 15.10.49 / 15.10.30: the walkway under this awning has no ceiling; the
  // sheets lie open on dark purlins and a light frame at each round column.
  {const awningFrame=mat('#3a3a36',.9),sheetY=x=>4.14-(x-24.1)*.128;
   for(const x of [24.6,25.6,26.6,27.6,28.6])K.beam(g,'Right hall awning purlin',[x,sheetY(x)-.06,6.2],[x,sheetY(x)-.06,16.2],.05,awningFrame,.08);
   for(const z of [6.6,10.1,16.0]){
     K.beam(g,'Right hall awning rafter',[24.36,sheetY(24.36)-.14,z],[29.05,sheetY(29.05)-.14,z],.05,awningFrame,.07);
     K.beam(g,'Right hall awning steel tie',[24.42,3.44,z],[28.45,3.44,z],.04,awningFrame);}}
  // 15.10.49 / 15.11.00: the right-hand covered hall continues behind
  // the round veranda columns. Its interior is open, with square blue piers.
  const hallBlue=mat('#98bbc5'),hallFloor=oxideFloor.clone();hallFloor.roughness=.46;
  // 180635/180653 and 15.10.49: only the enclosed chair hall is raised.
  // The broad grey passage outside its square piers stays at courtyard level.
  floor('Covered hall continuous oxide floor',22.25,11.3,3.90,9.8,.60,hallFloor);
  floor('Covered hall lower grey walking floor',26.30,11.3,4.20,9.8,.112,flagstones); // 15.10.43 / 15.02.00: the court's stone paving runs on under the awning
  for(const [a,b] of [[6.4,9.2],[10.4,16.2]]){
    box('Covered hall inner raised plinth',24.2,.30,(a+b)/2,.14,.40,b-a,outlinedPlinth);
    box('Covered hall inner platform coping',24.2,.57,(a+b)/2,.22,.08,b-a,whiteTrim);
  }
  steps('Covered hall inner platform access',24.86,9.8,1.40,1.20,.1,.6,'-x',3);
  // 15.11.08 is taken from the raised passage just inside this end, so the
  // wall closes only the hall itself; the passage continues into the circuit.
  // User's 'temple right side facing opposite to the entrance' note: the end wall and
  // stage stand further back, about 8 m from that camera. The hall runs on under the
  // right hall's upper storey to z 19.9; the old end-wall line keeps only its beam.
  const stageEnd=19.9;
  box('Covered hall rear end wall',21.45,2.03,stageEnd-.1,2.4,2.86,.20,hallBlue,true);
  box('Covered hall rear red dado',21.45,.88,stageEnd-.215,2.4,.56,.025,red);
  // Runs to the west veranda's edge (x 22.64): a 4 cm slit used to show the ground between the two floors.
  floor('Covered hall stage bay oxide floor',21.47,(16.2+stageEnd)/2,2.34,stageEnd-16.2,.60,hallFloor);
  box('Covered hall stage bay white ceiling',21.45,3.60,(16.2+stageEnd)/2,2.4,.16,stageEnd-16.2,white);
  // 180635: two high-silled windows, with a solid wall and beam pilaster
  // between them. The old third window occupied the electrical-board wall.
  const hallWindowCenters=[9.0,12.6],windowPaint=mat('#426577');
  // The wall starts at the lane doorway's inner jamb (z 7.15); the doorway is built with the
  // road-corner block below.
  for(const [a,b] of [[7.15,8.35],[9.65,11.95],[13.25,stageEnd]])
    box('Covered hall lane-side wall pier',20.30,2.03,(a+b)/2,.20,2.86,b-a,hallBlue,true);
  for(const z of hallWindowCenters){
    box('Covered hall window sill wall',20.30,1.22,z,.20,1.24,1.30,hallBlue,true);
    box('Covered hall window lintel wall',20.30,3.36,z,.20,.20,1.30,hallBlue,true);
    for(const dz of [-.65,.65])box('Covered hall blue window jamb',20.42,2.55,z+dz,.10,1.48,.09,windowPaint);
    for(const y of [1.84,2.38,2.94,3.27])box('Covered hall blue window crossbar',20.42,y,z,.10,.075,1.38,windowPaint);
    box('Covered hall blue window middle upright',20.42,2.39,z,.10,1.10,.065,windowPaint);
    const glazing=mesh('Covered hall pale translucent window glazing',new THREE.PlaneGeometry(1.22,1.36),new THREE.MeshStandardMaterial({color:0xdce5dd,roughness:.95,side:THREE.DoubleSide}),20.405,2.55,z);glazing.rotation.y=Math.PI/2;
    K.blocker(20.30,z,.20,1.30,1.84,3.27);
  }
  box('Covered hall central wall pilaster',20.44,2.03,11.0,.30,2.86,.28,hallBlue,true);
  box('Covered hall central pilaster red foot',20.60,.88,11.0,.025,.56,.30,red);
  // Continuous wall heads meet the ceiling underside; the original wall
  // pieces stopped six centimetres short and leaked a strip of outdoor light.
  box('Covered hall lane wall ceiling closure',20.30,3.51,(6.4+stageEnd)/2,.22,.14,stageEnd-6.4,hallBlue);
  // 15.10.49 / 15.02.00: the white ceiling belongs to the enclosed chair hall only (it used to run
  // out to x 28.1 under the awning, with three more fans). The hall's front is a deep white beam on
  // the square piers with a red band along its top, as on the circuit verandas.
  box('Covered hall rear wall ceiling closure',22.4,3.51,16.10,4.3,.14,.22,hallBlue);
  const hallCeiling=box('Covered hall flat white ceiling',22.35,3.60,11.3,4.1,.16,9.8,white);K.roofs.push(hallCeiling);
  box('Covered hall front white beam',24.3,3.24,11.3,.24,.44,9.8,white);
  box('Covered hall front beam red band',24.42,3.57,11.3,.22,.22,9.8,red);
  box('Covered hall front wall head',24.22,3.80,11.3,.20,.26,9.8,white);
  for(const z of [9.0,12.7]){
    box('Covered hall square blue pier',24.15,2.08,z,.38,2.96,.38,hallBlue,true);
    box('Covered hall square pier red foot',24.15,.87,z,.40,.54,.40,red);

  }
  const hallBeam=box('Covered hall transverse white ceiling beam',22.35,3.35,11.0,4.1,.35,.30,white);K.roofs.push(hallBeam);
  // Stationary three-bladed ceiling fans and slim fluorescent wall fittings.
  const fanMaterial=mat('#514b3e',.79);
  for(const [x,z] of [[22.1,8.0],[22.1,11.0],[22.1,14.3]]){
    cyl('Covered hall fan downrod',x,3.15,z,.018,.018,.60,fanMaterial,8);
    const motor=mesh('Covered hall fan motor',new THREE.SphereGeometry(1,12,8),fanMaterial,x,2.84,z);motor.scale.set(.14,.08,.14);
    for(let j=0;j<3;j++){
      const a=j*Math.PI*2/3+.25;
      const blade=box('Covered hall fan blade',x+Math.cos(a)*.34,2.86,z+Math.sin(a)*.34,.56,.025,.105,fanMaterial);blade.rotation.y=-a;
    }
  }
  for(const z of [9.0,12.6]){
    box('Covered hall tube light fixture',20.48,3.02,z,.08,.055,1.3,whiteTrim);
    K.beam(g,'Covered hall exposed light wiring',[20.47,3.13,z],[20.47,3.13,z+1.3],.012,dark);
  }
  // IMG_20130720_180635 / 180647: chairs face into the hall, with
  // several unequal tall stacks stored at the ceremonial end of the wall.
  const chairBlue=mat('#596f91',.65);
  const chairBack=new THREE.Shape();chairBack.moveTo(-.23,.51);chairBack.lineTo(-.25,.85);
  chairBack.bezierCurveTo(-.26,1.13,.26,1.13,.25,.85);chairBack.lineTo(.23,.51);chairBack.closePath();
  for(let j=0;j<5;j++)for(const sign of [-1,1]){
    const hole=new THREE.Path(),y=.66+j*.068;
    hole.moveTo(sign*.027,y);hole.lineTo(sign*.185,y+.055);hole.lineTo(sign*.185,y+.074);hole.lineTo(sign*.027,y+.019);hole.closePath();chairBack.holes.push(hole);
  }
  const backGeometry=new THREE.ExtrudeGeometry(chairBack,{depth:.036,bevelEnabled:false});
  for(const [z,count] of [[14.25,12],[13.53,16],[12.35,19],[11.50,1],[10.78,1],[10.06,1],[9.34,1]]){
    const chairs=new THREE.Group();chairs.name='Covered hall plastic armchair arrangement';chairs.position.set(21.02,.60,z);chairs.rotation.y=Math.PI/2;g.add(chairs);
    for(let k=0;k<count;k++){
      const y=k*.068;
      K.box(chairs,'Covered hall molded chair seat',0,y+.43,0,.54,.045,.53,chairBlue);
      for(const dx of [-.235,.235]){
        for(const dz of [-.22,.22])K.beam(chairs,'Covered hall slightly splayed chair leg',[dx*1.08,y+.015,dz*1.08],[dx,y+.42,dz],.035,chairBlue);
        K.box(chairs,'Covered hall molded chair arm',dx,y+.65,0,.05,.055,.50,chairBlue);
        K.box(chairs,'Covered hall chair front arm support',dx,y+.54,.21,.04,.20,.035,chairBlue);
      }
      const back=new THREE.Mesh(backGeometry,chairBlue);back.name='Covered hall curved chair back with chevron slots';back.position.set(0,y,-.26);back.castShadow=true;back.receiveShadow=true;chairs.add(back);
    }
    K.blocker(21.02,z,.64,.64,.60,1.66+(count-1)*.068);
  }
  const clockWood=mat('#65422d'),clockIvory=mat('#d6d0b7');
  box('Covered hall pendulum clock case',20.47,2.87,10.64,.13,.57,.31,clockWood);
  const face=new THREE.Mesh(new THREE.CircleGeometry(.126,40),clockIvory);face.name='Covered hall clock face';face.rotation.y=Math.PI/2;face.position.set(20.542,2.98,10.64);g.add(face);
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6;
    K.beam(g,'Covered hall clock hour tick',[20.548,2.98+Math.cos(angle)*.098,10.64+Math.sin(angle)*.098],[20.548,2.98+Math.cos(angle)*.112,10.64+Math.sin(angle)*.112],.006,dark);
  }
  K.beam(g,'Covered hall clock short hand',[20.553,2.98,10.64],[20.553,3.015,10.70],.010,dark);
  K.beam(g,'Covered hall clock long hand',[20.554,2.98,10.64],[20.554,3.075,10.62],.007,dark);
  const bob=mesh('Covered hall clock pendulum',new THREE.SphereGeometry(.054,12,8),brass,20.542,2.70,10.64);bob.scale.x=.22;
  box('Covered hall wooden electrical board',20.46,3.04,11.46,.10,.30,.40,clockWood);
  box('Covered hall pale electrical switchboard',20.47,3.04,11.05,.10,.28,.28,whiteTrim);
  for(const z of [10.96,11.04,11.12])for(const y of [2.96,3.04])box('Covered hall switch rocker',20.529,y,z,.014,.042,.039,dark);
  for(const z of [11.34,11.47,11.60])box('Covered hall old ceramic fuse',20.525,3.03,z,.027,.14,.06,clockIvory);
  K.beam(g,'Covered hall horizontal electrical conduit',[20.43,3.27,7.0],[20.43,3.27,15.6],.012,dark);
  for(const z of [10.64,11.05,11.46])K.beam(g,'Covered hall conduit branch',[20.43,3.27,z],[20.43,3.14,z],.012,dark);
  box('Covered hall small square wall clock frame',20.47,3.18,14.80,.08,.27,.25,clockWood);
  box('Covered hall small clock pale face',20.516,3.18,14.80,.014,.22,.20,clockIvory);
  K.beam(g,'Covered hall small clock hand',[20.526,3.18,14.8],[20.526,3.25,14.78],.009,dark);
  // Dark pleated curtain and hanging tiered parasol mark the ceremonial bay, against the
  // hall's far (+z) end wall, not the entrance end (15.11.00, IMG_20130720_180653 and the
  // family's 'temple right side' photos).
  const curtainMaterial=mat('#18161b',1,{side:THREE.DoubleSide}); // 15.10.49: black backdrop
  const curtainGeometry=new THREE.PlaneGeometry(3.10,2.50,60,1),cp=curtainGeometry.attributes.position;
  for(let i=0;i<cp.count;i++)cp.setZ(i,.07*Math.sin(cp.getX(i)*25));curtainGeometry.computeVertexNormals();
  const curtain=mesh('Covered hall pleated ceremonial curtain',curtainGeometry,curtainMaterial,21.45,1.9,stageEnd-.17);curtain.scale.x=.75;
  for(const x of [20.55,22.35]){
    box('Covered hall ceremonial bay decorated upright',x,1.95,stageEnd-.35,.18,2.70,.20,blue);
    for(const y of [.75,3.22])box('Covered hall ceremonial bay gold border',x,y,stageEnd-.47,.23,.07,.025,brass);
  }
  const parasolColors=[mat('#c5b99d'),mat('#c28b27'),mat('#a74f37')];
  for(let tier=0;tier<3;tier++){
    const radius=1.05-tier*.27,y=2.78+tier*.20;
    for(let j=0;j<18;j++){
      const segment=new THREE.ConeGeometry(radius,.26,2,1,true,j*Math.PI/9,Math.PI/9);
      mesh('Covered hall tiered cloth parasol',segment,parasolColors[j%3],21.45,y,stageEnd-1.2);
    }
  }
  K.beam(g,'Covered hall parasol suspension',[21.45,3.54,stageEnd-1.2],[21.45,3.21,stageEnd-1.2],.014,dark);

  // Low, flat-roofed pavilions on the opposite side; the halls are not symmetric.
  // 15.01.44 / 15.13.07 (both clear): two low scalloped pavilions with red-edged slabs stand in a
  // row south of the tower, the first right against it over the blue-door shrine (it used to be
  // built over the porch, where the tall pavilion stands, and was removed there).
  for(const z of [16.4,23.2]){
    box('Left pavilion upper white back',53.65,4.59,z,.18,1.6,3.65,agedWhite);
    for(const dz of [-1.65,1.65])box('Left pavilion upper white side',52.35,4.59,z+dz,2.7,1.6,.20,agedWhite);
    box('Left pavilion dark roof slab',52.35,5.43,z,3.2,.20,4.02,weathered);
    box('Left pavilion red roof lip',50.75,5.4,z,.15,.14,4.06,red);
    const arch=scallop('Left pavilion scalloped opening',0,0,3.3,5.30,.22,white,.55);arch.rotation.y=Math.PI/2;arch.position.set(51.05,0,z);
  }
  // The former floating dome room is now part of the supported rear upper range.
  // Individual bays around the circuit, rather than identical windows on all sides.
  function sideScallop(n,x,z,w,top,drop=.46){
    const arch=scallop(n,0,0,w,top,.18,paleBlue,drop);arch.rotation.y=-Math.PI/2;arch.position.set(x,0,z);return arch;
  }
  const blueBlocks=blue.clone();blueBlocks.map=canvasMap(512,(c,s)=>{
    c.fillStyle='#94bdc6';c.fillRect(0,0,s,s);c.strokeStyle='#d5d2bd';c.lineWidth=4;
    for(let j=0;j<6;j++)for(let i=-1;i<5;i++)c.strokeRect(i*128+(j%2)*64,j*85,128,85);
  });blueBlocks.color.set('#ffffff');
  for(const [z,timber] of [[16.2,false],[21.4,true]]){
    if(!timber)box('Outer blue block-pattern shrine wall',53.68,1.96,z,.035,2.60,2.60,blueBlocks);
    box('Outer shrine closed door shadow',53.61,1.80,z,.08,2.38,1.08,dark,true);
    for(const dz of [-.58,.58])box('Outer shrine tall door jamb',53.53,1.82,z+dz,.14,2.54,.11,timber?K.M.wood:blue);
    for(const y of [.64,3.04])box('Outer shrine doorway cross frame',53.51,y,z,.16,.11,1.27,timber?K.M.wood:blue);
    // 15.04.08 / 15.04.30: narrow metal bars within two framed leaves;
    // the blue gate has two tiers, the timber gate four.
    const doorMaterial=timber?K.M.wood:blue;
    for(const side of [-1,1])for(let i=0;i<4;i++)
      box('Outer shrine slender metal gate bar',53.50,1.82,z+side*.285+(i-1.5)*.095,.025,2.30,.016,whiteTrim);
    box('Outer shrine paired door central stile',53.47,1.82,z,.09,2.38,.09,doorMaterial);
    for(const y of (timber?[1.24,1.82,2.40]:[1.82]))box('Outer shrine gate cross rail',53.46,y,z,.08,.09,1.06,doorMaterial);
    box('Outer shrine horizontal latch',53.405,1.59,z,.025,.025,.28,brass);
    const smallBellMetal=mat('#888879',.8,{metalness:.35});
    bell('Outer shrine small suspended bell',51.45,2.08,z-.80,.22,smallBellMetal);
    K.beam(g,'Outer shrine bell suspension',[51.45,3.42,z-.80],[51.45,2.37,z-.80],.012,dark);
    if(timber){
      K.beam(g,'Timber shrine tiered lamp suspension',[52.9,3.22,z+.82],[52.9,1.39,z+.82],.009,dark);
      for(const y of [1.45,1.94,2.43]){
        const dish=mesh('Timber shrine hanging oil lamp dish',new THREE.LatheGeometry([[.015,0],[.075,.012],[.095,.045],[.095,.055],[.071,.025],[.016,.014]].map(p=>new THREE.Vector2(...p)),12),brass,52.9,y,z+.82);
        cyl('Timber shrine oil lamp central stem',52.9,y+.085,z+.82,.014,.025,.10,brass,8);
      }
    }
    sideScallop('Outer shrine pale blue scalloped entrance',51.04,z,2.40,3.33);
    if(timber)for(let i=0;i<24;i++){
      const t=i/23;cyl('Outer shrine hanging flower garland',51.0,3.02-.30*Math.sin(t*Math.PI),z-.8+t*1.6,.032,.028,.055,i%3?K.M.cream:red,7);
    }
  }
  // The blue east porch (15.01.44 / 15.02.23) is built with its plinth near the end of this
  // function, after the east shift and the veranda raise.
  // 15.02.17: looking back-left after entry ends at a closed service corner.
  // Join the entrance block to the first blue shrine; it is not an exit outside.
  box('Entrance circuit closed return wall',50.91,1.95,6.38,6.18,3.70,.26,agedWhite,true);
  box('Entrance circuit tiled lower wall',50.91,.54,6.535,6.18,.83,.045,outlinedPlinth);
  box('Entrance circuit blue barred window frame',49.0,2.0,6.57,1.40,1.56,.13,blue);
  box('Entrance circuit dark window recess',49.0,2.0,6.65,1.21,1.36,.05,dark);
  for(let y=1.38;y<2.66;y+=.13)box('Entrance circuit horizontal window bars',49.0,y,6.70,1.20,.025,.025,whiteTrim);
  for(const x of [48.62,49.0,49.38])box('Entrance circuit blue window mullion',x,2.0,6.71,.045,1.36,.045,blue);
  box('Entrance circuit red window hood',49.0,2.92,6.76,1.75,.16,.57,red);
  box('Entrance circuit closed service door frame',50.92,1.65,6.57,.94,2.19,.13,dark);
  box('Entrance circuit closed blue service door',50.92,1.65,6.66,.79,2.06,.06,blue,true);
  box('Entrance circuit service door crossbar',50.92,1.76,6.71,.68,.045,.05,dark);
  box('Entrance circuit recessed corner back',52.58,2.35,6.62,2.48,2.0,.10,white);
  steps('Entrance circuit worn corner steps',52.2,7.34,2.7,1.25,.1,.63,'-z',4);
  floor('Entrance circuit corner landing',52.2,6.67,2.7,.32,.63,oldStone);
  const returnCanopy=box('Entrance circuit closed corner flat canopy',50.94,3.90,6.97,6.3,.22,1.65,agedWhite);K.roofs.push(returnCanopy);
  box('Entrance circuit stained terrace parapet',50.94,4.34,7.74,6.3,.75,.22,agedWhite);
  box('Entrance circuit terrace corner return',47.85,4.34,7.0,.22,.75,1.70,agedWhite);
  // Bells hang inside the covered bays; their chains and clappers are separate.
  for(const z of [25.2]){
    K.beam(g,'Outer circuit small bell chain',[51.55,3.42,z],[51.55,2.69,z],.012,dark);
    cyl('Outer circuit hanging bell',51.55,2.60,z,.057,.12,.19,brass,16);
    cyl('Outer circuit bell clapper',51.55,2.47,z,.018,.026,.13,brass,8);
  }
  // Three photographed shrines sit below real half-cylinder vaults at the rear
  // of the left range. Their exact spacing is inferred from the walking sequence.
  const circuitStone=mat('#a69c8b');circuitStone.map=agedWhite.map;
  const shrineStepGrey=mat('#9b9a93',.95);shrineStepGrey.map=agedWhite.map; // 15.04.59: stained, mottled concrete, not a flat grey slab
  const nagaYellow=mat('#d9a43c',.88),nagaBlue=agedWhite.clone(),nagaStone=K.M.plaster.clone();
  nagaBlue.color.set('#5f849a');
  nagaStone.color.set('#645d50');
  const nagaStoneGeo=new THREE.SphereGeometry(1,12,10,0,Math.PI*2,0,Math.PI*.62);
  // 15.04.59: a blue arched recess with ochre moulding is built into the pale wall
  // behind the stones. The scalloped beam belongs to the separate front pier line.
  const nicheWallX=52.62,nicheHalfWidth=.92,nicheSpring=2.56,nicheCrown=2.96;
  const nichePaint=new THREE.Shape();
  nichePaint.moveTo(-nicheHalfWidth,1.86);
  nichePaint.lineTo(nicheHalfWidth,1.86);
  nichePaint.lineTo(nicheHalfWidth,nicheSpring);
  nichePaint.quadraticCurveTo(0,2*nicheCrown-nicheSpring,-nicheHalfWidth,nicheSpring);
  nichePaint.closePath();
  const nicheBand=new THREE.Shape();
  nicheBand.moveTo(-nicheHalfWidth,nicheSpring);
  nicheBand.quadraticCurveTo(0,2*nicheCrown-nicheSpring,nicheHalfWidth,nicheSpring);
  nicheBand.lineTo(nicheHalfWidth+.12,nicheSpring+.10);
  nicheBand.quadraticCurveTo(0,2*nicheCrown-nicheSpring+.16,-nicheHalfWidth-.12,nicheSpring+.10);
  nicheBand.closePath();
  const nichePaintGeometry=new THREE.ShapeGeometry(nichePaint,18);
  const nicheBandGeometry=new THREE.ExtrudeGeometry(nicheBand,{depth:.045,bevelSize:.006,bevelThickness:.005,bevelSegments:1,curveSegments:18});
  const vaults=new THREE.Group();vaults.name='Three red-edged outer shrine vaults';g.add(vaults);K.roofs.push(vaults);
  for(let i=0;i<3;i++){
    const z=37.30+i*2.48;
    // 15.04.59: two grey concrete steps below the red niche sill, not one tan block.
    box('Outer shrine raised altar base',52.42,1.02,z,2.34,.84,2.32,shrineStepGrey,true);
    box('Outer shrine altar base lower step',51.06,.81,z,.38,.42,2.32,shrineStepGrey,true);
    const altarFront=51.52,altarDepth=nicheWallX-altarFront,altarCenter=altarFront+altarDepth/2;
    box('Outer shrine red altar front',altarCenter,1.62,z,altarDepth,.36,2.30,red);
    box('Outer shrine naga stone ledge',altarCenter-.015,1.83,z,altarDepth+.05,.06,2.22,shrineStepGrey);
    box('Outer shrine pale niche backing',nicheWallX+.07,2.625,z,.14,1.65,2.32,agedWhite);
    const paint=mesh('Outer shrine blue painted recess',nichePaintGeometry,nagaBlue,nicheWallX-.005,0,z);
    paint.rotation.y=-Math.PI/2;
    const band=mesh('Outer shrine gold niche border',nicheBandGeometry,nagaYellow,nicheWallX+.005,0,z);
    band.rotation.y=-Math.PI/2;
    const jambHeight=nicheSpring-1.86;
    for(const side of [-1,1])
      box('Outer shrine pale niche jamb',nicheWallX+.005,1.86+jambHeight/2,z+side*(nicheHalfWidth+.08),.13,jambHeight,.16,agedWhite);
    // Rounded dark tablets stand on the ledge in front of the painted recess.
    for(let k=0;k<6;k++){
      const zz=z-.85+k*.34+((k*2+i)%3-1)*.022,h=.15+((k*7+i*3)%5)*.037;
      const stone=mesh('Outer shrine carved naga stone',nagaStoneGeo,nagaStone,52.25+((k+i)%2)*.14,1.86+.37*h,zz);
      stone.rotation.y=((k*3+i)%5-2)*.08;
      stone.scale.set(.05+((k+i)%3)*.01,h,.10+((k*3+i)%5)*.014);
    }
    sideScallop('Outer shrine niche pale blue scallops',51.05,z,2.30,3.32,.62);
    if(i===0)blueColumn('Outer shrine niche blue pier',51.05,z-1.24,.6,2.85);
    blueColumn('Outer shrine niche blue pier',51.05,z+1.24,.6,2.85);
    // Vault axis runs through the veranda, with its arch facing the circuit.
    const vs=new THREE.Shape();vs.moveTo(-1.24,0);vs.absarc(0,0,1.24,Math.PI,0,true);vs.lineTo(1.11,0);vs.absarc(0,0,1.11,0,Math.PI,false);vs.closePath();
    const shell=mesh('Outer shrine white barrel vault',new THREE.ExtrudeGeometry(vs,{depth:2.84,bevelEnabled:false,curveSegments:24}),agedWhite,53.84,4.32,z,vaults);shell.rotation.y=-Math.PI/2;
    const rim=mesh('Outer shrine red semicircular vault rim',new THREE.ExtrudeGeometry(vs,{depth:.17,bevelEnabled:false,curveSegments:24}),red,51,4.32,z,vaults);rim.rotation.y=-Math.PI/2;
    K.box(vaults,'Outer shrine upper white balcony wall',51.01,3.98,z,.18,.66,2.42,white);
    for(const zz of [z-1.24,z+1.24])K.box(vaults,'Outer shrine vault white spring pier',51.0,4.15,zz,.26,.74,.17,white);
  }
  // The far corner has stored boards and a shaded work table, as in 15.05.42.
  // The boards lie in a tidy pile on the veranda floor along the west wall, under the roof as in the
  // photograph. (They used to hover 9 cm above the floor as a striped block that overhung the court by a metre.)
  for(let i=0;i<6;i++)box('Rear circuit stacked dark boards',23.16+(i%2)*.03,.629+i*.06,40.1+((i*7)%3-1)*.06,.60-(i%3)*.04,.058,2.40-(i%2)*.14,K.M.wood);
  K.blocker(23.16,40.1,.66,2.54,.6,1.0);
  // 32 cm further onto the rear veranda: the corner column passed through its top and its two front
  // legs stood half over the veranda's edge.
  box('Rear circuit old work table top',24.15,1.40,43.42,1.90,.10,.80,K.M.wood);
  for(const x of [23.37,24.93])for(const z of [43.11,43.73])box('Rear circuit table leg',x,1.0,z,.085,.80,.085,K.M.wood);
  const circuitStones=[[47.55,21.3],[47.55,27.7],[47.55,30.55],[42.6,32.15],[35.8,32.15],[30.5,27.7]];
  for(const [x,z] of circuitStones){box('Small circuit ritual stone foot',x,.145,z,.25,.09,.25,oldStone);cyl('Small circuit rounded stone',x,.23,z,.08,.105,.10,weathered,8);}
  // A gentle fall to a shallow edge drain replaces a perfectly bare perimeter.
  for(const side of [-1,1])box('Old inner shrine dark drainage channel',39+side*8.05,.105,25,.15,.012,10.8,dark);
  // Weathered upright stone in the circumambulatory passage, as in 15.03.33.
  const stoneShape=new THREE.Shape();stoneShape.moveTo(-.47,0);stoneShape.lineTo(.47,0);stoneShape.lineTo(.47,.80);stoneShape.absarc(0,.80,.47,0,Math.PI,false);stoneShape.closePath();
  // 15.03.33: dark grey granite, pitted and lichen-blotched.
  const markerGranite=mat('#6c6259',.93); // 15.04.55: dark weathered stone, not pale granite
  markerGranite.map=canvasMap(256,(c,s)=>{let n=6113;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    c.fillStyle='#6d6c66';c.fillRect(0,0,s,s);
    for(let i=0;i<2600;i++){c.fillStyle=r()<.5?'rgba(35,35,32,.35)':'rgba(170,168,158,.3)';c.fillRect(r()*s,r()*s,1+r()*2,1+r()*2);}
    for(let i=0;i<30;i++){c.fillStyle=`rgba(${r()<.5?'150,148,130':'40,44,36'},${.12+r()*.2})`;c.beginPath();c.ellipse(r()*s,r()*s,6+r()*24,4+r()*16,r()*3,0,7);c.fill();}
  });
  K.worldMap(markerGranite,1.6);
  const markerStone=mesh('Rounded courtyard marker stone',new THREE.ExtrudeGeometry(stoneShape,{depth:.22,bevelEnabled:false,curveSegments:12}),markerGranite,48.9,.10,24.2);
  const markerNav=K.colliders.length;K.blocker(48.9,24.31,.94,.22,.1,1.37);
  // Two unequal upright stones stand outside the rear door/window bay.
  // 15.11.17: they are pale weathered stones (96,90,93 beside a white wall at 136,155,186, where
  // the dark marker granite rendered near black), a tall one at the corner and a broader, shorter
  // one under the shuttered window, standing against the veranda plinth.
  const paleStandingStone=mat('#958e86',.95);
  for(const [x,h,sx] of [[24.9,1.5,.70],[25.75,1.1,.84]]){
    const rearStone=mesh('Rear west paired upright stone',new THREE.ExtrudeGeometry(stoneShape,{depth:.22,bevelEnabled:false,curveSegments:12}),paleStandingStone,x,.10,42.4);
    rearStone.scale.set(sx,h/1.27,1);K.blocker(x,42.51,sx*.94,.22,.1,.1+h);
  }

  // Deepastambha: layered square foot, dark shaft and a vertical series of lamp dishes.
  // 15.13.03 (gallery) and 15.15.51 (entry): the lamp lies on the doorway
  // sightline, rather than in front of the facade window to its east.
  const lampX=38.7,lampZ=11.20;
  const lampGranite=K.weatheredMap(150227,(u,v,n,g)=>{
    const grain=9*n(5,3)+7*n(47,52)+5*n(153,181)+5*g;
    const wear=23*THREE.MathUtils.smoothstep(n(17,24)+n(119,87)*.6+g*.44,.46,.96);
    return [113+grain+wear,106+grain+wear,96+grain+wear];
  },256,256);
  const lampShaftStone=mat('#d0cdc6',.84,{map:lampGranite,bumpMap:lampGranite,bumpScale:.0023});
  const oilStone=lampShaftStone.clone();oilStone.color.set('#777473');oilStone.roughness=.52;
  const lampMetal=mat('#363235',.53,{metalness:.21,map:K.M.plaster.map});
  box('Lamp stone foot',lampX,.26,lampZ,1.45,.32,1.45,lampShaftStone,true);
  box('Lamp dark lower plinth',lampX,.48,lampZ,1.6,.13,1.6,oilStone);
  // The facets in 15.02.27 step in from the wide oil-dark foot
  // to a worn square shaft and back out immediately under the trays.
  for(const [y,h,w] of [[.571,.052,.98],[.638,.082,.817],[.699,.04,.90],[.777,.116,.70]])
    box('Lamp upper plinth',lampX,y,lampZ,w,h,w,oilStone);
  box('Lamp square shaft',lampX,1.665,lampZ,.49,1.70,.49,lampShaftStone);
  for(const [y,h,w] of [[.867,.073,.80],[.927,.055,.68],[1.017,.081,.555],
    [1.46,.029,.504],[2.04,.034,.507],[2.33,.059,.564],[2.41,.10,.68],[2.48,.043,.78],[2.56,.126,.524]])
    box('Lamp square collar',lampX,y,lampZ,w,h,w,y===2.04?maroon:oilStone);
  // 15.03.47 / 15.13.03: slim shaft; dishes little wider than the shaft.
  cyl('Lamp round shaft',lampX,5.78,lampZ,.146,.174,6.40,lampMetal,20);
  const lampCups=[],lampTurnedBands=[];
  for(let i=0;i<15;i++){
    const y=2.62+i*.44;
    cyl('Lamp wide dish',lampX,y,lampZ,.29-i*.004,.176-i*.002,.047,lampMetal,32);
    cyl('Lamp small rim',lampX,y+.026,lampZ,.291-i*.004,.285-i*.004,.014,oilStone,32);
    // 15.13.03 / 15.02.27: each tray ends in a ring of small open oil cups.
    // One shared lathe mesh retains the scalloped silhouette at close range.
    const scale=.98-i*.012,radius=.275-i*.004;
    for(let j=0;j<20;j++){const angle=j*Math.PI/10;lampCups.push([lampX+radius*Math.cos(angle),y+.031,lampZ+radius*Math.sin(angle),scale,scale,scale]);}
    if(i<14)lampTurnedBands.push([lampX,y+.23,lampZ,.191-i*.0019,1,.191-i*.0019]);
  }
  const cupProfile=[[0,0],[.024,0],[.040,.016],[.042,.027],[.033,.029],[.029,.017],[.020,.010],[0,.010]].map(([r,y])=>new THREE.Vector2(r,y));
  instances('Lamp scalloped open oil cups',new THREE.LatheGeometry(cupProfile,10),lampMetal,lampCups);
  instances('Lamp fine turned shaft bands',new THREE.CylinderGeometry(1,1,.022,20),lampShaftStone,lampTurnedBands);
  cyl('Lamp finial',lampX,9.12,lampZ,.018,.13,.42,dark,12);
  K.blocker(lampX,lampZ,1.6,1.6,.1,1.0);
  K.blocker(lampX,lampZ,1.02,1.02,1.0,9.35);
  // 15.03.47: pink pillar is diagonally behind the black lamp, nearer the inner building.
  const flagX=37.4,flagZ=13.10;
  const flagBlue=mat('#366476',.88,{map:K.M.plaster.map});
  const flagCap=lampShaftStone.clone();flagCap.color.setRGB(1.45,1.42,1.34);
  box('Flagstaff stone foot',flagX,.26,flagZ,1.48,.32,1.48,lampShaftStone,true);
  box('Flagstaff blue base',flagX,.612,flagZ,1.30,.39,1.30,flagBlue);
  for(const y of [.45,.555,.66,.765])box('Flagstaff blue stepped base course',flagX,y,flagZ,1.38,.07,1.38,flagBlue);
  box('Flagstaff broad pale coping',flagX,.89,flagZ,1.68,.17,1.68,flagCap);
  box('Flagstaff dark rounded shoulder',flagX,1.09,flagZ,.80,.26,.80,oilStone);
  // 15.21.50 / 15.22.33 / 15.22.36: the flagstaff rises about 18-19 m, above the temple roofs;
  // 15.03.47: a slimmer shaft.
  // 15.03.47 / 15.12.56 / 15.13.03: a dark copper-brown shaft ringed with raised bands.
  const copperSkin=K.weatheredMap(150347,(u,v,n,g)=>{
    const streak=14*n(63,9)+5*n(85,69)+6*n(37,3)+6*g;
    return [136+streak,76+streak,64+streak];
  },128,512);
  const copperPole=mat('#ffffff',.66,{map:copperSkin,metalness:.16}),copperBand=mat('#be866b',.51,{metalness:.35});
  cyl('Tall pink banded pillar',flagX,9.95,flagZ,.126,.207,17.5,copperPole,8);
  const bands=[];for(let i=0;i<38;i++)bands.push([flagX,1.2+i*.46,flagZ,.637-i*.0061,1,.637-i*.0061]);
  instances('Pink pillar pale bands',new THREE.CylinderGeometry(.355,.355,.028,8),copperBand,bands);
  K.beam(g,'Pink pillar rope',[flagX+.123,18.61,flagZ],[flagX+.3,1.12,flagZ],.012,K.M.cream);
  K.blocker(flagX,flagZ,1.68,1.68,.1,1.0);
  K.blocker(flagX,flagZ,.6,.6,1.0,18.7);
  // 15.02.27 / 15.15.51: the pale pole with iron pegs rises from the rear corner of the lamp plinth.
  // In 15.03.47 it almost aligns with the lamp. In 15.02.27 it is
  // clearly on the far side of the foot, opposite the little canopy.
  const poleX=lampX-.637,poleZ=lampZ+.208,poleBottom=.545,poleTop=10.475;
  const shaftMetal=mat('#b3ab96',.86,{metalness:.15,map:K.M.plaster.map});
  const collarMetal=mat('#67675c',.81,{metalness:.28});
  cyl('Separate pale metal pole',poleX,(poleTop+poleBottom)/2,poleZ,.070,.089,poleTop-poleBottom,shaftMetal,16,true);
  cyl('Pale pole plinth socket',poleX,poleBottom+.032,poleZ,.100,.116,.065,collarMetal,16);
  const poleBands=[];for(let i=0;i<7;i++)poleBands.push([poleX,.9+i*1.25,poleZ,1,1,1]);
  instances('Pale pole collars',new THREE.CylinderGeometry(.095,.095,.038,16),collarMetal,poleBands);
  // Iron climbing pegs are visible on the same pole in 15.02.27 / 15.13.03.
  for(let i=0;i<16;i++){const side=i%2?1:-1,y=1.3+i*.52;
    K.beam(g,'Pale pole iron climbing peg',[poleX+side*.062,y,poleZ],[poleX+side*.222,y+.011,poleZ],.014,dark);}
  // 15.02.00 and 15.10.30 place the Tulsi nearer the entrance-side wall,
  // leaving the central court open. Move the whole assembly, including its blocker.
  const tulsiStart=markAssembly();
  box('Tulsi lower blue course',31.8,.17,10.2,.85,.12,.85,blue);
  box('Tulsi red pedestal',31.8,.49,10.2,.60,.56,.60,red,true);
  box('Tulsi blue middle course',31.8,.65,10.2,.81,.12,.81,blue);
  box('Tulsi upper pot',31.8,.86,10.2,.49,.28,.49,red);
  cyl('Tulsi planted soil',31.8,1.01,10.2,.2,.2,.02,K.M.earth,10);
  K.beam(g,'Tulsi stems',[31.8,1.02,10.2],[31.8,1.6,10.2],.03,K.M.wood);
  const leafGeo=new THREE.SphereGeometry(1,7,5),leaves=[];
  for(let i=0;i<9;i++)leaves.push([31.8+Math.cos(i*2.3)*.13,1.17+i*.047,10.2+Math.sin(i*2.3)*.13,.09,.035,.05,0,i,0]);
  instances('Tulsi leaves',leafGeo,K.M.leaf,leaves);
  // 15.10.30: square wire guard encloses the plant above the stepped plinth.
  const tulsiWire=mat('#6f7161',.73,{metalness:.25}),cage=[];
  for(const side of [-1,1]){
    for(const d of [-.31,.31])box('Tulsi cage angle upright',31.8+side*.31,1.29,10.2+d,.018,.69,.018,tulsiWire);
    for(const y of [.96,1.63]){
      cage.push([31.8,y,10.2+side*.31,.64,.018,.018]);cage.push([31.8+side*.31,y,10.2,.018,.018,.64]);
    }
    for(let i=1;i<13;i++){
      const a=-.31+i*.62/13,y=.96+i*.67/13;
      cage.push([31.8+a,1.295,10.2+side*.31,.005,.67,.005]);cage.push([31.8+side*.31,1.295,10.2+a,.005,.67,.005]);
      cage.push([31.8,y,10.2+side*.31,.62,.005,.005]);cage.push([31.8+side*.31,y,10.2,.005,.005,.62]);
    }
  }
  instances('Tulsi fine square wire mesh',new THREE.BoxGeometry(1,1,1),tulsiWire,cage);
  for(const side of [-1,1]){
    for(const y of [.31,.49,.76,.91]){
      box('Tulsi pale masonry bed joint',31.8,y,10.2+side*.302,.60,.007,.008,whiteTrim);
      box('Tulsi pale masonry side joint',31.8+side*.302,y,10.2,.008,.007,.60,whiteTrim);
    }
    for(const x of [-.10,.12])box('Tulsi pedestal vertical mortar',31.8+x,.4,10.2+side*.304,.006,.17,.008,whiteTrim);
  }
  for(const d of [-.25,.25]){
    box('Tulsi top blue rim',31.8+d,1.01,10.2,.05,.055,.55,blue);
    box('Tulsi top blue rim',31.8,1.01,10.2+d,.45,.055,.05,blue);
  }
  moveAssembly(tulsiStart,-.5,-1.90);

  // 15.02.27 / 15.10.34 / 15.14.44: raised court-facing portico with a low
  // central entry. West of the entry (to the right on entering) the carved
  // frieze platform is the narrow great-bell hall; beyond it come the white
  // stair wall and the blue service bay. The east hall has two smaller bells.
  const porticoTop=.85,porticoLift=porticoTop-.602;
  const porticoMarble=mat('#ffffff',.42),porticoStone=mat('#6b4034',.9),porticoTread=mat('#8e2f22',.85);
  // 15.14.44 / 15.14.56: polished grey veining, shared by the slab and wall dado.
  porticoMarble.map=canvasMap(512,(c,s)=>{let n=5821;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    c.fillStyle='#9c9d92';c.fillRect(0,0,s,s);
    for(let i=0;i<26;i++){c.fillStyle=`rgba(${r()<.5?'180,180,174':'104,105,98'},${.18+r()*.25})`;c.fillRect(0,r()*s,s,4+r()*26);}
    c.lineWidth=1;for(let i=0;i<70;i++){c.strokeStyle=`rgba(${r()<.6?'231,232,225':'61,62,57'},${.2+r()*.35})`;let x=0,y=r()*s;c.beginPath();c.moveTo(x,y);while(x<s){x+=8+r()*20;y+=r()*10-5;c.lineTo(x,y);}c.stroke();}
    for(let x=0;x<=s;x+=s/2){c.fillStyle='rgba(44,45,41,.5)';c.fillRect(x-1,0,2,s);}
  });K.worldMap(porticoMarble,.3);
  const porticoRelief=mat('#6b4034',.9);porticoRelief.map=relief.map;
  for(const [x,w] of [[36.525,2.65],[44.0,7.5]]){
    // Filled bases meet a .15 m marble slab; the centre passage remains at court level.
    box('Courtyard portico masonry core',x,.40,7.015,w,.60,1.63,porticoStone);
    box('Courtyard portico raised marble platform',x,.775,7.015,w,.15,1.63,porticoMarble);
    K.surface(x,7.015,w,1.63,porticoTop);
    box('Courtyard portico dark carved plinth',x,.40,7.80,w,.60,.14,porticoStone);
    const n=Math.round(w/.4),pitch=(w-.30)/(n-1);
    for(let i=0;i<n;i++)panel('Courtyard portico inset relief panel',x-(n-1)*pitch/2+i*pitch,.40,7.88,.30,.32,porticoRelief);
    for(const y of [.17,.64])box('Courtyard portico frieze moulding',x,y,7.88,w,.06,.05,porticoStone);
    box('Courtyard portico marble lip',x,.775,7.87,w+.1,.15,.18,porticoMarble);
    // Two red tread blocks (.35/.60) then the marble platform (.85): three .25 rises,
    // inside the native .36 m step limit. The last helper tread is part of the marble slab.
    const start=g.children.length;
    steps('Courtyard portico side access',x<39?36.15:46.55,8.19,.75,.85,.1,porticoTop,'-z',3,porticoTread,whiteTrim);
    const treads=g.children.slice(start).filter(o=>/Courtyard portico side access tread /.test(o.name));
    for(const o of treads)K.surface(o.position.x,o.position.z,.75,.85/3,o.position.y+.06);
    const last=treads[2];last.material=porticoMarble;
    // The marble lip already covers the back of the final tread. Trim that overlap so
    // two coplanar cap faces cannot flicker, retaining the full walkable top rectangle.
    const front=last.position.z+.85/6,back=7.96;
    last.scale.z=(front-back)/(.85/3);last.position.z=(front+back)/2;
  }
  for(const [x,w] of [[36.33,1.95],[44.28,7.15]])box('Bell hall grey marble dado',x,1.075,6.24,w,.45,.04,porticoMarble);
  box('Bell hall west grey marble dado',35.36,1.075,7.285,.04,.45,2.53,porticoMarble);
  for(const x of [35.45,47.3]){
    box('Courtyard portico square white pier',x,(porticoTop+3.65)/2,7.58,.46,3.65-porticoTop,.46,white,true);
    box('Courtyard portico pier red foot',x,porticoTop+.31,7.58,.61,.62,.61,red);
  }
  for(const x of [37.55,40.65,43.2,45.5]){
    carvedColumn('Courtyard bell bay carved column',x,7.57,porticoTop,3.04-porticoLift,.86);
    box('Courtyard bell column red plinth',x,porticoTop+.33,7.57,.74,.66,.74,red);
    panel('Courtyard bell column outward carving',x,1.63+porticoLift,7.87,.40,.62,relief);
  }
  for(const [x,w] of [[36.5,1.72],[41.93,2.10],[44.35,1.86],[46.4,1.34]])scallop('Courtyard portico scalloped arch',x,7.58,w,3.82,.26,whiteTrim,.43);
  box('Courtyard portico ceiling slab',44.0,3.94,7.05,7.6,.22,1.85,white);
  box('Bell hall ceiling slab',36.525,3.94,7.05,2.75,.22,1.85,white);
  // White wall between the service bay and the bell hall: red dado over the
  // red-outlined tiled plinth, and a blue-framed door with the gallery stair
  // rising inside it.
  {const wallZ=7.45,x0=30.95,x1=35.25,d0=34.0,d1=34.95,dc=(d0+d1)/2,sill=porticoTop,head=3.07;
    for(const [a,b] of [[x0,d0],[d1,x1]]){
      box('Stair door white wall',(a+b)/2,2.0,wallZ,b-a,3.92,.3,white,true);
      box('Stair door wall red dado',(a+b)/2,.87,wallZ+.155,b-a,.5,.02,red);
      box('Stair door wall tiled plinth',(a+b)/2,.31,wallZ+.16,b-a,.62,.03,outlinedPlinth);
    }
    // The door stays fixed; the paired 45-degree view extends this plain wall west.
    box('Stair door white lintel wall',dc,(head+3.96)/2,wallZ,d1-d0,3.96-head,.3,white);
    for(const x of [d0+.04,d1-.04])box('Stair door blue frame jamb',x,(sill+head)/2,wallZ+.16,.08,head-sill,.06,blue);
    for(const y of [head-.02,head-.36])box('Stair door blue frame head',dc,y,wallZ+.16,d1-d0,.07,.06,blue);
    box('Stair door pale transom glass',dc,head-.19,wallZ+.13,d1-d0-.16,.26,.02,whiteTrim);
    // (15.15.11) The stairwell back sat in front of the portico wall as a dark strip; set it behind the wall face.
    box('Stair door dark stairwell back',dc,1.9,Math.max(wallZ-1.6,6.25),d1-d0,2.6,.05,dark);
    // The bell hall's white west wall closes the stair from the hall side.
    box('Bell hall white west wall',x1+.05,2.28,6.7,.1,3.36,1.7,white,true);
    box('Stair enclosure white east wall',d0-.02,2.28,wallZ-.95,.06,3.36,1.3,white);
    for(let i=0;i<5;i++)box('Gallery stair tread seen through the door',dc,sill+.1+i*.19,wallZ-.35-i*.24,d1-d0-.04,.19,.26,oldStone);
    K.blocker(dc,wallZ-.4,d1-d0,.9,sill,head);
    floor('Stair door threshold',dc,wallZ+.1,d1-d0,.5,sill,porticoMarble);
    const accessStart=g.children.length;
    steps('Stair door front steps',dc,wallZ+.75,1.1,.9,.02,sill,'-z',3);
    const topTread=g.children.slice(accessStart).find(o=>o.name==='Stair door front steps tread 3');
    topTread.scale.z=.25/.30;topTread.position.z=wallZ+.475; // flush with threshold, no overlapping top faces
  }
  // Blue scalloped service bay underneath the left-hand upper windows.
  const serviceStart={children:g.children.length,colliders:K.colliders.length,surfaces:K.surfaces.length,ramps:K.ramps.length};
  // 15.10.30 / 15.10.43: a 2.7 m deep porch with an open scalloped west
  // side and one raised inner step. Rear wall and door are behind that step.
  box('Courtyard left service bay blue back',32.0,2.195,4.90,3.35,2.70,.14,paleBlue,true);
  box('Courtyard left service bay dark door',32.0,2.09,4.98,1.45,2.45,.06,dark);
  box('Service bay east return wall',33.68,2.195,6.245,.14,2.70,2.69,paleBlue,true);
  for(const x of [30.35,33.65]){
    cyl('Courtyard service bay round blue pier',x,2.35,7.59,.145,.145,2.52,paleBlue,20);
    cyl('Courtyard service bay red column foot',x,.90,7.59,.151,.151,.60,red,20);
    K.blocker(x,7.59,.32,.32,.602,3.61);
  }
  // 15.10.30 / 15.10.43: distinct curled lobes and small downward cusps,
  // rather than a sine-wave edge. Mirror the left silhouette at its crown.
  const archOpening=new THREE.Path(),archScale=y=>2.90+(y-2.90)*.84;
  const lobes=[
    [[-1.625,2.90],[-1.41,2.84],[-1.31,2.99],[-1.28,3.08]],
    [[-1.28,3.08],[-1.22,3.20],[-1.11,3.22],[-1.05,3.13]],
    [[-1.05,3.13],[-1.08,3.32],[-.83,3.46],[-.76,3.29]],
    [[-.76,3.29],[-.80,3.50],[-.54,3.64],[-.47,3.47]],
    [[-.47,3.47],[-.44,3.58],[-.12,3.51],[0,3.64]],
  ];
  archOpening.moveTo(-1.625,2.90);
  for(const [,a,b,c] of lobes)archOpening.bezierCurveTo(a[0],archScale(a[1]),b[0],archScale(b[1]),c[0],archScale(c[1]));
  for(const [a,b,c] of [...lobes].reverse())archOpening.bezierCurveTo(-c[0],archScale(c[1]),-b[0],archScale(b[1]),-a[0],archScale(a[1]));
  const archContour=archOpening.getPoints(16);
  const bayArchShape=new THREE.Shape();bayArchShape.moveTo(-1.625,3.71);bayArchShape.lineTo(1.625,3.71);
  for(const p of [...archContour].reverse())bayArchShape.lineTo(p.x,p.y);
  bayArchShape.closePath();mesh('Courtyard left service bay scalloped arch',new THREE.ExtrudeGeometry(bayArchShape,{depth:.20,bevelEnabled:false}),paleBlue,32,0,7.50);
  const sideArch=mesh('Service bay west side scalloped arch',new THREE.ExtrudeGeometry(bayArchShape,{depth:.18,bevelEnabled:false}),paleBlue,30.35,0,6.245);sideArch.rotation.y=Math.PI/2;sideArch.scale.x=2.69/3.25;
  const rimShape=new THREE.Shape();rimShape.moveTo(archContour[0].x,archContour[0].y);
  for(const p of archContour.slice(1))rimShape.lineTo(p.x,p.y);
  for(const p of [...archContour].reverse())rimShape.lineTo(p.x,p.y+.012);rimShape.closePath();
  const archRim=new THREE.ExtrudeGeometry(rimShape,{depth:.012,bevelEnabled:false});
  mesh('Service bay worn pale arch edge',archRim,whiteTrim,32,0,7.702);
  const sideRim=mesh('Service bay worn pale side arch edge',archRim,whiteTrim,30.336,0,6.245);sideRim.rotation.y=Math.PI/2;sideRim.scale.x=2.69/3.25;
  cyl('Service bay rear blue pier',30.35,2.35,4.98,.145,.145,2.52,paleBlue,20);
  K.blocker(30.35,4.98,.32,.32,.823,3.61);
  const bayCeiling=box('Service bay flat porch ceiling',32,3.77,6.40,3.65,.12,3.3,white);K.roofs.push(bayCeiling);
  floor('Side bay red oxide platform',32,6.44,3.34,3.08,.613,oxideFloor);
  floor('Service bay west hall connection',30.14,7.10,.45,1.4,.613,oxideFloor);
  floor('Service bay raised inner floor',32,5.62,3.34,1.44,.823,oxideFloor,.21);
  box('Service bay inner step riser',32,.718,6.335,3.34,.21,.03,red);
  box('Side bay red platform edge',32,.59,7.98,3.35,.09,.04,red);
  box('Side bay pale masonry plinth',32,.32,7.97,3.35,.43,.035,outlinedPlinth);
  steps('Side bay central approach steps',32,8.24,1.04,.92,.1,.613,'-z',3);
  // Rotational profiles give the bells a hollow flared mouth, not a cone.
  const bronze=mat('#d6b49c',.65,{metalness:.20,side:THREE.DoubleSide});
  bronze.map=canvasMap(256,(c,n)=>{
    c.fillStyle='#c78d59';c.fillRect(0,0,n,n);
    for(let i=0;i<1000;i++){c.fillStyle=i%3?'#553f2422':'#dbbf8233';c.fillRect(rand()*n,rand()*n,2+rand()*10,2+rand()*6);}
    for(const y of [12,32,182,215]){c.fillStyle='#583b29';c.fillRect(0,y,n,2);}
  });
  function bell(name,x,bottom,z,size,material=bronze){
    const profile=[[.52,0],[.55,.04],[.55,.10],[.46,.15],[.37,.25],[.30,.44],[.27,.84],[.28,1.03],[.23,1.13],[.12,1.18],[.10,1.12],[.23,1.04],[.22,.84],[.25,.43],[.33,.23],[.43,.13],[.49,.07],[.49,0]];
    const body=mesh(name,new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r*size,y*size)),40),material,x,bottom,z);
    cyl(name+' crown',x,bottom+1.19*size,z,.09*size,.12*size,.14*size,material,16);
    cyl(name+' dark clapper',x,bottom-.04*size,z,.045*size,.065*size,.35*size,dark,12);
    return body;
  }
  // The user-selected 180653 (2013) shows a raised corrugated shutter above
  // a dark service opening; 15.10.43 (2011) shows the older panelled door.
  const doorSilver=mat('#aeb5af',.42,{metalness:.62});
  box('Side bay raised rolling shutter',32,3.20,5.08,1.48,.49,.09,doorSilver);
  for(let y=2.97;y<3.44;y+=.065)box('Side bay raised shutter corrugation',32,y,5.145,1.47,.023,.035,oldStone);
  box('Side bay shutter lower rail',32,2.95,5.15,1.53,.055,.05,doorSilver);
  for(const [x,z,y] of [[30.72,7.0,2.71],[31.35,6.68,2.98],[33.0,6.68,2.96]]){
    bell('Side bay small suspended bell',x,y,z,.20);
    K.beam(g,'Side bay bell cord',[x,3.54,z],[x,y+.27,z],.010,dark);
  }
  box('Side bay fluorescent tube',32,3.29,6.59,1.10,.05,.06,whiteTrim);
  const vesselBlue=mat('#688b94',.68);
  const vessel=mesh('Side bay rounded water vessel',new THREE.SphereGeometry(1,20,12),vesselBlue,30.98,.82,7.46);vessel.scale.set(.20,.22,.19);
  cyl('Side bay water vessel neck',30.96,1.03,7.46,.067,.075,.13,vesselBlue,14);
  cyl('Side bay vessel dark mouth',30.96,1.10,7.46,.053,.053,.01,dark,14);
  box('Side bay blue collection box',33.0,.87,7.30,.43,.53,.36,vesselBlue,true);
  box('Side bay collection box lid',33.0,1.15,7.30,.47,.035,.40,vesselBlue);
  box('Side bay collection slot',33.0,.95,7.49,.17,.023,.008,dark);
  for(const y of [.69,1.02])box('Side bay box hinge',33.19,y,7.495,.025,.08,.014,doorSilver);
  // Paired 15.10.34 / 15.10.30: the blue bay is recessed west of the
  // foreground round column, inside the road building, beside the chair hall.
  // Preserve the door at x=34.475; do not move the complete entrance facade.
  moveAssembly(serviceStart,-5.2,0);
  floor('Service bay chair platform connection',24.68,7.10,1.0,1.4,.613,oxideFloor);
  // White window wall connects the recessed blue bay to the wider plain stair wall.
  // Build around the opening rather than covering a solid wall with a black panel.
  {const left=28.55,right=30.95,w0=29.10,w1=30.55,bottom=1.13,top=2.85,z=7.45;
    for(const [a,b] of [[left,w0],[w1,right]])
      box('Service window white wall pier',(a+b)/2,2,z,b-a,3.92,.3,white,true);
    box('Service window white wall below',(w0+w1)/2,(.04+bottom)/2,z,w1-w0,bottom-.04,.3,white,true);
    box('Service window white wall above',(w0+w1)/2,(top+3.96)/2,z,w1-w0,3.96-top,.3,white,true);
    box('Service window dark recess',(w0+w1)/2,(bottom+top)/2,z-.10,w1-w0,top-bottom,.025,dark);
    for(const x of [w0,w1])box('Service window blue jamb',x,(bottom+top)/2,z+.16,.09,top-bottom+.12,.10,blue);
    for(const y of [bottom,(bottom+top)/2,top])box('Service window blue rail',(w0+w1)/2,y,z+.16,w1-w0+.12,.075,.10,blue);
    for(let y=bottom+.12;y<top;y+=.16)box('Service window pale horizontal bar',(w0+w1)/2,y,z+.19,w1-w0,.025,.03,whiteTrim);
    for(const x of [29.70,29.90])box('Service window pale vertical bar',x,(bottom+top)/2,z+.19,.025,top-bottom,.03,whiteTrim);
    box('Service window red dado',(left+right)/2,.87,z+.155,right-left,.5,.02,red);
    box('Service window tiled plinth',(left+right)/2,.31,z+.16,right-left,.62,.03,outlinedPlinth);
  }
  // 15.14.44: the wider bell bay has a dark cast-bronze bell and a drum suspended by its rim.
  const bellX=36.55,bellZ=7.65;
  box('Great bell heavy timber suspension beam',bellX,3.39,7.25,.31,.25,1.6,K.M.wood);
  // User's note: no pier on the court side of the bell; the beam is carried by the rear pier.
  for(const z of [6.8]){
    const pierTop=3.355;
    box('Great bell white suspension pier',bellX,(porticoTop+pierTop)/2,z,.5,pierTop-porticoTop,.42,white,true);
    box('Great bell white pier stepped base',bellX,porticoTop+.35,z,.72,.7,.56,white);
    box('Great bell white pier middle step',bellX,1.55+porticoLift,z,.6,.5,.48,white);
    box('Great bell pier red foot',bellX,porticoTop+.04,z,.78,.08,.62,red);
  }
  // Preserve the owner's full-size bell and lone rear pier. Only the bell hardware and
  // lower rope ends rise with the floor; the timber beam and upper anchors stay fixed.
  const bellPatina=K.weatheredMap(81174,(u,v,noise,grit)=>{
    const wear=noise(5,3)*11+noise(31,23)*6+grit*4;
    const lowerRim=v>.881?22:0;
    const groove=[.43,.48,.69,.76].some(y=>Math.abs(v-y)<.0039)?15:0;
    const polish=16*Math.max(0,noise(3,2));
    return [146+wear+polish-lowerRim-groove,94+wear+polish-lowerRim-groove,77+wear*.85-lowerRim*.7-groove];
  },256,256);
  const greatBellFinish=mat('#ffffff',.67,{map:bellPatina,metalness:.24,side:THREE.DoubleSide});
  bell('Great bronze temple bell',bellX,1.19+porticoLift,bellZ,1.10,greatBellFinish);
  for(const dx of [-.14,.14]){
    const handle=mesh('Great bell bronze suspension handle',new THREE.TorusGeometry(.16,.038,10,20),greatBellFinish,bellX+dx,2.58+porticoLift,bellZ);handle.rotation.y=dx<0?-.3:.3;
  }
  const rope=mat('#b7934c');
  for(let i=0;i<7;i++){
    const dx=(i-3)*.041;
    K.beam(g,'Great bell thick rope bundle',[bellX+dx,3.53,bellZ-.18],[bellX+dx+.04,2.65+porticoLift,bellZ+.03],.033,rope);
    K.beam(g,'Great bell rope return',[bellX+dx,3.53,bellZ+.18],[bellX+dx+.04,2.65+porticoLift,bellZ+.03],.027,rope);
  }
  for(const y of [2.69,2.76,2.83]){
    const knot=mesh('Great bell rope binding',new THREE.TorusGeometry(.19,.026,7,20),rope,bellX,y+porticoLift,bellZ);knot.rotation.x=Math.PI/2;
  }
  const pull=new THREE.CatmullRomCurve3([new THREE.Vector3(bellX,1.15+porticoLift,bellZ),new THREE.Vector3(bellX-.12,.85+porticoLift,bellZ+.02),new THREE.Vector3(bellX-.04,.69+porticoLift,bellZ+.05),new THREE.Vector3(bellX+.17,.85+porticoLift,bellZ+.05)]);
  mesh('Great bell looped clapper rope',new THREE.TubeGeometry(pull,20,.017,6,false),rope);
  K.blocker(bellX,bellZ,1.24,1.24,1.1+porticoLift,2.65+porticoLift);
  // The suspended drum is beside the large bell, as in the close-up 15.14.44.
  const drumX=bellX+.8,drumZ=6.6;
  const drum=new THREE.Group();drum.name='Suspended temple drum';drum.position.set(drumX,1.5,drumZ);drum.rotation.x=.62;drum.rotation.z=-.32;drum.scale.setScalar(.72);g.add(drum); // 15.14.44: about 0.75 m across
  mesh('Temple drum wooden shell',new THREE.CylinderGeometry(.45,.31,.65,32),K.M.wood,0,0,0,drum);
  const drumHide=mat('#bcb6a7',.88,{map:K.M.plaster.map});
  for(const y of [-.325,.325]){
    const radius=y>0?.45:.31;
    mesh('Temple drum hide head',new THREE.CylinderGeometry(radius,radius,.025,32),drumHide,0,y,0,drum);
    const rim=mesh('Temple drum rim',new THREE.TorusGeometry(radius,.022,8,32),K.M.wood,0,y,0,drum);rim.rotation.x=Math.PI/2;
  }
  for(let i=0;i<22;i++){
    const a=i*Math.PI/11,b=a+.15;
    K.beam(drum,'Temple drum rope lacing',[Math.cos(a)*.456,.325,Math.sin(a)*.456],[Math.cos(b)*.32,-.325,Math.sin(b)*.32],.012,rope);
  }
  drum.updateMatrix();
  const rimAnchors=[-.27,.27].map(x=>new THREE.Vector3(x,.325,-.36).applyMatrix4(drum.matrix));
  const drumJunction=rimAnchors[0].clone().add(rimAnchors[1]).multiplyScalar(.5).add(new THREE.Vector3(0,.27,0));
  K.beam(g,'Temple drum hanging chain',[drumJunction.x,3.89,drumJunction.z],drumJunction.toArray(),.018,dark);
  for(const anchor of rimAnchors)K.beam(g,'Temple drum rim suspension strap',drumJunction.toArray(),anchor.toArray(),.022,dark);
  for(const x of [44.35]){
    bell('Courtyard smaller hanging bell',x,2.60,7.65,.43,mat('#8a7650',.55,{metalness:.55}));
    K.beam(g,'Courtyard smaller bell chain',[x,3.72,7.65],[x,3.12,7.65],.025,dark);
  }
  // 15.10.34 / 15.02.27 / 15.14.51 (user's note): either side of the passage a round turned grey
  // stone column stands 1.6 m behind the square carved pillar, on a carved block, and a bronze bell
  // hangs on a chain midway between the two. Authored at the final (moved-out) front line.
  {const greyStone=mat('#a3a299',.95),dullBrass=mat('#8a7650',.55,{metalness:.55}),front=8.57;
   const profile=[[.205,0],[.205,.62],[.235,.66],[.235,.76],[.195,.80],[.195,.98],[.27,1.08],[.30,1.20],[.27,1.32],[.205,1.40],[.205,1.46],[.33,1.56],[.34,1.66],[.26,1.74]];
   for(const x of [37.55,40.65]){const back=front-(x<39?1.3:1.6); // west: clear of the drum
     box('Passage round column carved base block',x,(porticoTop+1.46)/2,back,.50,1.46-porticoTop,.50,greyStone);
     for(const y of [porticoTop+.06,1.44])box('Passage round column base moulding',x,y,back,.58,.09,.58,greyStone);
     panel('Passage round column base relief',x,1.11,back+.255,.34,.48,relief);
     const shaft=mesh('Passage round turned stone column',new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),24),greyStone,x,1.48,back);shaft.castShadow=shaft.receiveShadow=true;
     box('Passage round column square capital',x,3.40,back,.66,.30,.66,greyStone);
     box('Passage round column capital cap',x,3.65,back,.78,.20,.78,white);
     K.blocker(x,back,.5,.5,porticoTop,3.75);
     {const beam=scallop('Passage bell scalloped beam',x,0,1.14,3.82,.24,whiteTrim,.36);beam.rotation.y=Math.PI/2;beam.position.set(x-.12,0,(front+back)/2);}
     bell('Passage hanging bronze bell',x,2.78,(front+back)/2,.46,dullBrass);
     K.beam(g,'Passage bell rusted chain',[x,3.78,(front+back)/2],[x,3.33,(front+back)/2],.03,dark);
   }}
  // Little lamp canopy projects toward the entrance from the black pole's base.
  // temple-upper-center.jpg: the little roof is weathered timber (128,104,82), not metal; as brass its
  // underside filled the view with a dark olive slab when one stood beneath it.
  const shelterRoof=box('Small lamp shelter roof',lampX,1.88,lampZ-.85,1.30,.07,1.22,mat('#836e56',.86,{map:K.M.plaster.map})); // starts at the shaft face, not through it
  shelterRoof.rotation.x=-.07; // (a trailing comment had swallowed this tilt)
  shelterRoof.updateMatrix();
  for(const side of [-1,1]){
    const bearing=new THREE.Vector3(side*.60,-.026,-.56).applyMatrix4(shelterRoof.matrix);
    K.beam(g,'Lamp shelter slender leg',[lampX+side*.63,.1,lampZ-1.47],bearing.toArray(),.025,metalPole);
  }
  // User's note: no small brass oil lamp here (it stood through the pole's plinth).

  // 15.08.04 / 15.08.10 / 15.08.42: lowered stone aisles surround a
  // raised pillared mandapa. The front hall has marble-clad column bases.
  // Footprint and bay spacing are inferred within the photographed exterior.
  // 15.08.10 / 15.08.42 / sanctum photos: weathered grey granite, not tan.
  const sanctumStone=K.M.plaster.clone();sanctumStone.color.set('#8f928b');sanctumStone.roughness=.88;
  const pierStone=mat('#99988d',.93,{map:carvedGrain,bumpMap:carvedGrain,bumpScale:.004,flatShading:true});
  K.worldMap(pierStone,2.5);
  const pierSection=new THREE.Shape();
  pierSection.moveTo(-.36,-.5);
  for(const [x,z] of [[.36,-.5],[.5,-.36],[.5,.36],[.36,.5],[-.36,.5],[-.5,.36],[-.5,-.36]])pierSection.lineTo(x,z);
  pierSection.closePath();
  const pierShaft=new THREE.ExtrudeGeometry(pierSection,{depth:1,bevelEnabled:false});pierShaft.rotateX(-Math.PI/2);
  function innerColumn(n,x,z,base,h,scale=1,carved=false){
    const w=.38*scale,shaft=mesh(n+' shaft',pierShaft,pierStone,x,base,z);shaft.scale.set(w,h,w);
    K.blocker(x,z,w,w,base,base+h);
    // The plain ledge piers have a squared shaft, stepped foot and a short belt.
    squareStoneCourse(n+' moulded foot',x,base,z,
      [[0,0],[.75*scale,0],[.75*scale,.085],[.56*scale,.14],[.52*scale,.23],[w,.27],[0,.27]],pierStone);
    squareStoneCourse(n+' narrow stone belt',x,base+h*.48,z,
      [[0,-.105],[w,-.105],[.49*scale,-.074],[.49*scale,.073],[w,.104],[0,.104]],pierStone);
    squareStoneCourse(n+' stepped neck',x,base+h-.35,z,
      [[0,0],[w,0],[.62*scale,.11],[.62*scale,.19],[0,.19]],pierStone);
    box(n+' stone collar',x,base+h-.08,z,.88*scale,.16,.88*scale,pierStone);
    for(const side of [-1,1])box(n+' stepped corbel',x+side*.30*scale,base+h-.16,z,.40*scale,.20,.35*scale,sanctumStone);
    // The front-hall piers in 15.08.10 carry arched relief panels above their marble feet.
    if(!carved)return;
    const panelWidth=.52*scale;
    box(n+' relief panel block',x,base+.51,z,panelWidth,.56,panelWidth,pierStone);
    for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2])
      addStoneNiche(n+' relief panel',x+(panelWidth/2-.005)*Math.sin(yaw),base+.245,z+(panelWidth/2-.005)*Math.cos(yaw),yaw,panelWidth*.83,.48,pierStone,.5);
  }
  // 15.08.04 / 15.08.42: uneven rectangular stone slabs, narrow dark
  // joints and localized damp wear. World UVs keep slab sizes consistent.
  let pavingSeed=721;const pavingRand=()=>{pavingSeed=(1664525*pavingSeed+1013904223)>>>0;return pavingSeed/4294967296;};
  const slabs=[],stains=[];
  for(let row=0;row<6;row++){
    let x=0;while(x<1024){const w=Math.min(1024-x,150+pavingRand()*110);slabs.push({x,y:row*1024/6,w,h:1024/6,tone:120+pavingRand()*45});x+=w;}
  }
  for(let i=0;i<95;i++)stains.push({x:pavingRand()*1024,y:pavingRand()*1024,rx:8+pavingRand()*65,ry:5+pavingRand()*30,a:pavingRand()*Math.PI});
  const pavingMap=kind=>canvasMap(1024,(c,n)=>{
    c.fillStyle=kind==='color'?'#4d4a41':kind==='bump'?'#404040':'#eeeeee';c.fillRect(0,0,n,n);
    for(const q of slabs){
      c.fillStyle=kind==='color'?`rgb(${q.tone},${q.tone-5},${q.tone-17})`:kind==='bump'?'#b6b6b6':'#d9d9d9';
      c.fillRect(q.x+1.1,q.y+1.1,q.w-2.2,q.h-2.2);
      c.strokeStyle=kind==='color'?'#d3c9af38':kind==='bump'?'#929292':'#cccccc';c.lineWidth=1.5;c.strokeRect(q.x+3,q.y+3,q.w-6,q.h-6);
    }
    if(kind!=='bump')for(const q of stains){
      for(let layer=0;layer<22;layer++){
        const scale=1-layer/24;c.fillStyle=kind==='color'?'#342e2306':'#55555509';c.beginPath();
        for(let k=0;k<28;k++){
          const a=k*Math.PI/14,r=scale*(1+.23*Math.sin(a*3+q.a)+.13*Math.cos(a*7+q.x));
          const dx=Math.cos(a)*q.rx*r,dy=Math.sin(a)*q.ry*r;
          const x=q.x+dx*Math.cos(q.a)-dy*Math.sin(q.a),y=q.y+dx*Math.sin(q.a)+dy*Math.cos(q.a);
          if(k)c.lineTo(x,y);else c.moveTo(x,y);
        }
        c.closePath();c.fill();
      }
    }
    // Fine grain stays finer than the joints rather than looking like blocks.
    let grainSeed=89;for(let i=0;i<18000;i++){
      grainSeed=(grainSeed*1664525+1013904223)>>>0;const x=grainSeed%1024,y=(grainSeed>>>10)%1024;
      c.fillStyle=kind==='color'?(i%2?'#eee1c513':'#211e1815'):kind==='bump'?(i%2?'#d0d0d026':'#70707026'):'#99999915';c.fillRect(x,y,1.5,1.5);
    }
  });
  const innerPavingMaterial=mat('#ffffff',.94,{map:pavingMap('color'),roughnessMap:pavingMap('roughness'),bumpMap:pavingMap('bump'),bumpScale:.007});
  for(const texture of [innerPavingMaterial.roughnessMap,innerPavingMaterial.bumpMap])if(texture)texture.colorSpace=THREE.NoColorSpace;
  function innerPaving(n,x,z,w,d,top){
    floor(n,x,z,w,d,top,innerPavingMaterial);
    const geo=g.children[g.children.length-1].geometry,position=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(x+position.getX(i))/4,(z+position.getZ(i))/4);
    uv.needsUpdate=true;
  }
  innerPaving('Inner sanctum continuous stone aisle',39,24.45,14.1,10.0,.55);
  // 15.08.42 / 'temple inner sanctum, left side': the aisle's slabs are a warm pink-buff stone
  // (167,135,115 and 182,157,144 beside a neutral white sleeve and cloth) where the shared paving
  // rendered grey-green (143,146,130); the ledge tops keep the grey paving.
  {const aislePaving=innerPavingMaterial.clone();aislePaving.color.set('#ffd6cc');g.children[g.children.length-1].material=aislePaving;}
  const innerPlatformStone=mat('#a8776a',.95);
  for(const x of [34.3,43.7]){
    // User: these platforms stand about a metre above the aisle (15.08.10).
    box('Inner entrance raised platform',x,1.05,18.15,7.5,.96,2.5,innerPlatformStone,true); // 15.08.10: pinkish-brown carved stone faces
    floor('Inner entrance polished platform',x,18.15,7.58,2.58,1.55,dado); // coping overhangs the faces (no coplanar flicker)
  }
  const pierMarble=porticoMarble.clone();
  if(pierMarble.map){pierMarble.map=pierMarble.map.clone();pierMarble.map.center.set(.5,.5);pierMarble.map.rotation=Math.PI/2;}
  for(const x of [34.8,37.3,40.7,43.2]){
    box('Inner hall marble column pedestal',x,1.83,18.8,.78,.56,.78,pierMarble,true);
    innerColumn('Inner hall carved stone column',x,18.8,2.11,1.58,.63,true);
  }
  // The two front platforms leave the central entrance passage lower and clear.
  // West (15.08.42): the piers stand at the edge of a ledge about 1.45 m deep, on red base slabs,
  // and the aisle beside the mandapa is about 3 m wide (it was 2.05).
  {const x=33.05,pierRed=mat('#8c3a30',.9);
    box('Inner side raised stone ledge',32.65,1.05,24.5,1.45,.96,8.0,sanctumStone,true);
    innerPaving('Inner side ledge paving',32.65,24.5,1.53,8.08,1.55);
    for(const z of [21.1,23.5,25.9,28.0]){innerColumn('Inner perimeter stone column',x,z,1.55,1.93,.9);
      box('Inner perimeter column red base slab',x,1.61,z,.70,.12,.70,pierRed);}
    box('Inner perimeter heavy stone lintel',x,3.54,24.5,2.5,.30,8.4,sanctumStone);
  }
  // East (owner's note with 'temple inner sanctum, left side': a blue wall and a room, not an open
  // platform): a bright blue wall rises from a narrow grey ledge with a sloping top; above its sill
  // blue posts frame white slatted panels; three stepped dark stone slabs form the eave; a blue
  // plank door closes the far end beside the rear ledge. The room lies between this wall and the
  // shrine's east wall. The aisle is about 3.2 m wide.
  {const roomBlue=mat('#1f8fc8',.8),slat=mat('#c9cabf'),eaveStone=mat('#3a3835',.95),zc=24.975,len=8.95;
    box('Inner east narrow stone ledge',45.25,.95,24.5,.5,.8,8.0,sanctumStone,true);
    const cap=box('Inner east ledge sloping cap',45.25,1.375,24.5,.53,.05,8.0,sanctumStone);cap.rotation.z=.13;
    box('Inner east blue room wall',45.6,1.225,zc,.2,1.35,len,roomBlue,true);
    box('Inner east blue room upper wall',45.62,2.45,zc,.16,1.1,len,roomBlue,true);
    box('Inner east blue room front wall',46.85,1.775,20.42,2.3,2.45,.16,roomBlue,true);
    for(let k=0;k<=8;k++)box('Inner east blue room post',45.5,2.175,20.5+k,.15,1.65,.15,roomBlue);
    const slats=[];
    for(let k=0;k<4;k++){const z=21.0+k;
      box('Inner east white slatted panel',45.525,2.45,z,.03,1.0,.8,whiteTrim);
      for(let i=0;i<12;i++)slats.push([45.505,2.0+i*.082,z,.02,.03,.76]);}
    instances('Inner east slatted panel louvre',new THREE.BoxGeometry(1,1,1),slat,slats);
    box('Inner east blue plank door',44.95,2.275,28.75,.9,1.45,.06,blue);
    for(const dx of [-.5,.5])box('Inner east blue plank door frame',44.95+dx,2.275,28.75,.10,1.45,.10,roomBlue);
    for(const dx of [-.225,0,.225])box('Inner east blue plank door joint',44.95+dx,2.275,28.715,.012,1.40,.012,vividBlue);
    [[45.2,3.06],[44.95,3.18],[44.7,3.30]].forEach(([x0,y])=>{const s=box('Inner east stepped stone eave slab',(x0+47.98)/2,y,zc,47.98-x0,.12,len+.3,eaveStone);K.roofs.push(s);});
  }
  // 15.08.42 / 'temple inner sanctum, left side': the rear ledge is as high as the side ledges and
  // meets them at the corners; its face is pinkish-red stone, and a two-step stone block stands
  // against it in each corner under the end bay (shown, not walkable).
  // Measured against the floor in the same frame (15.08.42: ledge 145,107,98 by floor 196,179,163; 'left side':
  // 122,103,101 by 195,176,163) the render came out 203,190,178 and 223,204,193 by floors of 218 and 225: under
  // the indoor exposure the old '#86635a' washed out to pale salmon. About a third of its brightness matches.
  box('Inner rear raised ledge',39,1.05,28.92,14.1,.96,1.05,mat('#4e3835',.95),true);
  innerPaving('Inner rear ledge paving',39,28.92,14.1,1.05,1.55);
  for(const x of [33.85,44.1]){
    box('Inner rear corner stone step block',x,.715,28.02,.9,.33,.25,sanctumStone,true);
    box('Inner rear corner stone step block',x,.88,28.27,.9,.66,.25,sanctumStone,true);}
  // 15.08.42: a black steel post stands in the west aisle at the mandapa's rear corner, just outside
  // its eave, up to the skylight frame.
  {const steelBlack=mat('#1f2022',.6);
   box('Inner aisle black steel post',35.93,2.6,26.9,.10,4.1,.10,steelBlack,true);
   box('Inner aisle black steel post base plate',35.93,.565,26.9,.5,.03,.5,steelBlack);}
  // 15.08.42: the perimeter column ledges have recessed relief panels,
  // narrow dividing ribs and layered projecting copings. Individual figures are
  // unresolved; use subdued foliage relief instead of inventing deity portraits.
  const ledgeRecess=sanctumStone.clone(),ledgeRelief=sanctumStone.clone();
  ledgeRecess.color.set('#999683');ledgeRelief.color.set('#a6a18e');
  ledgeRecess.roughness=ledgeRelief.roughness=.98;
  const recesses=[],ribs=[],foliage=[];
  function ledgeFace(cx,cz,length,yaw){
    const place=(u,y,out,w,h,d,angle=0)=>{
      const c=Math.cos(yaw),sn=Math.sin(yaw);
      return [cx+c*u+sn*out,y,cz-sn*u+c*out,w,h,d,0,yaw,angle];
    };
    for(const [y,h,out,d] of [[.593,.045,.012,.055],[.915,.045,.014,.055],[.976,.035,.042,.10]])
      ribs.push(place(0,y,out,length,h,d));
    const count=Math.floor(length/.72),spacing=length/count;
    for(let j=0;j<count;j++){
      const u=-length/2+(j+.5)*spacing;
      recesses.push(place(u,.754,.008,spacing-.09,.265,.018));
      for(const side of [-1,1])ribs.push(place(u+side*(spacing/2-.027),.755,.031,.046,.275,.044));
      // A shallow central stem and paired leaves catch light as real relief.
      ribs.push(place(u,.753,.028,.013,.207,.018));
      for(let row=0;row<3;row++)for(const side of [-1,1]){
        const y=.684+row*.060,du=side*(.040+row*.012);
        foliage.push(place(u+du,y,.025,.029,.047,.009,-side*.60));
      }
      foliage.push(place(u,.856,.025,.025,.026,.010));
    }
  }
  ledgeFace(33.375,24.5,8,Math.PI/2);
  ledgeFace(45.0,24.5,8,-Math.PI/2);
  instances('Inner ledge recessed relief fields',new THREE.BoxGeometry(1,1,1),ledgeRecess,recesses);
  instances('Inner ledge layered coping and panel ribs',new THREE.BoxGeometry(1,1,1),sanctumStone,ribs);
  instances('Inner ledge worn foliage relief',new THREE.SphereGeometry(1,8,6),ledgeRelief,foliage);
  // The rear ledge's carved frieze is the ledge's own dusty rose stone in 15.08.42 (142,106,100; shadows
  // 130,90,88) and 'temple inner sanctum, left side' (128,102,105; lights 146,117,120): grey-green fields
  // and ribs on the pink block read as stuck-on tiles.
  {const rearRib=mat('#5a403c',.95),rearRecess=mat('#4f3835',.98),rearRelief=mat('#6e5350',.98); // darkened with the ledge
   recesses.length=ribs.length=foliage.length=0;
   ledgeFace(39,28.395,14.1,Math.PI);
   instances('Inner rear ledge recessed relief fields',new THREE.BoxGeometry(1,1,1),rearRecess,recesses);
   instances('Inner rear ledge coping and panel ribs',new THREE.BoxGeometry(1,1,1),rearRib,ribs);
   instances('Inner rear ledge worn foliage relief',new THREE.SphereGeometry(1,8,6),rearRelief,foliage);}
  // The rear columns, curtains, panels and doors stand on the raised ledge (top 1.55).
  // 15.08.42 and 'temple inner sanctum, left side' each show two rear columns within their aisle's
  // width, about 1.8 m apart, stout and square on red base slabs (there were three slim ones 3.4 m
  // apart). White cloths hang in the two bays seen from the east aisle; the west bays are bare.
  {const baseRed=mat('#8c3a30',.9);
   for(const x of [34.5,36.3,38.1,39.9,41.7,43.5]){innerColumn('Inner rear stone column',x,29,1.55,1.93,1.1);
     box('Inner rear column red base slab',x,1.62,29,.86,.14,.86,baseRed);}}
  for(const x of [40.8,42.6]){
    box('Inner rear white cloth curtain',x,2.45,29.39,1.35,1.7,.025,whiteTrim);
    for(let i=0;i<11;i++)box('Inner rear cloth folds',x-.625+i*.125,2.45,29.36,.032,1.7,.03,white);
  }
  K.blocker(39,29.45,14.1,.1,1.5,3.5); // nothing but a thin panel line closes the rear above the ledge
  // 15.08.42 / 'temple inner sanctum, left side': over the rear ledge a pent roof of long pale stone
  // slabs in lapped courses slopes down towards the aisle, its eave just above the columns' brackets.
  // Slab colour sampled at 190,172,169 and 188,157,145 beside a floor at 178,146,132 and 205,159,130:
  // paler and pinker than the floor ('#a8946f' rendered yellow, 143,142,117).
  {const slab=mat('#b0958a',.95),tilt=-Math.atan2(1.0,1.8),n=4;
   for(let i=0;i<n;i++){const t=(i+.5)/n,c=box('Inner rear pent roof stone slab course',39.5,3.62+1.0*t+.035*i,27.7+1.8*t,10.4,.07,.60,slab);c.rotation.x=tilt;K.roofs.push(c);}
   box('Inner rear pent roof eave beam',39.5,3.53,27.78,10.4,.14,.16,sanctumStone);}
  // Worn pale interior wall panels sit between the red masonry joints.
  // 15.08.42 / 'inner sanctum, left side': the rear panels are dark weathered stone and the
  // east side is painted blue; the west (drum) side stays pale ('inner sanctum, right side').
  // Rear wall: 110,87,95 by a floor at 196,179,163 in 15.08.42 and 79,70,79 by 195,176,163 in 'left side'; '#5f4744'
  // rendered 177,146,138 and 123,93,87 (salmon). Half as bright and greyer brings both poses close.
  const innerDarkStone=mat('#47383a',.95); // ('#443942' came out bluer than the photo: 129,115,131 for 110,87,95)
  for(const z of [21.0,23.4,25.8,28.1])box('Inner perimeter pale wall panel',31.96,2.02,z,.025,2.05,2.18,white); // west only; the east side is the blue room wall
  for(const x of [33.3,35.7,38.1,40.5,42.9,45.0])
    box('Inner rear pale wall panel',x,2.30,29.445,2.08,1.5,.025,innerDarkStone);
  // The panels were all that closed the rear above the ledge: daylight from the rear aisle showed in 32 cm
  // slots beside the columns and in a band over the panels, where 15.08.42 and 'temple inner sanctum, left
  // side' show one dark wall running up to the pent roof. A thin wall in the panels' own plane closes both.
  box('Inner rear dark wall between the panels',39,2.51,29.4465,14.1,1.92,.018,innerDarkStone);
  box('Inner rear dark wall under the pent roof',39.5,4.04,29.4465,10.4,1.14,.018,innerDarkStone);
  // 'temple inner sanctum, left side': at the east end the blue door is the plank door at the end
  // of the blue room wall (built with that wall), not a double door in the rear wall.
  // 15.08.42: the west corridor also ends at a blue door beside its last pillar; it stands on the
  // ledge, about a metre wide and as tall as the columns.
  // (15.08.42, right half: the door stands in the corner, between the last rear column and the line
  // of the west piers.)
  box('Inner rear west closed blue double door',33.85,2.50,29.40,.9,1.9,.06,blue);
  box('Inner rear west blue door stile',33.85,2.50,29.34,.05,1.9,.08,vividBlue);
  // Layered central plinth, projecting stone cornice and dark cross-braced gates.
  for(const [y,w,d,h] of [[.66,5.55,6.55,.22],[.83,5.30,6.30,.10],[.98,5.5,6.5,.14]])
    box('Inner mandapa layered stone plinth',39,y,24,w,h,d,sanctumStone,true);
  // User-labelled far-side left corner: carved mouldings wrap the rear plinth.
  // The figure identities in the recessed band are unresolved in the close-up.
  const cornerDark=mat('#414640',.98),cornerRelief=sanctumStone.clone();
  cornerRelief.color.multiplyScalar(.87);
  const cornerRibs=[],cornerPetals=[],cornerScrolls=[];
  function carvedPlinthFace(cx,cz,length,yaw){
    const c=Math.cos(yaw),sn=Math.sin(yaw);
    const place=(u,y,out,w,h,d,angle=0)=>[cx+c*u+sn*out,y,cz-sn*u+c*out,w,h,d,0,yaw,angle];
    const darkBand=box('Rear plinth recessed dark stone band',cx,.787,cz,length,.115,.025,cornerDark);
    darkBand.rotation.y=yaw;
    for(const [y,h,out,d] of [[.583,.028,.015,.075],[.704,.019,.020,.065],[.866,.035,.046,.11],[.916,.018,.014,.065],[1.045,.021,.018,.07]])
      cornerRibs.push(place(0,y,out,length,h,d));
    // Continuous curved stone courses with shallow petal outlines.
    for(const [base,height] of [[.597,.105],[.875,.041]]){
      const verts=[],indices=[];
      for(let j=0;j<=12;j++){
        const t=j/12,out=.01+Math.sin(t*Math.PI/2)*.066,y=base+height*(1-t);
        for(const u of [-length/2,length/2])verts.push(cx+c*u+sn*out,y,cz-sn*u+c*out);
        if(j<12){const k=j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
      }
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
      const stone=sanctumStone.clone();stone.side=THREE.DoubleSide;
      mesh('Rear plinth continuous lotus course',geo,stone);
      const count=Math.round(length/.145),spacing=length/count;
      for(let i=0;i<count;i++)cornerPetals.push(place(-length/2+(i+.5)*spacing,base,.0,spacing*.48,height,1));
    }
    // Alternating scroll curls across the upper frieze, shared geometry below.
    for(let i=0;i<Math.floor(length/.205);i++){
      const u=-length/2+.11+i*.205;
      cornerScrolls.push(place(u,.981,.035,.077,.047,.045,i%2?Math.PI:0));
    }
  }
  carvedPlinthFace(41.79,26.3,1.95,Math.PI/2);
  carvedPlinthFace(40.70,27.29,2.18,0);
  instances('Rear plinth projecting stone fillets',new THREE.BoxGeometry(1,1,1),sanctumStone,cornerRibs);
  const petalPoints=[];
  for(let i=0;i<=20;i++){
    const a=i/20*Math.PI,u=Math.cos(a),t=.12+.82*Math.sin(a);
    petalPoints.push(new THREE.Vector3(u,1-t,.012+Math.sin(t*Math.PI/2)*.066));
  }
  instances('Rear plinth lotus petal outlines',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(petalPoints),24,.0023,4,false),cornerRelief,cornerPetals);
  const scrollPoints=[];
  for(let i=0;i<=36;i++){
    const a=i/36*Math.PI*2.4,r=1-i/36*.79;
    scrollPoints.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0));
  }
  const scrollCurve=new THREE.CatmullRomCurve3(scrollPoints);
  instances('Rear plinth curling stone frieze',new THREE.TubeGeometry(scrollCurve,36,.10,5,false),cornerRelief,cornerScrolls);
  box('Rear corner rounded-stone offering slab',42.06,.585,26.29,.43,.07,1.02,cornerDark);
  const offeringStones=[];
  for(let i=0;i<8;i++)offeringStones.push([41.93,.654,25.89+i*.112,.050,.042,.045,0,0,0]);
  for(const z of [25.89,26.674])offeringStones.push([42.075,.65,z,.051,.039,.045,0,0,0]);
  instances('Rear corner ten rounded offering stones',new THREE.SphereGeometry(1,10,6),cornerDark,offeringStones);
  innerPaving('Inner mandapa raised paving',39,24,5.2,6.2,1.06);
  for(const x of [36.65,41.35])for(const z of [21.2,24,26.8])innerColumn('Inner mandapa stone column',x,z,1.06,2.50,.85);
  // 15.08.42 / 'temple inner sanctum, left side' (both clear): the mandapa is roofed by thick dark
  // stone slabs sloping down on all sides to an eave just above the column brackets, about 0.65 m
  // beyond the column lines, not by a flat cornice. Built as one closed shell (sloping skirt and
  // flat top under the tower) with every face wound outward.
  {const cx=39,cz=24,ex=3.0,ez=3.4,d=1.6,y0=3.36,t=.12,rise=.53*d,eaveStone=mat('#5d574f',.95);
   const ring=(hx,hz,y)=>[[cx-hx,y,cz-hz],[cx+hx,y,cz-hz],[cx+hx,y,cz+hz],[cx-hx,y,cz+hz]];
   const ob=ring(ex,ez,y0),ot=ring(ex,ez,y0+t),ib=ring(ex-d,ez-d,y0+rise),it=ring(ex-d,ez-d,y0+rise+t),pos=[],uvs=[];
   const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),N=new THREE.Vector3(),M=new THREE.Vector3();
   // want 1: the face looks up; -1: down; 0: away from the roof's vertical axis
   const tri=(a,b,c,want)=>{A.set(...a);B.set(...b);C.set(...c);N.copy(B).sub(A).cross(M.copy(C).sub(A));
     M.copy(A).add(B).add(C).divideScalar(3);const ok=want?N.y*want>0:N.x*(M.x-cx)+N.z*(M.z-cz)>0;
     for(const p of ok?[a,b,c]:[a,c,b]){pos.push(...p);uvs.push(p[0]*.4,p[2]*.4);}};
   const quad=(a,b,c,e,want)=>{tri(a,b,c,want);tri(a,c,e,want);};
   for(let i=0;i<4;i++){const j=(i+1)%4;
     quad(ot[i],ot[j],it[j],it[i],1);quad(ob[i],ob[j],ib[j],ib[i],-1);quad(ob[i],ob[j],ot[j],ot[i],0);}
   quad(it[0],it[1],it[2],it[3],1);quad(ib[0],ib[1],ib[2],ib[3],-1);
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();
   const eave=mesh('Inner mandapa sloping stone slab roof',geo,eaveStone);K.roofs.push(eave);}
  // 15.08.42 shows the X-braced grilles on the west side; 'inner sanctum, left side' shows the
  // east side open between its columns.
  for(const x of [36.6])for(const z of [22.55,25.45]){
    for(const dz of [-1.1,0,1.1])box('Inner mandapa grille upright',x,2.18,z+dz,.06,2.08,.06,dark);
    for(const y of [1.18,2.20,3.22])box('Inner mandapa grille rail',x,y,z,.06,.07,2.25,dark);
    for(const sign of [-1,1])K.beam(g,'Inner mandapa X grille',[x,1.2,z-sign*1.1],[x,3.2,z+sign*1.1],.045,dark);
  }
  // User-identified 15.08.04: two separate worn bases precede a shared
  // slab with a row of small upright stones; these are not repeated pedestals.
  const aisleOfferingStone=sanctumStone.clone();aisleOfferingStone.color.set('#77705e');
  for(const [z,w,r] of [[22.0,.34,.13],[22.65,.39,.16]]){
    box('Inner aisle offering stone base',35.85,.595,z,w,.09,w,aisleOfferingStone);
    const profile=[[r,0],[r,.025],[r*.87,.05],[r*.60,.095],[r*.40,.12],[0,.12]];
    mesh('Inner aisle worn rounded offering base',new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),12),aisleOfferingStone,35.85,.64,z);
  }
  box('Inner left grouped offering slab',35.85,.595,24.15,.47,.09,1.18,aisleOfferingStone);
  const leftOfferingStones=[];
  for(let i=0;i<8;i++){
    const h=.12+(i%3)*.013;
    leftOfferingStones.push([35.76,.64+h/2,23.67+i*.135,.057,h,.057,0,0,0]);
  }
  instances('Inner left row of upright offering stones',new THREE.CylinderGeometry(1,1,1,10),aisleOfferingStone,leftOfferingStones);
  for(const z of [23.70,24.60])box('Inner left offering slab end block',35.97,.695,z,.13,.11,.15,aisleOfferingStone);
  cyl('Inner left low rear offering disc',35.85,.585,25.30,.15,.18,.07,aisleOfferingStone,12);
  // The God room (garbhagriha) is a closed cella inside the grilled enclosure. The family's
  // "Temple inner sanctum, God room" photos: a lit shelf with a small framed image and brass
  // bosses crosses the top of the blue doorway; below it a dark passage between carved
  // guardian figures leads to an inner barred gate, with the lamps and deity behind it.
  // The deity itself is not visible in the photos, so it stays a simple dark-stone form.
  {const cellaStone=sanctumStone.clone();cellaStone.color.set('#5a5952'); // 15.08.42 / 'temple inner sanctum, left side': dark grey stone, not khaki
  const cellaDark=mat('#3a332b',.96),idolStone=mat('#151412',.32),flame=new THREE.MeshStandardMaterial({color:'#ffd27a',emissive:'#ff9a2e',emissiveIntensity:3.2,roughness:.6});
  const cF=1.06,cTop=3.5,cz0=24.2,cz1=27.05,cx0=37.2,cx1=40.8;
  // 'Temple inner sanctum, God room' (both): the doorway is narrower and lower than modelled, the
  // wall around it is dark stone (it shows black between the open leaves' tubes) and soot-black
  // above the lintel; the frame stands on two worn carved stone blocks either side of a step.
  for(const [a,b] of [[cx0,38.3],[39.7,cx1]])box('Sanctum cella front wall',(a+b)/2,(cF+cTop)/2,cz0,b-a,cTop-cF,.3,cellaDark,true);
  box('Sanctum cella wall over the doorway',39,3.225,cz0,1.4,.55,.3,mat('#2a2723',.96));
  box('Sanctum doorway stone step',39,1.15,23.95,.9,.18,.40,cellaStone);
  {const blockStone=mat('#4a4239',.95);for(const x of [38.34,39.66])box('Sanctum doorway carved stone block',x,1.285,23.95,.45,.45,.55,blockStone,true);}
  for(const x of [cx0,cx1])box('Sanctum cella side wall',x,(cF+cTop)/2,(cz0+cz1)/2,.3,cTop-cF,cz1-cz0+.3,cellaStone,true);
  box('Sanctum cella rear wall',39,(cF+cTop)/2,cz1,cx1-cx0,cTop-cF,.3,cellaStone,true);
  box('Sanctum cella stone ceiling',39,cTop-.09,(cz0+cz1)/2,cx1-cx0,.18,cz1-cz0,cellaStone);
  // Soot-darkened inner lining: the chamber reads as depth receding into shadow.
  box('Sanctum cella sooted inner rear face',39,(cF+cTop)/2,cz1-.16,cx1-cx0-.32,cTop-cF,.02,cellaDark);
  for(const x of [cx0+.16,cx1-.16])box('Sanctum cella sooted inner side face',x,(cF+cTop)/2,(cz0+cz1)/2,.02,cTop-cF,cz1-cz0-.3,cellaDark);
  box('Sanctum cella sooted ceiling',39,cTop-.19,(cz0+cz1)/2,cx1-cx0-.32,.02,cz1-cz0-.3,cellaDark);
  box('Sanctum cella worn stone floor',39,cF+.01,(cz0+cz1)/2,cx1-cx0-.32,.02,cz1-cz0-.3,cellaDark);
  // Stepped pedestal (peetha), idol and brass arch (prabhavali) at the back of the cella.
  for(const [y,w,d,h] of [[cF+.12,1.25,.9,.24],[cF+.33,1.05,.74,.18],[cF+.5,.86,.6,.16]])box('Sanctum idol stepped pedestal',39,y,26.45,w,h,d,idolStone);
  const idol=mesh('Sanctum idol dark stone form',new THREE.CapsuleGeometry(.2,.62,6,14),idolStone,39,cF+1.03,26.45);idol.scale.set(1,1,.62);
  mesh('Sanctum idol brass crown',new THREE.ConeGeometry(.15,.32,12),brass,39,cF+1.55,26.45);
  const prabhavali=mesh('Sanctum brass prabhavali arch',new THREE.TorusGeometry(.58,.045,8,28,Math.PI),brass,39,cF+1.0,26.78);prabhavali.scale.y=1.25;
  // The arch stands on two brass uprights rising from the pedestal's lowest step; it used to hang in the air behind the idol.
  for(const x of [38.42,39.58])cyl('Sanctum prabhavali brass upright',x,cF+.62,26.78,.045,.045,.76,brass,10);
  const garland=mesh('Sanctum marigold garland',new THREE.TorusGeometry(.2,.04,6,18),mat('#e0891e',.9),39,cF+.95,26.3);garland.rotation.x=1.2;garland.scale.x=1.1;
  for(const x of [38.45,39.55]){
    cyl('Sanctum brass oil lamp stand',x,cF+.45,26.1,.035,.05,.9,brass,10);
    cyl('Sanctum brass oil lamp dish',x,cF+.92,26.1,.12,.07,.05,brass,14);
    const f=mesh('Sanctum oil lamp flame',new THREE.SphereGeometry(.04,8,6),flame,x,cF+1.0,26.1);f.scale.y=2.1;
  }
  // Inner barred gate across the passage, in front of the lamps.
  const gateIron=mat('#1d2a2e',.5,{metalness:.35}),gz=25.8;
  for(const y of [cF+.08,cF+.95,cF+1.85])box('Sanctum inner gate rail',39,y,gz,1.5,.06,.05,gateIron);
  for(let i=0;i<=10;i++)box('Sanctum inner gate bar',38.25+i*.15,cF+.97,gz,.025,1.8,.025,gateIron);
  for(const x of [38.2,39.8])box('Sanctum inner gate post',x,cF+.97,gz,.08,1.9,.08,gateIron);
  K.blocker(39,gz,1.7,.1,cF,cF+2);
  // Carved dark-stone guardian figures flank the passage just inside the doorway.
  const guardStone=mat('#2e2a25',.9);
  for(const x of [38.3,39.7]){
    box('Sanctum passage guardian plinth',x,cF+.2,24.75,.34,.4,.5,guardStone);
    const body=mesh('Sanctum passage carved guardian figure',new THREE.CapsuleGeometry(.13,.55,5,10),guardStone,x,cF+.78,24.75);body.scale.set(1,1,.7);
    mesh('Sanctum guardian carved head',new THREE.SphereGeometry(.11,10,8),guardStone,x,cF+1.28,24.75);
  }
  // The lit shelf across the top of the doorway: brass-bossed side panels, a framed
  // image, a small brass pot, and the lamp that makes it glow in the photographs.
  const shelfY=2.30,shelfWood=mat('#2c2419',.8);
  box('Sanctum doorway lit shelf board',39,shelfY,24.5,1.56,.06,.55,shelfWood);
  box('Sanctum doorway shelf front beam',39,shelfY-.09,24.28,1.56,.12,.08,shelfWood);
  for(const x of [38.34,39.66])for(let j=0;j<3;j++){
    box('Sanctum shelf brass tile',x,shelfY+.16+j*.17,24.62,.2,.16,.03,brass);
    const b2=mesh('Sanctum shelf brass boss',new THREE.SphereGeometry(.07,10,7),brass,x,shelfY+.16+j*.17,24.6);b2.scale.z=.45;}
  box('Sanctum shelf framed image frame',39,shelfY+.26,24.66,.52,.44,.03,shelfWood);
  // 'Temple inner sanctum, God room 2': the lamp-lit picture is warm orange-pink (200,131,99; shadows 116,59,45),
  // where a cream sheet burned out to a blank white square. The shelf lamp is 35 cm away, so the sheet itself
  // is dark and the colour is carried by its glow.
  box('Sanctum shelf framed image',39,shelfY+.26,24.645,.44,.36,.01,mat('#3a241c',.9,{emissive:'#c88363',emissiveIntensity:.3}));
  cyl('Sanctum shelf small brass pot',39.4,shelfY+.1,24.5,.06,.04,.14,brass,12);
  const shelfLight=new THREE.PointLight('#fff0c8',3,1.0,2);shelfLight.name='Sanctum shelf lamp';shelfLight.position.set(39,shelfY+.55,24.45);g.add(shelfLight);
  // The lamps' warm glow is the only light on the idol.
  // 'Temple inner sanctum, God room 2': the doorway is black below the lit shelf (12,7,4 where the render had
  // 129,89,40) and so is the wall above the frame (8,7,4 against 151,100,53). The glow stood in front of the
  // inner gate at strength 7 with a 3.4 m reach, and point lights pass through walls, so it lit the gate's
  // face, the floor, the step and the mandapa's ceiling orange. It now sits between the two lamp stands,
  // behind the gate, and reaches only the idol, its arch and the pedestal.
  const lampGlow=new THREE.PointLight('#ffae55',1.6,1.3,2);lampGlow.name='Sanctum oil lamp glow';lampGlow.position.set(39,cF+1.0,26.15);g.add(lampGlow);
  }
  // Brass bosses and colored bulbs on the blue sanctum doorway (user-labelled).
  // "Temple inner sanctum, God room" photos: the frame is a continuous band of square polished
  // brass plates, each with a dome, touching edge to edge (nine across the lintel, nine down each
  // side counting the corners); inside it runs a narrow blue band carrying the coloured bulbs.
  // Opening .92 wide, head at 2.71. Brass sampled 150,118,85 where the old bosses rendered 52,37,23.
  {const P=.155,x0=38.3775,zf=24.05,plateBrass=mat('#c2a04e',.45,{metalness:.3}),plates=[],domes=[];
   for(const x of [38.42,39.58])box('Inner sanctum blue doorway jamb',x,1.885,24.2,.24,1.65,.3,vividBlue,true);
   box('Inner sanctum blue doorway lintel',39,2.83,24.2,1.4,.24,.3,vividBlue);
   for(let j=0;j<9;j++){plates.push([x0+j*P,2.8725,zf-.006,P-.008,P-.008,.012]);domes.push([x0+j*P,2.8725,zf-.012,.065,.065,.028]);}
   for(const x of [x0,x0+8*P])for(let k=0;k<8;k++){const y=2.7175-k*P;plates.push([x,y,zf-.006,P-.008,P-.008,.012]);domes.push([x,y,zf-.012,.065,.065,.028]);}
   instances('Inner doorway square brass plate',new THREE.BoxGeometry(1,1,1),plateBrass,plates);
   instances('Inner doorway round brass boss',new THREE.SphereGeometry(1,12,8),plateBrass,domes);
   const bulbs=['#ebe5d4','#c66538','#315f97','#bfa64a','#238e8b'].map(c=>mat(c,.35));
   for(const x of [38.4975,39.5025])for(let j=0;j<8;j++)mesh('Inner doorway colored bulb',new THREE.SphereGeometry(.03,8,6),bulbs[j%5],x,1.63+j*.15,zf-.02);
   for(let j=0;j<7;j++)mesh('Inner doorway lintel colored bulb',new THREE.SphereGeometry(.03,8,6),bulbs[(j+2)%5],38.61+j*.13,2.7525,zf-.02);
   box('Sanctum doorway tube light batten',39,3.05,zf-.03,1.2,.06,.08,whiteTrim);
   box('Sanctum doorway pale control box',38.14,3.0,zf-.04,.18,.30,.08,mat('#b9bcb8'));}
  // Sampled 40,190,228 on the leaves against 0,142,176 rendered.
  const gateBlue=mat('#1ba3d8',.6);
  for(const side of [-1,1]){
    const leaf=new THREE.Group();leaf.name='Inner sanctum open blue gate leaf';leaf.position.set(39+side*1.02,0,23.9);leaf.rotation.y=side*(Math.PI-.14);g.add(leaf); // folded back flat beside the frame, as in 'God room 2'
    const part=(n,x,y,w,h,m)=>{const b2=new THREE.Mesh(new THREE.BoxGeometry(w,h,.06),m);b2.name=n;b2.position.set(x,y,0);leaf.add(b2);};
    const lw=-side*.9;
    // 'God room 2': the leaves rise to the lintel above the bossed frame (~0.45 m taller).
    // The leaves are heavy: broad stiles and deep rails, standing on the mandapa floor (1.06) and
    // ending under its cornice (they used to run from 0.55 to 3.9 with thin members).
    for(const [y,h] of [[1.155,.15],[1.75,.28],[2.95,.28],[3.405,.15]])part('Inner sanctum gate blue rail',lw/2,y,.9,h,gateBlue);
    for(const x of [0,lw])part('Inner sanctum gate blue stile',x,2.28,.24,2.4,gateBlue);
    for(let k=1;k<5;k++)part('Inner sanctum gate white tube bar',lw*k/5,2.28,.045,2.3,whiteTrim);
  }
  // User-labelled right side of inner sanctum: large horizontal drum,
  // pale cloth wrap, central red band, exposed rope lacing and smaller drum.
  {
  const clothMap=K.M.plaster.map;
  const drumCloth=mat('#9e998b',.95,{map:clothMap}),drumHide=mat('#71543d',.9),drumRope=mat('#bca47a',.9);
  const wovenBand=mat('#7a423a',.94,{map:clothMap});
  const drum=mesh('Inner sanctum large suspended drum',new THREE.CylinderGeometry(.52,.52,1.65,24),drumHide,32.45,2.15,24.1);drum.rotation.x=Math.PI/2;
  const wrap=mesh('Inner drum pale cloth wrap',new THREE.CylinderGeometry(.535,.535,1.13,24,1,true),drumCloth,32.45,2.15,24.1);wrap.rotation.x=Math.PI/2;
  const band=mesh('Inner drum red cloth band',new THREE.CylinderGeometry(.544,.544,.18,24,1,true),wovenBand,32.45,2.15,24.1);band.rotation.x=Math.PI/2;
  for(const z of [23.55,23.80,24.42,24.65])mesh('Inner drum cloth binding',new THREE.TorusGeometry(.535,.009,6,24),drumRope,32.45,2.15,z);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,b=a+Math.PI/8;
    K.beam(g,'Inner drum end rope lacing',[32.45+Math.cos(a)*.54,2.15+Math.sin(a)*.54,23.29],[32.45+Math.cos(b)*.54,2.15+Math.sin(b)*.54,24.91],.013,drumRope);
  }
  for(const z of [23.5,24.7])K.beam(g,'Inner drum suspension chain',[32.45,3.55,z],[32.45,2.65,z],.025,dark);
  // The small drum hangs forward and higher, over one end of the large wrap.
  const smallX=33.09,smallY=2.67,smallZ=24.32;
  const smallDrum=mesh('Inner smaller orange-covered drum',new THREE.CylinderGeometry(.217,.217,.92,24),drumHide,smallX,smallY,smallZ);smallDrum.rotation.x=Math.PI/2;
  const orangeCloth=mat('#b46239',.95,{map:clothMap});
  const smallCloth=mesh('Inner smaller drum orange cloth sleeve',new THREE.CylinderGeometry(.23,.23,.84,24,1,true),orangeCloth,smallX,smallY,smallZ);smallCloth.rotation.x=Math.PI/2;
  for(const dz of [-.42,.42])mesh('Inner small drum bound cloth hem',new THREE.TorusGeometry(.229,.008,6,24),drumRope,smallX,smallY,smallZ+dz);
  for(const dz of [-.34,.34]){
    const z=smallZ+dz;
    K.beam(g,'Inner small drum red suspension',[32.88,3.55,smallZ+dz*.16],[smallX,smallY+.22,z],.040,wovenBand,.068);
    mesh('Inner small drum cloth strap',new THREE.TorusGeometry(.228,.012,8,24),wovenBand,smallX,smallY,z);
  }
  }
  // 15.08.10 looks back across the entrance platform. Unequal bells hang
  // from long dark cords and exposed iron rings, rather than touching the cords.
  const innerBellBronze=mat('#8e7656',.55,{metalness:.55,side:THREE.DoubleSide});
  const bellSizes=[.27,.18,.25,.20,.32,.28,.24];
  const bellHeights=[2.28,2.35,2.30,2.36,2.39,2.24,2.42];
  const suspensionIron=mat('#504b3e',.83,{metalness:.40});
  for(let j=0;j<7;j++){
    const x=40.8+j*.51,bottom=bellHeights[j],size=bellSizes[j],crown=bottom+size*1.26,ringY=crown+.043;
    bell('Inner hall hanging bronze bell',x,bottom,19.12,size,innerBellBronze);
    const ring=mesh('Inner hall bell suspension iron ring',new THREE.TorusGeometry(.043,.007,6,14),suspensionIron,x,ringY,19.12);ring.rotation.y=(j%3-1)*.24;
    const loopPoints=[new THREE.Vector3(x-.020,ringY+.07,19.12),new THREE.Vector3(x-.014,ringY+.023,19.12),new THREE.Vector3(x,ringY+.014,19.12),new THREE.Vector3(x+.014,ringY+.023,19.12),new THREE.Vector3(x+.020,ringY+.07,19.12)];
    mesh('Inner hall bell cord lower loop',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loopPoints),10,.006,4,false),suspensionIron);
    // Anchor to the actual underside: the first cord is below a downstand; the others meet the slab.
    const anchor=innerHallSoffit-(innerHallBeamXs.some(bx=>Math.abs(x-bx)<.125)?innerHallBeamDepth:0);
    K.beam(g,'Inner hall long bell suspension',[x,anchor,19.12],[x,ringY+.065,19.12],.010,suspensionIron);
  }

  // 14.58.48: family-identified right edge of the temple, facing the house.
  // Viewed down the road (+Z), the temple (+X) is on the photograph's left.
  // This replaces the estimated roadside annex; the entrance alignment is retained.
  const edgeWhite=K.M.plaster.clone();edgeWhite.color.set('#f4f1eb');
  const balconyRed=mat('#9a4541'),balconyCement=mat('#7b7a74',.95),frostedGlass=mat('#c8d0cd',.25),shutterBlue=mat('#536d78',.86),tarpBlue=mat('#168cba');
  // 15.19.36 / 14.59.21: a red-oxide floor, not white tiles.
  const porchCement=mat('#bd9068',.95); // 14.59.21 / 15.19.36: pinkish-tan cement, not red oxide
  floor('Temple road corner raised porch',25.15,.66,9.75,1.62,.22,porchCement);
  // Keep the street facade and upper storey; the rear ground floor opens into the hall.
  // Leave the service porch's rear-west corner hollow; this frontage used
  // to be one solid block intersecting its newly recovered interior.
  // User's note with 'temple right side facing -45 degrees from the entrance': the covered
  // hall runs on north through this block to the road frontage. Only the street wall, the
  // lane wall and the part east of the hall (x > 24.2) stay solid.
  box('Temple road corner lower frontage',25.15,1.91,1.6,9.7,3.38,.3,edgeWhite,true);
  box('Temple road corner lower frontage east block',27.1,1.91,3.29,5.8,3.38,3.08,edgeWhite,true);
  // User's note: no white filler wall between the east block and the service bay.
  // 15.11.00, '-45 degrees' and 15.10.30 (inside the hall): next to the hall's second window the
  // lane wall has a real doorway with a barred transom, its panelled timber leaf swung into the
  // hall on the road-side jamb; a narrow window stands between it and the road-end corner; a
  // red dado runs along all the hall walls and a grey rolling shutter fills the road-end wall.
  const laneDoor=[6.3,7.15],laneSlit=[3.825,4.475];
  for(const [a,b] of [[1.75,laneSlit[0]],[laneSlit[1],laneDoor[0]]]){
    box('Temple road corner lane-side wall',20.27,1.91,(a+b)/2,.14,3.38,b-a,edgeWhite,true);
    box('Covered hall front extension blue wall face',20.36,2.08,(a+b)/2,.02,2.96,b-a,hallBlue);}
  floor('Covered hall front extension oxide floor',22.27,4.075,3.86,4.65,.60,hallFloor);
  for(const [x,z,w,d] of [[24.19,4.075,.02,4.65],[22.27,1.76,3.86,.02]])box('Covered hall front extension blue wall face',x,2.08,z,w,2.96,d,hallBlue);
  {const zs=(laneSlit[0]+laneSlit[1])/2,ws=laneSlit[1]-laneSlit[0],zd=(laneDoor[0]+laneDoor[1])/2,wd=laneDoor[1]-laneDoor[0];
   // Narrow window: same sill and head as the hall's two windows, half their width.
   box('Temple road corner lane-side wall',20.27,1.03,zs,.14,1.62,ws,edgeWhite,true);
   box('Temple road corner lane-side wall',20.27,3.435,zs,.14,.33,ws,edgeWhite,true);
   box('Covered hall front extension blue wall face',20.36,1.22,zs,.02,1.24,ws,hallBlue);
   box('Covered hall front extension blue wall face',20.36,3.415,zs,.02,.29,ws,hallBlue);
   for(const dz of [-ws/2,ws/2])box('Covered hall narrow window blue jamb',20.36,2.555,zs+dz,.12,1.50,.07,windowPaint);
   for(const y of [1.84,2.38,2.94,3.27])box('Covered hall narrow window blue crossbar',20.36,y,zs,.12,.07,ws+.07,windowPaint);
   box('Covered hall narrow window middle upright',20.36,2.39,zs,.10,1.10,.05,windowPaint);
   const slit=mesh('Covered hall narrow window pale glazing',new THREE.PlaneGeometry(ws,1.43),new THREE.MeshStandardMaterial({color:0xdce5dd,roughness:.95,side:THREE.DoubleSide}),20.30,2.555,zs);slit.rotation.y=Math.PI/2;
   K.blocker(20.27,zs,.14,ws,1.84,3.27);
   // Doorway .85 x 2.1 with a .4 barred transom; open to look through, closed to walking (the
   // lane lies .56 m below the hall floor).
   const doorTimber=mat('#5b4a44'),doorPanel=mat('#4a3c37');
   box('Covered hall lane doorway head wall',20.30,3.35,zd,.20,.50,wd,hallBlue,true);
   box('Covered hall lane doorway threshold',20.28,.51,zd,.16,.18,wd,hallFloor);
   box('Covered hall lane doorway foundation',20.27,.32,zd,.14,.20,wd,edgeWhite);
   for(const z of [laneDoor[0]+.04,laneDoor[1]-.04])box('Covered hall lane doorway blue frame',20.30,1.85,z,.24,2.50,.08,windowPaint);
   for(const y of [2.70,3.08])box('Covered hall lane doorway blue frame',20.30,y,zd,.24,.08,wd,windowPaint);
   for(let i=1;i<7;i++)box('Covered hall lane doorway transom timber bar',20.30,2.89,laneDoor[0]+.08+i*(wd-.16)/7,.035,.30,.03,doorTimber);
   const leaf=new THREE.Group();leaf.name='Covered hall lane door open leaf';leaf.position.set(20.44,0,laneDoor[0]+.03);leaf.rotation.y=.17;g.add(leaf);
   K.box(leaf,'Covered hall lane door timber leaf',.425,1.65,0,.85,2.10,.045,doorTimber);
   for(let row=0;row<3;row++)for(const x of [.225,.625])K.box(leaf,'Covered hall lane door leaf sunk panel',x,.98+row*.66,.024,.31,.54,.012,doorPanel);
   K.blocker(20.86,laneDoor[0]-.04,.86,.24,.6,2.7);
   K.blocker(20.30,zd,.20,wd,.6,2.7);
   // Red dado on the hall's walls (the rear wall and the piers already have theirs).
   for(const [x,a,b] of [[20.3825,1.77,laneDoor[0]],[20.4125,laneDoor[1],stageEnd-.215],[24.1675,1.77,6.4]])box('Covered hall lane wall red dado',x,.88,(a+b)/2,.025,.56,b-a,red);
   for(const [a,b] of [[20.37,20.90],[23.70,24.18]])box('Covered hall road-end wall red dado',(a+b)/2,.88,1.7825,b-a,.56,.025,red);
   // The street shutter seen from inside: dark grey corrugated face under its roller housing
   // (35,38,43 beside the blue wall's 160,188,199 in 15.11.00).
   const shutterGrey=mat('#4a4e54',.7),ribs=[];
   box('Covered hall road shutter inner face',21.85,1.61,1.785,1.9,2.02,.03,shutterGrey);
   for(let y=.68;y<2.62;y+=.11)ribs.push([21.85,y,1.806,1.9,.04,.02]);
   instances('Covered hall road shutter corrugation',new THREE.BoxGeometry(1,1,1),shutterGrey,ribs);
   for(const x of [20.875,22.825])box('Covered hall road shutter guide rail',x,1.61,1.80,.05,2.02,.05,shutterGrey);
   box('Covered hall road shutter roller housing',21.85,2.77,1.87,2.08,.30,.20,shutterGrey);
  }
  box('Covered hall front extension ceiling',22.27,3.60,4.075,3.86,.16,4.65,white);
  box('Covered hall front square blue pier',22.27,2.08,6.4,.38,2.96,.38,hallBlue,true);
  box('Covered hall front pier red foot',22.27,.87,6.4,.40,.54,.40,red);
  box('Covered hall transverse white ceiling beam',22.27,3.36,6.4,3.86,.32,.30,white);
  box('Temple road corner upper storey',25.15,5.15,5.18,9.7,2.90,7.46,edgeWhite,true);
  box('Temple road corner red skirting',25.15,.47,1.42,9.72,.5,.07,red);
  for(const [a,b] of [[1.375,6.3],[7.15,8.925]])box('Temple road side red skirting',20.26,.47,(a+b)/2,.07,.5,b-a,red); // cut at the lane doorway
  // 15.20.01 / 15.19.36 / 14.59.21: five roughly 2.9 m bays, each with one upper window.
  // From the lane corner the lower bays contain shutter, window, window, donor sign, window.
  for(const x of [20.4,23.3,26.2]){
    box('Temple road porch white pier',x,1.78,.06,.25,3.13,.25,edgeWhite,true);
    box('Temple road porch red foot',x,.48,.04,.27,.52,.29,red);
  }
  // The grey-blue shutter sits straight into the white wall, without a broad dark frame.
  box('Temple road blue rolling shutter',21.85,1.42,1.27,1.9,2.4,.05,shutterBlue);
  const shutterRibs=[];for(let i=0;i<38;i++)shutterRibs.push([21.85,.26+i*.063,1.235,1.9,.021,.028]);
  instances('Temple road shutter horizontal ribs',new THREE.BoxGeometry(1,1,1),greySheet,shutterRibs);
  for(const x of [20.875,22.825])box('Temple road shutter guide rail',x,1.42,1.235,.05,2.4,.05,mat('#7d858a'));
  box('Temple road shutter threshold',21.85,.23,1.19,2.1,.06,.35,oldStone);
  box('Temple road shutter handle',21.85,.39,1.20,.18,.045,.055,dark);
  // Barred windows and open dark wooden shutters, including the balcony corner.
  function edgeWindow(x,y,z,w,h,leaves=true){
    box('Temple road blue window frame',x,y,z,w+.18,h+.16,.14,blue);
    box('Temple road dark window opening',x,y,z-.09,w,h,.03,dark);
    const grille=[];for(let i=0;i<=12;i++)grille.push([x,y-h/2+i*h/12,z-.12,w,.022,.025]);
    instances('Temple road horizontal window bars',new THREE.BoxGeometry(1,1,1),whiteTrim,grille);
    box('Temple road window centre mullion',x,y,z-.15,.065,h+.12,.08,K.M.wood);
    if(leaves)for(const side of [-1,1]){
      // 15.12.03: dark-framed casements glazed with frosted panes, not solid timber leaves.
      const leaf=box('Temple road open timber shutter',x+side*(w*.52+.22),y,z-.39,.085,h+.08,.68,K.M.wood);leaf.rotation.y=side*.42;
      const pane=box('Temple road casement frosted glass',x+side*(w*.52+.22),y,z-.39,.095,h-.12,.52,frostedGlass);pane.rotation.y=side*.42;
    }
  }
  edgeWindow(24.75,1.73,1.28,.8,1.35,false);
  edgeWindow(27.65,1.83,1.28,.85,1.6,false);
  for(const x of [21.85,24.75,27.65])edgeWindow(x,5.23,1.30,1.55,1.85);
  floor('Temple road upper balcony',25.15,.64,9.98,1.85,3.46,balconyCement); // 15.12.03: dark grey cement
  box('Temple road balcony white soffit',25.15,3.32,.64,10.05,.18,1.9,edgeWhite);
  box('Temple road balcony red fascia',25.15,3.46,-.32,10.05,.25,.16,balconyRed);
  const balusterProfile=[[.067,0],[.067,.07],[.04,.14],[.043,.27],[.074,.33],[.052,.43],[.037,.52],[.059,.63],[.069,.68]].map(p=>new THREE.Vector2(...p));
  const turned=new THREE.LatheGeometry(balusterProfile,10),balconySpindles=[];
  for(let x=20.47;x<30;x+=.245)balconySpindles.push([x,3.67,-.25,1,1,1]);
  instances('Temple road white front balcony balusters',turned,balconyRed,balconySpindles); // maroon in 14.59.21 / temple-entrance.jpg (name kept for the test)
  const sideSpindles=[];for(let z=.03;z<8.9;z+=.245)sideSpindles.push([20.20,3.67,z,1,1,1]);
  instances('Temple road red turned balcony balusters',turned,balconyRed,sideSpindles);
  for(const y of [3.63,4.40]){
    box('Temple road balcony front rail',25.15,y,-.25,10.02,.15,.19,balconyRed);
    box('Temple road balcony side rail',20.20,y,4.34,.19,.15,9.1,balconyRed);
  }
  for(const x of [20.20,23.3,26.2,29.1])box('Temple road red balcony post',x,4.01,-.25,.22,.95,.23,balconyRed);
  K.blocker(25.15,-.25,10.02,.20,3.46,4.49);
  K.blocker(20.20,4.34,.2,9.1,3.46,4.49);
  const edgeRoof=box('Temple road corner flat roof',25.13,6.72,4.43,10.05,.21,9.48,edgeWhite);K.roofs.push(edgeRoof);
  // The higher right wing has a red roof-terrace parapet above the entrance canopy.
  for(const y of [6.92,7.59])box('Temple road rooftop red parapet rail',25.15,y,-.25,10.02,.17,.22,balconyRed);
  for(const x of [20.2,23.3,26.2,29.1])box('Temple road rooftop red parapet pier',x,7.25,-.25,.20,.78,.25,balconyRed);
  const roofSpindles=[];for(let x=20.45;x<29.95;x+=.245)roofSpindles.push([x,6.98,-.25,.88,.80,.88]);
  instances('Temple road rooftop red balusters',turned,balconyRed,roofSpindles);
  for(const x of [20.20,30.03])box('Temple road rooftop side parapet',x,7.24,4.37,.18,.80,9.25,balconyRed);
  // Narrow weathered covering hangs along the road-facing side of the balcony.
  const sideAwning=box('Temple road side sloping eave',19.91,6.40,4.73,.87,.09,9.2,darkRoof);sideAwning.rotation.z=.25;K.roofs.push(sideAwning);
  // The lane wall's doorway (z 6.3..7.15) and narrow window (z 4.15) are real openings now; the
  // window's canopy sits above its head instead of across it. The flat blue door panels are gone:
  // they lay inside the wall, and the third showed only as a blue patch in the hall window's
  // opening (180635 shows that window clear).
  for(const z of [4.15,6.70,8.46])box('Temple roadside projecting door canopy',19.98,z<5?3.36:2.69,z,.74,.12,1.18,edgeWhite);
  box('Temple road rear connector ceiling',22.26,3.56,10.23,4.0,.12,2.65,edgeWhite);
  // The narrow exterior stair is photographed. Its upper connection is estimated.

  steps('Temple exterior side stair',19.52,13.99,1.02,4.70,.04,3.46,'z',21);
  floor('Temple exterior stair top landing',19.52,16.76,1.02,.87,3.46,stoneFloor);
  floor('Temple exterior upper side passage',19.52,18.27,1.02,2.3,3.46,stoneFloor);
  for(const x of [18.95,20.09]){
    K.beam(g,'Temple exterior stair weathered parapet',[x,.83,11.64],[x,4.25,16.34],.15,whiteTrim,.74);
    K.railing(g,'Temple exterior landing guard',x,16.35,x,19.36,3.46,.83,oldStone);
  }
  // A modest low wall closes the far end of the visible landing.
  box('Temple exterior landing end parapet',19.52,3.88,19.40,1.14,.84,.16,white,true);
  box('Temple exterior upper door shadow',20.185,4.52,17.5,.025,2.1,.90,dark);


  // Familiar roadside objects help establish the scale of the small lane.
  // Place the taps beyond the newly identified house-end block, in the green
  // verge seen in 14.58.48. Their distance down the lane remains estimated.
  const roadStone=mat('#99978a');
  box('Temple road tap stone back',13.75,.69,7.2,.19,1.30,1.05,roadStone,true);
  box('Temple road tap basin floor',14.31,.10,7.2,1.15,.16,1.44,oldStone);
  for(const z of [6.48,7.92])box('Temple road tap basin low rim',14.31,.21,z,1.25,.22,.14,roadStone);
  box('Temple road tap basin front rim',14.91,.2,7.2,.14,.21,1.45,roadStone);
  for(const z of [6.90,7.45]){
    K.beam(g,'Temple road water tap spout',[13.86,.87,z],[14.18,.87,z],.035,K.M.metal);
    K.beam(g,'Temple road water tap outlet',[14.18,.87,z],[14.18,.80,z],.039,K.M.metal);
    K.beam(g,'Temple road tap handle',[13.96,.94,z-.075],[13.96,.94,z+.075],.028,whiteTrim);
  }
  // IMG_20130720_180708 resolves the distant red slab as a long washing
  // trough with a row of taps, rather than the previously inferred bench.
  const troughRed=mat('#794038',.96),troughDamp=mat('#575b43',.98);
  box('Temple lane long wash trough back',13.48,.67,11.75,.18,1.18,3.70,troughRed,true);
  box('Temple lane wash trough red coping',13.63,1.30,11.75,.62,.13,3.95,troughRed);
  box('Temple lane wash trough bed',14.04,.12,11.75,1.06,.16,3.76,oldStone);
  box('Temple lane wash trough front wall',14.55,.34,11.75,.13,.53,3.76,roadStone,true);
  box('Temple lane wash trough damp inner face',14.474,.33,11.75,.014,.43,3.55,troughDamp);
  for(const z of [9.92,13.58])box('Temple lane wash trough end wall',14.04,.34,z,1.10,.53,.14,roadStone,true);
  for(let i=0;i<7;i++){
    const z=10.22+i*.51;
    K.beam(g,'Temple lane long trough tap spout',[13.59,.88,z],[13.85,.88,z],.027,K.M.metal);
    K.beam(g,'Temple lane long trough tap outlet',[13.85,.88,z],[13.85,.81,z],.031,K.M.metal);
    K.beam(g,'Temple lane long trough tap cross handle',[13.69,.945,z-.05],[13.69,.945,z+.05],.023,K.M.metal);
  }
  // Moss-darkened open masonry tanks flank the long trough.
  for(const z of [9.35,14.2]){
    box('Temple lane open stone tank bed',13.65,.10,z,.88,.15,.83,troughDamp);
    for(const x of [13.22,14.08])box('Temple lane mossy tank side',x,.46,z,.12,.78,.94,troughDamp,true);
    for(const end of [-.41,.41])box('Temple lane mossy tank end',13.65,.46,z+end,.88,.78,.12,troughDamp,true);
  }
  // IMG_20130720_180715: long salvaged poles stacked on the green edge
  // when looking out of the temple side lane. Placement and lengths inferred.
  const poleBark=K.M.wood.clone();poleBark.color.set('#898474');poleBark.roughness=.98;
  const poleEnd=mat('#8c7c5b',.98);
  const polePoses=[],endPoses=[];
  for(let row=0;row<6;row++)for(let i=0;i<7-row;i++){
    const radius=.075+((i*3+row*5)%5)*.009;
    const x=14.25+i*.235+row*.12,y=.17+row*.17;
    const z=17.6+Math.sin(i*4+row)*.15,length=4.10+((i*7+row*3)%9)*.13;
    polePoses.push([x,y,z,radius,length,radius,Math.PI/2,0,0]);
    for(const sign of [-1,1])endPoses.push([x,y,z+sign*(length/2+.002),radius*.83,.006,radius*.83,Math.PI/2,0,0]);
  }
  const poles=instances('Temple lane stacked salvaged timber poles',new THREE.CylinderGeometry(.84,1,1,9),poleBark,polePoses);
  polePoses.forEach((_,i)=>poles.setColorAt(i,new THREE.Color().setHSL(.10+(i%3)*.013,.10+(i%4)*.025,.60+(i%7)*.048)));
  poles.instanceColor.needsUpdate=true;
  instances('Temple lane weathered pole cut ends',new THREE.CylinderGeometry(1,1,1,9),poleEnd,endPoses);
  // Past the troughs, clear of the house's long temple-side wing (15.22.40).
  K.blocker(14.97,17.6,1.75,5.5,.04,1.20);
  for(const z of [16.55,19.15])box('Temple lane timber stack stone support',14.95,.09,z,1.85,.14,.26,oldStone);

  // Folded blue tarpaulin over low stored bundles, not a billboard photograph.
  const coverPos=[];
  for(let j=0;j<24;j++)for(let i=0;i<12;i++){
    const point=(u,v)=>[19.75+Math.cos(u*Math.PI)*.42,.31+Math.sin(u*Math.PI)*.66+.045*Math.sin(v*23+u*12),6.4+v*2.55];
    const a=point(i/12,j/24),b=point((i+1)/12,j/24),c=point(i/12,(j+1)/24),d=point((i+1)/12,(j+1)/24);
    coverPos.push(...a,...c,...b,...b,...c,...d);
  }
  const coverGeo=new THREE.BufferGeometry();coverGeo.setAttribute('position',new THREE.Float32BufferAttribute(coverPos,3));coverGeo.computeVertexNormals();
  tarpBlue.side=THREE.DoubleSide;mesh('Temple roadside blue tarpaulin',coverGeo,tarpBlue);
  K.blocker(19.75,7.67,.9,2.6,.04,1.12);
  const bike=new THREE.Group();bike.name='Parked motorcycle by temple road';bike.position.set(19.17,.04,4.73);bike.rotation.y=-.12;bike.rotation.z=-.09;g.add(bike);
  for(const z of [-.65,.65]){
    const wheel=mesh('Motorcycle black tyre',new THREE.TorusGeometry(.27,.063,8,18),dark,0,.29,z,bike);wheel.rotation.y=Math.PI/2;
    const hub=mesh('Motorcycle wheel hub',new THREE.CylinderGeometry(.12,.12,.16,12),K.M.metal,0,.29,z,bike);hub.rotation.z=Math.PI/2;
  }
  K.box(bike,'Motorcycle dark seat',0,.81,-.18,.39,.14,.82,dark);
  const tank=mesh('Motorcycle maroon fuel tank',new THREE.SphereGeometry(1,12,8),red,0,.79,.36,bike);tank.scale.set(.22,.23,.30);
  K.beam(bike,'Motorcycle silver fork',[0,.29,.65],[0,1.05,.48],.06,K.M.metal);
  K.beam(bike,'Motorcycle handlebars',[-.36,1.05,.44],[.36,1.05,.44],.04,dark);
  K.beam(bike,'Motorcycle rear frame',[0,.29,-.65],[0,.73,.35],.08,dark);
  K.box(bike,'Motorcycle rear red light',0,.69,-.69,.20,.13,.08,red);
  K.box(bike,'Motorcycle plain pale plate',0,.51,-.74,.25,.13,.025,whiteTrim);
  K.blocker(19.17,4.73,.71,1.9,.04,1.12);

  K.labels?.push({text:'Temple entrance',position:[39,2,-1.5]},{text:'Temple courtyard',position:[39,1,10]},{text:'Inner temple building',position:[39,4.7,21.4]},{text:'Road between house and temple',position:[17,1.2,5]});
  g.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.noShadow;o.receiveShadow=true;}});
  // 15.03.33 / 15.03.38 (user notes): the passage east of the old shrine is wider, so the
  // east range stands 4 m further east. Wholly-east objects move; long pieces that run
  // across the courtyard (paving, rear circuit, entrance return) stretch to meet it.
  {const DX=4,EDGE=49.5,Z0=5.5,Z1=46.5,b=new THREE.Box3(),m=new THREE.Matrix4(),p=new THREE.Vector3();
   g.updateMatrixWorld(true);
   const inZ=(a,c)=>a>=Z0&&c<=Z1;
   for(const o of [...g.children]){
     if(rearObjects.has(o))continue;
     if(o.isInstancedMesh){let moved=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,m);p.setFromMatrixPosition(m);
       if(p.x>=EDGE&&p.z>=Z0&&p.z<=Z1){m.elements[12]+=DX;o.setMatrixAt(k,m);moved=true;}}
       if(moved){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere?.();o.computeBoundingBox?.();}continue;}
     if(!o.isMesh&&!o.isGroup&&!o.isLight)continue;
     if(o.isLight){if(o.position.x>=EDGE&&inZ(o.position.z,o.position.z))o.position.x+=DX;continue;}
     b.setFromObject(o);if(b.isEmpty()||!inZ(b.min.z,b.max.z))continue;
     if(b.min.x>=EDGE)o.position.x+=DX;
     else if(o.isMesh&&b.max.x>53.3&&b.min.x<EDGE&&!o.rotation.y){const w=b.max.x-b.min.x,f=(w+DX)/w;o.scale.x*=f;o.position.x=b.min.x+(o.position.x-b.min.x)*f;}
   }
   for(const c of K.colliders.slice(navStart.colliders)){if(rearNav.has(c)||c.minZ<Z0||c.maxZ>Z1)continue;if(c.minX>=EDGE){c.minX+=DX;c.maxX+=DX;}else if(c.maxX>53.3)c.maxX+=DX;}
   for(const r of [...K.surfaces.slice(navStart.surfaces),...K.ramps.slice(navStart.ramps)]){const x0=r.x-r.w/2,x1=r.x+r.w/2;if(r.z-r.d/2<Z0||r.z+r.d/2>Z1)continue;
     if(rearNav.has(r))continue;if(x0>=EDGE)r.x+=DX;else if(x1>53.3){r.w+=DX;r.x+=DX/2;}}
   for(const l of K.labels.slice(navStart.labels))if(l.position[0]>=EDGE&&l.position[2]>=Z0&&l.position[2]<=Z1)l.position=[l.position[0]+DX,l.position[1],l.position[2]];}
  // 15.01.44 / 15.02.23: the east range's north part (z 6.5-16.5) is a full two-storey
  // block: an upper front wall with a heavy balcony band over the shutter bay, small
  // windows, and a flat red-edged slab. Placed after the east shift, in final coordinates.
  // 15.01.44 / 15.02.17 (re-checked): not one broad storey. A narrow full-height block stands at
  // the far end (z 14.3-16.5) with one small window; a set-back arched rooftop pavilion sits over
  // the shutter bay (z 8.6-12.4); the rest is open terrace behind the balcony band.
  // Photo review (15.01.44, 15.02.23, both clear): the heavy weathered band stands only over the
  // blue porch, on the front edge of its slab (pier top 4.6), without a red coping; one open
  // pavilion stands on that slab; the narrow full-height block is a tower directly against the
  // porch over the open stair bay (z 11.8..14.3), with a red band round its top and one small
  // louvred window.
  {const x0=55.1,x1=57.9,z0=6.45,y0=3.7;
   box('East range upper balcony band',54.3,5.1,10.0,.3,1.0,4.2,white);
   box('East range upper balcony band',56.0,5.1,7.95,3.7,1.0,.3,white);
   box('East range upper balcony band',54.75,5.1,12.05,.9,1.0,.3,white);
   {const a=11.8,b=14.3,c=(a+b)/2,l=b-a,y1=6.45;
    box('East range upper storey front wall',x0+.11,(y0+y1)/2,c,.22,y1-y0,l,white);
    box('East range upper storey back wall',x1-.11,(y0+y1)/2,c,.22,y1-y0,l,white);
    for(const z of [a+.11,b-.11])box('East range upper storey end wall',(x0+x1)/2,(y0+y1)/2,z,x1-x0,y1-y0,.22,white);
    box('East range tower red top band',(x0+x1)/2,y1-.175,c,x1-x0+.1,.35,l+.1,red);
    const roof=box('East range upper flat slab',(x0+x1)/2,y1+.04,c,x1-x0+.2,.08,l+.2,white);K.roofs.push(roof);
    box('East range upper window dark opening',x0-.01,5.4,13.0,.05,.9,1.0,dark);
    for(let i=0;i<5;i++)box('East range upper window blue louvre',x0-.04,5.05+i*.175,13.0,.03,.04,1.0,blue);}
   {const py0=4.75,py1=6.75,edge=mat('#7a2f25');
    for(const x of [54.6,57.6])for(const z of [8.5,11.5])box('East range rooftop pavilion post',x,(py0+py1)/2,z,.25,py1-py0,.25,white);
    for(const x of [54.6,57.6]){const sc=scallop('East range rooftop pavilion scalloped arches',0,0,3.0,py1,.18,white,.5);sc.rotation.y=Math.PI/2;sc.position.set(x-.09,0,10.0);}
    for(const z of [8.5,11.5])scallop('East range rooftop pavilion scalloped arches',56.1,z,3.0,py1,.18,white,.5);
    const r=box('East range rooftop pavilion slab',56.1,py1+.075,10.0,4.4,.15,4.4,white);K.roofs.push(r);
    for(const [x,z,w,d] of [[53.87,10,.06,4.46],[58.33,10,.06,4.46],[56.1,7.77,4.4,.06],[56.1,12.23,4.4,.06]])box('East range rooftop pavilion red edge',x,py1+.075,z,w,.17,d,edge);}
   box('East range open terrace floor',(x0+x1)/2,y0-.05,(z0+7.8)/2,x1-x0,.1,7.8-z0,white);}
  // 15.19.36 / 15.21.50 / 15.22.36 / 15.23.25 / 15.23.28 / 15.23.32 / 15.25.52 / 15.25.55:
  // the red-balustraded road-corner frontage runs on east to about x 35; the blue-arched
  // projecting portico front starts there. The entrance hall and its paintings stay behind.
  {const W0=30.1,W1=35.0,DX=W1-W0,b3=new THREE.Box3(),m=new THREE.Matrix4(),p=new THREE.Vector3();
   g.updateMatrixWorld(true);
   const front=n=>/^(Entrance|First storey cornice|Front flat)/.test(n);
   const side=n=>/^Entrance (projecting (corner|upper side|balcony side|side)|wash)/.test(n);
   for(const o of [...g.children]){
     if(!front(o.name))continue;
     if(o.isInstancedMesh){let hit=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,m);p.setFromMatrixPosition(m);
       if(p.x<W1&&p.x>29.5&&p.z<.5){m.makeScale(0,0,0);o.setMatrixAt(k,m);hit=true;}}
       if(hit){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere?.();}continue;}
     b3.setFromObject(o);if(b3.isEmpty())continue;
     if(side(o.name)&&b3.max.x<30.5){o.position.x+=DX;continue;}
     const upper=/^Entrance upper/.test(o.name);
     if(b3.min.x>=29.5&&b3.max.x<=(upper?36.05:W1+.05)&&b3.max.z<=(upper?-.05:-.2)){g.remove(o);continue;}
     if(o.isMesh&&!o.rotation.y&&b3.min.x<W1-.1&&b3.max.x>W1+.1&&b3.max.z<=2.8&&b3.min.z<-.3){
       const f=(b3.max.x-W1)/(b3.max.x-b3.min.x);o.scale.x*=f;o.position.x=W1+(o.position.x-b3.min.x)*f;}
   }
   // The low floor west of the portico stays behind the road frontage. Split using its actual
   // extents; the rear marble ledge is already inside the building and must not be stretched.
   const frontageBack=1.75;
   for(const o of [...g.children])if(o.name==='Entrance low side floor'){
     b3.setFromObject(o);if(b3.min.x>=W1||b3.min.z>=frontageBack)continue;
     const x0=b3.min.x,x1=b3.max.x,z0=b3.min.z,z1=b3.max.z,w=x1-x0,d=z1-z0;
     const inner=o.clone();inner.scale.x*=(W1-x0)/w;inner.position.x=(x0+W1)/2;inner.scale.z*=(z1-frontageBack)/d;inner.position.z=(z1+frontageBack)/2;g.add(inner);
     o.scale.x*=(x1-W1)/w;o.position.x=(W1+x1)/2;
   }
   for(const r of [...K.surfaces])if(r.x-r.w/2<30.5&&r.x+r.w/2>W1&&Math.abs(r.y-entranceLow)<.001&&Math.abs(r.z-(-2+entranceLedgeZ)/2)<.01){
     const x0=r.x-r.w/2,x1=r.x+r.w/2,z1=r.z+r.d/2;
     r.x=(W1+x1)/2;r.w=x1-W1;K.surface((x0+W1)/2,(z1+frontageBack)/2,W1-x0,z1-frontageBack,r.y);
   }
   for(const o of [...g.children])if(/^Upper hall (pale interior wall face|red interior wall skirt)/.test(o.name)){b3.setFromObject(o);if(b3.max.x<36.1)g.remove(o);}
   for(let i=K.colliders.length-1;i>=navStart.colliders;i--){const c=K.colliders[i];
     if(c.minX>29.2&&c.maxX<30.5&&c.minZ>-2.6&&c.maxZ<2.1){c.minX+=DX;c.maxX+=DX;continue;}
     if(c.minX>=29.5&&c.maxX<=36.05&&c.maxZ<=-.05&&c.bottom<6){K.colliders.splice(i,1);continue;}
     if(c.minX<W1-.1&&c.maxX>W1+.1&&c.maxZ<=2.8&&c.minZ<-.3)c.minX=W1;}
   // Road-corner frontage carried across W0..W1: porch piers, balcony, roof and parapet,
   // and an upper front wall set back behind the balcony with shuttered windows.
   const xm=(W0+W1)/2,w=W1-W0;
   for(const x of [29.1,32.0,W1-.12]){box('Temple road porch white pier',x,1.78,.06,.25,3.13,.25,edgeWhite,true);box('Temple road porch red foot',x,.48,.04,.27,.52,.29,red);}
   box('Temple road corner lower frontage',xm,1.91,1.6,w,3.38,.3,edgeWhite,true);
   box('Temple road donor sign board',30.55,2.6,1.42,2.2,.42,.05,edgeWhite);box('Temple road donor sign red border',30.55,2.6,1.44,2.3,.5,.03,balconyRed);
   edgeWindow(33.45,1.73,1.28,1.0,1.55,false);
   for(const x of [20.4,23.3,26.2,29.1,32.0,W1-.12]){
     box('Temple road wall pilaster',x,1.91,1.40,.35,3.38,.10,edgeWhite);
     box('Temple road wall pilaster red base',x,.47,1.345,.37,.5,.02,red);
   }
   // User's note: the tiled porch runs on under these piers (stopping at the wash trough);
   // no bench.
   floor('Temple road corner raised porch',(W0+34.14)/2,.66,34.14-W0,1.62,.22,porchCement);
   box('Temple road balcony white soffit',xm,3.32,.575,w,.18,1.75,edgeWhite);
   box('Temple road balcony red fascia',xm,3.46,-.32,w,.25,.16,balconyRed);
   floor('Temple road upper balcony',xm,.575,w,1.75,3.46,balconyCement);
   for(const y of [3.63,4.4])box('Temple road balcony front rail',xm,y,-.25,w,.15,.19,balconyRed);
   for(const x of [32.0,W1])box('Temple road red balcony post',x,4.01,-.25,.22,.95,.23,balconyRed);
   for(let x=W0+.25;x<W1-.1;x+=.245)box('Temple road white front balcony baluster',x,4.0,-.25,.07,.62,.07,whiteTrim);
   K.blocker(xm,-.25,w,.25,3.46,4.5);
   box('Temple road upper front wall',xm,5.15,1.57,w,2.9,.24,edgeWhite,true);
   for(const x of [30.55,33.45])edgeWindow(x,5.23,1.30,1.55,1.85);
   const ext=box('Temple road corner flat roof',xm,6.72,1.2,w,.21,3.1,edgeWhite);K.roofs.push(ext);
   for(const y of [6.92,7.59])box('Temple road rooftop red parapet rail',xm,y,-.25,w,.17,.22,balconyRed);
   for(const x of [32.0,W1])box('Temple road rooftop red parapet pier',x,7.25,-.25,.20,.78,.25,balconyRed);
   for(let x=W0+.25;x<W1-.1;x+=.245)box('Temple road rooftop red baluster',x,7.25,-.25,.07,.6,.07,balconyRed);}
  // 15.02.17 / 15.04.55 (photo review): the passage ends at a one-storey block. Above its closed
  // return wall there is only a thick parapet and a dark water tank; the tiled two-storey building
  // seen beyond it stands further back and is not part of the temple.
  {const x0=47.9,x1=55.1,z0=2.45,z1=6.45,xm=(x0+x1)/2,zm=(z0+z1)/2,tankGrey=mat('#4b4b45');
   box('East passage end block ground floor',xm,1.95,zm-.1,x1-x0,3.7,z1-z0-.2,edgeWhite,true);
   const flat=box('East passage end block flat roof',xm,3.9,zm,x1-x0+.2,.2,z1-z0+.2,edgeWhite);K.roofs.push(flat);
   for(const [x,z,w,d] of [[x0+.11,zm,.22,z1-z0],[x1-.11,zm,.22,z1-z0],[xm,z0+.11,x1-x0,.22]])box('East passage end block roof parapet',x,4.45,z,w,.9,d,edgeWhite);
   box('East passage end block water tank',53.5,5.05,5.0,1.8,1.1,1.3,tankGrey);box('East passage end block water tank lid',53.5,5.64,5.0,1.9,.08,1.4,tankGrey);
   for(const dx of [-.75,.75])for(const dz of [-.5,.5])box('East passage end block water tank leg',53.5+dx,4.3,5.0+dz,.12,.4,.12,tankGrey);}
  // 15.03.33 (user): the marker stone stands in the middle of the east passage, not at its wall.
  {const dx=51.8-markerStone.position.x;markerStone.position.x+=dx;K.colliders[markerNav].minX+=dx;K.colliders[markerNav].maxX+=dx;}
  // User's 15.05.42 note: the old inner shrine runs further toward the rear range, leaving
  // less open court behind it. Two more bays (2.78 m): the rear wall and the stones behind
  // it move back, spanning parts stretch, and the last two bays' side details repeat.
  {const DZ=2*1.39,Z0=29.2,b3=new THREE.Box3(),c=new THREE.Vector3();const skylights=[];let roofMap=null;
   g.updateMatrixWorld(true);
   const inShrine=o=>{b3.setFromObject(o);return !b3.isEmpty()&&b3.min.x>30.2&&b3.max.x<49.8&&b3.min.z>18.8&&b3.max.z<30.9;};
   for(const o of [...g.children]){
     if(o.isInstancedMesh)continue;
     if(/^Small circuit (ritual stone foot|rounded stone)/.test(o.name)){b3.setFromObject(o);if(b3.min.z>30.3&&b3.max.z<32.5&&b3.min.x>35)o.position.z+=DZ;continue;}
     if(/^Inner (aisle translucent corrugated skylights|skylight )/.test(o.name)){skylights.push(o);continue;}
     if(!/^(Old inner shrine|Inner sanctum continuous stone aisle)/.test(o.name)||!inShrine(o))continue;
     if(b3.min.z>=Z0){o.position.z+=DZ;continue;}
     if(b3.min.z<20.6&&b3.max.z>29.3){
       const len=b3.max.z-b3.min.z,f=(len+DZ)/len,ry=o.rotation.y;
       if(o.isGroup){roofMap=z=>b3.min.z+(z-b3.min.z)*f;roofMap.lo=b3.min.z;roofMap.f=f;}
       if((o.isMesh||o.isGroup)&&Math.abs(Math.sin(ry))<1e-3)o.scale.z*=f;else if((o.isMesh||o.isGroup)&&Math.abs(Math.cos(ry))<1e-3)o.scale.x*=f;else continue;
       o.updateMatrixWorld(true);const lo=b3.min.z;b3.setFromObject(o);o.position.z+=lo-b3.min.z;continue;}
     if(b3.getCenter(c).z>Z0-DZ&&b3.max.z<Z0+.5&&!/lamp rack/.test(o.name)){const d=o.clone();d.position.z+=DZ;g.add(d);}
   }
   // The aisle skylights sit in the roof, so they follow its stretch.
   if(roofMap){const S=new THREE.Matrix4().makeTranslation(0,0,roofMap.lo).multiply(new THREE.Matrix4().makeScale(1,1,roofMap.f)).multiply(new THREE.Matrix4().makeTranslation(0,0,-roofMap.lo));
     for(const o of skylights){o.updateMatrix();o.matrix.premultiply(S).decompose(o.position,o.quaternion,o.scale);}}
   for(const q of K.colliders){if(q.minX<30.2||q.maxX>49.6||q.maxZ<29.2||q.maxZ>30.9||q.minZ<18.8)continue;
     if(q.minZ>=Z0){q.minZ+=DZ;q.maxZ+=DZ;}else if(q.minZ<20.6)q.maxZ+=DZ;}
   for(const r of [...K.surfaces,...K.ramps]){const lo=r.z-r.d/2,hi=r.z+r.d/2;
     if(r.x>30.2&&r.x<49.6&&lo<20.6&&lo>18.8&&hi>29.3&&hi<30.9){r.d+=DZ;r.z+=DZ/2;}}}
  // The portico's court front moves out 1.0 m, first the bell bay (user's note with 15.14.44) and
  // then the east side to match (15.14.51 note: the space behind the pillars is wider): its plinth,
  // panels, lip, side steps, pier, carved column and arch move; floor, ceiling and west wall stretch.
  {const DZ=1.0,b3=new THREE.Box3();g.updateMatrixWorld(true);
   const inBay=()=>(b3.min.x>=35.0&&b3.max.x<=38.1)||(b3.min.x>=40.1&&b3.max.x<=47.95);
   for(const o of g.children){if(o.isInstancedMesh)continue;b3.setFromObject(o);if(b3.isEmpty()||!inBay())continue;
     if(/^(Stair door|Courtyard exit|Great bell|Great bronze|Temple drum|Suspended|Passage )/.test(o.name)||b3.min.y>3.9)continue; // ground storey only
     if(b3.min.z>=7.15&&b3.max.z<=8.7){o.position.z+=DZ;continue;}
     if(/^(Courtyard portico masonry core|Courtyard portico raised marble platform|Courtyard portico ceiling slab|Bell hall ceiling slab|Bell hall white west wall)$/.test(o.name)&&b3.min.z>5.8&&b3.min.z<6.3&&b3.max.z>7.5&&b3.max.z<8){
       const lo=b3.min.z,f=(b3.max.z-lo+DZ)/(b3.max.z-lo);o.scale.z*=f;o.updateMatrixWorld(true);b3.setFromObject(o);o.position.z+=lo-b3.min.z;}}
   for(const c of K.colliders){if((c.minX<35.0||c.maxX>38.1)&&(c.minX<40.1||c.maxX>47.95))continue;
     if(c.bottom>3.9)continue;
     if(c.minZ>=7.15&&c.maxZ<=8.7&&!(c.minX>35.9&&c.maxX<37.2))c.minZ+=DZ,c.maxZ+=DZ;
     else if(c.minZ>5.8&&c.minZ<6.3&&c.maxZ>7.5&&c.maxZ<8)c.maxZ+=DZ;}
   for(const r of [...K.surfaces,...K.ramps]){if((r.x<35.0||r.x>38.0)&&(r.x<40.2||r.x>47.9))continue;const lo=r.z-r.d/2,hi=r.z+r.d/2;
     if(lo>=7.15&&hi<=8.7){r.z+=DZ;continue;}
     if(lo>6.1&&lo<6.3&&hi>7.7&&hi<7.9){r.d+=DZ;r.z+=DZ/2;}}}
  // 15.16.09: run the carved course around the low passage once the portico has reached
  // its final depth, so each relief stays embedded in its stone backing.
  for(const [x,out] of [[37.85,1],[40.25,-1]]){
    const back=6.22,front=8.87,center=(back+front)/2,length=front-back;
    box('Courtyard portico passage frieze',x+out*.02,.40,center,.04,.60,length,porticoStone);
    for(let i=0;i<7;i++)
      panel('Courtyard portico passage relief panel',x+out*.045,.40,back+.17+i*(length-.34)/6,.30,.32,porticoRelief,true);
    for(const y of [.17,.64])
      box('Courtyard portico passage frieze moulding',x+out*.041,y,center,.05,.06,length,porticoStone);
    const capFront=8.78;
    box('Courtyard portico passage marble lip',x+out*.025,.775,(back+capFront)/2,.05,.15,capFront-back,porticoMarble);
  }
  // User's notes (west of the inner sanctum front): the front building starts at the old
  // shrine's red wall line (x 31.7), not 2 m further west, and that red wall runs on north to
  // the facade so there is no opening through which the sanctum shows.
  {const XW=31.7,Z0=14.2,Z1=20.6,b3=new THREE.Box3();g.updateMatrixWorld(true);
   for(const o of [...g.children]){
     if(o.isInstancedMesh&&/^(Inner |Maroon pierced transom)/.test(o.name)){
     // User's note: instanced transom uprights and parapet pieces west of the cut floated in the sky.
     const m=new THREE.Matrix4(),p=new THREE.Vector3();let n=0;
     for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld);
       if(p.x<XW-.1&&p.z>=Z0&&p.z<=Z1)continue;o.setMatrixAt(n++,m);}
     if(n<o.count){o.count=n;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere?.();o.computeBoundingBox?.();}continue;}
   if(o.isInstancedMesh||!/^(Inner |Maroon pierced transom)/.test(o.name))continue;
     b3.setFromObject(o);if(b3.isEmpty()||b3.min.x>=XW-.02||b3.min.z<Z0||b3.max.z>Z1)continue;
     if(b3.max.x<=XW+.12){g.remove(o);continue;}
     if(!o.isMesh||Math.abs(Math.sin(o.rotation.y))>1e-3)continue;
     const hi=b3.max.x,f=(hi-XW)/(hi-b3.min.x);o.scale.x*=Math.abs(Math.cos(o.rotation.y))>.5?f:1;
     o.updateMatrixWorld(true);b3.setFromObject(o);o.position.x+=XW-b3.min.x;}
   for(let i=K.colliders.length-1;i>=0;i--){const c=K.colliders[i];if(c.minX>=XW-.02||c.minZ<Z0||c.maxZ>Z1||c.maxX<28.9)continue;
     if(c.maxX<=XW+.12)K.colliders.splice(i,1);else c.minX=XW;}
   for(const list of [K.surfaces,K.ramps])for(let i=list.length-1;i>=0;i--){const r=list[i],lo=r.x-r.w/2,hi=r.x+r.w/2;
     if(lo>=XW-.02||r.z-r.d/2<Z0||r.z+r.d/2>Z1||hi<28.9)continue;
     if(hi<=XW+.12)list.splice(i,1);else{r.w=hi-XW;r.x=(hi+XW)/2;}}
   box('Old inner shrine red side wall north run',31.76,2.1,(16.62+19.8)/2,.36,3.1,19.8-16.62,courtLaterite,true);
   box('Old inner shrine dark continuous sill north run',31.53,.63,(16.62+19.8)/2,.25,.2,19.8-16.62,stainedRecess);}
  // 15.11.08 / 15.11.17 (court side of the old shrine, built after its lengthening): a wide plain
  // plastered panel under the roof's north corner, three arches, a narrow red-framed doorway and
  // four more arches; a broad dark stone bench runs along the wall foot, broken at the doorway.
  {const xw=31.648,zd=26.01,rect=(w,y0,y1)=>{const s=new THREE.Shape();s.moveTo(-w/2,y0);s.lineTo(w/2,y0);s.lineTo(w/2,y1);s.lineTo(-w/2,y1);s.closePath();return new THREE.ShapeGeometry(s);};
   const plain=mesh('Old inner shrine court plain plastered panel',rect(2.0,.78,2.72),courtPanel,31.53,0,20.0);plain.rotation.y=-Math.PI/2;
   const bay=mesh('Old inner shrine court doorway plastered bay',rect(1.06,.75,2.74),courtPanel,xw,0,zd);bay.rotation.y=-Math.PI/2;
   box('Old inner shrine court doorway dark opening',xw-.02,1.6,zd,.03,1.75,.65,dark);
   for(const s of [-1,1])box('Old inner shrine court doorway red frame',xw-.05,1.6,zd+s*.385,.1,1.75,.12,courtLaterite);
   box('Old inner shrine court doorway red frame',xw-.05,2.535,zd,.1,.12,.89,courtLaterite);
   // The arched panels are recesses in the red wall, not white infill standing proud of it (they
   // lay 5 cm in front of the wall face, which a renderer shading by true normals shows as flat
   // white slabs): a 14 cm red facing with real arched openings stands in front of both side
   // walls, so every panel lies 9 cm back inside its arch, between piers that stay proud.
   const facing=(name,side,xFace,z0,z1,centres,m)=>{const sg=side<0?1:-1,a=sg*z0,b=sg*z1,lo=Math.min(a,b),hi=Math.max(a,b),s=new THREE.Shape();
     s.moveTo(lo,.65);s.lineTo(hi,.65);s.lineTo(hi,3.11);s.lineTo(lo,3.11);s.closePath();
     for(const zc of centres){const c=sg*zc,h=new THREE.Path();h.moveTo(c-.53,.87);h.lineTo(c+.53,.87);h.lineTo(c+.53,2.18);h.absarc(c,2.18,.53,0,Math.PI,false);h.closePath();s.holes.push(h);}
     const o=mesh(name,new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false,curveSegments:10}),m,xFace,0,0);o.rotation.y=side*Math.PI/2;};
   const bayZ=i=>20.45+i*1.39;
   facing('Old inner shrine court arched wall facing',-1,31.70,21.145,25.315,[1,2,3].map(bayZ),courtLaterite);
   facing('Old inner shrine court arched wall facing',-1,31.70,26.705,32.48,[5,6,7,8].map(bayZ),courtLaterite);
   facing('Old inner shrine east arched wall facing',1,48.22,19.76,32.48,[0,1,2,3,4,5,6,7,8].map(bayZ),wornRed);
   for(const [x0,z0,z1] of [[30.45,19.0,25.5],[30.85,26.5,33.0]]){const xm=(x0+31.66)/2,w=31.66-x0,zm=(z0+z1)/2,d=z1-z0;
     box('Old inner shrine court stone bench',xm,.44,zm,w-.08,.46,d-.08,weathered,true);
     box('Old inner shrine court stone bench base course',xm,.16,zm,w,.12,d,weathered);
     box('Old inner shrine court stone bench top slab',xm-.02,.71,zm,w+.04,.08,d+.06,weathered);}}
  // 15.04.08 / 15.02.23: the east veranda (blue porch to the blue-door shrine) stands about
  // 0.95 m above the court, not 0.6: raise its floor, plinth, bases and skirting, and rebuild
  // the recessed shrine stair and the corner flight to the new height.
  {const DY=.35,Y1=.95,b3=new THREE.Box3(),inR=b=>b.min.x>54.7&&b.max.x<58.3&&b.min.z>6.2&&b.max.z<20.9;g.updateMatrixWorld(true);
   for(const o of [...g.children]){b3.setFromObject(o);if(b3.isEmpty()||!inR(b3))continue;
     if(/^(Outer shrine recessed (access stair|stair side riser)|Entrance circuit (worn corner steps|corner landing))/.test(o.name)){g.remove(o);continue;}
     if(/^Outer circuit (white red-outlined plinth)$/.test(o.name)){o.scale.y*=(.85-.1)/.4;o.position.y=(.1+.85)/2;continue;}
     if(/^(Outer circuit raised red veranda|Outer shrine rear threshold|Outer circuit plinth white coping)$/.test(o.name)||(b3.min.y>.5&&b3.min.y<.7&&b3.max.y<1.6))o.position.y+=DY;}
   for(const r of K.surfaces)if(Math.abs(r.y-.6)<.02&&r.x-r.w/2>54.7&&r.x+r.w/2<58.3&&r.z-r.d/2>6.2&&r.z+r.d/2<20.9)r.y=Y1;
   for(let i=K.ramps.length-1;i>=0;i--){const r=K.ramps[i];if(r.x>54.7&&r.x<58.3&&r.z>6.2&&r.z<20.9)K.ramps.splice(i,1);}
   steps('Outer shrine recessed access stair',55.75,16.2,1.4,1.4,.1,Y1,'x',5);
   for(const z of [15.47,16.93])box('Outer shrine recessed stair side riser',55.75,(Y1+.1)/2,z,1.4,Y1-.1,.04,white);
   // 15.02.17: the flight is wide, filling the corner up to the service door, which opens
   // off its landing.
   box('Entrance circuit corner landing',55.58,Y1-.09,6.67,3.95,.18,.32,stoneFloor);K.surface(55.58,6.67,3.95,.32,Y1);
   steps('Entrance circuit worn corner steps',55.58,7.6,3.95,1.5,.1,Y1,'-z',5);
   for(const o of g.children)if(/^Entrance circuit (closed service door frame|closed blue service door|service door crossbar)$/.test(o.name))o.position.y+=Y1-.55;}
  // 15.11.17 / 15.11.08: over the west veranda's slab the parapet is low (~0.5 m), not a
  // tall pierced screen.
  {const b3=new THREE.Box3(),Y0=3.63,Y1=4.13;g.updateMatrixWorld(true);
   for(const o of [...g.children,...g.children.flatMap(c=>c.isGroup?c.children:[])]){
     if(!/^West veranda (pierced parapet|parapet pier|parapet continuous coping)$/.test(o.name))continue;
     b3.setFromObject(o);if(b3.isEmpty())continue;
     if(/coping/.test(o.name)){if(b3.min.y>4.2)o.position.y-=b3.min.y-(Y1-.02);continue;}
     const f=(Y1-Y0)/(b3.max.y-Y0);o.scale.y*=f;o.updateMatrixWorld(true);b3.setFromObject(o);o.position.y+=Y0-b3.min.y;}}
  // 15.05.42: the west veranda's southern stretch (z > 30.5) has plain openings and a solid,
  // mossy parapet; the scallops and pierced panels belong to the northern part (15.11.17).
  {const b3=new THREE.Box3(),Z0=30.5,mossy=mat('#b9b7a8',.97);g.updateMatrixWorld(true);
   for(const rg of g.children.filter(c=>c.isGroup&&c.name==='Outer circuit veranda roof'))
     for(const o of [...rg.children]){if(!/^West veranda (pierced parapet|parapet pier)$/.test(o.name))continue;b3.setFromObject(o);if(b3.min.z>Z0)rg.remove(o);}
   for(const o of [...g.children]){if(o.name!=='West veranda blue scalloped bay')continue;b3.setFromObject(o);if(b3.min.z>Z0)g.remove(o);}
   box('West veranda solid mossy parapet south',24.2,4.08,(Z0+45.4)/2,.22,.9,45.4-Z0,mossy);}
  // 15.02.23 / 15.01.44 / 15.02.17: the blue east porch stands higher than the veranda on a
  // mossy rubble plinth with a centred three-step stair; a flat slab roof projects over it;
  // the bay to its north is open, with a steep concrete stair climbing inside it.
  // Photo review, 15.02.23 head-on (red base .75 m as ruler): two round piers rise 3.65 m from the
  // porch floor to a slab well above the veranda's red fascia, under a deep blue lintel with a
  // scalloped underside and a tube light; dull slate shutters fill the back wall; a blue-framed
  // green lattice panel stands inside each pier; the rubble plinth is unbroken and is climbed by a
  // mounting block whose red-nosed steps descend sideways. In the next bay a white pier shares the
  // piers' red base, a concrete stair climbs behind a sloping white balustrade under a red
  // lintel band, and three red-nosed steps lead up from the court.
  {const rubble=mat('#77736a',.98),concrete=mat('#b9b6ab',.95),blockStone=mat('#6e6b63',.97),stepRed=mat('#8a2f28',.9),slate=mat('#3f5a6b',.8),frameBlue=mat('#1f86c8');
   for(const z of [8.55,11.45]){
     cyl('Outer entrance shrine tall pale blue pier red base',55.04,1.325,z,.17,.17,.75,red,16);
     cyl('Outer entrance shrine tall pale blue pier blue shaft',55.04,3.15,z,.16,.165,2.9,paleBlue,16);
     K.blocker(55.04,z,.36,.36,.6,4.6);}
   sideScallop('Outer entrance shrine wide scalloped arch',55.04,10,2.9,4.6,.86); // lintel .5 m deep at the crown, .86 at the piers
   box('Outer entrance shrine lintel tube light',54.83,4.42,10,.05,.05,1.1,whiteTrim);
   const slab=box('East porch projecting flat roof slab',56.0,4.675,10,3.6,.15,4.2,white);K.roofs.push(slab);
   box('East porch back wall upper',57.86,4.05,10,.28,1.1,4.2,white,true);
   box('East porch north cheek above the veranda roof',56.45,4.15,8.22,2.82,.92,.14,white);
   // Shutters measured on 15.02.23 through the back-wall plane: sill .7 m above the porch floor,
   // 2 m tall, 2.4 m wide, with a dark red-brown band of wall between their head and the lintel.
   box('East porch back wall dark red band',57.7,4.1,10,.04,.9,2.9,mat('#5e2f2b'));
   box('Outer entrance shrine blue closed shutters',57.66,2.65,10,.06,2.0,2.4,slate);
   for(const [y,h,z,d] of [[2.65,2.0,10,.06],[2.65,2.06,8.8,.06],[2.65,2.06,11.2,.06],[1.65,.06,10,2.4],[3.65,.06,10,2.4]])box('Outer entrance shrine shutter blue frame',57.62,y,z,.03,h,d,frameBlue);
   const latticeGreen=mat('#ffffff',.9);latticeGreen.map=canvasMap(128,(c,s)=>{c.fillStyle='#b7c4a0';c.fillRect(0,0,s,s);c.strokeStyle='#8f9c7c';c.lineWidth=3;
     for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.beginPath();c.moveTo(i*32+16,j*32+3);c.lineTo(i*32+29,j*32+16);c.lineTo(i*32+16,j*32+29);c.lineTo(i*32+3,j*32+16);c.closePath();c.stroke();}
     c.fillStyle='#5a6450';for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.beginPath();c.arc(i*32+16,j*32+16,4,0,7);c.fill();}});
   for(const z of [9.06,10.94]){
     box('Outer entrance shrine blue lower panel',55.0,1.325,z,.07,.75,.82,frameBlue);
     box('Outer entrance shrine green lattice panel',54.955,1.325,z,.03,.57,.64,latticeGreen);}
   // Plinth: one unbroken rubble front; only the stretch behind the block's landing can be stepped onto.
   box('East porch mossy rubble plinth',54.55,.48,10,.7,.96,3.6,rubble);
   for(const [a,b] of [[8.2,9.1],[10.3,11.8]])K.blocker(54.55,(a+b)/2,.7,b-a,0,.96);
   K.surface(54.625,10,.85,3.6,.955);
   box('East porch mounting block landing',53.75,.36,9.7,.9,.52,1.2,blockStone);K.surface(53.75,9.7,.9,1.2,.62);
   steps('East porch block south steps',53.75,10.6,.9,.6,.1,.42,'-z',2,blockStone,blockStone);
   steps('East porch block north steps',53.75,8.8,.9,.6,.1,.42,'z',2,blockStone,blockStone);
   for(const [y,z,d] of [[.595,9.7,1.2],[.395,10.45,.3],[.235,10.75,.3],[.395,8.95,.3],[.235,8.65,.3]])box('East porch block red nosing',53.29,y,z,.02,.05,d,stepRed);
   // Stair bay.
   box('East range stair bay white pier',55.05,2.45,12.0,.32,1.5,.32,white,true);
   box('East range stair bay pier red base',55.05,1.325,11.87,.34,.75,.6,red);
   const r0=K.ramps.length;steps('East range open bay concrete stair',56.55,12.625,2.0,.95,.95,2.6,'x',9,concrete,concrete);
   K.ramps.splice(r0);K.blocker(56.55,12.625,2.0,.95,.6,3.2);
   {const s=new THREE.Shape();s.moveTo(55.5,.95);s.lineTo(57.6,.95);s.lineTo(57.6,3.45);s.lineTo(55.5,1.85);s.closePath();
    mesh('East range open bay stair balustrade',new THREE.ExtrudeGeometry(s,{depth:.10,bevelEnabled:false}),white,0,0,13.1);K.blocker(56.55,13.15,2.1,.1,.6,3.4);}
   box('East range open bay red lintel band',54.9,3.335,13.25,.18,.37,3.0,red);
   steps('East range stair bay court steps',54.6,12.6,.9,1.2,.1,.95,'x',3,blockStone,blockStone);
   for(let i=0;i<3;i++)box('East range stair bay step red nosing',54.16+i*.3,.1+.85*(i+1)/3-.03,12.6,.03,.06,1.2,stepRed);}
  // 15.15.11 / 15.14.30: the bell-hall and stair-enclosure walls stop behind the entrance hall's
  // rear wall (z 5.98); their ends showed as posts beneath the paintings.
  {const b3=new THREE.Box3();g.updateMatrixWorld(true);
   for(const o of g.children){if(!/^(Bell hall white west wall|Stair enclosure white east wall)$/.test(o.name))continue;
     b3.setFromObject(o);if(b3.min.z>=5.98||b3.max.z<6.3)continue;
     const f=(b3.max.z-6.0)/(b3.max.z-b3.min.z);o.scale.z*=f;o.position.z+=(6.0-b3.min.z)/2;}}
  // User's note (upper gallery): the stair well is open to the hall below, so the blue name
  // board shows from the entrance; no floor or ceiling spans it.
  {const X0=37.6,X1=40.3,Z0=-1.63,Z1=.2,b3=new THREE.Box3(),parts=(x0,x1,z0,z1)=>
     [[x0,X0,z0,z1],[X1,x1,z0,z1],[X0,X1,z0,Z0],[X0,X1,Z1,z1]].filter(([a,b,c,d])=>b-a>.01&&d-c>.01);
   g.updateMatrixWorld(true);
   for(const o of [...g.children]){
     if(!o.isMesh||!/^(Upper gallery main floor|Entrance hall whitewashed ceiling under gallery|Upper hall worn gray concrete floor)$/.test(o.name))continue;
     b3.setFromObject(o);if(b3.min.x>X0||b3.max.x<X1||b3.min.z>Z0||b3.max.z<Z1)continue;
     const y=(b3.min.y+b3.max.y)/2,h=b3.max.y-b3.min.y;
     for(const [a,b,c,d] of parts(b3.min.x,b3.max.x,b3.min.z,b3.max.z))box(o.name,(a+b)/2,y,(c+d)/2,b-a,h,d-c,o.material);
     g.remove(o);}
   for(const r of [...K.surfaces]){const x0=r.x-r.w/2,x1=r.x+r.w/2,z0=r.z-r.d/2,z1=r.z+r.d/2;
     if(r.y<3.5||x0>X0||x1<X1||z0>Z0||z1<Z1)continue;K.surfaces.splice(K.surfaces.indexOf(r),1);
     for(const [a,b,c,d] of parts(x0,x1,z0,z1))K.surface((a+b)/2,(c+d)/2,b-a,d-c,r.y);}}
  // 15.10.34 / 15.02.27 / 15.03.51: the red balcony with its white floral panels stands directly over
  // the portico's scalloped beams, so the upper gallery runs out over the portico and the passage,
  // and the corrugated roof comes forward with it.
  {const Z0=6.13,Z1=8.64,DZ=Z1-Z0;
   for(const o of g.children){
     if(/^Courtyard gallery (red balcony|white floral lattice|slender timber support)/.test(o.name))o.position.z+=DZ;
     else if(o.name==='Upper courtyard gallery lintel'){o.scale.x=12.3/17.65;o.position.x=41.7;o.position.z+=DZ;}
     else if(o.name==='Upper courtyard gallery end post'&&o.position.x>40)o.position.z+=DZ;
   }
   for(const c of K.colliders)if(Math.abs(c.bottom-4.08)<.01&&Math.abs(c.top-5.12)<.01&&c.minX>35.5&&c.maxX<47.8&&Math.abs((c.minZ+c.maxZ)/2-Z0)<.05){c.minZ+=DZ;c.maxZ+=DZ;}
   const roofF=(9.3-2.55)/(7.04-2.55);galleryRoof.scale.z=roofF;galleryRoof.position.z=2.55*(1-roofF);
   floor('Upper gallery floor over the portico',41.65,(galleryBack+Z1+.13)/2,12.1,Z1+.13-galleryBack,4.08,oxideFloor);
   box('Courtyard portico passage ceiling',39.05,3.885,7.52,2.5,.03,2.9,white);
   scallop('Courtyard portico scalloped arch',39.1,8.58,2.62,3.82,.26,whiteTrim,.43);
   for(const x of [35.6,47.7]){
     box('Courtyard gallery red balcony side base',x,4.16,(Z0+Z1)/2,.27,.16,DZ,red);
     box('Courtyard gallery red balcony side coping',x,5.04,(Z0+Z1)/2,.27,.16,DZ,red);
     box('Courtyard gallery balcony side panel',x,4.60,(Z0+Z1)/2,.08,.74,DZ-.2,whiteTrim);
     K.blocker(x,(Z0+Z1)/2,.26,DZ,4.08,5.12);
   }}
  // Photo review: west of the entrance block (x < 35) the upper floor slab and its ceiling ran 1.7 m
  // out in front of the road frontage as a floating shelf. Keep only the part inside the building.
  {const XC=35,ZC=1.75,b3=new THREE.Box3();g.updateMatrixWorld(true);
   for(const o of [...g.children]){
     if(!o.isMesh||!/^(Upper gallery main floor|Entrance hall whitewashed ceiling under gallery|Upper hall worn gray concrete floor)$/.test(o.name))continue;
     b3.setFromObject(o);if(b3.min.x>XC-1||b3.min.z>ZC-.1)continue;
     const w=b3.max.x-b3.min.x,d=b3.max.z-b3.min.z,x1=Math.min(b3.max.x,XC);
     if(b3.max.z>ZC+.1){const west=o.clone();west.scale.x*=(x1-b3.min.x)/w;west.position.x=(b3.min.x+x1)/2;west.scale.z*=(b3.max.z-ZC)/d;west.position.z=(ZC+b3.max.z)/2;g.add(west);}
     if(b3.max.x>XC+.1){o.scale.x*=(b3.max.x-XC)/w;o.position.x=(XC+b3.max.x)/2;}else g.remove(o);}
   for(const r of [...K.surfaces]){const x0=r.x-r.w/2,x1=r.x+r.w/2,z0=r.z-r.d/2,z1=r.z+r.d/2;
     if(r.y<3.5||r.y>4.5||x0<29.5||x0>XC-1||z0>ZC-.1)continue; // temple surfaces only
     const xe=Math.min(x1,XC);K.surfaces.splice(K.surfaces.indexOf(r),1);
     if(z1>ZC+.1)K.surface((x0+xe)/2,(ZC+z1)/2,xe-x0,z1-ZC,r.y);
     if(x1>XC+.1)K.surface((XC+x1)/2,r.z,x1-XC,r.d,r.y);}}
  // Flicker pass (tools/scan-zfight.mjs): where two finishes lay in one plane they shimmered as the
  // camera moved. The part that should not show gives way by a few millimetres; nothing moves visibly
  // and the navigation records are untouched. Stair treads sink under the floors they meet, caps
  // overhang the blocks they cover, and trims stand proud of the faces they are painted on.
  {const side=(x0,d)=>o=>{o.position.x+=o.position.x<x0?d:-d;};
   const give={
     'Inner front building foundation':[.002,-.006,0],
     'Inner front facade pier':o=>{if(o.position.x<33)o.position.x+=.003;}, // west wall head sits inside the weathered cornice end
     'Inner plinth cut end face':side(39,.004),
     'Inner entrance raised platform':[.003,0,0],
     'Inner rear raised ledge':o=>{o.scale.z*=1.032/1.04;o.scale.x*=14.092/14.1;},
     'Inner plinth red trim':[0,0,-.004],
     'Inner service door steps tread 2':[0,-.003,0],
     'Courtyard exit landing':[0,.004,0],
     'Courtyard descending stair tread 2':o=>{o.scale.y*=.97;o.position.y-=.0015;}, // top only: its foot stays on the landing
     'Side bay central approach steps tread 3':[0,-.003,0],
     'Temple gallery access stair tread 22':[0,-.003,0],
     'Entrance circuit corner landing':[0,-.003,0],
     'Entrance circuit worn corner steps tread 5':[0,-.003,0],
     'Temple road balcony white soffit':o=>{if(o.position.x>30.5)o.position.z+=.004;},
     'Temple road porch red foot':[0,0,.015],
     'Sanctum cella side wall':[0,0,.004],
     'Old inner shrine red rear wall':[.003,0,0],
     'Old inner shrine red side wall':[0,0,-.003],
     'Rear upper storey side return':side(29.75,.003),
     'East range tower red top band':[0,.003,0],
     'Covered hall front wall head':[-.003,0,0],
   };
   g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const d=give[o.name];if(!d)return;
     if(typeof d==='function')d(o);else{o.position.x+=d[0];o.position.y+=d[1];o.position.z+=d[2];}});}
  // Veranda corners (probe-pose straight down at 24.2,48.8 and 23.4,47.3): the side verandas' plinths and
  // copings ran on under the rear veranda to the back wall, and the rear ones ran across the side verandas,
  // so white coping strips lay 5 mm proud across the red floors. Each is recut to stop at the inner corner.
  {const b=new THREE.Box3();g.updateMatrixWorld(true);
   const recut=(o,axis,lo,hi)=>{b.setFromObject(o);const n0=Math.max(b.min[axis],lo),n1=Math.min(b.max[axis],hi);
     if(n1-n0<.01||(n0===b.min[axis]&&n1===b.max[axis]))return;
     const mn=b.min.clone(),mx=b.max.clone();mn[axis]=n0;mx[axis]=n1;g.remove(o);
     box(o.name,(mn.x+mx.x)/2,(mn.y+mx.y)/2,(mn.z+mx.z)/2,mx.x-mn.x,mx.y-mn.y,mx.z-mn.z,o.material);};
   for(const o of [...g.children]){if(!o.isMesh||o.isInstancedMesh)continue;
     if(/^Outer circuit (white red-outlined plinth|plinth white coping|damp plinth foot)$/.test(o.name)){b.setFromObject(o);if(b.max.z>43.2)recut(o,'z',-1e9,42.94);}
     else if(/^Rear circuit (outlined plinth|white plinth coping)$/.test(o.name))recut(o,'x',24.06,55.19);}}
  // 15.08.10: the photographed front platform room has a flat ceiling, so the old hip eave
  // cannot hang below it. Do this after the established roof stretch, preserving every skylight.
  // A short concealed junction meets the rear beam at 3.69 m and rises to the unchanged hip
  // roof 1.15 m behind it; the outer eaves keep their existing profile.
  {const front=19.5,back=20.65,bounds=new THREE.Box3();g.updateMatrixWorld(true);
   const roofInverse=oldRoof.matrixWorld.clone().invert(),point=new THREE.Vector3();
   const height=(x,z)=>{point.set(x,0,z).applyMatrix4(roofInverse);return roofHeight(point.x,point.z);};
   const tileBounds=new THREE.Box3().setFromObject(oldTiles),left=tileBounds.min.x,right=tileBounds.max.x;
   // Clip complete triangles with interpolated UVs. Close cut timber/course boxes as well.
   const clip=(o,z0,cap)=>{bounds.setFromObject(o);if(bounds.min.z>=z0-.00001)return;
     if(bounds.max.z<=z0){o.removeFromParent();return;}
     const original=o.geometry,geo=original.index?original.toNonIndexed():original,p=geo.attributes.position,uv=geo.attributes.uv;
     const inverse=o.matrixWorld.clone().invert(),pos=[],tex=[],cut=new Map();
     const emit=v=>{const local=v.p.clone().applyMatrix4(inverse);pos.push(local.x,local.y,local.z);if(uv)tex.push(...v.uv);};
     for(let i=0;i<p.count;i+=3){const triangle=[];for(let j=0;j<3;j++)triangle.push({p:new THREE.Vector3().fromBufferAttribute(p,i+j).applyMatrix4(o.matrixWorld),uv:uv?[uv.getX(i+j),uv.getY(i+j)]:[]});
       const polygon=[];for(let j=0;j<3;j++){const a=triangle[j],b=triangle[(j+1)%3],inside=a.p.z>=z0;
         if(inside)polygon.push(a);if(inside===(b.p.z>=z0))continue;
         const t=(z0-a.p.z)/(b.p.z-a.p.z),v={p:a.p.clone().lerp(b.p,t),uv:a.uv.map((n,k)=>n+(b.uv[k]-n)*t)};v.p.z=z0;polygon.push(v);
         if(cap)cut.set(v.p.x.toFixed(5)+','+v.p.y.toFixed(5),v);}
       for(let j=1;j<polygon.length-1;j++)for(const v of [polygon[0],polygon[j],polygon[j+1]])emit(v);
     }
     if(cap&&cut.size>=3){const edge=[...cut.values()],centre=edge.reduce((v,q)=>v.add(q.p),new THREE.Vector3()).multiplyScalar(1/edge.length);
       edge.sort((a,b)=>Math.atan2(b.p.y-centre.y,b.p.x-centre.x)-Math.atan2(a.p.y-centre.y,a.p.x-centre.x));
       for(let j=0;j<edge.length;j++)for(const v of [{p:centre,uv:[centre.x*.36,centre.y*.36]},edge[j],edge[(j+1)%edge.length]])emit(v);}
     const trimmed=new THREE.BufferGeometry();trimmed.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(uv)trimmed.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));trimmed.computeVertexNormals();
     o.geometry=trimmed;original.dispose();if(geo!==original)geo.dispose();
   };
   for(const o of [...oldRoof.children])if(o.isMesh){
     const course=/overlapping gray roof course|dark exposed rafters/.test(o.name);
     clip(o,o===oldTiles||course?back:front,o!==oldTiles);
   }
   // Use the clipped triangles' boundary knots, not the ideal profile: its coarse corner
   // triangles are a few centimetres lower. Shared knots make a continuous physical join.
   const knots=new Set([left,31.7,48.2,right]),p=oldTiles.geometry.attributes.position;
   for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i).applyMatrix4(oldTiles.matrixWorld);if(Math.abs(point.z-back)<.00001)knots.add(+point.x.toFixed(6));}
   const backHeights=new Map(),roofRay=new THREE.Raycaster();
   const actualBack=x=>{if(!backHeights.has(x)){roofRay.set(new THREE.Vector3(Math.max(left+.00001,Math.min(right-.00001,x)),10,back+.00001),new THREE.Vector3(0,-1,0));backHeights.set(x,roofRay.intersectObject(oldTiles,true)[0].point.y);}return backHeights.get(x);};
   const positions=[],uvs=[],xs=[...knots].sort((a,b)=>a-b);
   for(let k=0;k<xs.length-1;k++){const x0=xs[k],x1=xs[k+1];if(x1-x0<.00001)continue;const nx=Math.ceil((x1-x0)/.14),nz=12;
     const vertex=(i,j)=>{const x=x0+(x1-x0)*i/nx,z=front+(back-front)*j/nz;
       const blend=Math.max(0,Math.min(1,(x-left)/(31.7-left),(right-x)/(right-48.2)));
       const y0=height(x,front)+blend*(innerHallSoffit-innerHallBeamDepth-height(x,front));
       return [x,y0+(actualBack(x)-y0)*j/nz,z];};
     for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i,j+1),d=vertex(i+1,j+1);
       for(const v of [a,c,b,b,c,d]){positions.push(...v);point.set(...v).applyMatrix4(roofInverse);uvs.push((point.x-39)*.36,(point.z-24.85)*.36);}}
   }
   const junction=new THREE.BufferGeometry();junction.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));junction.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));junction.computeVertexNormals();
   const join=mesh('Old inner shrine concealed hall roof junction',junction,oldTiles.material);K.roofs.push(join);
  }
  // The slot cover is a light corrugated shed, not a floating plane. Small steel bearings
  // meet the existing roof surfaces; nothing extends through the supported white ceiling.
  {
    g.updateMatrixWorld(true);
    const supports=[innerHallRoof,g.getObjectByName('Old inner shrine concealed hall roof junction')],frame=mat('#54534b',.76,{metalness:.45}),ray=new THREE.Raycaster();
    for(const z of [innerRustFront+.05,innerRustBack-.05]){
      const top=innerRustHeight(z)-.025;
      K.beam(g,'Inner slot roof steel cross bearing',[37.80,top,z],[40.20,top,z],.05,frame);
      for(const x of [37.82,40.18]){
        ray.set(new THREE.Vector3(x,4.45,z),new THREE.Vector3(0,-1,0));
        const foot=ray.intersectObjects(supports,false)[0];if(!foot)throw new Error('Missing inner slot roof bearing');
        box('Inner slot roof steel support',x,(foot.point.y+top)/2,z,.045,top-foot.point.y,.045,frame);
      }
    }
  }
  // Place the temple complex (authored with its porch on the house's front line) K.templeShiftZ
  // further back from the lane, with its navigation.
  const ts=K.templeShiftZ||0;g.position.z+=ts;
  for(const c of K.colliders.slice(navStart.colliders)){c.minZ+=ts;c.maxZ+=ts;}
  for(const r of [...K.surfaces.slice(navStart.surfaces),...K.ramps.slice(navStart.ramps)])r.z+=ts;
  for(const l of K.labels.slice(navStart.labels))l.position=[l.position[0],l.position[1],l.position[2]+ts];
  return g;
}
