/*!
 * AquaLOCK® Quickwall · "Cómo funciona la barrera Quickwall" — modo de uso
 * Escena 3D (Three.js) + panel narrativo SVG que acompaña cada paso.
 * API: window.__aq = { render(t), play(), pause(), DUR }
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const C = {
  ink: '#313134', text: '#363636', grey: '#797D8E', hair: '#e3e5ec', line: '#eceef2',
  blue: '#728AFB', blueDark: '#4a5fd0', blueSoft: '#F1F3FF', orange: '#FF914D'
};
const FONT = '"Archivo", Roboto, Arial, sans-serif';
const DUR = 18;
const cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
const seg = (t, a, b) => cl((t - a) / (b - a));
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo = x => 1 - Math.pow(1 - x, 3);
const es = x => (1 - Math.cos(Math.PI * x)) / 2;
const lerp = (a, b, k) => a + (b - a) * k;
const fmt = v => v.toFixed(2).replace('.', ',');

/* ---------------- guion (texto de la landing) ---------------- */
const STEPS = [
  { t0: .3, t1: 3.6, kicker: 'Preparación', title: 'Perfiles en L ya instalados',
    desc: 'Quedan fijados al edificio, apenas se ven y se pueden pintar del color de la pared.' },
  { t0: 3.6, t1: 8.0, kicker: 'Colocación', title: 'Se coloca con un clic, sin herramientas',
    desc: 'Se apoya en los perfiles y el mecanismo de bloqueo genera la presión de sellado. Menos de 5 minutos.' },
  { t0: 8.0, t1: 13.2, kicker: 'Sellado', title: 'El sello se comprime',
    desc: 'Las juntas de EPDM sellan contra los perfiles y el suelo, y se expanden bajo la presión del agua.' },
  { t0: 13.2, t1: 17.4, kicker: 'Después', title: 'Se retira y el paso queda libre',
    desc: 'Es un único elemento: se quita en segundos, no deja umbral y se limpia con facilidad.' }
];

