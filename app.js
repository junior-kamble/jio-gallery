import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { TOTAL_FRAMES, SPACING, CAPTIONS } from "./captions.js";

const HALL_LENGTH = (TOTAL_FRAMES + 2) * SPACING;

const wrap = document.getElementById("canvas-wrap");
const gate = document.getElementById("gate");
const enterBtn = document.getElementById("enterBtn");
const bgAudio = document.getElementById("bgAudio");
const audioToggleBtn = document.getElementById("audioToggleBtn");
const muteToggleBtn = document.getElementById("muteToggleBtn");
const audioStatus = document.getElementById("audioStatus");
const counterPill = document.getElementById("counterPill");
const captionBanner = document.getElementById("captionBanner");
const captionTitle = document.getElementById("captionTitle");
const captionDate = document.getElementById("captionDate");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const walkBtn = document.getElementById("walkBtn");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lbTitle = document.getElementById("lbTitle");
const lbDate = document.getElementById("lbDate");
const closeLightbox = document.getElementById("closeLightbox");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");

function showAudioError(msg) {
  audioStatus.textContent = msg;
  audioStatus.style.display = "block";
}
bgAudio.addEventListener("error", () => showAudioError("Missing or unreadable audio/song.mp3"));

async function tryPlayAudio() {
  try {
    await bgAudio.play();
    audioToggleBtn.textContent = "Pause";
    audioStatus.style.display = "none";
  } catch {
    audioToggleBtn.textContent = "Play";
    showAudioError("Tap Play to start audio/song.mp3");
  }
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd8d2c7);
scene.fog = new THREE.Fog(0xd8d2c7, 18, 56);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 140);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
wrap.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

scene.add(new THREE.AmbientLight(0xfff7eb, 0.75));
const keyLight = new THREE.DirectionalLight(0xfff0d4, 1.3);
keyLight.position.set(12, 16, 12);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

// Bright architectural gallery floor & walls (closer to the reference video)
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(HALL_LENGTH + 40, 24),
  new THREE.MeshStandardMaterial({ color: 0xded8ce, roughness: 0.55, metalness: 0.05 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.set(HALL_LENGTH / 2 - SPACING, 0, 1.5);
floor.receiveShadow = true;
scene.add(floor);

const backWall = new THREE.Mesh(
  new THREE.PlaneGeometry(HALL_LENGTH + 40, 12),
  new THREE.MeshStandardMaterial({ color: 0xcbc4b8, roughness: 0.92 })
);
backWall.position.set(HALL_LENGTH / 2 - SPACING, 5.5, -3.6);
scene.add(backWall);

// Dark accent feature wall strip behind frames + pedestal plinths
const accentWall = new THREE.Mesh(
  new THREE.BoxGeometry(HALL_LENGTH + 30, 5.6, 0.25),
  new THREE.MeshStandardMaterial({ color: 0x262822, roughness: 0.85 })
);
accentWall.position.set(HALL_LENGTH / 2 - SPACING, 4.1, -3.45);
scene.add(accentWall);

// Ceiling grid beams + festive garland & fairy lights
const bulbs = [];
const pineMat = new THREE.MeshStandardMaterial({ color: 0x1f4733, roughness: 0.85 });
const bulbColors = [0xffd875, 0xc92a3d, 0xfff8e6];

for (let x = -SPACING; x < HALL_LENGTH; x += 2.2) {
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.2, 16),
    new THREE.MeshStandardMaterial({ color: 0x3b3d3a, roughness: 0.7 })
  );
  beam.position.set(x, 8.8, 0.5);
  scene.add(beam);

  const garland = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), pineMat);
  garland.position.set(x, 7.6, -3.25);
  garland.scale.set(1.8, 0.55, 0.5);
  scene.add(garland);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshBasicMaterial({ color: bulbColors[Math.abs(Math.floor(x)) % bulbColors.length] })
  );
  bulb.position.set(x, 7.25, -3.05);
  scene.add(bulb);
  bulbs.push({ mesh: bulb, phase: x });
}

