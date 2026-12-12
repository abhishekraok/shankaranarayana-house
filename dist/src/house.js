import * as THREE from 'three';

// Editable reconstruction of the supplied ground-floor plan, facing -Z.
// Dimensions and unseen upper rooms are estimates; source photographs control
// the characteristic timber, turquoise plaster, oxide floors and roof forms.
export function buildHouse(K) {
  const navStart={colliders:K.colliders.length,surfaces:K.surfaces.length,ramps:K.ramps.length,labels:K.labels.length};
  const g = new THREE.Group();
  g.name = 'Grandparents house — courtyard plan';
  const F = .45, U = 3.85, E = 3.55;
  // 14.56.07–14.56.47: weathered timber, turquoise sitting bays and oxide floors
  // belong to the outside veranda, before the main doorway at z=2.05.
  const oldTimberCanvas=document.createElement('canvas');oldTimberCanvas.width=oldTimberCanvas.height=512;
  const timberPaint=oldTimberCanvas.getContext('2d');timberPaint.fillStyle='#645951';timberPaint.fillRect(0,0,512,512);
  for(let i=0;i<1800;i++){
    const x=(i*173)%512,y=(i*317)%512;
    timberPaint.strokeStyle=['#292d2918','#a6977b18','#302e2815','#b8aaa510'][i%4];
    timberPaint.lineWidth=.5;timberPaint.beginPath();timberPaint.moveTo(x,y);timberPaint.lineTo(x+Math.sin(i)*2,y+45+i%135);timberPaint.stroke();
  }
  // 14.56.30: oiled near-black timber, worn to grey-brown where hands and
  // weather reach, with long vertical checks in the grain.
  {let n=19391;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};const c=timberPaint;
   c.fillStyle='rgba(38,32,28,.20)';c.fillRect(0,0,512,512); // 14.56.30: weathered grey-brown (about #48352f), not black
   const soft=(x,y,rx,ry,rgb,a)=>{for(const dx of [-512,0,512])for(const dy of [-512,0,512]){c.save();c.translate(x+dx,y+dy);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore();}};
   for(let i=0;i<26;i++)soft(r()*512,r()*512,18+r()*50,50+r()*120,'128,116,100',.18+r()*.22);
   for(let i=0;i<30;i++)soft(r()*512,r()*512,10+r()*30,30+r()*90,'20,17,15',.15+r()*.2);
   for(let i=0;i<90;i++){const x=r()*512,y=r()*512,h=30+r()*160;c.strokeStyle=`rgba(${r()<.7?'14,12,10':'150,138,118'},${.25+r()*.35})`;c.lineWidth=.6+r()*1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*4-2,y+h);c.stroke();}
  }
  const timberMap=new THREE.CanvasTexture(oldTimberCanvas);timberMap.colorSpace=THREE.SRGBColorSpace;timberMap.wrapS=timberMap.wrapT=THREE.RepeatWrapping;
  const verandaTimber=new THREE.MeshStandardMaterial({map:timberMap,bumpMap:timberMap,bumpScale:.004,roughness:.9});
  // Deep oiled timber under the veranda, with short checks and uneven wear
  // rather than repeating glossy stripes. Keep the roof members' old finish.
  const shelteredTimberMap=K.weatheredMap(19391,(u,v,noise,grain)=>{
    const fine=3.0*noise(221,34)+2.9*noise(134,16)+2.3*noise(80,12);
    const rub=5.5*noise(19,16)+5.0*noise(37,27)+2.6*noise(103,83);
    const exposed=THREE.MathUtils.smoothstep(noise(38,32)*.56+noise(88,67)*.44,.32,.73);
    const value=fine+rub+grain*2.3;
    return [68+value+exposed*19,56+value+exposed*12,50+value+exposed*7];
  });
  const shelteredTimber=new THREE.MeshStandardMaterial({map:shelteredTimberMap,bumpMap:shelteredTimberMap,bumpScale:.0017,roughness:.92});
  const darkDoorTimber=shelteredTimber.clone();darkDoorTimber.color.setRGB(.72,.76,.79);
  // 14.56.30: the veranda lime-wash is a bright mint turquoise.
  K.baseGrime(K.M.aqua,{top:1.6,strength:.45,tint:[.7,.66,.58]});
  const verandaAqua=K.M.aqua.clone();K.baseGrime(verandaAqua,{top:1.5,strength:.35,tint:[.7,.66,.58]});verandaAqua.color.setRGB(.98,1.08,1.02); // 14.31.25 / 14.31.43 / 14.57.08: a pale mint, about #b6e3d7
  const verandaRed=K.M.red.clone();verandaRed.color.setRGB(.88,.80,.84);verandaRed.roughness=.76; // 14.56.30: floor about #4c2524 in the photo
  // 14.41.43 / 14.44.22: worn grey cement walkways and pale, stained whitewash
  // on the rear veranda, rather than oxide floors and turquoise paint.
  let washSeed=4127;const washRand=()=>{washSeed=(Math.imul(washSeed,1664525)+1013904223)>>>0;return washSeed/4294967296;};
  const paintedMap=(size,paint,repeat)=>{if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat);return t;};
  const greyCement=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.82,map:paintedMap(256,(c,s)=>{
    c.fillStyle='#8b8a82';c.fillRect(0,0,s,s);
    for(let i=0;i<220;i++){const v=washRand()<.5?55:185;c.fillStyle=`rgba(${v},${v},${v-6},${.04+washRand()*.08})`;c.beginPath();c.ellipse(washRand()*s,washRand()*s,2+washRand()*12,1+washRand()*6,washRand()*3,0,Math.PI*2);c.fill();}
  },.5)});
  const rearWash=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.95,map:paintedMap(512,(c,s)=>{
    c.fillStyle='#cddfd6';c.fillRect(0,0,s,s);
    for(let i=0;i<90;i++){const x=washRand()*s,y=washRand()*s,h=30+washRand()*120;const a=.08+washRand()*.16,w=3+washRand()*18;
      // soft-sided runs of damp: as hard-edged bars they read as grey rectangles on the kitchen and rear walls
      for(let k=0;k<w;k++){const e=Math.sin(Math.PI*(k+.5)/w),g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(58,62,52,0)');g.addColorStop(.12,`rgba(58,62,52,${a*e*e})`);g.addColorStop(1,'rgba(58,62,52,0)');c.fillStyle=g;c.fillRect(x+k,y,1.05,h);}}
    for(let i=0;i<260;i++){const r=washRand()<.3;c.fillStyle=r?`rgba(150,82,56,${.06+washRand()*.14})`:`rgba(70,72,62,${.05+washRand()*.12})`;c.fillRect(washRand()*s,washRand()*s,1+washRand()*4,1+washRand()*4);}
  },.3)});
  // The 4:37–4:54 pan follows one continuous limewashed wall. Weathering at
  // ankle and waist height continues across the separate wall and window boxes.
  const clockWashMap=K.weatheredMap(440,(u,v,noise,grain)=>{
    const age=4.1*noise(31,29)+2.7*noise(81,67)+1.6*grain;
    const damp=THREE.MathUtils.smoothstep(v,.53,.95)*
      (.34+.27*noise(20,17)+.20*noise(92,13));
    const wear=THREE.MathUtils.smoothstep(noise(43,39)*.57+noise(129,87)*.43,.37,.77);
    return [183+age-damp*16+wear*6,202+age-damp*21+wear*5,195+age-damp*20+wear*3];
  });
  clockWashMap.repeat.set(.5,.5);
  const clockWash=new THREE.MeshStandardMaterial({roughness:.96,map:clockWashMap,bumpMap:clockWashMap,bumpScale:.0013});
  clockWash.userData.worldAnchored=true;
  K.baseGrime(clockWash,{top:1.35,strength:.48,tint:[.65,.61,.51]});
  const batches = new Map();
  const mat = key => typeof key === 'string' ? K.M[key] : key;
  const b = (name,x,y,z,w,h,d,m='plaster',solid=false) => K.box(g,name,x,y,z,w,h,d,m,solid);
  const detail = (x,y,z,w,h,d,m='wood',ry=0,rz=0) => {
    const material=mat(m);
    if (!batches.has(material)) batches.set(material,[]);
    batches.get(material).push({x,y,z,w,h,d,ry,rz});
  };
  const floor = (name,x,z,w,d,y=F,m='red',thick=.18) => {
    b(name,x,y-thick/2,z,w,thick,d,m);
    K.surface(x,z,w,d,y);
  };
  let skirting=true; // off where a photo shows plain plaster to the floor
  const wallX = (name,x1,x2,z,y,h,opens=[],m='aqua',t=.25) => {
    let cursor=x1;
    for (const o of [...opens].sort((a,b)=>a.c-b.c)) {
      const left=o.c-o.w/2, right=o.c+o.w/2, bottom=o.bottom||0, top=o.top||2.5;
      if(left>cursor) b(name+' pier',(cursor+left)/2,y+h/2,z,left-cursor,h,t,m,true);
      if(bottom>0) b(name+' sill',o.c,y+bottom/2,z,o.w,bottom,t,m,true);
      if(top<h) b(name+' lintel',o.c,y+(top+h)/2,z,o.w,h-top,t,m,true);
      cursor=right;
    }
    if(cursor<x2) b(name+' pier',(cursor+x2)/2,y+h/2,z,x2-cursor,h,t,m,true);
    // Red oxide skirting stops at doors.
    if(!skirting)return;
    let sc=x1;
    for(const o of [...opens].filter(o=>!o.bottom).sort((a,b)=>a.c-b.c)) {
      const left=o.c-o.w/2;
      if(left>sc) detail((sc+left)/2,y+.19,z,left-sc,.38,t+.012,'red');
      sc=o.c+o.w/2;
    }
    if(sc<x2) detail((sc+x2)/2,y+.19,z,x2-sc,.38,t+.012,'red');
  };
  const wallZ = (name,x,z1,z2,y,h,opens=[],m='aqua',t=.25) => {
    let cursor=z1;
    for(const o of [...opens].sort((a,b)=>a.c-b.c)) {
      const left=o.c-o.w/2,right=o.c+o.w/2,bottom=o.bottom||0,top=o.top||2.5;
      if(left>cursor)b(name+' pier',x,y+h/2,(cursor+left)/2,t,h,left-cursor,m,true);
      if(bottom>0)b(name+' sill',x,y+bottom/2,o.c,t,bottom,o.w,m,true);
      if(top<h)b(name+' lintel',x,y+(top+h)/2,o.c,t,h-top,o.w,m,true);
      cursor=right;
    }
    if(cursor<z2)b(name+' pier',x,y+h/2,(cursor+z2)/2,t,h,z2-cursor,m,true);
  };
  function doorX(x,z,width=1.65,y=F,h=2.45,side=1,leaves=true,timber='wood',rails='blue') {
    detail(x-width/2-.075,y+h/2,z,.15,h,.37,timber);
    detail(x+width/2+.075,y+h/2,z,.15,h,.37,timber);
    detail(x,y+h+.06,z,width+.3,.18,.4,timber);
    detail(x,y+h+.21,z,width+.42,.12,.32,timber);
    // Open double shutters sit against the jambs and leave the route clear.
    for(const s of leaves?[-1,1]:[]) {
      if(side===0){detail(x+s*(width*.75+.10),y+h*.48,z-.21,width*.46,h*.96,.075,timber);continue;}
      const px=x+s*(width/2+.025),pz=z+side*width*.23;
      detail(px,y+h*.48,pz,.075,h*.96,width*.46,timber);
      detail(px+s*.04,y+h*.35,pz,.05,.08,width*.42,rails);
      detail(px+s*.04,y+h*.68,pz,.05,.08,width*.42,rails);
    }
  }
  function grilleX(x,z,w=1.5,y=F+1.1,h=1.25,reveal='cream',back='wood',bar='blue',recessFromRoom=false) {
    if(recessFromRoom){
      for(const side of [-1,1])detail(x+side*(w/2+.055),y+h/2,z,.11,h+.22,.12,reveal);
      for(const edge of [y-.055,y+h+.055])detail(x,edge,z,w,.11,.12,reveal);
    }else{
      detail(x,y+h/2,z,w+.22,h+.22,.12,reveal);
    }
    detail(x,y+h/2,z-.075,w,h,.1,back);
    for(const yy of [y,y+h*.5,y+h])detail(x,yy,z-.145,w+.1,.09,.08,bar);
    for(const xx of [x-w/2,x+w/2])detail(xx,y+h/2,z-.145,.085,h+.1,.08,bar);
    for(let xx=x-w/2+.12;xx<x+w/2;xx+=.13)detail(xx,y+h/2,z-.17,.026,h,.035,bar);
  }
  function grilleZ(x,z,w=1.6,y=F+1.0,h=1.35) {
    detail(x,y+h/2,z,.13,h+.18,w+.18,'wood');
    for(const yy of [y,y+h*.48,y+h])detail(x+.09,yy,z,.07,.09,w,'blue');
    for(let zz=z-w/2;zz<=z+w/2;zz+=.14)detail(x+.1,y+h/2,zz,.06,h,.035,'blue');
  }
  function fenceX(x1,x2,z,y=F,height=1.13) {
    for(const yy of [y+.1,y+.62,y+height])detail((x1+x2)/2,yy,z,x2-x1,.095,.09,'blue');
    for(let x=x1+.08;x<x2;x+=.18)detail(x,y+height/2,z,.052,height,.065,'blue');
    K.blocker((x1+x2)/2,z,x2-x1,.12,y,y+height);
  }
  function fenceZ(x,z1,z2,y=F,height=1.13) {
    for(const yy of [y+.1,y+.62,y+height])detail(x,yy,(z1+z2)/2,.095,.095,z2-z1,'blue');
    for(let z=z1+.08;z<z2;z+=.18)detail(x,y+height/2,z,.065,height,.052,'blue');
    K.blocker(x,(z1+z2)/2,.12,z2-z1,y,y+height);
  }
  function column(x,z,y=F,height=3.0,r=.14) {
    K.column(g,'Carved timber column',x,z,y,height,r,'wood');
    // Broad capitals and curved-looking stepped brackets characteristic of the hall.
    for(let i=0;i<3;i++)detail(x,y+height-.14-i*.1,z,.84-i*.16,.115,.3,'wood');
    for(const s of [-1,1]) {
      detail(x+s*.36,y+height-.24,z,.45,.12,.19,'wood',0,s*.4);
    }
  }
  function stairs(name,x,z,w,d,low,high,dir='-z',count=20) {
    const run=d/count, rise=(high-low)/count;
    for(let i=0;i<count;i++) {
      const cz=dir==='-z'?z+d/2-(i+.5)*run:z-d/2+(i+.5)*run;
      b(name+' tread '+i,x,low+(i+1)*rise-.075,cz,w,.15,run+.018,'paleStone');
    }
    K.ramp(x,z,w,d,dir,low,high);
  }

  // Ring of shaded rooms and verandas around the central unroofed court.
  // East-facing convention: east=-Z, north=-X. 175312 shows a lower
  // court pocket and north-south treads, not steps along the front edge.
  // User's notes (game, at the entrance and in the court): no raised floor in the centre. The entry
  // passage runs at ground level from the lane to the court pocket; only the side platforms are raised.
  const EL=.075;
  // User's note (game, court front, 2026-10-02): the raised red floor east of the passage starts in
  // line with the court's blue railing (hallX). From the sitting platform to there the hall floor is
  // at ground level with the passage and the court pocket, in the same smooth dark stone.
  const hallX=6.85;
  floor('Front range plinth',-6.61,2.2,10.78,4.4);
  floor('Front range plinth',6.61,1.1,10.78,2.2);
  floor('Front range plinth',2.515,3.3,2.59,2.2);
  floor('Front range plinth',(hallX+12)/2,3.3,12-hallX,2.2);
  floor('Front range north return',-8.025,5.2,7.95,1.6);
  // User's note (snake god pit): the grey pocket floor is the right tile and height, and it
  // runs on across the front of the God room; red is only for the raised platforms.
  floor('Front range south return',(hallX+12)/2,5.2,12-hallX,1.6);
  floor('Entrance right lower court pocket',-3.15,5.2,1.8,1.6,.075,'stone',.08);
  floor('Entrance right lower court pocket',.78,5.35,6.06,1.3,.075,'stone',.08);
  floor('Entrance right lower court pocket',0,6.08,4.8,.17,.075,'stone',.08); // up to the God room platform fronts (z 6.155)
  floor('Inner hall ground-level floor',(3.81+hallX)/2,4.085,hallX-3.81,3.83,.075,'stone',.08);
  floor('West rooms and passage',-10.2,12,3.6,12);
  // 14.31.25: the long side veranda floor is a dull, worn maroon oxide.
  {const oxide=K.M.red.clone();oxide.color.set('#b99d9f');oxide.roughness=.54;
   floor('East passage and stair base',9.65,12,4.7,12,F,oxide);}
  floor('Rear veranda',-.55,16.25,17.7,3.5,F+.003,greyCement); // 3 mm proud: its ends overlap the side passages' floors and flickered
  const dampCourt=mat('earth').clone();dampCourt.color.set('#a8806d');dampCourt.roughness=.88;
  const courtSoilY=.035;
  floor('Damp courtyard soil',-.55,10.25,15.7,8.5,courtSoilY,dampCourt,.08);
  const courtSmooth=THREE.MathUtils.smoothstep;
  const plantedStrip={minX:-5.045,maxX:-4.24,minZ:7.0,maxZ:10.01};
  function courtGrowth(x,z,variation=0){
    const approach=courtSmooth(z,6.31,6.94)*(1-courtSmooth(z,13.80,14.38));
    const across=courtSmooth(Math.abs(z-10.8+variation),.54,.85);
    const westPath=courtSmooth(Math.abs(x+3.70+variation),.54,.87);
    // The 2011 east court (14.30.57, 14.44.09) is green between two
    // trodden tracks. Keep the filmed path by the veranda, the walk by
    // the stone posts and the crossing behind the shrine on exposed earth.
    const meander=variation+.11*Math.sin(z*1.83)+.062*Math.sin(z*3.75);
    const besidePosts=courtSmooth(Math.abs(x-3.95+meander),.28,.52);
    const byRailing=courtSmooth(Math.abs(x-5.73+meander+.14*Math.sin(z*1.24)),.23,.50);
    const eastPath=besidePosts*byRailing*courtSmooth(x,2.85,3.06);
    const crossing=courtSmooth(Math.abs(z-6.85),.31,.72);
    let cover=approach*crossing*(x<-2.69?westPath*across:eastPath);
    if(Math.abs(x)<3.34&&z>12.1){
      const rear=courtSmooth(13.84-z+variation,.23,.62)*courtSmooth(z,12.46,12.79);
      const margin=1-courtSmooth(Math.abs(x)+variation,2.58,3.32);
      cover=THREE.MathUtils.lerp(cover,rear,margin);
    }else if(x>2.8){
      cover*=courtSmooth(z+variation,x<3.85?8.22:7.24,x<3.85?8.47:7.98)*(1-courtSmooth(z+variation,12.76,13.48));
      cover*=.34+.66*courtSmooth(Math.abs(z-11.14+.41*(x-5.2)+variation),.12,.46);
      const posts=Math.min(Math.abs(z-9.9),Math.abs(z-12.4));
      if(x<3.10&&posts<.16)cover=0;
      if(x>3.60&&x<4.24)cover=0;
    }
    if(Math.abs(x)<4.12)cover*=1-courtSmooth(z+variation,13.14,13.54);
    if(x>-2.70&&x<2.70&&z<10.70)cover=0;
    if(x> -6.29&&x< -5.06&&z>6.47&&z<12.24)cover=0;
    return cover;
  }
  // One granular soil surface beneath the plants. Weathering follows the worn paths
  // and damp planted edges, with no overlapping disks or turf polygons.
  {const landMix=THREE.MathUtils.lerp;
   const map=K.weatheredMap(140911,(u,v,noise,grain)=>{
     const x=-8.4+15.7*u,z=6+8.5*v;
     const broad=noise(17,11),flecks=noise(125,78),gravel=noise(204,136);
     const cover=courtGrowth(x+noise(46,24)*.10,z+noise(37,25)*.13,noise(59,38)*.23);
     const moss=THREE.MathUtils.clamp(cover*1.06+.12+noise(91,61)*.26+noise(61,44)*.20,0,1)*
       courtSmooth(.61+noise(48,34)*.45+broad*.25+flecks*.16,.14,.74);
     const runoff=courtSmooth(z+noise(18,11)*.22,11.7,13.26)*(1-courtSmooth(Math.abs(x)-noise(27,19)*.38,3.1,4.9));
     const shade=THREE.MathUtils.clamp(1-.28*moss-.075*cover-.12*Math.max(0,broad)-.24*runoff,.51,1);
     const wet=12*broad+9*flecks,grit=grain*7+Math.max(0,gravel-.65)*49;
     return [landMix(111+wet,71+21*broad,moss)*shade+grit,
       landMix(76+wet,104+24*broad,moss)*shade+grit,
       landMix(59+wet,43+14*broad,moss)*shade+grit*.81];
   },768,416);
   const coverMat=new THREE.MeshStandardMaterial({name:'court weed cover',map,bumpMap:map,bumpScale:.012,roughness:.88});
   const soil=g.children.at(-1),sp=soil.geometry.attributes.position,sn=soil.geometry.attributes.normal,su=soil.geometry.attributes.uv;
   for(let i=0;i<sp.count;i++)if(sn.getY(i)>.5)su.setXY(i,(sp.getX(i)+7.85)/15.7,1-(sp.getZ(i)+4.25)/8.5);
   soil.material=[dampCourt,dampCourt,coverMat,dampCourt,dampCourt,dampCourt];
  }
  const plinthFace=mat('plaster').clone();plinthFace.color.set('#9d8a73');
  // Lowered central entrance with paired raised sitting platforms.
  // Entrance photos show raised seating against the room wall, with a lower
  // continuous walkway between the stout inner posts and slender outer row.
  // 14.56.30: the platform faces are dark weathered grey plaster under the stone edge.
  const riserGrey=K.M.plaster.clone();riserGrey.color.set('#85847c');riserGrey.roughness=1;
  const riserOxide=new THREE.MeshStandardMaterial({color:'#7a4a3c',roughness:.9});
  // veranda.jpg (= 14.56.30): the platform edge, end copings and the steps beside the passage are one smooth, slightly
  // polished dark grey-brown stone (about 101,95,92 in the veranda shade), not green-grey flagstones with joints.
  const edgeStone=K.M.plaster.clone();edgeStone.color.set('#807877');edgeStone.roughness=.45;
  for(const side of [-1,1]) {
    // veranda.jpg: a stone strip about 0.3 m wide runs along the platform edge wholly in front of the posts,
    // and the red floor starts at the post faces: the bays reach 0.32 m further toward the lane (z -.07).
    floor(side>0?'Entrance-left red sitting bay':'Entrance-right empty red sitting bay',side*2.745,.99,2.99,2.12,.75,verandaRed,.30);
    b('Veranda worn pale platform riser',side*2.745,.59,-.065,2.99,.27,.05,riserOxide); // 14.56.30: worn red-brown under the stone edge
    b('Veranda dark stone sitting edge',side*2.745,.765,.045,2.99,.045,.30,edgeStone);
    b('Veranda entrance end riser',side*1.26,(EL+.725)/2,.99,.07,.725-EL,2.12,riserGrey);
    b('Veranda entrance end stone coping',side*1.375,.768,.99,.30,.045,2.12,edgeStone); // a broad stone edge (14.56.30)
    floor('Veranda lower continuation',side*6.27,.99,4.06,2.05,F+.002,verandaRed,.18);
  }
  floor('Veranda central grey cement walkway',0,.615,2.88,2.87,EL+.004,greyCement,.08);
  // 14.56.30: the walking strip is a neutral grey-brown stone, not green-grey.
  const walkStone=greyCement.clone();walkStone.color.set('#bbadad');walkStone.roughness=.6; // 14.56.30: smooth worn grey cement (about 97,90,89), no flagstone joints
  floor('Entrance-left lower stone walking strip',5.62,-.4075,8.36,.825,.455,walkStone,.05); // reaches the plinth edge: a 3 cm slit there trapped the walker
  floor('Entrance-right lower stone walking strip',-4.77,-.4075,6.66,.825,.455,walkStone,.05);
  for(const s of [-1,1]){
    // The raised side walk ends in a plain face at the passage, with one worn step up to it.
    b('Entrance passage side riser',s*1.47,(EL+.43)/2,-.445,.06,.43-EL,.75,riserGrey);
    floor('Entrance passage side step',s*1.27,-.445,.34,.70,.265,edgeStone,.265-EL);
    floor('Sitting bay stone step',s*1.055,1.15,.34,.9,.41,edgeStone,.41-EL);
    // house-front.jpg: a low masonry cheek stands out from the plinth either side of the entry slab.
    b('Entrance low masonry cheek',s*1.92,.19,-1.345,.92,.38,.55,plinthFace,true);
    b('Entrance cheek worn stone top',s*1.92,.395,-1.345,.96,.03,.59,edgeStone); // house-front.jpg: smooth grey-brown (86,73,80 in shade), no joints
    // The facade and the door frame stand on a stone base where the floor now drops away.
    b('Main door stone base',s*.93,(EL+F)/2,2.0,.66,F-EL,.42,edgeStone);
  }
  floor('Front left access step',-3.1,.04,1.9,.7,.19,'paleStone');
  // Reach the low step before the raised veranda walking strip.
  floor('Front entry cement slab',0,-1.72,2.6,1.8,.05,greyCement,.05);
  // The front photographs show a continuous worn plinth with one low entry gap.
  // 15.28.36: a plain ochre wash, darkened only along the ground by splash-back.
  const plinthDamp=mat('plaster').clone();plinthDamp.color.set('#7a6a55');
  for(const [x,w] of [[-4.62,6.35],[5.09,7.30]]){
    b('Front veranda weathered retaining plinth',x,.43,-.98,w,.86,.18,plinthFace,true);
    b('Front veranda worn stone coping',x,.88,-.98,w+.025,.055,.23,edgeStone); // house-front.jpg: a dark grey-brown line (86,71,75) over the buff plinth (128,105,96): darker than the plinth, not paler
    b('Front plinth splash-back damp band',x,.09,-1.074,w,.18,.008,plinthDamp);
  }
  // Broad route around the shrine, with intentional breaks in the blue grilles.
  fenceX(-8.1,-7.3,5.83);
  // Narasimha's VCD 4:33–4:36: the lower hall opens directly onto the soil here.
  // The movable corrugated sheet seen across this opening in 2011 was absent in the film.
  // User-labelled 14.39.18 / 14.41.29 / 14.52.45: looking back after
  // entering, a stepped turquoise pedestal sits over a three-stone niche.
  // Place it beside the entrance-side court steps; spacing remains inferred.
  const pedestalStart={children:g.children.length,colliders:K.colliders.length};
  const pedestalX=-3.40,pedestalZ=5.83;
  const nicheOxide=K.M.plaster.clone();nicheOxide.color.set('#b99b92');nicheOxide.roughness=1;
  const pedestalPaint=K.M.plaster.clone();pedestalPaint.color.set('#e2ded0');pedestalPaint.roughness=.98;
  b('Entrance pedestal masonry left cheek',-3.025,.24,5.96,.13,.41,.16,nicheOxide,true);
  b('Entrance pedestal masonry right cheek',-3.86,.24,5.96,.23,.41,.16,nicheOxide,true);
  b('Entrance pedestal niche lintel',-3.40,.362,5.96,.88,.175,.16,nicheOxide);
  b('Entrance pedestal niche dark back',-3.40,.154,5.73,.64,.23,.025,'stone');
  b('Entrance pedestal niche stone sill',-3.40,.055,5.94,.76,.04,.49,edgeStone);
  b('Entrance pedestal worn coping',-3.40,.466,5.90,1.03,.032,.36,edgeStone);
  for(const [w,d,h,y] of [[.82,.49,.125,.529],[.70,.40,.13,.6565],[.56,.29,.105,.774]])
    b('Entrance three-tier pale pedestal',pedestalX,y,pedestalZ,w,h,d,pedestalPaint,true);
  const nicheStone=new THREE.MeshStandardMaterial({color:'#8b9871',roughness:1});
  for(const [j,x,h] of [[0,-3.18,.175],[1,-3.38,.19],[2,-3.58,.175]]){
    const geom=new THREE.BoxGeometry(.175,h,.06,3,3,1),pos=geom.attributes.position;
    for(let k=0;k<pos.count;k++)pos.setX(k,pos.getX(k)+.006*Math.sin(k*2.3+j));
    geom.computeVertexNormals();const stone=new THREE.Mesh(geom,j===1?K.M.stone:nicheStone);
    stone.name='Entrance niche upright stone';stone.position.set(x,.076+h/2,6.045);stone.rotation.z=(j-1)*.035;stone.castShadow=stone.receiveShadow=true;g.add(stone);
    if(j!==1)for(const dx of [-.027,0,.027])b('Entrance niche faded red pigment',x+dx,.194,6.083,.008,.065,.002,'red');
  }
  const offeringCup=new THREE.Mesh(new THREE.LatheGeometry([[.014,0],[.028,.006],[.034,.022],[.029,.025],[.020,.01]].map(p=>new THREE.Vector2(...p)),16),K.M.stone);
  offeringCup.name='Entrance niche small offering cup';offeringCup.position.set(-3.51,.076,6.08);g.add(offeringCup);
  // 2011 14.39.18 and 2013 17.53.12: an uninterrupted oxide ledge,
  // three descending treads, and the peach round support beside the niche.
  b('Pedestal ledge stair-side return',-3.98,.23,5.96,.29,.43,.16,nicheOxide,true);
  b('Pedestal ledge solid return',-3.00,.23,5.96,.25,.43,.16,nicheOxide,true);
  b('Pedestal ledge continuous dark coping',-3.50,.466,5.90,1.20,.032,.36,edgeStone);
  // User's fixed 175312 pose: shift the complete niche/stepped pedestal
  // east onto the entry ledge. The 2013 reference is pale, unlike 2011 aqua.
  // 175312 / 'house, after entering, turning 135 degrees 2/3': the niche is set into the plinth face
  // and the stand sits directly on the platform edge, not on a raised box (lift .02, not a storey).
  const pedLift=.02;
  // 'turning 135 degrees 2/3' and the user's game note: one plain platform face runs along the pocket
  // edge with the niche cut into it; the stand sits on the platform top at that edge.
  for(const o of g.children.slice(pedestalStart.children)){const stand=o.name==='Entrance three-tier pale pedestal';o.position.x+=.5;o.position.y+=pedLift+(stand?.325:0);o.position.z-=stand?1.36:1.29;}
  for(const c of K.colliders.slice(pedestalStart.colliders)){c.minX+=.5;c.maxX+=.5;c.bottom+=pedLift;c.top+=pedLift+.325;c.minZ-=1.36;c.maxZ-=1.29;}
  b('Entrance right pocket south riser',hallX,(F+.075)/2,4.085,.035,F-.075,3.83,nicheOxide);
  const peachColumn=K.M.plaster.clone();peachColumn.color.set('#d4a787');
  K.cylinder(g,'Entrance court peach round column',-4.6,2.01,4.3,.125,.145,2.78,peachColumn,20,true);
  K.cylinder(g,'Entrance court round column oxide foot',-4.6,.535,4.3,.151,.166,.17,verandaRed,20,true);
  K.cylinder(g,'Entrance court round column base rim',-4.6,.469,4.3,.178,.178,.038,verandaRed,20);
  // 14.44.43: closely spaced blue boards between rough outer stone supports.
  const courtBlue=K.M.plaster.clone();courtBlue.color.set('#6a94b5'); // 14.31.14 / 14.31.01 / 14.30.57: weathered blue paint, red about half of blue; the kit blue rendered with no red at all
  const railPlinth=K.M.plaster.clone();railPlinth.color.set('#5e4636');railPlinth.roughness=1;
  function stairSideFence(a,end,x=-8.35){
    b('Stair-side railing continuous masonry plinth',x,(F+.035)/2-.002,(a+end)/2,.46,F-.035-.004,end-a,railPlinth); // 14.30.57: dark laterite, not white stone
    for(const y of [F+.10,F+.63,F+1.16])b('Stair-side blue railing cross rail',x,y,(a+end)/2,.11,.105,end-a,courtBlue);
    for(let z=a+.08;z<end-.03;z+=.085)b('Stair-side close-spaced blue railing board',x,F+.63,z,.068,1.10,.04,courtBlue); // 14.31.14: slim, close pickets
    for(let z=a;z<=end+.01;z+=.87)b('Stair-side railing square upright',x,F+.66,z,.115,1.32,.115,courtBlue);
    K.blocker(x,(a+end)/2,.12,end-a,F,F+1.22);
  }
  stairSideFence(6.15,10.0);stairSideFence(11.65,14.5);
  // User-identified 14.33.49: a short ladder is stored on its side
  // against the courtyard face of the blue grille, below the clothesline.
  const ladderWood=verandaTimber.clone();ladderWood.color.set('#bc9c7d');
  for(const [x,y] of [[-8.18,.50],[-8.24,1.04]])
    K.beam(g,'Courtyard stored ladder long rail',[x,y,6.72],[x,y,9.52],.065,ladderWood,.085);
  for(let i=0;i<8;i++){
    const z=6.86+i*.36;
    K.beam(g,'Courtyard stored ladder rung',[-8.18,.50,z],[-8.24,1.04,z],.048,ladderWood,.050);
  }

  // Speckled granite with lichen blotches for the court's split stone posts (no masonry joints: each is a monolith).
  const graniteMap=(()=>{let n=90217;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
    return paintedMap(256,(c,s)=>{c.fillStyle='#b9b5b3';c.fillRect(0,0,s,s);
      for(let i=0;i<1100;i++){const v=r();c.fillStyle=v<.45?`rgba(58,56,54,${.12+r()*.28})`:v<.8?`rgba(238,234,228,${.10+r()*.2})`:`rgba(122,112,98,${.15+r()*.2})`;c.beginPath();c.arc(r()*s,r()*s,.6+r()*2.2,0,7);c.fill();}
      for(let i=0;i<30;i++){const x=r()*s,y=r()*s,q=8+r()*24,gr=c.createRadialGradient(x,y,0,x,y,q);gr.addColorStop(0,`rgba(66,70,60,${.12+r()*.2})`);gr.addColorStop(1,'rgba(66,70,60,0)');c.fillStyle=gr;c.fillRect(x-q,y-q,2*q,2*q);}
    },4);})();
  const courtSupport=new THREE.MeshStandardMaterial({map:graniteMap,color:'#756d6d',roughness:1}); // 14.30.57 / 14.44.14 / 14.31.14: dark weathered granite, neutral not olive
  // 14.31.01 / 14.44.09 / 14.44.43: the east veranda edge matches the west one.
  for(const [sx,z] of [[-8.28,6.19],[-8.28,9.86],[-8.28,14.42],[7.18,6.19],[7.18,9.86],[7.18,14.42]]){
    const sd=sx<0?1:-1;
    b('Courtyard rough stone outer support',sx,1.84,z,.24,3.55,.26,courtSupport,true);
    b('Courtyard outer support beam pad',sx,3.61,z,.36,.14,.34,courtSupport);
    // Irregular shallow chips break the smooth pillar silhouette.
    for(let j=0;j<15;j++){
      const chip=b('Courtyard support weathered edge',sx+sd*.133,.18+j*.22,z+Math.sin(j*2.8)*.09,.016,.045+(j%3)*.019,.042,courtSupport);
      chip.rotation.x=Math.sin(j)*.3;
    }
  }
  stairSideFence(6.35,9.3,7.3);
  // User's 14.31.14 note: the blue railing runs on along the whole east veranda edge,
  // with no wall and no opening into the courtyard.
  stairSideFence(9.3,14.28,7.3);
  const rearScreenStart=-8.3,rearStackStart=3.55,rearScreenEnd=7.3;
  // 14.46.04 / 14.48.07 / 14.52.16: bleached slats stand on the mossy rear plinth. In the east bay
  // the VCD at 4:06–4:18 shows the stack itself forming the visible barrier. There is no passage through it.
  const slatMap=K.weatheredMap(143101,(u,v,n,g)=>{
    const fibre=10*n(16,148)+5*n(7,63)+4*n(25,206);
    const stain=13*n(5,11)+7*n(26,57)+g*4+fibre;
    return [155+stain,138+stain,125+stain];
  });
  {const slatWood=new THREE.MeshStandardMaterial({map:slatMap,bumpMap:slatMap,bumpScale:.0017,roughness:.96});
   slatWood.userData.worldAnchored=true;
   const slatDark=slatWood.clone();slatDark.color.setRGB(.65,.68,.70);
   const plinthDark=K.M.stone.clone();plinthDark.color.set('#b8ac92');
   const plinthMoss=new THREE.MeshStandardMaterial({color:'#56682f',roughness:1});
   for(let row=0;row<15;row++){
      const board=b('Courtyard weathered horizontal timber board',(rearScreenStart+rearStackStart)/2,F+.07+row*.087,14.55+.014*Math.sin(row*1.7),rearStackStart-rearScreenStart,.080+.007*((row*7)%3),.035,row%4===2?slatDark:slatWood);
      board.rotation.z=.003*Math.sin(row*2.1);
   }
   for(let x=rearScreenStart+.12;x<rearStackStart-.10;x+=1.5)b('Courtyard board fence upright',x,F+.66,14.50,.07,1.38,.07,slatDark);
   b('Rear screen timber end upright',rearStackStart,F+.66,14.53,.08,1.32,.10,slatDark);
   const fullWidth=rearScreenEnd-rearScreenStart,mid=(rearScreenStart+rearScreenEnd)/2;
   K.blocker(mid,14.55,fullWidth,.12,F,F+1.33);
   b('Rear veranda mossy plinth face',mid,.245,14.485,fullWidth,.42,.03,plinthDark);
   b('Rear veranda plinth moss foot',mid,.075,14.465,fullWidth,.08,.012,plinthMoss);
  }
  // 14.30.57 / 14.31.01: a neat stack of pale round logs, about 1.3 m long and a metre high, stands on the
  // rear veranda west of the east window, behind the court's stone supports.
  {const logMap=K.weatheredMap(144419,(u,v,n,g)=>{
     if(u<.5){
       const r=Math.hypot(4*u-1,2*v-1)+.041*n(7,8);
       const ring=Math.sin(77*r)*6+Math.sin(113*r)*3+g*4+7*n(44,44)-30*r*r;
       return [180+ring,155+ring,131+ring];
     }
     const bark=12*n(109,9)+8*n(16,4)+9*n(68,28)+g*5;
     return [134+bark,116+bark,99+bark];
   });
   const logWood=new THREE.MeshStandardMaterial({map:logMap,bumpMap:logMap,bumpScale:.0026,roughness:1});
   for(let row=0;row<8;row++)for(let k=0;k<4-row%2;k++){
     const len=1.30+.08*Math.sin(row*2.3+k*1.7),log=K.cylinder(g,'Rear veranda stacked log',3.7+.04*Math.cos(row*1.9+k),F+.078+row*.125,15.38+k*.155+(row%2)*.0775,.074+.003*((row+k)%2),.075,len,logWood,12);
     const {normal,uv}=log.geometry.attributes;
     for(let i=0;i<uv.count;i++){
       const end=Math.abs(normal.getY(i))>.5;
       uv.setXY(i,(end?.026:.509)+uv.getX(i)*(end?.448:.483),end?.07+uv.getY(i)*.86:uv.getY(i)+(row*3+k)*.31);
     }
     log.rotation.z=Math.PI/2;log.rotation.y=.018*Math.sin(row*7+k*2.2);}
   K.blocker(3.7,15.61,1.45,.66,F,F+1.1);}
  // Court entry steps match every deliberate veranda opening.
  for(const [x,z,w,d] of [[-8.2,10.8,.75,1.55]]) { // the court-front walkway is at ground level now: no step there
    floor('Courtyard worn step',x,z,w,d,.21,'paleStone',.16);
  }

  for(const [x,top] of [[-3.30,.14],[-3.60,.28],[-3.90,F]]){
    floor('Pedestal-side red courtyard stair',x,5.2,.30,1.6,top,verandaRed,.14); // full width of the pocket: a 2.5 cm slit beside the plinth let the walker dip
    b('Pedestal-side worn stair nosing',x+.142,top-.016,5.2,.032,.032,1.6,nicheOxide);
  }

  // Ground floor enclosing walls. All rooms have usable openings.
  // VCD 5:44–5:47 follows the Naga platform past the round support to this
  // five-panel door. 175312 anchors the wall, and 14.32.39 (+26.8s) shows the warm
  // wash and high paired ventilator. The dimensions follow the existing bay.
  {
    const x=-11.88,z0=1.95,z1=6.0;
    const peachWash=K.M.plaster.clone();peachWash.color.set('#cf9875');
    const exterior=K.M.plaster.clone();exterior.color.set('#a4d6de');
    const vent={c:4.40,w:.72,bottom:2.45,top:2.89};
    const start=g.children.length;
    wallZ('Peach bay end wall',x,z0,z1,F,3.02,[vent],exterior);
    for(const wall of g.children.slice(start))
      wall.material=[peachWash,exterior,exterior,exterior,exterior,exterior];

    const ventBottom=F+vent.bottom,ventTop=F+vent.top;
    const ventFrame=new THREE.MeshStandardMaterial({color:'#493d32',roughness:.89});
    for(const z of [vent.c-vent.w/2+.019,vent.c,vent.c+vent.w/2-.019])
      b('Peach bay ventilator upright',x,(ventBottom+ventTop)/2,z,.13,ventTop-ventBottom,.038,ventFrame);
    for(const y of [ventBottom+.017,ventTop-.017])
      b('Peach bay ventilator rail',x,y,vent.c,.13,.034,vent.w,ventFrame);
    for(const z of [vent.c-.18,vent.c+.18])for(let i=0;i<4;i++){
      const slat=b('Peach bay ventilator timber louvre',x,ventBottom+.087+i*.087,z,.074,.018,.325,ventFrame);
      slat.rotation.z=.32;
    }

    const doorZ=3.73,doorW=.96,doorH=2.29,roomFace=x+.125;
    const doorWood=new THREE.MeshStandardMaterial({color:'#594135',roughness:.85});
    const panelEdge=new THREE.MeshStandardMaterial({color:'#94745d',roughness:.79});
    b('Peach bay closed timber door leaf',roomFace+.024,F+doorH/2,doorZ,.048,doorH,doorW,doorWood);
    for(const z of [doorZ-doorW/2,doorZ+doorW/2])
      b('Peach bay timber door jamb',roomFace+.043,F+doorH/2,z,.086,doorH,.085,verandaTimber);
    b('Peach bay timber door head',roomFace+.043,F+doorH+.039,doorZ,.086,.078,doorW+.085,verandaTimber);
    for(let panel=0;panel<5;panel++){
      const y=F+.275+panel*.421;
      for(const z of [doorZ-.340,doorZ+.340])detail(roomFace+.052,y,z,.010,.34,.019,panelEdge);
      for(const railY of [y-.16,y+.16])detail(roomFace+.052,railY,doorZ,.010,.019,.66,panelEdge);
    }
    // 5:46, dark latch on the jamb side of the middle panel.
    b('Peach bay door iron latch',roomFace+.061,F+1.21,doorZ-.34,.024,.04,.146,'black');
    b('Peach bay door iron latch keeper',roomFace+.061,F+1.21,doorZ-.414,.024,.079,.031,'black');
    for(const [a,e] of [[2.175,doorZ-doorW/2-.043],[doorZ+doorW/2+.043,z1]])
      b('Peach bay oxide skirting',roomFace+.008,F+.115,(a+e)/2,.018,.23,e-a,verandaRed);
  }
  wallZ('West exterior wall',-11.88,6.0,17.85,F,3.02,[{c:8.4,w:1.6,bottom:1.05,top:2.45},{c:15.1,w:1.4,bottom:1.05,top:2.4}]);
  wallZ('East exterior wall',11.88,.15,17.85,F,3.02,[{c:10.45,w:.95,top:2.3}],'plaster');
  // User's 14.31.14 / 14.31.25 notes: that door leads into a room on the clock side.
  // Its size is not photographed; a small store room is assumed.
  {const x0=12.0,x1=15.3,z0=8.6,z1=12.4,xm=(x0+x1)/2,zm=(z0+z1)/2,h=3.02;
   wallZ('Clock-side room outer wall',x1,z0,z1,F,h,[{c:10.5,w:.9,bottom:1.1,top:2.1}],'plaster');
   for(const z of [z0,z1])wallX('Clock-side room end wall',x0-.12,x1+.12,z,F,h,[],'plaster');
   floor('Clock-side room floor',xm,zm,x1-x0,z1-z0,F,'red',.2);
   b('Clock-side room ceiling boards',xm,F+h-.025,zm,x1-x0,.04,z1-z0,'wood');
   K.hipRoof(g,'Clock-side room tiled roof',xm,zm,x1-x0+.9,z1-z0+.9,F+h,.9);
   // 4:40–4:43: dark timber wraps all the way through the reveal. The sill
   // is shallow enough to step over from the oxide veranda into the room.
   for(const z of [9.977,10.923])b('Clock-side room door dark timber jamb',11.86,F+1.15,z,.40,2.3,.085,darkDoorTimber,true);
   b('Clock-side room door dark timber head',11.86,F+2.30,10.45,.40,.10,1.03,darkDoorTimber);
   floor('Clock-side room worn threshold',11.86,10.45,.39,.87,F+.075,darkDoorTimber,.075);
   const leaf=b('Clock-side room open door leaf',12.3,F+1.12,10.0,.9,2.22,.05,'wood');leaf.rotation.y=-.35;
   // Kept inside the end walls (their ends ran through them at z 8.6 and 12.4) and carried on wall cleats instead of hanging in the air.
   for(const [z,y] of [[9.4,1.2],[11.6,1.6]]){b('Clock-side room storage shelf',14.95,F+y,z,.5,.05,1.2,'wood');
     for(const dz of [-.45,.45])b('Clock-side room shelf cleat',15.15,F+y-.115,z+dz,.07,.18,.05,'wood');}}
  // 14.44.22: the back veranda wall is pale plaster to the floor, with no red dado.
  skirting=false;
  wallX('Rear exterior',-11.88,11.88,17.88,F,3.0,[{c:0,w:1.9,top:2.5},{c:-5.6,w:1.65,bottom:1.0,top:2.4},{c:5.7,w:1.1,bottom:.8,top:2.1}],rearWash);
  skirting=true;
  doorX(0,17.86,1.9,F,2.5,-1);
  grilleX(-5.6,17.73,1.65,F+1,1.4);
  // From behind the house this opening showed the back of the grille's cream reveal, a blank pale square: closed weathered plank shutters instead, like the other rear window (14.30.57).
  b('Rear wall west window weathered plank shutter',-5.6,F+1.7,17.802,1.65,1.4,.02,verandaTimber);
  for(const x of [-6.01,-5.6,-5.19])b('Rear wall west window shutter joint',x,F+1.7,17.813,.012,1.4,.004,'black');
  grilleZ(-11.7,8.4);grilleZ(-11.7,15.1,1.4);
  // Two shallow front rooms, either side of the central through-entrance.
  // IMG_20130720_175306: the doorway is substantially narrower than the
  // lower entry passage. Its leaves must not project across the sitting bays.
  const mainDoorWidth=1.20,mainJambInset=(2.05-mainDoorWidth)/2;
  wallX('Front room facade',-11.8,9.05,2.05,F,3.1,[{c:-7.9,w:1.7,bottom:.9,top:2.4},{c:-3.0,w:1.30,bottom:.70,top:2.4},{c:0,w:mainDoorWidth,top:2.7},{c:2.5,w:1.90,bottom:.795,top:2.95}],verandaAqua);
  // User's note: no doorway at the facade's right end (x 7); that front room opens only inward.
  // 14.56.56 (plain wall with a poster for over 0.9 m between the frame and the end wall) and
  // veranda-left-passage.jpg (the chair by the end wall has plain wall behind it): the window stands
  // half a metre nearer the door than first modelled, centred x 2.5.
  // 14.56.56 / 14.57.08: only the +x sitting-bay window has this rounded,
  // splayed plaster recess. Cut the facade rather than laying trim over it.
  {const cx=2.5,front=1.925,back=2.105,bottom=1.245,shoulder=3.13,rise=.23,half=.95; // 14.56.56 / 14.57.08: the recess and frame stand on the red skirting's top line
    const outer=[],inner=[];
    for(let i=0;i<=24;i++){const a=i/24*Math.PI;outer.push([cx+half*Math.cos(a),shoulder+rise*Math.sin(a)]);inner.push([cx+(half-.08)*Math.cos(a),shoulder-.08+(rise-.015)*Math.sin(a)]);}
    const cap=new THREE.Shape();cap.moveTo(cx-half,3.40);cap.lineTo(cx+half,3.40);
    for(const [x,y] of outer)cap.lineTo(x,y);cap.closePath();
    const head=new THREE.Mesh(new THREE.ExtrudeGeometry(cap,{depth:.25,bevelEnabled:false}),verandaAqua);head.name='Sitting window rounded plaster head';head.position.z=front;head.castShadow=head.receiveShadow=true;g.add(head);
    const points=[],quad=(a,b,c,d)=>points.push(...a,...b,...c,...a,...c,...d);
    for(let i=0;i<outer.length-1;i++)quad([...outer[i],front],[...outer[i+1],front],[...inner[i+1],back],[...inner[i],back]);
    for(const s of [-1,1])quad([cx+s*half,bottom,front],[cx+s*half,shoulder,front],[cx+s*(half-.08),shoulder-.08,back],[cx+s*(half-.08),bottom,back]);
    quad([cx-half,bottom,front],[cx+half,bottom,front],[cx+half-.08,bottom,back],[cx-half+.08,bottom,back]);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));geo.computeVertexNormals();
    const plaster=verandaAqua.clone();plaster.side=THREE.DoubleSide;
    const reveal=new THREE.Mesh(geo,plaster);reveal.name='Sitting window splayed plaster reveal';reveal.castShadow=reveal.receiveShadow=true;g.add(reveal);
    const surround=new THREE.Shape();surround.moveTo(cx-half+.08,bottom);surround.lineTo(cx+half-.08,bottom);for(const [x,y] of inner)surround.lineTo(x,y);surround.closePath();
    // The plaster backing stops outside the whole timber frame: cutting only
    // the grille aperture masks the recessed outer mouldings from oblique views.
    const opening=new THREE.Path();opening.moveTo(cx-.79,1.25);opening.lineTo(cx-.79,3.048);opening.lineTo(cx+.79,3.048);opening.lineTo(cx+.79,1.25);opening.closePath();surround.holes.push(opening);
    const face=new THREE.Mesh(new THREE.ShapeGeometry(surround),plaster);face.name='Sitting window recessed plaster backing';face.position.z=back;face.receiveShadow=true;g.add(face);
    b('Sitting window oxide sill surface',cx,bottom+.003,(front+back)/2,1.90,.012,back-front,verandaRed);
    K.blocker(cx,2.08,1.90,.31,F,3.4);
  }
  doorX(0,2.03,mainDoorWidth,F,2.7,1,true,darkDoorTimber,darkDoorTimber);
  // VCD 3:20–3:22 and the reverse view IMG_20130720_175306 show a low
  // sill across the doorway between the porch and the sunken inner strip.
  const mainSillTop=.225;
  const sillFinish=edgeStone.clone();sillFinish.color.set('#5f5a55');
  floor('Main door low worn sill',0,2.045,mainDoorWidth,.36,mainSillTop,sillFinish,mainSillTop-EL);
  // The VCD's 5:42–5:49 pan shows dark timber and depth along this wall run.
  // The existing exterior grille keeps its trim while the room sees the recessed timber.
  grilleX(-7.9,1.90,1.7,F+.9,1.5,'cream','wood','blue',true);
  detail(-7.9,F+1.65,1.878,1.70,1.5,.012,verandaTimber);
  for(const x of [-8.718,-7.082])detail(x,F+1.65,2.025,.064,1.5,.29,verandaTimber);
  for(const y of [F+.933,F+2.368])detail(-7.9,y,2.025,1.57,.064,.29,verandaTimber);
  for(const x of [-8.325,-7.9,-7.475])detail(x,F+1.65,1.880,.013,1.38,.012,'black');

  // 175312 and turning 135 degrees 3 show the dark meter board beside the drying line.
  {const boardX=-4.82,wallFace=2.175,insulator=new THREE.MeshStandardMaterial({color:'#7d7463',roughness:.9});
   b('Naga hall timber meter board',boardX,2.78,wallFace+.025,.43,.41,.052,verandaTimber);
   b('Naga hall meter enclosure',boardX-.06,2.83,wallFace+.062,.21,.22,.038,'black');
   for(const x of [boardX-.11,boardX-.055,boardX,boardX+.12])
     detail(x,2.69,wallFace+.066,.031,.045,.026,insulator);
   const points=[[.03,2.59,2.23],[.03,2.51,2.23],[.11,2.44,2.225],[.12,2.37,2.205],[.09,2.35,2.20]];
   const cable=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new THREE.Vector3(boardX+x,y,z)));
   const wire=new THREE.Mesh(new THREE.TubeGeometry(cable,16,.007,5,false),K.M.black);
   wire.name='Naga hall meter wire';g.add(wire);}
  const entranceOchre=new THREE.MeshStandardMaterial({color:0x988258,roughness:.98});
  // 14.56.56 / 14.57.08: warm worn ochre and rounded blue mouldings on
  // the sitting window. Procedural paint keeps the private photos out of assets.
  const sittingOchre=new THREE.MeshStandardMaterial({roughness:.91,map:paintedMap(256,(c,n)=>{
    c.fillStyle='#b57c4c';c.fillRect(0,0,n,n);
    for(let i=0;i<140;i++){const x=(i*83)%n,y=(i*149)%n;c.strokeStyle=i%3?'#6b49341b':'#e4b07630';c.lineWidth=.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(i)*2,y+20+i%90);c.stroke();}
    for(let i=0;i<20;i++){c.fillStyle='#543a2b24';c.fillRect((i*71)%n,(i*47)%n,1+i%3,5+i%13);}
  },1)});
  const sittingBlue=new THREE.MeshStandardMaterial({roughness:.78,map:paintedMap(256,(c,n)=>{
    c.fillStyle='#438398';c.fillRect(0,0,n,n);
    for(let i=0;i<95;i++){c.strokeStyle=i%3?'#153e491a':'#bdd0c827';c.lineWidth=.6;c.beginPath();const x=(i*73)%n,y=(i*137)%n;c.moveTo(x,y);c.lineTo(x+1,y+25+i%65);c.stroke();}
    for(let i=0;i<26;i++){c.fillStyle='#ab79544a';c.fillRect((i*97)%n,(i*113)%n,1+i%3,2+i%8);}
  },1)});
  const verandaIron=new THREE.MeshStandardMaterial({color:0x96968e,roughness:.86});
  const verandaShutter=new THREE.MeshStandardMaterial({color:'#94584a',bumpMap:timberMap,bumpScale:.002,roughness:.98});
  const windowIron=new THREE.MeshStandardMaterial({color:'#555852',roughness:.94});
  for(const side of [-1,1]) {
    const x=side>0?2.5:-3.0;
    const windowStart=g.children.length;
    // 14.56.56 / 14.57.08: the sitting window's frame is squarer (about 0.88 wide to 1 high), standing on the
    // skirting's top line (y 1.245) with its head close under the arch.
    const wy=side>0?2.145:2.0,wh=side>0?1.80:1.94;
    for(const dx of [-.725,.725])b('Veranda window ochre side reveal',x+dx,wy,2.025,.13,wh,.22,side>0?sittingOchre:entranceOchre);
    for(const y of [wy-wh/2+.065,wy+wh/2-.065])b('Veranda window ochre horizontal reveal',x,y,2.025,1.58,.13,.22,side>0?sittingOchre:entranceOchre);
    b('Veranda window dark interior',x,wy,2.10,1.29,wh-.25,.05,verandaShutter); // closed shutters on both windows: a black slab read as a hole from inside
    if(side>0){
      // 14.56.56 / 14.57.08 / 14.57.13: closed red-brown shutters
      // behind a dense grille, with stepped blue mouldings and a grey crossrail.
      for(let layer=0;layer<3;layer++){
        const w=1.12+layer*.073,h=wh-.33+layer*.073,z=2.01-layer*.030;
        const ring=new THREE.Shape(),hole=new THREE.Path();
        ring.moveTo(-w/2-.0275,-h/2-.0275);ring.lineTo(w/2+.0275,-h/2-.0275);ring.lineTo(w/2+.0275,h/2+.0275);ring.lineTo(-w/2-.0275,h/2+.0275);ring.closePath();
        hole.moveTo(-w/2+.0275,-h/2+.0275);hole.lineTo(-w/2+.0275,h/2-.0275);hole.lineTo(w/2-.0275,h/2-.0275);hole.lineTo(w/2-.0275,-h/2+.0275);hole.closePath();ring.holes.push(hole);
        const moulding=new THREE.Mesh(new THREE.ExtrudeGeometry(ring,{depth:.035,bevelEnabled:true,bevelThickness:.010,bevelSize:.009,bevelSegments:3,steps:1}),sittingBlue);
        moulding.name='Veranda window rounded blue moulding';moulding.position.set(x,wy,z-.020);moulding.castShadow=moulding.receiveShadow=true;g.add(moulding);
      }
      b('Veranda window grey middle crossrail',x,wy-.01,1.985,1.13,.065,.045,verandaIron);
      for(let i=0;i<16;i++)b('Veranda window dark iron grille',x-.525+i*.07,wy,2.023,.014,wh-.40,.018,windowIron);
      for(const dx of [-.39,-.195,0,.195,.39])
        b('Veranda window closed shutter board joint',x+dx,wy,2.072,.009,wh-.40,.009,verandaTimber);
    }else{
      for(const dx of [-.595,.595])b('Veranda blue window jamb',x+dx,2.0,2.02,.10,1.69,.10,'blue');
      for(const y of [1.20,1.99,2.80])b('Veranda blue window rail',x,y,2.02,1.25,.09,.10,'blue');
      for(let dx=-.48;dx<.5;dx+=.098)b('Veranda slender iron window bar',x+dx,2.0,2.02,.020,1.55,.025,verandaIron);
    }
    if(side>0)for(const part of g.children.slice(windowStart))part.position.z+=.18;
    // The sitting bays end at transverse walls; the lower outer strip continues.
    b(side>0?'Left sitting bay turquoise end wall':'Right sitting bay turquoise end wall',side*4.30,2.08,.99,.20,2.98,2.12,verandaAqua,true); // veranda.jpg: the end wall reaches the platform edge
    b('Sitting bay end red skirting',side*4.188,1.00,.99,.026,.49,2.12,verandaRed);
    if(side>0){
      b('Sitting bay wall red skirting',2.745,1.00,1.907,2.99,.49,.024,verandaRed); // runs on under the window
    }else b('Sitting bay wall red skirting',side*2.745,1.00,1.907,2.99,.49,.024,verandaRed);
    b('Sitting bay back corner timber',side*4.12,2.08,1.91,.13,2.96,.14,verandaTimber);
  }
  // 14.56.22 / 14.56.30 / 14.56.56 / 14.57.08: a thin old cable hangs
  // from above the sitting window and loops down across its upper grille.
  // Keep the wire in front of the recessed frame; its exact attachment is hidden.
  {const curve=new THREE.CatmullRomCurve3([
    [3.10,3.57,1.90],[2.98,3.04,2.04],[2.80,2.60,2.05],
    [2.54,2.42,2.05],[2.28,2.52,2.05],[2.11,2.80,2.13]
  ].map(p=>new THREE.Vector3(...p)));
   const cable=new THREE.Mesh(new THREE.TubeGeometry(curve,64,.0028,5,false),new THREE.MeshStandardMaterial({name:'Sitting window faded red wire',color:'#a66c70',roughness:.95}));
   cable.name='Sitting window hanging wire';g.add(cable);}
  // Layered main-door jambs sit at the threshold, with the leaves open inward.
  for(const s of [-1,1]) {
    for(let j=0;j<4;j++)b('Main door carved nested jamb',s*(1.08-mainJambInset+j*.067),1.84,1.95-j*.039,.055,2.78+j*.09,.10,darkDoorTimber);
    b('Main door broad worn pilaster',s*(1.32-mainJambInset),1.83,1.85,.17,2.85,.18,darkDoorTimber);
    for(const y of [.62,.69,.78,3.01,3.10])b('Main door jamb moulding',s*(1.31-mainJambInset),y,1.84,.26,.045,.24,darkDoorTimber);
  }
  // veranda-right.jpg: the whole door reveal is dark timber, through the wall's depth.
  for(const s2 of [-1,1])b('Main door timber reveal',s2*.596,(F+3.15)/2,2.085,.012,3.15-F,.37,darkDoorTimber);
  b('Main door timber reveal head',0,3.144,2.085,1.2,.012,.37,darkDoorTimber);
  b('Main door deep carved lintel',0,3.27,1.90,2.88-2*mainJambInset,.24,.29,darkDoorTimber);
  for(let j=0;j<3;j++)b('Main door lintel layered rim',0,3.38+j*.075,1.88,3.04-2*mainJambInset-j*.12,.06,.31,darkDoorTimber);
  const doorBoss=K.cylinder(g,'Main door central carved boss',0,3.27,1.723,.092,.108,.065,darkDoorTimber,12);doorBoss.rotation.x=Math.PI/2;
  // IMG_20130720_175306, looking out: a sunken dark entry strip with
  // raised sitting platforms to either side, not a tall enclosed tunnel.
  // User-labelled 14.49.15/14.49.42: above the right front window,
  // facing out from inside. Reconstruct furnishings, leaving the family portrait out.
  const cabinetWood=verandaTimber.clone();cabinetWood.color.set('#aa7960');
  const cabinetDark=new THREE.MeshStandardMaterial({color:'#423b2e',roughness:1});
  const cabinetBrass=new THREE.MeshStandardMaterial({color:'#9b8564',roughness:.72,metalness:.35});
  // 'house above the right front window, from inside, facing out 2.jpg': a squarish two-leaf timber shutter
  // directly under the hung radio shelf. A dark timber casing wraps the outer window's reveals, which stand
  // into the room, so no ochre frame or red-brown slab shows inside; the wall opening beside it is lined flush.
  for(const x of [2.18,2.82]){
    b('Right front window closed timber shutter',x,1.90,2.35,.625,1.05,.07,cabinetWood);
    for(const dx of [-.258,.258])b('Right front shutter raised stile',x+dx,1.90,2.395,.046,1.05,.025,cabinetWood);
    for(const y of [1.42,1.90,2.38])b('Right front shutter crossrail',x,y,2.395,.60,.053,.025,cabinetWood);
  }
  b('Right front shutter meeting stile',2.5,1.90,2.395,.05,1.05,.025,cabinetWood);
  b('Right front window interior timber lintel',2.5,2.45,2.38,1.47,.13,.15,cabinetWood);
  for(const s of [-1,1]){
    b('Right front window timber casing side',2.5+s*.815,2.145,2.2575,.03,1.87,.175,cabinetWood);
    b('Right front window timber casing stile',2.5+s*.73,1.9225,2.33,.20,1.095,.03,cabinetWood);
    b('Right front window opening turquoise lining',2.5+s*.89,2.12,2.164,.12,1.76,.012,verandaAqua);
  }
  for(const y of [1.225,3.065])b('Right front window timber casing end',2.5,y,2.2575,1.66,.03,.175,cabinetWood);
  b('Right front window timber casing upper panel',2.5,2.775,2.33,1.66,.61,.03,cabinetWood);
  b('Right front window timber casing apron',2.5,1.2925,2.33,1.66,.165,.03,cabinetWood);
  // Tour-frame sweep: the other sitting window showed inside as a blank red-brown slab. Give it the same
  // closed two-leaf timber shutter in a plain frame, flush in the wall.
  for(const x of [-3.325,-2.675]){
    b('Left front window closed timber shutter',x,2.0,2.15,.645,1.69,.04,cabinetWood);
    for(const dx of [-.27,.27])b('Left front shutter raised stile',x+dx,2.0,2.18,.05,1.66,.02,cabinetWood);
    for(const y of [1.22,2.0,2.78])b('Left front shutter crossrail',x,y,2.18,.59,.055,.02,cabinetWood);
  }
  for(const s of [-1,1])b('Left front window timber frame',-3+s*.69,2.0,2.185,.09,1.87,.03,cabinetWood);
  for(const y of [1.11,2.89])b('Left front window timber frame',-3,y,2.185,1.47,.09,.03,cabinetWood);
  const cabinet=new THREE.Group();cabinet.name='Right front window suspended timber cabinet';g.add(cabinet);
  // Same photo: not a built cabinet but an old radio on a shelf hung from the ceiling by two iron straps,
  // right above the shutter: a timber box with two dark cloth panels either side of a plain centre and a
  // rail of three knobs, a small pale wooden hut at the left end, a pile of books at the right, and an
  // orange print propped against its front. (The family portrait above it stays out.)
  {const strapIron=new THREE.MeshStandardMaterial({color:'#4a4038',roughness:.9}),hutWood=new THREE.MeshStandardMaterial({color:'#9c8160',roughness:.95}),S=2.52;
   K.box(cabinet,'Radio hanging shelf',3,S,2.36,1.45,.05,.36,cabinetWood);
   for(const s of [-1,1])K.box(cabinet,'Radio shelf iron strap',3+s*.66,(S+3.5)/2,2.50,.03,3.5-S,.006,strapIron);
   K.box(cabinet,'Radio timber body',3.02,S+.225,2.34,.70,.40,.30,cabinetWood);
   K.box(cabinet,'Radio timber top',3.02,S+.44,2.34,.74,.03,.32,cabinetWood);
   for(const s of [-1,1])K.box(cabinet,'Radio dark cloth panel',3.02+s*.235,S+.29,2.492,.18,.16,.006,cabinetDark);
   K.box(cabinet,'Radio drawer rail',3.02,S+.10,2.494,.62,.05,.01,cabinetDark);
   for(const dx of [-.2,0,.2]){const knob=K.cylinder(cabinet,'Radio round brass knob',3.02+dx,S+.10,2.508,.02,.024,.03,cabinetBrass,12);knob.rotation.x=Math.PI/2;}
   K.box(cabinet,'Radio shelf pale wooden hut',2.47,S+.125,2.36,.22,.20,.26,hutWood);
   for(const s of [-1,1]){const roof=K.box(cabinet,'Radio shelf hut roof board',2.47+s*.062,S+.265,2.36,.17,.02,.30,hutWood);roof.rotation.z=-s*.62;}
   for(let j=0;j<6;j++){
    const bookMat=new THREE.MeshStandardMaterial({color:['#8a7964','#a2987d','#b2a68c'][j%3],roughness:1});
    K.box(cabinet,'Radio shelf stacked book pages',3.56+(j%2)*.012,S+.045+j*.047,2.35,.20+(j%3)*.012,.037,.26,bookMat);
    K.box(cabinet,'Radio shelf worn book cover',3.56+(j%2)*.012,S+.068+j*.047,2.35,.22+(j%3)*.012,.008,.28,cabinetWood);
   }
   if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=128;c.height=112;const p=c.getContext('2d');
    const sky=p.createLinearGradient(0,0,0,112);sky.addColorStop(0,'#b5482a');sky.addColorStop(.45,'#e08a34');sky.addColorStop(.62,'#f0c060');sky.addColorStop(.66,'#5a2c22');sky.addColorStop(1,'#2e1a18');
    p.fillStyle=sky;p.fillRect(0,0,128,112);p.fillStyle='#f6dc8a';p.beginPath();p.arc(64,62,11,0,Math.PI*2);p.fill();p.fillStyle='#3a2019';p.fillRect(0,70,128,6);
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
    const print=new THREE.Mesh(new THREE.PlaneGeometry(.30,.26),new THREE.MeshStandardMaterial({map,roughness:.9}));print.name='Radio shelf propped orange print';
    print.position.set(3.05,S+.16,2.515);print.rotation.x=-.16;cabinet.add(print);
    const back=K.box(cabinet,'Radio shelf orange print card back',3.05,S+.16,2.509,.30,.26,.006,cabinetDark);back.rotation.x=-.16;}}
  cabinet.position.x=-.5;cabinet.position.z=.19; // centred on the window (x 2.5); the shelf hangs in front of the casing: nothing of it may reach the outer window in the wall's depth
  // Wall calendars are redrawn, with no source photo or personal content embedded.
  function wallCalendar(x,y,w,h){
    const c=document.createElement('canvas');c.width=256;c.height=384;const p=c.getContext('2d');
    p.fillStyle='#deddd1';p.fillRect(0,0,256,384);p.strokeStyle='#ad8088';p.lineWidth=4;p.strokeRect(5,5,246,374);
    p.fillStyle='#657c91';p.fillRect(12,12,232,52);p.fillStyle='#eee8d9';p.textAlign='center';p.font='20px serif';p.fillText('2011',128,47);
    p.fillStyle='#695d56';p.font='16px serif';p.fillText('SEPTEMBER',128,90);
    for(let row=0;row<5;row++)for(let col=0;col<7;col++){
      const day=row*7+col-3;if(day<1||day>30)continue;p.fillStyle=col===0?'#a36569':'#58616a';p.font='18px serif';p.fillText(String(day),22+col*35,138+row*43);
    }
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
    const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,roughness:1}));sheet.name='Right front wall 2011 paper calendar';sheet.position.set(x,y,2.205);g.add(sheet);
  }
  wallCalendar(1.33,1.98,.40,.64);wallCalendar(3.66,2.13,.40,.70);
  {const plaqueRed=new THREE.MeshStandardMaterial({color:'#7c2a26',roughness:.8});
   b('Right front wall red-framed plaque frame',1.08,2.58,2.18,.34,.40,.02,plaqueRed);
   const draw=(w,h,paint)=>{const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map,roughness:1});};
   const plaque=new THREE.Mesh(new THREE.PlaneGeometry(.25,.31),draw(100,124,p=>{p.fillStyle='#d8cdb4';p.fillRect(0,0,100,124);p.strokeStyle='#b89a52';p.lineWidth=3;p.strokeRect(6,6,88,112);
     p.fillStyle='#c2a046';p.beginPath();p.ellipse(50,66,22,30,0,0,Math.PI*2);p.fill();p.fillStyle='#e6d9b0';p.beginPath();p.ellipse(50,66,13,20,0,0,Math.PI*2);p.fill();p.fillStyle='#b89a52';p.fillRect(30,20,40,6);}));
   plaque.name='Right front wall red-framed plaque';plaque.position.set(1.08,2.58,2.1915);g.add(plaque);
   const scenic=new THREE.Mesh(new THREE.PlaneGeometry(.34,.62),draw(136,248,p=>{p.fillStyle='#e4e0d2';p.fillRect(0,0,136,248);
     const sky=p.createLinearGradient(0,6,0,120);sky.addColorStop(0,'#5d86a8');sky.addColorStop(1,'#b9cdd6');p.fillStyle=sky;p.fillRect(6,6,124,118);
     p.fillStyle='#e9eef0';p.beginPath();p.moveTo(6,92);p.lineTo(44,40);p.lineTo(70,74);p.lineTo(96,30);p.lineTo(130,88);p.lineTo(130,124);p.lineTo(6,124);p.fill();
     p.fillStyle='#3f5d4a';p.fillRect(6,104,124,20);p.fillStyle='#8b3f3f';p.fillRect(6,130,124,16);
     p.fillStyle='#5b6068';for(let r=0;r<5;r++)for(let k=0;k<7;k++)p.fillRect(12+k*17,156+r*17,9,7);}));
   scenic.name='Right front wall landscape calendar';scenic.position.set(4.10,2.50,2.205);g.add(scenic);}
  // IMG_20130720_175306: the lower entrance strip is dark, worn stone,
  // with broad polished patches rather than the tiled veranda surface.
  const entryMap=K.weatheredMap(155306,(u,v,noise,grain)=>{
    const polish=6*noise(12,13)+5*noise(39,32)+2.7*noise(168,135)+grain*3.0;
    const speck=THREE.MathUtils.smoothstep(noise(232,210),.39,.82)*7.5;
    return [54+polish+speck,56+polish+speck,54+polish+speck];
  },384,384);
  entryMap.repeat.set(.67,.67);
  const innerEntryStone=new THREE.MeshStandardMaterial({map:entryMap,bumpMap:entryMap,bumpScale:.0018,roughness:.64});
  floor('Inner entrance dark worn walking strip',0,3.38,2.44,2.66,EL+.006,innerEntryStone,.08);
  for(const s of [-1,1])b('Inner passage plinth face',s*1.21,(EL+F)/2,3.38,.03,F-EL,2.66,riserGrey); // 2.5 cm proud of the red plinth: flush, the two flickered
  // User's notes (game, 2026-10-02): the court pocket and the lowered hall floor are the passage's smooth dark stone.
  for(const o of g.children)if(o.name==='Entrance right lower court pocket'||o.name==='Inner hall ground-level floor')o.material=innerEntryStone;
  b('Inner hall wall base',(3.81+hallX)/2,(EL+F)/2-.002,2.19,hallX-3.81,F-EL-.004,.03,riserGrey); // top 4 mm under the plinth top: flush, a 3 cm strip of the two flickered at the foot of the facade wall
  floor('Inner hall stone step',hallX-.18,5.2,.36,.9,.26,edgeStone,.26-EL); // the veranda's smooth dark stone: the jointed green-grey kit stone read as a stack of blocks on the smooth dark floor
  const platformOxide=K.M.plaster.clone();platformOxide.color.set('#b08a85');platformOxide.roughness=1;
  const platformJoint=new THREE.MeshStandardMaterial({color:'#7a5f5b',roughness:1});
  for(const side of [-1,1]){
    // The platform runs to the court pocket's edge as one level (no lower ledge in front of it).
    floor('Inner entrance raised sitting platform',side*2.50,3.40,2.62,2.60,.79,verandaRed,.34);
    b('Inner entrance platform oxide riser',side*1.185,(F+.79)/2,3.40,.07,.79-F,2.60,verandaRed);
    b('Inner entrance platform dark coping',side*1.28,.808,3.40,.25,.038,2.60,innerEntryStone);
    b('Inner entrance platform dark coping',side*2.50,.808,4.63,2.66,.038,.18,innerEntryStone);
    // Pocket face: pink oxide scored in blocks; on the west side it is cut round the Naga niche.
    for(const [a,z,lo] of side<0?[[-3.81,-3.22,EL],[-3.22,-2.58,.31],[-2.58,-1.19,EL]]:[[1.19,3.81,EL]])
      b('Inner platform scored oxide face',(a+z)/2,(lo+.79)/2,4.715,z-a,.79-lo,.03,platformOxide);
    for(let x=1.34;x<3.8;x+=.30)if(side>0||x<2.55||x>3.25)b('Inner platform scored joint',side*x,.43,4.7315,.007,.71,.003,platformJoint);
    b('Inner platform scored joint',side*2.5,.47,4.7315,2.6,.007,.003,platformJoint);
    floor('Inner platform stone step',side*1.03,3.2,.36,.8,.43,edgeStone,.43-EL);
    if(side>0){ // the east end of this platform now stands over the lowered hall floor
      b('Inner platform scored oxide face',3.825,(EL+.79)/2,3.40,.03,.79-EL,2.66,platformOxide);
      for(let z=2.38;z<4.7;z+=.30)b('Inner platform scored joint',3.8415,.43,z,.003,.71,.007,platformJoint);
      b('Inner platform scored joint',3.8415,.47,3.40,.003,.007,2.6,platformJoint);
      b('Inner entrance platform dark coping',3.72,.808,3.40,.25,.038,2.60,innerEntryStone);
    }
    // Broad square foot, layered mouldings and a stout octagonal shaft.
    const postX=side*1.40,postZ=3.71;
    for(const [y,w,h] of [[.831,.66,.082],[.902,.59,.060],[.958,.53,.052],[1.006,.47,.044]])
      b('Inner entrance timber post stepped foot',postX,y,postZ,w,h,w,shelteredTimber);
    const postProfile=[[.235,0],[.245,.035],[.225,.08],[.218,1.95],
      [.25,1.99],[.25,2.04],[.222,2.075],[.27,2.12],[.27,2.17],
      [.23,2.20],[.29,2.26],[.29,2.31],[.24,2.35]];
    const postMesh=new THREE.LatheGeometry(postProfile.map(([r,y])=>new THREE.Vector2(r,y)),8);
    const postUv=postMesh.attributes.uv,postPos=postMesh.attributes.position;
    // Use timber metres rather than profile index: a single long shaft span in
    // LatheGeometry otherwise stretches one narrow strip of the texture.
    for(let i=0;i<postUv.count;i++)postUv.setY(i,postPos.getY(i)*.66+(side>0?.09:.29));
    const innerPost=new THREE.Mesh(postMesh,shelteredTimber);
    innerPost.name='Inner entrance stout octagonal timber post';innerPost.position.set(postX,1.02,postZ);
    innerPost.rotation.y=Math.PI/8;innerPost.castShadow=true;innerPost.receiveShadow=true;g.add(innerPost);
    b('Inner entrance timber post ceiling bearing',postX,3.4675,postZ,.333,.285,.36,shelteredTimber);
    b('Inner entrance timber post beam seat',postX,3.415,postZ,.59,.13,.59,shelteredTimber);
    K.blocker(postX,postZ,.48,.48,.79,3.48);
    for(const y of [3.08,3.18,3.30])b('Inner entrance post capital moulding',side*1.40,y,3.71,.43,.06,.43,shelteredTimber);
  }
  // User's notes: no leaves at the left doorway; the blue pier and door in front of the God
  // room are gone, so the opening runs on to x 6.325.
  // User's note ('left hand side when entering 2'): no wall stub in the middle either; the room runs
  // open to the stair-wing partition, so the opening now ends at x 9.05.
  // User's note ('turning 135 degrees 2'): the wall behind the peach pillar goes as well; the floor
  // runs on behind it into an open bay, so nothing is left of the inner front room wall.
  wallZ('Front stair wing partition',9.05,1.8,5.75,F,3.1,[{c:4.8,w:1.7,top:2.6}]);
  // User's note (game, east passage): the gap beside the partition showed the wing's roof; plain turquoise wall instead.
  // Family VCD, 4:40–4:53: the closed end of the maroon passage has a raised ledge and a square timber opening.
  {const endZ=5.66,windowX=10.36,windowWidth=1.08,sill=.98,head=2.08;
   wallX('East passage front end wall',9.05,11.76,endZ,F,3.1,[{c:windowX,w:windowWidth,bottom:sill,top:head}],clockWash,.12);
   for(const x of [windowX-windowWidth/2,windowX+windowWidth/2])
     b('Clock-side end window jamb',x,F+(sill+head)/2,endZ,.085,head-sill+.16,.16,darkDoorTimber);
   for(const y of [F+sill,F+head])
     b('Clock-side end window rail',windowX,y,endZ,windowWidth+.075,.075,.18,darkDoorTimber);
   // The top slots are exposed; the hanging fabric falls in front of the
   // bars. From the approach the old assembly read as a bare grille.
   for(let x=windowX-.43;x<=windowX+.44;x+=.107)
     detail(x,F+(sill+head)/2,endZ-.045,.019,head-sill,.025,verandaTimber);
   const cloth=new THREE.PlaneGeometry(.93,1.02,24,16),points=cloth.attributes.position;
   for(let i=0;i<points.count;i++){
     const x=points.getX(i),y=points.getY(i),drop=.5-y/1.02,u=x/.93+.5;
     points.setXYZ(i,x+.055*Math.sin(Math.PI*drop)*Math.sin(u*8),
       y-.22*(1-drop)*Math.sin(Math.PI*u)+.035*drop*Math.sin(13*u),
       .036*Math.sin(26*u+4*drop)+.019*Math.sin(9*u-3*drop));
   }
   cloth.computeVertexNormals();
   const drape=new THREE.Mesh(cloth,new THREE.MeshStandardMaterial({color:'#736e61',roughness:1,side:THREE.DoubleSide}));
   drape.name='Clock-side end window drape';drape.position.set(windowX+.012,F+sill+.54,endZ+.045);
   drape.castShadow=drape.receiveShadow=true;g.add(drape);
   K.blocker(windowX,endZ,windowWidth,.16,F+sill,F+head);
   const ledgeTop=F+.34;
   floor('Clock-side veranda end ledge',10.405,6.13,2.69,.82,ledgeTop,verandaRed,.34);
   b('Clock-side veranda worn ledge riser',10.405,F+.16,6.55,2.69,.32,.03,greyCement);
  }
  // The wing's rooms are not photographed: its doorway stays shut behind a plain timber door.
  b('Front room closed door to the wing',9.07,F+1.3,4.8,.07,2.6,1.7,verandaTimber);
  for(const z of [4.23,4.8,5.37])b('Front room wing door batten',9.02,F+1.3,z,.03,2.5,.07,'wood');
  // Photo review (front room views): a dark boarded timber ceiling on closely spaced joists.
  {const ceilDark=new THREE.MeshStandardMaterial({color:'#2b1f17',roughness:1});
   b('Front room dark timber ceiling',-1.375,3.615,3.1,20.85,.03,1.86,ceilDark);
   for(let x=-11.6;x<9;x+=.45)detail(x,3.56,3.1,.08,.12,1.86,ceilDark);
   detail(-1.375,3.53,2.26,20.85,.20,.15,ceilDark);
   // 'house above the right front window, from inside, facing out 2.jpg': above the turquoise plaster the
   // front wall is dark boarding up to the wall plate (the lowest board stops either side of the door head).
   for(const y of [3.22,3.365])detail(-1.375,y,2.185,20.85,.142,.03,ceilDark);
   for(const [a,e] of [[-11.8,-.62],[.62,9.05]])detail((a+e)/2,3.075,2.185,e-a,.142,.03,ceilDark);}
  // The flat pale soffit over the peach bay meets the retained dark bearer.
  b('Peach bay pale plaster soffit',-8.225,3.486,3.98,7.06,.044,3.62,'cream');
  // Kitchen is the southwest (plan bottom-left) room.
  wallX('Kitchen north partition',-11.8,-8.45,12.1,F,2.9,[{c:-10.05,w:1.55,top:2.45}]);
  doorX(-10.05,12.1,1.55);
  wallZ('Kitchen to rear veranda',-8.48,12.1,17.8,F,2.9,[{c:16.05,w:1.65,top:2.45}],rearWash);
  detail(-8.48,F+1.22,15.15,.36,2.45,.13,'wood');
  detail(-8.48,F+1.22,16.95,.36,2.45,.13,'wood');
  detail(-8.48,F+2.5,16.05,.38,.15,1.95,'wood');

  // 14.44.19 / 14.44.22: heavy octagonal courtyard posts, ringed capitals,
  // and stored household items along the stair-side veranda. Spacing inferred.
  const passageTimber=verandaTimber.clone();passageTimber.color.setRGB(.9,.94,.92);
  function courtyardPost(x,z){
    const profile=[[.23,0],[.25,.06],[.25,.12],[.205,.19],[.205,2.04],
      [.24,2.07],[.24,2.12],[.205,2.15],[.25,2.19],[.25,2.25],
      [.21,2.29],[.26,2.39],[.27,2.49],[.235,2.57],[.20,2.61],
      [.22,2.65],[.27,2.69],[.27,2.76],[.23,2.80],[.23,2.88]];
    const mesh=new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),8),passageTimber);
    mesh.material=verandaTimber; // 14.30.57 / 14.31.01: dark weathered timber
    mesh.name='Courtyard octagonal timber post with turned capital';mesh.rotation.y=Math.PI/8;
    mesh.position.set(x,F,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
    b('Courtyard post broad beam seat',x,F+2.94,z,.65,.12,.43,passageTimber);
    for(const side of [-1,1])for(const offset of [-.105,.105])
      b('Courtyard post recessed vertical groove',x+offset*.5,F+1.17,z+side*.186,.012,1.64,.012,'black'); // on the octagon's face, not floating off its corners
    K.blocker(x,z,.40,.40,F,F+2.88);
  }
  const passageFloor=K.M.cream.clone();passageFloor.color.set('#99958a');passageFloor.roughness=.94;
  floor('Stair-side veranda worn stone walking surface',-10.16,9.05,3.25,6.05,F+.006,passageFloor,.024);
  const drumMat=new THREE.MeshStandardMaterial({color:0xa71e40,roughness:.6});
  const drumProfile=[[0,0],[.235,0],[.267,.025],[.275,.10],[.268,.68],[.275,.75],
    [.289,.77],[.289,.794],[.263,.794],[.252,.76],[.251,.09],[0,.09]];
  const drum=new THREE.Mesh(new THREE.LatheGeometry(drumProfile.map(([r,y])=>new THREE.Vector2(r,y)),32),drumMat);
  drum.name='Stair-side veranda red plastic storage drum';drum.position.set(-8.99,F,7.15);drum.castShadow=true;drum.receiveShadow=true;g.add(drum);
  K.blocker(-8.99,7.15,.55,.55,F,F+.8);
  const ropeCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-8.56,2.65,7.8),new THREE.Vector3(-8.56,2.55,9.5),new THREE.Vector3(-8.56,2.67,11.2)]);
  const rope=new THREE.Mesh(new THREE.TubeGeometry(ropeCurve,20,.008,5,false),new THREE.MeshStandardMaterial({color:0x887961,roughness:1}));
  rope.name='Courtyard veranda sagging clothesline';g.add(rope);
  function hangingCloth(z,width,length,color){
    const geom=new THREE.PlaneGeometry(width,length,22,20),pos=geom.attributes.position;
    // a few soft folds that open towards the hem: the tight even ripple read as corrugated sheet
    for(let i=0;i<pos.count;i++){const X=pos.getX(i),t=.5-pos.getY(i)/length;pos.setZ(i,(.006+.02*t)*Math.sin(X*17+z*3)+.008*t*Math.sin(X*31+1.3));}
    geom.computeVertexNormals();
    const mesh=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}));
    mesh.name='Courtyard veranda hanging cloth';mesh.rotation.y=Math.PI/2;mesh.position.set(-8.56,2.57-length/2,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
    return mesh;
  }
  hangingCloth(9.65,.66,1.70,0xdad9c9);
  hangingCloth(8.35,.53,1.14,0xa74355);
  hangingCloth(8.99,.45,1.48,0xc2ac7f);
  // The 3:49–4:05 pan passes the long light cloth at the blue railing
  // before it reveals the boards. The line ties to the veranda posts.
  {const a=8.4,e=11.6,x=7.51,top=z=>2.80-.105*Math.sin(Math.PI*(z-a)/(e-a));
   const points=[];
   for(let i=0;i<=16;i++){const z=a+(e-a)*i/16;points.push(new THREE.Vector3(x,top(z),z));}
   const line=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),22,.009,6,false),verandaTimber);
   line.name='Drying line along the east veranda rail';g.add(line);
   for(const [z,w,h,color] of [[8.88,.60,1.10,0xc9cea8],[9.69,.76,.83,0x718165],[10.68,.62,.41,0xc7bdab]]){
     const cloth=hangingCloth(z,w,h,color);
     cloth.name='Folded washing above the blue rail';cloth.position.set(x,top(z)-h/2,z);
     const p=cloth.geometry.attributes.position;
     for(let i=0;i<p.count;i++){
       const u=p.getX(i),v=p.getY(i),drop=.5-v/h;
       p.setXYZ(i,u+.036*drop*Math.sin(z),v+top(z-u)-top(z)-drop*.042*Math.cos(u*5+z),
         p.getZ(i)+.035*Math.sin(18*u+2*drop)*drop);
     }
     cloth.geometry.computeVertexNormals();
   }
  }
  // Narrow green woven border on the long white towel.
  b('Hanging towel green border',-8.52,1.72,9.39,.008,1.69,.025,new THREE.MeshStandardMaterial({color:0x55734a,roughness:1}));
  function storageSack(name,x,base,z,sx,sy,sz,color,clothMap=null,gathered=false,turn=z*2.3){
    const geom=new THREE.SphereGeometry(1,28,22),pos=geom.attributes.position;
    for(let i=0;i<pos.count;i++){
      const y=pos.getY(i),a=Math.atan2(pos.getZ(i),pos.getX(i));
      const pinch=1-.22*Math.max(0,y),fold=1+.06*Math.sin(a*3+y*2+x)+.03*Math.sin(a*7+1);
      const sq=v=>Math.sign(v)*Math.pow(Math.abs(v),.62); // a filled sack lying down: squarer in plan and flatter on top than an egg
      const shoulder=Math.max(0,y);
      // Tension gathers the canvas into deeper pleats near the tie. Let the
      // bottom bulge under its own weight, especially on the bags lying flat.
      const tie=gathered?Math.exp(-((y-.85)**2)/.0018):0;
      const neck=gathered?(1-.49*shoulder**2)*(1-.74*tie):1;
      const ripple=.048*Math.sin(8*a+5*y+x)+.035*Math.cos(13*a-4*y);
      const crease=ripple*(.62+.36*y)+.05*Math.sin(19*y+2*a+x)*(1-y*y);
      const slump=gathered?(.20+.18*Math.sin(x*3))*shoulder**1.5:0;
      const radius=pinch*(fold+crease)*neck;
      const rise=y>0?y*(gathered?1.07:.8):y;
      pos.setXYZ(i,sq(pos.getX(i))*radius+slump,
         Math.max(-.77,rise+.043*Math.sin(5*a+x+y)*(1-y*y)),sq(pos.getZ(i))*radius);
    }
    geom.computeVertexNormals();const sack=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({color,map:clothMap,bumpMap:clothMap,bumpScale:.0017,roughness:1}));
    sack.name=name;sack.scale.set(sx*.82,sy,sz*.82);sack.rotation.y=turn;sack.position.set(x,base+sy*.77,z);sack.castShadow=true;sack.receiveShadow=true;g.add(sack);return sack;
  }
  // 14.44.22: slumped cloth sacks heaped on the floor against the wall.
  for(const [x,z,sx,sy,sz,color] of [[-11.36,10.10,.40,.27,.50,0xc8c4ad],[-11.14,10.56,.33,.19,.40,0xd8d5c6],[-11.40,10.92,.35,.23,.42,0xa8985a]])
    storageSack('Veranda stored fabric sack',x,F,z,sx,sy,sz,color);

  // Family VCD, 4:06–4:18: the thin, irregular boards are piled on two short feet across this bay.
  // Their exposed ends are in front of the sacks, and the hose drapes along those ends.
  {const bottom=F+.003,footHeight=.205,courseHeight=.071,courseCount=12;
   const darkWood=new THREE.MeshStandardMaterial({name:'rear veranda board ends',color:'#65594d',roughness:1});
   const boardBase=bottom+footHeight,boardTop=boardBase+courseCount*courseHeight;
   const stackWidth=rearScreenEnd-rearStackStart,stackMid=(rearScreenEnd+rearStackStart)/2;
   const stackBack=15.09;
   for(const x of [3.95,6.89])detail(x,bottom+footHeight/2,14.82,.30,footHeight,.49,darkWood);
   const plankGrain=paintedMap(256,(ctx,n)=>{
     ctx.fillStyle='#c0b3a2';ctx.fillRect(0,0,n,n);
     for(let i=0;i<145;i++){
       const y=i*47%n,x=i*53%n,length=26+i*29%196;
       ctx.strokeStyle=['#44372d51','#f4e8d86a','#76605351'][i%3];
       ctx.lineWidth=.45+i%5*.24;ctx.beginPath();ctx.moveTo(x,y);
       ctx.bezierCurveTo(x+length*.34,y+Math.sin(i)*3,x+length*.81,y-2,x+length,y+Math.cos(i)*2);ctx.stroke();
     }
     for(const [x,y] of [[24,55],[134,182],[234,96]]){
       const shadow=ctx.createRadialGradient(x,y,0,x,y,75);
       shadow.addColorStop(0,'#47362979');shadow.addColorStop(1,'#47362900');
       ctx.fillStyle=shadow;ctx.fillRect(x-75,y-75,150,150);
     }
   },1);
   const plankGeometry=new THREE.BoxGeometry(1,1,1,18,1,2),plankPoints=plankGeometry.attributes.position;
   for(let i=0;i<plankPoints.count;i++){
     const x=plankPoints.getX(i),y=plankPoints.getY(i),z=plankPoints.getZ(i);
     plankPoints.setXYZ(i,x,y+.069*Math.sin(x*16)+.035*Math.sin(x*34),z+(z<0?.023*Math.sin(x*23)+.018*Math.sin(x*47):0));
   }
   plankGeometry.computeVertexNormals();
   const plankMaterial=new THREE.MeshStandardMaterial({map:plankGrain,roughness:.96});
   const boardColours=['#aaa8a3','#8f7d74','#a7917d','#b3aaa1','#806d62','#a8a6a0'];
   const breaks=new Map([[2,.39],[5,.68],[8,.27],[10,.76]]),boards=[];
   let below=[];
   const boardEdge=([cx,y,,w,h,,tilt],x,side)=>y+(x-cx)*tilt+
      h*(side*.5+.069*Math.sin(16*(x-cx)/w)+.035*Math.sin(34*(x-cx)/w));
   for(let row=0;row<courseCount;row++){
     const end=stackWidth+.061*Math.sin(row*2.13),start=.032*Math.sin(row*2.7);
     const joint=breaks.get(row),spans=joint?[[start,stackWidth*joint-.022],[stackWidth*joint+.025,end]]:[[start,end]];
     const height=row===0||row===courseCount-1?courseHeight:.049+.012*Math.sin(row*2.9);
     const course=[];
     for(const [i,[a,e]] of spans.entries()){
       const front=14.54+.053*Math.sin(row*2.34+i*.9),depth=stackBack-front;
       const y=boardBase+(row+.5)*courseHeight+i*.009;
       const slope=row===0||row===courseCount-1?0:.008*Math.sin(row*2.15+i*.7);
       course.push([rearStackStart+(a+e)/2,y,front+depth/2,e-a,height,depth,slope,boardColours[(row+i*2)%boardColours.length]]);
     }
     // Timber spacers bear on the actual top of the warped boards, including
     // either side of a split course. Leave the thin gaps visible from the court.
     for(const board of course)for(const base of below){
       const lo=Math.max(board[0]-board[3]/2,base[0]-base[3]/2);
       const hi=Math.min(board[0]+board[3]/2,base[0]+base[3]/2);
       if(hi-lo<.38)continue;
       const inset=Math.min(.4,(hi-lo)*.22);
       for(const x of [lo+inset,hi-inset]){
         const y=boardEdge(base,x,1),top=boardEdge(board,x,-1);
         if(top>y)detail(x,(top+y)/2,14.86,.11,top-y+.004,.37,darkWood);
       }
     }
     boards.push(...course);below=course;
   }
   const timberStack=new THREE.InstancedMesh(plankGeometry,plankMaterial,boards.length);
   timberStack.name='Rear veranda irregular stored planks';g.add(timberStack);
   const plankPose=new THREE.Object3D();
   boards.forEach(([x,y,z,w,h,d,slope,colour],i)=>{
     plankPose.position.set(x,y,z);plankPose.scale.set(w,h,d);plankPose.rotation.z=slope;plankPose.updateMatrix();
     timberStack.setMatrixAt(i,plankPose.matrix);timberStack.setColorAt(i,new THREE.Color(colour));
   });
   const sackCloth=paintedMap(128,(ctx,n)=>{
     ctx.fillStyle='#f7f4ee';ctx.fillRect(0,0,n,n);
     for(let i=0;i<n;i++){
       ctx.fillStyle=i%2===0?'#796b5218':'#a8997f0f';ctx.fillRect(i,0,1,n);ctx.fillRect(0,i,n,1);
     }
     for(let i=0;i<19;i++){
       const x=(i*37)%n,y=(i*53)%n,r=12+i%7;
       const wash=ctx.createRadialGradient(x,y,0,x,y,r);
       wash.addColorStop(0,i%3===0?'#75604952':'#fffdf331');wash.addColorStop(1,'#75604900');
       ctx.fillStyle=wash;ctx.fillRect(x-r,y-r,2*r,2*r);
     }
     for(const x of [33,68,91]){
       ctx.strokeStyle='#746b581f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,0);
       ctx.bezierCurveTo(x-9,38,x+8,80,x,n);ctx.stroke();
     }
   },1);
   // The film shows high bags at the ends. Keep a low saddle at the
   // 14.44.14 sightline over the middle of this pile into the courtyard.
   const underMat=[];
   for(const [x,z,sx,sy,sz,color,gathered,turn,lean,onBag] of [
     [3.927,14.84,.405,.198,.32,0xb39d7e,false,.18,.04],
     [4.598,14.84,.365,.124,.30,0xc4a57b,false,-.12,-.05],
     [5.103,14.90,.236,.283,.25,0xc8c2a8,true,.16,.17],
     [5.574,14.888,.270,.172,.252,0xcbb159,false,-.13,-.10],
     [6.044,14.904,.247,.39,.26,0xddded5,true,.37,-.11],
     [6.49,14.875,.263,.299,.26,0xcec9be,true,.09,.18],
     [7.006,14.82,.254,.36,.295,0xc3bda6,true,-.03,-.012],
     [3.966,14.868,.369,.175,.303,0xcdcbbf,false,-.32,-.19,true],
   ]){
     const sack=storageSack('Rear veranda sack on board stack',x,boardTop,z,sx,sy,sz,color,sackCloth,gathered,turn);
     // The tops slump, but the weight still flattens the base against
     // the boards. The upper parcel compresses over its support.
     const cloth=sack.geometry.attributes.position;
     for(let i=0;i<cloth.count;i++){
       const y=cloth.getY(i),u=cloth.getX(i);
       const sag=onBag?.48*(u*u+cloth.getZ(i)**2):0;
       cloth.setXY(i,u+(y+.77)*lean,y-sag);
     }
     sack.geometry.computeVertexNormals();
     const bounds=new THREE.Box3().setFromObject(sack,true);
     const base=onBag?new THREE.Box3().setFromObject(underMat[0],true).max.y-.050:
       boardEdge(below[0],x,1);
     sack.position.y+=base-bounds.min.y-.007;
     if(x<5)underMat.push(sack);
   }
   // Loose stalks spill forward over the top course. The bent woven sheet rests across the two right-hand bags.
   const strawVertices=[],strawColours=[],strawTones=['#c8a975','#917746','#776139','#ae9457'].map(c=>new THREE.Color(c));
   for(let i=0;i<100;i++){
     const x=5.93+.685*Math.sin(i*2.31),z=14.618+.094*Math.cos(i*1.33);
     const length=.24+.54*Math.abs(Math.sin(i*3.13+i*i*.018)),width=.006+i%5*.002;
     const angle=.44*Math.sin(i*1.9),dx=Math.cos(angle)*length/2,dz=Math.sin(angle)*length/2;
     const y=boardTop+.014+.037*Math.abs(Math.sin(i*4.9));
     const tip=(tipX,tipZ)=>[tipX,y-.076*Math.max(0,(14.55-tipZ)/.11),tipZ];
     const a=tip(x-dx,z-dz),b=tip(x+dx,z+dz),mid=[x,y+.018*Math.sin(i*.73),z];
     for(const [u,v] of [[a,mid],[mid,b]]){
       const side=p=>[p[0],p[1],p[2]+width];
       for(const p of [u,v,side(v),u,side(v),side(u)]){
         strawVertices.push(...p);strawColours.push(strawTones[i%4].r,strawTones[i%4].g,strawTones[i%4].b);
       }
     }
   }
   const strawGeometry=new THREE.BufferGeometry();
   strawGeometry.setAttribute('position',new THREE.Float32BufferAttribute(strawVertices,3));
   strawGeometry.setAttribute('color',new THREE.Float32BufferAttribute(strawColours,3));strawGeometry.computeVertexNormals();
   const straw=new THREE.Mesh(strawGeometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));
   straw.name='Rear veranda loose straw over boards';g.add(straw);
   const weave=paintedMap(256,(ctx,n)=>{
     ctx.fillStyle='#b1a58c';ctx.fillRect(0,0,n,n);
     for(let i=-4;i<30;i++)for(const direction of [-1,1]){
       ctx.strokeStyle=(i+direction)%3===0?'#c6b999':'#887a5e';ctx.lineWidth=5;
       ctx.beginPath();ctx.moveTo(i*13,0);ctx.lineTo(i*13+direction*51,n);ctx.stroke();
     }
     for(let row=0;row<16;row++)for(let column=-1;column<16;column++){
       const x=column*17+(row%2)*8,y=row*17;
       ctx.clearRect(x+4+(row+column)%3,y+5,6+(column%3),5+(row%3));
     }
     for(let x=0;x<n;x+=7)ctx.clearRect(x,0,4,3+x*7%11);
   },1);
   // Drape the split mat over the actual sacks. A loose sheet bridges
   // hollows but hangs steeply once it clears its last point of support.
   const matGeometry=new THREE.PlaneGeometry(.97,.66,22,14);matGeometry.rotateX(-Math.PI/2);
   const matPoints=matGeometry.attributes.position,matX=4.086,matZ=14.855;
   const drop=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,2);
   for(const sack of underMat)sack.updateMatrixWorld();
   const bearing=[];
   for(let i=0;i<matPoints.count;i++){
     const x=matPoints.getX(i),z=matPoints.getZ(i)+.024*Math.sin(x*36);
     drop.ray.origin.set(x+matX,boardTop+1,z+matZ);
     const hit=drop.intersectObjects(underMat,false)[0];
     if(hit)bearing.push(hit.point);
     matPoints.setXYZ(i,x,0,z);
   }
   for(let i=0;i<matPoints.count;i++){
     const x=matPoints.getX(i),z=matPoints.getZ(i);
     let y=boardTop+.025;
     for(const p of bearing){
       const d2=(p.x-x-matX)**2+(p.z-z-matZ)**2;
       y=Math.max(y,p.y+.011-1.85*(Math.sqrt(d2+.016)-.1265));
     }
     matPoints.setY(i,y-boardTop+.006*Math.sin(x*24+z*16));
   }
   matGeometry.computeVertexNormals();
   const wovenMat=new THREE.Mesh(matGeometry,new THREE.MeshStandardMaterial({map:weave,alphaTest:.32,roughness:1,side:THREE.DoubleSide}));
   wovenMat.name='Rear veranda broken woven mat';wovenMat.position.set(matX,boardTop,matZ);
   wovenMat.castShadow=wovenMat.receiveShadow=true;g.add(wovenMat);
   K.blocker(stackMid,(14.47+stackBack)/2,stackWidth,stackBack-14.47,bottom,boardTop+.80);
   // VCD 4:14: the hose crosses the loose straw and its wide loop falls past the bottom plank.
   const hoseCurve=new THREE.CatmullRomCurve3([
     [5.27,boardTop+.027,14.72],[5.50,boardTop+.053,14.616],[5.871,boardTop+.061,14.55],[6.06,boardTop+.041,14.46],
     [6.15,1.36,14.405],[6.31,1.21,14.408],[6.38,1.01,14.412],[6.33,.81,14.415],
     [6.16,.67,14.419],[5.92,.63,14.423],[5.69,.73,14.425],[5.55,.92,14.420],
     [5.58,1.16,14.417],[5.67,1.39,14.424],[5.7,boardTop+.012,14.485],[5.878,boardTop+.042,14.657],
   ].map(point=>new THREE.Vector3(...point)));
   const hose=new THREE.Mesh(new THREE.TubeGeometry(hoseCurve,46,.0145,6,false),new THREE.MeshStandardMaterial({color:'#4b674a',roughness:.9}));
   hose.name='Rear veranda hose over stored boards';g.add(hose);
  }

  // Posts and exposed timber run continuously around the inner verandas.
  for(const x of [-6.4,-3.8,-1.55,1.55,5.6,8.7]) {
    const column=K.column(g,'Front veranda slender outer column',x,-.88,F,2.28,.145,verandaTimber);
    // Keep the timber feet behind the plinth face so they do not break through its plaster.
    for(const part of column.children)
      if(part.name.endsWith(' foot')||part.name.endsWith(' base'))part.scale.z=.84;
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      K.beam(g,'Outer column fine fluting',[x+Math.sin(a)*.138,.75,-.88+Math.cos(a)*.138],[x+Math.sin(a)*.116,2.35,-.88+Math.cos(a)*.116],.012,verandaTimber);
    }
  }
  // Square bases transition into long octagonal necks and bulbous ring capitals.
  // 14.56.07 / 14.56.22 / 14.56.30: the ringed capital is no wider than the square shaft under it.
  const capitalProfile=[[.15,0],[.165,.05],[.175,.075],[.15,.11],[.165,.15],[.185,.19],[.168,.23],[.195,.28],[.20,.33],[.178,.38],[.20,.43],[.205,.49],[.185,.54],[.205,.60],[.195,.67],[.16,.73],[.18,.78],[.195,.83],[.165,.90]];
  const postPad=new THREE.MeshStandardMaterial({color:'#a08678',roughness:.95});
  for(const x of [-4.02,-1.65,1.65,4.02]) {
    b('Entrance seating post stone foot',x,.77,.36,.44,.04,.44,postPad); // a thin worn pad on the red floor, behind the stone edge
    b('Entrance seating square timber shaft',x,1.4815,.36,.42,1.387,.42,shelteredTimber);
    K.blocker(x,.36,.42,.42,1.50-1.35/2,1.50+1.35/2);
    b('Entrance seating narrow square neck',x,2.24,.36,.30,.272,.30,shelteredTimber);
    const cap=new THREE.Mesh(new THREE.LatheGeometry(capitalProfile.map(([r,y])=>new THREE.Vector2(r,y)),8),shelteredTimber);
    cap.name='Entrance post sculpted octagonal capital';cap.position.set(x,2.37,.36);cap.rotation.y=Math.PI/8;cap.castShadow=true;cap.receiveShadow=true;g.add(cap);
    b('Entrance seating post capital',x,3.35,.36,.64,.17,.55,shelteredTimber);
    K.blocker(x,.36,.42,.42,.75,3.45);
    // Worn stepped mouldings at the shoulder. Grain wear is part of the timber finish.
    for(const y of [2.06,2.12,2.33])detail(x,y,.36,.438,.025,.438,shelteredTimber);
  }
  b('Entrance inner carved crossbeam',0,3.49,.36,8.75,.25,.30,shelteredTimber);
  // The photographed deep scalloped brackets span the seating bay, not a
  // straight stack of little blocks. Their lowest edge stays above head height.
  const bracket=new THREE.Shape();bracket.moveTo(0,0);bracket.lineTo(1.24,0);bracket.lineTo(1.24,-.14);
  bracket.bezierCurveTo(1.13,-.19,1.09,-.31,.99,-.21);bracket.bezierCurveTo(.93,-.30,.86,-.38,.77,-.29);
  bracket.bezierCurveTo(.62,-.43,.43,-.45,.23,-.43);bracket.lineTo(.23,-.54);bracket.lineTo(0,-.54);bracket.closePath();
  const bracketGeom=new THREE.ExtrudeGeometry(bracket,{depth:.19,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.013,bevelThickness:.012});
  for(const x of [-4.02,-1.65,1.65,4.02])for(const side of [-1,1]){
    if(Math.abs(x+side*.7)>4.3)continue;
    const mesh=new THREE.Mesh(bracketGeom,shelteredTimber);mesh.name='Veranda scalloped carved beam bracket';mesh.position.set(x,3.45,.265);mesh.scale.x=side;mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
  }
  for(const x of [-4.02,-1.65,1.65,4.02]){
    b('Sitting bay transverse ceiling beam',x,3.50,1.17,.27,.21,1.84,shelteredTimber);
    const mesh=new THREE.Mesh(bracketGeom,shelteredTimber);mesh.name='Veranda carved transverse bracket';mesh.rotation.y=-Math.PI/2;mesh.position.set(x+.095,3.45,.36);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
  }
  // The VCD pan at 4:33–4:36 and the diagonal view from the entrance both
  // see across this bay to the clock-side rail. The pillars stand at the edges.
  for(const x of [-8.2,7.15])courtyardPost(x,5.7);
  b('Timber bearer across open clock-side bay',4.90,3.54,5.7,4.88,.19,.22,passageTimber);
  // 'turning 135 degrees 2/3': the dark post behind the peach column is square, with a ribbed neck
  // and stepped corbels, and stands on the raised platform's west end.
  floor('Inner entrance platform west end',-4.38,3.05,1.14,1.90,.79,verandaRed,.34);
  b('Inner entrance platform west end riser',-4.965,.62,3.05,.03,.34,1.90,verandaRed);b('Inner entrance platform west end riser',-4.38,.62,4.015,1.14,.34,.03,verandaRed);
  b('Square timber pillar worn foot',-4.6,.84,3.5,.48,.10,.48,passageTimber);
  {const shaft=b('Courtyard octagonal timber post with turned capital',-4.6,1.64,3.5,.40,1.50,.40,shelteredTimber);if(shaft)shaft.name='Courtyard octagonal timber post with turned capital';}
  K.cylinder(g,'Square timber pillar continuous neck',-4.6,2.6725,3.5,.124,.139,.585,shelteredTimber,8);
  for(let i=0;i<8;i++)K.cylinder(g,'Square timber pillar ribbed neck',-4.6,2.425+i*.07,3.5,i%2?.18:.15,i%2?.18:.15,.06,shelteredTimber,8);
  [[.48,3.00],[.62,3.10],[.78,3.20],[.95,3.30]].forEach(([w,y])=>b('Square timber pillar corbel course',-4.6,y,3.5,w,.10,.44,shelteredTimber));
  K.blocker(-4.6,3.5,.44,.44,.79,3.4);
  K.beam(g,'Entrance right paired pillar ceiling bearer',[-4.6,3.47,3.3],[-4.6,3.47,5.8],.24,shelteredTimber,.274);
  for(const z of [9.0,13.9])courtyardPost(-8.5,z);
  // 14.31.01 / 14.31.14: the east veranda has the same carved timber posts, just inside the blue railing.
  for(const z of [8.4,11.6])courtyardPost(7.6,z);
  for(const x of [-6.1,-1.8,2.8,7.2])courtyardPost(x,14.7);
  // One wall plate, centred on the posts. Its upper edge bears on the
  // rafters and stays below the tile plane even at the outside corner.
  b('Front timber crossbeam',.70,2.80,-.88,17,.20,.22,verandaTimber);
  b('Inner front crossbeam',-.5,3.51,5.7,16.6,.23,.27,'wood');
  b('West veranda crossbeam',-8.5,3.51,10.25,.24,.25,9.3,'wood');
  b('East veranda crossbeam',7.6,3.51,10.25,.24,.25,9.3,'wood'); // on the east posts
  b('Rear veranda crossbeam',-.55,3.51,14.7,15.8,.24,.27,'wood');

  // 14.32.31: the raised God-room screen is directly ahead on entering.
  // Keep the three steps beyond the cross-hall walking route at z=5.15.
  const shrineFloor=1.08, screenZ=6.92;
  // 2011 shows the X gate and the side screen painted blue. The exposed wood
  // is localized to scuffs and edges, while the older film predates that coat.
  const gateMap=K.weatheredMap(335,(u,v,noise,grain)=>{
    const fibres=2.3*noise(180,22)+1.4*noise(97,13);
    const mottling=5.3*noise(29,25)+4.5*noise(66,54)+grain*2.4;
    const wear=THREE.MathUtils.smoothstep(noise(44,31)*.60+noise(107,68)*.40,.29,.74);
    return [53+fibres+mottling+wear*33,78+fibres+mottling+wear*10,95+fibres+mottling-wear*10];
  });
  const gatePaint=new THREE.MeshStandardMaterial({map:gateMap,bumpMap:gateMap,bumpScale:.0018,roughness:.91});
  const shrineBlue=gatePaint.clone();shrineBlue.color.setRGB(1.04,1.13,1.16);
  const gateFootPaint=gatePaint.clone();gateFootPaint.color.setRGB(1.16,1.05,.84);
  const godRoomPostTimber=shelteredTimber.clone();godRoomPostTimber.color.setRGB(.80,.81,.78);
  const shrineTimber=mat('wood').clone();shrineTimber.color.setRGB(.60,.60,.57);
  const shrineWhite=mat('plaster').clone();shrineWhite.color.set('#f3f3ef');
  // Family VCD 03:28–03:33: warm pale risers sit between broad red oxide
  // nosings, with a red plinth band beneath the lowest pale face.
  const shrineRiser=shrineWhite.clone();shrineRiser.color.set('#d4bb9e');
  const shrineOxideMap=K.weatheredMap(37330,(u,v,noise,grain)=>{
    const wear=9*noise(26,20)+4*noise(115,96)+grain*2.1;
    return [110+wear,57+wear*.75,50+wear*.64];
  },384,384);
  const shrineOxide=new THREE.MeshStandardMaterial({map:shrineOxideMap,bumpMap:shrineOxideMap,bumpScale:.0016,roughness:.83});
  const shrineTread=shrineOxide.clone();shrineTread.color.setRGB(.59,.73,.77);shrineTread.roughness=.72;
  const shrineNosing=.06;
  function godRoomStep(z,top){
    floor('God room red stair tread',0,z,1.80,.36,top,shrineOxide,shrineNosing);
    g.children.at(-1).material=[shrineOxide,shrineOxide,shrineTread,shrineOxide,shrineOxide,shrineOxide];
  }
  floor('Shrine raised floor',0,8.565,4.15,3.07,shrineFloor,'red',.63);
  for(let i=0;i<3;i++){
    const z=5.68+i*.36,top=F+(i+1)*.21;
    b('God room pale stair riser',0,(F+top-shrineNosing)/2,z+.18,1.78,top-F-shrineNosing,.36,shrineRiser);
    godRoomStep(z+.18,top);
  }
  floor('God room threshold',0,6.895,1.80,.27,shrineFloor,shrineOxide,.63);
  // The grey pocket now runs across the God room front at .075: one more step up to the
  // old stair foot. (The cheeks and the platform masonry are carried down to it below.)
  const stairBaseTop=.235;
  b('God room red oxide stair base',0,(stairBaseTop+.075)/2,5.5,1.78,stairBaseTop-.075,.36,shrineOxide);
  b('God room lowest pale stair riser',0,(F-shrineNosing+stairBaseTop)/2,5.5,1.78,F-shrineNosing-stairBaseTop,.36,shrineRiser);
  godRoomStep(5.5,F);
  for(const side of [-1,1]){
    // White layered masonry carries the two side bays and heavy posts. 14.52.11: the platform fronts
    // stand back from the stair foot, so the outer side of each cheek shows (as far as the posts allow).
    b('God room platform masonry foot',side*1.64,(F+.075)/2,6.63,1.40,F-.075,.88,shrineWhite);
    b('God room platform masonry',side*1.64,.75,6.63,1.40,.60,.88,shrineWhite);
    for(const [y,w,h] of [[.51,1.52,.12],[.68,1.46,.09],[.92,1.48,.11]])
      b('God room platform moulding',side*1.64,y,6.62,w,h,.97,shrineWhite);
    floor('God room side platform',side*1.64,6.5925,1.48,.875,shrineFloor,shrineWhite,.09); // stops under the half wall: inside the room it lay flush on the red shrine floor and flickered
    b('God room side platform',side*2.2275,shrineFloor-.045,7.0675,.305,.09,.075,shrineWhite); // its outer corner, beyond the shrine floor
    // 14.52.11 / god-room.jpg / 14.32.31: the cheek top is level with the platform, sweeps down to a small
    // curl over a large scroll on a red pedestal, and its outer side is a white panel inside that red band
    // over a low red dado. Profile: x runs back from the foot (world z 5.42), y is height.
    const cheek=new THREE.Shape();
    cheek.moveTo(.06,EL);cheek.lineTo(1.39,EL);cheek.lineTo(1.39,1.08);cheek.lineTo(.90,1.08);
    cheek.bezierCurveTo(.72,1.08,.52,.99,.375,.955);cheek.absarc(.32,.86,.11,Math.PI/3,3.9,false);
    cheek.absarc(.20,.57,.17,Math.PI/3,4.36,false);cheek.lineTo(.06,.41);cheek.closePath();
    const cheekMesh=new THREE.Mesh(new THREE.ExtrudeGeometry(cheek,{depth:.30,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.025,bevelThickness:.025,curveSegments:20}),shrineOxide);
    cheekMesh.name='God room curved red stair cheek';cheekMesh.rotation.y=-Math.PI/2;cheekMesh.position.set(side*1.06+.15,0,5.42);g.add(cheekMesh);
    for(const [sx,sy,r] of [[.20,.57,.175],[.32,.86,.115]]){
      const scroll=K.cylinder(g,'God room stair cheek scroll',side*1.06,sy,5.42+sx,r,r,.39,shrineOxide,28);scroll.rotation.z=Math.PI/2;
      const eye=K.cylinder(g,'God room stair cheek scroll eye',side*1.06,sy,5.42+sx,r*.3,r*.3,.43,shrineOxide,16);eye.rotation.z=Math.PI/2;
    }
    const panel=new THREE.Shape(),px=v=>-side*v; // mirrored per side so the face normal points away from the stair
    panel.moveTo(px(.33),.275);panel.lineTo(px(1.39),.275);panel.lineTo(px(1.39),.91);panel.lineTo(px(.92),.91);
    panel.quadraticCurveTo(px(.72),.90,px(.58),.82);panel.quadraticCurveTo(px(.48),.76,px(.45),.66);
    panel.lineTo(px(.43),.50);panel.lineTo(px(.38),.42);panel.lineTo(px(.33),.38);panel.closePath();
    const panelMesh=new THREE.Mesh(new THREE.ShapeGeometry(panel,12),shrineWhite);
    panelMesh.name='God room stair cheek white side panel';panelMesh.rotation.y=side*Math.PI/2;panelMesh.position.set(side*1.239,0,5.42);g.add(panelMesh);
    K.blocker(side*1.06,6.115,.35,1.39,EL,1.12);
    b('God room white half wall',side*1.45,1.805,screenZ,1.36,1.45,.22,shrineWhite,true); // god-room.jpg: wall and dado 1.44 m against the gate
    b('God room red oxide wall base',side*1.45,1.31,screenZ-.02,1.35,.46,.24,shrineOxide);
    // Open grilles, with daylight between real slats rather than a painted panel.
    for(const y of [2.58,3.07,3.55])b('God room blue grille rail',side*1.45,y,screenZ-.055,1.46,.095,.13,shrineBlue);
    for(let x=.80;x<=2.12;x+=.147)b('God room blue grille slat',side*x,3.065,screenZ-.06,.055,1.03,.08,shrineBlue);
    K.blocker(side*1.45,screenZ,1.46,.16,2.50,3.60);
    // The photo's outer posts are stout, square and forward of the screen.
    b('God room dark square post',side*2.25,2.12,6.50,.35,2.10,.42,godRoomPostTimber,true);
    b('God room post foot',side*2.25,1.15,6.50,.48,.20,.52,godRoomPostTimber);
    for(let j=0;j<5;j++)b('God room stepped post capital',side*2.25,3.19+j*.072,6.50,.40+j*.10,.082,.44+j*.075,godRoomPostTimber);
    b('God room broad timber capital',side*2.25,3.57,6.50,1.04,.22,.93,godRoomPostTimber);
    const propX=side*1.58,propBase=1.133,propTop=3.835;
    K.cylinder(g,'God room slender red support',propX,(propBase+propTop)/2,6.50,
      .028,.032,propTop-propBase,shrineOxide,12);
    K.cylinder(g,'God room support stone foot',propX,1.11,6.50,.085,.09,.07,edgeStone,12);
    // A short timber saddle reaches the underside of the entrance tie beam.
    K.beam(g,'God room red support timber saddle',[propX,3.85,6.475],[propX,3.929,6.75],
      .093,godRoomPostTimber,.095);
    b('God room blue upper louver frame',side*1.44,3.77,screenZ,.86,.31,.12,shrineBlue);
    for(let j=0;j<3;j++)b('God room upper louver slit',side*1.44,3.68+j*.09,screenZ-.075,.70,.042,.07,shrineTimber);
  }
  // User-located 14.36.56 / 14.37.30: a single shelf above the door,
  // seen from INSIDE the God room, with seven differently sized old containers.
  b('God room inside door shelf',0,3.61,7.09,2.02,.12,.36,shrineTimber);
  b('God room shelf worn front lip',0,3.68,7.285,2.07,.07,.055,verandaTimber);
  b('God room shelf dark timber backing',0,3.93,6.94,2.05,.54,.055,shrineTimber);
  const shelfTinColors=['#b5b6a1','#94aead','#796960','#bebba6','#adb7b2','#9d3338','#929c83'];
  // Screen-left to screen-right when facing back toward the entry (-Z).
  const shelfTins=[[-.83,.12,.35],[-.55,.145,.40],[-.25,.115,.32],[0,.082,.25],[.24,.12,.35],[.50,.112,.34],[.76,.12,.37]];
  shelfTins.forEach(([x,r,h],i)=>{
    const tinMaterial=new THREE.MeshStandardMaterial({color:shelfTinColors[i],roughness:.94});
    const fadedTin=tinMaterial.clone();fadedTin.color.lerp(new THREE.Color('#b9b09a'),.30);
    const tin=new THREE.Mesh(i===0?new THREE.LatheGeometry([[.08,0],[r,.035],[r,h*.72],[.085,h*.88],[.085,h]].map(([r,y])=>new THREE.Vector2(r,y)),20):new THREE.CylinderGeometry(r,r*.98,h,20),tinMaterial);
    tin.name='God room shelf container '+(i+1);tin.position.set(x,3.68+(i===0?0:h/2),7.13);tin.castShadow=true;tin.receiveShadow=true;g.add(tin);
    K.cylinder(g,'God room container lid',x,3.68+h+.012,7.13,i===0?.095:r+.006,i===0?.095:r+.006,.024,tinMaterial,20);
    // Small irregular faded patches follow the cylinder surface; no invented label text.
    if(i>0)for(let j=0;j<18;j++){
      const a=j*2.3999,rr=r+.0015;
      const patch=new THREE.Mesh(new THREE.CircleGeometry(.008+(j%4)*.005,5),fadedTin);
      patch.name='Faded paper and corrosion on shelf tin';patch.position.set(x+Math.sin(a)*rr,3.72+(j*13%29)/29*(h-.08),7.13+Math.cos(a)*rr);patch.rotation.y=a;g.add(patch);
    }
  });
  // Four stacked X openings per leaf. The repaired family VCD at 3:33–3:36
  // shows broad, overlapping diagonal timbers and their small triangular gaps.
  // 14.37.41 / 14.37.45 / 14.37.50 / god-room.jpg: the gate is about half as wide as it is tall (each
  // X panel roughly square) and each grille beside it is wider than one leaf.
  for(const x of [-.68,.68])b('God room blue door jamb',x,2.30,screenZ-.04,.18,2.56,.24,gatePaint,true);
  b('God room blue lintel',0,3.58,screenZ-.04,1.55,.20,.24,gatePaint);
  b('God room worn blue gate sill',0,1.118,screenZ-.04,1.55,.075,.24,gateFootPaint);
  b('God room plain blue upper panel',0,3.82,screenZ,1.54,.29,.16,shrineBlue);
  for(const side of [-1,1]){
    const cx=side*.30,leafW=.59,low=1.14,high=3.47;
    for(const x of [cx-leafW/2+.035,cx+leafW/2-.035])b('God room gate upright',x,(low+high)/2,screenZ-.09,.07,high-low,.085,gatePaint);
    for(let row=0;row<=4;row++)b('God room gate horizontal rail',cx,low+row*(high-low)/4,screenZ-.09,leafW,.102,.095,gatePaint);
    for(let row=0;row<4;row++){
      const bottom=low+row*(high-low)/4+.06,top=low+(row+1)*(high-low)/4-.06;
      for(const sign of [-1,1]){
        const z=screenZ-.10+sign*.003;
        K.beam(g,'God room blue X brace',[cx-sign*.22,bottom,z],[cx+sign*.22,top,z],.139,gatePaint,.075);
      }
    }
  }
  K.blocker(0,screenZ,1.20,.15,shrineFloor,3.5);
  const gateIron=new THREE.MeshStandardMaterial({color:'#403e38',roughness:.80,metalness:.21});
  b('God room gate latch mounting plate',.016,2.26,screenZ-.147,.263,.059,.026,gateIron);
  b('God room iron latch',0,2.26,screenZ-.166,.23,.028,.033,gateIron);
  b('God room worn centre door strip',0,2.25,screenZ-.15,.024,2.14,.02,shrineTimber);
  // Photograph-right is -X when looking into the house.
  // god-room.jpg: against the dado beside the gate, clear of the slender red post: a broad shallow dish of weathered
  // stone (about #64534a in the porch shade, half the white wall's value) holding a rough dark brown lump (#46332a).
  const dishStone=new THREE.MeshStandardMaterial({color:'#6e5b4e',roughness:1}),dishLump=new THREE.MeshStandardMaterial({color:'#5a4332',roughness:1});
  const godRoomBowlProfile=[[0,0],[.133,0],[.18,.010],[.215,.043],[.252,.093],[.259,.113],[.248,.123],
    [.230,.112],[.206,.081],[.170,.062],[.116,.057],[0,.057]];
  const bowl=new THREE.Mesh(new THREE.LatheGeometry(godRoomBowlProfile.map(([r,y])=>new THREE.Vector2(r,y)),28),dishStone);
  bowl.name='God room grinding bowl';bowl.position.set(-1.22,shrineFloor-.002,6.50);
  bowl.castShadow=bowl.receiveShadow=true;g.add(bowl);
  const lumpGeo=new THREE.SphereGeometry(.15,16,12);{const p=lumpGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.16*Math.sin(x*23+y*11+2.2)+.10*Math.sin(z*29+x*7);p.setXYZ(i,x*k,Math.max(-.05,y*k*.85),z*k);}lumpGeo.computeVertexNormals();}
  const grindingStone=new THREE.Mesh(lumpGeo,dishLump); // a rounded lump, not the twelve flat faces of the old stand-in
  grindingStone.name='God room grinding stone';grindingStone.position.set(-1.27,1.168,6.53);grindingStone.scale.set(1.15,.72,.95);grindingStone.castShadow=true;g.add(grindingStone);
  {const small=new THREE.Mesh(lumpGeo,dishLump);small.name='God room grinding stone';small.position.set(-1.12,1.159,6.45);small.scale.set(.62,.5,.7);small.rotation.y=1.9;small.castShadow=true;g.add(small);}
  // User's note: no desk beside the God-room approach.
  // Low corrugated side coverings frame this view under heavy timber beams.
  const entryRoof=new THREE.Group();entryRoof.name='God room entrance roof framing';g.add(entryRoof);K.roofs.push(entryRoof);
  const roofGrey=new THREE.MeshStandardMaterial({color:'#81857c',roughness:.96,side:THREE.DoubleSide});
  for(const side of [-1,1]){
    const sheet=new THREE.Mesh(new THREE.PlaneGeometry(1.20,1.15,24,1),roofGrey); // shortened: the old length stuck out above the lean-to roofs
    const pos=sheet.geometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setZ(i,.024*Math.cos(pos.getX(i)*Math.PI/.05));sheet.geometry.computeVertexNormals();
    sheet.rotation.x=-Math.PI/2;sheet.rotation.z=side*.09;sheet.position.set(side*2.61,3.73,5.335);sheet.name='God room grey corrugated roof underside';entryRoof.add(sheet);
    K.beam(entryRoof,'God room side roof timber',[side*2.25,3.52,4.82],[side*2.25,3.52,7.08],.17,shrineTimber,.21);
    for(const z of [5.03,5.65,6.50])K.beam(entryRoof,'God room short exposed crossbeam',[side*2.02,3.56,z],[side*3.18,3.56,z],.14,shrineTimber,.18);
  }
  wallZ('Shrine left wall',-2.05,6.98,9.97,.68,2.9,[{c:8.15,w:1.86,bottom:1.47,top:2.62}],'plaster',.22); // 14.52.16 / 14.46.10: sill about 2.15 m, head just under the long canopy
  wallZ('Shrine right wall',2.05,6.98,9.97,.68,2.9,[{c:8.15,w:1.86,bottom:1.58,top:2.87}],'plaster',.22);
  wallX('Shrine rear wall',-2.16,2.16,10.08,.68,2.9,[],'plaster',.22);
  // Pale floral/triangle decoration on the red shrine bands (14.44.14).
  const borderCanvas=document.createElement('canvas');borderCanvas.width=512;borderCanvas.height=64;
  const border=borderCanvas.getContext('2d');border.fillStyle='#764840';border.fillRect(0,0,512,64);
  // In the 4:26–4:34 sweep the old design is legible close up and fades
  // into the oxide farther down the wall.
  border.strokeStyle='#92685b';border.fillStyle='#92685b';border.lineWidth=2;
  for(let x=0;x<512;x+=64){border.beginPath();border.moveTo(x,56);border.lineTo(x+32,8);border.lineTo(x+64,56);border.stroke();for(let k=0;k<6;k++){const a=k*Math.PI/3;border.beginPath();border.ellipse(x+32+Math.cos(a)*9,35+Math.sin(a)*9,7,3,a,0,Math.PI*2);border.fill();}}
  // Powdery oxide and losses in the white paint break up the stencil.
  for(let i=0;i<2300;i++){
    const x=i*137%512,y=(i*i*29+13*i)%67;
    border.fillStyle=i%3?'#57393344':'#deac8544';
    border.fillRect(x,y,.36+i%4,.48+i%2);
  }
  const bandShade=border.createLinearGradient(0,0,0,64);
  bandShade.addColorStop(0,'#38241775');bandShade.addColorStop(.21,'#7149360e');
  bandShade.addColorStop(.79,'#71493600');bandShade.addColorStop(1,'#39251d77');
  border.fillStyle=bandShade;border.fillRect(0,0,512,64);
  const borderMap=new THREE.CanvasTexture(borderCanvas);borderMap.colorSpace=THREE.SRGBColorSpace;
  borderMap.wrapS=THREE.RepeatWrapping;borderMap.anisotropy=8;
  const bandMat=new THREE.MeshStandardMaterial({map:borderMap,roughness:1});
  // 14.46.10, from the courtyard stair: open blue double grille rather
  // than an opaque shutter. The unseen opposite wall remains an estimate.
  const wornWindowBlue=K.M.blue.clone();wornWindowBlue.color.setRGB(.85,1.0,1.05);
  for(const z of [7.22,8.15,9.08])b('Shrine west window blue upright',-2.205,2.725,z,.12,1.23,.085,wornWindowBlue);
  for(const y of [2.17,2.725,3.28])b('Shrine west window blue cross rail',-2.215,y,8.15,.13,.075,1.94,wornWindowBlue);
  for(let z=7.33;z<9.04;z+=.108)b('Shrine west window slender wooden grille',-2.205,2.725,z,.055,1.11,.036,wornWindowBlue);
  K.blocker(-2.205,8.15,.12,1.94,2.15,3.30);
  const canopyPlaster=K.M.plaster.clone();canopyPlaster.color.set('#aca38e');
  const canopyWest=K.M.plaster.clone();canopyWest.color.set('#cfc8b8'); // 14.46.10: a long weathered white fascia from the porch to past the window
  b('Shrine west window deep pale canopy',-2.28,3.45,7.675,.61,.25,3.35,canopyWest);
  for(const z of [7.18,9.12]){
    b('Shrine west canopy timber corbel',-2.32,3.34,z,.46,.14,.15,verandaTimber);
    b('Shrine west canopy corbel foot',-2.22,3.24,z,.24,.16,.15,verandaTimber);
  }
  // The newly located interior close-up confirms an open grille on this side too.
  for(const z of [7.22,8.15,9.08])b('Shrine east window blue upright',2.205,2.90,z,.12,1.38,.085,wornWindowBlue);
  for(const y of [2.26,2.90,3.55])b('Shrine east window blue cross rail',2.215,y,8.15,.13,.075,1.94,wornWindowBlue);
  for(let z=7.33;z<9.04;z+=.108)b('Shrine east window slender wooden grille',2.205,2.90,z,.055,1.29,.036,wornWindowBlue);
  K.blocker(2.205,8.15,.12,1.94,2.23,3.60);
  // 14.44.14 / 14.44.09: a heavy dark timber hood with a red cap over the east window.
  b('Shrine east window dark timber hood',2.345,3.80,8.15,.37,.42,2.18,verandaTimber);
  b('Shrine east window hood red cap',2.345,4.07,8.15,.41,.12,2.22,'red');
  // 14.37.41/45/50 look back from inside the God room: the aqua
  // plaster and dark skirting are confined to the reverse of the white screen.
  const shrineSkirting=mat('wood').clone();shrineSkirting.color.set('#393b35');
  for(const side of [-1,1]){
    b('God room inside aqua half wall',side*1.45,1.805,7.038,1.36,1.45,.012,verandaAqua);
    b('God room interior dark skirting',side*1.45,1.15,7.050,1.36,.14,.025,shrineSkirting);
    b('God room exposed inside door jamb',side*.72,2.31,7.065,.16,2.56,.045,verandaTimber);
  }
  b('God room inside side aqua half wall',1.932,1.67,8.13,.012,1.18,2.16,verandaAqua);
  b('God room inside side dark skirting',1.918,1.15,8.13,.025,.14,2.16,shrineSkirting);
  b('God room inside corner timber shaft',1.995,2.14,7.075,.18,2.12,.18,verandaTimber);
  for(let j=0;j<5;j++)b('God room inside corner carved collar',1.995,3.06+j*.058,7.075,.23+(j%2)*.035,.036,.23+(j%2)*.035,verandaTimber);
  // Identified interior corner close-up: a deep scalloped timber corbel
  // joins the corner post to the grille head, beneath the continuous beam.
  const shrineCorbel=new THREE.Shape();
  shrineCorbel.moveTo(0,0);shrineCorbel.lineTo(1.12,0);shrineCorbel.lineTo(1.12,-.17);
  shrineCorbel.bezierCurveTo(1.10,-.26,.97,-.29,.88,-.36);
  shrineCorbel.bezierCurveTo(.82,-.42,.78,-.45,.73,-.38);
  shrineCorbel.lineTo(.69,-.49);
  shrineCorbel.bezierCurveTo(.62,-.46,.63,-.34,.56,-.36);
  shrineCorbel.bezierCurveTo(.49,-.37,.46,-.50,.35,-.47);
  shrineCorbel.bezierCurveTo(.29,-.46,.26,-.43,.23,-.43);
  shrineCorbel.lineTo(.20,-.54);shrineCorbel.lineTo(0,-.54);shrineCorbel.closePath();
  const shrineCorbelGeo=new THREE.ExtrudeGeometry(shrineCorbel,{depth:.14,steps:1,curveSegments:4,bevelEnabled:false});
  const shrineCorbelMesh=new THREE.Mesh(shrineCorbelGeo,verandaTimber);
  shrineCorbelMesh.name='God room inside scalloped corner bracket';
  shrineCorbelMesh.position.set(1.995,3.65,7.075);shrineCorbelMesh.rotation.y=-Math.PI/2;
  shrineCorbelMesh.castShadow=true;shrineCorbelMesh.receiveShadow=true;g.add(shrineCorbelMesh);
  b('God room inside grille head timber',1.925,3.69,7.62,.19,.16,1.25,verandaTimber);
  b('God room interior shelf above gate',0,3.70,7.18,2.10,.075,.34,verandaTimber);
  for(const [x,h,r,col] of [[-.65,.18,.047,'#77776a'],[-.43,.24,.055,'#9c9b81'],[-.21,.29,.061,'#77766d'],[.05,.22,.048,'#773b32'],[.27,.19,.060,'#989784']]){
    const jarMat=new THREE.MeshStandardMaterial({color:col,roughness:.86});
    K.cylinder(g,'God room shelf storage vessel',x,3.74+h/2,7.19,r*.92,r,h,jarMat,12);
    K.cylinder(g,'God room shelf vessel lid',x,3.75+h,7.19,r*1.05,r*1.05,.025,shrineSkirting,12);
  }
  b('God room pale turquoise inside corner',1.932,1.93,9.61,.012,2.40,.72,verandaAqua);
  const shrineDampBase=K.M.plaster.clone();shrineDampBase.color.set('#696650');
  // (The west base is built after the deepening pass, below: 'Shrine west plinth ...'.)
  const moss=K.M.plaster.clone();moss.color.set('#4f5839');
  // 14.44.09/14, 14.44.19, 14.44.48, 14.30.57: rough freestanding stone uprights and a
  // rounded pole follow the God room's east side, along the planted strip toward the east veranda.
  const splitGranite=K.weatheredMap(144409,(u,v,n,g)=>{
    const lichen=courtSmooth(.45*n(9,12)+.33*n(61,42)+.26*g,.19,.57);
    const tone=16*n(8,5)+16*n(39,28)+18*n(171,213)+13*g;
    return [103+tone+43*lichen,95+tone+60*lichen,88+tone+41*lichen];
  });
  const roughSupport=new THREE.MeshStandardMaterial({map:splitGranite,bumpMap:splitGranite,bumpScale:.0025,roughness:1,flatShading:true}); // 14.44.09 / 14.30.57: pale lichened granite, split not sawn
  // At 4:27 the camera passes beneath this member. It has a dark, mottled
  // surface with small pale patches; the separate pipe down on the ledge is light.
  const poleGrey=new THREE.MeshStandardMaterial({roughness:.92,map:paintedMap(256,(c,n)=>{
    c.fillStyle='#41423a';c.fillRect(0,0,n,n);
    let seed=427;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<1700;i++){
      c.fillStyle=i%5===0?'#afad939c':i%3===0?'#686c59a8':'#282c239c';
      c.fillRect(rand()*n,rand()*n,.5+rand()*2,1+rand()**3*9);
    }
  },2)});
  for(const [j,z] of [[0,7.35],[1,9.9],[2,12.4]]){ // 14.44.14 / 14.44.09: the supports stand 2.5 m apart, the last beside the camera at the rear
    const geo=new THREE.BoxGeometry(.24,2.44,.25,2,14,2),p=geo.attributes.position,gn=geo.attributes.normal,guv=geo.attributes.uv;
    const jit=(x,y,zz,k)=>{const v=Math.sin(x*127.1+y*311.7+zz*74.7+j*19.3+k*5.1)*43758.5453;return v-Math.floor(v)-.5;};
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),zz=p.getZ(i),wear=.008*Math.sin(y*17+zz*11+j);
      const nx=x*(1-.10*(y+1.22)/2.44)+wear+.022*jit(x,y,zz,0),nz=zz+.007*Math.sin(y*13+x*19+j)+.022*jit(x,y,zz,1);
      if(Math.abs(gn.getX(i))>.5)guv.setXY(i,zz*.5+j*.37,y*.5);else if(Math.abs(gn.getY(i))>.5)guv.setXY(i,x*.5,zz*.5);else guv.setXY(i,x*.5+j*.37,y*.5);
      p.setXYZ(i,nx,y,nz);
    }
    geo.computeVertexNormals();const post=new THREE.Mesh(geo,roughSupport);post.name='Shrine-side rough stone pole support';post.position.set(2.96,1.255,z);post.castShadow=post.receiveShadow=true;g.add(post);
    K.blocker(2.96,z,.26,.27,.035,2.475);
  }
  const pole=K.cylinder(g,'Shrine-side weathered round cross pole',2.96,2.51,10.6,.075,.09,6.9,poleGrey,12);pole.rotation.x=Math.PI/2;
  // 14.44.09 shows a loose length of white pipe down at the feet of
  // the posts. The three couplings rest on the soil.
  const courtPipe=K.M.plaster.clone();courtPipe.color.set('#cacdb7');
  const pipeY=courtSoilY+.043;
  const groundPipe=K.cylinder(g,'Courtyard shrine-side pale ground pipe',3.25,pipeY,10.58,.034,.034,3.90,courtPipe,12);
  groundPipe.rotation.x=Math.PI/2;
  for(const z of [8.69,10.26,12.44]){
    const joint=K.cylinder(g,'Courtyard ground pipe coupling',3.25,pipeY,z,.043,.043,.09,courtPipe,12);joint.rotation.x=Math.PI/2;
  }
  const poleStain=new THREE.MeshStandardMaterial({color:'#474b3c',roughness:1});
  for(const z of [7.46,9.2,11.0,12.9]){
    const collar=K.cylinder(g,'Round courtyard pole weathered band',2.96,2.51,z,.087,.087,.055,poleStain,12);collar.rotation.x=Math.PI/2;
  }
  // Surface fissure, not an opening through the wall: the crack meets the
  // upper edge of the west window reveal in the close-up.
  const crackPoints=[[7.30,3.96],[7.32,3.85],[7.27,3.74],[7.28,3.63],[7.21,3.48],[7.20,3.38]];
  const crackGeometry=new THREE.BufferGeometry().setFromPoints(crackPoints.map(([z,y])=>new THREE.Vector3(-2.167,y,z)));
  const crack=new THREE.Line(crackGeometry,new THREE.LineBasicMaterial({color:'#63584a'}));crack.name='Shrine west plaster hairline crack';g.add(crack);
  // User-labelled 14.38.51: two unequal, tarnished metal discs beside
  // the God room's left grille. Their dimensions and spacing are estimated.
  const discCanvas=document.createElement('canvas');discCanvas.width=discCanvas.height=256;
  const dc=discCanvas.getContext('2d');dc.fillStyle='#746854';dc.fillRect(0,0,256,256);
  let discSeed=143851;const discRandom=()=>{discSeed=(Math.imul(discSeed,1664525)+1013904223)>>>0;return discSeed/4294967296;};
  for(let j=0;j<3200;j++){
    const x=discRandom()*256,y=discRandom()*256;
    dc.fillStyle=['#423e3740','#ac9c7830','#81766040','#cec09f24'][j%4];
    dc.beginPath();dc.arc(x,y,1+j%5,0,Math.PI*2);dc.fill();
  }
  const discMap=new THREE.CanvasTexture(discCanvas);discMap.colorSpace=THREE.SRGBColorSpace;
  const discMetal=new THREE.MeshStandardMaterial({map:discMap,bumpMap:discMap,bumpScale:.003,metalness:.42,roughness:.87});
  const discRim=new THREE.MeshStandardMaterial({color:'#807259',metalness:.45,roughness:.85});
  // User's note ('God room, left side'): the two metal plates hang on the wall ahead, beside the
  // doorway of the small shrine room, above a framed print. Named 'Altar ...' so they move with it.
  const altarWallZ=8.58;
  b('Altar wall disc hanging timber rail',1.545,3.04,altarWallZ-.065,.74,.07,.05,shrineTimber);
  for(const [x,r,y] of [[1.72,.145,2.84],[1.38,.205,2.80]]){
    const z=altarWallZ-.07;
    const metalDisc=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.014,48),discMetal);
    metalDisc.name='Altar wall hanging weathered metal disc';metalDisc.rotation.x=Math.PI/2;metalDisc.position.set(x,y,z);metalDisc.castShadow=true;metalDisc.receiveShadow=true;g.add(metalDisc);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(r-.007,.007,7,48),discRim);rim.name='Altar wall disc rounded worn rim';rim.position.set(x,y,z-.012);g.add(rim);
    const hole=new THREE.Mesh(new THREE.CircleGeometry(.009,12),new THREE.MeshStandardMaterial({color:'#302e28',roughness:1}));hole.name='Altar wall disc suspension hole';hole.rotation.y=Math.PI;hole.position.set(x,y+r-.023,z-.013);g.add(hole);
    const loop=new THREE.Mesh(new THREE.TorusGeometry(.018,.003,6,16),discRim);loop.name='Altar wall disc suspension loop';loop.position.set(x,y+r-.008,z-.005);g.add(loop);
    const wire=K.beam(g,'Altar wall disc short hanging wire',[x,y+r+.01,z],[x,3.04,z+.01],.005,discRim);if(wire)wire.name='Altar wall disc short hanging wire';
  }
  // 14.35.26 (shrine.jpg): a low ledge and four white stepped tiers with dark
  // timber treads carry brass bells, standing plates, a flame-edged arch, bronze
  // idols, a lamp and a flower offering, all built as geometry. Only the flat
  // printed pictures inside their frames reuse the photograph. The photo's
  // camera, fitted to the tier edges, places each object where it was seen.
  const shrineMap=new THREE.TextureLoader().load('./assets/shrine.jpg');
  shrineMap.colorSpace=THREE.SRGBColorSpace;
  const printMat=new THREE.MeshStandardMaterial({map:shrineMap,roughness:.8}); // lit prints: unlit panels rendered black in Unreal, and any glow is blown out there
  const altarCam=new THREE.PerspectiveCamera(47.1,2048/1536,.05,20);altarCam.position.set(.35,3.0,7.34);altarCam.lookAt(.05,2.01,9.9);altarCam.updateMatrixWorld();
  const pv=new THREE.Vector3();
  // Photo pixel (2000×1500 frame) to the world point where its ray meets depth z.
  const atZ=(u,v,z)=>{pv.set(u/1000-1,1-v/750,.5).unproject(altarCam);const o=altarCam.position,d=pv.clone().sub(o).normalize();return o.clone().addScaledVector(d,(z-o.z)/d.z);};
  const altarY0=1.434,rise=.361,run=.16,ledgeRun=.26,altarBack=9.88,altarFront=altarBack-ledgeRun-4*run;
  const treadWood=mat('wood').clone();treadWood.color.set('#d8d3c8'); // 14.35.26: the shelf treads are painted off-white like the risers
  const tierWhite=shrineWhite.clone();tierWhite.color.set('#bfb9ad');
  // The niche is only about 1.85 m wide between the two carved pillars.
  const altarX0=-.83,altarX1=1.02,altarCX=(altarX0+altarX1)/2,altarW=altarX1-altarX0;
  b('Altar low white ledge',altarCX,(shrineFloor+altarY0)/2,(altarFront+altarBack)/2,altarW,altarY0-shrineFloor,altarBack-altarFront,tierWhite,true);
  b('Altar ledge timber top',altarCX,altarY0+.008,(altarFront+altarBack)/2,altarW,.016,altarBack-altarFront+.02,treadWood);
  for(let k=1;k<=4;k++){
    const z0=altarFront+ledgeRun+(k-1)*run,top=altarY0+k*rise;
    b('Altar white stepped tier',altarCX,top-rise/2,(z0+altarBack)/2,altarW,rise,altarBack-z0,tierWhite);
    b('Altar dark timber tread',altarCX,top+.008,(z0+altarBack)/2,altarW,.016,altarBack-z0+.02,treadWood);
  }
  const treadTop=k=>altarY0+k*rise+.016;
  const treadFront=k=>k===0?altarFront:altarFront+ledgeRun+(k-1)*run,treadDepth=k=>k===0?ledgeRun:k===4?altarBack-treadFront(4):run;
  // Where a photographed object stands: tread k, pixel box u0..u1 × v0..v1,
  // at fraction f of the tread's depth. Returns centre, width and height.
  const spot=(k,u0,u1,v0,v1,f=.5)=>{const z=treadFront(k)+treadDepth(k)*f,a=atZ(u0,v1,z),c=atZ(u1,v0,z);return {x:(a.x+c.x)/2,y:treadTop(k),z,w:Math.abs(a.x-c.x),h:Math.abs(c.y-a.y)};};
  const brass=new THREE.MeshStandardMaterial({color:'#8f7a4c',metalness:.25,roughness:.48});
  const bronze=new THREE.MeshStandardMaterial({color:'#4a4032',metalness:.25,roughness:.6});
  const lathe=(name,profile,m,s,scaleXZ,scaleY,seg=18)=>{const geo=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),seg);
    const mesh=new THREE.Mesh(geo,m);mesh.name=name;mesh.position.set(s.x,s.y,s.z);mesh.scale.set(scaleXZ,scaleY,scaleXZ);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);return mesh;};
  const bellProfile=[[0,0],[.5,0],[.47,.08],[.36,.45],[.3,.72],[.14,.84],[.1,.98],[.05,1.05],[0,1.06]];
  const bell=(k,u,v,px)=>{const s=spot(k,u-px*.4,u+px*.4,v-px,v,.45);lathe('Altar small brass bell',bellProfile,brass,s,s.h,s.h,14);};
  // Stylised standing or seated murti: plinth, robe, waist, torso, head, crown.
  const murtiProfile=[[0,0],[.5,0],[.5,.06],[.3,.08],[.24,.12],[.3,.4],[.17,.48],[.24,.58],[.22,.68],[.09,.72],[.15,.76],[.16,.83],[.1,.88],[.09,.92],[.02,1.02],[0,1.03]];
  const murti=(k,u0,u1,v0,v1,m=bronze,f=.5,lift=0)=>{const s=spot(k,u0,u1,v0,v1,f);s.y+=lift;lathe('Altar bronze murti',murtiProfile,m,s,s.w*.8,s.h,16);
    for(const side of [-1,1])K.beam(g,'Altar murti arm',[s.x+side*s.w*.16,s.y+s.h*.66,s.z],[s.x+side*s.w*.3,s.y+s.h*.46,s.z-.01],Math.max(.008,s.w*.07),m);return s;};
  const plateBrass=brass.clone();plateBrass.color.set('#ae9c77');plateBrass.metalness=.58;plateBrass.roughness=.42;
  const agedTrayBrass=plateBrass.clone();agedTrayBrass.vertexColors=true;
  // Repaired family VCD 0:03–0:10 shows concave trays with broad rolled rims.
  // Keep the plate positions from the closer colour reference.
  const standingPlate=(name,k,u0,u1,v0,v1,lobes=0,f=.8)=>{const s=spot(k,u0,u1,v0,v1,f),r=s.w/2;
    const profile=[[0,.124],[.12,.124],[.24,.124],[.36,.124],[.48,.124],[.62,.124],[.72,.110],[.82,.062],[.87,.018],[.92,0],[.97,.006],[1,.022],[1,.046],[.97,.063],[.90,.055],[.82,.090],[.72,.137],[.62,.151],[.48,.151],[.36,.151],[.24,.151],[.12,.151],[0,.151]];
    const geo=new THREE.LatheGeometry(profile.map(([radius,depth])=>new THREE.Vector2(radius*r,depth*r)),lobes?lobes*8:64);
    const pos=geo.attributes.position,patina=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i),radius=Math.hypot(x,z)/r,angle=Math.atan2(x,z);
      const rim=THREE.MathUtils.smoothstep(radius,.78,.96);
      // The worn dish is patchy inside, while the rolled rim catches the light.
      const haze=.07*Math.sin(18*x/r+8*z/r)+.09*Math.sin(7*x/r-15*z/r)*Math.cos(12*z/r);
      const tone=THREE.MathUtils.clamp(.71+haze+.17*rim,.48,.98);
      patina.push(tone,tone,tone*.94);
      if(lobes){
        const shrink=1-.043*Math.max(0,(radius-.83)/.17)*(.5-.5*Math.cos(lobes*angle));
        pos.setX(i,x*shrink);pos.setZ(i,z*shrink);
      }
    }
    if(lobes)geo.computeVertexNormals();
    geo.setAttribute('color',new THREE.Float32BufferAttribute(patina,3));
    geo.rotateX(Math.PI/2);
    const plate=new THREE.Mesh(geo,agedTrayBrass);plate.name=name;plate.position.set(s.x,s.y+r*.97,s.z-r*.24);plate.rotation.x=.14;
    plate.castShadow=plate.receiveShadow=true;g.add(plate);
    return plate;
  };
  // Framed prints: the printed picture is the photo's own pixels, the frame is geometry.
  const framed=(name,k,u0,u1,v0,v1,frameMat,inset=.08)=>{const s=spot(k,u0,u1,v0,v1,.35),w=s.w,h=s.h;
    const holder=new THREE.Group();holder.name=name;holder.position.set(s.x,s.y,s.z);holder.rotation.x=.16;g.add(holder);
    K.box(holder,name+' frame',0,h/2,0,w,h,.02,frameMat);
    const du=(u1-u0)*inset,dv=(v1-v0)*inset,geo=new THREE.PlaneGeometry(w*(1-2*inset),h*(1-2*inset)),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)?u0+du:u1-du)/2000,1-(uv.getY(i)?v0+dv:v1-dv)/1500);
    const print=new THREE.Mesh(geo,printMat);print.name=name+' printed picture';print.rotation.y=Math.PI;print.position.set(0,h/2,-.011);holder.add(print);};
  const frameWood=mat('wood').clone();frameWood.color.set('#4c3c30'); // 'house, God room, left side': near-black timber (about #17100c), but not the pure black #2e241d rendered in this dim room
  const frameRed=new THREE.MeshStandardMaterial({color:'#b24a4f',roughness:.7});
  framed('Altar framed Lakshmi print',1,510,865,710,1025,frameWood,.03);
  framed('Altar small framed deity print',1,1405,1600,780,1080,frameWood,.06);
  framed('Altar dark framed temple print',1,1575,1740,845,1090,frameWood,.08);
  framed('Altar red-framed mirror picture',0,1310,1690,1085,1360,frameRed,.07);
  framed('Altar small upper photograph',2,730,880,450,690,frameWood,.06);
  framed('Altar white card with red emblem',3,1465,1605,270,450,shrineWhite,.12);
  // The central Krishna in both references holds a flute with bent arms and
  // stands with one leg crossing the other, in front of the round brass halo.
  {const p=spot(1,875,1250,1000,1110,.45),r=p.w/2,ph=p.h*.55;
    K.cylinder(g,'Altar round brass pedestal',p.x,p.y+ph/2,p.z,r*.9,r,ph,brass,28);
    const halo=standingPlate('Altar Krishna brass halo',1,880,1245,600,990,0,.9);
    halo.position.z+=.025;
    const s=spot(1,960,1170,640,1000,.24);s.y+=ph;
    const figureBrass=plateBrass.clone();figureBrass.color.set('#736e64');figureBrass.roughness=.53;
    const torsoProfile=[[0,.35],[.17,.35],[.25,.40],[.24,.46],[.17,.50],[.23,.60],[.27,.66],[.17,.69],[.09,.70],[.085,.74],[0,.74]];
    const torso=lathe('Altar Krishna draped torso',torsoProfile,figureBrass,s,s.w,s.h,24);
    torso.scale.z*=.70;
    const head=lathe('Altar Krishna head and tiered crown',[[0,.71],[.08,.71],[.145,.76],[.15,.82],[.13,.85],[.18,.86],[.18,.88],[.136,.89],[.15,.91],[.105,.925],[.115,.94],[.042,1],[0,1.02]],figureBrass,s,s.w,s.h,24);
    head.position.x-=.028*s.w;head.scale.z*=.86;
    const point=([x,y,z])=>new THREE.Vector3(s.x+x*s.w,s.y+y*s.h,s.z+z*s.w);
    const limbGeo=new THREE.SphereGeometry(1,14,8);
    const limb=(name,a,b,radius)=>{
      const start=point(a),end=point(b),delta=end.clone().sub(start);
      const mesh=new THREE.Mesh(limbGeo,figureBrass);mesh.name='Altar Krishna '+name;
      mesh.position.copy(start.addScaledVector(delta,.5));
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());
      mesh.scale.set(radius*s.w,delta.length()*.65,radius*s.w);
      mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
    };
    limb('raised upper arm',[-.17,.66,0],[-.43,.52,-.17],.09);
    limb('raised forearm',[-.43,.52,-.17],[-.24,.70,-.31],.076);
    limb('lower upper arm',[.19,.65,0],[.43,.49,-.17],.09);
    limb('lower forearm',[.43,.49,-.17],[.19,.64,-.32],.076);
    limb('standing thigh',[.13,.41,.01],[.17,.25,.01],.135);
    limb('standing calf',[.17,.25,.01],[.17,.07,-.02],.09);
    limb('crossed thigh',[-.16,.41,-.05],[-.22,.23,-.14],.13);
    limb('crossed calf',[-.22,.23,-.14],[.085,.065,-.22],.085);
    limb('feet',[-.075,.057,-.29],[.23,.052,-.23],.10);
    const fluteStart=point([.61,.58,-.36]),fluteEnd=point([-.48,.74,-.36]);
    const fluteAxis=fluteEnd.clone().sub(fluteStart),fluteCenter=fluteStart.addScaledVector(fluteAxis,.5);
    const flute=K.cylinder(g,'Altar Krishna flute',fluteCenter.x,fluteCenter.y,fluteCenter.z,.005,.005,fluteAxis.length(),brass,12);
    flute.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),fluteAxis.normalize());}
  standingPlate('Altar large scalloped brass plate',2,1010,1360,350,760,12);
  standingPlate('Altar upper left brass plate',3,870,1090,190,420,16);
  standingPlate('Altar upper right brass plate',3,1580,1810,160,420,16);
  // Flame-edged prabhavali arch with a small figure inside, on the third tier.
  {const s=spot(3,1110,1370,30,420,.6),w=s.w,h=s.h,sh=new THREE.Shape();
    sh.moveTo(-w/2,0);sh.lineTo(-w/2,h*.55);
    for(let i=0;i<=18;i++){const a=Math.PI-i/18*Math.PI,rr=w/2*(i%2?1.08:.94);sh.lineTo(Math.cos(a)*rr,h*.55+Math.sin(a)*rr*.95);}
    sh.lineTo(w/2,0);sh.lineTo(w*.34,0);sh.lineTo(w*.34,h*.5);sh.absarc(0,h*.5,w*.34,0,Math.PI,false);sh.lineTo(-w*.34,0);sh.closePath();
    const arch=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false,curveSegments:12}),brass);arch.name='Altar flame-edged brass prabhavali';arch.position.set(s.x,s.y,s.z);arch.castShadow=true;g.add(arch);
    murti(3,1180,1300,160,400,bronze,.3);}
  murti(1,1230,1330,820,995);murti(2,1455,1610,490,750);murti(2,1620,1720,470,760);murti(2,870,960,510,650);
  murti(3,735,820,245,405);murti(3,1655,1760,200,430);murti(4,1470,1690,-40,150);murti(4,1150,1300,-30,110);
  for(const [k,u,v,px] of [[1,495,1030,75],[1,705,1045,70],[2,780,695,60],[2,1350,785,85],[3,935,440,60],[3,1415,440,55],[3,1745,470,60],[1,1305,1035,55]])bell(k,u,v,px);
  // On the ledge: a lidded brass lamp vessel, a dark pot on a plate with
  // jasmine and leaves, and a blue cloth bundle.
  {const s=spot(0,630,800,1100,1330,.45);lathe('Altar lidded brass lamp vessel',[[0,0],[.42,0],[.5,.2],[.46,.45],[.3,.58],[.34,.66],[.2,.72],[.24,.84],[.1,.95],[.12,1],[0,1.04]],brass,s,s.w,s.h,20);}
  {const s=spot(0,860,1100,1160,1400,.5);K.cylinder(g,'Altar offering plate',s.x,s.y+.01,s.z,s.w*.5,s.w*.46,.02,brass,24);
    lathe('Altar dark round offering pot',[[0,0],[.3,0],[.45,.25],[.42,.5],[.25,.62],[.28,.7],[0,.72]],new THREE.MeshStandardMaterial({color:'#1f1b17',roughness:.5}),{x:s.x,y:s.y+.02,z:s.z},s.w*.8,s.h*.9,18);
    const jasmine=new THREE.MeshStandardMaterial({color:'#f2f0e6',roughness:.8}),leaf=new THREE.MeshStandardMaterial({color:'#3f5a2c',roughness:.9});
    for(let i=0;i<9;i++){const a=i*2.4,m=new THREE.Mesh(new THREE.IcosahedronGeometry(.012,0),i%3?jasmine:leaf);m.name='Altar jasmine and leaves';m.position.set(s.x+Math.cos(a)*s.w*.36,s.y+.03+(i%2)*.01,s.z+Math.sin(a)*s.w*.3);g.add(m);}}
  {const s=spot(0,455,620,1230,1370,.4),bag=new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),new THREE.MeshStandardMaterial({color:'#2c4f8a',roughness:.8}));
    bag.name='Altar blue cloth bundle';bag.position.set(s.x,s.y+s.h*.3,s.z);bag.scale.set(s.w,s.h*.6,s.w*.6);g.add(bag);}
  const frameBack=frameWood;
  // 14.35.26: the dark underside of a stair crosses the niche's upper left,
  // edged with a row of turned wooden beads.
  {const z=altarFront-.06,p0=atZ(240,730,z),p1=atZ(640,130,z),top=atZ(240,-20,z).y,sh=new THREE.Shape();
    sh.moveTo(p0.x,p0.y);sh.lineTo(p1.x,p1.y);sh.lineTo(p1.x,top);sh.lineTo(p0.x,top);sh.closePath();
    const soffit=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}),frameWood);soffit.name='Altar stair underside across the niche';soffit.position.z=z-.05;soffit.castShadow=true;g.add(soffit);
    for(let i=0;i<=26;i++){const t=i/26,bead=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),frameWood);bead.name='Altar stair turned bead edge';bead.position.set(p0.x+(p1.x-p0.x)*t,p0.y+(p1.y-p0.y)*t-.012,z+.01);g.add(bead);}}
  // Fluted pillars frame the niche in 14.35.26; dark panels close its sides.
  const pillarPaint=mat('plaster').clone();pillarPaint.color.set('#8d8b82');
  for(const x of [altarX0-.02,altarX1+.02]){K.column(g,'Altar pale fluted pillar',x,altarFront-.2,shrineFloor,2.34,.13,pillarPaint);
    for(let i=0;i<3;i++)b('Altar pillar carved capital ring',x,2.28+i*.09,altarFront-.2,.36-i*.05,.06,.36-i*.05,pillarPaint);}
  // Repaired family VCD 0:19–0:22: a projecting timber head bears on the
  // two niche pillars behind the doorway, with a thinner raised face strip.
  b('Altar canopy timber head',altarCX,3.48,altarFront-.18,2.28,.18,.39,frameWood);
  b('Altar canopy lower moulding',altarCX,3.39,altarFront-.39,2.13,.055,.07,verandaTimber);
  for(const x of [altarX0-.1,altarX1+.1])b('Altar niche dark side panel',x,2.30,(altarFront+altarBack)/2-.1,.06,2.44,altarBack-altarFront+.2,frameBack);
  // User's note: the God shelf stands inside a small room. Its front wall runs across the God room
  // at the pillar line: turquoise plaster below dark boards either side, and a doorway of three
  // stepped dark timber frames in front of the shelf ('God room, left side' shows it on the right).
  {const z=altarWallZ,top=3.52,band=2.72,d0=altarX0-.14,d1=altarX1+.14;
   for(const [x0,x1] of [[-1.93,d0],[d1,1.93]]){
     b('Altar room front wall turquoise plaster',(x0+x1)/2,(shrineFloor+band)/2,z,x1-x0,band-shrineFloor,.10,verandaAqua);
     b('Altar room front wall dark upper boards',(x0+x1)/2,(band+top)/2,z,x1-x0,top-band,.10,frameWood);
     b('Altar room front wall red skirting',(x0+x1)/2,shrineFloor+.09,z-.056,x1-x0,.18,.012,'red');
   }
   const head=3.16;
   b('Altar room wall above the doorway',(d0+d1)/2,(head+top)/2,z,d1-d0,top-head,.10,frameWood);
   for(let k=0;k<3;k++){
     const inset=k*.075,zz=z-.07+k*.045,h=head-inset-shrineFloor;
     for(const x of [d0+.05+inset,d1-.05-inset])b('Altar room stepped doorway jamb',x,shrineFloor+h/2,zz,.10,h,.06,frameWood);
     b('Altar room stepped doorway lintel',(d0+d1)/2,head-inset-.05,zz,d1-d0-2*inset,.10,.06,frameWood);
   }
   // The rounded edges belong to the existing outer jambs and stop at the
   // stepped foot blocks. Their silhouettes leave the doorway opening clear.
   for(const [x,side] of [[d0+.05,-1],[d1-.05,1]]){
     const face=z-.105;
     for(const delta of [-.028,0,.028]){
       K.cylinder(g,'Altar doorway rounded vertical moulding',x+delta,2.28,face,.012,.012,1.62,verandaTimber,10);
     }
     for(const [height,w] of [[.17,.11],[.21,.10],[.25,.09],[.29,.08],[.33,.07]]){
       b('Altar doorway stepped moulding foot',x,shrineFloor+height,face-.004,w,.028,.038,verandaTimber);
     }
     K.beam(g,'Altar doorway sloped moulding heel',[x,1.42,face],[x+side*.026,1.53,face],.033,verandaTimber,.038);
   }
   // 'house, God room, left side': two old glazed devotional prints, painted soft and dim as they read from the door
   // (not the photograph): a saint in an orange robe before a yellow shrine and a white cow on a blue ground, and a pale blue group scene above.
   const print=(name,x,y,w,h,paint,tilt)=>{
     const c=document.createElement('canvas'),W=c.width=Math.round(w*340),H=c.height=Math.round(h*340),q=c.getContext('2d');
     const blob=(cx,cy,rx,ry,rgb,a)=>{q.save();q.translate(cx*W,cy*H);q.scale(rx*W,ry*H);const gr=q.createRadialGradient(0,0,0,0,0,1);
       gr.addColorStop(0,`rgba(${rgb},${a})`);gr.addColorStop(.55,`rgba(${rgb},${a*.7})`);gr.addColorStop(1,`rgba(${rgb},0)`);q.fillStyle=gr;q.beginPath();q.arc(0,0,1,0,Math.PI*2);q.fill();q.restore();};
     paint(q,W,H,blob);
     // age and glass: a brown veil, darker corners and a faint diagonal sheen
     q.fillStyle='rgba(58,44,28,.22)';q.fillRect(0,0,W,H);
     for(const [cx,cy] of [[0,0],[1,0],[0,1],[1,1]])blob(cx,cy,.55,.55,'24,18,12',.38);
     const sheen=q.createLinearGradient(0,0,W,H);sheen.addColorStop(.25,'rgba(255,255,255,0)');sheen.addColorStop(.42,'rgba(255,255,255,.10)');sheen.addColorStop(.58,'rgba(255,255,255,0)');q.fillStyle=sheen;q.fillRect(0,0,W,H);
     const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
     const frame=b(name+' dark frame',x,y,z-.065,w+.07,h+.07,.03,frameWood);
     const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,roughness:.42}));
     sheet.name=name;sheet.rotation.y=Math.PI;sheet.position.set(x,y,z-.082);g.add(sheet);
     if(tilt&&frame){frame.rotation.x=-tilt;sheet.rotation.x=tilt;}
   };
   print('Altar wall framed saint print',1.53,2.06,.42,.56,(q,W,H,blob)=>{q.fillStyle='#8a8f6a';q.fillRect(0,0,W,H);q.fillStyle='#3d5f98';q.fillRect(W*.07,H*.05,W*.86,H*.90);
     blob(.5,.27,.34,.20,'206,160,70',.95);blob(.5,.33,.20,.12,'196,112,104',.7);blob(.24,.52,.20,.15,'230,226,214',.8);
     blob(.5,.68,.24,.20,'226,188,150',.95);blob(.5,.48,.085,.075,'206,150,116',.95);blob(.5,.86,.34,.09,'198,96,40',.9);blob(.5,.96,.44,.04,'70,96,60',.7);},0);
   print('Altar wall upper framed print',1.50,3.30,.56,.34,(q,W,H,blob)=>{q.fillStyle='#7f9db3';q.fillRect(0,0,W,H);blob(.5,.12,.62,.30,'186,206,220',.7);
     blob(.28,.56,.14,.30,'206,160,150',.85);blob(.50,.54,.13,.33,'60,96,150',.9);blob(.72,.57,.14,.30,'214,190,150',.85);
     blob(.5,.30,.07,.10,'224,196,120',.7);blob(.5,.97,.7,.16,'40,60,92',.7);},.16);
  }
  detail(0,3.38,9.6,3.82,.2,.24,'wood');
  const lampMat=new THREE.MeshStandardMaterial({color:0xffe0a3,emissive:0xffb34a,emissiveIntensity:1.2});
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),lampMat);
  // The bare bulb hangs on the photographed ray, in front of the upper tiers.
  const bulb=atZ(850,160,8.95);
  lamp.position.copy(bulb);lamp.name='Shrine warm bulb';g.add(lamp);
  K.beam(g,'Shrine bulb cord',[bulb.x,bulb.y,bulb.z],[bulb.x,3.57,bulb.z],.018,'black');
  // Repaired family VCD 0:26: the bulb is bright but the warm light on the tiers
  // falls off quickly. Keep the point source at the bulb as the altar deepens.
  const shrineLight=new THREE.PointLight(0xffd4a5,.90,2.8,2);shrineLight.position.set(0,-.035,-.025);lamp.add(shrineLight);
  const shrineRoof=K.hipRoof(g,'Small shrine tiled roof',0,8.0,4.9,4.95,3.64,1.0,'tile',false);
  // IMG_20130720_182845: the entrance end is an open gable, with
  // exposed tile backs above a heavy tie beam and a faded painted plaster band.
  // Keep the rear hip and the dark lining seen from inside the God room.
  const shrineRoofTiles=shrineRoof.children.find(o=>o.name==='Small shrine tiled roof tiles');
  // 14.44.14 / 14.46.10: no tiled skirt runs round the tall walls. The low roof keeps its eaves only over
  // the porch (in front of local z -1.10); behind that it is the room's ceiling, clipped inside the walls.
  const roofPositions=[];
  for(const s of [1,-1]){
    const E=[[s*2.45,0,-2.475],[0,1,-2.475],[0,1,-1.10],[s*2.45,0,-1.10]],Q=[[s*1.94,.208,-1.10],[0,1,-1.10],[0,1,.27],[s*1.811,.261,1.90],[s*1.94,.208,1.90]];
    const tris=[[E[0],E[1],E[2]],[E[0],E[2],E[3]],[Q[0],Q[1],Q[2]],[Q[0],Q[2],Q[3]],[Q[0],Q[3],Q[4]]];
    for(const t of tris)for(const v of s>0?t:[t[0],t[2],t[1]])roofPositions.push(...v);
  }
  for(const v of [[1.811,.261,1.90],[0,1,.27],[-1.811,.261,1.90]])roofPositions.push(...v);
  const openGable=new THREE.BufferGeometry();openGable.setAttribute('position',new THREE.Float32BufferAttribute(roofPositions,3));openGable.computeVertexNormals();K.tileUV(openGable);
  shrineRoofTiles.geometry.dispose();
  shrineRoofTiles.geometry=openGable;
  for(const f of shrineRoof.children.filter(o=>o.name==='Small shrine tiled roof fascia').slice(1)){shrineRoof.remove(f);f.geometry.dispose();}
  for(const side of [-1,1])K.beam(shrineRoof,'Small shrine tiled roof fascia',[side*2.45,3.56,5.525],[side*2.45,3.56,6.9],.15,'wood',.12);
  // The original short hip ridge no longer matches the open front gable.
  const oldRidge=shrineRoof.children.find(o=>o.name==='Small shrine tiled roof ridge');
  if(oldRidge){shrineRoof.remove(oldRidge);oldRidge.geometry.dispose();}
  K.tileRidge(shrineRoof,'Small shrine tiled roof ridge',[0,4.665,5.525],[0,4.665,8.27]);
  const roofLiningMaterial=shrineTimber.clone();roofLiningMaterial.side=THREE.DoubleSide;
  const roofLining=new THREE.Mesh(openGable,roofLiningMaterial);
  roofLining.name='God room dark timber roof lining';roofLining.position.copy(shrineRoofTiles.position);roofLining.position.y-=.055;shrineRoof.add(roofLining);
  const tileBack=new THREE.MeshStandardMaterial({color:'#665044',roughness:1});
  for(const side of [-1,1]){
    K.beam(shrineRoof,'God room entrance gable rafter',[side*2.45,3.54,5.55],[0,4.54,5.55],.16,shrineTimber,.19);
    for(let z=5.72;z<6.90;z+=.43)K.beam(shrineRoof,'God room exposed roof rafter',[side*2.32,3.58,z],[0,4.53,z],.075,shrineTimber,.095);
    for(let x=.18;x<2.3;x+=.27){
      const h=4.575-x/2.45;
      for(let z=5.77;z<6.90;z+=.34){
        const tile=K.box(shrineRoof,'God room visible clay tile underside',side*x,h,z,.255,.035,.325,tileBack);tile.rotation.z=-side*Math.atan(1/2.45);
      }
      K.beam(shrineRoof,'God room slender tile batten',[side*x,h-.035,5.58],[side*x,h-.035,6.91],.027,shrineTimber,.025);
    }
  }
  K.box(shrineRoof,'God room heavy entrance tie beam',0,4.025,6.78,4.15,.25,.31,shrineTimber);
  K.box(shrineRoof,'God room beam worn lower lip',0,3.895,6.60,4.18,.035,.06,verandaTimber);
  const gablePlaster=new THREE.Shape();gablePlaster.moveTo(-1.15,4.15);gablePlaster.lineTo(1.15,4.15);gablePlaster.lineTo(.16,4.55);gablePlaster.lineTo(-.16,4.55);gablePlaster.closePath();
  const gablePanel=new THREE.Mesh(new THREE.ShapeGeometry(gablePlaster),new THREE.MeshStandardMaterial({color:'#c0b9a2',roughness:1,side:THREE.DoubleSide}));gablePanel.name='God room pale gable plaster';gablePanel.position.z=6.62;shrineRoof.add(gablePanel);
  const friezeCanvas=document.createElement('canvas');friezeCanvas.width=1024;friezeCanvas.height=128;
  const fc=friezeCanvas.getContext('2d');fc.fillStyle='#bfb59b';fc.fillRect(0,0,1024,128);fc.strokeStyle='#876553';fc.lineWidth=5;
  fc.beginPath();fc.moveTo(0,14);fc.lineTo(1024,14);fc.moveTo(0,113);fc.lineTo(1024,113);fc.stroke();
  for(let x=0;x<1024;x+=128){fc.beginPath();fc.moveTo(x,64);fc.lineTo(x+64,22);fc.lineTo(x+128,64);fc.lineTo(x+64,106);fc.closePath();fc.stroke();
    fc.fillStyle='#8c6a57';for(let i=0;i<8;i++){fc.save();fc.translate(x+64,64);fc.rotate(i*Math.PI/4);fc.beginPath();fc.ellipse(0,12,4,15,0,0,Math.PI*2);fc.fill();fc.restore();}}
  for(let i=0;i<750;i++){fc.fillStyle=i%2?'#d1c9ae55':'#635e4020';fc.fillRect(i*137%1024,i*37%128,3+i%13,2+i%6);}
  const friezeMap=new THREE.CanvasTexture(friezeCanvas);friezeMap.colorSpace=THREE.SRGBColorSpace;
  const frieze=new THREE.Mesh(new THREE.PlaneGeometry(1.50,.17),new THREE.MeshStandardMaterial({map:friezeMap,roughness:1,side:THREE.DoubleSide}));frieze.name='God room faded floral diamond frieze';frieze.position.set(0,4.24,6.606);shrineRoof.add(frieze);
  const switchPlate=new THREE.MeshStandardMaterial({color:'#ad965b',roughness:.9});
  K.box(g,'God room old entrance switch plate',.76,3.79,6.78,.17,.23,.055,switchPlate);
  K.box(g,'God room old ivory switch',.76,3.80,6.742,.055,.07,.025,'plaster');
  K.beam(g,'God room entrance surface wire',[.76,3.91,6.74],[.76,4.0,6.61],.009,'black');

  // IMG_20130720_182826, user-labelled looking back toward the entry:
  // stained gable plaster, a heavy tie beam and an old suspended tube fitting.
  K.box(entryRoof,'Entrance return heavy weathered tie beam',0,3.54,5.92,4.38,.20,.12,shrineTimber);
  const returnGable=new THREE.Shape();returnGable.moveTo(-2.02,3.65);returnGable.lineTo(2.02,3.65);returnGable.lineTo(.12,4.48);returnGable.lineTo(-.12,4.48);returnGable.closePath();
  const stainCanvas=document.createElement('canvas');stainCanvas.width=512;stainCanvas.height=256;
  const sc=stainCanvas.getContext('2d');sc.fillStyle='#8a7160';sc.fillRect(0,0,512,256);
  let stainSeed=182826;const stainRandom=()=>{stainSeed=(Math.imul(stainSeed,1664525)+1013904223)>>>0;return stainSeed/4294967296;};
  for(let j=0;j<250;j++){
    const x=stainRandom()*512,y=stainRandom()*100,len=30+stainRandom()*170;
    sc.strokeStyle=j%3?'#c1bba360':'#48382e45';sc.lineWidth=1+stainRandom()*4;sc.beginPath();sc.moveTo(x,y);sc.lineTo(x-3+stainRandom()*6,y+len);sc.stroke();
  }
  for(let j=0;j<3500;j++){sc.fillStyle=j%2?'#392e2718':'#cdc7b51c';sc.fillRect(stainRandom()*512,stainRandom()*256,1+stainRandom()*7,1+stainRandom()*5);}
  const stainMap=new THREE.CanvasTexture(stainCanvas);stainMap.colorSpace=THREE.SRGBColorSpace;
  const returnGeom=new THREE.ShapeGeometry(returnGable),ruv=returnGeom.attributes.uv,rp=returnGeom.attributes.position;
  for(let j=0;j<ruv.count;j++)ruv.setXY(j,(rp.getX(j)+2.02)/4.04,(rp.getY(j)-3.65)/.83);
  const stainedPanel=new THREE.Mesh(returnGeom,new THREE.MeshStandardMaterial({map:stainMap,roughness:1,side:THREE.DoubleSide}));stainedPanel.name='Entrance return streaked plaster gable';stainedPanel.position.z=6.006;entryRoof.add(stainedPanel);
  const fittingPaint=new THREE.MeshStandardMaterial({color:'#b6b2a0',roughness:.87});
  const tubeGlass=new THREE.MeshStandardMaterial({color:'#dbded2',roughness:.5});
  // Repaired family VCD 3:35: the tube hangs in front of the tie beam, above
  // the gate grille. Hanging it behind and lower blocks the upper X panels.
  K.box(entryRoof,'Entrance fluorescent metal channel',0,3.46,5.493,1.20,.065,.095,fittingPaint);
  const tube=K.cylinder(entryRoof,'Entrance fluorescent glass tube',0,3.40,5.522,.020,.020,1.14,tubeGlass,20);tube.rotation.z=Math.PI/2;
  for(const x of [-.58,.58])K.box(entryRoof,'Entrance fluorescent end socket',x,3.425,5.522,.038,.098,.055,fittingPaint);
  K.box(entryRoof,'Entrance fluorescent old ballast',-.13,3.48,5.522,.17,.048,.055,shrineTimber);
  for(const x of [-.20,.45])K.beam(entryRoof,'Entrance fluorescent hanging wire',[x,3.54,5.565],[x,3.493,5.493],.005,'black');
  // The mature Tulsi and layered planting beside the stair are visible in courtyard.jpg.
  const helper=new THREE.Object3D();
  {let seed=27092011;
   const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   const x=-4.45,z=8.0;
   const stone=new THREE.MeshStandardMaterial({color:'#5b5347',roughness:.98,bumpMap:mat('stone').map,bumpScale:.018});
   const soil=new THREE.MeshStandardMaterial({color:'#4b3627',roughness:1});
   for(const [size,y,h] of [[.50,.088,.144],[.36,.37,.42],[.48,.637,.114]])
     b('Tulsi dark weathered stone pedestal',x,y,z,size,h,size,stone);
   for(const side of [-1,1]){
     b('Tulsi planter stone rim',x+side*.215,.719,z,.05,.050,.48,stone);
     b('Tulsi planter stone rim',x,.719,z+side*.215,.38,.050,.05,stone);
   }
   for(const [size,bottom,top] of [[.50,.04,.16],[.36,.16,.58],[.48,.58,.72]])
     K.blocker(x,z,size,size,bottom,top);
   b('Tulsi earth in planter',x,.711,z,.38,.030,.38,soil);

   const up=new THREE.Vector3(0,1,0),delta=new THREE.Vector3(),lateral=new THREE.Vector3(),normal=new THREE.Vector3();
   const orientation=new THREE.Matrix4();
   const leaf=new THREE.BufferGeometry();
   leaf.setAttribute('position',new THREE.Float32BufferAttribute([
     0,0,0, -.17,-.022,.26, .17,-.022,.26, -.27,-.063,.55, .27,-.063,.55,
     -.15,-.055,.78, .15,-.055,.78, 0,-.13,1, 0,.049,.25, 0,.045,.55, 0,0,.78
   ],3));
   leaf.setIndex([0,1,8,0,8,2,1,3,9,1,9,8,8,9,4,8,4,2,3,5,10,3,10,9,9,10,6,9,6,4,5,7,10,10,7,6]);
   leaf.computeVertexNormals();
   const leavesMaterial=new THREE.MeshStandardMaterial({roughness:.76,side:THREE.DoubleSide});
   const stemMaterial=new THREE.MeshStandardMaterial({color:'#5f5a42',roughness:.94});
   const stemGeometry=new THREE.CylinderGeometry(.63,1,1,5);
   const vec=(a,y,r)=>new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
   const tulsiLimits={minX:-4.96,maxX:-4.235,minZ:7.43,maxZ:8.52};
   function rootedLeaf(group,base,angle,lift,length,width,limits){
     const direction=vec(angle,lift,1).normalize();
     lateral.crossVectors(up,direction).normalize();
     normal.crossVectors(direction,lateral);
     const vertices=leaf.attributes.position;
     let reach=length;
     for(let i=0;i<vertices.count;i++){
       const across=vertices.getX(i)*width,height=vertices.getY(i),forward=vertices.getZ(i);
       const dx=lateral.x*across+normal.x*height+direction.x*forward;
       const dz=lateral.z*across+normal.z*height+direction.z*forward;
       if(dx!==0)reach=Math.min(reach,((dx<0?limits.minX:limits.maxX)-base.x)/dx);
       if(dz!==0)reach=Math.min(reach,((dz<0?limits.minZ:limits.maxZ)-base.z)/dz);
     }
     if(reach<length*.43)return;
     group.push([base,direction,width*reach,reach]);
   }
   function growSideLeaves(group,a,b,angle,positions,size,width,limits){
     for(const t of positions)for(const side of [-1,1]){
       rootedLeaf(group,a.clone().lerp(b,t),angle+side*(.80+.27*random()),
         .18+random()*.53,size*(.78+random()*.38),width,limits);
     }
   }
   function leafInstances(name,data,palette,castShadow){
     const mesh=new THREE.InstancedMesh(leaf,leavesMaterial,data.length);
     const tints=palette.map(color=>new THREE.Color(color));
     data.forEach(([base,direction,width,len],i)=>{
       normal.crossVectors(direction,lateral.crossVectors(up,direction).normalize());
       helper.position.copy(base);helper.scale.set(width,len,len);
       helper.quaternion.setFromRotationMatrix(orientation.makeBasis(lateral,normal,direction));
       helper.updateMatrix();mesh.setMatrixAt(i,helper.matrix);mesh.setColorAt(i,tints[i%tints.length]);
     });
     mesh.name=name;mesh.castShadow=castShadow;mesh.receiveShadow=true;g.add(mesh);
   }
   function stemInstances(name,data){
     const mesh=new THREE.InstancedMesh(stemGeometry,stemMaterial,data.length);
     data.forEach(([a,b,radius],i)=>{
       delta.subVectors(b,a);helper.position.copy(a).lerp(b,.5);
       helper.scale.set(radius,delta.length()+radius*.45,radius);
       helper.quaternion.setFromUnitVectors(up,delta.normalize());
       helper.updateMatrix();mesh.setMatrixAt(i,helper.matrix);
     });
     mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
   }
   const trunk=[[0,.717,0],[-.025,.86,.009],[-.045,1.00,.017],[-.061,1.15,.029],[-.076,1.28,.035],
     [-.081,1.43,.05],[-.066,1.55,.07],[-.071,1.663,.11]].map(([dx,y,dz])=>new THREE.Vector3(x+dx,y,z+dz));
   const tulsiStems=[],tulsiLeaves=[];
   for(let i=1;i<trunk.length;i++)tulsiStems.push([trunk[i-1],trunk[i],.015-i*.00148]);
   for(const [node,count] of [[1,2],[2,3],[3,3],[4,3],[5,3],[6,3]]){
     const start=trunk[node];
     for(let i=0;i<count;i++){
       const angle=node*2.16+i*Math.PI*2/count+(random()-.5)*.34;
       const spread=(.116+.17*Math.sin(node*Math.PI/7))*(.82+random()*.31);
       const rise=.066+random()*.11;
       const bend=start.clone().add(vec(angle,rise*.42,spread*.58));
       const tip=start.clone().add(vec(angle+.11,rise,spread));
       tip.x=THREE.MathUtils.clamp(tip.x,tulsiLimits.minX+.062,tulsiLimits.maxX-.048);
       tulsiStems.push([start,bend,.0061],[bend,tip,.0037]);
       growSideLeaves(tulsiLeaves,start,bend,angle,[.42,.83],.071,.94,tulsiLimits);
       growSideLeaves(tulsiLeaves,bend,tip,angle+.1,[.29,.65,.91],.074,.96,tulsiLimits);
       for(const sign of [-1,1]){
         const fork=tip.clone().add(vec(angle+sign*.92,.041,.058));
         fork.x=THREE.MathUtils.clamp(fork.x,tulsiLimits.minX+.04,tulsiLimits.maxX-.03);
         tulsiStems.push([tip,fork,.0029]);
         growSideLeaves(tulsiLeaves,tip,fork,angle+sign*.92,[.48,.88],.052,.94,tulsiLimits);
       }
     }
   }
   for(const [offset,slant] of [[-.025,1],[.036,-1]]){
     const base=new THREE.Vector3(x+offset,.717,z+.022*slant);
     const middle=base.clone().add(new THREE.Vector3(-.118,.29,.092*slant));
     const crown=middle.clone().add(new THREE.Vector3(-.049,.30+.08*slant,.084*slant));
     tulsiStems.push([base,middle,.0076],[middle,crown,.0048]);
     for(let i=0;i<5;i++){
       const angle=slant*1.04+i*2.40;
       const start=middle.clone().lerp(crown,(i+.38)/5);
       const tip=start.clone().add(vec(angle,.057+random()*.078,.074+random()*.054));
       tip.x=THREE.MathUtils.clamp(tip.x,tulsiLimits.minX+.041,tulsiLimits.maxX-.041);
       tip.z=THREE.MathUtils.clamp(tip.z,tulsiLimits.minZ+.045,tulsiLimits.maxZ-.045);
       tulsiStems.push([start,tip,.0028]);
       growSideLeaves(tulsiLeaves,start,tip,angle,[.30,.54,.79,.93],.064,.96,tulsiLimits);
     }
   }
   stemInstances('Tulsi dense branching stems',tulsiStems);
   leafInstances('Tulsi paired shaped leaves',tulsiLeaves,['#49652e','#5f7d37','#688742','#466730','#799455'],true);

   // Narrow rooted shrubs and arching leaves are concentrated behind the planter.
   // Keep the stair, rose cloth, and through-route clear at their original positions.
   const bedStems=[],bedLeaves=[];
   for(const [rootX,rootZ,height] of [[-4.90,7.43,.45],[-4.86,8.47,.72],[-4.86,8.96,.91],[-4.96,9.49,.96],[-4.67,9.65,.51]]){
     const root=new THREE.Vector3(rootX,courtSoilY-.002,rootZ);
     const center=root.clone().add(new THREE.Vector3(.055,height*.60,.015));
     const tip=center.clone().add(new THREE.Vector3(.036,height*.40,.021));
     bedStems.push([root,center,.012],[center,tip,.006]);
     for(let k=0;k<7;k++){
       const angle=k*2.39996+rootX;
       const base=k<3?root.clone().lerp(center,.46+k*.17):center.clone().lerp(tip,(k-2)*.20);
       const end=base.clone().add(vec(angle,.085+random()*.14,.11+random()*.055));
       end.x=THREE.MathUtils.clamp(end.x,plantedStrip.minX+.03,plantedStrip.maxX-.048);
       end.z=THREE.MathUtils.clamp(end.z,plantedStrip.minZ+.052,plantedStrip.maxZ-.052);
       bedStems.push([base,end,.0042]);
       growSideLeaves(bedLeaves,base,end,angle,[.35,.65,.95],.117,.94,plantedStrip);
     }
   }
   stemInstances('Rooted courtyard garden stems',bedStems);
   leafInstances('Courtyard leafy wall-side beds',bedLeaves,['#3b5e33','#3d6233','#52743e','#627d48','#486c3a'],true);

   // The broader ribbed leaves rise from the soil in clumps, then arch back down.
   const curving=new THREE.BufferGeometry(),ribbon=[],ribbonI=[];
   const bladeProfile=[[.003,0,0],[.012,.29,.09],[.027,.52,.18],[.104,.73,.28],[.19,.86,.40],
     [.24,.92,.52],[.223,.923,.63],[.166,.84,.75],[.096,.73,.87],[.004,.60,1]];
   for(const [i,[width,y,forward]] of bladeProfile.entries()){
     ribbon.push(-width,y-.015,forward,0,y+.034,forward+.003,width,y-.015,forward);
     if(i<bladeProfile.length-1){const a=i*3,b=a+3;ribbonI.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2);}
   }
   curving.setAttribute('position',new THREE.Float32BufferAttribute(ribbon,3));
   curving.setIndex(ribbonI);curving.computeVertexNormals();
   const leafFans=[];
   for(const [bx,bz,h] of [[-4.92,7.25,.47],[-4.90,7.77,.68],[-4.86,8.61,.79],[-4.87,9.25,.56],[-4.75,9.82,.43]]){
     const limits=plantedStrip;
     for(let i=0;i<10;i++){
       const angle=i*2.39996+bz*.51,dx=Math.sin(angle),dz=Math.cos(angle);
       const size=.10+random()*.15,x=bx+(random()-.5)*.086,z=bz+(random()-.5)*.11;
       const allowed=Math.min(.25+random()*.23,
         ((dx<0?limits.minX:limits.maxX)-x)/dx-size*.25,
         ((dz<0?limits.minZ:limits.maxZ)-z)/dz-size*.25);
       if(allowed>.047)leafFans.push({x,z,angle,length:allowed,size,height:h*(.60+random()*.51)});
     }
   }
   const fans=new THREE.InstancedMesh(curving,leavesMaterial,leafFans.length);
   const fanTints=['#64864d','#709453','#517745','#789657','#5b8048'].map(color=>new THREE.Color(color));
   leafFans.forEach((p,i)=>{
     helper.position.set(p.x,courtSoilY-.004,p.z);helper.scale.set(p.size,p.height,p.length);
     helper.rotation.set(0,p.angle,0);helper.updateMatrix();fans.setMatrixAt(i,helper.matrix);
     fans.setColorAt(i,fanTints[i%fanTints.length]);
   });
   fans.name='Courtyard rooted arching broad leaves';fans.castShadow=true;fans.receiveShadow=true;g.add(fans);

   // Small leaf clusters are rooted in the same soil, with gaps along the walking strips.
   const low=[],covered=(x,z,r)=>[[x,z],[x-r,z],[x+r,z],[x,z-r],[x,z+r]]
     .every(([px,pz])=>courtGrowth(px,pz)>.23);
   for(let i=0;i<9050;i++){
     const x=-8.13+random()*15.05,z=6.51+random()*7.70;
     const size=.42+random()*.61,mass=courtGrowth(x,z);
     if(mass*.72<random()||!covered(x,z,.105*size)||Math.hypot(x+4.45,z-8)<.31+size*.10)continue;
     if((z>12.4&&z<12.984&&x> -3.30&&x<-.71)||Math.hypot(x+2.75,z-13.3)<.435)continue;
     if(Math.abs(x-3.25)<.059&&z>8.60&&z<12.56)continue;
     low.push([x,z,size,.052+random()*.089,random()*Math.PI*2]);
   }
   // Long and short blades arch outward from a shaded root. A midrib
   // splits each blade into angled faces so the light catches the tips.
   const blades=[],tris=[],tints=[];
   for(let i=0;i<6;i++){
     const a=i*2.39996,dx=Math.sin(a),dz=Math.cos(a),n=blades.length/3;
     const length=.098+.019*(i%3),height=.41+.125*(i%4),width=i%2?.013:.031;
     const node=(u,h,w,light)=>{
       blades.push(length*u*dx+width*w*dz,height*h,length*u*dz-width*w*dx);
       tints.push(light,light,light);
     };
     node(0,0,0,.26);node(.52,.8,-1,.68);node(.5,.96,0,.89);node(.49,.79,1,.64);
     node(1,i%2?1.14:.68,0,1);
     tris.push(n,n+1,n+2,n,n+2,n+3,n+1,n+4,n+2,n+2,n+4,n+3);
   }
   const cover=new THREE.BufferGeometry();
   cover.setAttribute('position',new THREE.Float32BufferAttribute(blades,3));cover.setIndex(tris);cover.computeVertexNormals();
   cover.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
   const lowLeaf=leavesMaterial.clone();lowLeaf.vertexColors=true;
   const lowPlants=new THREE.InstancedMesh(cover,lowLeaf,low.length);
   const groundTints=['#598143','#739141','#496d35','#668c37','#456923'].map(color=>new THREE.Color(color));
   low.forEach(([x,z,size,height,angle],i)=>{
     helper.position.set(x,courtSoilY-.002,z);helper.scale.set(size,height*size,size);
     helper.rotation.set(0,angle,0);helper.updateMatrix();
     lowPlants.setMatrixAt(i,helper.matrix);lowPlants.setColorAt(i,groundTints[i%groundTints.length]);
   });
   lowPlants.name='Courtyard wall-edge and ground foliage';lowPlants.receiveShadow=true;g.add(lowPlants);
  }
  // 14.48.31 and 14.52.16 resolve the stair's direction: it runs along
  // the Tulsi side of the shrine, rising toward the upper front range.
  // 14.52.16 / 14.46.10 / 14.48.31: the stair stands only about two metres from the God room's plinth
  // (the strip was 3.4 m): the whole flight is 1.1 m nearer the shrine.
  const courtStairX=-5.65,courtStairFront=6.55,courtStairBack=12.10;
  const courtStairStone=mat('plaster').clone();courtStairStone.color.set('#807e70');
  const courtStairWall=mat('plaster').clone();courtStairWall.color.set('#858779');
  // 14.46.21: uneven moss and washed lime patches on the stair cheeks.
  const mossCanvas=document.createElement('canvas');mossCanvas.width=512;mossCanvas.height=128;
  const mossPaint=mossCanvas.getContext('2d'),mossImage=mossPaint.getImageData(0,0,512,128);
  const mossHash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
  const mossNoise=(x,y)=>{
    const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
    const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
    return (mossHash(ix,iy)*(1-sx)+mossHash(ix+1,iy)*sx)*(1-sy)+(mossHash(ix,iy+1)*(1-sx)+mossHash(ix+1,iy+1)*sx)*sy;
  };
  for(let y=0;y<128;y++)for(let x=0;x<512;x++){
    const broad=mossNoise(x/24,y/18),grain=mossHash(x,y),streak=mossNoise(x/4,y/80);
    const lime=Math.max(0,(broad-.56)*2.0),brightness=grain*23+streak*13;
    const i=(y*512+x)*4;
    mossImage.data[i]=48+brightness+lime*57;
    mossImage.data[i+1]=56+brightness+lime*60;
    mossImage.data[i+2]=35+brightness+lime*52;
    mossImage.data[i+3]=255;
  }
  mossPaint.putImageData(mossImage,0,0);
  const mossMap=new THREE.CanvasTexture(mossCanvas);mossMap.colorSpace=THREE.SRGBColorSpace;
  const stairMoss=new THREE.MeshStandardMaterial({map:mossMap,roughness:.98});
  const fadedCoping=mat('plaster').clone();fadedCoping.color.set('#b1827d');fadedCoping.roughness=.94;

  for(let i=0;i<24;i++){
    const z=courtStairBack-(i+.5)*(courtStairBack-courtStairFront)/24;
    const top=F+(i+1)*(U-F)/24;
    b('Courtyard exposed masonry stair tread',courtStairX,top-.075,z,.88,.15,(courtStairBack-courtStairFront)/24+.012,courtStairStone);
  }
  K.ramp(courtStairX,(courtStairFront+courtStairBack)/2,.88,courtStairBack-courtStairFront,'-z',F,U);
  K.beam(g,'Courtyard stair sloping underside',[courtStairX,F-.13,courtStairBack],[courtStairX,U-.13,courtStairFront],.89,courtStairWall,.18);
  for(const x of [courtStairX-.51,courtStairX+.51]){
    const cheek=new THREE.Shape();cheek.moveTo(courtStairFront,U-.16);cheek.lineTo(courtStairBack,F-.16);
    cheek.lineTo(courtStairBack,F+.73);cheek.lineTo(courtStairFront,U+.73);cheek.closePath();
    const cheekGeometry=new THREE.ExtrudeGeometry(cheek,{depth:.14,bevelEnabled:false});
    const cp=cheekGeometry.attributes.position,cu=cheekGeometry.attributes.uv;
    for(let i=0;i<cp.count;i++){
      const t=(cp.getX(i)-courtStairFront)/(courtStairBack-courtStairFront);
      const bottom=U-.16+(F-U)*t;cu.setXY(i,t,(cp.getY(i)-bottom)/.89);
    }
    const panel=new THREE.Mesh(cheekGeometry,stairMoss);
    panel.name='Courtyard stair continuous sloping parapet';panel.rotation.y=-Math.PI/2;panel.position.x=x+.07;panel.castShadow=true;panel.receiveShadow=true;g.add(panel);
    K.beam(g,'Courtyard stair red coping',[x,F+.74,courtStairBack],[x,U+.74,courtStairFront],.18,fadedCoping,.065);
    for(let i=0;i<24;i++){
      const z=courtStairBack-(i+.5)*(courtStairBack-courtStairFront)/24;
      const y=F+(i+.5)*(U-F)/24;
      K.blocker(x,z,.14,(courtStairBack-courtStairFront)/24,y-.17,y+.78);
    }
  }
  // 4:20–4:25: loose sticks and a faded pink cloth below the lower flight.
  // Its near-level top edge crosses the incline of the masonry behind it.
  {const x=courtStairX+.70,z0=10.03,span=1.16;
   for(let i=0;i<17;i++){
     const z=z0-.06+i*.083,wave=Math.sin(i*2.31);
     K.beam(g,'Brush beside the courtyard stair',[x+.45+.09*wave,.045,z+.23],
       [x+.05+.035*Math.cos(i),.90+.11*wave,z-.17-.15*Math.sin(i*.84)],.011+(i%3)*.003,verandaTimber);
   }
   const textile=new THREE.PlaneGeometry(1,1,24,18),p=textile.attributes.position;
   for(let i=0;i<p.count;i++){
     const u=p.getX(i)+.5,v=p.getY(i)+.5;
     p.setXYZ(i,x+.064+.38*(1-v)+.028*Math.sin(u*28+2*v),
       .18+v*(.93+.07*u)+.026*Math.sin(9*u)*(1-v),z0+u*span+.045*(1-v));
   }
   textile.computeVertexNormals();
   const print=paintedMap(256,(c,s)=>{
     c.fillStyle='#a54d63';c.fillRect(0,0,s,s);
     for(let y=10;y<s;y+=26)for(let x=8;x<s;x+=28){
       const a=x+((y-10)/26%2)*11;
       for(let k=0;k<4;k++){const t=k*Math.PI/2;c.fillStyle='#be7482';c.beginPath();c.ellipse(a+3*Math.cos(t),y+3*Math.sin(t),3.5,1.6,t,0,7);c.fill();}
     }
   },1);
   const cloth=new THREE.Mesh(textile,new THREE.MeshStandardMaterial({map:print,side:THREE.DoubleSide,roughness:1}));
   cloth.name='Rose cloth at the courtyard stair foot';cloth.castShadow=cloth.receiveShadow=true;g.add(cloth);
  }
  // The white wall below the flight encloses the room beside the planted strip.
  const underStair=new THREE.Shape();underStair.moveTo(courtStairFront,F);
  underStair.lineTo(courtStairBack,F);underStair.lineTo(courtStairFront,U-.18);underStair.closePath();
  const underWall=new THREE.Mesh(new THREE.ExtrudeGeometry(underStair,{depth:.14,bevelEnabled:false}),mat('plaster'));
  underWall.name='White room wall beneath courtyard stair';underWall.rotation.y=-Math.PI/2;underWall.position.x=courtStairX+.51;underWall.receiveShadow=true;g.add(underWall);
  for(let i=0;i<24;i++){
    const z=courtStairBack-(i+.5)*(courtStairBack-courtStairFront)/24;
    K.blocker(courtStairX+.44,z,.14,(courtStairBack-courtStairFront)/24,F,F+(i+.5)*(U-F)/24);
  }
  // 14.52.16 / courtyard.jpg: the white wall under the flight has a two-tier casement in a pale frame,
  // its upper leaves standing open into the strip (just past the lean-to's eave).
  {const frame=new THREE.MeshStandardMaterial({color:'#c9c3ae',roughness:.9}),glass=new THREE.MeshStandardMaterial({color:'#2a2f2c',roughness:.5});
   const wx=courtStairX+.51,z0=7.5,z1=8.2,y0=1.3,y1=2.6,zm=(z0+z1)/2,ym=(y0+y1)/2;
   b('Under-stair casement dark glazing',wx+.006,ym,zm,.012,y1-y0,z1-z0,glass);
   for(const y of [y0+.03,ym,y1-.03])b('Under-stair casement pale rail',wx+.02,y,zm,.04,.06,z1-z0,frame);
   for(const z of [z0+.03,zm,z1-.03])b('Under-stair casement pale stile',wx+.02,ym,z,.04,y1-y0,.06,frame);
   for(const s of [-1,1]){const pz=s<0?z0+.06:z1-.06,a=.96; // open about 55 degrees
     const leaf=b('Under-stair casement open upper leaf',wx+.04+.16*Math.sin(a),(ym+y1)/2,pz-s*.16*Math.cos(a),.32,(y1-ym)-.06,.025,frame);leaf.rotation.y=s*(Math.PI/2-a);
     const pane=b('Under-stair casement open leaf glass',wx+.04+.16*Math.sin(a),(ym+y1)/2,pz-s*.16*Math.cos(a),.22,(y1-ym)-.16,.03,glass);pane.rotation.y=s*(Math.PI/2-a);}}
  floor('Courtyard stair foot step',courtStairX,12.35,.88,.5,.21,'paleStone',.16);
  floor('Courtyard stair upper return landing',courtStairX,6.18,.88,.80,U+.003,'paleStone',.18);
  // Loose corrugated sheet rests against the shrine plinth, below the stair view.
  // 14.52.16: real roofing iron (76 mm pitch, about 2 cm deep), weathered grey (about #565954, 0.46 of the white wall beside it);
  // at a 184 mm pitch and 7 cm deep it stood in the grass as a brown saw-tooth.
  function looseSheet(width,height,horizontal,metal,seed){
    const profile=horizontal?height:width,segments=Math.ceil(profile/.076*7);
    const geo=new THREE.PlaneGeometry(width,height,horizontal?2:segments,horizontal?segments:2);
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){
      const across=horizontal?p.getY(i):p.getX(i);
      p.setZ(i,.010*Math.cos(across*Math.PI/.038));
      if(horizontal)uv.setXY(i,uv.getY(i),uv.getX(i));
    }
    geo.computeVertexNormals();
    // Mottled iron with streaking along the flutes. Dirt collects in
    // the channels, still visible when the court is in shade.
    const map=K.weatheredMap(seed,(u,v,n,g)=>{
      const ridge=.5+.5*Math.cos((u-.5)*profile*Math.PI/.038);
      const rust=courtSmooth(n(16,7)*.58+n(53,29)*.33+g*.26,.28,.65);
      const grain=7*n(149,11)+9*n(37,21)+6*g;
      const value=.72+.28*ridge;
      return metal.map((c,i)=>THREE.MathUtils.lerp(c,[129,66,41][i],rust)*value+grain);
    },512,256);
    return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map,roughness:.83,side:THREE.DoubleSide}));
  }
  const rustySheet=looseSheet(2.05,1.04,true,[120,120,114],145216);
  rustySheet.name='Corrugated sheet leaning against courtyard shrine base';
  // Foot on the soil, top edge on the plinth ledge (x -2.61, y 1.02). The old rotation turned it in its own plane instead:
  // a diamond standing 0.3 m clear of the plinth with one corner 0.6 m under the ground and another 1.46 m up.
  rustySheet.rotation.order='ZYX';rustySheet.rotation.set(0,-Math.PI/2,-.34);rustySheet.position.set(-2.784,.523,8.65);rustySheet.castShadow=rustySheet.receiveShadow=true;g.add(rustySheet);
  // 14.48.31 / 14.46.10 (west) and 14.44.14 / 14.44.09 (east): rusty corrugated-iron lean-to roofs
  // cover the court's two front pockets, from under the upper floor down to a low eave, so the front
  // range behind them reads dark. Sizes from the photographs; the framing under them is not visible.
  {const rust=new THREE.MeshStandardMaterial({color:'#74524a',roughness:1});
   const zinc=new THREE.MeshStandardMaterial({color:'#96928a',roughness:.88});
   const clockCanopyMaterials=[rust,rust,rust,rust,rust,zinc];
   for(const [x0,x1,z0,z1,y0,y1] of [[-5.05,-2.35,5.95,7.45,3.10,2.25],[2.35,7.25,5.95,7.75,3.65,3.05]]){
     const east=x0>0;
     const w=x1-x0,run=z1-z0,drop=y0-y1,len=Math.hypot(run,drop),thickness=.004;
     // A closed sheet keeps the rusty top and exposed zinc underside distinct through export.
     const geo=new THREE.BoxGeometry(w,len,thickness,Math.round(w/.0225),1,1),gp=geo.attributes.position;
     for(let i=0;i<gp.count;i++){
       const ripple=(east?.013:.03)*Math.cos(gp.getX(i)*Math.PI/.045);
       gp.setZ(i,gp.getZ(i)+ripple-thickness/2);
     }
     geo.computeVertexNormals();
     const sheet=new THREE.Mesh(geo,east?clockCanopyMaterials:rust);
     sheet.name='Courtyard rusty corrugated lean-to roof';
     sheet.rotation.x=-Math.PI/2+Math.atan2(drop,run);sheet.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
     sheet.castShadow=sheet.receiveShadow=true;g.add(sheet);K.roofs.push(sheet);

     const eaveZ=z1-.06,wallZ=z0+.04;
     const timberHeight=z=>y0-(z-z0)*drop/run-.048;
     const eaveY=timberHeight(eaveZ),wallY=timberHeight(wallZ);
     K.beam(g,'Courtyard lean-to eave timber',[x0,eaveY,eaveZ],[x1,eaveY,eaveZ],.07,shrineTimber,.09);
     K.beam(g,'Courtyard lean-to wall timber',[x0,wallY,wallZ],[x1,wallY,wallZ],.07,shrineTimber,.09);
     for(const x of [x0+.12,x1-.12]){
       const foot=east&&x<3?1.008:F; // on the shrine ledge or the veranda plinth
       K.beam(g,'Courtyard lean-to slender prop',[x,foot,eaveZ],[x,eaveY-.033,eaveZ],.05,shrineTimber);
     }
   }}
  // VCD 4:34: the laundry crosses the shaded hall mouth. The middle is
  // open below the line. The side screens and both veranda aisles are clear.
  {const lineZ=6.15,x0=2.65,x1=6.98,cordY=x=>2.29-.13*Math.sin(Math.PI*(x-x0)/(x1-x0));
   const cord=new THREE.MeshStandardMaterial({color:'#695c47',roughness:1});
   for(const x of [x0,x1])
     K.beam(g,'Court laundry tie to canopy beam',[x,3.58,5.99],[x,cordY(x),lineZ],.012,cord);
   for(let i=0;i<10;i++){
     const a=x0+(x1-x0)*i/10,b=x0+(x1-x0)*(i+1)/10;
     K.beam(g,'Court laundry line',[a,cordY(a),lineZ],[b,cordY(b),lineZ],.013,cord);
   }
   const cotton=paintedMap(128,(c,n)=>{
     c.fillStyle='#e5e1d9';c.fillRect(0,0,n,n);
     for(let i=0;i<n;i+=3){c.fillStyle='#77736c20';c.fillRect(i,0,1,n);c.fillRect(0,i,n,1);}
     c.fillStyle='#716b662d';c.fillRect(0,6,n,2);c.fillRect(0,n-8,n,2);
   },1);
   for(const [x,w,h,color] of [[2.98,.40,.64,0xb7beb0],[3.56,.58,.95,0xacc0aa],
     [4.12,.31,.54,0xd0caba],[5.77,.51,.48,0xaaa6a9],[6.42,.63,.46,0xd1ccbf]]){
     const geo=new THREE.PlaneGeometry(w,h,16,8),p=geo.attributes.position;
     for(let i=0;i<p.count;i++){
       const u=geo.attributes.uv.getX(i),drop=1-geo.attributes.uv.getY(i),px=x+p.getX(i);
       const fold=Math.sin(15*u+2*drop+x)+.36*Math.sin(26*u-3*drop);
       p.setXYZ(i,px+drop*(.09*Math.sin(2*x)+.03*Math.cos(5*u)),
         cordY(px)-h*drop+drop*(.10*(u-.5)*Math.cos(x)+.022*fold),
         lineZ+.078*drop*fold+.035*drop*drop);
     }
     geo.computeVertexNormals();
     const cloth=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,map:cotton,roughness:1,side:THREE.DoubleSide}));
     cloth.name='Cloth across courtyard hall opening';cloth.castShadow=cloth.receiveShadow=true;g.add(cloth);
   }}
  // 14.48.07: a long rust-red corrugated sheet leans on the God room's rear plinth, running past its
  // stair-side corner, with the stone basin at its foot. (Final coordinates: the rear ledge edge is z 12.455.)
  {const rearSheet=looseSheet(2.4,.99,false,[152,94,76],144807);
   rearSheet.name='Corrugated sheet leaning against shrine rear plinth';rearSheet.rotation.set(-.45,0,0);rearSheet.position.set(-2.0,.485,12.675);
   rearSheet.castShadow=rearSheet.receiveShadow=true;g.add(rearSheet);}
  // 14.48.07 / 14.48.11 / 14.48.31: in the rear strip by the God room's stair-side rear corner, at the foot of that sheet, a thick hollow stone basin with rainwater and a handled roller.
  const bowlStone=roughSupport.clone();bowlStone.color.set('#acaeac');bowlStone.flatShading=false;
  bowlStone.roughness=.73;
  const bowlProfile=[[0,0],[.25,0],[.29,.035],[.325,.12],[.34,.27],[.337,.305],
    [.315,.32],[.284,.302],[.277,.25],[.251,.09],[.20,.065],[0,.065]];
  const grindingBowl=new THREE.Mesh(new THREE.LatheGeometry(bowlProfile.map(([r,y])=>new THREE.Vector2(r,y)),36),bowlStone);
  grindingBowl.name='Courtyard hollow stone grinding bowl';grindingBowl.position.set(-2.75,.035,13.3);grindingBowl.castShadow=grindingBowl.receiveShadow=true;g.add(grindingBowl);
  K.blocker(-2.75,13.3,.68,.68,courtSoilY,.355);
  // A slight meniscus and the last small ripples break the reflection
  // where the water meets the stones.
  const waterSurface=new THREE.RingGeometry(.00001,.284,48,22),flat=waterSurface.attributes.position;
  for(let i=0;i<flat.count;i++){
    const x=flat.getX(i),z=-flat.getY(i),r=Math.hypot(x,z);
    const ripple=.00021*Math.sin(142*Math.hypot(x+.17,z-.21))+.00018*Math.cos((x+z)*123);
    flat.setZ(i,ripple+.004*courtSmooth(r,.259,.284));
  }
  waterSurface.computeVertexNormals();
  const bowlWater=new THREE.Mesh(waterSurface,new THREE.MeshStandardMaterial({color:'#534f3a',roughness:.13}));
  bowlWater.name='Courtyard grinding bowl standing water';bowlWater.material.userData.reflectSky=true;bowlWater.rotation.x=-Math.PI/2;bowlWater.position.set(-2.75,.313,13.3);g.add(bowlWater);
  // 14.48.07. A rounded cylindrical roller, half submerged, with the
  // short handle propped across the rim and a smaller pierced stone.
  const rollerStone=bowlStone.clone();rollerStone.color.set('#f0eeeb');rollerStone.roughness=.42;
  const rollerAxis=new THREE.Vector3(-.665,.40,.656).normalize();
  const rollerProfile=[[0,-.191],[.056,-.186],[.093,-.162],[.113,-.113],[.115,.073],[.108,.139],[.08,.18],[.032,.184],[0,.182]];
  const handStone=new THREE.Mesh(new THREE.LatheGeometry(rollerProfile.map(([r,y])=>new THREE.Vector2(r,y)),22),rollerStone);
  handStone.name='Courtyard elongated grinding roller';handStone.position.set(-2.75,.249,13.3);
  handStone.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),rollerAxis);
  handStone.castShadow=handStone.receiveShadow=true;g.add(handStone);
  const handle=K.cylinder(g,'Courtyard grinding roller wooden handle',0,0,0,.027,.022,.182,verandaTimber);
  handle.position.copy(handStone.position).addScaledVector(rollerAxis,.258);
  handle.quaternion.copy(handStone.quaternion);
  const stoneProfile=[[0,.104],[.039,.105],[.051,.124],[.058,.246],[.053,.318],[.034,.349],[.013,.359],[.009,.354],[.008,.29],[0,.29]];
  const smallStone=new THREE.Mesh(new THREE.LatheGeometry(stoneProfile.map(([r,y])=>new THREE.Vector2(r,y)),16),mat('stone'));
  smallStone.name='Courtyard bowl small dark rounded stone';smallStone.position.set(-2.605,0,13.419);smallStone.castShadow=true;g.add(smallStone);


  // Upper front range with airy perforated pink balcony.
  // User: the upstairs floor stops short of the God room, leaving a double-height space in
  // front of and above it (IMG_20130720_182845 looks up past a heavy beam to the roof).
  floor('Upper storey rear floor',0,2.9,23.75,2.2,U,'red',.22);
  for(const side of [-1,1])floor('Upper storey rear floor',side*7.2375,5.0,9.275,2.0,U,'red',.22);
  b('God room void heavy timber wall beam',0,U-.2,5.86,5.3,.4,.3,verandaTimber);
  b('God room void edge timber beam',0,U-.173,4.0,5.3,.334,.22,verandaTimber);
  for(const side of [-1,1])b('God room void side timber beam',side*2.6,U-.173,4.93,.22,.334,1.86,verandaTimber);
  b('Upstairs void guard rail',0,U+.9,4.06,5.2,.07,.07,verandaTimber);
  for(let x=-2.5;x<=2.51;x+=.625)b('Upstairs void guard rail post',x,U+.45,4.06,.06,.9,.06,verandaTimber);
  floor('Upper balcony floor',1.8625,.9,20.025,1.8,U,'red',.22);
  floor('Upper stair landing',10.2,6.37,3.5,1.28,U+.003,'paleStone',.18);
  const facadeWhite=mat('plaster').clone();facadeWhite.color.setRGB(1.15,1.20,1.21);
  const facadeDark=new THREE.MeshStandardMaterial({color:'#343536',roughness:1});
  wallX('Upper room front wall',-11.85,11.85,1.75,U,2.83,[{c:-7.55,w:1.6,top:2.38},{c:-2.65,w:.95,bottom:.92,top:2.05},{c:2.5,w:.95,bottom:.92,top:2.05},{c:7.15,w:1.6,top:2.38}],facadeWhite);
  for(const x of [-7.55,7.15])doorX(x,1.75,1.6,U,2.38,1);
  for(const x of [-2.65,2.5]){
    b('Upper front small dark window',x,U+1.49,1.71,.95,1.13,.08,'wood');
    for(const dx of [-.50,.50])detail(x+dx,U+1.49,1.64,.07,1.26,.09,verandaTimber);
    for(const y of [U+.88,U+2.1])detail(x,y,1.64,1.07,.065,.09,verandaTimber);
  }
  // 14.44.14 / 14.44.48 / 14.48.31: seen from the court this wall is plain white down to a dark damp
  // strip at its foot, with no red band; the red slab edge under it is plastered over.
  skirting=false;
  wallX('Upper courtyard wall',-11.85,11.85,5.86,U,2.83,[{c:-5.65,w:.95,top:2.5},{c:-1.6,w:.86,bottom:.60,top:2.25},{c:3.6,w:.86,bottom:1.05,top:2.25},{c:10.2,w:1.7,top:2.5}],'plaster');
  skirting=true;
  detail(0,U+.10,5.99,23.7,.20,.012,facadeDark);
  for(const side of [-1,1])b('Upper floor court edge plaster',side*7.2375,U-.11,6.008,9.275,.22,.012,'plaster');
  doorX(10.2,5.86,1.7,U,2.5,-1);
  doorX(-5.65,5.86,.95,U,2.5,-1);
  // 14.44.14/48: tall narrow courtyard-facing timber window. The upper
  // half is shuttered; six bars cross the dark lower opening, facing +Z.
  const courtWindowWood=verandaTimber.clone();courtWindowWood.color.setRGB(1.25,1.13,1.04);
  // The darkness behind the bars is a one-sided plane facing the court: as a box it was a black slab in the window from inside the upper room.
  const windowDark=(name,x,y,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat('black'));m.name=name;m.position.set(x,y,5.9125);g.add(m);};
  windowDark('Upper courtyard window dark recessed interior',-1.6,U+1.425,.85,1.65);
  for(const x of [-2.075,-1.125])b('Upper courtyard tall wooden window jamb',x,U+1.425,6.015,.10,1.82,.12,courtWindowWood);
  for(const y of [U+.555,U+2.295])b('Upper courtyard wooden window sill and head',-1.6,y,6.025,1.05,.095,.15,courtWindowWood);
  b('Upper courtyard window middle rail',-1.6,U+1.42,6.04,.90,.075,.095,courtWindowWood);
  for(let j=0;j<6;j++){
    const x=-1.969+j*.146;
    b('Upper courtyard closed upper shutter board',x,U+1.855,5.988,.14,.78,.055,courtWindowWood);
    b('Upper courtyard lower window iron bar',x,U+.98,6.035,.020,.76,.030,'metal');
  }
  // 14.44.14: the same kind of timber window, smaller, shows right of the God room's eave (it was a wide pale grille).
  {const cx=3.6,y0=U+1.05,y1=U+2.25,ym=(y0+y1)/2,hh=y1-y0;
   windowDark('Upper courtyard east window dark recessed interior',cx,ym,.85,hh);
   for(const x of [cx-.475,cx+.475])b('Upper courtyard east window jamb',x,ym,6.015,.10,hh+.17,.12,courtWindowWood);
   for(const y of [y0-.045,y1+.045])b('Upper courtyard east window sill and head',cx,y,6.025,1.05,.095,.15,courtWindowWood);
   b('Upper courtyard east window middle rail',cx,y0+hh*.55,6.04,.90,.075,.095,courtWindowWood);
   for(let j=0;j<6;j++){const x=cx-.369+j*.146;
     b('Upper courtyard east window shutter board',x,y0+hh*.775,5.988,.14,hh*.45-.04,.055,courtWindowWood);
     b('Upper courtyard east window iron bar',x,y0+hh*.275,6.035,.020,hh*.55,.030,'metal');}}
  // Faint rain marks below the sill stay on the plaster surface.
  for(let j=0;j<8;j++)detail(-2.0+j*.112,U+.39+(j%3)*.018,5.988,.009,.22-(j%3)*.025,.005,'stone');

  wallZ('Upper west gable',-11.85,0,5.86,U,2.83,[],'plaster');
  wallZ('Upper east end wall',11.85,0,5.86,U,2.83,[{c:1.5,w:.72,bottom:.80,top:2.30},{c:4.18,w:.72,bottom:.80,top:2.30}],'plaster');
  // 14.59.36, from the temple: two tall narrow barred windows in this end wall.
  for(const z of [1.5,4.18]){
    b('Temple-facing upper window dark reveal',11.997,5.40,z,.025,1.50,.72,'wood');
    for(const dz of [-.43,.43])detail(12.025,5.40,z+dz,.10,1.70,.10,'wood');
    for(const y of [4.59,5.40,6.21])detail(12.025,y,z,.10,.10,.94,'wood');
    for(let dz=-.27;dz<=.28;dz+=.09)detail(12.07,5.40,z+dz,.045,1.48,.025,'wood');
  }
  // Approximate sparse room divisions retain a continuous passage at the back.
  for(const x of [-4.9,.15,5.3])wallZ('Upper room partition',x,1.75,5.78,U,2.75,[{c:4.6,w:1.55,top:2.4}],'plaster',.18);
  for(const x of [-7.2,-2.2,3.0,7.6])b('Upper limewashed column',x,5.30,.26,.38,2.9,.38,facadeWhite,true);
  b('Front upper dark timber eaves beam',0,6.58,.30,24.1,.30,.36,verandaTimber);
  const panel=new THREE.Shape();const pw=15.0,ph=.94;
  panel.moveTo(0,0);panel.lineTo(pw,0);panel.lineTo(pw,ph);panel.lineTo(0,ph);panel.closePath();
  for(let row=0;row<4;row++)for(let x=.16+(row%2)*.17;x<pw-.24;x+=.34){
    const y=.09+row*.212,hole=new THREE.Path();
    hole.moveTo(x,y);hole.lineTo(x,y+.15);hole.lineTo(x+.15,y+.15);hole.lineTo(x+.15,y);hole.closePath();panel.holes.push(hole);
  }
  const lattice=new THREE.Mesh(new THREE.ExtrudeGeometry(panel,{depth:.17,bevelEnabled:false}),mat('pink'));
  lattice.position.set(-7.2,U+.07,.22);lattice.name='Pink perforated masonry balcony';lattice.castShadow=true;lattice.receiveShadow=true;g.add(lattice);
  K.blocker(.3,.30,15,.19,U,U+1.03);
  detail(.3,U+1.03,.30,15.1,.095,.25,'pink');
  // Solid end balcony bays match the enclosure adjoining the facade stair.
  wallX('Lake-view left enclosed balcony bay',7.8,11.85,.3,U,2.83,[{c:10.2,w:.83,bottom:.68,top:2.21}],facadeWhite);
  grilleX(10.2,.15,.83,U+.68,1.53,facadeWhite,'black','wood'); // 15.23.35 / house-front.jpg: an unpainted timber window, dark inside
  b('Upper enclosed bay dark lower band',9.825,U+.33,.148,4.05,.66,.035,facadeDark); // house-front-left.jpg: the black band reaches the sill
  b('Upper stair-side wall dark lower band',-10.0,U+.20,1.605,3.65,.42,.035,facadeDark);
  b('Lake-view right stair enclosure',-7.7,U+.70,.3,1,1.4,.24,'aqua',true);

  // Photo facade: stair crosses the front-right wing behind stepped aqua masonry.
  floor('Front stair lower landing',-13.30,.95,1.1,1.75,F,'paleStone');
  floor('Front stair approach step',-14.05,.95,.5,1.75,.20,'paleStone');
  for(let i=0;i<22;i++){
    const x=-12.95+(i+.5)*4.8/22,y=F+(i+1)*(U-F)/22;
    // Overlap each riser slightly; the old .14 m slab left daylight between steps.
    const thickness=(U-F)/22+.02;
    b('Front-right masonry stair tread',x,y-thickness/2,.95,4.8/22+.015,thickness,1.65,'paleStone');
  }
  for(let i=0;i<6;i++){
    const x=-12.95+(i+.5)*.8,top=F+(i+1)*(U-F)/6+.9;
    for(const z of [.06,1.84])b('Front stair stepped turquoise parapet',x,(F+top)/2,z,.807,top-F,.17,'aqua',true);
  }
  K.column(g,'Front stair exposed timber support',-10.55,-.50,F,2.62,.16,verandaTimber);
  b('Front stair low horizontal timber beam',-10.6,3.12,-.50,5.55,.19,.29,verandaTimber);
  K.ramp(-10.55,.95,4.8,1.65,'x',F,U);
  floor('Front stair upper landing',-7.93,.95,.46,1.65,U+.003,'red');
  // Landing edge leaves the back-wall door and stair opening unobstructed.
  fenceX(8.48,9.22,6.96,U,.95);
  fenceX(11.28,11.92,6.96,U,.95);
  fenceZ(11.93,5.9,6.95,U,.95);

  // Three roof levels preserve the open courtyard and the uncovered stair.
  // 15.23.35: the eave hangs low over the upper balcony (about 1.25 m of opening above the
  // lattice) and the roof above it rises about 2.8 m. Same ridge height as before; the eaves come
  // down to 6.0 and out by about a metre, so the walls under it keep their height.
  const atticRise=2.85,atticEave=6.0,atticHalfD=4.5,atticHalfW=13.45;
  const frontRoof=K.hipRoof(g,'Broad upper facade tiled roof',0,2.85,atticHalfW*2,atticHalfD*2,atticEave,atticRise);
  frontRoof.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.multiplyScalar(.67);}});
  // Actual overlapping, rippled courses give the front slopes a tiled silhouette.
  const tilePositions=[],tileUvs=[],tileIndices=[];
  for(let j=0;j<=3;j++)for(let i=0;i<=8;i++){
    const x=(i/8-.5)*.25,z=(j/3-.5)*.40;
    tilePositions.push(x,.012*Math.cos(i/8*Math.PI*4)+(j===0?.016:0),z);tileUvs.push(i/8,j/3);
    if(i<8&&j<3){const a=j*9+i;tileIndices.push(a,a+9,a+1,a+1,a+9,a+10);}
  }
  // A folded toe closes the underside at the drip edge. Tile sides meet on
  // the high ribs, so water channels remain continuous from ridge to eave.
  for(let i=0;i<=8;i++){
    tilePositions.push(tilePositions[3*i],tilePositions[3*i+1]-.020,-.20);
    tileUvs.push(i/8,.02);
    if(i<8)tileIndices.push(i,i+1,36+i,36+i,i+1,37+i);
  }
  const tileGeometry=new THREE.BufferGeometry();
  tileGeometry.setAttribute('position',new THREE.Float32BufferAttribute(tilePositions,3));
  tileGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(tileUvs,2));
  tileGeometry.setIndex(tileIndices);tileGeometry.computeVertexNormals();
  const tileSurface=K.weatheredMap(80192,(u,v,n,g)=>{
    const wear=n(8,5)*6+n(26,13)*8+g*11;
    const l=224+wear+10*Math.cos(4*Math.PI*u)-63*Math.max(0,1-4.3*v)+17*Math.max(0,14*v-13);
    return [l+2,l,l];
  },128,192);
  const tilesOnSlope=(parent,name,rows)=>{
    const lower=name.includes('lower-');
    const mesh=new THREE.InstancedMesh(tileGeometry,new THREE.MeshStandardMaterial({
      name:'house roof courses '+name.split(' ')[1],map:tileSurface,roughness:.98,side:THREE.DoubleSide
    }),rows.length);
    const pose=new THREE.Object3D(),color=new THREE.Color();
    let seed=51411;
    rows.forEach((r,i)=>{
      pose.position.set(r.x,r.y+.025,r.z);pose.rotation.x=-r.angle;
      pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
      // Blue-grey clay, sun-bleached and stained in patches (15.23.35, 15.28.36).
      // A fresh seed per slope keeps the wear independent of the row lengths.
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const wear=Math.sin(2.1*r.x+1.25*r.z)*.067+Math.sin(.8*r.x-3.8*r.z)*.078;
      color.set(lower?'#736363':'#74676c').multiplyScalar((lower?.80:.96)+wear+(seed/4294967296-.5)*.33);
      mesh.setColorAt(i,color);
    });
    mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh);
  };
  function hipCourses(cx,ridgeZ,eave,rise,halfW,halfD){
    const rows=[],length=Math.hypot(halfD,rise),angle=Math.atan2(rise,halfD);
    const count=Math.max(2,Math.round(length/.34));
    for(let row=0;row<count;row++){
      const s=.127+row*(length-.315)/(count-1),t=s/length;
      const edge=halfW-halfD*.9*(s+.19)/length;
      // Trim on a fixed grid at the hips. Starting each row at the cut
      // edge shifted the channels sideways on every course.
      for(let x=.125;x+.087<edge;x+=.25)for(const sign of [-1,1]){
        rows.push({x:cx+x*sign,y:eave+rise*t,z:ridgeZ-halfD*(1-t),angle});
      }
    }
    return rows;
  }
  const upperTileRows=hipCourses(0,2.85,atticEave,atticRise,atticHalfW,atticHalfD);
  tilesOnSlope(frontRoof,'Overlapping upper-front Mangalore tile courses',upperTileRows);
  // The front porch is a single slope, rising from the outer posts to the wall.
  const porchRoof=new THREE.Group();porchRoof.name='Front veranda sloping tiled awning';g.add(porchRoof);K.roofs.push(porchRoof);
  const porchGeometry=new THREE.BufferGeometry();
  // 15.22.40 and 15.28.36. The tiles rise from the low front eave into
  // the very edge of the balcony slab. Burying the head half a metre into
  // the balcony made the pitch too shallow to clear the posts and walls.
  const porchEndX=9.2,porchEaveZ=-1.8,porchWallZ=.12;
  const porchAngle=Math.atan2(1.39,porchWallZ-porchEaveZ);
  const porchHeight=z=>2.35+(z-porchEaveZ)*Math.tan(porchAngle);
  const porchVertices=[];
  for(const [x,z] of [[-7.8,porchEaveZ],[porchEndX,porchWallZ],[porchEndX,porchEaveZ],
                      [-7.8,porchEaveZ],[-7.8,porchWallZ],[porchEndX,porchWallZ]]){
    porchVertices.push(x,porchHeight(z),z);
  }
  porchGeometry.setAttribute('position',new THREE.Float32BufferAttribute(porchVertices,3));
  porchGeometry.computeVertexNormals();
  K.tileUV(porchGeometry,2.35);
  const porchMaterial=mat('tile').clone();porchMaterial.side=THREE.DoubleSide;
  const porchTiles=new THREE.Mesh(porchGeometry,porchMaterial);porchTiles.name='Entrance veranda roof tiles';porchTiles.castShadow=true;porchTiles.receiveShadow=true;porchRoof.add(porchTiles);
  // Mitre the top of the fascia to the slope so no line of daylight
  // appears above the board when the weathered edge is seen from the lane.
  const fascia=K.box(porchRoof,'Entrance porch outer fascia',.7,2.266,porchEaveZ+.06,17,.17,.12,verandaTimber);
  const fp=fascia.geometry.attributes.position;
  for(let i=0;i<fp.count;i++)if(fp.getY(i)>0)fp.setY(i,fp.getY(i)+(fp.getZ(i)+.06)*Math.tan(porchAngle));
  fascia.geometry.computeVertexNormals();
  for(let x=-7.6;x<porchEndX;x+=.50){
    K.beam(porchRoof,'Entrance veranda exposed sloping rafter',
      [x,porchHeight(porchEaveZ+.08)-.085,porchEaveZ+.08],[x,porchHeight(porchWallZ)-.085,porchWallZ],.075,verandaTimber,.12);
  }
  const porchTileRows=[];
  const porchLength=Math.hypot(1.39,porchWallZ-porchEaveZ);
  for(let row=0;row<7;row++){
    const z=porchEaveZ+(.135+row*(porchLength-.325)/6)*Math.cos(porchAngle);
    for(let x=-7.675;x<porchEndX;x+=.25)porchTileRows.push({x,y:porchHeight(z),z,angle:porchAngle});
  }
  tilesOnSlope(porchRoof,'Overlapping lower-veranda Mangalore tile courses',porchTileRows);
  // A dark timber soffit conceals the red underside of the upper balcony slab.
  K.box(porchRoof,'Veranda timber ceiling underside',0,3.59,1.05,11.35,.035,2.04,verandaTimber);
  for(let x=-5.5;x<5.6;x+=.27)K.box(porchRoof,'Veranda close ceiling board joint',x,3.568,1.05,.012,.012,2.04,'black');
  // house-front.jpg: low, patchy tangles run across the tiles, with bare stretches between them.
  {const patches=[[-6.0,-.90,1.60,.48,.94],[-3.7,-.49,1.24,.29,.61],
     [-.4,-1.05,1.25,.41,.45],[2.2,-.93,1.97,.53,.94],[5.3,-.54,1.48,.34,.85],[7.3,-.98,1.14,.44,.81]];
   let seed=817233;
   const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   const positions=[],colors=[];
   const tints=['#a8977c','#b0a083','#9d8c72','#8d7b5e','#b0a487'].map(color=>new THREE.Color(color));
   for(const tile of porchTileRows){
     if(tile.z< -1.58||tile.z> -.16)continue;
     let density=0;
     for(const [x,z,w,d,weight] of patches)
       density=Math.max(density,weight*Math.exp(-(((tile.x-x)/w)**2+((tile.z-z)/d)**2)));
     const count=Math.floor((9+random()*35)*density);
     for(let i=0;i<count;i++){
       // Sample the same piecewise planar tile profile as tilesOnSlope for an anchored root.
       const u=.09+random()*.82,v=.11+random()*.78;
       const col=Math.min(7,Math.floor(u*8)),row=Math.min(2,Math.floor(v*3));
       const a=u*8-col,b=v*3-row;
       const ripple=.012*((1-a)*Math.cos(col*Math.PI/2)+a*Math.cos((col+1)*Math.PI/2));
       const h=ripple+(row===0?.016*(1-b):0),tz=(v-.5)*.40;
       const x=tile.x+(u-.5)*.25,z=tile.z+Math.cos(tile.angle)*tz-Math.sin(tile.angle)*h;
       const y=tile.y+.025+Math.sin(tile.angle)*tz+Math.cos(tile.angle)*h;
       const angle=random()*Math.PI*2,length=.068+random()*.174,width=.006+random()*.005;
       const lift=.024+random()*.072,bend=(random()-.5)*.11;
       const dx=Math.cos(angle),dz=Math.sin(angle);
       const color=tints[Math.floor(random()*tints.length)];
       const point=t=>{
         const px=x+dx*length*t-dz*bend*t*t,pz=z+dz*length*t+dx*bend*t*t;
         return [px,y+porchHeight(pz)-porchHeight(z)+lift*Math.sin(Math.PI*t*.89),pz];
       };
       for(let j=0;j<3;j++){
         const t0=j/3,t1=(j+1)/3,p=point(t0),q=point(t1);
         const pW=width*(1-.88*t0),qW=width*(1-.88*t1);
         const pL=[p[0]-dz*pW,p[1],p[2]+dx*pW],pR=[p[0]+dz*pW,p[1],p[2]-dx*pW];
         const qL=[q[0]-dz*qW,q[1],q[2]+dx*qW],qR=[q[0]+dz*qW,q[1],q[2]-dx*qW];
         positions.push(...pL,...qR,...pR,...pL,...qL,...qR);
         for(let k=0;k<6;k++)colors.push(color.r,color.g,color.b);
       }
     }
   }
   const growth=new THREE.BufferGeometry();
   growth.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
   growth.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
   growth.computeVertexNormals();
   const strands=new THREE.Mesh(growth,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));
   strands.name='Dry grass and moss on the lower tiled awning';strands.receiveShadow=true;porchRoof.add(strands);
  }
  K.hipRoof(g,'West range tiled roof',-10.18,12.0,4.6,13.1,3.62,1.12);
  const rearRoof=K.hipRoof(g,'Rear veranda tiled roof',-.50,16.38,18.2,4.25,3.64,1.05);
  // 14.46.04 / 14.48.11: overlapping worn courses and dry grass on the
  // courtyard-facing slope, rather than an unbroken printed roof plane.
  const rearRows=hipCourses(-.5,16.38,3.64,1.05,9.1,2.125);
  tilesOnSlope(rearRoof,'Overlapping rear courtyard tile courses',rearRows);
  let roofSeed=4419;
  const roofRand=()=>{roofSeed=(Math.imul(roofSeed,1664525)+1013904223)>>>0;return roofSeed/4294967296;};
  const stems=[],stemColors=[];
  for(let patch=0;patch<105;patch++){
    const z=14.32+roofRand()*1.92,t=(z-14.255)/2.125,edge=9.1-1.9125*t;
    const x=-.5+(roofRand()-.5)*(edge*2-.45);
    for(let j=0;j<7;j++){
      const px=x+(roofRand()-.5)*.28,pz=z+(roofRand()-.5)*.09,py=3.64+1.05*(pz-14.255)/2.125+.005;
      const angle=roofRand()*Math.PI*2,len=.065+roofRand()*.14,lean=.14+roofRand()*.23;
      const c=new THREE.Color(j%3?'#939079':'#6f795d');
      const point=u=>[px+Math.cos(angle)*lean*u,py+Math.sin(angle)*lean*u*1.05/2.125+len*Math.sin(u*Math.PI*.85),pz+Math.sin(angle)*lean*u];
      // Tapered double-sided ribbons, not GL lines: lines alias to 1 px and drop out of the Unreal export.
      const side=[-Math.sin(angle),0,Math.cos(angle)],half=u=>.014*(1-u*.8);
      for(let segment=0;segment<4;segment++){
        const u0=segment/4,u1=(segment+1)/4,a=point(u0),b=point(u1);
        const a0=a.map((v,k)=>v-side[k]*half(u0)),a1=a.map((v,k)=>v+side[k]*half(u0)),b0=b.map((v,k)=>v-side[k]*half(u1)),b1=b.map((v,k)=>v+side[k]*half(u1));
        stems.push(...a0,...a1,...b1,...a0,...b1,...b0);
        for(let k=0;k<6;k++)stemColors.push(c.r,c.g,c.b);
      }
    }
  }
  const grassGeom=new THREE.BufferGeometry();grassGeom.setAttribute('position',new THREE.Float32BufferAttribute(stems,3));grassGeom.setAttribute('color',new THREE.Float32BufferAttribute(stemColors,3));grassGeom.computeVertexNormals();
  const roofGrass=new THREE.Mesh(grassGeom,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));roofGrass.name='Rear roof scattered dry grass between tiles';rearRoof.add(roofGrass);
  // 14.46.04 / 14.46.21 / 14.48.11 / 14.52.16: the white gutter hangs only on the west half of this eave, from
  // just west of the carved post to past the stair, with a thinner white pipe beside it; under the east
  // half a few long poles are stored instead.
  const gutterMat=K.M.plaster.clone();gutterMat.color.set('#dbd5cc');
  const gutter=K.cylinder(rearRoof,'Rear veranda pale rain gutter',-5.6,3.48,14.19,.065,.065,5.6,gutterMat,16);gutter.rotation.z=Math.PI/2;
  const gutterPipe=K.cylinder(rearRoof,'Rear veranda thin white pipe under the gutter',-5.2,3.35,14.27,.028,.028,4.8,gutterMat,10);gutterPipe.rotation.z=Math.PI/2;
  for(const x of [-8.0,-6.6,-5.2,-3.8,-3.0])K.beam(rearRoof,'Rear gutter timber support',[x,3.42,14.52],[x,3.42,14.10],.045,verandaTimber);
  {const poleWood=new THREE.MeshStandardMaterial({color:'#5a4e3e',roughness:1});
   for(let i=0;i<4;i++){const pole=K.cylinder(rearRoof,'Rear eave stored bamboo pole',.8+i*.12,3.185,14.28+i*.065,.025,.03,5.0-i*.25,poleWood,8);pole.rotation.z=Math.PI/2;}
   for(const x of [-1.2,2.9])K.beam(rearRoof,'Rear eave pole sling',[x,3.145,14.24],[x,3.145,14.52],.02,poleWood,.02);}

  // Cover the full passage up to the exterior wall; the old narrow strip
  // left a 2.5 m opening beside the enclosed east rooms.
  const eastPassageRoof=K.hipRoof(g,'East passage continuous tiled roof',9.65,10.1,5.05,8.8,3.6,.90);
  // 14.30.57 / 14.31.01 / 14.44.09: along the court side of this roof a close row of rafter ends shows under
  // the tiles, resting on the eave beam; there is no fascia board in front of them.
  {const box=new THREE.Box3();
   for(const o of eastPassageRoof.children.filter(o=>/fascia$/.test(o.name))){box.setFromObject(o);
     if(box.max.x<7.4&&box.max.z-box.min.z>4){eastPassageRoof.remove(o);o.geometry.dispose();}}
   for(let z=5.90;z<14.4;z+=.28)K.beam(eastPassageRoof,'East veranda exposed rafter end',[7.13,3.535,z],[7.76,3.76,z],.07,verandaTimber,.10);}
  // VCD 4:04 and 14.30.57: the round eave timber bears on the outside granite heads.
  {const log=K.cylinder(eastPassageRoof,'East veranda round eave timber',7.16,3.723,10.25,.102,.115,8.71,verandaTimber,14);
   log.rotation.x=Math.PI/2;}
  // 14.31.14 / 14.31.25: flat, closely joisted ceiling over the clock-side
  // veranda. Keep all overhead members with the liftable roof assembly.
  const ceilingTimber=verandaTimber.clone();ceilingTimber.color.set('#80817a'); // 14.31.14 / 14.31.25: the ceiling is near-black (about 30,28,24)
  K.box(eastPassageRoof,'East passage continuous roof dark timber lining',9.61,3.535,10.1,4.35,.045,8.12,ceilingTimber);
  for(let z=6.13;z<14.13;z+=.34)
    K.box(eastPassageRoof,'East passage exposed ceiling cross joist',9.61,3.425,z,4.35,.175,.075,ceilingTimber);
  for(const x of [7.43,11.70])K.box(eastPassageRoof,'East passage longitudinal ceiling bearer',x,3.365,10.1,.15,.20,8.16,ceilingTimber);
  // 14.31.25 / 14.31.43 / 14.31.14: a plain weathered blue-grey beam runs along the wall top; only over the
  // clock does a board with stepped scallops at each end hang under it.
  const wallBeamTimber=verandaTimber.clone();wallBeamTimber.color.set('#8f98a4');
  K.box(eastPassageRoof,'Clock-side veranda timber wall beam',11.63,3.37,9.91,.10,.30,7.82,wallBeamTimber);
  const clockBracket=new THREE.Shape();clockBracket.moveTo(0,3.22);clockBracket.lineTo(1.30,3.22);clockBracket.lineTo(1.30,3.14);
  clockBracket.quadraticCurveTo(1.22,3.16,1.16,3.09);clockBracket.quadraticCurveTo(1.08,3.11,1.02,3.02);clockBracket.lineTo(.28,3.02);
  clockBracket.quadraticCurveTo(.22,3.11,.14,3.09);clockBracket.quadraticCurveTo(.08,3.16,0,3.14);clockBracket.closePath();
  const beamFrieze=new THREE.Mesh(new THREE.ExtrudeGeometry(clockBracket,{depth:.10,bevelEnabled:false}),wallBeamTimber);
  beamFrieze.name='Clock-side veranda scalloped timber bracket';beamFrieze.rotation.y=-Math.PI/2;
  beamFrieze.position.set(11.68,0,7.45);beamFrieze.castShadow=beamFrieze.receiveShadow=true;eastPassageRoof.add(beamFrieze);
  for(const [a,e] of [[5.7,9.94],[10.96,17.74]])b('Clock-side veranda turquoise wall finish',11.735,1.97,(a+e)/2,.016,3.02,e-a,clockWash);
  // The red oxide dado follows the walking floor and stops at the known room doorway.
  for(const [a,e] of [[5.72,9.86],[11.04,17.74]])
    b('Clock-side veranda red oxide wall base',11.722,F+.124,(a+e)/2,.022,.248,e-a,verandaRed);
  // 14.30.57 / 14.31.01 / 14.31.14 (photo review): the rear wall's inner face is turquoise east of a dark
  // post beside the doorway's west pier (14.44.22 keeps the pale wash west of it), with a red dado on the east stretch.
  {const dado=new THREE.MeshStandardMaterial({color:'#7a2f28',roughness:.8}),Z=17.742;
   for(const [x0,x1,y0,y1] of [[-4.2,-.95,F,F+3],[-.95,.95,F+2.5,F+3],[.95,4.88,F,F+3],[4.88,5.15,F,F+3],[5.15,6.25,F,F+.8],[5.15,6.25,F+2.1,F+3],[6.25,11.727,F,F+3]])
     b('Rear veranda turquoise wall finish',(x0+x1)/2,(y0+y1)/2,Z,x1-x0,y1-y0,.016,verandaAqua);
   for(const [x0,x1] of [[2.92,11.727]])b('Rear veranda red dado',(x0+x1)/2,F+.225,Z-.012,x1-x0,.45,.012,dado);
   b('Rear veranda dark post at the colour change',-4.2,F+1.5,17.65,.18,3.0,.18,'wood');
   // The family VCD at 4:14 shows reddish shutters pulled almost shut, with daylight between them.
   // 14.31.01 shows the timber frame and the fixed grille behind the open leaf.
   const oldTimber=new THREE.MeshStandardMaterial({color:'#7a5744',roughness:.95});
   const grilleIron=new THREE.MeshStandardMaterial({color:'#514236',roughness:1});
   const shutterGrain=paintedMap(128,(ctx,n)=>{
     ctx.fillStyle='#93624d';ctx.fillRect(0,0,n,n);
     for(let i=0;i<96;i++){
       const x=i*43%n,y=i*71%n;
       ctx.strokeStyle=['#ba90776b','#63403360','#8b594963'][i%3];
       ctx.lineWidth=.5+i%5*.29;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+Math.sin(i)*2,y+17,x+1,y+54);ctx.stroke();
     }
   },1);
   for(const x of [5.122,6.278])b('Rear veranda window timber jamb',x,F+1.45,17.73,.122,1.46,.115,oldTimber);
   for(const y of [F+.77,F+2.134])b('Rear veranda window timber rail',5.7,y,17.73,1.26,.086,.115,oldTimber);
   for(let i=0;i<5;i++)b('Rear veranda window iron bar',5.775+i*.10,F+1.45,17.93,.035,1.30,.035,grilleIron);
   b('Rear veranda window mid rail',5.975,F+1.45,17.93,.51,.050,.048,oldTimber);
   const seams=new THREE.MeshStandardMaterial({color:'#624132',roughness:.96});
   for(const [side,tint] of [[-1,'#ead5c7'],[1,'#fff9f2']]){
     const x=5.7+side*.269,z=17.80+side*.010,wood=new THREE.MeshStandardMaterial({map:shutterGrain,color:tint,roughness:.95});
     b('Rear veranda shutter leaf core',x,F+1.45,z+.021,.502,1.294,.034,seams);
     for(const column of [-1,0,1])b('Rear veranda reddish shutter plank',x+column*.167,F+1.45,z,.163,1.294,.019,wood);
   }
   // 14.30.57 / 14.31.01: the loss is ragged sheets, not spots: a pale band of bare plaster stands on the dado
   // up to the sill, climbs to the window head on the window's east side, and is deeper red-brown at its foot there.
   {let seed=3057;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    // mottled like broken plaster: paler lime skin, darker damp and a few red laterite grains
    const mottle=(base,marks)=>paintedMap(256,(c,s)=>{c.fillStyle=base;c.fillRect(0,0,s,s);
      for(let i=0;i<170;i++){c.fillStyle=`rgba(${marks[i%marks.length]},${.10+rnd()*.22})`;c.beginPath();c.ellipse(rnd()*s,rnd()*s,3+rnd()*18,2+rnd()*9,rnd()*3,0,Math.PI*2);c.fill();}},1);
    const bare=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,map:mottle('#a8958a',['200,188,176','150,124,110','178,152,134','132,112,102'])}); // 14.30.57: under the sill about (138,118,122), 0.65 of the wash beside it: a greyed pink-buff, not tan
    const deep=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,map:mottle('#a07868',['136,96,80','170,130,108','124,92,80'])});
    const ragged=(name,profile,material,dz)=>{ // profile: [x, top edge above F]; the foot stands on the dado top
      const s=new THREE.Shape();s.moveTo(-profile[0][0],F+.45);
      for(let i=0;i<profile.length-1;i++){const [xa,ha]=profile[i],[xb,hb]=profile[i+1],n=Math.max(1,Math.round((xb-xa)/.11));
        for(let k=0;k<n;k++){const t=k/n;s.lineTo(-(xa+(xb-xa)*t+(rnd()-.5)*.05),F+Math.max(.47,ha+(hb-ha)*t+(rnd()-.5)*.07));}} // a ragged edge; at +-8 cm it stood up in peaks like a mountain skyline
      s.lineTo(-profile.at(-1)[0],F+.45);s.closePath();
      const m=new THREE.Mesh(new THREE.ShapeGeometry(s),material);m.name=name;m.rotation.y=Math.PI;m.position.set(0,0,Z-dz);g.add(m);};
    ragged('Rear veranda bare plaster where the wash has fallen',[[2.95,.47],[3.5,.55],[4.3,.66],[5.0,.74],[5.6,.70],[6.3,.80],[6.9,.86],[7.3,.74],[7.9,.80],[8.35,.70],[8.9,.66],[9.6,.58],[11.0,.52],[11.7,.47]],bare,.0095); // 14.30.57: a low flaked band over the dado, under the sill; the old 2 m wide rise to 2.2 m beside the window read as a heap of sand (a narrow strip up the jamb read as a spire)
    ragged('Rear veranda deeper bare laterite',[[6.2,.47],[6.4,.58],[6.7,.64],[7.0,.60],[7.3,.54],[7.5,.47]],deep,.0105);}}
  K.beam(eastPassageRoof,'Clock-side ceiling bulb cable',[9.7,3.43,10.15],[9.7,3.03,10.15],.008,'black');
  K.cylinder(eastPassageRoof,'Clock-side ceiling bulb holder',9.7,3.005,10.15,.025,.033,.065,'cream',10);
  const corridorBulb=new THREE.Mesh(new THREE.SphereGeometry(.047,12,9),mat('cream'));
  corridorBulb.name='Clock-side veranda hanging bare bulb';corridorBulb.position.set(9.7,2.935,10.15);corridorBulb.scale.y=1.35;eastPassageRoof.add(corridorBulb);

  K.hipRoof(g,'East rear service roof',10.1,15.8,4.2,5.25,3.62,.85);
  // 15.22.40: a long whitewashed single-storey wing with a black dado runs on from the
  // veranda's far door, under the upper enclosed room and some 7.5 m past the upper
  // storey, its hipped tile roof taking over from the veranda awning. Solid: its rooms
  // are not photographed. About three car lengths (the Ritz in 15.22.40), ending at the side road.
  const wingX0=9.2,wingX1=16.4-(K.houseShiftX||0),wingZ0=-.9,wingZ1=4.9,wingCx=(wingX0+wingX1)/2,wingCz=(wingZ0+wingZ1)/2;
  const endWhite=mat('plaster').clone();endWhite.color.set('#f1eced');
  const dampBase=new THREE.MeshStandardMaterial({color:'#2f302c',roughness:1});
  b('Temple-side long white wing',wingCx,1.36,wingCz,wingX1-wingX0,2.42,wingZ1-wingZ0,endWhite,true);
  // Photo review (15.23.35 and three lane views): the black dado is about 0.9 m high on the lane face,
  // lower at the back, and the east end wall has none.
  b('Temple-side wing black dado',wingCx,.46,wingZ0-.015,wingX1-wingX0,.92,.03,dampBase);
  b('Temple-side wing black dado',wingCx,.23,wingZ1+.015,wingX1-wingX0,.46,.03,dampBase);
  b('Temple-side wing small barred front window',13.6,1.55,wingZ0-.02,.62,.78,.04,'wood');
  for(const x of [13.4,13.53,13.66,13.79])detail(x,1.55,wingZ0-.05,.018,.74,.018,dampBase);
  b('Temple-side wing front wall slit',11.2,1.6,wingZ0-.02,.2,.62,.035,'wood');
  // house-front-left.jpg / 14.28.15: no second window at the far end of the wing's lane face.
  // 15.23.35 / 15.23.32: the wing's roof is taller than the wall under it. Its ridge runs into the
  // house's east wall (x 11.975) rather than through the upstairs floor; only a low strip of the
  // lane slope continues in front of the upper bay, where the old fascia stopped (x 9.28).
  const wingRoof=new THREE.Group();wingRoof.name='Temple-side wing hipped tiled roof';g.add(wingRoof);K.roofs.push(wingRoof);
  const wingEaveX=wingX1+1.0,wingEaveNear=wingZ0-.95,wingEaveFar=wingZ1+.95,wingEaveY=2.42,wingRidgeY=5.02;
  const wingHipInset=Math.min((wingEaveFar-wingEaveNear)*.45,(wingEaveX-9.28)*.4);
  {const xe=wingEaveX,zl=wingEaveNear,zr=wingEaveFar,eave=wingEaveY,ridge=wingRidgeY,inset=wingHipInset;
   const V={A:[9.28,eave,zl],A2:[11.975,eave,zl],B:[xe,eave,zl],C:[xe,eave,zr],D:[11.975,eave,zr],W:[11.975,ridge,wingCz],E:[xe-inset,ridge,wingCz],S1:[9.28,3.79,.175],S2:[11.975,3.79,.175]};
   const pos=[];for(const f of [['A2','B','E'],['A2','E','W'],['A','A2','S2'],['A','S2','S1'],['C','D','W'],['C','W','E'],['B','C','E']]){
     // Wind every face so its normal points up: the game shades by the true normal and showed this roof black.
     const [p0,p1,p2]=f.map(k=>V[k]),ny=(p1[2]-p0[2])*(p2[0]-p0[0])-(p1[0]-p0[0])*(p2[2]-p0[2]);
     for(const k of ny<0?[f[0],f[2],f[1]]:f)pos.push(...V[k]);}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();K.tileUV(geo,eave);
   const tiles=K.M.tile.clone();tiles.side=THREE.DoubleSide;
   const mesh=new THREE.Mesh(geo,tiles);mesh.name='Temple-side wing hipped tiled roof tiles';mesh.castShadow=mesh.receiveShadow=true;wingRoof.add(mesh);
   for(const [a,c] of [['A','B'],['B','C'],['C','D']])K.beam(wingRoof,'Temple-side wing hipped tiled roof fascia',[V[a][0],eave-.095,V[a][2]],[V[c][0],eave-.095,V[c][2]],.15,'wood',.12);
   const apex=[V.E[0],ridge+.025,V.E[2]];
   K.tileRidge(wingRoof,'Temple-side wing hipped tiled roof ridge',[V.W[0],ridge+.025,V.W[2]],apex);
   for(const [px,py,pz] of [V.B,V.C])K.tileRidge(wingRoof,'Temple-side wing tile hip cap',[px,py+.021,pz],apex);}
  // temple-towards-house.jpg: limewash over weathered laterite, with a closed plank door.
  {const faceX=wingX1+.012,doorZ=1.50;
   const wallMap=paintedMap(256,(c,n)=>{
     let seed=4128;
     const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
     c.fillStyle='#d8d2c6';c.fillRect(0,0,n,n);
     for(let i=0;i<380;i++){
       const x=random()*n,y=random()*n,h=3+random()*54,w=1+random()*4;
       c.fillStyle=i%3?'#55484413':'#efe6d52a';
       c.beginPath();c.ellipse(x,y,w,h*.43,0,0,Math.PI*2);c.fill();
     }
     for(let i=0;i<60;i++){
       const x=random()*n,y=n-27+random()*25,r=4+random()*15;
       const stain=c.createRadialGradient(x,y,0,x,y,r);
       stain.addColorStop(0,'#50473740');stain.addColorStop(1,'#50473700');
       c.fillStyle=stain;c.fillRect(x-r,y-r,2*r,2*r);
     }
   },1);
   const wall=new THREE.Mesh(new THREE.PlaneGeometry(wingZ1-wingZ0,2.42),
     new THREE.MeshStandardMaterial({map:wallMap,roughness:.97}));
   wall.name='Temple-facing weathered limewash';wall.rotation.y=Math.PI/2;
   wall.position.set(faceX,1.36,wingCz);wall.receiveShadow=true;g.add(wall);
   const laterite=new THREE.MeshStandardMaterial({color:'#694a39',roughness:.99});
   b('Temple-facing block seated laterite footing',wingX1-.045,.058,wingCz,.11,.188,wingZ1-wingZ0,laterite);
   const chips=new THREE.Shape();
   chips.moveTo(-wingZ1,.043);chips.lineTo(-wingZ0,.043);
   const flakedEdge=[.188,.218,.167,.228,.194,.281,.219,.252,.167,.179,.235,.20,.293,.20,.208,.165,.243,.209];
   for(const [i,y] of flakedEdge.entries())chips.lineTo(-wingZ0-(wingZ1-wingZ0)*i/(flakedEdge.length-1),y);
   chips.closePath();
   const exposed=new THREE.Mesh(new THREE.ShapeGeometry(chips),laterite);
   exposed.name='Low chipped limewash above path';exposed.rotation.y=Math.PI/2;
   exposed.position.x=faceX+.004;exposed.receiveShadow=true;g.add(exposed);
   const jamb=greyCement.clone();jamb.color.set('#c8b9a8');
   const doorWood=verandaTimber.clone();doorWood.color.set('#786452');
   for(const side of [-1,1])b('Temple-facing block worn door jamb',wingX1+.05,1.064,doorZ+side*.466,.118,1.876,.148,jamb);
   b('Temple-facing block worn lintel',wingX1+.05,2.024,doorZ,.118,.102,1.08,jamb);
   b('Temple-facing block closed timber door',wingX1+.055,1.061,doorZ,.041,1.854,.82,doorWood);
   for(const z of [1.29,1.50,1.71])
     b('Temple-facing block narrow plank joint',wingX1+.077,1.061,z,.009,1.82,.007,dampBase);
   b('Temple-facing block iron fastening',wingX1+.087,1.06,doorZ-.196,.026,.065,.105,dampBase);
   b('Temple-facing block grounded door threshold',wingX1+.113,.065,doorZ,.37,.15,1.09,jamb);

   // Dark boundary slab off the corner, with its retained walk blocker at the measured footprint.
   const postX=wingX1+2.1,postZ=wingZ0+.7;
   const postGeo=new THREE.BoxGeometry(.42,1.81,.22,2,6,2),pp=postGeo.attributes.position,postColors=[];
   const wetStone=new THREE.Color('#51443a'),dryStone=new THREE.Color('#3f4038'),edgeStone=new THREE.Color();
   for(let i=0;i<pp.count;i++){
     const x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i),t=y/1.81+.5;
     const chip=.011*Math.sin(y*29+x*31+z*19)*Math.sin(x*25+z*29);
     pp.setXYZ(i,x*(1.035-.06*t)+chip,y+(t>.98?.025*Math.sin(x*8-z*5):0),z+chip*.8);
     edgeStone.copy(wetStone).lerp(dryStone,THREE.MathUtils.smoothstep(t,.10,.36));
     edgeStone.multiplyScalar(.91+.16*Math.sin(y*25+x*21)*Math.sin(z*28+y*11)**2);
     postColors.push(edgeStone.r,edgeStone.g,edgeStone.b);
   }
   postGeo.setAttribute('color',new THREE.Float32BufferAttribute(postColors,3));postGeo.computeVertexNormals();
   const post=new THREE.Mesh(postGeo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
   post.name='Temple-facing block stone boundary post';post.position.set(postX,.847,postZ);
   post.castShadow=post.receiveShadow=true;g.add(post);
   K.blocker(postX,postZ,.42,.22,0,1.75);

   // The tarp crosses the tiles at the rear corner and hangs over an open timber frame.
   const tarpTint=new THREE.Color('#397f98'),wrinkled=new THREE.Color();
   const tarpaulin=new THREE.MeshStandardMaterial({roughness:.78,side:THREE.DoubleSide,vertexColors:true});
   // Vertical envelope of the two pitches and the round cover at their
   // intersection. The cloth rounds the roll before it falls over the eave.
   const hipRun=Math.hypot(wingHipInset,wingEaveFar-wingCz);
   const drapedHeight=(x,z)=>{
     const dx=wingEaveX-x,dz=wingEaveFar-z,rise=wingRidgeY-wingEaveY;
     const skin=wingEaveY+rise*Math.min(dx/wingHipInset,dz/(wingEaveFar-wingCz));
     const along=(dx*wingHipInset+dz*(wingEaveFar-wingCz))/hipRun;
     const across=(dx*(wingEaveFar-wingCz)-dz*wingHipInset)/hipRun;
     const roll=wingEaveY+.021+along*rise/hipRun+.164-2.65*across*across;
     return Math.max(skin+.031,roll);
   };
   const clothPoint=(u,v)=>{
     const bow=Math.sin(u*Math.PI),ripples=.061*Math.sin(39*u+v*4)*Math.sin(v*Math.PI*.88)+
       .025*Math.sin(62*u-v*9)*(v*.68+.32);
     const top=wingEaveY+.036-.13*u+.07*Math.sin(u*Math.PI*1.22);
     const drop=1.13+.38*bow-.18*Math.cos(u*9.1);
     const corner=.68;
     const x=wingX1+.115+u*.45+.15*bow*v+ripples;
     const z=3.467+2.84*u+(v-.1)*.085*Math.sin(u*11+.6);
     const edgeX=THREE.MathUtils.lerp(wingEaveX+.16,x,THREE.MathUtils.smoothstep(u,corner,1));
     const edgeZ=THREE.MathUtils.lerp(z,Math.max(z,wingEaveFar+.16),THREE.MathUtils.smoothstep(u,.45,corner));
     const edgeY=Math.max(top,drapedHeight(edgeX,edgeZ));
     const y=edgeY-drop*v+.036*v*Math.sin(u*48);
     // Let the cloth turn inwards only after it clears the fascia below.
     const weight=THREE.MathUtils.smoothstep(y,1.993,2.219);
     return [THREE.MathUtils.lerp(x,edgeX,weight),y,
       THREE.MathUtils.lerp(z,edgeZ,weight)];
   };
   function tarpPanel(name,columns,rows,point,torn=false){
     const geo=new THREE.PlaneGeometry(1,1,columns,rows),p=geo.attributes.position,colors=[];
     for(let i=0;i<p.count;i++){
       const u=p.getX(i)+.5,v=.5-p.getY(i);
       p.setXYZ(i,...point(u,v));
       const streak=.89+.15*Math.sin(39*u+v*4)+.11*Math.sin(11*u-v*5)+.054*Math.cos(65*u+v*14);
       wrinkled.copy(tarpTint).multiplyScalar(streak);colors.push(wrinkled.r,wrinkled.g,wrinkled.b);
     }
     const indices=[];
     for(let row=0;row<rows;row++)for(let column=0;column<columns;column++){
       if(torn){
         const u=((column+.5)/columns-.715)/.218,v=((row+.5)/rows-.619)/.292;
         if(u*u+v*v<1+.12*Math.sin(row*1.48+column*2.1))continue;
       }
       const a=row*(columns+1)+column,b=a+1,c=a+columns+1,d=c+1;
       // The loose loop hangs down. The return lies face up on the roof.
       if(torn)indices.push(a,c,b,b,c,d);
       else indices.push(a,b,c,b,d,c);
     }
     geo.setIndex(indices);
     geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
     const cloth=new THREE.Mesh(geo,tarpaulin);cloth.name=name;
     cloth.castShadow=cloth.receiveShadow=true;wingRoof.add(cloth);
   }
   tarpPanel('Blue tarp with a hanging torn loop',52,24,clothPoint,true);
   tarpPanel('Blue tarp draped over the last rows of tiles',52,26,(u,v)=>{
     const rootX=wingX1-.47-.17*Math.sin(u*Math.PI),rootZ=3.64+u*1.99;
     const rootY=drapedHeight(rootX,rootZ);
     const [endX,endY,endZ]=clothPoint(u,0);
     const crease=.028*Math.sin(28*u+v*5)*Math.sin(v*Math.PI);
     const x=THREE.MathUtils.lerp(rootX,endX,v);
     const z=THREE.MathUtils.lerp(rootZ,endZ,v)+.021*Math.sin(u*24)*Math.sin(v*Math.PI);
     const drape=THREE.MathUtils.lerp(rootY,endY,v)+crease;
     const y=Math.max(drape,drapedHeight(x,z)+crease*.56);
     return [x,y,z];
   });
   const frameX=wingX1+.42,frameZ=6.20,frameY=2.211;
   K.beam(g,'Tarp frame seated timber leg',[frameX-.02,-.04,frameZ],[frameX,frameY,frameZ],.085,verandaTimber);
   K.beam(g,'Tarp frame end crossbar',[frameX,frameY,4.72],[frameX,frameY,frameZ+.06],.073,verandaTimber);
   K.beam(g,'Tarp frame short brace',[frameX,1.71,frameZ],[frameX,frameY,frameZ-.49],.052,verandaTimber);
   const rope=new THREE.MeshStandardMaterial({color:'#554b40',roughness:1});
   K.beam(wingRoof,'Tarp loop outer tie',clothPoint(.967,.09),[frameX,frameY,frameZ],.010,rope);
   K.beam(wingRoof,'Tarp corner wall tie',clothPoint(.036,.12),[wingX1+.031,2.37,3.55],.010,rope);
  }
  // Roof framing is grouped with the cutaway roofs.
  const roofTimber=new THREE.Group();roofTimber.name='Exposed veranda roof rafters';g.add(roofTimber);K.roofs.push(roofTimber);
  for(let z=6.3;z<17.8;z+=.55) {
    K.beam(roofTimber,'West close-spaced rafter',[-12.15,3.7,z],[-8.02,3.58,z],.08,'wood',.11);
  }
  for(let x=-8.4;x<8;x+=.6)K.beam(roofTimber,'Rear close-spaced rafter',[x,3.6,14.25],[x,4.5,16.4],.075,'wood',.105);

  // Recognizable household objects are kept beside walls and out of routes.
  function chair(x,z,ry=0,base=F) {
    const place=(dx,y,dz,w,h,d,m='wood')=>detail(x+dx*Math.cos(ry)+dz*Math.sin(ry),y+base-F,z-dx*Math.sin(ry)+dz*Math.cos(ry),w,h,d,m,ry);
    place(0,F+.45,0,.65,.08,.69);
    place(0,F+.87,.30,.65,.66,.08);
    for(const xx of [-.28,.28]) {
      for(const zz of [-.27,.27])place(xx,F+.23,zz,.072,.45,.075);
      place(xx,F+.71,0,.085,.07,.78);place(xx,F+.59,-.24,.055,.27,.055);
    }
    for(let xx=-.2;xx<.25;xx+=.1)place(xx,F+.9,.255,.04,.55,.045);
    K.blocker(x,z,.78,.78,base,base+1.2);
  }
  // User's notes: the raised sitting bays either side of the entry are empty (the red
  // cupboard, curved-arm chairs, metal vessel and grey trunk were removed).
  chair(-10.85,6.0,Math.PI/2);chair(-10.85,7.45,Math.PI/2);
  chair(-6.7,16.95,Math.PI);chair(-5.5,16.95,Math.PI);
  // In the left bay the bench and chair stand against the transverse end wall.
  // 14.56.22 / 14.56.30: seat ~0.46 m above the bay, arms ~0.71 m,
  // exposed back uprights ~1.0 m; no broad back panel. Keep its placement.
  b('Entrance-left wooden bench',3.60,1.22,.79,.37,.07,1.14,shelteredTimber);
  for(const z of [.35,1.302])b('Entrance-left bench leg',3.60,.98,z,.26,.46,.065,shelteredTimber);
  b('Entrance-left chair seat',3.78,1.25,1.67,.62,.075,.57,shelteredTimber);
  for(const x of [3.52,4.04])for(const z of [1.43,1.91])b('Entrance-left chair leg',x,1.0,z,.061,.51,.061,shelteredTimber);
  for(const z of [1.42,1.92]){
    b('Entrance-left chair tall back upright',4.06,1.455,z,.055,.69,.055,shelteredTimber);
    b('Entrance-left chair arm',3.74,1.50,z,.69,.06,.075,shelteredTimber);
    b('Entrance-left chair front arm support',3.48,1.38,z,.05,.21,.05,shelteredTimber);
    b('Entrance-left chair lower stretcher',3.78,.91,z,.55,.045,.045,shelteredTimber);
  }
  K.blocker(3.80,1.67,.75,.64,.75,1.84);
  K.blocker(3.60,.86,.38,1.28,.75,1.25);
  // Open pale wall cupboard at the end of the sitting bay, beyond the posts.
  b('Veranda open pale cupboard back',4.90,2.12,.18,.045,1.78,.44,'cream'); // veranda.jpg: pale painted boards; the stone material drew masonry joints on it
  for(const z of [-.04,.40])b('Veranda cupboard side',4.76,2.12,z,.28,1.78,.045,'cream');
  for(const y of [1.23,1.68,2.13,2.58,3.01])b('Veranda cupboard open shelf',4.76,y,.18,.28,.035,.44,'cream');
  b('Veranda pale open cupboard door',4.55,2.12,-.055,.30,1.78,.03,'cream'); // hung at the end wall's corner (x 4.40); 7 cm of it lay flush in the wall's end face
  b('Veranda far closed timber doorway',9.19,1.94,1.05,.11,2.93,1.92,verandaTimber,true);
  // veranda.jpg / 14.56.30 / 14.56.07: the walkway ends in a turquoise wall up to the rafters.
  {const sh=new THREE.Shape();[[-.98,.455],[.09,.455],[.09,3.41],[2.05,3.41],[2.05,3.63],[0,3.63],[0,3.34],[-.98,2.74]].forEach(([z,y],k)=>k?sh.lineTo(z,y):sh.moveTo(z,y));sh.closePath();
   const endWall=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.10,bevelEnabled:false}),verandaAqua);endWall.name='Veranda east end turquoise wall';
   endWall.rotation.y=-Math.PI/2;endWall.position.x=9.19;endWall.castShadow=endWall.receiveShadow=true;g.add(endWall);
   K.blocker(9.14,-.445,.12,1.07,.455,2.8);b('Veranda east end red skirting',9.085,.70,-.445,.012,.49,1.07,verandaRed);}
  for(const z of [.13,1.05,1.97])b('Veranda far door vertical stile',9.115,1.94,z,.09,2.87,.10,verandaTimber);
  for(const y of [.54,1.43,3.31])b('Veranda far door horizontal rail',9.11,y,1.05,.10,.12,1.92,verandaTimber);
  b('Veranda far cup shelf',8.87,1.36,.82,.37,.065,1.77,verandaTimber);
  for(let i=0;i<8;i++){
    const z=.13+i*.19;K.cylinder(g,'Small pale cup on far veranda shelf',8.85,1.46,z,.045,.035,.14,'cream',12);
  }
  K.cylinder(g,'Blue flask on far veranda shelf',8.82,1.57,1.48,.074,.065,.38,'blue',12);
  const cablePoints=[[-5.4,3.27,.92],[-2.8,3.10,1.08],[0,3.29,1.20],[2.7,3.12,1.07],[5.5,3.30,.99],[8.6,3.0,.35]].map(p=>new THREE.Vector3(...p));
  const cable=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePoints),48,.009,5,false),mat('black'));cable.name='Loose veranda electrical wire';g.add(cable);
  for(const [x,z] of [[0,1.21],[7.1,.25]]){
    K.beam(g,'Veranda bulb hanging flex',[x,3.30,z],[x,3.00,z],.012,'black');
    K.cylinder(g,'Veranda bulb cream holder',x,2.98,z,.044,.055,.075,'cream',12);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.057,12,10),mat('cream'));bulb.name='Veranda bare hanging bulb';bulb.scale.y=1.3;bulb.position.set(x,2.91,z);g.add(bulb);
  }
  // Use only the photographed calendar region, without inventing its text.
  const calendarMap=new THREE.TextureLoader().load('./assets/veranda.jpg');calendarMap.colorSpace=THREE.SRGBColorSpace;
  const calGeo=new THREE.PlaneGeometry(.40,.60);{const g=calGeo.attributes.uv;for(let i=0;i<g.count;i++)g.setXY(i,.591+g.getX(i)*.026,.656+g.getY(i)*.101);}
  const calendar=new THREE.Mesh(calGeo,new THREE.MeshStandardMaterial({map:calendarMap,roughness:1}));
  calendar.name='Photographed veranda calendar';calendar.rotation.y=Math.PI;calendar.position.set(3.86,2.50,1.914);g.add(calendar);
  b('Small veranda table',-10.83,F+.57,8.85,.90,.09,.72,'wood',true);
  for(const dx of [-.36,.36])for(const dz of [-.27,.27])detail(-10.83+dx,F+.28,8.85+dz,.065,.56,.065,'wood');
  K.cylinder(g,'Table brass cup',-10.83,F+.68,8.85,.065,.052,.13,'gold',12);
  // 14.31.43: arched timber case, ivory numbered dial and floral lower glass.
  // Narasimha's family VCD, about 3:48–4:00: a long seat against the wall,
  // a low open rail across its end below the clock, and a striped cloth above.
  {const seatX=11.28,length=2.02,width=.65,seatY=F+.45;
   const wood=new THREE.MeshStandardMaterial({color:'#604135',roughness:.83});
   // The 4:37–4:46 pan passes a covered bench, then the door, then the
   // clock-side bench. The feet of both stand on the passage floor.
   for(const seatZ of [7.71,12.63]){
     b('Clock-side wooden bench seat',seatX,seatY,seatZ,width,.065,length,wood);
     for(const end of [-1,1]){
       const z=seatZ+end*(length/2-.035);
       for(const side of [-1,1]){
         const x=seatX+side*(width/2-.035);
         b('Clock-side bench leg and end upright',x,F+.34,z,.045,.68,.045,wood);
       }
       for(const height of [.19,.59,.68])
         b('Clock-side bench end rail',seatX,F+height,z,width-.07,.035,.035,wood);
     }
     K.blocker(seatX,seatZ,width,length,F,F+.68);
   }
   // The VCD shows a dull cloth over a low bundle on the rear bench. Leave the
   // frame and legs visible and let the near hem fall over the seat's edge.
   const coverMap=K.weatheredMap(2817,(u,v,noise,grain)=>{
     const weave=(Math.sin(u*2*Math.PI*126)+Math.sin(v*2*Math.PI*129))*.78;
     const wear=3.1*noise(35,28)+1.9*grain+weave;
     return [104+wear,121+wear,128+wear];
   },384,384);
   const cover=new THREE.PlaneGeometry(1,1,40,26),cp=cover.attributes.position;
   for(let i=0;i<cp.count;i++){
     const u=cp.getX(i)+.5,v=cp.getY(i)+.5;
     const exposedWidth=THREE.MathUtils.smoothstep(u,0,.15)*THREE.MathUtils.smoothstep(1-u,0,.22);
     const shape=THREE.MathUtils.smoothstep(v,.06,.72)*(1-.15*THREE.MathUtils.smoothstep(v,.74,1));
     const highSide=.40+.14*Math.exp(-(((u-.34)/.24)**2))+.043*Math.sin(u*7.4);
     const ripple=(Math.sin(23*u+v*3.6)*.021+Math.sin(46*u-v*4)*.009)*Math.sin(v*Math.PI*.90);
     const hem=.073*(1-THREE.MathUtils.smoothstep(v,0,.12));
     const overSeat=Math.max(0,(v-.134)/.866);
     const clothX=seatX-width/2-.018+.668*overSeat**1.11+.010*Math.sin(30*u)*Math.sin(v*Math.PI);
     cp.setXYZ(i,clothX,
       seatY+.042+exposedWidth*(shape*highSide+ripple)-hem,
       11.78+1.68*u+.018*Math.sin(13*u+v*5)*v);
   }
   cover.computeVertexNormals();
   const coverMesh=new THREE.Mesh(cover,new THREE.MeshStandardMaterial({
     map:coverMap,bumpMap:coverMap,bumpScale:.0012,roughness:1,side:THREE.DoubleSide
   }));
   coverMesh.name='Grey-blue cover on the rear clock-side bench';coverMesh.castShadow=coverMesh.receiveShadow=true;g.add(coverMesh);
   const clothMap=paintedMap(128,(c,n)=>{
     c.fillStyle='#b4aab3';c.fillRect(0,0,n,n);
     for(let i=0;i<n;i+=23){c.fillStyle='#655c70';c.fillRect(i,0,5,n);c.fillRect(i+8,0,2,n);}
   },1);
   const cloth=new THREE.PlaneGeometry(.54,.55,18,12),pos=cloth.attributes.position;
   for(let i=0;i<pos.count;i++){
     const u=pos.getX(i),v=pos.getY(i),drop=.275-v;
     pos.setZ(i,.025*Math.cos(37*u)*(1+drop)+drop*.018);
     pos.setY(i,v-.026*Math.cos(u*Math.PI/.54));
   }
   cloth.computeVertexNormals();
   const towel=new THREE.Mesh(cloth,new THREE.MeshStandardMaterial({map:clothMap,roughness:1,side:THREE.DoubleSide}));
   towel.name='Clock-side hanging striped cloth';towel.rotation.y=-Math.PI/2;towel.position.set(11.65,2.12,6.94);
   towel.castShadow=towel.receiveShadow=true;g.add(towel);
   for(const z of [6.69,7.19,7.78])b('Clock-side wall peg',11.66,2.395,z,.15,.026,.035,wood);
   // At 4:44 the hanging garments overlap in perspective along the wall
   // beside the door. The 14.31.25 reverse view locates them below the beam.
   for(const [z,width,drop,color] of [[8.75,.34,.62,0x514c46],[9.18,.46,.78,0xb8b4a5],
     [9.55,.30,.55,0x99b6ad],[11.32,.38,.63,0xb5a497]]){
     b('Clock-side timber clothing peg',11.62,2.69,z,.23,.035,.035,verandaTimber);
     const geo=new THREE.PlaneGeometry(1,1,18,16),p=geo.attributes.position;
     for(let i=0;i<p.count;i++){
       const u=p.getX(i),v=.5-p.getY(i);
       // Gathered at a single peg: both shoulders fall away from it.
       p.setXYZ(i,11.53-.065*Math.sin(v*Math.PI)-(.012+.035*v)*Math.cos(19*u+v*2),
         2.70-drop*v-.13*Math.abs(2*u)-.03*v*Math.sin(9*u+z),
         z+width*u*(.40+1.20*v)+.037*Math.sin(v*4+z)*v);
     }
     geo.computeVertexNormals();
     const garment=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}));
     garment.name='Cloth gathered on a clock-side wall peg';garment.castShadow=garment.receiveShadow=true;g.add(garment);
   }
  }
  b('Clock bay vertical timber mounting strip',11.71,1.97,8.1,.055,3.02,.35,verandaTimber);
  const clock=new THREE.Group();clock.name='Photographed veranda pendulum clock';
  clock.position.set(11.68,2.55,8.1);clock.rotation.y=-Math.PI/2;g.add(clock);
  const caseShape=new THREE.Shape();caseShape.moveTo(-.215,-.415);
  caseShape.quadraticCurveTo(-.215,-.455,-.17,-.455);caseShape.lineTo(.17,-.455);
  caseShape.quadraticCurveTo(.215,-.455,.215,-.415);caseShape.lineTo(.215,.397);
  caseShape.bezierCurveTo(.12,.395,.08,.47,0,.47);caseShape.bezierCurveTo(-.08,.47,-.12,.395,-.215,.397);caseShape.closePath();
  const glassOpening=new THREE.Path();glassOpening.moveTo(-.153,-.318);glassOpening.lineTo(-.153,-.105);
  glassOpening.quadraticCurveTo(-.09,-.09,-.075,-.06);glassOpening.lineTo(.075,-.06);
  glassOpening.quadraticCurveTo(.09,-.09,.153,-.105);glassOpening.lineTo(.153,-.318);
  glassOpening.quadraticCurveTo(.11,-.30,.07,-.332);glassOpening.quadraticCurveTo(0,-.363,-.07,-.332);
  glassOpening.quadraticCurveTo(-.11,-.30,-.153,-.318);glassOpening.closePath();caseShape.holes.push(glassOpening);
  const caseWood=verandaTimber.clone();caseWood.color.set('#ae8c78');
  const caseMesh=new THREE.Mesh(new THREE.ExtrudeGeometry(caseShape,{depth:.19,bevelEnabled:true,bevelSegments:2,bevelSize:.006,bevelThickness:.006,steps:1}),caseWood);
  caseMesh.name='Clock curved wooden case with shaped pendulum opening';caseMesh.position.z=-.10;clock.add(caseMesh);
  const backing=new THREE.Mesh(new THREE.PlaneGeometry(.37,.83),new THREE.MeshStandardMaterial({color:'#39332e',roughness:.44}));
  backing.position.set(0,0,-.06);clock.add(backing);
  const dialCanvas=document.createElement('canvas');dialCanvas.width=dialCanvas.height=256;
  const dial=dialCanvas.getContext('2d');dial.fillStyle='#ded3b3';dial.fillRect(0,0,256,256);
  dial.fillStyle='#666051';dial.font='27px Georgia';dial.textAlign='center';dial.textBaseline='middle';
  for(let n=1;n<=12;n++){const angle=n*Math.PI/6;dial.fillText(String(n),128+Math.sin(angle)*96,128-Math.cos(angle)*96);}
  for(let n=0;n<60;n++){
    const angle=n*Math.PI/30;dial.strokeStyle='#746b596e';dial.lineWidth=n%5?1:2;dial.beginPath();
    dial.moveTo(128+Math.sin(angle)*117,128-Math.cos(angle)*117);dial.lineTo(128+Math.sin(angle)*(n%5?113:109),128-Math.cos(angle)*(n%5?113:109));dial.stroke();
  }
  for(const x of [88,168]){dial.fillStyle='#51493c';dial.beginPath();dial.arc(x,166,5,0,Math.PI*2);dial.fill();}
  const dialMap=new THREE.CanvasTexture(dialCanvas);dialMap.colorSpace=THREE.SRGBColorSpace;
  const clockFace=new THREE.Mesh(new THREE.CircleGeometry(.165,40),new THREE.MeshStandardMaterial({map:dialMap,roughness:.51}));
  clockFace.rotation.y=-Math.PI/2;clockFace.position.set(11.57,2.76,8.1);clockFace.name='Ivory wall clock face';g.add(clockFace);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.168,.006,7,40),caseWood);rim.position.set(0,.21,.115);clock.add(rim);
  K.beam(g,'Clock minute hand',[11.55,2.76,8.1],[11.55,2.76,7.955],.008,'black');
  K.beam(g,'Clock hour hand',[11.54,2.76,8.1],[11.54,2.702,8.025],.013,'black');
  const pendulumRod=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.24,6),mat('gold'));pendulumRod.position.set(0,-.14,.008);clock.add(pendulumRod);
  const bob=new THREE.Mesh(new THREE.CircleGeometry(.052,20),mat('gold'));bob.position.set(0,-.26,.013);clock.add(bob);
  const etched=new THREE.MeshStandardMaterial({color:'#dddac1',roughness:.56});
  for(const side of [-1,1]){
    const flowerX=side*.093,flowerY=-.205;
    for(let petal=0;petal<10;petal++){
      const angle=petal*Math.PI/5,leaf=new THREE.Mesh(new THREE.CircleGeometry(1,8),etched);
      leaf.position.set(flowerX+Math.sin(angle)*.020,flowerY+Math.cos(angle)*.020,.10);
      leaf.scale.set(.006,.013,1);leaf.rotation.z=-angle;clock.add(leaf);
    }
    for(let j=0;j<5;j++){
      const leaf=new THREE.Mesh(new THREE.CircleGeometry(1,7),etched);
      leaf.position.set(side*(.104+.009*Math.sin(j*2)), -.115-j*.041,.10);
      leaf.scale.set(.0035,.011,1);leaf.rotation.z=side*(j%2?.55:-.55);clock.add(leaf);
    }
  }
  // Rear kitchen: the low masonry hearth shelters two fireboxes under lidded cookware.
  {const stoveX=-10.9,stoveZ=17.12,potZ=17.10,stoveW=1.45,stoveD=1.05;
   const masonry=greyCement.clone();masonry.color.set('#dfd0ba');
   const soot=new THREE.MeshStandardMaterial({color:'#332b25',roughness:.97});
   const iron=new THREE.MeshStandardMaterial({color:'#4d4740',roughness:.81,metalness:.24});
   const cookware=new THREE.MeshStandardMaterial({color:'#8d8476',roughness:.52,metalness:.57});
   const potXs=[-11.25,-10.55];
   const profiles=(name,x,y,points,material)=>{
     const geometry=new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),32);
     const mesh=new THREE.Mesh(geometry,material);
     mesh.name=name;mesh.position.set(x,y,potZ);
     mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
   };
   b('Kitchen hearth masonry base',stoveX,F+.066,stoveZ,stoveW,.132,stoveD,masonry);
   b('Kitchen hearth back wall',stoveX,F+.496,17.575,stoveW,.728,.14,masonry);
   for(const [x,w] of [[-11.53,.19],[-10.9,.33],[-10.27,.19]]){
     b('Kitchen hearth masonry pier',x,F+.496,stoveZ,w,.728,stoveD,masonry);
   }
   for(const x of potXs){
     b('Kitchen stove firebox soot floor',x,F+.137,17.09,.365,.014,.86,soot);
     b('Kitchen stove firebox soot back',x,F+.398,17.492,.365,.52,.024,soot);
     b('Kitchen hearth lintel',x,F+.732,16.658,.37,.256,.126,masonry);
   }
   K.blocker(stoveX,stoveZ,stoveW,stoveD,F,F+.86);

   const deck=new THREE.Shape();
   deck.moveTo(-stoveW/2,-stoveD/2);deck.lineTo(stoveW/2,-stoveD/2);
   deck.lineTo(stoveW/2,stoveD/2);deck.lineTo(-stoveW/2,stoveD/2);deck.closePath();
   for(const x of potXs){
     const hole=new THREE.Path();
     hole.absarc(x-stoveX,stoveZ-potZ,.142,0,Math.PI*2,true);deck.holes.push(hole);
   }
   const top=new THREE.Mesh(new THREE.ExtrudeGeometry(deck,{depth:.055,bevelEnabled:false,curveSegments:24}),iron);
   top.name='Blackened stove top with two burner openings';
   top.rotation.x=-Math.PI/2;top.position.set(stoveX,F+.86,stoveZ);top.castShadow=top.receiveShadow=true;g.add(top);

   for(const [i,x] of potXs.entries()){
     profiles('Stove iron burner ring',x,F+.912,
       [[.116,0],[.173,0],[.182,.007],[.182,.027],[.174,.034],[.116,.034],[.116,0]],iron);
     for(const angle of [0,Math.PI*2/3,Math.PI*4/3]){
       const support=b('Stove iron pot support',x+Math.sin(angle)*.133,F+.959,
         potZ+Math.cos(angle)*.133,.034,.034,.09,iron);
       support.rotation.y=angle;
     }
     const r=[.196,.174][i],h=[.235,.197][i],potY=F+.975;
     profiles('Cooking pot with rolled rim',x,potY,
       [[0,0],[r*.67,0],[r*.75,.016],[r*.93,h*.28],[r,h*.66],[r*.96,h-.019],
        [r,h-.01],[r,h],[r*.91,h],[r*.87,h-.019],[r*.89,h*.64],[r*.83,h*.27],[r*.62,.022],[0,.022]],cookware);
     profiles('Domed cooking pot lid',x,potY+h-.002,
       [[0,0],[r*.89,0],[r,.006],[r,.013],[r*.84,.024],[r*.48,.036],[0,.043]],cookware);
     K.cylinder(g,'Pot lid knob',x,potY+h+.059,potZ,.027,.021,.039,iron,20);
     for(const side of [-1,1]){
       const handleY=potY+h*.73,innerX=x+side*r*.92,outerX=x+side*(r+.066);
       for(const z of [potZ-.044,potZ+.044]){
         K.beam(g,'Pot handle shank',[innerX,handleY,z],[outerX,handleY,z],.021,iron);
       }
       K.beam(g,'Pot handle grip',[outerX,handleY,potZ-.054],[outerX,handleY,potZ+.054],.026,iron);
     }
   }
  }
  // Clay water jar and circular washing basin shown in the back passage.
  K.cylinder(g,'Water storage vessel',-7.3,F+.38,16.95,.31,.26,.76,'earth',18,true);
  K.cylinder(g,'Vessel narrow rim',-7.3,F+.79,16.95,.23,.28,.07,'earth',18);
  K.cylinder(g,'Rear washing basin',-6.4,F+.13,15.2,.48,.44,.25,'paleStone',20,true);
  K.cylinder(g,'Basin dark interior',-6.4,F+.264,15.2,.36,.36,.025,'black',20);
  // A restrained clothesline recalls the lived-in passages without obstructing movement.
  K.beam(g,'Rear veranda clothesline',[-7.5,2.95,15.1],[5.8,2.90,15.1],.014,'black');
  for(const [x,w,h,color] of [[-5.5,.67,1.35,0xd5d4c5],[-4.55,.60,1.12,0xc2ad88],[.3,.78,1.18,0xe0d9c7],[1.10,.69,.78,0x982d41],[2.0,.43,1.40,0x9a5d85]]) {
    const geom=new THREE.PlaneGeometry(w,h,18,18),pos=geom.attributes.position;
    for(let i=0;i<pos.count;i++){const X=pos.getX(i),t=.5-pos.getY(i)/h;pos.setZ(i,(.006+.02*t)*Math.sin(X*17+x*3)+.008*t*Math.sin(X*31+1.3));} // soft folds opening towards the hem, as in the courtyard veranda
    geom.computeVertexNormals();
    const cloth=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}));
    cloth.position.set(x,2.9-h/2,15.1);cloth.castShadow=true;cloth.receiveShadow=true;cloth.name='Cloth drying in rear veranda';g.add(cloth);
  }
  // Sparse upstairs rooms intentionally leave space for later family corrections.
  b('Upstairs simple wooden cot',-9.35,U+.34,4.2,2.2,.15,1.08,'wood',true);
  b('Cot woven sleeping surface',-9.35,U+.45,4.2,2.05,.10,1.0,'cream');
  for(const dx of [-.95,.95])for(const dz of [-.4,.4])detail(-9.35+dx,U+.17,4.2+dz,.08,.34,.08,'wood');
  b('Upstairs old trunk',4.05,U+.23,5.2,1.1,.46,.56,'wood',true);
  for(const x of [3.68,4.40])detail(x,U+.235,4.908,.045,.43,.026,'metal');

  // User's 14.37.50 note: the God room is deeper east-west (the photo looks back at the door from
  // in front of the altar; the door is 1.17x too large from the saved pose, 0.45 m more depth). Push the altar, rear wall and everything behind z 9.3 back by DEEP and
  // stretch whatever spans that line (side walls, floor, bands, roof), with their navigation.
  {const DEEP=1.85,CUT=9.3,b3=new THREE.Box3(),inX=(a,b)=>a>-2.7&&b<2.7,altar=/^(Altar |Shrine warm bulb|Shrine bulb cord)/;
   const stretch=(min,max)=>new THREE.Matrix4().makeTranslation(0,0,min).multiply(new THREE.Matrix4().makeScale(1,1,(max-min+DEEP)/(max-min))).multiply(new THREE.Matrix4().makeTranslation(0,0,-min));
   g.updateMatrixWorld(true);
   for(const o of g.children){b3.setFromObject(o);if(b3.isEmpty()||!inX(b3.min.x,b3.max.x)||b3.min.z<5.4||b3.max.z>10.8)continue;
     if(o===shrineRoof){ // keep the open front gable and its frieze; stretch only the rear half
       const Z0=8.3,Z1=b3.max.z,inv=new THREE.Matrix4();
       o.traverse(m=>{if(!m.isMesh)return;m.geometry=m.geometry.clone();inv.copy(m.matrixWorld).invert();m.geometry.applyMatrix4(m.matrixWorld);
         const pos=m.geometry.attributes.position;for(let i=0;i<pos.count;i++){const z=pos.getZ(i);if(z>Z0)pos.setZ(i,z+DEEP*(z-Z0)/(Z1-Z0));}
         m.geometry.applyMatrix4(inv);m.geometry.computeVertexNormals();m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere();});}
     else if(altar.test(o.name)||b3.min.z>=CUT)o.position.z+=DEEP;else if(b3.max.z>CUT+.2)o.applyMatrix4(stretch(b3.min.z,b3.max.z));}
   for(const items of batches.values())for(const p of items){const z0=p.z-p.d/2,z1=p.z+p.d/2;if(!inX(p.x-p.w/2,p.x+p.w/2)||z0<5.4||z1>10.8)continue;
     if(z0>=CUT)p.z+=DEEP;else if(z1>CUT+.2){p.d+=DEEP;p.z+=DEEP/2;}}
   for(const c of K.colliders.slice(navStart.colliders)){if(!inX(c.minX,c.maxX)||c.minZ<5.4||c.maxZ>10.8)continue;
     const ofAltar=c.minZ>=8.6&&Math.abs(c.minX+c.maxX)<2.6; // pillars and ledge, in front of CUT but part of the altar
     if(c.minZ>=CUT||ofAltar){c.minZ+=DEEP;c.maxZ+=DEEP;}else if(c.maxZ>CUT+.2)c.maxZ+=DEEP;}
   for(const [x0,x1] of [[-1.93,altarX0-.14],[altarX1+.14,1.93]])K.blocker((x0+x1)/2,altarWallZ+DEEP,x1-x0,.14,shrineFloor,3.52);
   for(const r of [...K.surfaces.slice(navStart.surfaces),...K.ramps.slice(navStart.ramps)]){const z0=r.z-r.d/2,z1=r.z+r.d/2;if(!inX(r.x-r.w/2,r.x+r.w/2)||z0<5.4||z1>10.8)continue;
     if(z0>=CUT)r.z+=DEEP;else if(z1>CUT+.2){r.d+=DEEP;r.z+=DEEP/2;}}}
  // 14.44.14 / 14.44.48 / 14.46.04: from the court the God room block stands much taller than its
  // entrance: plain plaster walls run up past a third patterned band to a tiled roof whose eave is
  // just under the main block's rear eave. The low roof modelled above stays as the entrance porch
  // roof and the room's ceiling. Authored after the deepening pass, in final coordinates.
  {const base=3.58,top=5.3,z0=6.98,z1=12.04,h=top-base,ym=(base+top)/2;
   const sideStart=z0+.12,sideEnd=z1-.22;
   for(const x of [-2.05,2.05])b('Shrine tall upper wall',x,ym,(sideStart+sideEnd)/2,.22,h,sideEnd-sideStart,'plaster');
   b('Shrine tall upper wall',0,ym,z1-.11,4.32,h,.22,'plaster');
   b('Shrine tall upper wall',0,ym,z0+.02,4.32,h,.2,'plaster');

   // The limewash in the 4:27 close-up is continuous across the masonry,
   // with runoff at the corner and under the projecting window hood. Unwrap
   // the two outer sides and rear wall together, respecting the window holes.
   const perimeter=2*(z1-z0)+4.32,W=1280,H=448;
   const washCanvas=document.createElement('canvas');washCanvas.width=W;washCanvas.height=H;
   const wash=washCanvas.getContext('2d');
   wash.fillStyle='#d3cdbe';wash.fillRect(0,0,W,H);
   let seed=42727;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   function stain(x,y,rx,ry,rgb,alpha){
     wash.save();wash.translate(x,y);wash.scale(rx,ry);
     const gr=wash.createRadialGradient(0,0,0,0,0,1);
     gr.addColorStop(0,`rgba(${rgb},${alpha})`);gr.addColorStop(1,`rgba(${rgb},0)`);
     wash.fillStyle=gr;wash.fillRect(-1,-1,2,2);wash.restore();
   }
   for(let i=0;i<940;i++)stain(rand()*W,rand()*H,3+rand()**2*68,3+rand()**2*29,
     i%3===0?'152,122,82':i%3===1?'132,137,117':'236,229,214',.09+rand()*.21);
   for(const distance of [9.09-z0,z1-z0,z1-z0+4.32,perimeter-(9.1-z0)]){
     const corner=distance/perimeter*W;
     for(let i=0;i<50;i++)stain(corner+(rand()-.5)*17,rand()*H,.7+rand()**2*5,2+rand()**2*24,'127,91,54',.14+rand()*.28);
   }
   for(let i=0;i<5800;i++){
     wash.fillStyle=i%3===0?'#847b703b':'#ede3d02c';
     wash.fillRect(rand()*W,rand()*H,.55+rand()*1.65,.55+rand()*1.9);
   }
   // Water gathers where the lime meets the ledge. Each return has
   // the same damp line but the splash marks vary around the corners.
   for(let i=0;i<1400;i++){
     const x=rand()*W,reach=.045+.23*(.6+.24*Math.sin(x*.047)+.16*Math.sin(x*.115));
     const y=H*(1-(1.04+rand()**1.7*reach)/top);
     stain(x,y,.5+rand()**2*8,.9+rand()**2*9,i%3?'66,58,43':'128,76,40',.19+.57*rand());
   }
   for(const y of [1.75,2.70,3.65])for(let i=0;i<380;i++){
     const x=rand()*W,bottom=H*(1-(y-.136)/top),d=x*perimeter/W;
     // The lower bands stop at the window reveals.
     if(y<3.65&&(d<2.16||d>perimeter-2.16))continue;
     stain(x,bottom+rand()*3,1+rand()*7,1+rand()**3*15,'113,72,43',.065+rand()*.20);
   }
   const washTex=new THREE.CanvasTexture(washCanvas);washTex.colorSpace=THREE.SRGBColorSpace;washTex.anisotropy=8;
   const outerLime=new THREE.MeshStandardMaterial({map:washTex,bumpMap:washTex,bumpScale:.0021,roughness:.96});
   for(const wall of g.children.filter(o=>/^Shrine (left wall|right wall|rear wall|tall upper wall)/.test(o.name))){
     wall.updateMatrix();
     const geo=wall.geometry,{position,normal,uv}=geo.attributes,inside=[],outside=[],v=new THREE.Vector3();
     for(const face of geo.groups){
       const indices=Array.from(geo.index.array.subarray(face.start,face.start+face.count));
       const first=indices[0];v.fromBufferAttribute(position,first).applyMatrix4(wall.matrix);
       const nx=normal.getX(first),nz=normal.getZ(first);
       const side=nx*v.x>2.15,back=nz>.5&&Math.abs(v.z-z1)<.001;
       if(!side&&!back){inside.push(...indices);continue;}
       outside.push(...indices);
       for(const i of indices){
         v.fromBufferAttribute(position,i).applyMatrix4(wall.matrix);
         const along=back?z1-z0+2.16-v.x:nx>0?v.z-z0:perimeter-(v.z-z0);
         uv.setXY(i,along/perimeter,v.y/top);
       }
     }
     if(!outside.length)continue;
     geo.setIndex([...inside,...outside]);geo.clearGroups();
     geo.addGroup(0,inside.length,0);geo.addGroup(inside.length,outside.length,1);
     wall.material=[wall.material,outerLime];
   }

   // In the filmed tilt at 4:26–4:31 the side and rear returns read as one
   // painted moulding. Build in final room coordinates so neither the trim
   // nor its pattern stretches where the longer room joins the rear cap.
   const bandFront=6.96,bandBack=12.125,bandHalf=2.25,thickness=.10;
   const sideLength=bandBack-bandFront;
   function shrineBand(name,x,y,z,w,d){
     const mesh=b(name,x,y,z,w,.25,d,bandMat),{position,normal,uv}=mesh.geometry.attributes;
     for(let i=0;i<position.count;i++){
       const wx=x+position.getX(i),wz=z+position.getZ(i),nx=normal.getX(i),nz=normal.getZ(i);
       const along=nz>.5?sideLength+bandHalf-wx:nx<-.5?sideLength+2*bandHalf+bandBack-wz:wz-bandFront;
       const outward=nx*wx>2||nz>.5&&wz>bandBack-.001;
       uv.setXY(i,along/1.62,outward?position.getY(i)/.25+.5:.99);
     }
   }
   for(const y of [1.75,2.70,3.65]){
     shrineBand('Patterned shrine rear band',0,y,bandBack-thickness/2,2*bandHalf,thickness);
     for(const side of [-1,1]){
       const spans=side<0?(y===3.65?[[bandFront,bandBack-thickness]]:[[9.14,bandBack-thickness]]):
         (y===1.75?[[bandFront,bandBack-thickness]]:[[bandFront,7.16],[9.14,bandBack-thickness]]);
       for(const [a,e] of spans)shrineBand('Patterned shrine side band',side*(bandHalf-thickness/2),y,(a+e)/2,thickness,e-a);
     }
   }
   // 14.52.16 / 14.48.31 / 14.48.07: the west side stands on a moulded base about a metre high, a
   // ledge at room-floor level over a dentilled neck, a roll and three laterite courses.
   {const plinthMap=K.weatheredMap(144811,(u,v,n,g)=>{
      const height=1.22*(1-v);
      const stone=10*n(15,7)+6*n(87,27)+7*n(193,87)+7*g;
      const damp=1-courtSmooth(height+.14*n(7,5),.14,.95);
      const patch=.45*n(7,9)+.37*n(39,15)+.26*g;
      const algae=courtSmooth(patch+.45*damp,.16,.59);
      const level=188+stone-55*damp;
      return [level-69*algae,level+1-49*algae,level-9-93*algae];
    },512,192);
    const baseFinish=color=>new THREE.MeshStandardMaterial({map:plinthMap,bumpMap:plinthMap,bumpScale:.004,color,roughness:.92});
    const lime=baseFinish('#ffffff'),lat=baseFinish('#be9c78'),latLow=baseFinish('#bab574'),skin=baseFinish('#bcaa90');
    function course(name,x,y,z,w,h,d,finish=lime){
      const panel=b(name,x,y,z,w,h,d,finish),{position:p,uv,normal}=panel.geometry.attributes;
      for(let i=0;i<p.count;i++){
        const xw=x+p.getX(i),zw=z+p.getZ(i),yw=y+p.getY(i);
        const side=Math.abs(normal.getX(i))>.5,flat=Math.abs(normal.getY(i))>.5;
        uv.setXY(i,(side?zw:xw)/3.67,flat?zw/1.22:yw/1.22);
      }
    }
    course('Shrine west plinth ledge',-2.385,.96,9.475,.45,.12,5.15);course('Shrine west plinth ledge weathered top',-2.385,1.024,9.475,.45,.008,5.15,skin);
    course('Shrine west plinth neck',-2.335,.84,9.475,.35,.12,5.15);
    for(let z=6.99;z<12.01;z+=.18)course('Shrine west plinth dentil',-2.54,.84,z,.06,.06,.06);
    course('Shrine west plinth roll',-2.37,.73,9.475,.42,.10,5.15);
    for(const [x1,y,h,m] of [[-2.72,.575,.21,lat],[-2.78,.365,.21,lat],[-2.84,.148,.225,latLow]])course('Shrine west plinth laterite course',(x1-2.16)/2,y,9.475,-2.16-x1,h,5.15,m);
    K.blocker(-2.50,9.475,.68,5.15,.035,1.02);
    // 6:46–6:52: a pale hose follows the ground beside the existing corrugated sheet.
    // Two weathered rectangular pieces sit against the wall on the upper ledge.
    const wornSlab=greyCement.clone();wornSlab.color.set('#c0b3a4');
    const slab=b('West shrine ledge leaning worn slab',-2.280,1.237,7.42,.054,.43,.54,wornSlab);
    slab.rotation.z=-.40;
    const offcut=b('West shrine ledge dark upright offcut',-2.235,1.176,8.31,.040,.30,.28,'black');
    offcut.rotation.z=-.35;
    const hosePoints=[[-3.38,.059,7.34],[-3.30,.059,7.82],[-3.14,.059,8.28],[-3.04,.059,8.82],[-3.06,.059,9.39],[-3.02,.059,9.85],[-2.91,.23,10.23],[-2.81,.47,10.44],[-2.71,.68,10.66],[-2.66,.9,10.81],[-2.64,1.068,10.93],[-2.54,1.064,11.03],[-2.37,1.05,11.17]];
    const hoseCurve=new THREE.CatmullRomCurve3(hosePoints.map(p=>new THREE.Vector3(...p)));
    const hose=new THREE.Mesh(new THREE.TubeGeometry(hoseCurve,44,.022,8,false),new THREE.MeshStandardMaterial({color:'#958464',roughness:.89}));
    hose.name='West shrine plinth worn hose';g.add(hose);
    // Rear face (14.48.07 / 14.48.11): the same base, a little lower, with three white mouldings.
    course('Shrine rear plinth ledge',0,.89,12.25,5.22,.12,.41);course('Shrine rear plinth ledge weathered top',0,.954,12.25,5.22,.008,.41,skin);
    for(const [z1,y] of [[12.37,.76],[12.29,.62],[12.21,.48]])course('Shrine rear plinth white moulding',0,y,(12.04+z1)/2,5.10,.14,z1-12.04);
    course('Shrine rear plinth laterite base',0,.2225,(12.04+12.55)/2,5.22,.375,12.55-12.04,lat);
    K.blocker(0,12.30,5.22,.52,.035,.95);
    // East face (14.44.14 / 14.44.19): a mossy ledge over three white mouldings and a laterite base, with a kerb.
    const latRed=baseFinish('#c1846a'),mossSkin=baseFinish('#8b965f');
    course('Shrine east plinth ledge',2.385,.94,9.475,.45,.12,5.15);course('Shrine east plinth ledge moss',2.385,1.004,9.475,.45,.008,5.15,mossSkin);
    // VCD 4:32–4:35: curved brown pieces lie along the ledge and in a loose
    // heap on the red soil. Their size and material are approximate.
    {const shell=new THREE.SphereGeometry(1,10,5,0,Math.PI*2,Math.PI*.56,Math.PI*.44);
     const p=shell.attributes.position;
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
       p.setXYZ(i,x*(1+.09*Math.sin(5*z)),y+1+.08*(1+y)*Math.sin(7*x+4*z),z);
     }
     shell.computeVertexNormals();
     const pieces=new THREE.InstancedMesh(shell,new THREE.MeshStandardMaterial({roughness:1,side:THREE.DoubleSide}),54);
     const shades=[0x8b5740,0xb47e5e,0x965e48,0xa96c4f,0x714a39],color=new THREE.Color();
     let seed=434;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
     for(let i=0;i<pieces.count;i++){
       // Keep the loose fragments beside the wall, out of the turn back
       // into the hall. Leave room for the first rough stone support.
       const ledge=i<23,k=i-23,col=k%4,row=Math.floor(k/4);
       const x=ledge?2.31+.14*rand():2.953+.197*col+.05*(rand()-.5);
       let z=ledge?7.12+4.72*(i+.38*rand())/23:6.802+.187*row+.075*(rand()-.5);
       if(!ledge&&col===0&&Math.abs(z-7.35)<.26)z+=1.35;
       helper.rotation.set(rand()*.8-.4,2*Math.PI*rand(),rand()*.7-.35);
       helper.scale.set(.078+.028*rand(),.033+.026*rand(),.048+.036*rand());helper.position.set(0,0,0);helper.updateMatrix();
       // Seat even the tipped pieces on the model's finished surface.
       let low=Infinity;const v=new THREE.Vector3();
       for(let k=0;k<p.count;k++)low=Math.min(low,v.fromBufferAttribute(p,k).applyMatrix4(helper.matrix).y);
       helper.position.set(x,(ledge?1.008:.035)-low,z);helper.updateMatrix();
       pieces.setMatrixAt(i,helper.matrix);pieces.setColorAt(i,color.setHex(shades[i%shades.length]));
     }
     pieces.name='Brown husk fragments beside the God room';pieces.castShadow=pieces.receiveShadow=true;g.add(pieces);}
    for(const [x1,y] of [[2.53,.81],[2.45,.67],[2.37,.53]])course('Shrine east plinth white moulding',(2.16+x1)/2,y,9.475,x1-2.16,.14,5.15);
    course('Shrine east plinth laterite base',(2.16+2.50)/2,.2475,9.475,2.50-2.16,.425,5.15,latRed);
    course('Shrine east laterite kerb',2.76,.11,9.475,.12,.15,5.15,latRed);
    K.blocker(2.42,9.475,.52,5.15,.035,1.0);
    // 14.52.16 / 14.46.10: a black dado band runs along the side walls just above the ledge.
    const dado=baseFinish('#605953');
    course('Shrine west black dado',-2.164,1.145,9.475,.012,.25,4.95,dado);
    course('Shrine east black dado',2.164,1.11,9.475,.012,.22,4.95,dado);}
   const tall=K.hipRoof(g,'Shrine tall tiled roof',0,9.475,5.4,6.15,top,1.15);
   tall.traverse(o=>{if(o.isMesh&&/tiles$/.test(o.name)){o.material=o.material.clone();o.material.color.multiplyScalar(.7);}});
   for(let z=6.75;z<12.35;z+=.42)for(const side of [-1,1])K.beam(tall,'Shrine tall roof exposed rafter',[side*2.68,top-.1,z],[side*2.0,top+.19,z],.06,shrineTimber,.08);
  }
  // All tiny repeated timber, grille and furniture parts are instanced by material.
  const unitBox=new THREE.BoxGeometry(1,1,1),o=new THREE.Object3D();
  for(const [material,items] of batches) {
    const mesh=new THREE.InstancedMesh(unitBox,material,items.length);
    mesh.name='House repeated '+(material.name||'trim');
    items.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.ry,p.rz);o.scale.set(p.w,p.h,p.d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});
    mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
  }
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  K.labels.push({text:'Grandparents’ house',position:[0,7.8,2.5]},{text:'Open courtyard',position:[-3.2,1.0,11.8]},{text:'Family shrine',position:[0,3.9,8.0]},{text:'Tulsi',position:[-4.45,1.7,8]},{text:'Kitchen',position:[-10.2,3.25,15.2]});
  // 15.28.36 / 15.28.49: the west end bay carrying the outside stair is a pale-blue block from
  // ground to eaves, not white. (Local coordinates: the bay is x < -7.8.)
  {const paleBlue=K.M.plaster.clone();paleBlue.color.set('#a4d6de');const b3=new THREE.Box3();
   for(const o of g.children){if(!o.isMesh||!/^(Front room facade pier|Upper room front wall pier|Upper west gable pier|West exterior wall pier|Upper stair-side wall dark lower band)$/.test(o.name))continue;
     b3.setFromObject(o);if(b3.max.x<-8.1)o.material=o.name.includes('dark lower band')?o.material:paleBlue;}}
  // IMG_20130720_175312 and 'turning 135 degrees 2/3': large cloths hang
  // across the inner Naga bay. Attachment/size are estimates; keep the access
  // strip at z >= 3.0 clear and leave the owner's emptied sitting bays alone.
  {const drying=new THREE.Group();drying.name='Inner Naga bay hanging textiles';g.add(drying);
   const x0=-4.4,x1=-1.7,lineZ=2.65,lineY=x=>2.84-.08*Math.sin(Math.PI*(x-x0)/(x1-x0));
   const cord=new THREE.MeshStandardMaterial({name:'Inner bay worn drying cord',color:'#71644f',roughness:1});
   class DryingLine extends THREE.Curve{getPoint(t,target=new THREE.Vector3()){const x=x0+(x1-x0)*t;return target.set(x,lineY(x),lineZ);}}
   const rope=new THREE.Mesh(new THREE.TubeGeometry(new DryingLine(),40,.008,6,false),cord);rope.name='Inner Naga bay supported drying cord';rope.castShadow=rope.receiveShadow=true;drying.add(rope);
   // Both ends hang from retained ceiling joists (underside y 3.50).
   for(const x of [x0,x1]){
     K.beam(drying,'Inner drying line ceiling tie',[x,3.50,lineZ],[x,lineY(x),lineZ],.012,cord);
     K.box(drying,'Inner drying line joist cleat',x,3.515,lineZ,.07,.03,.10,verandaTimber);
   }
   function fabric(name,base,pattern=false){
     const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');c.fillStyle=base;c.fillRect(0,0,256,256);
     c.strokeStyle='#eee5d21c';c.lineWidth=1;for(let i=0;i<256;i+=4){c.beginPath();c.moveTo(i,0);c.lineTo(i,256);c.moveTo(0,i);c.lineTo(256,i);c.stroke();}
     c.strokeStyle='#59474e38';c.lineWidth=3;c.strokeRect(8,7,240,242);c.lineWidth=1;c.strokeRect(13,12,230,232);
     if(pattern){c.strokeStyle='#d3c0b54d';c.lineWidth=2;
       for(const [x,y] of [[66,69],[190,69],[66,193],[190,193]])for(let p=0;p<8;p++){
         const a=p*Math.PI/4;c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-15,-7,-16,-31,0,-36);c.bezierCurveTo(16,-31,15,-7,0,0);c.stroke();c.restore();
       }}
     const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
     return new THREE.MeshStandardMaterial({name,map,roughness:1});
   }
   const fabrics=[fabric('Inner bay faded cream woven cloth','#c9c2b2'),fabric('Inner bay charcoal woven cloth','#504b4c'),fabric('Inner bay faded sage woven cloth','#b0b6a7'),fabric('Inner bay muted rose patterned cloth','#ae8795',true)];
   for(const [left,right,length,kind] of [[-4.31,-3.74,1.12,0],[-3.72,-3.36,1.40,1],[-3.34,-2.84,1.17,2],[-2.82,-1.80,1.59,3]]){
     const nx=26,ny=30,pos=[],uv=[],indices=[],phase=left*7;
     for(let side=0;side<2;side++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
       const u=i/nx,t=j/ny,x=left+(right-left)*u;
       const fold=t*(.008+.055*t)*Math.sin(u*Math.PI*7+phase)+.014*t*t*Math.sin(u*Math.PI*13+phase);
       pos.push(x,lineY(x)-length*t-.018*Math.sin(u*Math.PI*3)*t*t,lineZ+fold+(side?-.003:.003));uv.push(u,1-t);
     }
     const layer=(nx+1)*(ny+1),quad=(a,b,c,d)=>indices.push(a,b,c,a,c,d);
     for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
       const a=j*(nx+1)+i,b=a+1,d=a+nx+1,c=d+1;
       quad(a,d,c,b);quad(a+layer,b+layer,c+layer,d+layer);
     }
     for(let i=0;i<nx;i++){quad(i,i+1,i+1+layer,i+layer);const a=ny*(nx+1)+i;quad(a,a+layer,a+1+layer,a+1);}
     for(let j=0;j<ny;j++){const a=j*(nx+1),b=a+nx,c=b+nx+1,d=a+nx+1;quad(a,a+layer,d+layer,d);quad(b,c,c+layer,b+layer);}
     const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
     const cloth=new THREE.Mesh(geo,fabrics[kind]);cloth.name='Inner Naga bay folded hanging cloth';cloth.castShadow=cloth.receiveShadow=true;drying.add(cloth);
   }
  }
  // Place the house (authored with its front door at x=0) at K.houseShiftX, with its navigation.
  const hs=K.houseShiftX||0;g.position.x+=hs;
  for(const c of K.colliders.slice(navStart.colliders)){c.minX+=hs;c.maxX+=hs;}
  for(const r of [...K.surfaces.slice(navStart.surfaces),...K.ramps.slice(navStart.ramps)])r.x+=hs;
  for(const l of K.labels.slice(navStart.labels))l.position=[l.position[0]+hs,l.position[1],l.position[2]];
  return g;
}
