import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as THREE from '../dist/vendor/three.module.js';

// The geometry uses the production builders with a Canvas shim for procedural materials.
const context = new Proxy({
  getImageData: () => ({data: new Uint8ClampedArray(512 * 512 * 4)}),
  createLinearGradient: () => ({addColorStop() {}}),
  createRadialGradient: () => ({addColorStop() {}}),
}, {get: (object, key) => object[key] ?? (() => {})});
globalThis.document = {
  createElement: () => ({getContext: () => context}),
  createElementNS: () => ({addEventListener() {}, removeEventListener() {}}),
};
const threeURL = new URL('../dist/vendor/three.module.js', import.meta.url).href;
async function load(path) {
  const source = await fs.readFile(new URL(path, import.meta.url), 'utf8');
  const resolved = source.replace("from 'three'", `from '${threeURL}'`);
  return import('data:text/javascript;base64,' + Buffer.from(resolved).toString('base64'));
}
const {createKit} = await load('../dist/src/kit.js');
const {buildTemple} = await load('../dist/src/temple.js');
const kit = createKit();
const temple = buildTemple(kit);
temple.updateMatrixWorld(true);

function all(name) {
  const objects = [];
  temple.traverse(object => { if (object.name === name) objects.push(object); });
  return objects;
}
const bounds = object => new THREE.Box3().setFromObject(object);
const near = (a, b, tolerance = 1e-5) => Math.abs(a - b) < tolerance;
const beamEnd = (beam, sign) => beam.localToWorld(new THREE.Vector3(0, sign * beam.geometry.parameters.height / 2, 0));

const friezes = all('Courtyard portico passage frieze');
const panels = all('Courtyard portico passage relief panel');
assert.equal(friezes.length, 2);
assert.equal(panels.length, 14);
for (const frieze of friezes) {
  const back = bounds(frieze);
  const side = panels.filter(panel => Math.abs(panel.position.x - frieze.position.x) < .1);
  assert.equal(side.length, 7);
  const sorted = side.map(bounds).sort((a, b) => a.min.z - b.min.z);
  for (const [i, panel] of sorted.entries()) {
    assert.ok(back.intersectsBox(panel), 'Relief is embedded in the stone course');
    assert.ok(panel.min.z > back.min.z && panel.max.z < back.max.z, 'Relief stays within both ends');
    if (i) {
      const gap = panel.min.z - sorted[i - 1].max.z;
      assert.ok(gap > .07 && gap < .10, 'Reliefs are evenly spaced with stone between them');
    }
  }
}

