import * as THREE from "three";

const $ = (selector) => document.querySelector(selector);
const sceneHost = $("#scene");
const gameScene = new THREE.Scene();
gameScene.background = new THREE.Color("#74866a");
gameScene.fog = new THREE.Fog("#9aa58d", 36, 180);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 220);
camera.position.set(0, 2.4, 0);
camera.rotation.order = "YXZ";
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
sceneHost.prepend(renderer.domElement);

gameScene.add(new THREE.HemisphereLight("#e3ecd8", "#3e4835", 2.2));
const sun = new THREE.DirectionalLight("#fff2cf", 3);
sun.position.set(-25, 34, -42);
sun.castShadow = true;
gameScene.add(sun);

const material = (color, roughness = 1) => new THREE.MeshStandardMaterial({ color, roughness });
const terrainMat = material("#6f805e");
const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), terrainMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.02;
ground.receiveShadow = true;
gameScene.add(ground);

const box = (w, h, d, color, x, y, z) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  gameScene.add(mesh);
  return mesh;
};
const cylinder = (rTop, rBottom, height, color, x, y, z, segments = 10) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, height, segments), material(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  gameScene.add(mesh);
  return mesh;
};

// Low-poly terrain and distant ridgelines create a lightweight, self-contained 3D range.
for (let i = 0; i < 13; i++) {
  const z = -18 - i * 10;
  const h = 4 + ((i * 13) % 8);
  const ridge = new THREE.Mesh(new THREE.ConeGeometry(15 + (i % 3) * 5, h, 5), material(i % 2 ? "#68775d" : "#7a886b"));
  ridge.position.set((i % 2 ? -1 : 1) * (18 + i * 1.7), h / 2 - 1, z);
  ridge.rotation.y = i * 0.3;
  gameScene.add(ridge);
}
for (let i = 0; i < 35; i++) {
  let x = Math.sin(i * 19.7) * (18 + (i % 4) * 5);
  const z = -12 - (i * 17) % 128;
  if (Math.abs(x) < 4 && z > -45) x = x < 0 ? -6 : 6;
  const scale = 0.7 + (i % 5) * 0.18;
  cylinder(0.13, 0.24, 2.2 * scale, "#51483a", x, 1.05 * scale, z, 6);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.15 * scale, 2.8 * scale, 6), material(i % 3 ? "#344536" : "#43513a"));
  crown.position.set(x, 2.7 * scale, z);
  crown.castShadow = true;
  gameScene.add(crown);
}
for (let i = 0; i < 18; i++) {
  const x = (i - 9) * 2.1;
  box(1.7, 0.045, 2.5, i % 2 ? "#798763" : "#647650", x, 0.01, -8 - (i % 4) * 2);
}

// A stylized fictional rifle silhouette in the lower foreground.
box(0.19, 0.18, 2.2, "#333a31", 0.12, 1.22, -1.5);
box(0.24, 0.24, 0.68, "#242a25", 0.12, 1.08, -0.56);
box(0.15, 0.1, 0.58, "#59604e", 0.12, 1.35, -1.08);
const barrel = cylinder(0.035, 0.04, 1.95, "#272d29", 0.12, 1.28, -3.2, 12);
barrel.rotation.x = Math.PI / 2;
box(0.18, 0.07, 0.48, "#242a25", 0.12, 1.48, -1.35);

const target = new THREE.Group();
const targetPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 32), material("#d2d3bb", 0.5));
targetPlate.rotation.x = Math.PI / 2;
targetPlate.castShadow = true;
target.add(targetPlate);
const targetCore = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.075, 24), material("#bc7144", 0.55));
targetCore.rotation.x = Math.PI / 2;
targetCore.position.z = 0.045;
target.add(targetCore);
const targetPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8), material("#4a4b3b"));
targetPost.position.y = -1.2;
target.add(targetPost);
gameScene.add(target);

