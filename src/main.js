import * as THREE from 'three';
import './style.css';

const root = document.querySelector('#game-root');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aab91);
scene.fog = new THREE.Fog(0x9aab91, 18, 78);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 150);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
root.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdde8d0, 0x34412d, 2.0));
const sun = new THREE.DirectionalLight(0xffe2b5, 2.2);
sun.position.set(-12, 20, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x536347, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x493c2c, roughness: 1 });
const leafMats = [0x314a35, 0x40583b, 0x536743].map(color => new THREE.MeshStandardMaterial({ color, roughness: 1 }));
for (let i = 0; i < 95; i++) {
  const x = (Math.random() - .5) * 92, z = (Math.random() - .5) * 92;
  if (Math.abs(x) < 5 && Math.abs(z) < 7) continue;
  const h = 2.8 + Math.random() * 3.5;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16, .28, h * .55, 7), trunkMat);
  trunk.position.set(x, h * .275, z); trunk.castShadow = true;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.15 + Math.random() * .65, h, 8), leafMats[i % leafMats.length]);
  crown.position.set(x, h * .75, z); crown.castShadow = true; scene.add(trunk, crown);
}

// Small ground details add depth without expensive high-poly scenery.
const rockMat = new THREE.MeshStandardMaterial({ color: 0x666b58, roughness: 1 });
const grassMat = new THREE.MeshStandardMaterial({ color: 0x78845a, roughness: 1, side: THREE.DoubleSide });
for (let i = 0; i < 65; i++) {
  const x = (Math.random() - .5) * 88, z = (Math.random() - .5) * 88;
  if (Math.abs(x) < 4 && Math.abs(z) < 6) continue;
  if (i % 3 === 0) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(.25 + Math.random() * .38, 0), rockMat);
    rock.position.set(x, .18, z); rock.scale.y = .55; rock.castShadow = true; scene.add(rock);
  } else {
    const tuft = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(.055, .48 + Math.random() * .25, 4), grassMat);
      blade.position.set((j - 1) * .12, .22, (Math.random() - .5) * .16);
      blade.rotation.z = (Math.random() - .5) * .35; tuft.add(blade);
    }
    tuft.position.set(x, 0, z); scene.add(tuft);
  }
}

// Build 005: richer forest floor, undergrowth, fallen timber and a readable woodland trail.
const undergrowthMats = [0x293e2c, 0x3b5032, 0x52613a].map(color => new THREE.MeshStandardMaterial({ color, roughness: 1 }));
const barkLight = new THREE.MeshStandardMaterial({ color: 0x59432f, roughness: 1 });
const pathMat = new THREE.MeshStandardMaterial({ color: 0x74634a, roughness: 1 });
const path = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 100), pathMat);
path.rotation.x = -Math.PI / 2; path.position.set(0, .012, -5); path.receiveShadow = true; scene.add(path);
for (let i = 0; i < 110; i++) {
  const x = (Math.random() - .5) * 86, z = (Math.random() - .5) * 86;
  if (Math.abs(x) < 4.2 && Math.abs(z) < 9) continue;
  const bush = new THREE.Group();
  const count = 3 + Math.floor(Math.random() * 4);
  for (let j = 0; j < count; j++) {
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(.22 + Math.random() * .25, 0), undergrowthMats[(i + j) % undergrowthMats.length]);
    leaf.position.set((Math.random() - .5) * .65, .22 + Math.random() * .38, (Math.random() - .5) * .65);
    leaf.scale.y = .7 + Math.random() * .7;
    leaf.castShadow = true; bush.add(leaf);
  }
  bush.position.set(x, 0, z); scene.add(bush);
}
for (let i = 0; i < 18; i++) {
  const log = new THREE.Mesh(new THREE.CylinderGeometry(.12, .17, 1.4 + Math.random() * 1.8, 7), barkLight);
  log.rotation.z = Math.PI / 2 + (Math.random() - .5) * .22;
  log.rotation.y = Math.random() * Math.PI;
  log.position.set((Math.random() - .5) * 78, .18, (Math.random() - .5) * 78);
  if (Math.abs(log.position.x) < 5 && Math.abs(log.position.z) < 8) continue;
  log.castShadow = true; log.receiveShadow = true; scene.add(log);
}

