/* ==========================================================
   lair.js — The Wizard's Lair (three.js)

   An art deco observatory, built 100% in code (no models or
   image files). You stand in one spot and drag to look around,
   like turning your head. Tap anything with a gold diamond.

   Inspired by recent three.js work on X (Nov 2026):
   • rooms built entirely from code, no assets (@LexnLin, @MengTo)
   • one tap re-lights the whole room (@MengTo "studio-glass")
   • a single small light drifting through haze (@MariuszMitkow)
   • polished floors and cathedral-scale geometry (@mrdoob Codevember)
   ========================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('lairCanvas');
const stage = document.getElementById('lairStage');
const isSmall = matchMedia('(max-width: 768px), (pointer: coarse)').matches;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =================
Renderer (with a friendly fallback if WebGL is unavailable)
================= */
let renderer;
try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isSmall, powerPreference: 'high-performance' });
} catch (err) {
    stage.insertAdjacentHTML('beforeend', `<div class="lairFallback" style="background-image:linear-gradient(rgba(5,7,11,.7),rgba(5,7,11,.9)),url(img/lair-preview.jpg)">
        <h2>The lair needs WebGL</h2><p class="dim">Your browser couldn't start 3D graphics. Here's a peek instead.</p>
        <a class="btn btnGold" href="index.html">Back home</a></div>`);
    throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.25 : 1.6));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x070a10, 0.018);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.18;

const camera = new THREE.PerspectiveCamera(isSmall ? 72 : 62, 1, 0.05, 400);
camera.rotation.order = 'YXZ';
const EYE = new THREE.Vector3(0, 1.7, 2.6);
const PED_Z = -1.4;              // the pedestal sits a little toward the window
camera.position.copy(EYE);

/* =================
Palette + helpers
================= */
const GOLD = 0xCEAB67, GOLD_HI = 0xF1DCA4, INK = 0x0B0D12;
const A = 7;                       // distance from center to each wall
const H = 5.2;                     // wall height
const WALL_W = 2 * A * Math.tan(Math.PI / 8);
const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.32, emissive: 0x3a2a10, emissiveIntensity: 0.15, envMapIntensity: 0.4 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x141821, metalness: 0.2, roughness: 0.6 });
const woodMat = new THREE.MeshStandardMaterial({ color: 0x2a1a14, metalness: 0.1, roughness: 0.7 });