const ranges = [320, 420, 560, 680];
const state = {
  range: 420, zero: 400, zoom: 8, elevation: 0, windage: 0, wind: 3.2,
  hits: 0, points: 0, cash: 1250, magazine: 5, magSize: 5, totalAmmo: 40,
  ammo: "match", inventory: { match: 40, heavy: 0, light: 0 }, rifle: "V-90 Longbow", equipped: "longbow",
  owned: ["longbow"], aimX: 0, aimY: 0, panel: "range", shotId: 0,
};
const arsenal = [
  { id: "longbow", name: "V-90 Longbow", type: "PRECISÃO / WESTERN", detail: "Plataforma fictícia equilibrada. Compatível com ópticas modulares e coronha ajustável.", price: 0, ammo: "match", compatibleAmmo: ["match", "light"], magazine: 5, dropFactor: 1, windFactor: 1 },
  { id: "boreal", name: "Boreal K-12", type: "PRECISÃO / EASTERN", detail: "Projeto fictício de ferrolho com perfil robusto e recuo de jogo moderado.", price: 2100, ammo: "heavy", compatibleAmmo: ["heavy"], magazine: 5, dropFactor: 1.08, windFactor: 0.94 },
  { id: "mistral", name: "Mistral-308", type: "PRECISÃO / WESTERN", detail: "Plataforma compacta para sessões de treino de médio alcance.", price: 1650, ammo: "match", compatibleAmmo: ["match", "light"], magazine: 5, dropFactor: 0.94, windFactor: 1.08 },
  { id: "taiga", name: "Taiga S-9", type: "PRECISÃO / EASTERN", detail: "Rifle fictício de precisão com carregador ampliado e ergonomia pesada.", price: 2950, ammo: "heavy", compatibleAmmo: ["heavy", "light"], magazine: 7, dropFactor: 1.12, windFactor: 0.9 },
];
const ammoTypes = [
  { id: "match", name: "Match • 6.5", price: 12, description: "Cartucho de treino fictício, agrupamento estável e trajetória previsível.", dropFactor: 1, windFactor: 1 },
  { id: "heavy", name: "Heavy • 7.2", price: 16, description: "Carga virtual de maior massa e resposta de recuo mais pronunciada.", dropFactor: 1.14, windFactor: 0.82 },
  { id: "light", name: "Light • 5.8", price: 9, description: "Munição leve para sessões de prática de curta e média distância.", dropFactor: 0.88, windFactor: 1.18 },
];
const upgrades = [
  { id: "stock", name: "Coronha ajustável", type: "ERGONOMIA", detail: "Reduz a oscilação visual durante a mira.", price: 350 },
  { id: "bipod", name: "Bipé de campo", type: "ESTABILIDADE", detail: "Aumenta a estabilidade após alguns segundos sem mover a mira.", price: 500 },
  { id: "muzzle", name: "Freio de boca modular", type: "CONTROLE", detail: "Diminui a animação de recuo no ciclo de disparo.", price: 420 },
  { id: "optic", name: "Trilho óptico universal", type: "COMPATIBILIDADE", detail: "Desbloqueia montagem de ópticas compatíveis da oficina.", price: 280 },
];
const ownedParts = new Set(["optic"]);
const ownedOptics = new Set(["field"]);
const saveKey = "longshot-save-v1";

function activeRifle() {
  return arsenal.find((item) => item.id === state.equipped) ?? arsenal[0];
}

function selectedAmmo() {
  return ammoTypes.find((item) => item.id === state.ammo) ?? ammoTypes[0];
}

function calculateHold(range, zero, wind, rifle = activeRifle(), ammo = selectedAmmo()) {
  const distanceScale = range / 420;
  return {
    elevation: ((range - zero) * 0.0048 + distanceScale ** 2 * 0.8) * ammo.dropFactor * rifle.dropFactor,
    windage: wind * distanceScale * 0.13 * ammo.windFactor * rifle.windFactor,
  };
}

function updateSmartReadout() {
  const readout = $("#smart-hold");
  if (!readout) return;
  if (!ownedOptics.has("ember")) {
    readout.textContent = "ASSISTÊNCIA DESATIVADA • Adquira Smart Tech para exibir sugestão de jogo.";
    return;
  }
  const rifle = arsenal.find((item) => item.id === $("#smart-rifle")?.value) ?? activeRifle();
  const ammo = ammoTypes.find((item) => item.id === $("#smart-ammo")?.value) ?? selectedAmmo();
  const hold = calculateHold(state.range, state.zero, state.wind, rifle, ammo);
  readout.textContent = `SUGESTÃO VIRTUAL • ELEVAÇÃO ${hold.elevation.toFixed(1)} MRAD • DERIVAÇÃO ${hold.windage.toFixed(1)} MRAD`;
}