const mat = (color, roughness = .85, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const hunterMats = {
  jacket: mat(0x4d5b3e), vest: mat(0x343d2b), pants: mat(0x343a30),
  skin: mat(0xb88765), boots: mat(0x24251e), straps: mat(0x20251d),
  cloth: mat(0x737a58), metal: mat(0x303638, .45, .65), wood: mat(0x60452d)
};
function addCapsule(parent, material, radius, length, position, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 8), material);
  mesh.position.set(...position); mesh.rotation.set(...rotation); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh);
  return mesh;
}
function addBox(parent, material, size, position, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position); mesh.rotation.set(...rotation); mesh.castShadow = true; parent.add(mesh); return mesh;
}
function addLimb(parent, material, radius, length, x, y, z) {
  const pivot = new THREE.Group(); pivot.position.set(x, y, z); parent.add(pivot);
  addCapsule(pivot, material, radius, length, [0, -length * .48, 0]);
  return pivot;
}

// Third-person hunter: layered field clothing, boots, gloves, pack and a visible rifle silhouette.
const player = new THREE.Group();
const torso = addCapsule(player, hunterMats.jacket, .34, .72, [0, 1.02, 0]);
const vest = addBox(player, hunterMats.vest, [.57, .57, .25], [0, 1.08, -.035]);
addBox(player, hunterMats.straps, [.09, .64, .27], [-.18, 1.08, -.04], [0, 0, -.12]);
addBox(player, hunterMats.straps, [.09, .64, .27], [.18, 1.08, -.04], [0, 0, .12]);
const neck = new THREE.Mesh(new THREE.CylinderGeometry(.105, .12, .18, 10), hunterMats.skin);
neck.position.set(0, 1.52, 0); player.add(neck);
const head = new THREE.Mesh(new THREE.SphereGeometry(.205, 16, 12), hunterMats.skin);
head.position.set(0, 1.72, -.025); head.castShadow = true; player.add(head);
const cap = new THREE.Mesh(new THREE.SphereGeometry(.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hunterMats.cloth);
cap.position.set(0, 1.82, -.015); player.add(cap);
addBox(player, hunterMats.cloth, [.38, .045, .28], [0, 1.79, -.09]);
const pack = addBox(player, hunterMats.straps, [.43, .53, .23], [0, 1.02, .28]);
addBox(player, hunterMats.cloth, [.36, .12, .04], [0, 1.12, .405]);
addBox(player, hunterMats.straps, [.65, .12, .32], [0, .68, 0]);

const legPivots = [
  addLimb(player, hunterMats.pants, .13, .42, -.18, .68, 0),
  addLimb(player, hunterMats.pants, .13, .42, .18, .68, 0)
];
const bootL = addBox(legPivots[0], hunterMats.boots, [.25, .16, .38], [0, -.61, -.075]);
const bootR = addBox(legPivots[1], hunterMats.boots, [.25, .16, .38], [0, -.61, -.075]);
const armPivots = [
  addLimb(player, hunterMats.jacket, .105, .34, -.37, 1.32, -.03),
  addLimb(player, hunterMats.jacket, .105, .34, .37, 1.32, -.03)
];
for (const arm of armPivots) {
  addCapsule(arm, hunterMats.skin, .085, .12, [0, -.43, -.015]);
}
const rifle = new THREE.Group();
addBox(rifle, hunterMats.wood, [.13, .13, .62], [.02, -.02, -.31]);
addBox(rifle, hunterMats.metal, [.075, .075, .72], [.02, .035, -.91]);
addBox(rifle, hunterMats.metal, [.12, .16, .22], [.02, -.04, -.61]);
addBox(rifle, hunterMats.wood, [.11, .22, .16], [.02, -.17, -.08]);
rifle.position.set(.25, 1.19, -.36); rifle.rotation.x = -.08; player.add(rifle);
scene.add(player);

// Detailed deer with torso, neck, muzzle, ears, antlers, four articulated legs and hooves.
const deer = [];
const deerMats = {
  coat: mat(0x93663e), light: mat(0xb98b5d), dark: mat(0x4a3022),
  belly: mat(0xd3c2a0), horn: mat(0x594735), hoof: mat(0x29251f),
  eye: mat(0x17130f), nose: mat(0x29201b)
};
function createDeer(index) {
  const animal = new THREE.Group();
  addCapsule(animal, deerMats.coat, .25, .62, [0, .91, .03], [Math.PI / 2, 0, 0]);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(.23, 12, 9), deerMats.belly);
  belly.scale.set(.88, .48, 1.35); belly.position.set(0, .78, .05); animal.add(belly);
  const rump = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 10), deerMats.light);
  rump.scale.set(1, .85, .82); rump.position.set(0, .99, .38); animal.add(rump);
  addCapsule(animal, deerMats.coat, .115, .38, [0, 1.13, -.36], [-.48, 0, 0]);
  const headGroup = new THREE.Group(); headGroup.position.set(0, 1.34, -.55); animal.add(headGroup);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 10), deerMats.light);
  skull.scale.set(.85, 1.05, 1.2); headGroup.add(skull);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(.095, 10, 8), deerMats.light);
  muzzle.position.set(0, -.055, -.17); muzzle.scale.set(.8, .72, 1.25); headGroup.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), deerMats.nose);
  nose.position.set(0, -.045, -.27); headGroup.add(nose);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), deerMats.eye);
    eye.position.set(side * .145, .035, -.09); headGroup.add(eye);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(.075, .28, 6), deerMats.light);
    ear.position.set(side * .18, .12, .02); ear.rotation.z = side * -.75; ear.rotation.x = -.3; headGroup.add(ear);
    // Branched antlers, kept compact for a clean silhouette on mobile.
    const antlerBase = new THREE.Mesh(new THREE.CylinderGeometry(.025, .04, .24, 6), deerMats.horn);
    antlerBase.position.set(side * .085, .18, .015); antlerBase.rotation.z = side * -.18; headGroup.add(antlerBase);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.012, .025, .34, 6), deerMats.horn);
    beam.position.set(side * .16, .34, .015); beam.rotation.z = side * -.42; headGroup.add(beam);
    const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(.009, .018, .17, 5), deerMats.horn);
    tine1.position.set(side * .24, .43, .015); tine1.rotation.z = side * -.95; headGroup.add(tine1);
    const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(.008, .015, .14, 5), deerMats.horn);
    tine2.position.set(side * .11, .47, .015); tine2.rotation.z = side * .08; headGroup.add(tine2);
  }
  const legs = [];
  for (const x of [-.17, .17]) for (const z of [-.34, .36]) {
    const leg = new THREE.Group(); leg.position.set(x, .78, z); animal.add(leg);
    addCapsule(leg, deerMats.light, .055, .31, [0, -.19, 0]);
    const lower = new THREE.Group(); lower.position.set(0, -.38, 0); leg.add(lower);
    addCapsule(lower, deerMats.coat, .035, .27, [0, -.15, 0]);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(.055, .07, .09, 6), deerMats.hoof);
    hoof.position.set(0, -.32, -.015); lower.add(hoof);
    legs.push({ upper: leg, lower });
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.07, .22, 6), deerMats.belly);
  tail.position.set(0, 1.02, .67); tail.rotation.x = -.85; animal.add(tail);
  animal.position.set((Math.random() - .5) * 25, 0, -8 - Math.random() * 25);
  scene.add(animal);
  return { mesh: animal, legs, head: headGroup, direction: Math.random() * Math.PI * 2, speed: .7 + Math.random() * .45, alive: true, fleeing: 0, phase: Math.random() * 6.28 };
}
for (let i = 0; i < 5; i++) deer.push(createDeer(i));