const bands = all('Outer shrine gold niche border');
const paintings = all('Outer shrine blue painted recess');
const backings = all('Outer shrine pale niche backing');
const beams = all('Outer shrine niche pale blue scallops');
const rims = all('Outer shrine red semicircular vault rim');
const vaults = all('Outer shrine white barrel vault');
assert.deepEqual([bands.length, paintings.length, backings.length, beams.length, rims.length, vaults.length], [3, 3, 3, 3, 3, 3]);
for (const [i, band] of bands.entries()) {
  const bandBox = bounds(band);
  const backing = bounds(backings[i]);
  const frontBeam = bounds(beams[i]);
  assert.ok(bandBox.min.x - frontBeam.max.x > 1.4, 'Gold follows the rear niche wall, behind the beam');
  assert.ok(bandBox.intersectsBox(backing), 'Moulding is built into the plaster');
  assert.ok(bandBox.max.y < backing.max.y && bandBox.max.z < backing.max.z);
  const center = bandBox.getCenter(new THREE.Vector3());
  for (const [candidate, height] of [[band, bandBox.max.y - .045], [paintings[i], 2.45]]) {
    const ray = new THREE.Raycaster(new THREE.Vector3(frontBeam.max.x, height, center.z), new THREE.Vector3(1, 0, 0));
    const face = ray.intersectObjects([backings[i], band, paintings[i]])[0];
    assert.equal(face?.object, candidate, 'Arched trim and blue paint remain visible in front of their backing');
  }
  assert.ok(Math.abs(bounds(rims[i]).max.x - bounds(vaults[i]).min.x) < 1e-5, 'Red rim meets the white barrel vault');
}
const ceilingFinish = temple.getObjectByName('Entrance hall whitewashed ceiling under gallery').material;
for (const name of ['Upper gallery front bridge', 'Upper gallery stair landing']) {
  const deck = temple.getObjectByName(name);
  const box = bounds(deck);
  const center = box.getCenter(new THREE.Vector3());
  const fromBelow = new THREE.Raycaster(center.clone().setY(box.min.y - .03), new THREE.Vector3(0, 1, 0));
  const fromAbove = new THREE.Raycaster(center.clone().setY(box.max.y + .03), new THREE.Vector3(0, -1, 0));
  const soffit = fromBelow.intersectObject(deck)[0];
  const floor = fromAbove.intersectObject(deck)[0];
  assert.equal(deck.material[soffit.face.materialIndex], ceilingFinish, 'Gallery deck has a white soffit');
  assert.notEqual(deck.material[floor.face.materialIndex], ceilingFinish, 'Gallery deck retains its oxide walking surface');
  assert.ok(Math.abs(floor.point.y - 4.08) < 1e-5);
}
const bridge = bounds(temple.getObjectByName('Upper gallery front bridge'));
const landing = bounds(temple.getObjectByName('Upper gallery stair landing'));
const gallery = bounds(all('Upper gallery main floor').find(floor => bounds(floor).max.x > 42));
const sideStrip = bounds(temple.getObjectByName('Upper gallery stair-side strip'));
const extension = bounds(temple.getObjectByName('Upper gallery floor over the portico'));
const firstTread = bounds(temple.getObjectByName('Temple gallery access stair tread 1'));
const lastTread = bounds(temple.getObjectByName('Temple gallery access stair tread 22'));
assert.ok([bridge, landing].every(deck => near(deck.min.x, gallery.max.x) && near(deck.max.x, sideStrip.min.x)), 'Gallery decks butt the stairwell edges');
assert.ok(near(bridge.max.z, firstTread.min.z) && near(lastTread.max.z, landing.min.z), 'Stairs have continuous contact with the bridge and landing');
assert.ok(near(landing.max.z, extension.min.z), 'Upper landing joins the extension without a coplanar overlap');
for (const part of [...all('Rear carved column shaft'), ...all('Rear carved column abacus'), ...all('Rear carved column corbel')]) {
  assert.ok(bounds(part).max.x < landing.min.x - .03, 'Carved supports stay outside the handrail and upper steps');
}
for (const pier of all('Rear carved column foot')) assert.ok(near(bounds(pier).min.y, .85), 'Rear pier feet bear on the marble ledge');
for (const pier of all('Rear carved column abacus')) assert.ok(near(bounds(pier).max.y, 3.886), 'Rear pier capitals reach the whitewashed soffit');

const gallerySheet = all('Courtyard gallery dark corrugated sheet');
assert.equal(gallerySheet.length, 1, 'Corrugations are covered by one continuous solid');
const roofRay = (x, y, z, vertical) => new THREE.Raycaster(new THREE.Vector3(x, y, z), new THREE.Vector3(0, vertical, 0));
for (const z of [7.15, 9.5, 13.7]) {
  for (let i = 0; i < 79; i++) {
    const x = 35.74 + .16 * i;
    const top = roofRay(x, 8, z, -1).intersectObjects(gallerySheet)[0];
    const underside = roofRay(x, 6, z, 1).intersectObjects(gallerySheet)[0];
    assert.ok(top && underside && near(top.point.y - underside.point.y, .035), 'The former seams are closed on both faces of the sheet');
  }
}
for (const rafter of all('Courtyard gallery exposed timber rafter')) {
  const top = roofRay(rafter.position.x, 8, 9.5, -1).intersectObject(rafter)[0];
  const underside = roofRay(rafter.position.x, 6, 9.5, 1).intersectObjects(gallerySheet)[0];
  assert.ok(top.point.y >= underside.point.y && top.point.y < underside.point.y + .012, 'The rafter bears the closure without poking through it');
}