function persistGame() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({
      range: state.range, zero: state.zero, zoom: state.zoom, elevation: state.elevation, windage: state.windage, wind: state.wind,
      hits: state.hits, points: state.points, cash: state.cash, magazine: state.magazine, ammo: state.ammo, inventory: state.inventory,
      equipped: state.equipped, owned: state.owned, aimX: state.aimX, aimY: state.aimY,
      ownedParts: [...ownedParts], ownedOptics: [...ownedOptics],
    }));
  } catch (error) {
    console.warn("Não foi possível salvar o progresso local.", error);
  }
}

function restoreGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey) ?? "null");
    if (!saved || typeof saved !== "object") return;
    const finite = (value, fallback, min, max) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
    state.equipped = arsenal.some((item) => item.id === saved.equipped) ? saved.equipped : "longbow";
    state.owned = Array.isArray(saved.owned) ? [...new Set([...saved.owned.filter((id) => arsenal.some((item) => item.id === id)), "longbow"])] : ["longbow"];
    state.range = ranges.includes(saved.range) ? saved.range : 420;
    state.zero = finite(saved.zero, 400, 100, 1000);
    state.zoom = finite(saved.zoom, 8, 4, 16);
    state.elevation = finite(saved.elevation, 0, -8, 8);
    state.windage = finite(saved.windage, 0, -8, 8);
    state.wind = finite(saved.wind, 3.2, 0, 12);
    state.hits = finite(saved.hits, 0, 0, 1000000);
    state.points = finite(saved.points, 0, 0, 100000000);
    state.cash = finite(saved.cash, 1250, 0, 100000000);
    state.aimX = finite(saved.aimX, 0, -300, 300);
    state.aimY = finite(saved.aimY, 0, -200, 200);
    state.inventory = Object.fromEntries(ammoTypes.map((ammo) => [ammo.id, finite(saved.inventory?.[ammo.id], ammo.id === "match" ? 40 : 0, 0, 10000)]));
    const rifle = activeRifle();
    state.rifle = rifle.name;
    state.magSize = rifle.magazine;
    state.ammo = rifle.compatibleAmmo.includes(saved.ammo) ? saved.ammo : rifle.ammo;
    state.magazine = finite(saved.magazine, 0, 0, state.magSize);
    if (!rifle.compatibleAmmo.includes(saved.ammo)) state.magazine = 0;
    state.totalAmmo = state.inventory[state.ammo];
    for (const part of upgrades) if (Array.isArray(saved.ownedParts) && saved.ownedParts.includes(part.id)) ownedParts.add(part.id);
    for (const id of ["field", "ridge", "ember"]) if (Array.isArray(saved.ownedOptics) && saved.ownedOptics.includes(id)) ownedOptics.add(id);
  } catch (error) {
    console.warn("O progresso salvo não pôde ser carregado; uma sessão nova será iniciada.", error);
  }
}
restoreGame();

