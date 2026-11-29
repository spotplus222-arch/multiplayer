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
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16, .28, h * .55, 6), trunkMat);
  trunk.position.set(x, h * .275, z); trunk.castShadow = true;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.15 + Math.random() * .65, h, 7), leafMats[i % leafMats.length]);
  crown.position.set(x, h * .75, z); crown.castShadow = true; scene.add(trunk, crown);
}

const player = new THREE.Group();
const body = new THREE.Mesh(new THREE.CapsuleGeometry(.36, .8, 4, 8), new THREE.MeshStandardMaterial({ color: 0x6e7650, roughness: .9 }));
body.position.y = .85; body.castShadow = true;
const head = new THREE.Mesh(new THREE.SphereGeometry(.23, 12, 10), new THREE.MeshStandardMaterial({ color: 0xb69b77 }));
head.position.set(0, 1.52, -.04);
const pack = new THREE.Mesh(new THREE.BoxGeometry(.42, .5, .25), new THREE.MeshStandardMaterial({ color: 0x403d2d }));
pack.position.set(0, .95, .32); player.add(body, head, pack); scene.add(player);

const deerMat = new THREE.MeshStandardMaterial({ color: 0x9a7049, roughness: .95 });
const deer = [];
for (let i = 0; i < 5; i++) {
  const animal = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.32, .75, 3, 7), deerMat);
  torso.rotation.z = Math.PI / 2; torso.position.y = .88;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.11, .16, .52, 7), deerMat);
  neck.position.set(0, 1.16, -.42); neck.rotation.x = -.35;
  const face = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 8), deerMat);
  face.position.set(0, 1.38, -.63); animal.add(torso, neck, face);
  animal.position.set((Math.random() - .5) * 25, 0, -8 - Math.random() * 25);
  scene.add(animal);
  deer.push({ mesh: animal, direction: Math.random() * Math.PI * 2, speed: .7 + Math.random() * .45, alive: true, fleeing: 0 });
}

const state = { running: false, seconds: 600, ammo: 8, reserve: 32, score: 0, moveX: 0, moveY: 0, keys: {}, yaw: 0 };
const $ = id => document.getElementById(id);
const message = text => { $('message').textContent = text; };
$('start').addEventListener('click', () => {
  $('start-screen').classList.add('hidden'); state.running = true;
  message('Swipe right to look. Move quietly—wildlife will flee when approached.');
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

// Right-side drag rotates the camera. The fire button and movement pad keep their own touch input.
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
    player.position.x += worldX / len * 4.2 * dt;
    player.position.z += worldZ / len * 4.2 * dt;
    player.position.x = THREE.MathUtils.clamp(player.position.x, -42, 42);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -42, 42);
    if (Math.abs(mx) + Math.abs(forwardInput) > .1) player.rotation.y = Math.atan2(-worldX, -worldZ);
    for (const animal of deer) {
      if (!animal.alive) continue;
      const away = animal.mesh.position.clone().sub(player.position); away.y = 0;
      const distance = away.length();
      // Startle at a more visible distance, then keep fleeing until the animal has opened space.
      if (distance < 14 && distance > .01) {
        animal.direction = Math.atan2(away.x, away.z);
        animal.fleeing = 3.5;
      }
      if (animal.fleeing > 0) {
        animal.fleeing = Math.max(0, animal.fleeing - dt);
        animal.speed = THREE.MathUtils.lerp(animal.speed, 5.2, Math.min(1, dt * 3.5));
        // Keep the escape heading pointed away from the hunter while it is nearby.
        if (distance < 18 && distance > .01) animal.direction = Math.atan2(away.x, away.z);
      } else {
        animal.speed = THREE.MathUtils.lerp(animal.speed, 1.0, Math.min(1, dt * 1.5));
        animal.direction += (Math.random() - .5) * .65 * dt;
      }
      animal.mesh.position.x += Math.sin(animal.direction) * animal.speed * dt;
      animal.mesh.position.z += Math.cos(animal.direction) * animal.speed * dt;
      animal.mesh.position.x = THREE.MathUtils.clamp(animal.mesh.position.x, -48, 48);
      animal.mesh.position.z = THREE.MathUtils.clamp(animal.mesh.position.z, -48, 48);
      animal.mesh.rotation.y = animal.direction;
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
