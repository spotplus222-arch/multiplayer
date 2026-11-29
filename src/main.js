import * as THREE from 'three';
import './style.css';

const root = document.querySelector('#game-root');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aab91);
scene.fog = new THREE.Fog(0x9aab91, 35, 125);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 180);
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


/* Build 006: deterministic 32m world chunks with instanced scenery. */
const WORLD={size:32,load:2,unload:3,boundary:112}, chunks=new Map();
const chunkRoot=new THREE.Group(); scene.add(chunkRoot);
const chunkQueue=[]; const queuedChunks=new Set(); let streamCX=9999,streamCZ=9999,lastStreamX=0,lastStreamZ=0,streamDX=0,streamDZ=0;
const groundPixels=new Uint8Array(128*128*4);
for(let i=0;i<128*128;i++){const n=Math.random()*22;groundPixels[i*4]=72+n;groundPixels[i*4+1]=91+n;groundPixels[i*4+2]=57+n*.45;groundPixels[i*4+3]=255;}
const groundTexture=new THREE.DataTexture(groundPixels,128,128,THREE.RGBAFormat);groundTexture.wrapS=groundTexture.wrapT=THREE.RepeatWrapping;groundTexture.repeat.set(2,2);groundTexture.needsUpdate=true;
const groundMat=new THREE.MeshStandardMaterial({map:groundTexture,color:0xffffff,roughness:1});
const trunkMat=new THREE.MeshStandardMaterial({color:0x493c2c,roughness:1});
const leafMat=new THREE.MeshStandardMaterial({color:0x40583b,roughness:1});
const bushMat=new THREE.MeshStandardMaterial({color:0x3b5032,roughness:1});
const rockMat=new THREE.MeshStandardMaterial({color:0x666b58,roughness:1});
const grassMat=new THREE.MeshStandardMaterial({color:0x78845a,roughness:1});
const logMat=new THREE.MeshStandardMaterial({color:0x59432f,roughness:1});
const pathMat=new THREE.MeshStandardMaterial({color:0x74634a,roughness:1});
const rand=(x,z,n)=>{let v=Math.imul(x+n*31,374761393)^Math.imul(z-n*17,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295;};
function makeChunk(cx,cz){
 const key=cx+","+cz;if(chunks.has(key))return;
 const g=new THREE.Group();g.position.set(cx*WORLD.size,0,cz*WORLD.size);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(32,32),groundMat);
 floor.rotation.x=-Math.PI/2;floor.position.y=-.025;floor.receiveShadow=true;g.add(floor);
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.28,3,7),trunkMat,20);
 const crown=new THREE.InstancedMesh(new THREE.ConeGeometry(1.5,5.2,8),leafMat,20);
 const bush=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.34,0),bushMat,42);
 const rock=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.38,0),rockMat,9);
 const grass=new THREE.InstancedMesh(new THREE.ConeGeometry(.055,.62,4),grassMat,260);
 const logs=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.17,1.8,7),logMat,2);
 const d=new THREE.Object3D();let nt=0,nb=0,nr=0,ng=0,nl=0;
 for(let i=0;i<20;i++){
  const x=rand(cx*37+i,cz,1)*30-15,z=rand(cx,cz*41+i,2)*30-15;
  const wx=cx*32+x,wz=cz*32+z;
  if(Math.abs(wx-Math.sin(wz*.035)*9)<5.3||(Math.abs(wx)<5&&Math.abs(wz)<7))continue;
  const h=3.2+rand(i+cx,cz-i,3)*2.8;
  d.position.set(x,h*.275,z);d.scale.set(1,h/3,1);d.rotation.set(0,0,0);d.updateMatrix();trunk.setMatrixAt(nt,d.matrix);
  d.position.set(x,h*.75,z);d.scale.setScalar(.9+rand(i,cx,4)*.35);d.updateMatrix();crown.setMatrixAt(nt,d.matrix);nt++;
 }
 for(let i=0;i<42;i++){
  const x=rand(i+cx*43,cz,5)*31-15.5,z=rand(i+cz*47,cx,6)*31-15.5;
  if(Math.abs(cx*32+x-Math.sin((cz*32+z)*.035)*9)<4.2)continue;
  d.position.set(x,.3,z);d.scale.set(.7+rand(i,cx,7),.7+rand(cz,i,8),.7+rand(i,cz,9));d.rotation.set(0,rand(i,cx,10)*6.28,0);d.updateMatrix();bush.setMatrixAt(nb++,d.matrix);
 }
 for(let i=0;i<9;i++){d.position.set(rand(i+cx*31,cz,11)*30-15,.16,rand(i+cz*37,cx,12)*30-15);d.scale.set(.7+rand(i,cz,13),.45,.7+rand(cx,i,14));d.rotation.set(0,rand(i,cx,15)*6.28,0);d.updateMatrix();rock.setMatrixAt(nr++,d.matrix);}
 for(let i=0;i<260;i++){d.position.set(rand(i+cx*17,cz,16)*31-15.5,.25,rand(i+cz*19,cx,17)*31-15.5);d.rotation.set(0,rand(i,cx,18)*6.28,(rand(i,cz,19)-.5)*.3);d.scale.setScalar(.6+rand(i,cz,20)*.8);d.updateMatrix();grass.setMatrixAt(ng++,d.matrix);}
 for(let i=0;i<2;i++){d.position.set(rand(i+cx*13,cz,21)*30-15,.18,rand(i+cz*11,cx,22)*30-15);d.rotation.set(0,rand(i,cx,23)*6.28,Math.PI/2);d.updateMatrix();logs.setMatrixAt(nl++,d.matrix);}
 for(const [m,n] of [[trunk,nt],[crown,nt],[bush,nb],[rock,nr],[grass,ng],[logs,nl]]){m.count=n;m.instanceMatrix.needsUpdate=true;m.castShadow=false;m.receiveShadow=false;g.add(m);}
 // Local segment of a gently winding dirt road.
 const verts=[],idx=[],z0=cz*32;
 for(let k=0;k<=8;k++){const z=z0+k*4,x=Math.sin(z*.035)*9;verts.push(x-2.6-cx*32,.012,k*4,x+2.6-cx*32,.012,k*4);}
 for(let k=0;k<8;k++){const q=k*2;idx.push(q,q+2,q+1,q+1,q+2,q+3);}
 const roadGeo=new THREE.BufferGeometry();roadGeo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));roadGeo.setIndex(idx);roadGeo.computeVertexNormals();g.add(new THREE.Mesh(roadGeo,pathMat));
 chunkRoot.add(g);chunks.set(key,g);
}
function updateWorldStreaming(x,z){
 const cx=Math.floor(x/32),cz=Math.floor(z/32);
 const vx=x-lastStreamX,vz=z-lastStreamZ; if(Math.hypot(vx,vz)>.002){streamDX=vx;streamDZ=vz;const l=Math.hypot(streamDX,streamDZ);streamDX/=l;streamDZ/=l;} lastStreamX=x;lastStreamZ=z;
 if(cx!==streamCX||cz!==streamCZ){
  streamCX=cx;streamCZ=cz;
  for(let dz=-WORLD.load;dz<=WORLD.load;dz++)for(let dx=-WORLD.load;dx<=WORLD.load;dx++){
   const tx=cx+dx,tz=cz+dz,key=tx+","+tz;
   if(!chunks.has(key)&&!queuedChunks.has(key)){chunkQueue.push({x:tx,z:tz,key});queuedChunks.add(key);}
  }
  chunkQueue.sort((a,b)=>{
   const score=q=>{const dx=q.x-cx,dz=q.z-cz,dist=Math.hypot(dx,dz);return dist-(dx*streamDX+dz*streamDZ)*.7;};
   return score(a)-score(b);
  });
  for(let i=chunkQueue.length-1;i>=0;i--){const q=chunkQueue[i];if(Math.abs(q.x-cx)>WORLD.unload||Math.abs(q.z-cz)>WORLD.unload){queuedChunks.delete(q.key);chunkQueue.splice(i,1);}}
 }
 // Build at most one chunk per frame to avoid large synchronous loading spikes.
 const next=chunkQueue.shift(); if(next){queuedChunks.delete(next.key);makeChunk(next.x,next.z);}
 for(const [key,g] of chunks){const [x0,z0]=key.split(",").map(Number);if(Math.abs(x0-cx)>WORLD.unload||Math.abs(z0-cz)>WORLD.unload){chunkRoot.remove(g);g.traverse(o=>{if(o.isMesh||o.isInstancedMesh)o.geometry.dispose();});chunks.delete(key);}}
}
updateWorldStreaming(0,0);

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