function resize() {
  const { width, height } = sceneHost.getBoundingClientRect();
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(sceneHost);
resize();

function placeTarget() {
  const rangeIndex = Math.max(0, ranges.indexOf(state.range));
  const z = 18 + rangeIndex * 12;
  target.position.set(0.7 + rangeIndex * 0.3, 2.15, -z);
  $("#range-label").textContent = `DIST ${state.range} m`;
  $("#target-distance").textContent = `${state.range} metros • placa metálica`;
  $("#target-name").textContent = `Silhueta — setor 0${rangeIndex + 2}`;
  camera.far = z + 110;
  camera.updateProjectionMatrix();
  $("#accuracy").textContent = `${Math.max(58, 96 - Math.abs(state.range - state.zero) * 0.08).toFixed(0)}%`;
}
placeTarget();

function updateControls() {
  $("#elevation").value = state.elevation;
  $("#windage").value = state.windage;
  $("#elevation-value").innerHTML = `${state.elevation.toFixed(1)} <small>MRAD</small>`;
  $("#windage-value").innerHTML = `${state.windage.toFixed(1)} <small>MRAD</small>`;
  $("#hold-display").textContent = `${state.elevation.toFixed(1)} / ${state.windage.toFixed(1)}`;
  $("#zero-distance").textContent = state.zero;
  $("#zero-label").textContent = `ZERO ${state.zero} m`;
  $("#zoom-value").innerHTML = `${state.zoom}<span>×</span>`;
  $("#wind-value").innerHTML = `${state.wind.toFixed(1)} m/s <small>NNE</small>`;
  $("#weather").textContent = `VENTO ${state.wind.toFixed(1)} • NNE`;
  $("#rifle-name").textContent = state.rifle;
  $("#rifle-scene").textContent = state.rifle.toUpperCase();
  $("#ammo-name").textContent = selectedAmmo().name;
  $("#ammo-scene").textContent = selectedAmmo().name.toUpperCase();
  $("#score").innerHTML = `${String(state.hits).padStart(2, "0")} <small>HITS</small>`;
  $("#points").textContent = String(state.points).padStart(3, "0");
  $("#cash").textContent = `$ ${state.cash.toLocaleString("en-US")}`;
  const hold = calculateHold(state.range, state.zero, state.wind);
  $("#accuracy").textContent = `${Math.max(0, 100 - Math.hypot(state.elevation - hold.elevation, state.windage - hold.windage) * 17).toFixed(0)}%`;
  const ammoSelect = $("#ammo-loadout");
  if (ammoSelect) {
    ammoSelect.innerHTML = activeRifle().compatibleAmmo.map((id) => {
      const ammo = ammoTypes.find((item) => item.id === id);
      return `<option value="${id}">${ammo.name}</option>`;
    }).join("");
    ammoSelect.value = state.ammo;
  }
  updateSmartReadout();
  persistGame();
}
updateControls();

let dragging = false;
let lastPointer = { x: 0, y: 0 };
sceneHost.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  dragging = true;
  lastPointer = { x: event.clientX, y: event.clientY };
  sceneHost.setPointerCapture(event.pointerId);
});
sceneHost.addEventListener("pointermove", (event) => {
  if (!dragging) return;
  state.aimX += event.clientX - lastPointer.x;
  state.aimY += event.clientY - lastPointer.y;
  lastPointer = { x: event.clientX, y: event.clientY };
  camera.rotation.y = state.aimX * 0.0009;
  camera.rotation.x = Math.max(-0.2, Math.min(0.2, state.aimY * 0.0009));
});
sceneHost.addEventListener("pointerup", () => { dragging = false; persistGame(); });
sceneHost.addEventListener("pointercancel", () => { dragging = false; persistGame(); });

$("#ammo-loadout").addEventListener("change", (event) => {
  if (state.magazine > 0) state.inventory[state.ammo] += state.magazine;
  state.ammo = event.target.value;
  state.magazine = 0;
  state.totalAmmo = state.inventory[state.ammo];
  updateControls();
});

$("#elevation").addEventListener("input", (event) => { state.elevation = Number(event.target.value); updateControls(); });
$("#windage").addEventListener("input", (event) => { state.windage = Number(event.target.value); updateControls(); });
document.querySelectorAll(".step-button").forEach((button) => button.addEventListener("click", () => {
  const key = button.dataset.adjust;
  state[key] = Math.max(-8, Math.min(8, Math.round((state[key] + Number(button.dataset.step)) * 10) / 10));
  updateControls();
}));

function adjustZero(delta) {
  state.zero = Math.max(100, Math.min(1000, state.zero + delta));
  sceneHost.querySelector(".scope-overlay").classList.remove("scope-anim");
  requestAnimationFrame(() => sceneHost.querySelector(".scope-overlay").classList.add("scope-anim"));
  updateControls();
}
$("#zero-down").addEventListener("click", (event) => adjustZero(event.shiftKey ? 25 : -25));
$("#zero-down").title = "Clique para reduzir o zero; Shift + clique para aumentar";
$("#zoom-control").addEventListener("click", () => {
  state.zoom = state.zoom >= 16 ? 4 : state.zoom + 4;
  const overlay = sceneHost.querySelector(".scope-overlay");
  overlay.style.transform = `scale(${1 + (state.zoom - 8) * 0.012})`;
  overlay.classList.remove("scope-anim");
  requestAnimationFrame(() => overlay.classList.add("scope-anim"));
  updateControls();
});
$("#new-target").addEventListener("click", () => {
  const current = ranges.indexOf(state.range);
  state.range = ranges[(current + 1) % ranges.length];
  state.wind = [2.4, 3.2, 4.7, 1.8][ranges.indexOf(state.range)];
  state.aimX = 0; state.aimY = 0;
  camera.rotation.set(0, 0, 0);
  placeTarget(); updateControls();
});