const state = { running: false, seconds: 600, ammo: 8, reserve: 32, score: 0, moveX: 0, moveY: 0, keys: {}, yaw: 0 };
const $ = id => document.getElementById(id);
const message = text => { $('message').textContent = text; };
$('start').addEventListener('click', () => {
  $('start-screen').classList.add('hidden'); state.running = true;
  message('Swipe right to look. Move quietly—watch for wildlife.');
});
$('again').addEventListener('click', () => location.reload());

function shoot() {
  if (!state.running) return;
  if (state.ammo < 1) {
    message('Empty magazine. Reloading...');
    if (state.reserve > 0) setTimeout(() => { state.ammo = 8; state.reserve = Math.max(0, state.reserve - 8); updateHud(); }, 800);
    return;
  }
  state.ammo--;
  const forward = new THREE.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
  let target = null, best = Infinity;
  for (const animal of deer) {
    if (!animal.alive) continue;
    const delta = animal.mesh.position.clone().sub(player.position); delta.y = 0;
    const distance = delta.length();
    if (distance > 28 || distance < .1) continue;
    const alignment = forward.dot(delta.normalize());
    if (alignment > .94 && distance < best) { best = distance; target = animal; }
  }
  if (target) {
    target.alive = false; scene.remove(target.mesh); state.score++;
    message('Clean hit. Animal tracked.');
  } else message('Missed. Aim the centre of the screen at an animal.');
  updateHud();
}
$('fire').addEventListener('pointerdown', event => { event.preventDefault(); event.stopPropagation(); shoot(); });

