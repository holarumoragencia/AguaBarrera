/*!
 * AquaLOCK® Quickwall · imágenes fijas para "Ampliación en línea" y "Configuración en ángulo"
 * Mismo estilo de maqueta que las animaciones. Parámetros URL:
 *   ?view=linea | angulo   ·   &labels=0 (sin rótulos)
 * Al terminar de renderizar: window.__done = true
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const qs = new URLSearchParams(location.search);
const VIEW = qs.get('view') || 'linea';
const LABELS = qs.get('labels') !== '0';
const FONT = '"Archivo", Roboto, Arial, sans-serif';
const C = { ink: '#313134', grey: '#797D8E', hair: '#e3e5ec' };

const host = document.querySelector('.aqimg');
const r = host.getBoundingClientRect();
const cw = r.width, ch = r.height;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio || 1);
renderer.setSize(cw, ch, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#ffffff');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .55;

function speckle(base, n, seed) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const x = cv.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const rr = rnd() < .08 ? 3 + rnd() * 6 : .8 + rnd() * 1.6;
    x.fillStyle = rnd() < .5 ? 'rgba(90,95,110,' + (.25 + rnd() * .3) + ')' : 'rgba(255,255,255,' + (.35 + rnd() * .4) + ')';
    x.beginPath(); x.ellipse(rnd() * 512, rnd() * 512, rr, rr * (.6 + rnd() * .4), rnd() * 3, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const cutTexX = speckle('#c9ccd5', 2600, 7), cutTexZ = speckle('#c9ccd5', 2600, 9);

const M = {
  floor: new THREE.MeshStandardMaterial({ color: '#eef0f3', roughness: .95 }),
  wall: new THREE.MeshStandardMaterial({ color: '#d7dae2', roughness: .92 }),
  cap: new THREE.MeshStandardMaterial({ color: '#eceef2', roughness: .9 }),
  cutX: new THREE.MeshStandardMaterial({ color: '#ffffff', map: cutTexX, roughness: .95 }),
  cutZ: new THREE.MeshStandardMaterial({ color: '#ffffff', map: cutTexZ, roughness: .95 }),
  alu: new THREE.MeshStandardMaterial({ color: '#c4c8d0', roughness: .32, metalness: .65 }),
  aluDark: new THREE.MeshStandardMaterial({ color: '#9da2ad', roughness: .35, metalness: .6 }),
  post: new THREE.MeshStandardMaterial({ color: '#7f848f', roughness: .4, metalness: .7 }),
  steel: new THREE.MeshStandardMaterial({ color: '#d3d6dd', roughness: .18, metalness: .9 }),
  mortar: new THREE.MeshStandardMaterial({ color: '#b3b7c1', roughness: .95 }),
  metal: new THREE.MeshStandardMaterial({ color: '#c9ccd4', roughness: .25, metalness: .85 }),
  lever: new THREE.MeshStandardMaterial({ color: '#4a4c53', roughness: .35, metalness: .5 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#3b4fc4', roughness: .6 }),
  cabinet: new THREE.MeshStandardMaterial({ color: '#a3a8b3', roughness: .55, metalness: .2 }),
  cabinetDark: new THREE.MeshStandardMaterial({ color: '#8b909b', roughness: .55, metalness: .2 }),
  edge: new THREE.LineBasicMaterial({ color: '#8a8ea0', transparent: true, opacity: .45 })
};
const root = new THREE.Group(); scene.add(root);
const shadow = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
function box(x0, x1, y0, y1, z0, z1, mat, parent = root, e = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (e) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), M.edge));
  parent.add(shadow(m)); return m;
}
function rbox(x0, x1, y0, y1, z0, z1, rr, mat, parent = root) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, Math.min(rr, (x1 - x0) / 2.01, (y1 - y0) / 2.01, (z1 - z0) / 2.01)), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); parent.add(shadow(m)); return m;
}
function cyl(x, y0, y1, z, rr, mat, parent = root) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, y1 - y0, 48), mat);
  m.position.set(x, (y0 + y1) / 2, z); parent.add(shadow(m)); return m;
}

/* ---------- unidad Quickwall (local: x = ancho, y = alto, z = espesor; frente +z) ---------- */
const T = .07;
function unit(w, h, leverSide = -1) {
  const g = new THREE.Group();
  const b = (x0, x1, y0, y1, z0, z1, rr, mat) => rbox(x0, x1, y0, y1, z0, z1, rr, mat, g);
  b(.03, w - .03, .016, h - .03, .016, T - .006, .01, M.alu);
  for (let y = .16; y < h - .05; y += .16) b(.045, w - .045, y - .006, y + .006, T - .008, T, .003, M.aluDark);
  b(0, .035, .012, h, .014, T + .004, .01, M.aluDark); b(w - .035, w, .012, h, .014, T + .004, .01, M.aluDark);
  b(.06, w - .06, h - .04, h + .01, .014, T + .004, .012, M.aluDark);
  [.27, .73].forEach(f => { const x = w * f; b(x - .11, x - .09, h, h + .1, .028, .044, .006, M.metal); b(x + .09, x + .11, h, h + .1, .028, .044, .006, M.metal); b(x - .11, x + .11, h + .08, h + .1, .028, .044, .006, M.metal); });
  // palanca de presión (bloqueada)
  const lev = new THREE.Mesh(new RoundedBoxGeometry(.5, .04, .024, 2, .01), M.lever);
  lev.position.set(leverSide < 0 ? .36 : w - .36, h - .22, T + .014); g.add(shadow(lev));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .03, 24), M.metal); hub.rotation.x = Math.PI / 2;
  hub.position.set(leverSide < 0 ? .12 : w - .12, h - .22, T + .014); g.add(hub);
  // juntas EPDM: base y laterales (finas)
  b(.02, w - .02, 0, .016, .016, T - .004, .004, M.rubber);
  // etiqueta
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 96;
  const x = cv.getContext('2d'); x.fillStyle = '#c4c8d0'; x.fillRect(0, 0, 640, 96); x.textBaseline = 'middle';
  x.font = '600 52px Archivo, Arial, sans-serif'; x.fillStyle = '#1f3a93'; x.fillText('AquaLOCK', 10, 52);
  const tw = x.measureText('AquaLOCK').width; x.font = '500 24px Archivo, Arial'; x.fillText('®', 12 + tw, 30);
  x.font = '600 52px Archivo, Arial, sans-serif'; x.fillStyle = '#e07a1f'; x.fillText('Quickwall', 46 + tw, 52);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.6, .09), new THREE.MeshStandardMaterial({ map: tex, roughness: .35, metalness: .5 }));
  pl.position.set(w / 2, h - .13, T + .002); g.add(pl);
  return g;
}
// poste asegurable + anclaje inoxidable sellado con mortero
function post(x, z, h) {
  rbox(x - .045, x + .045, .02, h + .08, z - .045, z + .045, .012, M.post);
  rbox(x - .055, x + .055, h + .07, h + .1, z - .055, z + .055, .01, M.post);       // remate
  cyl(x, 0, .02, z, .085, M.steel);                                                  // brida de anclaje inox
  cyl(x, -.002, .004, z, .13, M.mortar);                                             // anillo de mortero
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => cyl(x + a * .055, .02, .03, z + b * .055, .01, M.metal));
}
function pillar(x0, x1, z0, z1, h) {
  box(x0, x1, 0, h, z0, z1, M.wall);
  rbox(x0 - .03, x1 + .03, h, h + .06, z0 - .03, z1 + .03, .015, M.cap);
}

