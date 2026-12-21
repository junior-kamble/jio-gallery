import * as THREE from "three";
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

// Soft circular sprite texture for snow (fixes harsh square pixels)
function makeSnowTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(255,252,245,1)");
  g.addColorStop(0.45, "rgba(255,248,235,0.65)");
  g.addColorStop(1, "rgba(255,248,235,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Styled fallback texture if an image fails to load
function makeMissingTexture(num) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#221d1a";
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = "rgba(223,184,106,0.45)";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 592);
  ctx.fillStyle = "#dfb86a";
  ctx.font = "28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`Frame ${String(num).padStart(2, "0")}`, 256, 290);
  ctx.fillStyle = "#bfb5a6";
  ctx.font = "20px system-ui, sans-serif";
  ctx.fillText(`Convert & save as`, 256, 340);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(`images/${num}.jpg`, 256, 376);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Audio helpers
function showAudioError(msg) {
  audioStatus.textContent = msg;
  audioStatus.style.display = "block";
}
bgAudio.addEventListener("error", () =>
  showAudioError("Could not load audio/song.mp3 — check filename & lowercase path.")
);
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

// Scene & Renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x161210);
scene.fog = new THREE.FogExp2(0x161210, 0.022);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 140);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
wrap.appendChild(renderer.domElement);

// Warm museum lighting
scene.add(new THREE.AmbientLight(0xffe9cc, 0.55));
const hemi = new THREE.HemisphereLight(0xfff1d6, 0x261a14, 0.65);
scene.add(hemi);

// Floor (warm stone tile feel)
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(HALL_LENGTH + 40, 26),
  new THREE.MeshStandardMaterial({ color: 0x3a3028, roughness: 0.42, metalness: 0.12 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.set(HALL_LENGTH / 2 - SPACING, 0, 2);
floor.receiveShadow = true;
scene.add(floor);

// Velvet crimson runner carpet
const runner = new THREE.Mesh(
  new THREE.PlaneGeometry(HALL_LENGTH + 30, 3.0),
  new THREE.MeshStandardMaterial({ color: 0x5c111e, roughness: 0.88 })
);
runner.rotation.x = -Math.PI / 2;
runner.position.set(HALL_LENGTH / 2 - SPACING, 0.015, 2.0);
runner.receiveShadow = true;
scene.add(runner);

// Back wall & dark feature gallery band
const backWall = new THREE.Mesh(
  new THREE.PlaneGeometry(HALL_LENGTH + 40, 13),
  new THREE.MeshStandardMaterial({ color: 0x231d19, roughness: 0.92 })
);
backWall.position.set(HALL_LENGTH / 2 - SPACING, 6.2, -3.55);
scene.add(backWall);

const ceiling = new THREE.Mesh(
  new THREE.PlaneGeometry(HALL_LENGTH + 40, 26),
  new THREE.MeshStandardMaterial({ color: 0x110e0c, roughness: 0.95 })
);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.set(HALL_LENGTH / 2 - SPACING, 9.8, 2);
scene.add(ceiling);

// Curved pine garlands + fairy lights along top wall
const pineMat = new THREE.MeshStandardMaterial({ color: 0x1a422d, roughness: 0.9 });
const berryMat = new THREE.MeshStandardMaterial({ color: 0xb01e34, roughness: 0.4 });
const bulbs = [];
const bulbColors = [0xffdc85, 0xe8485a, 0xfff5de];

for (let i = -1; i <= TOTAL_FRAMES; i++) {
  const startX = i * SPACING - SPACING / 2;
  const midX = startX + SPACING / 2;
  const endX = startX + SPACING;

  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(startX, 8.2, -3.22),
    new THREE.Vector3(midX, 7.35, -3.12),
    new THREE.Vector3(endX, 8.2, -3.22)
  );
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.14, 7, false), pineMat);
  scene.add(tube);

  for (let s = 1; s <= 5; s++) {
    const pt = curve.getPoint(s / 6);
    const col = bulbColors[(i + s + 10) % bulbColors.length];
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 8),
      new THREE.MeshBasicMaterial({ color: col })
    );
    bulb.position.set(pt.x, pt.y - 0.14, pt.z + 0.08);
    scene.add(bulb);
    bulbs.push({ mesh: bulb, phase: i * 1.1 + s * 0.7 });

    if (s % 2 === 0) {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), berryMat);
      berry.position.set(pt.x + 0.08, pt.y, pt.z + 0.12);
      scene.add(berry);
    }
  }
}