let audioContext;
function playShot() {
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === "suspended") audioContext.resume();
    const now = audioContext.currentTime;
    const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 1.2, audioContext.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const noise = audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.setValueAtTime(900, now); filter.frequency.exponentialRampToValueAtTime(110, now + 0.42);
    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0.72, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    noise.connect(filter).connect(gain).connect(audioContext.destination);
    noise.start(now); noise.stop(now + 0.88);
    const crack = audioContext.createOscillator();
    const crackGain = audioContext.createGain();
    crack.type = "triangle"; crack.frequency.setValueAtTime(145, now); crack.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    crackGain.gain.setValueAtTime(0.4, now); crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    crack.connect(crackGain).connect(audioContext.destination); crack.start(now); crack.stop(now + 0.2);
  } catch (error) {
    console.warn("Audio de disparo indisponível neste navegador.", error);
  }
}

function fire() {
  if (state.magazine <= 0) {
    showMagazine();
    return;
  }
  state.magazine--; state.shotId++;
  playShot();
  const flash = $("#shot-flash");
  flash.classList.remove("fire"); void flash.offsetWidth; flash.classList.add("fire");
  sceneHost.querySelector(".scope-overlay").animate([
    { transform: `scale(${1 + (state.zoom - 8) * 0.012}) translateY(0)` },
    { transform: `scale(${1 + (state.zoom - 8) * 0.012}) translateY(7px)` },
    { transform: `scale(${1 + (state.zoom - 8) * 0.012}) translateY(0)` },
  ], { duration: ownedParts.has("muzzle") ? 180 : 290, easing: "ease-out" });
  const hold = calculateHold(state.range, state.zero, state.wind);
  const error = Math.hypot(state.elevation - hold.elevation, state.windage - hold.windage) + Math.hypot(state.aimX, state.aimY) * 0.006;
  const hit = error < 0.62;
  const accuracy = Math.max(0, 100 - error * 17);
  if (hit) {
    state.hits++; state.points += 100;
    const confirmation = $("#hit-flash");
    confirmation.classList.add("show");
    window.setTimeout(() => confirmation.classList.remove("show"), 1200);
    targetPlate.material.color.set("#d6ed9a");
    window.setTimeout(() => targetPlate.material.color.set("#d2d3bb"), 260);
  } else {
    targetPlate.material.color.set("#a98262");
    window.setTimeout(() => targetPlate.material.color.set("#d2d3bb"), 180);
  }
  $("#hit-flash span").textContent = hit ? `+100 PTS • ${accuracy.toFixed(0)}%` : "ALVO NÃO ATINGIDO";
  updateControls();
  if (state.magazine === 0) showMagazine();
}

function reload() {
  const capacity = state.magSize - state.magazine;
  const loaded = Math.min(capacity, state.inventory[state.ammo]);
  if (loaded <= 0) {
    showMagazine();
    return;
  }
  state.magazine += loaded;
  state.inventory[state.ammo] -= loaded;
  state.totalAmmo = state.inventory[state.ammo];
  updateControls();
  showMagazine();
}

function showMagazine() {
  const notice = $("#mag-notice");
  $("#mag-count").textContent = `${state.magazine} / ${state.magSize}  •  RESERVA ${state.totalAmmo}`;
  notice.classList.add("show");
  window.clearTimeout(showMagazine.timeout);
  showMagazine.timeout = window.setTimeout(() => notice.classList.remove("show"), 2300);
}
$("#fire").addEventListener("click", fire);
$("#reload").addEventListener("click", reload);
window.addEventListener("keydown", (event) => {
  if (event.code === "Space" && !event.repeat && !event.target.matches("input,select,button")) { event.preventDefault(); fire(); }
  if (event.key.toLowerCase() === "r") showMagazine();
  if (event.key.toLowerCase() === "f" && !event.repeat && !event.target.matches("input,select,button")) reload();
});