export function create(host, opts = {}) {
  const W = 1200, H = 675, SCN = 760;
  const v3 = new THREE.Vector3();

  /* ---------------- renderer ---------------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!opts.capture });
  renderer.setPixelRatio(opts.pixelRatio || Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ffffff');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .55;

  function speckle(base, n, seed) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 512;
    const x = cv.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 512, 512);
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const r = rnd() < .08 ? 3 + rnd() * 6 : .8 + rnd() * 1.6;
      x.fillStyle = rnd() < .5 ? 'rgba(90,95,110,' + (.25 + rnd() * .3) + ')' : 'rgba(255,255,255,' + (.35 + rnd() * .4) + ')';
      x.beginPath(); x.ellipse(rnd() * 512, rnd() * 512, r, r * (.6 + rnd() * .4), rnd() * 3, 0, 7); x.fill();
    }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const concTex = speckle('#c9ccd5', 2600, 7); concTex.repeat.set(8, .5);
  const wallTex = speckle('#d2d5dd', 1800, 11); wallTex.repeat.set(.4, 3.5);

  /* ---------------- materiales ---------------- */
  const M = {
    white: new THREE.MeshStandardMaterial({ color: '#f6f7f9', roughness: .9 }),
    wall: new THREE.MeshStandardMaterial({ color: '#e7e9ee', roughness: .92 }),
    floorOut: new THREE.MeshStandardMaterial({ color: '#eceef2', roughness: .95 }),
    floorIn: new THREE.MeshStandardMaterial({ color: '#f7f8fa', roughness: .95 }),
    cut: new THREE.MeshStandardMaterial({ color: '#ffffff', map: concTex, roughness: .95 }),
    wallCut: new THREE.MeshStandardMaterial({ color: '#ffffff', map: wallTex, roughness: .95 }),
    door: new THREE.MeshStandardMaterial({ color: '#7b808c', roughness: .6, metalness: .1 }),
    doorFrame: new THREE.MeshStandardMaterial({ color: '#5d616c', roughness: .5, metalness: .2 }),
    metal: new THREE.MeshStandardMaterial({ color: '#c9ccd4', roughness: .25, metalness: .85 }),
    lprof: new THREE.MeshStandardMaterial({ color: '#b9bdc7', roughness: .35, metalness: .6, emissive: new THREE.Color('#728AFB'), emissiveIntensity: 0 }),
    alu: new THREE.MeshStandardMaterial({ color: '#c4c8d0', roughness: .32, metalness: .65 }),
    aluDark: new THREE.MeshStandardMaterial({ color: '#9da2ad', roughness: .35, metalness: .6 }),
    lever: new THREE.MeshStandardMaterial({ color: '#4a4c53', roughness: .35, metalness: .5 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#3b4fc4', roughness: .6, emissive: new THREE.Color('#728AFB'), emissiveIntensity: 0 }),
    water: new THREE.MeshStandardMaterial({ color: '#7d93fb', roughness: .2, transparent: true, opacity: .3, depthWrite: false }),
    waterCut: new THREE.MeshStandardMaterial({ color: '#8ea1fb', roughness: .3, transparent: true, opacity: .34, depthWrite: false }),
    waterTop: new THREE.MeshStandardMaterial({ color: '#728AFB', roughness: .06, metalness: .1, transparent: true, opacity: .16, depthWrite: false }),
    edge: new THREE.LineBasicMaterial({ color: '#8a8ea0', transparent: true, opacity: .45 }),
    waterEdge: new THREE.LineBasicMaterial({ color: '#4a5fd0', transparent: true, opacity: .85 })
  };

  const root = new THREE.Group(); scene.add(root);
  const shadow = (o, c = true, r = true) => { o.traverse(m => { if (m.isMesh) { m.castShadow = c; m.receiveShadow = r; } }); return o; };
  const edges = (m, a = 30) => { m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, a), M.edge)); return m; };
  function box(x0, x1, y0, y1, z0, z1, mat = M.wall, parent = root, e = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    if (e) edges(m); parent.add(shadow(m)); return m;
  }
  function rbox(x0, x1, y0, y1, z0, z1, r, mat, parent = root) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, Math.min(r, (x1 - x0) / 2.01, (y1 - y0) / 2.01, (z1 - z0) / 2.01)), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); parent.add(shadow(m)); return m;
  }
  const cutX = (cutMat, other = M.wall) => [cutMat, other, other, other, other, other];

  /* ---------------- edificio (corte en x = XC) ---------------- */
  const XL = -2.6, XC = 1.9;               // muro: de XL al corte XC
  const OX = .5;                           // medio ancho del vano (puerta de 1 m)
  const OH = 2.1, WH = 2.75, WT = .3;
  // suelo exterior e interior
  box(XL, XC, -.4, -.002, -2.5, 3.2, cutX(M.cut, M.floorOut));
  box(XL, XC, -.002, 0, -2.5, -WT, cutX(M.wallCut, M.floorIn), root, false);
  // muro con vano
  box(XL, -OX, 0, WH, -WT, 0, M.wall);
  box(OX, XC, 0, WH, -WT, 0, cutX(M.wallCut));
  box(-OX, OX, OH, WH, -WT, 0, M.wall);
  // puerta de entrada (retranqueada)
  box(-OX, -OX + .06, 0, OH, -.2, -.12, M.doorFrame, root, false);
  box(OX - .06, OX, 0, OH, -.2, -.12, M.doorFrame, root, false);
  box(-OX, OX, OH - .06, OH, -.2, -.12, M.doorFrame, root, false);
  box(-OX + .06, OX - .06, .01, OH - .06, -.19, -.15, M.door);
  rbox(OX - .2, OX - .16, .98, 1.12, -.15, -.1, .01, M.metal);
  rbox(OX - .26, OX - .14, 1.04, 1.07, -.12, -.09, .01, M.metal);

  /* ---------------- perfiles en L (fijos en la fachada) ---------------- */
  const QW = .8;                           // medio ancho de la barrera (1,6 m)
  const LP = { h: 1.0, back: .065, leg: .075, t: .006 };
  const lProfiles = [];
  [-1, 1].forEach(sd => {
    const xo = sd * (QW + .004);                                     // cara interior del ala lateral (borde exterior de la barrera)
    const g = new THREE.Group(); root.add(g);
    // ala trasera (contra la pared, hacia el vano: queda detrás del borde de la barrera) y ala lateral (guía, del lado exterior)
    const xb0 = xo - sd * LP.back, xb1 = xo + sd * LP.t;
    box(Math.min(xb0, xb1), Math.max(xb0, xb1), 0, LP.h, 0, LP.t, M.lprof, g, true);
    const xl0 = Math.min(xo, xo + sd * LP.t), xl1 = Math.max(xo, xo + sd * LP.t);
    box(xl0, xl1, 0, LP.h, 0, LP.leg, M.lprof, g, true);
    // tornillos
    [.15, .5, .85].forEach(y => rbox(xb0 + (xb1 - xb0) * .45 - .006, xb0 + (xb1 - xb0) * .45 + .006, y - .006, y + .006, LP.t, LP.t + .004, .004, M.metal, g));
    lProfiles.push(g);
  });

  /* ---------------- barrera Quickwall (un único elemento) ---------------- */
  const QH = 1.0, QT = .06;
  const barrier = new THREE.Group(); root.add(barrier);       // origen: centro inferior de la cara trasera
  const bx = (x0, x1, y0, y1, z0, z1, r, mat) => rbox(x0, x1, y0, y1, z0, z1, r, mat, barrier);
  bx(-QW + .03, QW - .03, .012, QH - .03, .018, .014 + QT - .006, .01, M.alu);
  for (let y = .16; y < QH - .05; y += .16) bx(-QW + .045, QW - .045, y - .006, y + .006, .014 + QT - .008, .014 + QT, .003, M.aluDark);
  bx(-QW, -QW + .03, .012, QH, .017, .014 + QT + .004, .01, M.aluDark);
  bx(QW - .03, QW, .012, QH, .017, .014 + QT + .004, .01, M.aluDark);
  bx(-QW + .07, QW - .07, QH - .04, QH + .01, .017, .014 + QT + .004, .012, M.aluDark);
  [-.42, .42].forEach(x => {                                   // asas
    bx(x - .11, x - .09, QH, QH + .1, .035, .05, .006, M.metal); bx(x + .09, x + .11, QH, QH + .1, .035, .05, .006, M.metal);
    bx(x - .11, x + .11, QH + .08, QH + .1, .035, .05, .006, M.metal);
  });
  // juntas EPDM: laterales (contra el ala de los perfiles) y base (contra el suelo)
  const gasketS = [], gasketMat = M.rubber;
  [-1, 1].forEach(sd => {
    const gg = new THREE.Group(); barrier.add(gg);
    gg.position.set(sd * (QW - .05), 0, .016);               // ancla en la cara trasera del panel
    const m = new THREE.Mesh(new RoundedBoxGeometry(.04, QH - .016, .016, 2, .006), gasketMat);
    m.position.set(0, (QH - .016) / 2 + .012, -.008); gg.add(shadow(m)); gasketS.push(gg);
  });
  const gasketB = new THREE.Group(); barrier.add(gasketB);
  { const m = new THREE.Mesh(new RoundedBoxGeometry(2 * QW - .02, .016, QT - .004, 2, .006), gasketMat); m.position.set(0, .008, .014 + (QT - .004) / 2); gasketB.add(shadow(m)); }
  // palancas de bloqueo (pivotan en la cara frontal)
  const levers = [-1, 1].map(sd => {
    const piv = new THREE.Group(); barrier.add(piv);
    piv.position.set(sd * (QW - .34), QH - .22, .014 + QT + .012);
    const bar = new THREE.Mesh(new RoundedBoxGeometry(.5, .04, .024, 2, .01), M.lever);
    bar.position.set(-sd * .23, 0, 0); piv.add(shadow(bar));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .03, 24), M.metal); hub.rotation.x = Math.PI / 2; piv.add(hub);
    piv.userData.sd = sd; return piv;
  });
  // etiqueta
  {
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 96;
    const x = cv.getContext('2d'); x.fillStyle = '#c4c8d0'; x.fillRect(0, 0, 640, 96); x.textBaseline = 'middle';
    x.font = '600 52px Archivo, Arial, sans-serif'; x.fillStyle = '#1f3a93'; x.fillText('AquaLOCK', 10, 52);
    const w = x.measureText('AquaLOCK').width; x.font = '500 24px Archivo, Arial'; x.fillText('®', 12 + w, 30);
    x.font = '600 52px Archivo, Arial, sans-serif'; x.fillStyle = '#e07a1f'; x.fillText('Quickwall', 46 + w, 52);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(.6, .09), new THREE.MeshStandardMaterial({ map: tex, roughness: .35, metalness: .5 }));
    pl.position.set(0, QH - .38, .014 + QT + .002); barrier.add(pl);
  }

  /* ---------------- agua exterior (sólo delante de la barrera y a los lados) ---------------- */
  const OUT = 3.15;
  const wGeo = new THREE.BoxGeometry(1, 1, 1); wGeo.translate(.5, .5, .5);
  const wMats = [M.waterCut, M.water, M.water, M.water, M.water, M.water];
  function wbox(x0, x1, z0, z1) {
    const m = new THREE.Mesh(wGeo, wMats); m.renderOrder = 2;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(wGeo), M.waterEdge));
    root.add(m); return { m, x0, x1, z0, z1 };
  }
  const waters = [wbox(XL + .02, XC - .002, .078, OUT), wbox(XL + .02, -QW - .012, .002, .078), wbox(QW + .012, XC - .002, .002, .078)];
  const nCan = document.createElement('canvas'); nCan.width = nCan.height = 256;
  { const x = nCan.getContext('2d'), img = x.createImageData(256, 256), a = Math.PI * 2 / 256;
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
      const dx = .5 * Math.cos(i * a * 3 + Math.sin(j * a * 2) * 1.5) + .3 * Math.cos((i + j) * a * 5);
      const dy = .5 * Math.cos(j * a * 4 + Math.sin(i * a * 2) * 1.2) + .3 * Math.sin((i - j) * a * 3);
      const k = (j * 256 + i) * 4; img.data[k] = 128 + dx * 60; img.data[k + 1] = 128 + dy * 60; img.data[k + 2] = 255; img.data[k + 3] = 255;
    } x.putImageData(img, 0, 0); }
  const nTex = new THREE.CanvasTexture(nCan); nTex.wrapS = nTex.wrapT = THREE.RepeatWrapping; nTex.repeat.set(2, 2);
  M.waterTop.normalMap = nTex; M.waterTop.normalScale.set(.35, .35);
  const wTop = new THREE.Mesh(new THREE.PlaneGeometry(XC - XL - .02, OUT - .078), M.waterTop);
  wTop.rotation.x = -Math.PI / 2; wTop.position.set((XL + XC) / 2, 0, (OUT + .078) / 2); wTop.renderOrder = 3; root.add(wTop);

  /* ---------------- luces ---------------- */
  scene.add(new THREE.HemisphereLight('#ffffff', '#d9dce6', .75));
  const sun = new THREE.DirectionalLight('#ffffff', 2.2);
  sun.position.set(9, 14, 11); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 5; sun.shadow.bias = -.0003; sun.shadow.normalBias = .01;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 50 });
  scene.add(sun, sun.target);

  /* ---------------- cámara ---------------- */
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 30, 90);
  const K = {
    wide:  { t: [.15, .95, .5], w: 5.4, az: 32, el: 20 },
    lprof: { t: [.55, .65, .15], w: 3.0, az: 38, el: 18 },
    place: { t: [.1, .75, .45], w: 4.4, az: 30, el: 19 },
    macro: { t: [QW - .02, QH - .02, .03], w: .34, az: 72, el: 64 },
    water: { t: [.25, .7, .7], w: 4.8, az: 34, el: 22 },
    floor: { t: [0, .35, .35], w: 3.6, az: 28, el: 26 }
  };
  const KEYS = [
    [0, 'wide'], [.8, 'wide'], [1.8, 'lprof'], [3.4, 'lprof'], [4.3, 'place'], [7.9, 'place'],
    [8.8, 'macro'], [9.4, 'macro'], [10.2, 'water'], [11.0, 'water'], [11.7, 'macro'], [13.0, 'macro'],
    [14.0, 'wide'], [16.0, 'floor'], [17.4, 'floor'], [18, 'wide']
  ];
  let cw = W, ch = H;
  function setCamera(t) {
    let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1][0]) i++;
    const [ta, ka] = KEYS[i], [tb, kb] = KEYS[i + 1];
    const k = eio(seg(t, ta, tb)), A = K[ka], B = K[kb];
    const w = Math.exp(lerp(Math.log(A.w), Math.log(B.w), k));
    const tg = new THREE.Vector3(lerp(A.t[0], B.t[0], k), lerp(A.t[1], B.t[1], k), lerp(A.t[2], B.t[2], k));
    const az = (lerp(A.az, B.az, k) + 1.5 * Math.sin(2 * Math.PI * t / DUR)) * Math.PI / 180, el = lerp(A.el, B.el, k) * Math.PI / 180, R = 60;
    cam.position.set(tg.x + R * Math.sin(az) * Math.cos(el), tg.y + R * Math.sin(el), tg.z + R * Math.cos(az) * Math.cos(el));
    cam.lookAt(tg);
    const sw = SCN / W * cw, u = w / sw;
    cam.left = -sw / 2 * u; cam.right = sw / 2 * u; cam.top = ch / 2 * u; cam.bottom = -ch / 2 * u;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }

  /* ---------------- capa SVG ---------------- */
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); host.appendChild(svg);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none');
  const mk = (tag, a, p = svg) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const txt = (p, x, y, s, size, o = {}) => { const e = mk('text', Object.assign({ x, y, 'font-family': FONT, 'font-size': size, fill: C.ink }, o), p); e.textContent = s; return e; };
  const pr = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * SCN, (1 - v3.y) / 2 * H]; };

  const fdefs = mk('defs', {});
  const fg = mk('linearGradient', { id: 'aqfadeq', x1: 0, y1: 0, x2: 1, y2: 0 }, fdefs);
  mk('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0 }, fg); mk('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 1 }, fg);
  mk('rect', { x: SCN - 70, y: 0, width: 71, height: H, fill: 'url(#aqfadeq)' });

  // flechas de movimiento / presión
  const gArr = mk('g', {});
  const arrows = []; for (let i = 0; i < 9; i++) arrows.push(mk('path', { fill: 'none', stroke: C.blueDark, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gArr));
  const moveArr = mk('path', { fill: 'none', stroke: C.ink, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '5 4' });

  // "clic" (anillos) en las palancas
  const clicks = levers.map(() => { const g = mk('g', { opacity: 0 }); mk('circle', { r: 10, fill: 'none', stroke: C.orange, 'stroke-width': 2 }, g); mk('circle', { r: 18, fill: 'none', stroke: C.orange, 'stroke-width': 1.2, opacity: .6 }, g); return g; });
  const clickTxt = txt(svg, 0, 0, '¡Clic!', 13, { 'font-weight': 700, fill: C.orange, opacity: 0, 'text-anchor': 'middle' });

  // insignias numeradas
  const badges = STEPS.map((s, i) => {
    const g = mk('g', { opacity: 0 });
    mk('circle', { r: 15, fill: C.ink, stroke: '#fff', 'stroke-width': 3 }, g);
    txt(g, 0, 5, String(i + 1), 14, { 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700 });
    return g;
  });
  const BADGE_AT = [
    () => new THREE.Vector3(QW + .05, 1.12, .04),
    () => new THREE.Vector3(-.2, QH + .22, barrier.position.z + .05).add(new THREE.Vector3(0, barrier.position.y, 0)),
    () => new THREE.Vector3(QW + .06, QH + .07, .02),
    () => new THREE.Vector3(-.75, .08, .25)
  ];

  // rótulos técnicos
  const labels = [];
  function label(text, at, dx, dy, win) {
    const g = mk('g', { opacity: 0 });
    const ln = mk('path', { stroke: C.grey, 'stroke-width': 1, fill: 'none' }, g);
    const dot = mk('circle', { r: 2.6, fill: '#fff', stroke: C.grey, 'stroke-width': 1.2 }, g);
    const bx2 = mk('rect', { rx: 5, fill: '#fff', stroke: C.hair, height: 26 }, g);
    const t = txt(g, 0, 0, text, 12.5, { 'font-weight': 600 });
    labels.push({ g, ln, dot, bx: bx2, t, at, dx, dy, win, w: 0 });
  }
  label('Perfil en L fijado a la fachada', () => new THREE.Vector3(QW - .03, .7, .01), 70, -60, [1.6, 3.6]);
  label('Se pinta del color de la pared', () => new THREE.Vector3(QW - .03, .35, .01), 70, 50, [2.0, 3.6]);
  label('Palanca de bloqueo', () => levers[1].localToWorld(new THREE.Vector3(-.2, 0, 0)), 110, -60, [5.6, 7.9]);
  label('Sin herramientas', () => new THREE.Vector3(-.42, barrier.position.y + QH + .1, barrier.position.z + .04), -70, -70, [4.4, 7.9]);
  label('Junta EPDM comprimida', () => new THREE.Vector3(QW - .05, QH - .003, barrier.position.z + .016 - .008 * (1 - .45)), -150, -40, [[9.0, 10.0], [11.8, 13.0]]);
  label('Perfil en L', () => new THREE.Vector3(QW + .007, LP.h, .05), 70, -50, [[9.15, 10.0], [11.9, 13.0]]);
  label('Fachada', () => new THREE.Vector3(QW + .12, QH + .08, -.001), 60, -40, [[9.3, 10.0], [12.0, 13.0]]);
  label('Barrera Quickwall', () => new THREE.Vector3(QW - .15, QH + .01, barrier.position.z + .05), -120, 60, [[9.25, 10.0], [11.95, 13.0]]);
  label('Agua exterior', () => new THREE.Vector3(-.6, wl * .6, 1.4), -40, -90, [10.4, 11.5]);
    label('Paso libre, sin umbral', () => new THREE.Vector3(0, .005, .05), 80, 70, [15.8, 17.4]);
  let wl = 0;

  // chip de estado (arriba a la izquierda)
  const chip = mk('g', { opacity: 0 });
  mk('rect', { x: 28, y: 28, width: 228, height: 46, rx: 23, fill: '#fff', stroke: C.hair }, chip);
  const chipIco = mk('g', { transform: 'translate(52 51)' }, chip);
  mk('circle', { r: 12, fill: C.blueSoft }, chipIco);
  mk('path', { d: 'M0 -6v6l4 3', stroke: C.blueDark, 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, chipIco);
  txt(chip, 74, 47, 'Tiempo de colocación', 12.5, { 'font-weight': 600 });
  const chipT = txt(chip, 74, 63, 'Menos de 5 minutos', 11.5, { fill: C.grey });

  /* ---------------- panel narrativo ---------------- */
  const PX = 806, PW = 360;
  const panel = mk('g', {});
  mk('line', { x1: SCN + 14, y1: 40, x2: SCN + 14, y2: H - 40, stroke: C.line, 'stroke-width': 1 }, panel);
  txt(panel, PX, 70, 'MODO DE USO', 11, { 'font-weight': 600, 'letter-spacing': 1.8, fill: C.grey });
  txt(panel, PX, 100, 'Cómo funciona Quickwall', 22, { 'font-weight': 500, 'letter-spacing': -.2 });
  function wrap(s, n) { const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) out.push(cur.trim()); return out; }
  const rail = mk('line', { x1: PX + 14, x2: PX + 14, stroke: C.hair, 'stroke-width': 2 }, panel);
  const railOn = mk('line', { x1: PX + 14, x2: PX + 14, stroke: C.ink, 'stroke-width': 2 }, panel);
  const items = STEPS.map((s, i) => {
    const g = mk('g', {}, panel);
    const ring = mk('circle', { cx: PX + 14, cy: 0, r: 14, fill: '#fff', stroke: C.hair, 'stroke-width': 2 }, g);
    const num = txt(g, PX + 14, 5, String(i + 1), 13, { 'text-anchor': 'middle', 'font-weight': 700, fill: C.grey });
    const kick = txt(g, PX + 44, -6, s.kicker.toUpperCase(), 10, { 'font-weight': 600, 'letter-spacing': 1.4, fill: C.grey });
    const title = txt(g, PX + 44, 11, s.title, 15, { 'font-weight': 600 });
    const dg = mk('g', {}, g);
    const lines = wrap(s.desc, 44).map((l, j) => txt(dg, PX + 44, 34 + j * 19, l, 13, { fill: C.text }));
    const pbBg = mk('rect', { x: PX + 44, height: 2, rx: 1, width: PW - 50, fill: C.line }, dg);
    const pb = mk('rect', { x: PX + 44, height: 2, rx: 1, width: 0, fill: C.blue }, dg);
    return { g, ring, num, kick, title, dg, pbBg, pb, n: lines.length };
  });
  const ro = mk('g', {}, panel);
  const RO_Y = 520;
  mk('rect', { x: PX, y: RO_Y, width: PW, height: 112, rx: 10, fill: '#fafbfc', stroke: C.hair }, ro);
  const roRows = [['Barrera', 'Guardada'], ['Herramientas necesarias', 'Ninguna'], ['Nivel del agua exterior', '0,00 m']].map(([a, b], i) => {
    const y = RO_Y + 30 + i * 32;
    if (i) mk('line', { x1: PX + 16, x2: PX + PW - 16, y1: y - 18, y2: y - 18, stroke: C.line }, ro);
    txt(ro, PX + 16, y + 3, a, 12.5, { fill: C.grey });
    return txt(ro, PX + PW - 16, y + 3, b, 13.5, { 'text-anchor': 'end', 'font-weight': 600, 'font-variant-numeric': 'tabular-nums' });
  });

  function layout() { labels.forEach(l => { l.w = l.t.getComputedTextLength() + 20; }); }
  function resize() { const r = host.getBoundingClientRect(); cw = Math.max(1, r.width); ch = Math.max(1, r.height); renderer.setSize(cw, ch, false); }

  /* ---------------- render ---------------- */
  const P = a => `${a[0].toFixed(1)} ${a[1].toFixed(1)}`;
  function render(t) {
    t = ((t % DUR) + DUR) % DUR;
    // ---- estado ----
    // barrera: entra (3.9–5.6), se apoya; palancas (6.0–6.6); sale (14.6–16.0)
    const inn = eio(seg(t, 3.9, 5.6)), out = eio(seg(t, 14.7, 16.0));
    const pres = t < 14.6 ? out : out;
    let bz, by, bxx;
    const lock = eio(seg(t, 6.0, 6.6)) * (1 - eio(seg(t, 14.2, 14.6)));
    const press = eio(seg(t, 10.2, 11.0)) * (1 - eio(seg(t, 13.4, 14.0)));
    const gz = 1 - .45 * lock - .2 * press;                     // compresión de las juntas
    const zc = .016 * gz - .016 + LP.t;                         // la junta toca el ala del perfil (z = LP.t)
    // entra desde la derecha (fuera de cuadro), se acerca a la fachada y baja; sale por el mismo camino
    const slideIn = eio(seg(t, 3.6, 4.9)), slideOut = eio(seg(t, 15.0, 16.0));
    if (t < 14.7) { bxx = lerp(3.4, 0, slideIn); bz = lerp(.9, zc + .01, eio(seg(t, 4.4, 5.6))); by = lerp(.45, 0, eio(seg(t, 4.9, 5.6))); }
    else { bxx = lerp(0, 3.4, slideOut); bz = lerp(zc + .01, .9, eio(seg(t, 14.7, 15.5))); by = lerp(0, .45, eio(seg(t, 14.7, 15.2))); }
    if (t >= 5.6 && t < 14.7) bz = zc + .01 * (1 - eio(seg(t, 5.6, 6.0)));
    barrier.position.set(bxx, by, bz);
    barrier.visible = (t > 3.6 && t < 16.0);
    levers.forEach(l => { l.rotation.z = l.userData.sd * lerp(-.62, 0, lock); });
    // juntas: se comprimen al bloquear y con la presión del agua
    gasketS.forEach(g => g.scale.set(1, 1, gz));
    M.rubber.emissiveIntensity = .7 * Math.max(eo(seg(t, 6.4, 6.8)) * (1 - eo(seg(t, 7.4, 8.0))), eo(seg(t, 9.0, 9.4)) * (1 - eo(seg(t, 12.6, 13.2))));
    M.lprof.emissiveIntensity = .55 * eo(seg(t, 1.2, 1.7)) * (1 - eo(seg(t, 3.2, 3.8)));
    // agua
    wl = t < 13.3 ? .85 * es(seg(t, 9.6, 11.0)) : .85 * (1 - eio(seg(t, 13.3, 14.1)));
    waters.forEach(w => { w.m.visible = wl > .004; w.m.position.set(w.x0, -.002, w.z0); w.m.scale.set(w.x1 - w.x0, Math.max(wl, .001), w.z1 - w.z0); });
    wTop.visible = wl > .004; wTop.position.y = wl + .001; nTex.offset.set(t * .03, t * .02);

    setCamera(t);
    const sw = Math.round(SCN / W * cw);
    renderer.setScissorTest(false); renderer.setClearColor('#ffffff', 1); renderer.setViewport(0, 0, cw, ch); renderer.clear();
    renderer.setViewport(0, 0, sw, ch); renderer.setScissor(0, 0, sw, ch); renderer.setScissorTest(true);
    renderer.render(scene, cam); renderer.setScissorTest(false);

    // ---- flecha de colocación ----
    const mv = eo(seg(t, 3.9, 4.2)) * (1 - eo(seg(t, 5.3, 5.6)));
    if (mv > 0) { const A = pr(1.4, QH + .35, .9), B = pr(.15, QH + .35, .35); moveArr.setAttribute('d', `M${P(A)}L${P(B)}`); moveArr.setAttribute('opacity', mv.toFixed(3)); } else moveArr.setAttribute('opacity', 0);
    // ---- flechas de presión ----
    const arrOn = eo(seg(t, 10.2, 10.6)) * (1 - eo(seg(t, 13.0, 13.4)));
    gArr.setAttribute('opacity', arrOn.toFixed(3));
    const macro = t > 11.6 && t < 13.4;
    arrows.forEach((a, i) => {
      if (arrOn <= 0 || wl < .05) { a.setAttribute('d', ''); return; }
      const row = i % 3, col = Math.floor(i / 3), ph = (t * .45 + col / 3) % 1;
      let A, B;
      if (macro) { const x = QW - .1 - row * .07, z = lerp(.25, .09, ph); A = pr(x, QH - .03, z + .06); B = pr(x, QH - .03, z); }
      else { const x = -.4 + row * .4, y = [.25, .5, .7][row] * wl / .85, z = lerp(1.4, .3, ph); A = pr(x, y, z + .3); B = pr(x, y, z); }
      const ang = Math.atan2(B[1] - A[1], B[0] - A[0]), hs = 7;
      const h1 = [B[0] - hs * Math.cos(ang - .5), B[1] - hs * Math.sin(ang - .5)], h2 = [B[0] - hs * Math.cos(ang + .5), B[1] - hs * Math.sin(ang + .5)];
      a.setAttribute('d', `M${P(A)}L${P(B)}M${P(h1)}L${P(B)}L${P(h2)}`); a.setAttribute('opacity', Math.sin(Math.PI * ph).toFixed(3));
    });
    // ---- clic ----
    clicks.forEach((c, i) => {
      const k = seg(t, 6.45, 7.1); const p = levers[i].localToWorld(new THREE.Vector3(0, 0, 0)), q = pr(p.x, p.y, p.z);
      c.setAttribute('opacity', (k > 0 && k < 1 ? 1 - k : 0).toFixed(3));
      c.setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) scale(${(.7 + k * 1.1).toFixed(3)})`);
      if (i === 1) { clickTxt.setAttribute('x', q[0]); clickTxt.setAttribute('y', q[1] - 26); clickTxt.setAttribute('opacity', (k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0).toFixed(3)); }
    });

    // ---- paso activo ----
    let act = -1; STEPS.forEach((s, i) => { if (t >= s.t0) act = i; }); if (t >= 17.4) act = -2;
    badges.forEach((b, i) => {
      const s = STEPS[i], vis = eo(seg(t, s.t0 + .2, s.t0 + .6)) * (1 - eo(seg(t, s.t1 - .3, s.t1)));
      const p = BADGE_AT[i](), q = pr(p.x, p.y, p.z);
      b.setAttribute('opacity', vis.toFixed(3)); b.setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) scale(${(.8 + .2 * vis).toFixed(3)})`);
    });
    labels.forEach(l => {
      const ws = Array.isArray(l.win[0]) ? l.win : [l.win];
      const vis = Math.max(...ws.map(w => eo(seg(t, w[0], w[0] + .4)) * (1 - eo(seg(t, w[1] - .3, w[1])))));
      l.g.setAttribute('opacity', vis.toFixed(3)); if (vis <= 0) return;
      const p = l.at(), A = pr(p.x, p.y, p.z), L = [A[0] + l.dx, A[1] + l.dy];
      l.ln.setAttribute('d', `M${P(A)}L${P(L)}`); l.dot.setAttribute('cx', A[0]); l.dot.setAttribute('cy', A[1]);
      const x = l.dx >= 0 ? L[0] : L[0] - l.w, y = L[1] - 13;
      l.bx.setAttribute('x', x); l.bx.setAttribute('y', y); l.bx.setAttribute('width', l.w);
      l.t.setAttribute('x', x + 10); l.t.setAttribute('y', y + 17.5);
    });
    chip.setAttribute('opacity', (eo(seg(t, 3.8, 4.2)) * (1 - eo(seg(t, 7.6, 8.0)))).toFixed(3));

    let y = 150; const yc = [];
    items.forEach((it, i) => {
      const s = STEPS[i], isAct = i === act, done = act >= 0 && i < act;
      const ex = eo(seg(t, s.t0, s.t0 + .45)) * (1 - eo(seg(t, s.t1, s.t1 + .45)));
      it.g.setAttribute('transform', `translate(0 ${y.toFixed(1)})`); yc.push(y);
      it.dg.setAttribute('opacity', ex.toFixed(3));
      it.pbBg.setAttribute('y', 34 + (it.n - 1) * 19 + 15); it.pb.setAttribute('y', 34 + (it.n - 1) * 19 + 15);
      it.pb.setAttribute('width', ((PW - 50) * seg(t, s.t0, s.t1)).toFixed(1));
      it.ring.setAttribute('fill', isAct || done ? C.ink : '#fff'); it.ring.setAttribute('stroke', isAct || done ? C.ink : C.hair);
      it.num.setAttribute('fill', isAct || done ? '#fff' : C.grey);
      it.title.setAttribute('fill', isAct ? C.ink : done ? '#55565c' : '#a3a6b2');
      it.kick.setAttribute('fill', isAct ? C.blueDark : '#a3a6b2');
      y += 54 + (it.n * 19 + 28) * ex;
    });
    rail.setAttribute('y1', yc[0]); rail.setAttribute('y2', yc[yc.length - 1]);
    railOn.setAttribute('y1', yc[0]); railOn.setAttribute('y2', act < 0 ? yc[0] : yc[act]); railOn.setAttribute('opacity', act < 0 ? 0 : 1);
    roRows[0].textContent = t < 3.9 ? 'Guardada' : t < 6.0 ? 'Colocando…' : t < 14.2 ? 'Bloqueada' : t < 16.0 ? 'Retirando…' : 'Guardada';
    roRows[0].setAttribute('fill', t >= 6.6 && t < 14.2 ? C.blueDark : C.ink);
    roRows[2].textContent = fmt(wl) + ' m'; roRows[2].setAttribute('fill', wl > .01 ? C.blueDark : C.ink);
  }

  /* ---------------- reproducción ---------------- */
  let raf = 0, t0 = 0, tOff = 0, playing = false;
  const frame = now => { if (!playing) return; render((now - t0) / 1000 + tOff); raf = requestAnimationFrame(frame); };
  const play = () => { if (playing) return; playing = true; t0 = performance.now(); raf = requestAnimationFrame(frame); };
  const pause = () => { if (!playing) return; playing = false; cancelAnimationFrame(raf); tOff += (performance.now() - t0) / 1000; };
  resize(); layout();
  new ResizeObserver(() => { resize(); if (!playing) render(tOff); }).observe(host);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  render(reduce ? 11.2 : 0);
  if (opts.autoplay !== false && !reduce) {
    if ('IntersectionObserver' in window) new IntersectionObserver(es2 => es2.forEach(e => e.isIntersecting ? play() : pause()), { threshold: .2 }).observe(host);
    else play();
  }
  return { render, play, pause, DUR };
}

const boot = async () => {
  try { await Promise.all([document.fonts.load('600 13px Archivo'), document.fonts.load('500 22px Archivo'), document.fonts.load('400 12px Archivo')]); } catch (e) { }
  const capture = new URLSearchParams(location.search).has('capture');
  document.querySelectorAll('.aqseal').forEach((h, i) => {
    const inst = create(h, { capture, autoplay: !capture, pixelRatio: capture ? 1 : undefined });
    if (i === 0) window.__aq = inst;
  });
};
boot();