/* ---------- escenas ---------- */
const H = 1.0;
let FIT = [], CAM = { az: -32, el: 27 }, LAB = [];
if (VIEW === 'linea') {
  const W1 = 1.5, PW = .09;
  box(-1.0, 4.1, -.3, -.002, -1.0, .9, [M.floor, M.cutX, M.floor, M.floor, M.cutZ, M.floor]);
  pillar(-.4, 0, -.18, .22, 1.55);
  pillar(2 * W1 + PW, 2 * W1 + PW + .4, -.18, .22, 1.55);
  const u1 = unit(W1, H, -1); u1.position.set(0, 0, 0); root.add(u1);
  const u2 = unit(W1, H, 1); u2.position.set(W1 + PW, 0, 0); root.add(u2);
  post(W1 + PW / 2, T / 2, H);
  FIT = [[-.45, 0, -.2], [3.55, 0, -.2], [-.45, 1.62, .25], [3.55, 1.62, .25], [-1, -.3, .9], [4.1, -.3, .9], [-1, -.3, -1], [4.1, 0, -1]];
  CAM = { az: -30, el: 25 };
  cutTexX.repeat.set(1.9, .3); cutTexZ.repeat.set(5, .3);
  LAB = [
    { text: 'Poste asegurable', at: [W1 + PW / 2, H + .1, T / 2], dx: 60, dy: -70 },
    { text: 'Anclaje de acero inoxidable sellado con mortero', at: [W1 + PW / 2 + .1, 0, T / 2 + .08], dx: 70, dy: 70 },
    { text: 'Unidad Quickwall', at: [.45, .55, T], dx: -40, dy: 120 }
  ];
} else {
  const W1 = 1.6, PW = .09;
  // base elevada (podio) con corte
  box(-.75, 2.5, -.42, -.002, -2.6, .75, [M.cutX, M.floor, M.floor, M.floor, M.cutZ, M.floor]);
  pillar(-.4, 0, -.2, .2, 1.55);                                         // pilar izquierdo
  const cx = W1 + PW / 2;                                                // poste de esquina
  pillar(cx - .2, cx + .2, -W1 - .025 - .4, -W1 - .025, 1.55);               // pilar del fondo
  const uA = unit(W1, H, -1); uA.position.set(0, 0, 0); root.add(uA);
  const uB = unit(W1, H, 1); uB.rotation.y = Math.PI / 2; uB.position.set(cx - T / 2, 0, -.025); root.add(uB);   // frente hacia +x
  post(cx, T / 2 - .01, H);
  // equipo protegido dentro de la esquina
  rbox(.35, 1.2, 0, 1.25, -1.35, -.55, .02, M.cabinet);
  box(.36, 1.19, .1, 1.15, -.55, -.54, M.cabinetDark, root, false);
  for (let y = .25; y < 1.1; y += .12) rbox(.5, 1.05, y, y + .025, -.545, -.535, .005, M.cabinet);
  FIT = [[-.45, 0, -.25], [cx + .25, 0, .1], [-.45, 1.62, .25], [cx + .25, 1.62, -W1 - .5], [-.75, -.42, .75], [2.5, -.42, .75], [2.5, -.42, -2.6], [-.75, 0, -2.6], [.35, 1.25, -1.35]];
  CAM = { az: 40, el: 27 };
  cutTexX.repeat.set(5, .4); cutTexZ.repeat.set(5, .4);
  LAB = [
    { text: 'Poste de esquina', at: [cx, H + .1, T / 2], dx: 60, dy: -60 },
    { text: 'Equipo protegido', at: [.78, 1.25, -.95], dx: -60, dy: -50 },
    { text: 'Unión en ángulo, sin barrera permanente', at: [cx + .06, .02, .05], dx: 50, dy: 80 }
  ];
}