function canvasTexture(size, draw, opts = {}) {
    const c = document.createElement('canvas');
    c.width = size[0]; c.height = size[1];
    const ctx = c.getContext('2d');
    draw(ctx, c.width, c.height);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    if (opts.repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(opts.repeat[0], opts.repeat[1]); }
    tex.userData = { canvas: c, ctx };
    return tex;
}
function rand(a, b) { return a + Math.random() * (b - a); }
function wallPlacement(i, inset = 0) {
    const th = i * Math.PI / 4;
    return { x: Math.sin(th) * (A - inset), z: -Math.cos(th) * (A - inset), rotY: -th };
}
function softDot(color = '255,255,255') {
    return canvasTexture([64, 64], (ctx, w) => {
        const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
        g.addColorStop(0, `rgba(${color},1)`); g.addColorStop(0.35, `rgba(${color},.45)`); g.addColorStop(1, `rgba(${color},0)`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
    });
}
const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';

/* =================
Sky, stars, moon + deco skyline (seen through the window)
================= */
const skyUniforms = {
    top: { value: new THREE.Color(0x02040a) }, horizon: { value: new THREE.Color(0x0e2236) }, bottom: { value: new THREE.Color(0x05070b) }
};
const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; varying vec3 vP;
        void main(){ float h = vP.y; vec3 c = h > 0. ? mix(horizon, top, pow(h, .55)) : mix(horizon, bottom, pow(-h, .35)); gl_FragColor = vec4(c,1.); }`
}));
scene.add(sky);

const starGeo = new THREE.BufferGeometry();
const starPos = [];
for (let i = 0; i < 1800; i++) {
    const v = new THREE.Vector3().randomDirection(); v.y = Math.abs(v.y) * 0.9 + 0.05; v.normalize().multiplyScalar(180);
    starPos.push(v.x, v.y, v.z);
}
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, color: 0xF6E2CA, transparent: true, fog: false, depthWrite: false });
scene.add(new THREE.Points(starGeo, starMat));

const moonTex = canvasTexture([256, 256], (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, w * 0.18, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,248,230,1)'); g.addColorStop(0.36, 'rgba(255,240,210,1)'); g.addColorStop(0.4, 'rgba(255,230,190,.35)'); g.addColorStop(1, 'rgba(255,230,190,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
    ctx.fillStyle = 'rgba(190,170,140,.35)';
    [[110, 100, 14], [150, 140, 10], [120, 150, 7], [140, 95, 6]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
});
const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, fog: false, depthWrite: false, color: 0xffffff }));
moon.renderOrder = -1;
moon.position.set(-9, 24, -120); moon.scale.setScalar(12);
scene.add(moon);

// art deco city skyline far below the tower
const cityMat = new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 0.9, fog: true });
const cityLights = [];
for (let i = 0; i < 46; i++) {
    const angle = rand(-1.25, 1.25), dist = rand(45, 95);
    const x = Math.sin(angle) * dist, z = -Math.cos(angle) * dist;
    const w = rand(3, 7), h = rand(10, 34), base = -36;
    const tower = new THREE.Group();
    let y = base, tw = w;
    for (let t = 0; t < 3; t++) {               // stepped "wedding cake" tiers
        const th = t === 0 ? h * 0.6 : h * 0.2;
        const box = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw), cityMat);
        box.position.y = y + th / 2; tower.add(box); y += th; tw *= 0.7;
    }
    if (Math.random() > 0.4) { const spire = new THREE.Mesh(new THREE.ConeGeometry(tw * 0.4, rand(4, 10), 4), cityMat); spire.position.y = y + 2.5; tower.add(spire); }
    tower.position.set(x, 0, z); tower.rotation.y = rand(0, 1);
    scene.add(tower);
    for (let k = 0; k < 14; k++) cityLights.push(x + rand(-w / 2, w / 2), base + rand(2, h * 0.9), z + rand(-w / 2, w / 2));
}
const cityLightGeo = new THREE.BufferGeometry();
cityLightGeo.setAttribute('position', new THREE.Float32BufferAttribute(cityLights, 3));
scene.add(new THREE.Points(cityLightGeo, new THREE.PointsMaterial({ color: 0xffc777, size: 1.8, sizeAttenuation: false, fog: false })));

/* =================
Floor: black marble with a gold sunburst inlay
================= */
const floorTex = canvasTexture([2048, 2048], (ctx, w) => {
    ctx.fillStyle = '#0c0f15'; ctx.fillRect(0, 0, w, w);
    ctx.strokeStyle = 'rgba(160,170,190,.06)'; ctx.lineWidth = 2;               // marble veins
    for (let i = 0; i < 60; i++) {
        ctx.beginPath(); ctx.moveTo(rand(0, w), rand(0, w));
        ctx.bezierCurveTo(rand(0, w), rand(0, w), rand(0, w), rand(0, w), rand(0, w), rand(0, w)); ctx.stroke();
    }
    const c = w / 2;
    ctx.strokeStyle = '#CEAB67';
    const oct = (r, lw) => { ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } ctx.stroke(); };
    [940, 900, 620, 600, 330].forEach((r, i) => oct(r, i % 2 ? 3 : 7));
    ctx.lineWidth = 3;
    for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; ctx.beginPath(); ctx.moveTo(c + Math.cos(a) * 330, c + Math.sin(a) * 330); ctx.lineTo(c + Math.cos(a) * 600, c + Math.sin(a) * 600); ctx.stroke(); }
    for (let i = 0; i < 64; i++) {                                                   // chevron ring
        const a = i * Math.PI / 32; ctx.save(); ctx.translate(c + Math.cos(a) * 760, c + Math.sin(a) * 760); ctx.rotate(a + Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(-26, 18); ctx.lineTo(0, -10); ctx.lineTo(26, 18); ctx.stroke(); ctx.restore();
    }
});
const floor = new THREE.Mesh(new THREE.CircleGeometry(A / Math.cos(Math.PI / 8) + 0.2, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.18, metalness: 0.45 }));
floor.rotation.x = -Math.PI / 2;
floor.rotation.z = Math.PI / 8;
scene.add(floor);

// glowing magic circle around the pedestal
const circleTex = canvasTexture([1024, 1024], (ctx, w) => {
    const c = w / 2; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff';
    [500, 470, 360, 340].forEach((r, i) => { ctx.lineWidth = i % 2 ? 3 : 6; ctx.beginPath(); ctx.arc(c, c, r, 0, 7); ctx.stroke(); });
    ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; ctx.save(); ctx.translate(c + Math.cos(a) * 415, c + Math.sin(a) * 415); ctx.rotate(a + Math.PI / 2); ctx.fillText(RUNES[i % RUNES.length], 0, 0); ctx.restore(); }
    ctx.lineWidth = 4; ctx.beginPath();
    for (let i = 0; i <= 8; i++) { const a = i * (Math.PI * 2 / 8) * 3; ctx.lineTo(c + Math.cos(a) * 340, c + Math.sin(a) * 340); }
    ctx.stroke();
});
const circleMat = new THREE.MeshBasicMaterial({ map: circleTex, color: 0x4fd1c5, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
const magicCircle = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), circleMat);
magicCircle.rotation.x = -Math.PI / 2; magicCircle.position.set(0, 0.02, PED_Z);
scene.add(magicCircle);

/* =================
Walls: deco paneling, pilasters, frieze
================= */
const wallTex = canvasTexture([512, 1024], (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#141a26'); g.addColorStop(1, '#0d1118');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(206,171,103,.55)'; ctx.lineWidth = 3;
    ctx.strokeRect(40, 150, w - 80, h - 260);                                        // panel
    ctx.strokeStyle = 'rgba(206,171,103,.22)'; ctx.lineWidth = 2;
    for (let x = 70; x < w - 60; x += 28) { ctx.beginPath(); ctx.moveTo(x, 180); ctx.lineTo(x, h - 140); ctx.stroke(); }   // fluting
    ctx.strokeStyle = 'rgba(206,171,103,.7)'; ctx.lineWidth = 3;                     // chevron frieze
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 110); ctx.lineTo(x + 16, 80); ctx.lineTo(x + 32, 110); ctx.stroke(); }
    ctx.fillStyle = '#CEAB67'; ctx.fillRect(0, 60, w, 4); ctx.fillRect(0, 124, w, 3); ctx.fillRect(0, h - 90, w, 4);
});
const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.75, metalness: 0.15 });

const room = new THREE.Group(); scene.add(room);
for (let i = 0; i < 8; i++) {
    const p = wallPlacement(i, -0.15);
    if (i === 0) continue;                                // the window wall is built separately
    const wall = new THREE.Mesh(new THREE.BoxGeometry(WALL_W + 0.02, H, 0.3), wallMat);
    wall.position.set(p.x, H / 2, p.z); wall.rotation.y = p.rotY;
    room.add(wall);
}
// stepped gold pilasters at each corner
for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8, r = A / Math.cos(Math.PI / 8) - 0.15;
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.34, H - 0.6, 0.34), darkMat); shaft.position.y = (H - 0.6) / 2; g.add(shaft);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, H - 1.2, 0.36), goldMat); trim.position.y = (H - 0.6) / 2; g.add(trim);
    [[0.6, 0.12], [0.5, 0.12], [0.4, 0.12]].forEach(([s, t], k) => {                  // stepped capital
        const cap = new THREE.Mesh(new THREE.BoxGeometry(s, t, s), goldMat); cap.position.y = H - 0.6 + t / 2 + k * t; g.add(cap);
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.55), goldMat); base.position.y = 0.15; g.add(base);
    g.position.set(Math.sin(a) * r, 0, -Math.cos(a) * r); g.rotation.y = -a;
    room.add(g);
}
// gold cornice ring (a satin gold so it doesn't flare under the chandelier)
const corniceMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.8, roughness: 0.6, envMapIntensity: 0.3 });
for (let i = 0; i < 8; i++) {
    const p = wallPlacement(i, 0.05);
    const band = new THREE.Mesh(new THREE.BoxGeometry(WALL_W, 0.14, 0.2), corniceMat);
    band.position.set(p.x, H + 0.07, p.z); band.rotation.y = p.rotY; room.add(band);
    const q = wallPlacement(i, -0.2);       // dark attic strip closes the seam between walls and dome
    const attic = new THREE.Mesh(new THREE.BoxGeometry(WALL_W + 0.4, 0.8, 0.3), darkMat);
    attic.position.set(q.x, H + 0.4, q.z); attic.rotation.y = q.rotY; room.add(attic);
}

// the window wall: arched opening with sunburst mullions
{
    const shape = new THREE.Shape();
    shape.moveTo(-WALL_W / 2, 0); shape.lineTo(WALL_W / 2, 0); shape.lineTo(WALL_W / 2, H); shape.lineTo(-WALL_W / 2, H); shape.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-1.35, 0.85); hole.lineTo(1.35, 0.85); hole.lineTo(1.35, 3.1); hole.absarc(0, 3.1, 1.35, 0, Math.PI, false); hole.lineTo(-1.35, 0.85);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false });
    const winWall = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x111620, roughness: 0.8 }));
    winWall.position.set(0, 0, -A - 0.15 - 0.15);
    room.add(winWall);
    const archPts = [new THREE.Vector3(-1.35, 0.85, 0), new THREE.Vector3(-1.35, 2.0, 0)];
    for (let k = 0; k <= 16; k++) { const a = Math.PI - k / 16 * Math.PI; archPts.push(new THREE.Vector3(Math.cos(a) * 1.35, 3.1 + Math.sin(a) * 1.35, 0)); }
    archPts.push(new THREE.Vector3(1.35, 2.0, 0), new THREE.Vector3(1.35, 0.85, 0));
    const frameCurve = new THREE.CatmullRomCurve3(archPts, false, 'centripetal');
    const frame = new THREE.Mesh(new THREE.TubeGeometry(frameCurve, 80, 0.06, 6, false), goldMat);
    frame.position.set(0, 0, -A + 0.02); room.add(frame);
    const mull = new THREE.Group();
    const bar = (x1, y1, x2, y2, t = 0.025) => {
        const len = Math.hypot(x2 - x1, y2 - y1);
        const m = new THREE.Mesh(new THREE.BoxGeometry(t, len, t), goldMat);
        m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); m.rotation.z = Math.atan2(x1 - x2, y2 - y1); mull.add(m);
    };
    bar(0, 0.85, 0, 4.45); bar(-1.35, 3.1, 1.35, 3.1); bar(-1.35, 1.9, 1.35, 1.9);
    for (let k = 1; k < 6; k++) { const a = k / 6 * Math.PI; bar(0, 3.1, Math.cos(a) * 1.35, 3.1 + Math.sin(a) * 1.35); }
    mull.position.set(0, 0, -A - 0.1); room.add(mull);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.6), goldMat); sill.position.set(0, 0.8, -A + 0.1); room.add(sill);
}

/* =================
Dome ceiling with a painted star chart + gold ribs
================= */
const domeTex = canvasTexture([2048, 1024], (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#0b0f1c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { ctx.fillStyle = `rgba(246,226,202,${rand(0.2, 0.9)})`; ctx.fillRect(rand(0, w), rand(0, h), 2, 2); }
    ctx.strokeStyle = 'rgba(206,171,103,.75)'; ctx.fillStyle = '#F1DCA4'; ctx.lineWidth = 2;
    for (let k = 0; k < 14; k++) {                                     // constellations
        let x = rand(60, w - 60), y = rand(80, h - 120); ctx.beginPath(); ctx.moveTo(x, y);
        for (let s = 0; s < 5; s++) { ctx.fillRect(x - 3, y - 3, 6, 6); x += rand(-90, 90); y += rand(-70, 70); ctx.lineTo(x, y); }
        ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(206,171,103,.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, h * 0.78); ctx.lineTo(w, h * 0.78); ctx.stroke();
    ctx.font = '42px serif'; ctx.fillStyle = 'rgba(241,220,164,.8)';
    for (let i = 0; i < 24; i++) ctx.fillText(RUNES[i], i / 24 * w + 20, h * 0.86);
});
const dome = new THREE.Mesh(new THREE.SphereGeometry(A / Math.cos(Math.PI / 8), 48, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: domeTex, emissiveMap: domeTex, emissive: 0xffffff, emissiveIntensity: 0.45, side: THREE.BackSide, roughness: 1 }));
dome.scale.y = 0.6; dome.position.y = H - 1.0;
scene.add(dome);
for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8, R = A / Math.cos(Math.PI / 8) - 0.05;
    const pts = Array.from({ length: 12 }, (_, k) => { const t = k / 11 * Math.PI / 2; return new THREE.Vector3(Math.sin(a) * Math.cos(t) * R, H - 1.0 + Math.sin(t) * R * 0.6, -Math.cos(a) * Math.cos(t) * R); });
    room.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.05, 5, false), goldMat));
}

/* =================
Chandelier (tiered deco rings with candles)
================= */
const chandelier = new THREE.Group(); scene.add(chandelier);
[[1.15, 4.25], [0.8, 4.55], [0.48, 4.85]].forEach(([r, y]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 6, 48), goldMat); ring.rotation.x = Math.PI / 2; ring.position.y = y; chandelier.add(ring);
});
const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.4, 6), goldMat); rod.position.y = 5.9; chandelier.add(rod);
for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4; const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 4), goldMat);
    arm.position.set(Math.cos(a) * 0.6, 4.7, Math.sin(a) * 0.6); arm.rotation.z = Math.cos(a) * 0.45; arm.rotation.x = -Math.sin(a) * 0.45; chandelier.add(arm);
}
const flamePositions = [];
const candleMat = new THREE.MeshStandardMaterial({ color: 0xF6E2CA, roughness: 0.6, emissive: 0x332211, emissiveIntensity: 0.4 });
const candleGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.22, 8);
const chandelierCandles = new THREE.InstancedMesh(candleGeo, candleMat, 12);
for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, m = new THREE.Matrix4().makeTranslation(Math.cos(a) * 1.15, 4.36, Math.sin(a) * 1.15);
    chandelierCandles.setMatrixAt(i, m); flamePositions.push(Math.cos(a) * 1.15, 4.53, Math.sin(a) * 1.15);
}
chandelier.add(chandelierCandles);
const chandelierLight = new THREE.PointLight(0xffb866, 6, 16, 1.4); chandelierLight.position.set(0, 4.3, 0); scene.add(chandelierLight);

// floating candles drifting around the room
const floatCount = 18;
const floatCandles = new THREE.InstancedMesh(candleGeo, candleMat, floatCount);
const floatData = [];
for (let i = 0; i < floatCount; i++) {
    const a = rand(0, Math.PI * 2), r = rand(2.8, 5.4);
    floatData.push({ a, r, y: rand(2.4, 3.9), phase: rand(0, 6), speed: rand(0.02, 0.05) * (Math.random() > 0.5 ? 1 : -1) });
    flamePositions.push(0, 0, 0);
}
scene.add(floatCandles);
const flameGeo = new THREE.BufferGeometry();
flameGeo.setAttribute('position', new THREE.Float32BufferAttribute(flamePositions, 3));
const flames = new THREE.Points(flameGeo, new THREE.PointsMaterial({ map: softDot('255,200,120'), size: 0.16, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd9a0 }));
scene.add(flames);

/* =================
Central pedestal, crystal orb + armillary rings  (→ Meridian: Proving Grounds)
================= */
const pedestal = new THREE.Group(); pedestal.position.z = PED_Z; scene.add(pedestal);
const marble = new THREE.MeshStandardMaterial({ color: 0x0f131b, roughness: 0.2, metalness: 0.4 });
[[1.25, 0.22, 0], [0.95, 0.22, 0.22], [0.66, 0.22, 0.44]].forEach(([r, h, y]) => {
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), marble); tier.position.y = y + h / 2; tier.rotation.y = Math.PI / 8; pedestal.add(tier);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.01, r + 0.01, 0.03, 8, 1, true), goldMat); rim.position.y = y + h - 0.015; rim.rotation.y = Math.PI / 8; pedestal.add(rim);
});
const column = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.72, 16), goldMat); column.position.y = 1.02; pedestal.add(column);
const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.16, 0.16, 8, 1, true), goldMat); cup.position.y = 1.44; pedestal.add(cup);

const orbUniforms = {
    uTime: { value: 0 }, uA: { value: new THREE.Color(0x0a2a33) }, uB: { value: new THREE.Color(0x4fd1c5) },
    uRim: { value: new THREE.Color(0xF1DCA4) }, uPower: { value: 1.0 }
};
const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 5), new THREE.ShaderMaterial({
    uniforms: orbUniforms, transparent: true,
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform vec3 uRim; uniform float uPower;
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){
            float fres = pow(1. - max(dot(vN, vV), 0.), 2.4);
            vec3 p = vP * 7.;
            float swirl = sin(p.x + uTime * 1.1 + sin(p.y * 1.3 + uTime)) * sin(p.y * 1.2 - uTime * .8 + sin(p.z + uTime * .6)) * sin(p.z * .9 + uTime * .5);
            vec3 col = mix(uA, uB, smoothstep(-.6, .9, swirl)) * (0.9 + uPower * .8);
            col += uRim * fres * 1.8 * uPower;
            gl_FragColor = vec4(col, .96);
        }`
}));
orb.position.y = 1.86; pedestal.add(orb);
const rings = [0.56, 0.64, 0.72].map((r, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 64), goldMat);
    ring.position.y = 1.86; ring.rotation.set(Math.PI / 2 + i * 0.5, i * 0.7, 0); pedestal.add(ring); return ring;
});
const orbLight = new THREE.PointLight(0x4fd1c5, 5, 9, 1.6); orbLight.position.y = 1.9; pedestal.add(orbLight);