// 30 Framed Photos + Pedestals + Load Diagnostics
const texLoader = new THREE.TextureLoader();
const frameMeshes = [];

for (let i = 0; i < TOTAL_FRAMES; i++) {
  const x = i * SPACING;
  const group = new THREE.Group();
  group.position.set(x, 0, -3.22);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 4.2, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xf6f1e7, roughness: 0.6 })
  );
  frame.position.y = 4.1;
  frame.castShadow = true;
  group.add(frame);

  const photoMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.92, 3.72),
    new THREE.MeshStandardMaterial({ color: 0x8d857b, roughness: 0.45 })
  );
  photoMesh.position.set(0, 4.1, 0.115);
  photoMesh.userData = { index: i };
  group.add(photoMesh);
  frameMeshes.push(photoMesh);

  texLoader.load(`images/${i + 1}.jpg`, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    photoMesh.material.map = tex;
    photoMesh.material.color.set(0xffffff);
    photoMesh.material.needsUpdate = true;
  });

  // Low gallery bench/pedestal beneath each frame
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.65, 1.05),
    new THREE.MeshStandardMaterial({ color: 0xe6e0d6, roughness: 0.7 })
  );
  bench.position.set(0, 0.325, 0.9);
  bench.castShadow = true;
  bench.receiveShadow = true;
  group.add(bench);

  scene.add(group);
}

// Animated Character Rig: Loads models/couple.glb if present, else fallback articulated pair
const coupleRoot = new THREE.Group();
coupleRoot.position.set(0, 0, 1.9);
scene.add(coupleRoot);

let mixer = null;
let walkAction = null;
let fallbackLegs = null;

const gltfLoader = new GLTFLoader();
gltfLoader.load(
  "models/couple.glb",
  (gltf) => {
    const model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    coupleRoot.add(model);
    if (gltf.animations?.length) {
      mixer = new THREE.AnimationMixer(model);
      const clip = gltf.animations.find((a) => /walk/i.test(a.name)) || gltf.animations[0];
      walkAction = mixer.clipAction(clip);
      walkAction.play();
    }
  },
  undefined,
  () => {
    // Fallback if models/couple.glb is not uploaded yet
    const makeFig = (xOff, h, color) => {
      const g = new THREE.Group();
      g.position.x = xOff;
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.65 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, h * 0.45, 6, 12), mat);
      body.position.y = h * 0.62;
      body.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), new THREE.MeshStandardMaterial({ color: 0xebd0b5 }));
      head.position.y = h * 0.93;
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, h * 0.42, 8), mat);
      legL.position.set(-0.11, h * 0.22, 0);
      const legR = legL.clone();
      legR.position.x = 0.11;
      g.add(body, head, legL, legR);
      return { g, legL, legR };
    };
    const a = makeFig(-0.38, 2.25, 0x6f8fa8);
    const b = makeFig(0.38, 2.08, 0xf2eee6);
    coupleRoot.add(a.g, b.g);
    fallbackLegs = [a, b];
  }
);

// 3D Snow
const SNOW_COUNT = 420;
const snowGeo = new THREE.BufferGeometry();
const snowPos = new Float32Array(SNOW_COUNT * 3);
for (let i = 0; i < SNOW_COUNT; i++) {
  snowPos[i * 3] = Math.random() * (HALL_LENGTH + 20) - 10;
  snowPos[i * 3 + 1] = Math.random() * 10;
  snowPos[i * 3 + 2] = Math.random() * 12 - 3;
}
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
const snowPoints = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({ color: 0xffffff, size: 0.11, transparent: true, opacity: 0.75 })
);
scene.add(snowPoints);

let activeIndex = 0;
let currentX = 0;
let targetX = 0;
let isTouring = false;
let pauseTimer = 0;
let walkPhase = 0;

function updateHUD() {
  const m = CAPTIONS[activeIndex];
  counterPill.textContent = `Frame ${String(activeIndex + 1).padStart(2, "0")} / ${TOTAL_FRAMES}`;
  captionTitle.textContent = m.title;
  captionDate.textContent = `${m.date} · Tap to zoom`;
}