const board = temple.getObjectByName('Temple name board box');
const boardBox = bounds(board);
const feet = all('Temple name board mounting foot').map(bounds);
const angles = all('Temple name board mounting angle').map(bounds);
const coping = all('Upper stair well red coping').map(bounds).find(box => box.max.x - box.min.x > 3);
assert.equal(feet.length, 2);
for (const [i, foot] of feet.entries()) {
  assert.ok(near(foot.min.y, coping.max.y) && foot.min.z > coping.min.z && foot.max.z < coping.max.z, 'The board feet sit on the red coping');
  assert.ok(angles[i].intersectsBox(boardBox) && angles[i].intersectsBox(foot), 'Both angles bridge the enclosure to its feet');
}
for (const from of [-1, 1]) {
  const center = boardBox.getCenter(new THREE.Vector3());
  center.z += from * .7;
  const ray = new THREE.Raycaster(center, new THREE.Vector3(0, 0, -from));
  const face = ray.intersectObjects([board, ...all('Temple name board blue face'), ...all('Temple name board lettering')])[0];
  assert.equal(face?.object.name, from < 0 ? 'Temple name board lettering' : 'Temple name board box');
}

const frontWall = all('Entrance upper enclosed room wall');
const windowBars = all('Upper hall white horizontal window bars');
const windowParts = [...frontWall, ...windowBars, ...all('Entrance upper timber window frame')];
for (const x of [42.7, 45]) {
  const fromInside = new THREE.Raycaster(new THREE.Vector3(x, 5.32, 5.2), new THREE.Vector3(0, 0, -1));
  assert.equal(fromInside.intersectObjects(windowParts).length, 0, 'Daylight passes between the upper window bars');
  assert.ok(kit.colliders.some(collider => collider.minX < x && collider.maxX > x && collider.minZ < 4.28 && collider.maxZ > 4.28 && collider.top > 5.32), 'The existing wall collision keeps the window unavailable to walkers');
}
const betweenWindows = new THREE.Raycaster(new THREE.Vector3(43.85, 5.32, 5.2), new THREE.Vector3(0, 0, -1));
assert.equal(betweenWindows.intersectObjects(windowParts)[0]?.object.name, 'Entrance upper enclosed room wall');

const pole = bounds(temple.getObjectByName('Separate pale metal pole'));
const plinth = bounds(temple.getObjectByName('Lamp dark lower plinth'));
assert.ok(near(pole.min.y, plinth.max.y), 'Peg pole bears on the lamp plinth');
const lampRoof = temple.getObjectByName('Small lamp shelter roof');
assert.ok(!pole.intersectsBox(bounds(lampRoof)), 'Peg pole clears the small roof on the opposite side of the lamp');
for (const leg of all('Lamp shelter slender leg')) {
  const tip = lampRoof.worldToLocal(beamEnd(leg, 1));
  assert.ok(Math.abs(tip.x) < .65 && Math.abs(tip.z) < .61 && tip.y > -.035 && tip.y < .035, 'Each canopy leg ends inside the timber bearing');
}