// runes rising from the magic circle
const runeSprites = [];
for (let i = 0; i < 12; i++) {
    const tex = canvasTexture([64, 64], (ctx, w) => { ctx.fillStyle = '#fff'; ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(RUNES[(i * 5) % RUNES.length], w / 2, w / 2); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0x4fd1c5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(0.22); s.userData = { a: i / 12 * Math.PI * 2, t: rand(0, 1) };
    scene.add(s); runeSprites.push(s);
}

/* =================
Bookshelves (→ Wiki)
================= */
const BOOK_COLORS = [0x5a1a1f, 0x1f4a3a, 0x1c2a52, 0x3d2350, 0x7a5a20, 0x1e5560, 0x2a2a2a, 0x6b2a1a];
function bookshelf() {
    const g = new THREE.Group();
    const w = 3.1, h = 4.0, d = 0.5;
    [[-w / 2, h / 2, 0.12, h], [w / 2, h / 2, 0.12, h]].forEach(([x, y, t, hh]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(t, hh, d), woodMat); s.position.set(x, y, 0); g.add(s); });
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.14, d + 0.06), goldMat); top.position.y = h; g.add(top);
    const rows = 5, rowH = h / rows;
    const count = 160, books = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.65, metalness: 0.05 }), count);
    let n = 0; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), color = new THREE.Color();
    for (let r = 0; r < rows; r++) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), woodMat); shelf.position.y = r * rowH + 0.03; g.add(shelf);
        let x = -w / 2 + 0.1;
        while (x < w / 2 - 0.15 && n < count) {
            const bw = rand(0.06, 0.13), bh = rand(0.42, 0.66) * rowH, lean = Math.random() > 0.9 ? rand(-0.25, 0.25) : 0;
            q.setFromEuler(new THREE.Euler(0, 0, lean));
            m.compose(new THREE.Vector3(x + bw / 2, r * rowH + 0.06 + bh / 2, rand(-0.04, 0.04)), q, new THREE.Vector3(bw, bh, d * rand(0.7, 0.9)));
            books.setMatrixAt(n, m); books.setColorAt(n, color.setHex(BOOK_COLORS[Math.floor(Math.random() * BOOK_COLORS.length)]).multiplyScalar(rand(0.7, 1.2)));
            x += bw + (Math.random() > 0.93 ? rand(0.08, 0.2) : 0.004); n++;
        }
    }
    books.count = n; g.add(books);
    return g;
}
const library = new THREE.Group(); scene.add(library);
[1, 7].forEach((i) => { const p = wallPlacement(i, 0.4); const s = bookshelf(); s.position.set(p.x, 0, p.z); s.rotation.y = p.rotY; library.add(s); });
// two books floating open in front of the shelves
const floatingBooks = [];
[1, 7].forEach((i) => {
    const p = wallPlacement(i, 1.6), book = new THREE.Group();
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xF6E2CA, emissive: 0xF1DCA4, emissiveIntensity: 0.6 });
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.4), pageMat); l.position.x = -0.15; l.rotation.z = 0.25; book.add(l);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.4), pageMat); r.position.x = 0.15; r.rotation.z = -0.25; book.add(r);
    book.position.set(p.x, 2.3, p.z); book.rotation.y = p.rotY; book.userData.baseY = 2.3;
    library.add(book); floatingBooks.push(book);
});