const zone = $('stick-zone'), knob = $('stick-knob');
let stickPointer = null;
function setStick(event) {
  const rect = zone.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2), dy = event.clientY - (rect.top + rect.height / 2);
  const length = Math.max(1, Math.hypot(dx, dy)), scale = Math.min(1, 34 / length);
  const x = dx * scale, y = dy * scale;
  knob.style.transform = `translate(${x}px, ${y}px)`;
  state.moveX = x / 34; state.moveY = y / 34;
}
zone.addEventListener('pointerdown', event => { event.preventDefault(); stickPointer = event.pointerId; zone.setPointerCapture(stickPointer); setStick(event); });
zone.addEventListener('pointermove', event => { if (event.pointerId === stickPointer) setStick(event); });
function releaseStick() { stickPointer = null; state.moveX = 0; state.moveY = 0; knob.style.transform = 'translate(0, 0)'; }
zone.addEventListener('pointerup', releaseStick); zone.addEventListener('pointercancel', releaseStick);

let lookPointer = null, lastLookX = 0;
root.addEventListener('pointerdown', event => {
  if (event.target.closest('#fire, #stick-zone, #start-screen, #end-screen')) return;
  if (event.clientX < innerWidth * .42) return;
  lookPointer = event.pointerId; lastLookX = event.clientX;
});
root.addEventListener('pointermove', event => {
  if (event.pointerId !== lookPointer) return;
  const dx = event.clientX - lastLookX; lastLookX = event.clientX;
  state.yaw -= dx * .006;
});
function releaseLook(event) { if (event.pointerId === lookPointer) lookPointer = null; }
root.addEventListener('pointerup', releaseLook); root.addEventListener('pointercancel', releaseLook);

