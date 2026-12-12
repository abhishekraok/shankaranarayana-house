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
const temple = buildTemple(createKit());
temple.updateMatrixWorld(true);

function all(name) {
  const objects = [];
  temple.traverse(object => { if (object.name === name) objects.push(object); });
  return objects;
}
const bounds = object => new THREE.Box3().setFromObject(object);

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
console.log('Temple details passed: portico and shrine supports, soffit joins, tower and pier bearings, and recessed pond.');