/* =================
Arcade cabinet (→ Arcade), with a live little screen
================= */
const arcadeScreenTex = canvasTexture([256, 200], () => {});
const arcade = new THREE.Group(); scene.add(arcade);
{
    const lacquer = new THREE.MeshStandardMaterial({ color: 0x1a1020, roughness: 0.3, metalness: 0.3 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.8), lacquer); body.position.y = 0.95; arcade.add(body);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.8, 24, 1, false, 0, Math.PI), lacquer); crown.rotation.set(0, Math.PI / 2, Math.PI / 2); crown.position.y = 1.9; arcade.add(crown);
    const marqueeTex = canvasTexture([512, 128], (ctx, w, h) => {
        ctx.fillStyle = '#120a16'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#CEAB67'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#F1DCA4'; ctx.font = '64px Limelight, Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ARCADE', w / 2, h / 2 + 4);
    });
    const marquee = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), new THREE.MeshBasicMaterial({ map: marqueeTex }));
    marquee.position.set(0, 2.1, 0.41); arcade.add(marquee);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.64), new THREE.MeshBasicMaterial({ map: arcadeScreenTex }));
    screen.position.set(0, 1.45, 0.405); arcade.add(screen);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.45), goldMat); panel.position.set(0, 1.0, 0.5); panel.rotation.x = 0.35; arcade.add(panel);
    [0xd9715f, 0xF1DCA4, 0x4fd1c5].forEach((c, k) => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2 }));
        b.position.set(0.1 + k * 0.14, 1.08, 0.52); b.rotation.x = 0.35; arcade.add(b);
    });
    [-0.56, 0.56].forEach((x) => { const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.2, 0.03), new THREE.MeshBasicMaterial({ color: 0xF1DCA4 })); strip.position.set(x, 1.1, 0.41); arcade.add(strip); });
    const p = wallPlacement(2, 0.75); arcade.position.set(p.x, 0, p.z); arcade.rotation.y = p.rotY;
}
let arcadeFrame = 0;
function drawArcadeScreen(t) {
    const { ctx, canvas: c } = arcadeScreenTex.userData;
    ctx.fillStyle = '#05070b'; ctx.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 6; i++) {
        const x = 128 + Math.sin(t * (0.7 + i * 0.13) + i) * 90, y = 90 + Math.cos(t * (0.9 + i * 0.1) + i * 2) * 60;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.3, i === 0 ? '#F1DCA4' : '#6FA7B2'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(x - 16, y - 16, 32, 32);
    }
    ctx.fillStyle = '#F1DCA4'; ctx.font = '18px monospace'; ctx.textAlign = 'center';
    if (Math.floor(t * 2) % 2) ctx.fillText('INSERT COIN', 128, 185);
    for (let y = 0; y < c.height; y += 3) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, y, c.width, 1); }
    arcadeScreenTex.needsUpdate = true;
}