const state = { running: false, seconds: 600, ammo: 8, reserve: 32, score: 0, moveX: 0, moveY: 0, keys: {}, yaw: 0, pitch: 0, aiming: false, crouched: false, prone: false, jumping: false, jumpV: 0, weapon: 0, reloading: false };
const $ = id => document.getElementById(id);
const message = text => { $('message').textContent = text; };
$('start').addEventListener('click', () => {
  $('start-screen').classList.add('hidden'); state.running = true;
  message('Swipe right to look. Move quietly—watch for wildlife.');
});
$('again').addEventListener('click', () => location.reload());

function shoot() {
  if (!state.running || state.reloading) return;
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
let fireTimer=null;
$('fire').addEventListener('pointerdown', event => { event.preventDefault(); event.stopPropagation(); shoot(); if(fireTimer===null)fireTimer=setInterval(shoot,190); });
function stopFiring(){if(fireTimer!==null){clearInterval(fireTimer);fireTimer=null;}}
['pointerup','pointercancel','pointerleave'].forEach(type=>$('fire').addEventListener(type,stopFiring));
function bindHold(id,down,up=()=>{}){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();down();});['pointerup','pointercancel','pointerleave'].forEach(type=>el.addEventListener(type,e=>{e.preventDefault();up();}));}
bindHold('aim',()=>{state.aiming=true;},()=>{state.aiming=false;});
$('reload').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(state.reloading||state.ammo===8||state.reserve===0)return;state.reloading=true;message('Reloading...');setTimeout(()=>{const need=8-state.ammo,take=Math.min(need,state.reserve);state.ammo+=take;state.reserve-=take;state.reloading=false;updateHud();message('Magazine ready.');},950);});
$('crouch').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();state.crouched=!state.crouched;state.prone=false;$('crouch').classList.toggle('active',state.crouched);$('prone').classList.remove('active');});
$('prone').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();state.prone=!state.prone;state.crouched=false;$('prone').classList.toggle('active',state.prone);$('crouch').classList.remove('active');});
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!state.jumping&&!state.prone){state.jumping=true;state.jumpV=4.2;}});
$('switch').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();state.weapon=(state.weapon+1)%2;message(state.weapon===0?'Rifle selected.':'Bow selected (prototype handling).');});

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