// 30 Framed Photos + Spotlights + Benches
const texLoader = new THREE.TextureLoader();
const frameMeshes = [];
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd8b062, metalness: 0.72, roughness: 0.28 });
const matBoard = new THREE.MeshStandardMaterial({ color: 0xf4ede2, roughness: 0.92 });
const benchMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.65 });

for (let i = 0; i < TOTAL_FRAMES; i++) {
  const x = i * SPACING;
  const g = new THREE.Group();
  g.position.set(x, 0, -3.28);

  // Outer gilded frame
  const outer = new THREE.Mesh(new THREE.BoxGeometry(3.46, 4.26, 0.22), goldMat);
  outer.position.y = 4.25;
  outer.castShadow = true;
  g.add(outer);

  const board = new THREE.Mesh(new THREE.PlaneGeometry(3.04, 3.84), matBoard);
  board.position.set(0, 4.25, 0.12);
  g.add(board);

  const photoMat = new THREE.MeshStandardMaterial({ color: 0x26201c, roughness: 0.42 });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(2.74, 3.52), photoMat);
  photo.position.set(0, 4.25, 0.135);
  photo.userData = { index: i };
  g.add(photo);
  frameMeshes.push(photo);

  texLoader.load(
    `images/${i + 1}.jpg`,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      photo.material.map = tex;
      photo.material.color.set(0xffffff);
      photo.material.needsUpdate = true;
    },
    undefined,
    () => {
      console.warn(`Missing or unsupported image: images/${i + 1}.jpg`);
      photo.material.map = makeMissingTexture(i + 1);
      photo.material.color.set(0xffffff);
      photo.material.needsUpdate = true;
    }
  );

  // Warm overhead gallery light per frame
  const spot = new THREE.PointLight(0xffe0b2, 11, 10.5, 1.45);
  spot.position.set(x, 7.2, -1.0);
  scene.add(spot);

  // Low wooden gallery bench in front of the wall
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.46, 0.72), benchMat);
  bench.position.set(0, 0.23, 0.85);
  bench.receiveShadow = true;
  g.add(bench);

  scene.add(g);
}

// Styled 3D Winter Couple (coats, scarves, hair, boots, holding hands)
function buildPerson({ h, coat, scarf, hair, pants }) {
  const root = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coat, roughness: 0.7 });
  const pantMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.78 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarf, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xebd0b8, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.85 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.5 });

  // Torso / winter coat
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, h * 0.42, 14), coatMat);
  torso.position.y = h * 0.58;
  torso.castShadow = true;
  root.add(torso);

  // Scarf wrap
  const neckScarf = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 16), scarfMat);
  neckScarf.rotation.x = Math.PI / 2;
  neckScarf.position.y = h * 0.79;
  root.add(neckScarf);

  // Head + hair cap
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), skinMat);
  head.position.y = h * 0.91;
  head.castShadow = true;
  root.add(head);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.235, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, h * 0.93, 0.02);
  hairCap.rotation.x = -0.22;
  root.add(hairCap);

  // Articulated legs + boots
  const mkLeg = (xPos) => {
    const pivot = new THREE.Group();
    pivot.position.set(xPos, h * 0.4, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, h * 0.36, 10), pantMat);
    leg.position.y = -h * 0.18;
    leg.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.24), bootMat);
    boot.position.set(0, -h * 0.36, -0.04);
    pivot.add(leg, boot);
    return pivot;
  };
  const legL = mkLeg(-0.12);
  const legR = mkLeg(0.12);
  root.add(legL, legR);

  root.userData = { legL, legR };
  return root;
}