/* =================
Portrait (→ Spooky Investigation)
================= */
const portrait = new THREE.Group(); scene.add(portrait);
{
    const tex = canvasTexture([384, 512], (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1424'); g.addColorStop(1, '#1d0d12'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(220,200,180,.85)'; ctx.beginPath(); ctx.arc(280, 110, 46, 0, 7); ctx.fill();
        ctx.fillStyle = '#05070b';
        ctx.beginPath(); ctx.moveTo(110, h); ctx.lineTo(130, 300); ctx.quadraticCurveTo(140, 230, 192, 225); ctx.quadraticCurveTo(244, 230, 254, 300); ctx.lineTo(274, h); ctx.fill();
        ctx.beginPath(); ctx.arc(192, 195, 40, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,230,160,.18)'; ctx.beginPath(); ctx.moveTo(250, 330); ctx.lineTo(380, 420); ctx.lineTo(380, 520); ctx.fill();
    });
    const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    portrait.add(canvasMesh);
    const frame = [[0, 1.06, 1.7, 0.12], [0, -1.06, 1.7, 0.12], [-0.81, 0, 0.12, 2.24], [0.81, 0, 0.12, 2.24]];
    frame.forEach(([x, y, w, h]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), goldMat); b.position.set(x, y, 0.02); portrait.add(b); });
    const eyes = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.03), new THREE.MeshBasicMaterial({ color: 0xff5a4a }));
    eyes.position.set(0, 0.32, 0.01); portrait.add(eyes); portrait.userData.eyes = eyes;
    const p = wallPlacement(3, 0.05); portrait.position.set(p.x, 2.6, p.z); portrait.rotation.y = p.rotY;
}

/* =================
Deco door (→ About)
================= */
const door = new THREE.Group(); scene.add(door);
{
    const tex = canvasTexture([512, 1024], (ctx, w, h) => {
        ctx.fillStyle = '#16110d'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#CEAB67'; ctx.lineWidth = 6; ctx.strokeRect(20, 20, w - 40, h - 40); ctx.beginPath(); ctx.moveTo(w / 2, 280); ctx.lineTo(w / 2, h - 20); ctx.stroke();
        ctx.lineWidth = 4;
        for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; ctx.beginPath(); ctx.moveTo(w / 2, 260); ctx.lineTo(w / 2 + Math.cos(a) * 220, 260 + Math.sin(a) * 220); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(w / 2, 260, 220, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(w / 2, 260, 60, Math.PI, 0); ctx.stroke();
        for (let y = 340; y < h - 60; y += 90) { ctx.strokeRect(60, y, w / 2 - 90, 60); ctx.strokeRect(w / 2 + 30, y, w / 2 - 90, 60); }
    });
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.4), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0x8a6e3c, emissiveIntensity: 0.25, roughness: 0.5 }));
    leaf.position.y = 1.7; door.add(leaf);
    [[2.1, 3.75], [2.35, 3.95], [2.6, 4.15]].forEach(([w, h], k) => {   // stepped frame
        [[-w / 2, h / 2, 0.08, h], [w / 2, h / 2, 0.08, h], [0, h, w + 0.08, 0.08]].forEach(([x, y, bw, bh]) => {
            const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.06 + k * 0.03), goldMat); b.position.set(x, y, 0.02); door.add(b);
        });
    });
    const p = wallPlacement(4, 0.02); door.position.set(p.x, 0, p.z); door.rotation.y = p.rotY;
}

/* =================
Target board (→ Only Guns)
================= */
const target = new THREE.Group(); scene.add(target);
{
    const tex = canvasTexture([512, 512], (ctx, w) => {
        const c = w / 2; const colors = ['#F6E2CA', '#0B0D12', '#F6E2CA', '#b23a2e', '#F6E2CA', '#0B0D12', '#CEAB67'];
        colors.forEach((col, i) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(c, c, 250 - i * 36, 0, 7); ctx.fill(); });
        ctx.strokeStyle = '#CEAB67'; ctx.lineWidth = 3; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(c + Math.cos(a) * 30, c + Math.sin(a) * 30); ctx.lineTo(c + Math.cos(a) * 250, c + Math.sin(a) * 250); ctx.stroke(); }
        ctx.fillStyle = '#05070b'; [[262, 240], [300, 280], [230, 190]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); });
    });
    const board = new THREE.Mesh(new THREE.CircleGeometry(0.8, 48), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
    target.add(board);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.05, 8, 48), goldMat); target.add(rim);
    const p = wallPlacement(5, 0.05); target.position.set(p.x, 2.4, p.z); target.rotation.y = p.rotY;
}

/* =================
Cauldron + potion shelf (→ Character builder)
================= */
const cauldron = new THREE.Group(); scene.add(cauldron);
const bubbleCount = 40;
const bubbleData = [];
{
    const pts = [[0.0, 0], [0.35, 0.02], [0.55, 0.15], [0.62, 0.38], [0.58, 0.62], [0.5, 0.72], [0.54, 0.76]].map(([x, y]) => new THREE.Vector2(x, y));
    const pot = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: 0x15171c, metalness: 0.7, roughness: 0.45, side: THREE.DoubleSide }));
    pot.position.y = 0.18; cauldron.add(pot);
    const brew = new THREE.Mesh(new THREE.CircleGeometry(0.49, 32), new THREE.MeshBasicMaterial({ color: 0x6dffc0 }));
    brew.rotation.x = -Math.PI / 2; brew.position.y = 0.86; cauldron.add(brew); cauldron.userData.brew = brew;
    for (let k = 0; k < 3; k++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.3, 6), goldMat); const a = k / 3 * Math.PI * 2; leg.position.set(Math.cos(a) * 0.4, 0.15, Math.sin(a) * 0.4); cauldron.add(leg); }
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.35), woodMat); shelf.position.set(0, 2.2, -0.7); cauldron.add(shelf);
    [0xd9715f, 0x4fd1c5, 0xb48cff, 0xF1DCA4, 0x6dffc0].forEach((c, k) => {
        const bottle = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }));
        bottle.position.set(-0.7 + k * 0.35, 2.33, -0.7); cauldron.add(bottle);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.12, 8), goldMat); neck.position.set(-0.7 + k * 0.35, 2.47, -0.7); cauldron.add(neck);
    });
    const p = wallPlacement(6, 1.2); cauldron.position.set(p.x, 0, p.z); cauldron.rotation.y = p.rotY;
}
const bubbleGeo = new THREE.BufferGeometry();
const bubblePos = new Float32Array(bubbleCount * 3);
for (let i = 0; i < bubbleCount; i++) bubbleData.push({ x: rand(-0.35, 0.35), z: rand(-0.35, 0.35), t: rand(0, 1), speed: rand(0.25, 0.6) });
bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePos, 3));
const bubbles = new THREE.Points(bubbleGeo, new THREE.PointsMaterial({ map: softDot('120,255,200'), size: 0.12, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
cauldron.add(bubbles);
const brewLight = new THREE.PointLight(0x4cb38f, 3, 6, 1.5); brewLight.position.y = 1.2; cauldron.add(brewLight);

/* =================
Brass telescope by the window (→ News)
================= */
const telescope = new THREE.Group(); scene.add(telescope);
{
    for (let k = 0; k < 3; k++) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 6), goldMat); const a = k / 3 * Math.PI * 2;
        leg.position.set(Math.cos(a) * 0.25, 0.7, Math.sin(a) * 0.25); leg.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); telescope.add(leg);
    }
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.4, 16), goldMat);
    tube.position.y = 1.5; tube.rotation.set(-1.0, 0, 0.25); telescope.add(tube);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), new THREE.MeshBasicMaterial({ color: 0x9fd8ff }));
    lens.position.set(-0.15, 1.88, -0.48); lens.rotation.set(-1.0 - Math.PI / 2, 0, 0.25); telescope.add(lens);
    telescope.position.set(-2.5, 0, -5.4);
}