/* ---------- luces ---------- */
scene.add(new THREE.HemisphereLight('#ffffff', '#d9dce6', .8));
const sun = new THREE.DirectionalLight('#ffffff', 2.2);
sun.position.set(VIEW === 'linea' ? -6 : 8, 12, 9); sun.target.position.set(1.4, 0, -.4);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 5; sun.shadow.bias = -.0003; sun.shadow.normalBias = .01;
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 40 });
scene.add(sun, sun.target);

/* ---------- cámara: encaje automático ---------- */
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200);
const tgt = new THREE.Vector3(1.4, .5, -.4);
const az = CAM.az * Math.PI / 180, el = CAM.el * Math.PI / 180;
cam.position.set(tgt.x + 60 * Math.sin(az) * Math.cos(el), tgt.y + 60 * Math.sin(el), tgt.z + 60 * Math.cos(az) * Math.cos(el));
cam.lookAt(tgt); cam.updateMatrixWorld();
const v = new THREE.Vector3();
let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
FIT.forEach(p => { v.set(...p).applyMatrix4(cam.matrixWorldInverse); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); });
const pad = LABELS ? { l: 40, r: 40, t: 40, b: 40 } : { l: 30, r: 30, t: 30, b: 30 };
const k = cw / 900;
const u = Math.max((x1 - x0) / (cw - (pad.l + pad.r) * k), (y1 - y0) / (ch - (pad.t + pad.b) * k));
const cx0 = (x0 + x1) / 2, cy0 = (y0 + y1) / 2;
cam.left = cx0 - cw / 2 * u; cam.right = cx0 + cw / 2 * u; cam.top = cy0 + ch / 2 * u; cam.bottom = cy0 - ch / 2 * u;
cam.updateProjectionMatrix();

/* ---------- render + rótulos ---------- */
document.fonts.ready.then(() => {
  renderer.render(scene, cam);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${cw} ${ch}`); host.appendChild(svg);
  const mk = (tag, a, p = svg) => { const e = document.createElementNS(NS, tag); for (const kk in a) e.setAttribute(kk, a[kk]); p.appendChild(e); return e; };
  if (LABELS) LAB.forEach(l => {
    v.set(...l.at).project(cam); const A = [(v.x + 1) / 2 * cw, (1 - v.y) / 2 * ch], L = [A[0] + l.dx * k, A[1] + l.dy * k];
    mk('path', { d: `M${A[0]} ${A[1]}L${L[0]} ${L[1]}`, stroke: C.grey, 'stroke-width': 1 * k, fill: 'none' });
    mk('circle', { cx: A[0], cy: A[1], r: 3 * k, fill: '#fff', stroke: C.grey, 'stroke-width': 1.2 * k });
    const t = mk('text', { 'font-family': FONT, 'font-size': 14 * k, 'font-weight': 600, fill: C.ink }); t.textContent = l.text;
    const w = t.getComputedTextLength() + 22 * k, hh = 30 * k, x = l.dx >= 0 ? L[0] : L[0] - w, y = L[1] - hh / 2;
    const bx = mk('rect', { x, y, width: w, height: hh, rx: 6 * k, fill: '#fff', stroke: C.hair, 'stroke-width': 1 });
    svg.insertBefore(bx, t); t.setAttribute('x', x + 11 * k); t.setAttribute('y', y + 20 * k);
  });
  window.__done = true;
});