const drum = temple.getObjectByName('Suspended temple drum');
const chainLow = beamEnd(temple.getObjectByName('Temple drum hanging chain'), 1);
const straps = all('Temple drum rim suspension strap');
assert.equal(straps.length, 2);
for (const strap of straps) {
  assert.ok(beamEnd(strap, -1).distanceTo(chainLow) < 1e-5, 'Both straps join the hanging chain');
  const rim = drum.worldToLocal(beamEnd(strap, 1));
  assert.ok(near(Math.hypot(rim.x, rim.z), .45) && near(rim.y, .325), 'Strap attaches at the drum rim');
}
const innerWrap = temple.getObjectByName('Inner drum red cloth band');
const smallWrap = temple.getObjectByName('Inner smaller drum orange cloth sleeve');
const drumGap = Math.hypot(innerWrap.position.x - smallWrap.position.x, innerWrap.position.y - smallWrap.position.y);
assert.ok(drumGap > innerWrap.geometry.parameters.radiusTop + smallWrap.geometry.parameters.radiusTop + .015, 'The sanctum drums hang near each other with clearance');
for (const strap of all('Inner small drum red suspension')) {
  const bottom = beamEnd(strap, 1);
  assert.ok(near(bottom.y, smallWrap.position.y + .22) && near(bottom.x, smallWrap.position.x), 'Small drum is carried by the bands around its sleeve');
}

const facade = bounds(temple.getObjectByName('Inner doorway overhead wall'));
const canopies = [...all('Inner veranda flat cornice'), ...all('Inner central entrance projecting canopy')];
for (const canopy of canopies) {
  const edge = bounds(canopy).max.z;
  assert.ok(edge >= facade.min.z && edge <= facade.max.z - .005, 'Veranda stone ends within the wall');
}

const tiers = all('Inner tower dark tier');
const towerOrnaments = all('Inner tower stone niche moulded arch');
assert.equal(tiers.length, 5);
assert.equal(towerOrnaments.length, 16);
for (const arch of towerOrnaments) {
  assert.ok(tiers.some(tier => bounds(tier).intersectsBox(bounds(arch))), 'Stone arch is mounted to its tower tier');
}
const hallPiers = all('Inner hall carved stone column shaft');
const hallCaps = all('Inner hall carved stone column stone collar');
assert.equal(hallPiers.length, 4);
for (const [i, shaft] of hallPiers.entries()) {
  const box = bounds(shaft);
  const cap = bounds(hallCaps[i]);
  assert.ok(Math.abs(box.min.y - 2.11) < 1e-5 && Math.abs(cap.max.y - 3.69) < 1e-5, 'Pier bearings stay at the pedestal and ceiling downstand');
}
const {buildLandscape} = await load('../dist/src/landscape.js');
const landscape = buildLandscape(createKit(), {mobile: true});
landscape.updateMatrixWorld(true);
const water = landscape.getObjectByName('Temple small pond recessed water');
const pondVerge = landscape.getObjectByName('Temple pond grassy verge');
const copingLedge = landscape.getObjectByName('Temple small pond inner coping ledge');
const waterBox = bounds(water);
const pond = waterBox.getCenter(new THREE.Vector3());
assert.ok(water.material.isMeshStandardMaterial && water.material.map, 'Phone pond uses one textured surface');
assert.ok(!water.isReflector && waterBox.max.y < -.7, 'Pond water is recessed without a reflection pass');
assert.ok(pondVerge.material.transparent && !pondVerge.material.depthWrite, 'Grass fades into the earth without a hard border');
const down = (dx, dz) => new THREE.Raycaster(new THREE.Vector3(pond.x + dx, 2, pond.z + dz), new THREE.Vector3(0, -1, 0));
for (const [dx, dz] of [[0, 0], [-1.3, 0], [1.3, 0], [0, 1.6]]) {
  const hit = down(dx, dz).intersectObjects([water, pondVerge, copingLedge])[0];
  assert.equal(hit?.object, water, 'Grass and coping stay clear of the open basin');
}
assert.equal(down(0, 1.83).intersectObjects([water, copingLedge])[0]?.object, copingLedge, 'The inner ledge sits below the rim and above the water');
console.log('Temple details passed: shrine supports, gallery joins, board and drum mounts, windows, lamp bearings, and recessed pond.');