/* =================
Dust motes + the wandering wisp
================= */
const dustCount = isSmall ? 260 : 520;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(dustCount * 3), dustSeed = [];
for (let i = 0; i < dustCount; i++) {
    const a = rand(0, Math.PI * 2), r = Math.sqrt(Math.random()) * 6.2;
    dustPos.set([Math.cos(a) * r, rand(0.1, 5), Math.sin(a) * r], i * 3); dustSeed.push(rand(0, 10));
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({ map: softDot('241,220,164'), size: 0.035, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending });
scene.add(new THREE.Points(dustGeo, dustMat));

const wisp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot('190,240,255'), color: 0xbff0ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
wisp.scale.setScalar(0.45); scene.add(wisp);
const wispLight = new THREE.PointLight(0x9fe8ff, 2.2, 6, 1.6); wisp.add(wispLight);
const wispState = { target: null, until: 0, pos: new THREE.Vector3(1.5, 2.4, -1) };

/* =================
Lights + moods (the "re-light the whole room" buttons)
================= */
const hemi = new THREE.HemisphereLight(0x1b2a44, 0x0b0d12, 0.5); scene.add(hemi);
const moonLight = new THREE.DirectionalLight(0xcfe2ff, 1.2); moonLight.position.set(-3, 8, -12); scene.add(moonLight);

const MOODS = {
    midnight: { top: 0x02040a, horizon: 0x0e2236, bottom: 0x05070b, stars: 1, moon: 0xcfe2ff, moonI: 1.2, hemiSky: 0x1b2a44, hemiGround: 0x0b0d12, hemiI: 0.55,
        chand: 0xffb866, chandI: 6, orbA: 0x0a2a33, orbB: 0x4fd1c5, orbLight: 0x4fd1c5, orbI: 5, circle: 0x4fd1c5, circleO: 0.5, fog: 0x070a10, exposure: 1.05, bloom: 0.8 },
    dusk: { top: 0x1a1030, horizon: 0xe0875a, bottom: 0x2a1620, stars: 0.2, moon: 0xffb27a, moonI: 0.9, hemiSky: 0x5a3a5a, hemiGround: 0x1a1010, hemiI: 0.6,
        chand: 0xffc07a, chandI: 5, orbA: 0x3a2008, orbB: 0xF1DCA4, orbLight: 0xffcf88, orbI: 4, circle: 0xF1DCA4, circleO: 0.4, fog: 0x1a0f14, exposure: 0.95, bloom: 0.55 },
    arcane: { top: 0x0b0420, horizon: 0x3b1a6b, bottom: 0x05030a, stars: 1, moon: 0xb48cff, moonI: 1.0, hemiSky: 0x2a1a4a, hemiGround: 0x05030a, hemiI: 0.5,
        chand: 0xc08cff, chandI: 3.5, orbA: 0x1a0a33, orbB: 0xb48cff, orbLight: 0xb48cff, orbI: 9, circle: 0xd0a8ff, circleO: 0.95, fog: 0x0b0618, exposure: 1.1, bloom: 1.25 }
};
let mood = { ...MOODS.midnight };
let moodTarget = MOODS.midnight;
const tmpColor = new THREE.Color();
function lerpColor(color, hex, t) { color.lerp(tmpColor.setHex(hex), t); }
function applyMood(t) {
    lerpColor(skyUniforms.top.value, moodTarget.top, t); lerpColor(skyUniforms.horizon.value, moodTarget.horizon, t); lerpColor(skyUniforms.bottom.value, moodTarget.bottom, t);
    starMat.opacity += (moodTarget.stars - starMat.opacity) * t;
    lerpColor(moonLight.color, moodTarget.moon, t); moonLight.intensity += (moodTarget.moonI - moonLight.intensity) * t; lerpColor(moon.material.color, moodTarget.moon, t);
    lerpColor(hemi.color, moodTarget.hemiSky, t); lerpColor(hemi.groundColor, moodTarget.hemiGround, t); hemi.intensity += (moodTarget.hemiI - hemi.intensity) * t;
    lerpColor(chandelierLight.color, moodTarget.chand, t); chandelierLight.intensity += (moodTarget.chandI - chandelierLight.intensity) * t;
    lerpColor(orbUniforms.uA.value, moodTarget.orbA, t); lerpColor(orbUniforms.uB.value, moodTarget.orbB, t);
    lerpColor(orbLight.color, moodTarget.orbLight, t); orbLight.intensity += (moodTarget.orbI - orbLight.intensity) * t;
    lerpColor(circleMat.color, moodTarget.circle, t); circleMat.opacity += (moodTarget.circleO - circleMat.opacity) * t;
    runeSprites.forEach((s) => lerpColor(s.material.color, moodTarget.circle, t));
    lerpColor(scene.fog.color, moodTarget.fog, t);
    renderer.toneMappingExposure += (moodTarget.exposure - renderer.toneMappingExposure) * t;
    bloom.strength += (moodTarget.bloom - bloom.strength) * t;
}

/* =================
Post-processing: bloom makes the gold and magic glow
================= */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.5, 0.86);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* =================
Hotspots
================= */
const HOTSPOTS = [
    { id: 'portrait', object: portrait, anchor: wallPlacement(3, 0.3), y: 3.9, eyebrow: 'A portrait that watches', title: 'Spooky Investigation', text: 'Gillian is searching for her missing brother. The Chapter 1 demo is available now.', href: 'spooky-investigation.html', cta: 'See the game' },
    { id: 'target', object: target, anchor: wallPlacement(5, 0.3), y: 3.5, eyebrow: 'Target practice', title: 'Only Guns', text: "It's like Only Up, but you have a gun. Aim, climb and survive Sgt. Impolite. The playtest is out now.", href: 'only-guns.html', cta: 'See Only Guns' },
    { id: 'orb', object: pedestal, anchor: new THREE.Vector3(0, 2.5, PED_Z), eyebrow: 'The crystal orb', title: 'Meridian: Proving Grounds', text: 'Inside the orb, a bright arena and a wave of monsters. Fight, level up, gear up. Every wave makes you stronger.', href: 'proving-grounds.html', cta: 'Discover Proving Grounds' },
    { id: 'library', object: library, anchor: wallPlacement(1, 1.0), eyebrow: 'The Grand Library', title: 'The Wiki', text: 'Every rule of Crown and Blood and the first pages on Meridian, written down by our officers.', href: 'wiki.html', cta: 'Open the wiki' },
    { id: 'arcade', object: arcade, anchor: wallPlacement(2, 0.75), y: 2.5, eyebrow: 'Cabinet 01', title: 'The Arcade', text: 'Quick games, global leaderboards. Wisp Catcher is plugged in and waiting for your coin.', href: 'arcade.html', cta: 'Play in the Arcade' },
    { id: 'door', object: door, anchor: wallPlacement(4, 0.3), y: 4.5, eyebrow: 'The studio door', title: "The Wizard's Code", text: 'The eighteen pillars every Hazy Wizard game is built on, and the wizards behind them.', href: 'about.html', cta: 'About the studio' },
    { id: 'cauldron', object: cauldron, anchor: wallPlacement(6, 1.2), y: 1.6, eyebrow: 'A bubbling cauldron', title: 'Brew a Hero', text: 'Toss in an origin, a class and 24 points of pure potential. The Crown and Blood character builder.', href: 'builder.html', cta: 'Open the builder' },
    { id: 'telescope', object: telescope, anchor: new THREE.Vector3(-2.5, 2.4, -5.4), eyebrow: 'The brass telescope', title: 'Read the Stars', text: 'Peer out over the city for the latest dispatches from the workshop.', href: 'news.html', cta: 'Latest news' }
];
const markerMat = new THREE.MeshStandardMaterial({ color: GOLD_HI, emissive: GOLD, emissiveIntensity: 1.6, metalness: 1, roughness: 0.2 });
const markerGeo = new THREE.OctahedronGeometry(0.09);
HOTSPOTS.forEach((h) => {
    const anchor = h.anchor.isVector3 ? h.anchor.clone() : new THREE.Vector3(h.anchor.x, h.y || 2.4, h.anchor.z);
    h.point = anchor;
    h.marker = new THREE.Mesh(markerGeo, markerMat);
    h.marker.position.copy(anchor); h.marker.userData.hotspot = h; scene.add(h.marker);
    h.object.traverse((o) => { o.userData.hotspot = h; });
});
const pickables = HOTSPOTS.flatMap((h) => [h.object, h.marker]);

