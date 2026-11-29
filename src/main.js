import * as THREE from 'three';
import './style.css';

const root = document.querySelector('#game-root');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aab91);
scene.fog = new THREE.Fog(0x9aab91, 18, 78);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 150);
camera.position.set(0, 5, 9);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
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
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const trunkMat = new THREE.MeshStandardMaterial({ color: 0x493c2c, roughness: 1 });
const leafMats = [0x314a35, 0x40583b, 0x536743].map(color => new THREE.MeshStandardMaterial({ color, roughness: 1 }));
const trees = [];
for (let i = 0; i < 95; i++) {
  const x = (Math.random() - .5) * 92;
  const z = (Math.random() - .5) * 92;
  if (Math.abs(x) < 5 && Math.abs(z) < 7) continue;
  const h = 2.8 + Math.random() * 3.5;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16, .28, h * .55, 6), trunkMat);
  trunk.position.set(x, h * .275, z);
  trunk.castShadow = true;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.15 + Math.random() * .65, h, 7), leafMats[i % leafMats.length]);
  crown.position.set(x, h * .75, z);
  crown.castShadow = true;
  scene.add(trunk, crown);
  trees.push({ x, z });
}

const player = new THREE.Group();
const body = new THREE.Mesh(new THREE.CapsuleGeometry(.36, .8, 4, 8), new THREE.MeshStandardMaterial({ color: 0x6e7650, roughness: .9 }));
body.position.y = .85;
body.castShadow = true;
const head = new THREE.Mesh(new THREE.SphereGeometry(.23, 12, 10), new THREE.MeshStandardMaterial({ color: 0xb69b77 }));
head.position.set(0, 1.52, -.04);
const pack = new THREE.Mesh(new THREE.BoxGeometry(.42, .5, .25), new THREE.MeshStandardMaterial({ color: 0x403d2d }));
pack.position.set(0, .95, .32);
player.add(body, head, pack);
scene.add(player);

const deerMat = new THREE.MeshStandardMaterial({ color: 0x9a7049, roughness: .95 });
const deer = [];
for (let i = 0; i < 5; i++) {
  const animal = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.32, .75, 3, 7), deerMat);
  torso.rotation.z = Math.PI / 2;
  torso.position.y = .88;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.11, .16, .52, 7), deerMat);
  neck.position.set(0, 1.16, -.42);
  neck.rotation.x = -.35;
  const face = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 8), deerMat);
  face.position.set(0, 1.38, -.63);
  animal.add(torso, neck, face);
  animal.position.set((Math.random() - .5) * 25, 0, -8 - Math.random() * 25);
  scene.add(animal);
  deer.push({ mesh: animal, direction: Math.random() * Math.PI * 2, speed: .7 + Math.random() * .45, alive: true });
}

const state = { running: false, seconds: 600, ammo: 8, reserve: 32, score: 0, moveX: 0, moveY: 0, keys: {} };
const $ = id => document.getElementById(id);
const message = text => { $('message').textContent = text; };
$('start').addEventListener('click', () => {
  $('start-screen').classList.add('hidden');
  state.running = true;
  message('Move quietly. Wildlife will flee when approached.');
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
  let target = null;
  let best = 12;
  for (const animal of deer) {
    if (!animal.alive) continue;
    const distance = animal.mesh.position.distanceTo(player.position);
    if (distance < best) { best = distance; target = animal; }
  }
  if (target && best < 12) {
    target.alive = false;
    scene.remove(target.mesh);
    state.score++;
    message('Clean hit. One animal tracked.');
  } else {
    message('Shot missed. Check the tree line.');
  }
  updateHud();
}
$('fire').addEventListener('pointerdown', event => { event.preventDefault(); shoot(); });

const zone = $('stick-zone');
const knob = $('stick-knob');
let pointerId = null;
function setStick(event) {
  const rect = zone.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  const length = Math.max(1, Math.hypot(dx, dy));
  const scale = Math.min(1, 34 / length);
  const x = dx * scale;
  const y = dy * scale;
  knob.style.transform = `translate(${x}px, ${y}px)`;
  state.moveX = x / 34;
  state.moveY = y / 34;
}
zone.addEventListener('pointerdown', event => {
  pointerId = event.pointerId;
  zone.setPointerCapture(pointerId);
  setStick(event);
});
zone.addEventListener('pointermove', event => { if (event.pointerId === pointerId) setStick(event); });
function releaseStick() {
  pointerId = null;
  state.moveX = 0;
  state.moveY = 0;
  knob.style.transform = 'translate(0, 0)';
}
zone.addEventListener('pointerup', releaseStick);
zone.addEventListener('pointercancel', releaseStick);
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
  const dt = Math.min((now - previous) / 1000, .04);
  previous = now;
  if (state.running) {
    state.seconds -= dt;
    if (state.seconds <= 0) { state.seconds = 0; endGame(); }
    const kx = (state.keys.d || state.keys.arrowright ? 1 : 0) - (state.keys.a || state.keys.arrowleft ? 1 : 0);
    const ky = (state.keys.s || state.keys.arrowdown ? 1 : 0) - (state.keys.w || state.keys.arrowup ? 1 : 0);
    const mx = state.moveX + kx;
    const my = state.moveY + ky;
    const len = Math.max(1, Math.hypot(mx, my));
    player.position.x += (mx / len) * 4.2 * dt;
    player.position.z += (my / len) * 4.2 * dt;
    player.position.x = THREE.MathUtils.clamp(player.position.x, -42, 42);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -42, 42);
    if (Math.abs(mx) + Math.abs(my) > .1) player.rotation.y = Math.atan2(mx, -my);
    for (const animal of deer) {
      if (!animal.alive) continue;
      if (animal.mesh.position.distanceTo(player.position) < 8) animal.direction += (Math.random() - .5) * 2.8 * dt;
      animal.mesh.position.x += Math.sin(animal.direction) * animal.speed * dt;
      animal.mesh.position.z += Math.cos(animal.direction) * animal.speed * dt;
      animal.mesh.rotation.y = animal.direction;
    }
    camera.position.lerp(new THREE.Vector3(player.position.x, player.position.y + 5.2, player.position.z + 8.2), .09);
    camera.lookAt(player.position.x, player.position.y + .8, player.position.z - 2);
    const mins = Math.floor(state.seconds / 60);
    const secs = Math.floor(state.seconds % 60);
    $('time').textContent = `${mins}:${String(secs).padStart(2, '0')}`;
  }
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
updateHud();