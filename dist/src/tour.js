import * as THREE from 'three';

// Eye-height waypoints follow doors, aisles, stairs and the dry lake banks.
export function createPhotoTour(photos, supportY = null, houseShiftX = 0, templeShiftZ = 0) {
  const photo=key=>({p:[photos[key].p[0],photos[key].p[1]+1.62,photos[key].p[2]],look:photos[key].target,label:photos[key].caption.split(' · ').slice(1).join(' · '),fov:photos[key].fov||58,photo:key,hold:.75});
  // Waypoints inside the house are authored in house coordinates and follow its placement.
  const inHouse=p=>p[0]>-13&&p[0]<13&&p[2]>-1.5&&p[2]<25;
  // Waypoints and look targets inside the temple complex are authored in temple coordinates.
  const inTemple=p=>p[0]>20.1&&p[0]<58.4&&p[2]>-.6&&p[2]<46.5,tz=p=>inTemple(p)?[p[0],p[1],p[2]+templeShiftZ]:p;
  const at=(p,look,label)=>inHouse(p)?{p:[p[0]+houseShiftX,p[1],p[2]],look:[look[0]+houseShiftX,look[1],look[2]],label,hold:0}:{p:tz(p),look:tz(look),label,hold:0};
  const points=[
    photo('house'),
    at([0,2.07,-.8],[0,2,6],'Approaching the house'),
    at([0,2.07,3],[0,2,6],'Through the entrance'),
    photo('godroom'),
    at([-1.2,2.07,5.15],[-4.6,2,4.3],'Beside the God room'),
    at([-4.9,2.07,5.15],[-2.9,1.2,4.18],'The right entrance platform'),
    at([-3.12,1.695,5.15],[-3.12,1.5,7],'Down the north-south entry steps'),
    at([-3.12,1.655,7],[-3.7,1.5,11],'Down into the courtyard'),
    at([-3.7,1.655,7],[-3.7,1.5,12],'Around the courtyard'),
    photo('courtyard'),
    at([-3.6,1.655,13.95],[0,1.9,11.5],'Behind the God room'),
    at([3.9,1.655,13.88],[2.05,2,9.1],'Around the far side of the God room'), // 0.9 m clear of the pole supports
    at([3.9,1.655,7.1],[5.45,1.7,6.0],'Returning beside the God room'),
    at([5.45,1.655,7.0],[5.45,2,5.15],'Back up to the front hall'),
    at([5.45,2.07,5.15],[2.9,2,5.15],'Through the front hall'),
    at([2.9,2.07,5.15],[0,2,4.45],'Towards the house entrance'),
    at([0,2.07,4.45],[0,2,-5],'Leaving the house'),
    at([0,2.07,3],[0,2,-5],'Through the entrance'),
    at([0,2.07,.8],[0,2,-8],'Leaving the house'),
    at([0,1.671,-6],[15,2,-6],'Along the lane'),
    photo('laneleft'),
    at([25,1.671,-6],[39,3,2],'Walking to the temple'),photo('temple'),
    at([39,1.67,-4.2],[39,2,-1],'Approaching the projecting entrance'),
    at([39,1.82,.2],[39,2,5],'Entering the temple'),
    photo('templedoor'),
    at([39,1.72,9.5],[46,2,13],'Into the outer circuit'),
    at([45,1.72,10.1],[52,2,13],'The entrance-side shrines'),
    at([49.9,1.72,13.8],[51.3,1.7,44.5],'Along the outer circuit'),
    photo('templeoldwall'),
    at([50.0,1.72,25.6],[50.6,1.7,36],'Past the standing stone'),photo('templeouterreturn'),
    at([51.8,1.72,40.2],[56.2,3,39.5],'The three vaulted shrines'),photo('templeoutershrines'),
    photo('templeouterrear'),
    at([27.7,1.72,40.5],[25.5,2,39.5],'Around the rear of the temple'),
    at([27.86,1.72,22],[30,2,15],'Returning along the other side'),
    at([27.3,1.72,14],[34,2,13],'The shaded side hall'), // half a metre further from the round column it turns past
    at([33,1.72,13],[35,2,9],'Back to the front courtyard'),
    at([33,1.72,14.2],[39,2,14.2],'Past the lamp pillar'),
    at([37.7,1.72,14.2],[42,1.9,14.65],'To the inner doorway'),
    at([39,1.72,14.2],[39,2,20],'Entering the inner sanctum'),
    at([39,2.17,20.2],[34.5,2.25,20.2],'The inner stone aisles'),
    at([36.4,2.17,20.2],[33.2,2.24,20.7],'Across the inner hall'),
    at([35.2,2.17,20.2],[35.2,2.3,27.8],'Around the inner sanctum'),
    {...at([35.2,2.17,22.4],[34.35,2.34,27.2],'Beside the sanctum'),hold:.75},
    at([35.2,2.17,25.2],[35.5,2.1,30],'Along the west aisle'), // look up the aisle to the rear ledge (15.08.42), not into the grille beside the path
    at([35.2,2.17,27.8],[42.8,2.4,29.4],'Behind the sanctum'), // towards the rear ledge's columns, not along the sanctum's dark back wall
    at([41.7,2.17,27.8],[45,2.28,27.9],'Along the rear ledge'),
    at([42.8,2.17,27.8],[42.8,2.3,21],'Returning along the inner aisle'),
    {...at([42.8,2.17,21],[39,2.25,16.3],'The inner entrance'),hold:.75},
    at([42.8,2.17,20.2],[39,2,20.2],'Returning to the courtyard'),
    at([39,2.17,20.2],[39,2,13.6],'Leaving the inner sanctum'),
    at([39,1.72,13.6],[39,2,8],'The front courtyard'),
    at([40.6,1.72,14.3],[38.8,3.0,11.4],'Around the lamp plinth'),
    at([40.3,1.72,10.3],[39,2,6],'Back towards the entrance'), // clear of the little lamp canopy and its legs
    at([39,1.72,8.5],[39,2,3],'Returning inside'),
    at([39,1.82,3],[44.6,2,1.2],'Towards the upper gallery'),
    at([44.6,2.01,.8],[46.18,2.59,2.3],'Towards the upper gallery'),
    at([46.18,2.01,.45],[46.18,3.6,3],'The gallery stair'),
    at([46.18,2.04,1.1],[46.18,5.6,5.72],'Ascending to the gallery'),
    at([46.18,5.56,5.95],[45.46,5.68,8.45],'The temple upper gallery'),
    at([44.4,5.7,7.9],[46,2.6,16.5],'The inner temple building'),
    photo('templeleft'),
    // Step away from the balustrade to pass behind the roof posts,
    // then approach the opening in the middle bay.
    at([43.58,5.7,7.04],[44.65,2.34,18.94],'Across the upper gallery'),
    at([38.04,5.7,7.04],[38.78,2.43,18.94],'Above the lamp'),
    photo('templecenter'),photo('templeright'),
    at([37.52,5.7,6.95],[40.23,2.69,15.56],'From the balustrade'),
    at([39,5.7,6.92],[44.4,5.7,6.5],'Returning along the gallery'),
    at([44.4,5.7,5.95],[46.18,5.56,5.95],'Back to the gallery stair'),
    at([46.18,5.56,5.95],[46.18,2.23,1.35],'Descending the gallery stair'),
    at([46.18,2.23,1.35],[44.6,2.01,1.35],'The lower landing'),
    at([44.6,2.01,1.35],[44.6,2.01,3],'Towards the entrance'),
    at([44.6,2.01,3],[39,1.82,3],'Through the entrance hall'),
    at([39,1.82,3],[39,1.82,.2],'Leaving the temple'),
    at([39,1.82,.2],[39,1.67,-4.2],'Outside the temple'),
    at([39,1.67,-4.2],[49,2,-6.5],'Walking towards the lake'),
    at([49,1.671,-6.5],[53,2,-15],'Along the lake bank'),
    at([52.6,1.671,-6.9],[53,2.2,-20],'Rounding the lake corner'),
    at([52.6,2.106,-11.2],[56.2,2.4,-25],'Up the steps to the shop lawn'), // the lawn lies 0.45 m above the lane end
    at([56.2,2.106,-15],[56.2,2.4,-35],'Past the lakeside shop'),
    at([56.2,2.106,-33.5],[45,2.4,-37.4],'Around the far corner'),
    at([56.2,2.106,-39.4],[42,3,-2],'The opposite bank'),
    photo('templeacross'),
    at([37,3.052,-37.4],[39,3,0],'Up the gentle bank'),
    at([31.6,3.0,-37.4],[39,3,0],'Across the lake'),
    photo('lakeleft'),photo('lakemiddle'),photo('lakehouse'),
    at([8.6,3.0,-37.4],[0,3,1],'The house across the water'),
    at([3.2,3.052,-37.4],[0,3,1],'Down the bank'),
    at([-7,2.522,-37.4],[8,2,-23],'Around the western bank'),
    photo('shoplake'),
    at([-7.4,1.62,-16.7],[-2.1,3.15,1],'Back towards the house'),
  ];
  const qFor=point=>{const c=new THREE.PerspectiveCamera();c.position.set(...point.p);c.lookAt(new THREE.Vector3(...point.look));return c.quaternion.clone();};
  // Keep the horizon level when a turn also climbs or descends. Interpolate
  // the shortest yaw and the pitch independently, using the walk camera's axes.
  function levelTurn(span,t){
    const a=new THREE.Euler().setFromQuaternion(span.qa,'YXZ');
    const b=new THREE.Euler().setFromQuaternion(span.qb,'YXZ');
    const yaw=Math.atan2(Math.sin(b.y-a.y),Math.cos(b.y-a.y));
    a.set(THREE.MathUtils.lerp(a.x,b.x,t),a.y+yaw*t,0,'YXZ');
    return new THREE.Quaternion().setFromEuler(a);
  }
  // The opposite-bank photographs form a short, stationary panoramic turn.
  const route=points;
  const positions=route.map(p=>new THREE.Vector3(...p.p));
  const spans=[];let duration=0;
  for(let i=0;i<route.length;i++){
    const a=route[i],b=route[(i+1)%route.length];
    const distance=positions[i].distanceTo(positions[(i+1)%route.length]);
    const qa=qFor(a),qb=qFor(b);
    const travel=Math.max(.6,distance/3.5,qa.angleTo(qb)/(.65));
    spans.push({a,b,qa,qb,start:duration,hold:a.hold,travel});
    duration+=a.hold+travel;
  }
  // Shared velocities carry motion through viewpoints and round the corners.
  // Route clearance is checked against the scene geometry, including doorways.
  const velocities=positions.map((p,i)=>{
    if(route[i].hold>0)return new THREE.Vector3();
    const prev=(i+positions.length-1)%positions.length,next=(i+1)%positions.length;
    const incoming=p.clone().sub(positions[prev]),outgoing=positions[next].clone().sub(p);
    const speed=Math.min(incoming.length()/spans[prev].travel,outgoing.length()/spans[i].travel);
    const direction=incoming.normalize().add(outgoing.normalize()).multiplyScalar(.5);
    return direction.multiplyScalar(speed*.25);
  });
  function interpolate(positions,velocities,i,span,f){
    const next=(i+1)%positions.length,f2=f*f,f3=f2*f;
    return positions[i].clone().multiplyScalar(2*f3-3*f2+1)
      .addScaledVector(positions[next],-2*f3+3*f2)
      .addScaledVector(velocities[i],(f3-2*f2+f)*span.travel)
      .addScaledVector(velocities[next],(f3-f2)*span.travel);
  }
  function rawPosition(time){
    const t=((time%duration)+duration)%duration;
    const index=spans.findIndex(s=>t<s.start+s.hold+s.travel),i=index<0?spans.length-1:index,s=spans[i];
    const f=THREE.MathUtils.clamp((t-s.start-s.hold)/s.travel,0,1),f2=f*f;
    const position=interpolate(positions,velocities,i,s,f);
    if(supportY){
      // Resolve adjoining floor/step surfaces without accumulating frame-rate drift.
      for(let n=0;n<3;n++)position.y=supportY(position.x,position.z,position.y-1.62)+1.62;
    }
    return {position,s,f,f2,travelTime:t-s.start-s.hold};
  }
  function sample(time){
    const {position,s,f,f2,travelTime}=rawPosition(time),floorEye=position.y;
    if(supportY){
      // Glide over steps and platform edges: the eye height is averaged over about a second of travel
      // (it used to jump up to 1.4 m between two frames), but never sinks more than half a metre. Holds and
      // the half second either side of a waypoint keep the exact height, so photo compositions stay put.
      let sum=0,weight=0;for(let k=-3;k<=3;k++){const w=4-Math.abs(k);sum+=w*rawPosition(time+k*.15).position.y;weight+=w;}
      const g=THREE.MathUtils.clamp(Math.min(travelTime,s.travel-travelTime)/.5,0,1);
      position.y+=g*(Math.max(sum/weight,position.y-.5)-position.y);
    }
    const smooth=f2*(3-2*f);
    return {position,floorEye,quaternion:levelTurn(s,smooth),fov:58,label:f<.45?s.a.label:s.b.label,photo:s.a.photo||null};
  }
  // User's request: the tour opens once with a flight. From the raised far-bank view of
  // 15.26.12 it turns to the house, floats across the lake and lands on the lane before the
  // front door, then joins the loop at 'Along the lane'.
  const hx=houseShiftX;
  const introRoute=[
    {p:[-12.59,5.6,-42.85],look:[45,1,-5],label:'Across the lake from the far bank',hold:2.5,fov:39},
    {p:[-12.59,5.6,-42.85],look:[hx,3,1],label:'Towards the house',hold:.3,fov:44},
    {p:[-8.15,6.12,-30.62],look:[hx,3,1],label:'Over the lake',hold:0,fov:49},
    {p:[-2.17,5.58,-19.55],look:[hx,2.92,1],label:'Over the lake',hold:0,fov:54},
    {p:[hx,3.6,-11.35],look:[hx,2.65,1],label:'Towards the house',hold:0,fov:58},
    {p:[hx,1.671,-6],look:[hx,2.3,1],label:'In front of the house',hold:1.2,fov:58},
    {p:[0,1.671,-6],look:[15,2,-6],label:'Along the lane',hold:0,fov:58}];
  const introPositions=introRoute.map(p=>new THREE.Vector3(...p.p)),introSpans=[];let introDuration=0;
  for(let i=0;i<introRoute.length-1;i++){
    const a=introRoute[i],b=introRoute[i+1],qa=qFor(a),qb=qFor(b);
    const distance=introPositions[i].distanceTo(introPositions[i+1]);
    const travel=Math.max(.8,distance/(a.hold||b.hold?3.35:4.45),qa.angleTo(qb)/(distance===0 ? .38 : .5));
    introSpans.push({a,b,qa,qb,start:introDuration,hold:a.hold,travel});introDuration+=a.hold+travel;
  }
  // The opening turn is a true pivot. Carry velocity through the glide,
  // stopping at holds and at a change of direction on each axis. A rising
  // camera can crest the arc without braking horizontally or overshooting.
  const flightVelocities=introPositions.map((p,i)=>{
    const v=new THREE.Vector3();
    if(i===0||i===introSpans.length||introRoute[i].hold)return v;
    for(const axis of ['x','y','z']){
      const a=(p[axis]-introPositions[i-1][axis])/introSpans[i-1].travel;
      const b=(introPositions[i+1][axis]-p[axis])/introSpans[i].travel;
      if(a*b>0)v[axis]=2*a*b/(a+b);
    }
    return v;
  });
  const shot=new THREE.PerspectiveCamera(),aim=new THREE.Vector3(),target=new THREE.Vector3();
  function sampleIntro(time){
    const t=THREE.MathUtils.clamp(time,0,introDuration);
    const found=introSpans.findIndex(s=>t<s.start+s.hold+s.travel),i=found<0?introSpans.length-1:found,s=introSpans[i];
    const f=THREE.MathUtils.clamp((t-s.start-s.hold)/s.travel,0,1),smooth=f*f*(3-2*f);
    const position=interpolate(introPositions,flightVelocities,i,s,f);
    if(supportY)position.y=Math.max(position.y,supportY(position.x,position.z,position.y-1.62)+1.62);
    // Track the house continuously across the water. The stationary
    // panorama and the final turn to the lane use a level angular pan.
    let quaternion;
    if(i>0&&i<introSpans.length-1){
      aim.fromArray(s.a.look).lerp(target.fromArray(s.b.look),smooth);
      shot.position.copy(position);shot.lookAt(aim);quaternion=shot.quaternion.clone();
    }else quaternion=levelTurn(s,smooth);
    return {position,quaternion,fov:THREE.MathUtils.lerp(s.a.fov,s.b.fov,smooth),label:f<.45?s.a.label:s.b.label,photo:null};
  }
  return {duration,points,spans,sample,intro:{duration:introDuration,sample:sampleIntro,points:introRoute}};
}