/* =================
Look-around camera (drag / swipe / arrows / pinch / wheel)
================= */
const look = { yaw: 0, pitch: 0.08, targetYaw: 0, targetPitch: 0.08, velYaw: 0, velPitch: 0, fov: camera.fov, targetFov: camera.fov };
const pointers = new Map();
let drag = null, pinchStart = 0, lastInput = performance.now();
const hint = document.getElementById('lairHint');
function hideHint() { hint.classList.add('isGone'); }
setTimeout(hideHint, 7000);

canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() }; canvas.classList.add('isDragging'); }
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchStart = Math.hypot(a.x - b.x, a.y - b.y); drag = null; }
});
canvas.addEventListener('pointermove', (e) => {
    lastInput = performance.now();
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        look.targetFov = THREE.MathUtils.clamp(look.targetFov * (pinchStart / d), 35, 82); pinchStart = d; return;
    }
    if (drag) {
        const k = 0.0042 * (look.fov / 60);
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        look.targetYaw += dx * k; look.targetPitch += dy * k;
        look.velYaw = dx * k; look.velPitch = dy * k;
        drag.x = e.clientX; drag.y = e.clientY;
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) hideHint();
    } else if (e.pointerType === 'mouse') {
        hover(e.clientX, e.clientY);
    }
});
function endPointer(e) {
    pointers.delete(e.pointerId);
    if (drag && pointers.size === 0) {
        const moved = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
        if (moved < 8 && performance.now() - drag.t < 450) { look.velYaw = look.velPitch = 0; tap(e.clientX, e.clientY); }
        drag = null; canvas.classList.remove('isDragging');
    }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); look.targetFov = THREE.MathUtils.clamp(look.targetFov + e.deltaY * 0.03, 35, 82); }, { passive: false });
canvas.addEventListener('keydown', (e) => {
    const step = 0.12;
    if (e.key === 'ArrowLeft') look.targetYaw += step; else if (e.key === 'ArrowRight') look.targetYaw -= step;
    else if (e.key === 'ArrowUp') look.targetPitch += step; else if (e.key === 'ArrowDown') look.targetPitch -= step;
    else return;
    e.preventDefault(); hideHint();
});

function lookAtPoint(point) {
    const dir = point.clone().sub(camera.position);
    let yaw = Math.atan2(-dir.x, -dir.z);
    while (yaw - look.targetYaw > Math.PI) yaw -= Math.PI * 2;
    while (yaw - look.targetYaw < -Math.PI) yaw += Math.PI * 2;
    look.targetYaw = yaw; look.targetPitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
    look.velYaw = look.velPitch = 0;
}

/* =================
Picking + info card
================= */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const label = document.getElementById('lairLabel');
let hovered = null;
function pick(x, y) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(pickables, true);
    return hits.length ? { hotspot: hits[0].object.userData.hotspot, point: hits[0].point } : null;
}
function hover(x, y) {
    const hit = pick(x, y);
    hovered = hit ? hit.hotspot : null;
    canvas.classList.toggle('isHot', !!hovered);
}
const card = document.getElementById('lairCard');
function openCard(h) {
    document.getElementById('cardEyebrow').textContent = h.eyebrow;
    document.getElementById('cardTitle').textContent = h.title;
    document.getElementById('cardText').textContent = h.text;
    const link = document.getElementById('cardLink'); link.href = h.href; link.textContent = h.cta;
    card.classList.add('isOpen');
    wispState.target = h.point.clone().add(new THREE.Vector3(0, 0.3, 0)).lerp(camera.position, 0.25); wispState.until = performance.now() + 6000;
    if (h.id === 'orb') orbBurst = 1;
}
function tap(x, y) {
    const hit = pick(x, y);
    if (hit) { openCard(hit.hotspot); return; }
    card.classList.remove('isOpen');
    // send the wisp to wherever you tapped
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const any = raycaster.intersectObjects(scene.children, true).find((h) => h.object !== wisp && h.object.type !== 'Points' && h.object !== sky);
    const p = any ? any.point.clone().lerp(camera.position, 0.15) : raycaster.ray.at(4, new THREE.Vector3());
    wispState.target = p; wispState.until = performance.now() + 5000;
}
document.getElementById('cardClose').addEventListener('click', () => card.classList.remove('isOpen'));

// "Explore" menu: an accessible list of every point of interest
const poiMenu = document.getElementById('poiMenu');
const poiButton = document.getElementById('poiButton');
poiMenu.innerHTML = HOTSPOTS.map((h, i) => `<button type="button" data-i="${i}">${h.title} <span class="dim mono" style="font-size:.7rem">· ${h.eyebrow}</span></button>`).join('');
poiButton.addEventListener('click', () => {
    const open = !poiMenu.classList.contains('isOpen');
    poiMenu.classList.toggle('isOpen', open); poiButton.setAttribute('aria-expanded', open);
    if (open) card.classList.remove('isOpen');
});
poiMenu.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const h = HOTSPOTS[Number(b.dataset.i)];
    poiMenu.classList.remove('isOpen'); poiButton.setAttribute('aria-expanded', 'false');
    lookAtPoint(h.point); hideHint(); openCard(h);
});