function goToFrame(i) {
  activeIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, i));
  targetX = activeIndex * SPACING;
  updateHUD();
}

function openLightbox(i) {
  isTouring = false;
  walkBtn.classList.remove("active");
  walkBtn.textContent = "Walk Together ▶";
  goToFrame(i);
  const m = CAPTIONS[activeIndex];
  lightboxImg.src = `images/${activeIndex + 1}.jpg`;
  lbTitle.textContent = m.title;
  lbDate.textContent = m.date;
  lightbox.classList.add("open");
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downX = 0;
wrap.addEventListener("pointerdown", (e) => { downX = e.clientX; });
wrap.addEventListener("pointerup", (e) => {
  const dx = e.clientX - downX;
  if (Math.abs(dx) > 45) {
    isTouring = false;
    walkBtn.classList.remove("active");
    walkBtn.textContent = "Walk Together ▶";
    goToFrame(activeIndex + (dx < 0 ? 1 : -1));
    return;
  }
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(frameMeshes);
  if (hits.length) openLightbox(hits[0].object.userData.index);
});

enterBtn.addEventListener("click", () => { gate.classList.add("hidden"); tryPlayAudio(); });
audioToggleBtn.addEventListener("click", () => (bgAudio.paused ? tryPlayAudio() : (bgAudio.pause(), audioToggleBtn.textContent = "Play")));
muteToggleBtn.addEventListener("click", () => { bgAudio.muted = !bgAudio.muted; muteToggleBtn.textContent = bgAudio.muted ? "Unmute" : "Mute"; });
prevBtn.addEventListener("click", () => goToFrame(activeIndex - 1));
nextBtn.addEventListener("click", () => goToFrame(activeIndex + 1));
walkBtn.addEventListener("click", () => {
  isTouring = !isTouring;
  pauseTimer = 0;
  walkBtn.classList.toggle("active", isTouring);
  walkBtn.textContent = isTouring ? "Pause Walk ❚❚" : "Walk Together ▶";
});
captionBanner.addEventListener("click", () => openLightbox(activeIndex));
closeLightbox.addEventListener("click", () => lightbox.classList.remove("open"));
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.classList.remove("open"); });
lbPrev.addEventListener("click", () => openLightbox((activeIndex - 1 + TOTAL_FRAMES) % TOTAL_FRAMES));
lbNext.addEventListener("click", () => openLightbox((activeIndex + 1) % TOTAL_FRAMES));

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  const dist = targetX - currentX;
  const moving = Math.abs(dist) > 0.04;
  if (moving) currentX += dist * Math.min(1, dt * 2.2);
  else {
    currentX = targetX;
    if (isTouring) {
      pauseTimer += dt;
      if (pauseTimer > 2.8) {
        pauseTimer = 0;
        if (activeIndex < TOTAL_FRAMES - 1) goToFrame(activeIndex + 1);
        else { isTouring = false; walkBtn.classList.remove("active"); walkBtn.textContent = "Walk Together ▶"; }
      }
    }
  }

  coupleRoot.position.x = currentX;
  if (mixer) {
    mixer.update(moving ? dt : dt * 0.15);
  } else if (fallbackLegs) {
    walkPhase += moving ? dt * 7.5 : 0;
    const s = moving ? Math.sin(walkPhase) * 0.35 : 0;
    fallbackLegs[0].legL.rotation.x = s;
    fallbackLegs[0].legR.rotation.x = -s;
    fallbackLegs[1].legL.rotation.x = -s;
    fallbackLegs[1].legR.rotation.x = s;
  }

  camera.position.set(currentX, 3.3, 8.6);
  camera.lookAt(currentX, 3.5, -3.1);

  for (const b of bulbs) b.mesh.scale.setScalar(0.85 + 0.3 * Math.sin(elapsed * 2.4 + b.phase));

  const arr = snowGeo.attributes.position.array;
  for (let i = 0; i < SNOW_COUNT; i++) {
    arr[i * 3 + 1] -= 0.025;
    if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 9.5;
  }
  snowGeo.attributes.position.needsUpdate = true;

  renderer.render(scene, camera);
}

updateHUD();
animate();