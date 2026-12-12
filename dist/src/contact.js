import * as THREE from 'three';

// Soft contact shade in world space. Bake the coverage of fixed walls, slabs
// and piers before static batching loses their individual boundaries. Mip levels
// give two footprints around a point without a second scene pass or screen effects.
export function bakeContacts(roots, roofs, renderer, phone) {
  const gl=renderer.getContext();
  const limit=gl.getParameter(gl.MAX_3D_TEXTURE_SIZE);
  const n=phone||limit<512?256:512, layers=n/8;
  // Keep the original resolution on joints inside the house. Only extend
  // along Z to include the opposite bank, within the device's texture limit.
  const rows=Math.min(limit,n*21/16),cell=89.6/n,dz=117.6/rows;
  const x0=-21, z0=-65, y0=-2.45;
  const data=new Uint8Array(n*rows*layers);
  const moving=new Set(roofs), box=new THREE.Box3(), size=new THREE.Vector3();
  const matrix=new THREE.Matrix4();
  function stamp(geometry,world){
    if(!geometry.boundingBox)geometry.computeBoundingBox();
    box.copy(geometry.boundingBox).applyMatrix4(world);
    const a=box.min,b=box.max;
    if(a.y>=y0+layers*cell||b.y<=y0)return;
    // An oblique beam is very poorly approximated by its bounding box.
    geometry.boundingBox.getSize(size);
    if(size.x*size.y*size.z*Math.abs(world.determinant())<.8*(b.x-a.x)*(b.y-a.y)*(b.z-a.z))return;
    const x=(a.x-x0)/cell,z=(a.z-z0)/dz,y=(a.y-y0)/cell;
    const X=(b.x-x0)/cell,Z=(b.z-z0)/dz,Y=(b.y-y0)/cell;
    const left=Math.max(0,Math.floor(x)),right=Math.min(n,X);
    const back=Math.max(0,Math.floor(z)),front=Math.min(rows,Z);
    const bottom=Math.max(0,Math.floor(y)),top=Math.min(layers,Y);
    if(left>=right||back>=front||bottom>=top)return;
    // Fractional voxel coverage keeps thin supports stable between grid lines.
    // Use the union of overlapping solids. Never repeatedly darken a joint.
    for(let j=bottom;j<top;j++){
      const h=Math.min(j+1,Y)-Math.max(j,y);
      for(let k=back;k<front;k++){
        const coverage=255*h*(Math.min(k+1,Z)-Math.max(k,z)),row=(j*rows+k)*n;
        for(let i=left;i<right;i++){
          const weight=coverage*(Math.min(i+1,X)-Math.max(i,x));
          if(weight>data[row+i])data[row+i]=weight;
        }
      }
    }
  }
  function visit(o){
    if(!o.visible||moving.has(o))return;
    if(o.isMesh&&!o.material.transparent&&
       (o.geometry.type==='BoxGeometry'||o.geometry.type==='CylinderGeometry')&&
       o.name!=='Far bank earth slope'){
      if(o.isInstancedMesh)for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,matrix);
        stamp(o.geometry,matrix.premultiply(o.matrixWorld));
      }
      else stamp(o.geometry,o.matrixWorld);
    }
    for(const child of o.children)visit(child);
  }
  for(const root of roots){root.updateMatrixWorld(true);visit(root);}
  const map=new THREE.Data3DTexture(data,n,rows,layers);
  map.format=THREE.RedFormat;map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.generateMipmaps=true;
  map.needsUpdate=true;
  return {map,shader:`
  vec3 contactSize=vec3(${n}.,${rows}.,${layers}.);
  vec3 contactUV=(vSkyP.xzy-vec3(${x0.toFixed(1)},${z0.toFixed(1)},${y0}))/vec3(89.6,117.6,11.2);
  if(all(greaterThan(contactUV,vec3(0.)))&&all(lessThan(contactUV,vec3(1.)))){
    vec3 offsetN=inverseTransformDirection(nonPerturbedNormal,viewMatrix).xzy/contactSize;
    float nearCover=textureLod(contactMap,contactUV+offsetN*1.27,.30).r;
    float farCover=textureLod(contactMap,contactUV+offsetN*2.54,1.30).r;
    skyKeep*=max(.39,1.-nearCover*.78-farCover*.56);
  }
`};
}