const couple = new THREE.Group();
const him = buildPerson({ h: 2.32, coat: 0x2c3e50, scarf: 0x9e1f32, hair: 0x1a1412, pants: 0x1c2229 });
him.position.x = -0.4;
const her = buildPerson({ h: 2.12, coat: 0xe6dfd3, scarf: 0x9e1f32, hair: 0x3b2416, pants: 0x2c2520 });
her.position.x = 0.4;
couple.add(him, her);
couple.position.set(0, 0, 1.85);
scene.add(couple);

// Soft glowing falling snow
const SNOW_COUNT = 460;
const snowGeo = new THREE.BufferGeometry();
const snowPos = new Float32Array(SNOW_COUNT * 3);
const snowVel = new Float32Array(SNOW_COUNT);
for (let i = 0; i < SNOW_COUNT; i++) {
  snowPos[i * 3] = Math.random() * (HALL_LENGTH + 20) - 10;
  snowPos[i * 3 + 1] = Math.random() * 10;
  snowPos[i * 3 + 2] = Math.random() * 12 - 3;
  snowVel[i] = 0.012 + Math.random() * 0.022;
}
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
const snowPoints = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    map: makeSnowTexture(),
    color: 0xfff8ec,
    size: 0.34,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  })
);
scene.add(snowPoints);

// Navigation & Auto-Tour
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
prevBtn.addEventListener("click", () => { isTouring = false; walkBtn.classList.remove("active"); walkBtn.textContent = "Walk Together ▶"; goToFrame(activeIndex - 1); });
nextBtn.addEventListener("click", () => { isTouring = false; walkBtn.classList.remove("active"); walkBtn.textContent = "Walk Together ▶"; goToFrame(activeIndex + 1); });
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

window.addEventListener("keydown", (e) => {
  if (lightbox.classList.contains("open")) {
    if (e.key === "Escape") lightbox.classList.remove("open");
    if (e.key === "ArrowLeft") openLightbox((activeIndex - 1 + TOTAL_FRAMES) % TOTAL_FRAMES);
    if (e.key === "ArrowRight") openLightbox((activeIndex + 1) % TOTAL_FRAMES);
    return;
  }
  if (e.key === "ArrowLeft") goToFrame(activeIndex - 1);
  if (e.key === "ArrowRight") goToFrame(activeIndex + 1);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  const dist = targetX - currentX;
  const moving = Math.abs(dist) > 0.04;
  if (moving) {
    currentX += dist * Math.min(1, dt * 2.2);
  } else {
    currentX = targetX;
    if (isTouring) {
      pauseTimer += dt;
      if (pauseTimer > 2.8) {
        pauseTimer = 0;
        if (activeIndex < TOTAL_FRAMES - 1) goToFrame(activeIndex + 1);
        else {
          isTouring = false;
          walkBtn.classList.remove("active");
          walkBtn.textContent = "Walk Together ▶";
        }
      }
    }
  }

  couple.position.x = currentX;
  if (moving) {
    walkPhase += dt * 7.2;
    const s = Math.sin(walkPhase) * 0.34;
    him.userData.legL.rotation.x = s;
    him.userData.legR.rotation.x = -s;
    her.userData.legL.rotation.x = -s;
    her.userData.legR.rotation.x = s;
    couple.position.y = Math.abs(Math.sin(walkPhase)) * 0.045;
    couple.rotation.y = dist > 0 ? -0.38 : 0.38;
  } else {
    him.userData.legL.rotation.x *= 0.85;
    him.userData.legR.rotation.x *= 0.85;
    her.userData.legL.rotation.x *= 0.85;
    her.userData.legR.rotation.x *= 0.85;
    couple.position.y *= 0.85;
    couple.rotation.y *= 0.9;
  }

  camera.position.set(currentX, 3.45, 8.8);
  camera.lookAt(currentX, 3.65, -3.1);

  for (const b of bulbs) b.mesh.scale.setScalar(0.82 + 0.34 * Math.sin(t * 2.4 + b.phase));

  const arr = snowGeo.attributes.position.array;
  for (let i = 0; i < SNOW_COUNT; i++) {
    arr[i * 3 + 1] -= snowVel[i];
    arr[i * 3] += Math.sin(t + i) * 0.003;
    if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 9.8;
  }
  snowGeo.attributes.position.needsUpdate = true;

  renderer.render(scene, camera);
}

updateHUD();
animate();