let lookPointer = null, lastLookX = 0, lastLookY = 0;
root.addEventListener('pointerdown', event => {
  if (event.target.closest('#fire, #stick-zone, #start-screen, #end-screen')) return;
  if (event.clientX < innerWidth * .42) return;
  lookPointer = event.pointerId; lastLookX = event.clientX; lastLookY = event.clientY;
});
root.addEventListener('pointermove', event => {
  if (event.pointerId !== lookPointer) return;
  const dx = event.clientX - lastLookX, dy=event.clientY-lastLookY; lastLookX = event.clientX; lastLookY=event.clientY;
  state.yaw -= dx * .006; state.pitch=THREE.MathUtils.clamp(state.pitch-dy*.003,-.22,.42);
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
    const speed=state.prone?1.15:(state.crouched?2.1:(state.aiming?2.8:4.2));
    player.position.x += worldX / len * speed * dt;
    player.position.z += worldZ / len * speed * dt;
    player.position.x = THREE.MathUtils.clamp(player.position.x, -WORLD.boundary, WORLD.boundary);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -WORLD.boundary, WORLD.boundary);
    if (moving) {
      player.rotation.y = Math.atan2(-worldX, -worldZ);
      const gait = Math.sin(now * .012) * Math.min(1, Math.hypot(mx, forwardInput));
      legPivots[0].rotation.x = gait * .55; legPivots[1].rotation.x = -gait * .55;
      armPivots[0].rotation.x = -gait * .22; armPivots[1].rotation.x = gait * .22;
      player.position.y = Math.abs(gait) * .025 + (state.jumping?0:0);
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
      animal.mesh.position.x = THREE.MathUtils.clamp(animal.mesh.position.x, -WORLD.boundary, WORLD.boundary);
      animal.mesh.position.z = THREE.MathUtils.clamp(animal.mesh.position.z, -WORLD.boundary, WORLD.boundary);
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
    updateWorldStreaming(player.position.x,player.position.z);
    if(state.jumping){player.position.y+=state.jumpV*dt;state.jumpV-=10*dt;if(player.position.y<=0){player.position.y=0;state.jumping=false;}}
    player.scale.y=THREE.MathUtils.damp(player.scale.y,state.prone?.52:(state.crouched?.78:1),10,dt);
    const stanceY=state.prone?1.2:(state.crouched?3.5:5.2), cameraBack=state.aiming?5.2:8.2;
    const targetFov=state.aiming?48:62;camera.fov=THREE.MathUtils.damp(camera.fov,targetFov,10,dt);camera.updateProjectionMatrix();
    camera.position.set(player.position.x + Math.sin(state.yaw) * cameraBack, player.position.y + stanceY, player.position.z + Math.cos(state.yaw) * cameraBack);
    camera.lookAt(player.position.x - Math.sin(state.yaw) * 2.5, player.position.y + (state.prone?.55:(state.crouched?.7:.9)) + state.pitch*8, player.position.z - Math.cos(state.yaw) * 2.5);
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