function renderPanel(panel) {
  state.panel = panel;
  $("#content-panel").classList.toggle("hidden", panel === "range");
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.panel === panel));
  const content = $("#content-panel");
  if (panel === "range") return;
  if (panel === "armory") {
    content.innerHTML = `<div class="panel-toolbar"><div><h2>Arsenal de campo</h2><p>Equipamentos e componentes fictícios, com compatibilidade indicada por plataforma.</p></div><span class="eyebrow">CRÉDITOS $ ${state.cash.toLocaleString("en-US")}</span></div><div class="item-grid">${arsenal.map((item) => `<article class="item-card ${state.equipped === item.id ? "selected" : ""}"><span class="item-type">${item.type}</span><strong>${item.name}</strong><small>${item.detail}</small><small>Compatível: ${item.compatibleAmmo.map((id) => ammoTypes.find((ammo) => ammo.id === id).name).join(", ")} • carregador ${item.magazine} un.</small><button data-rifle="${item.id}" ${state.equipped === item.id ? "disabled" : ""}>${state.equipped === item.id ? "EQUIPADA" : state.owned.includes(item.id) ? "EQUIPAR" : `ADQUIRIR • $ ${item.price}`}</button></article>`).join("")}</div><h2 style="margin-top:24px">Peças compatíveis</h2><div class="item-grid">${upgrades.map((part) => `<article class="item-card ${ownedParts.has(part.id) ? "selected" : ""}"><span class="item-type">${part.type} • UNIVERSAL</span><strong>${part.name}</strong><small>${part.detail}</small><button data-part="${part.id}" ${ownedParts.has(part.id) ? "disabled" : ""}>${ownedParts.has(part.id) ? "INSTALADA" : `COMPRAR • $ ${part.price}`}</button></article>`).join("")}</div>`;
    content.querySelectorAll("[data-rifle]").forEach((button) => button.addEventListener("click", () => {
      const item = arsenal.find((entry) => entry.id === button.dataset.rifle);
      if (!state.owned.includes(item.id)) {
        if (state.cash < item.price) return alert("Créditos insuficientes para esta plataforma.");
        state.cash -= item.price; state.owned.push(item.id);
      }
      state.inventory[state.ammo] += state.magazine;
      state.equipped = item.id; state.rifle = item.name; state.ammo = item.ammo;
      state.magSize = item.magazine; state.magazine = 0;
      state.totalAmmo = state.inventory[state.ammo];
      updateControls(); renderPanel("armory");
    }));
    content.querySelectorAll("[data-part]").forEach((button) => button.addEventListener("click", () => {
      const part = upgrades.find((entry) => entry.id === button.dataset.part);
      if (state.cash < part.price) return alert("Créditos insuficientes para esta peça.");
      state.cash -= part.price; ownedParts.add(part.id); updateControls(); renderPanel("armory");
    }));
  } else if (panel === "workshop") {
    const compatibleAmmo = ammoTypes.filter((ammo) => activeRifle().compatibleAmmo.includes(ammo.id));
    const inventorySummary = compatibleAmmo.map((ammo) => `${ammo.name}: ${state.inventory[ammo.id]}`).join(" • ");
    content.innerHTML = `<div class="panel-toolbar"><div><h2>Oficina de munição</h2><p>Fabrique lotes compatíveis com a plataforma equipada usando créditos da sessão.</p></div><span class="eyebrow">CRÉDITOS $ ${state.cash.toLocaleString("en-US")}</span></div><p class="stock-summary">ESTOQUE COMPATÍVEL • ${inventorySummary}</p><div class="workshop-form"><label>TIPO DE CARTUCHO<select id="ammo-select">${compatibleAmmo.map((ammo) => `<option value="${ammo.id}" ${state.ammo === ammo.id ? "selected" : ""}>${ammo.name} • $ ${ammo.price}/un.</option>`).join("")}</select></label><label>QUANTIDADE<select id="batch-size"><option value="10">10 CARTUCHOS</option><option value="25">25 CARTUCHOS</option><option value="50">50 CARTUCHOS</option></select></label><label>ARMA EQUIPADA<input value="${state.rifle}" readonly /></label></div><div id="workshop-result" class="workshop-result">${selectedAmmo().description}</div><button id="craft" class="panel-action">FABRICAR LOTE</button><button id="convert" class="panel-action secondary-action">CONVERTER 100 PTS → $ 100</button>`;
    $("#ammo-select").addEventListener("change", (event) => {
      const ammo = ammoTypes.find((entry) => entry.id === event.target.value);
      $("#workshop-result").textContent = ammo.description;
    });
    $("#craft").addEventListener("click", () => {
      const ammo = ammoTypes.find((entry) => entry.id === $("#ammo-select").value);
      const amount = Number($("#batch-size").value);
      const cost = ammo.price * amount;
      if (state.cash < cost) return alert("Créditos insuficientes para fabricar este lote.");
      state.cash -= cost;
      state.inventory[ammo.id] += amount;
      state.totalAmmo = state.inventory[state.ammo];
      updateControls(); renderPanel("workshop");
    });
    $("#convert").addEventListener("click", () => {
      if (state.points < 100) return alert("Você precisa de pelo menos 100 pontos para converter.");
      state.points -= 100; state.cash += 100; updateControls(); renderPanel("workshop");
    });
  } else if (panel === "optics") {
    const optics = [
      { id: "field", name: "Fieldglass 4–16×", type: "VARIÁVEL / USO GERAL", detail: "Ampliação ajustável para treino de campo. Retículo graduado de jogo.", price: 0 },
      { id: "ridge", name: "Ridgeview 6–24×", type: "VARIÁVEL / LONGO ALCANCE", detail: "Campo de visão estreito, mais detalhe visual e ajuste de zoom ampliado.", price: 720 },
      { id: "ember", name: "Ember Smart 5–20×", type: "SMART TECH / ASSISTIDA", detail: "Exibe estimativa de hold usando dados virtuais da plataforma, cartucho e vento.", price: 1150 },
    ];
    content.innerHTML = `<div class="panel-toolbar"><div><h2>Ópticas de precisão</h2><p>Ajuste ampliação e dados de assistência. Leituras smart são estimativas de jogo.</p></div><span class="eyebrow">CONFIGURAÇÃO ATIVA</span></div><div class="item-grid">${optics.map((optic) => `<article class="item-card ${ownedOptics.has(optic.id) ? "selected" : ""}"><span class="item-type">${optic.type}</span><strong>${optic.name}</strong><small>${optic.detail}</small><button data-optic="${optic.id}" ${ownedOptics.has(optic.id) ? "disabled" : ""}>${ownedOptics.has(optic.id) ? "DISPONÍVEL" : `ADQUIRIR • $ ${optic.price}`}</button></article>`).join("")}</div><div class="workshop-form"><label>PLATAFORMA<select id="smart-rifle">${arsenal.filter((item) => state.owned.includes(item.id)).map((item) => `<option value="${item.id}" ${state.equipped === item.id ? "selected" : ""}>${item.name}</option>`).join("")}</select></label><label>CARTUCHO<select id="smart-ammo">${ammoTypes.filter((ammo) => activeRifle().compatibleAmmo.includes(ammo.id)).map((ammo) => `<option value="${ammo.id}" ${state.ammo === ammo.id ? "selected" : ""}>${ammo.name}</option>`).join("")}</select></label><label>CONDIÇÕES<input id="smart-wind" value="${state.wind.toFixed(1)} m/s • NNE • ${state.range} m" readonly /></label></div><div id="smart-hold" class="workshop-result">ASSISTÊNCIA DESATIVADA • Equipar Smart Tech para exibir sugestão de jogo.</div>`;
    content.querySelectorAll("[data-optic]").forEach((button) => button.addEventListener("click", () => {
      const optic = optics.find((entry) => entry.id === button.dataset.optic);
      if (state.cash < optic.price) return alert("Créditos insuficientes para esta óptica.");
      state.cash -= optic.price; ownedOptics.add(optic.id); updateControls(); renderPanel("optics");
    }));
    const updateSmartAmmoOptions = () => {
      const selectedRifle = arsenal.find((item) => item.id === $("#smart-rifle").value) ?? activeRifle();
      const supportedAmmo = ammoTypes.filter((ammo) => selectedRifle.compatibleAmmo.includes(ammo.id));
      $("#smart-ammo").innerHTML = supportedAmmo.map((ammo) => `<option value="${ammo.id}">${ammo.name}</option>`).join("");
      if (!supportedAmmo.some((ammo) => ammo.id === $("#smart-ammo").value)) $("#smart-ammo").value = selectedRifle.ammo;
      updateSmartReadout();
    };
    $("#smart-rifle").addEventListener("change", updateSmartAmmoOptions);
    $("#smart-ammo").addEventListener("change", updateSmartReadout);
    updateSmartReadout();
  }
}
document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => renderPanel(tab.dataset.panel)));

const clock = new THREE.Timer();
clock.connect(document);
function animate() {
  clock.update();
  const time = clock.getElapsed();
  sun.position.x = -25 + Math.sin(time * 0.035) * 6;
  camera.position.y = 2.4 + (dragging ? 0 : Math.sin(time * 0.7) * 0.006);
  renderer.render(gameScene, camera);
  requestAnimationFrame(animate);
}
animate();