addEventListener('keydown', event => { state.keys[event.key.toLowerCase()] = true; if (event.code === 'Space') shoot(); });
addEventListener('keyup', event => { state.keys[event.key.toLowerCase()] = false; });
function updateHud() {
  $('ammo').textContent = `${String(state.ammo).padStart(2, '0')} / ${String(state.reserve).padStart(2, '0')}`;
  $('score').textContent = String(state.score).padStart(2, '0');
}
function endGame() {
  state.running = false;
  $('report').textContent = `You tracked ${state.score} animal(s). The forest keeps its secrets.`;
  $('end-screen').classList.remove('hidden');
}
let previous = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - previous) / 1000, .04); previous = now;
  if (state.running) {
    state.seconds -= dt;
    if (state.seconds <= 0) { state.seconds = 0; endGame(); }
    const kx = (state.keys.d || state.keys.arrowright ? 1 : 0) - (state.keys.a || state.keys.arrowleft ? 1 : 0);
    const ky = (state.keys.s || state.keys.arrowdown ? 1 : 0) - (state.keys.w || state.keys.arrowup ? 1 : 0);
    const mx = THREE.MathUtils.clamp(state.moveX + kx, -1, 1);
    const forwardInput = THREE.MathUtils.clamp(-state.moveY - ky, -1, 1);
    const sin = Math.sin(state.yaw), cos = Math.cos(state.yaw);
    const worldX = mx * cos - forwardInput * sin;
    const worldZ = -mx * sin - forwardInput * cos;
    const len = Math.max(1, Math.hypot(worldX, worldZ));
    const moving = Math.abs(mx) + Math.abs(forwardInput) > .1;
    player.position.x += worldX / len * 4.2 * dt;
    player.position.z += worldZ / len * 4.2 * dt;
    player.position.x = THREE.MathUtils.clamp(player.position.x, -42, 42);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -42, 42);
    if (moving) {
      player.rotation.y = Math.atan2(-worldX, -worldZ);
      const gait = Math.sin(now * .012) * Math.min(1, Math.hypot(mx, forwardInput));
      legPivots[0].rotation.x = gait * .55; legPivots[1].rotation.x = -gait * .55;
      armPivots[0].rotation.x = -gait * .22; armPivots[1].rotation.x = gait * .22;
      player.position.y = Math.abs(gait) * .025;
    } else {
      legPivots.forEach(p => p.rotation.x = THREE.MathUtils.damp(p.rotation.x, 0, 8, dt));
      armPivots.forEach(p => p.rotation.x = THREE.MathUtils.damp(p.rotation.x, 0, 8, dt));
      player.position.y = THREE.MathUtils.damp(player.position.y, 0, 8, dt);
    }
    for (const animal of deer) {
      if (!animal.alive) continue;
      const away = animal.mesh.position.clone().sub(player.position); away.y = 0;
      const distance = away.length();
      if (distance < 14 && distance > .01) {
        animal.direction = Math.atan2(away.x, away.z);
        animal.fleeing = 3.5;
      }
      if (animal.fleeing > 0) {
        animal.fleeing = Math.max(0, animal.fleeing - dt);
        animal.speed = THREE.MathUtils.lerp(animal.speed, 5.2, Math.min(1, dt * 3.5));
        if (distance < 18 && distance > .01) animal.direction = Math.atan2(away.x, away.z);
      } else {
        animal.speed = THREE.MathUtils.lerp(animal.speed, 1.0, Math.min(1, dt * 1.5));
        animal.direction += (Math.random() - .5) * .65 * dt;
      }
      animal.mesh.position.x += Math.sin(animal.direction) * animal.speed * dt;
      animal.mesh.position.z += Math.cos(animal.direction) * animal.speed * dt;
      animal.mesh.position.x = THREE.MathUtils.clamp(animal.mesh.position.x, -48, 48);
      animal.mesh.position.z = THREE.MathUtils.clamp(animal.mesh.position.z, -48, 48);
      animal.mesh.rotation.y = animal.direction + Math.PI;
      animal.phase += dt * (animal.fleeing > 0 ? 13 : 4);
      const stride = Math.sin(animal.phase) * (animal.fleeing > 0 ? .75 : .18);
      animal.legs.forEach((leg, index) => {
        const swing = stride * (index < 2 ? 1 : -1);
        leg.upper.rotation.x = swing;
        leg.lower.rotation.x = Math.max(0, -swing) * .8;
      });
      animal.head.rotation.x = animal.fleeing > 0 ? -.12 : Math.sin(now * .0015 + animal.phase) * .035;
    }
    camera.position.set(player.position.x + Math.sin(state.yaw) * 8.2, player.position.y + 5.2, player.position.z + Math.cos(state.yaw) * 8.2);
    camera.lookAt(player.position.x - Math.sin(state.yaw) * 2.5, player.position.y + .9, player.position.z - Math.cos(state.yaw) * 2.5);
    const mins = Math.floor(state.seconds / 60), secs = Math.floor(state.seconds % 60);
    $('time').textContent = `${mins}:${String(secs).padStart(2, '0')}`;
  }
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight);
});
updateHud();