document.querySelectorAll('[data-mood]').forEach((b) => b.addEventListener('click', () => {
    moodTarget = MOODS[b.dataset.mood];
    document.querySelectorAll('[data-mood]').forEach((x) => x.classList.toggle('isActive', x === b));
}));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { card.classList.remove('isOpen'); poiMenu.classList.remove('isOpen'); } });

/* =================
Resize + animate
================= */
function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w * (isSmall ? 0.5 : 0.75), h * (isSmall ? 0.5 : 0.75));
    camera.aspect = w / h;
    look.targetFov = look.fov = camera.fov = (w / h < 0.8 ? 78 : (isSmall ? 72 : 62));
    camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

const timer = new THREE.Timer();
const dummy = new THREE.Object3D();
const screenPos = new THREE.Vector3();
let orbBurst = 0, running = true;
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { timer.reset(); requestAnimationFrame(frame); } });

function frame(now) {
    if (!running) return;
    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    const calm = reduceMotion ? 0.25 : 1;

    // camera: inertia after release, smooth follow, gentle breathing
    if (!drag) { look.targetYaw += look.velYaw; look.targetPitch += look.velPitch; look.velYaw *= 0.9; look.velPitch *= 0.9; }
    if (!drag && performance.now() - lastInput > 9000 && !card.classList.contains('isOpen')) look.targetYaw += 0.0006 * calm;   // slow idle drift
    look.targetPitch = THREE.MathUtils.clamp(look.targetPitch, -1.0, 1.15);
    look.yaw += (look.targetYaw - look.yaw) * 0.14;
    look.pitch += (look.targetPitch - look.pitch) * 0.14;
    camera.rotation.set(look.pitch, look.yaw, 0);
    camera.position.y = EYE.y + Math.sin(t * 0.6) * 0.012 * calm;
    if (Math.abs(look.targetFov - camera.fov) > 0.01) { camera.fov += (look.targetFov - camera.fov) * 0.12; camera.updateProjectionMatrix(); }

    // magic
    orbUniforms.uTime.value = t;
    orbBurst = Math.max(0, orbBurst - dt * 0.6);
    orbUniforms.uPower.value = 1 + orbBurst * 1.8 + (hovered && hovered.id === 'orb' ? 0.5 : 0);
    orb.scale.setScalar(1 + Math.sin(t * 2) * 0.015 + orbBurst * 0.12);
    rings.forEach((r, i) => { r.rotation.x += dt * (0.2 + i * 0.12) * calm; r.rotation.y += dt * (0.15 - i * 0.05) * calm; });
    magicCircle.rotation.z += dt * 0.05 * calm;
    runeSprites.forEach((s) => {
        s.userData.t = (s.userData.t + dt * 0.12 * calm) % 1; const k = s.userData.t, a = s.userData.a + k * 1.5;
        s.position.set(Math.cos(a) * 1.9, 0.15 + k * 2.6, PED_Z + Math.sin(a) * 1.9); s.material.opacity = Math.sin(k * Math.PI) * 0.9;
    });

    // candles
    const fp = flameGeo.attributes.position.array;
    floatData.forEach((c, i) => {
        c.a += c.speed * dt * calm;
        const x = Math.cos(c.a) * c.r, z = Math.sin(c.a) * c.r, y = c.y + Math.sin(t * 0.8 + c.phase) * 0.12 * calm;
        dummy.position.set(x, y, z); dummy.updateMatrix(); floatCandles.setMatrixAt(i, dummy.matrix);
        fp.set([x, y + 0.17, z], (12 + i) * 3);
    });
    floatCandles.instanceMatrix.needsUpdate = true; flameGeo.attributes.position.needsUpdate = true;
    flames.material.size = 0.15 + Math.sin(t * 13) * 0.01;
    chandelierLight.intensity *= 0.985 + Math.random() * 0.03;

    // cauldron bubbles + flicker
    bubbleData.forEach((b, i) => {
        b.t += dt * b.speed * calm; if (b.t > 1) { b.t = 0; b.x = rand(-0.35, 0.35); b.z = rand(-0.35, 0.35); }
        bubblePos.set([b.x * (1 - b.t * 0.5), 0.86 + b.t * 1.1, b.z * (1 - b.t * 0.5)], i * 3);
    });
    bubbleGeo.attributes.position.needsUpdate = true;
    brewLight.intensity = 2.6 + Math.sin(t * 7) * 0.4 + Math.random() * 0.3;

    // floating books, portrait eyes, arcade screen, markers
    floatingBooks.forEach((b, i) => { b.position.y = b.userData.baseY + Math.sin(t * 1.2 + i * 2) * 0.12 * calm; });
    portrait.userData.eyes.material.color.setHSL(0.01, 1, 0.45 + Math.max(0, Math.sin(t * 0.7)) * 0.25);
    if (++arcadeFrame % 3 === 0) drawArcadeScreen(t);
    HOTSPOTS.forEach((h, i) => {
        h.marker.rotation.y += dt * 1.5; h.marker.position.y = h.point.y + Math.sin(t * 2 + i) * 0.06;
        h.marker.scale.setScalar(hovered === h ? 1.6 : 1);
    });

    // dust drifting in the haze
    for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3 + 1] += Math.sin(t * 0.3 + dustSeed[i]) * 0.0009 * calm + 0.0006 * calm;
        dustPos[i * 3] += Math.cos(t * 0.2 + dustSeed[i]) * 0.0008 * calm;
        if (dustPos[i * 3 + 1] > 5) dustPos[i * 3 + 1] = 0.1;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // wisp: wander, or fly where it was sent
    let goal;
    if (wispState.target && performance.now() < wispState.until) goal = wispState.target;
    else { wispState.target = null; goal = new THREE.Vector3(Math.sin(t * 0.23) * 3.2, 2.4 + Math.sin(t * 0.7) * 0.6, Math.cos(t * 0.31) * 2.6 - 1); }
    wispState.pos.lerp(goal, 1 - Math.pow(0.02, dt));
    wisp.position.copy(wispState.pos);
    wisp.scale.setScalar(0.4 + Math.sin(t * 6) * 0.04);

    // hover label
    if (hovered) {
        screenPos.copy(hovered.marker.position).project(camera);
        const r = canvas.getBoundingClientRect();
        label.style.display = screenPos.z < 1 ? 'block' : 'none';
        label.style.left = ((screenPos.x + 1) / 2 * r.width) + 'px';
        label.style.top = ((1 - screenPos.y) / 2 * r.height) + 'px';
        label.textContent = hovered.title;
    } else { label.style.display = 'none'; }

    applyMood(1 - Math.pow(0.12, dt));
    composer.render();
    requestAnimationFrame(frame);
}
applyMood(1);
requestAnimationFrame(frame);
window.HWS_LAIR = { camera, look, scene, setMood: (m) => { moodTarget = MOODS[m]; applyMood(1); } };   // handy for debugging + screenshots
