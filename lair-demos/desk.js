/* Concept 3 — Wizard's desk: seated first-person, click objects. */
import {
    THREE, GAMES, SITE, GOLD, CREAM, isSmall, mat, goldMat, canvasTexture, makeStars,
    makeRenderer, bindResize, createPanel, hideHintSoon, ndcFromEvent, projectLabel, clockLoop
} from './shared.js';

const canvas = document.getElementById('demoCanvas');
const stage = document.getElementById('demoStage');
const renderer = makeRenderer(canvas, stage);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x08090e);
scene.fog = new THREE.Fog(0x08090e, 8, 18);

const camera = new THREE.PerspectiveCamera(isSmall ? 62 : 50, 1, 0.05, 40);
const HOME = { pos: new THREE.Vector3(0, 1.72, 3.35), look: new THREE.Vector3(0, 1.2, -0.15) };
camera.position.copy(HOME.pos);
camera.lookAt(HOME.look);
bindResize(renderer, camera, canvas);

scene.add(new THREE.AmbientLight(0xcbb892, 0.7));
const lamp = new THREE.PointLight(0xffd7a0, 1.8, 10);
lamp.position.set(-1.6, 2.1, 1.2);
scene.add(lamp);
const fill = new THREE.DirectionalLight(0xF6E2CA, 0.75);
fill.position.set(2, 4, 3);
scene.add(fill);
scene.add(new THREE.HemisphereLight(0x6a5840, 0x1a120c, 0.45));

const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), mat(0x12151d, { roughness: 0.85 }));
wall.position.set(0, 2.2, -2.4);
scene.add(wall);
scene.add(makeStars(200, 20));

const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), mat(0x141018, { roughness: 0.8 }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const desk = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 2.1), mat(0x4a3224, { roughness: 0.55, metalness: 0.12 }));
desk.position.set(0, 0.92, 0.15);
scene.add(desk);
const deskEdge = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.04, 2.2), goldMat());
deskEdge.position.set(0, 0.99, 0.15);
scene.add(deskEdge);
const apron = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.7, 0.08), mat(0x1c140e));
apron.position.set(0, 0.55, 1.15);
scene.add(apron);

const interactives = [];
function hot(mesh, data) {
    mesh.userData.hot = data;
    mesh.traverse((c) => { if (c.isMesh) c.userData.hot = data; });
    interactives.push(mesh);
    scene.add(mesh);
    return mesh;
}

// Crystal ball — Spooky
const ballGroup = new THREE.Group();
const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.12, 8), goldMat());
stand.position.y = 1.04;
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), mat(0xdde8ff, {
    metalness: 0.15, roughness: 0.08, transparent: true, opacity: 0.72, emissive: 0x88aadd, emissiveIntensity: 0.25
}));
ball.position.y = 1.4;
const swirl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(0xf0d48a, { emissive: 0xCEAB67, emissiveIntensity: 0.8 }));
swirl.position.y = 1.4;
ballGroup.add(stand, ball, swirl);
ballGroup.position.set(0, 0, -0.35);
hot(ballGroup, { kind: 'game', id: 'spooky', label: 'Crystal ball', focus: new THREE.Vector3(0, 1.55, 1.05), look: new THREE.Vector3(0, 1.35, -0.35) });

// Spellbook — wiki
const book = new THREE.Group();
const cover = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.5), mat(0x3a2418, { roughness: 0.6 }));
cover.position.y = 1.04;
const pages = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.05, 0.46), mat(0xF6E2CA, { roughness: 0.8 }));
pages.position.y = 1.1;
const rune = canvasTexture(128, 128, (ctx, w) => {
    ctx.fillStyle = '#F6E2CA'; ctx.fillRect(0, 0, w, w);
    ctx.strokeStyle = '#8A6E3C'; ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, 96, 96);
    ctx.beginPath(); ctx.moveTo(64, 28); ctx.lineTo(96, 96); ctx.lineTo(32, 96); ctx.closePath(); ctx.stroke();
});
pages.material.map = rune;
book.add(cover, pages);
book.position.set(0.15, 0, 0.55);
hot(book, { kind: 'site', id: 'wiki', label: 'Spellbook', focus: new THREE.Vector3(0.15, 1.45, 1.45), look: new THREE.Vector3(0.15, 1.05, 0.55) });

// Arcade cabinet
const cab = new THREE.Group();
const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.35, 0.55), mat(0x1a1e28, { metalness: 0.3, roughness: 0.4 }));
body.position.y = 1.65;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.36), mat(0x1a3040, { emissive: 0x3a80a0, emissiveIntensity: 0.7 }));
screen.position.set(0, 1.95, 0.28);
const marquee = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.08), goldMat());
marquee.position.set(0, 2.28, 0.26);
cab.add(body, screen, marquee);
cab.position.set(1.85, 0, -0.55);
hot(cab, { kind: 'site', id: 'arcade', label: 'Arcade cabinet', focus: new THREE.Vector3(1.45, 1.75, 0.85), look: new THREE.Vector3(1.85, 1.7, -0.55) });

// Gramophone — radio
const gram = new THREE.Group();
const gbase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.4), mat(0x2a1c14));
gbase.position.y = 1.07;
const horn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 10, 1, true), goldMat());
horn.rotation.z = -Math.PI / 2.4;
horn.position.set(-0.28, 1.38, 0);
gram.add(gbase, horn);
gram.position.set(-1.55, 0, 0.25);
gram.scale.setScalar(1.25);
hot(gram, { kind: 'site', id: 'radio', label: 'Gramophone', focus: new THREE.Vector3(-1.15, 1.55, 1.35), look: new THREE.Vector3(-1.55, 1.3, 0.25) });

// News papers
const papers = new THREE.Group();
for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.32), mat(0x2a3148, { roughness: 0.7 }));
    p.position.set(0, 1.02 + i * 0.035, 0);
    p.rotation.y = i * 0.08;
    papers.add(p);
}
papers.position.set(1.45, 0, 0.55);
hot(papers, { kind: 'site', id: 'news', label: 'News clippings', focus: new THREE.Vector3(1.2, 1.4, 1.45), look: new THREE.Vector3(1.45, 1.05, 0.55) });

// Four-panel deco frame
const frame = new THREE.Group();
frame.position.set(0, 2.35, -2.28);
const outer = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.7, 0.08), goldMat());
frame.add(outer);
const glyphs = [
    { id: 'spooky', x: -0.55, y: 0.35, draw: (ctx) => { ctx.fillStyle = '#4CFF9A'; ctx.beginPath(); ctx.arc(64, 70, 22, 0, 7); ctx.fill(); } },
    { id: 'guns', x: 0.55, y: 0.35, draw: (ctx) => { ctx.strokeStyle = '#CEAB67'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(64, 64, 28, 0, 7); ctx.stroke(); ctx.fillStyle = '#b33a2a'; ctx.beginPath(); ctx.arc(64, 64, 8, 0, 7); ctx.fill(); } },
    { id: 'angels', x: -0.55, y: -0.35, draw: (ctx) => { ctx.fillStyle = '#C46BFF'; ctx.fillRect(28, 50, 72, 18); } },
    { id: 'meridian', x: 0.55, y: -0.35, draw: (ctx) => { ctx.fillStyle = '#F0D48A'; ctx.beginPath(); ctx.moveTo(64, 24); ctx.lineTo(96, 96); ctx.lineTo(32, 96); ctx.fill(); } }
];
glyphs.forEach((g) => {
    const tex = canvasTexture(128, 128, (ctx, w) => {
        ctx.fillStyle = '#11141C'; ctx.fillRect(0, 0, w, w);
        g.draw(ctx, w);
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.68), mat(0xffffff, { roughness: 0.5 }));
    panel.material.map = tex;
    panel.position.set(g.x, g.y, 0.05);
    panel.userData.hot = { kind: 'game', id: g.id, label: GAMES.find((x) => x.id === g.id).name, focus: new THREE.Vector3(g.x * 0.4, 2.2, -0.4), look: new THREE.Vector3(g.x, 2.35 + g.y, -2.28) };
    frame.add(panel);
    interactives.push(panel);
});
scene.add(frame);
interactives.push(frame);

// Potion shelf
const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.28), goldMat());
shelf.position.set(1.85, 1.7, -2.15);
scene.add(shelf);
[0x6b3cff, 0xCEAB67, 0x4CFF9A].forEach((c, i) => {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.28, 6), mat(c, { emissive: c, emissiveIntensity: 0.35, transparent: true, opacity: 0.85 }));
    bottle.position.set(1.6 + i * 0.22, 1.9, -2.15);
    scene.add(bottle);
});

const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.28, 6), mat(CREAM, { emissive: 0xffc777, emissiveIntensity: 0.8 }));
candle.position.set(-1.9, 1.12, 0.7);
scene.add(candle);

const panel = createPanel();
hideHintSoon();
const label = document.getElementById('demoLabel');
const nearLabel = document.getElementById('nearLabel');
const raycaster = new THREE.Raycaster();
let hover = null;
let focused = null;
const camPos = HOME.pos.clone();
const camLook = HOME.look.clone();
let wantPos = HOME.pos.clone();
let wantLook = HOME.look.clone();

function pick(e) {
    raycaster.setFromCamera(ndcFromEvent(canvas, e), camera);
    const hits = raycaster.intersectObjects(interactives, true);
    for (const h of hits) {
        let o = h.object;
        while (o && !o.userData.hot) o = o.parent;
        if (o && o.userData.hot) return o;
    }
    return null;
}

function setFocus(obj) {
    focused = obj;
    if (!obj) {
        wantPos.copy(HOME.pos);
        wantLook.copy(HOME.look);
        nearLabel.textContent = 'The desk is quiet';
        return;
    }
    const hotData = obj.userData.hot;
    wantPos.copy(hotData.focus);
    wantLook.copy(hotData.look);
    nearLabel.textContent = hotData.label;
}

function activate(obj) {
    const hotData = obj.userData.hot;
    if (!hotData) return;
    if (hotData.kind === 'game') panel.openGame(GAMES.find((g) => g.id === hotData.id));
    else panel.openSite(SITE[hotData.id]);
}

canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    hover = pick(e);
    canvas.style.cursor = hover ? 'pointer' : 'default';
    if (hover) {
        label.textContent = hover.userData.hot.label;
        projectLabel(label, hover, camera, canvas);
    } else label.style.display = 'none';
});

canvas.addEventListener('pointerdown', (e) => {
    const obj = pick(e);
    if (!obj) {
        setFocus(null);
        label.style.display = 'none';
        return;
    }
    if (focused === obj || (focused && focused.userData.hot.label === obj.userData.hot.label)) {
        activate(obj);
    } else {
        setFocus(obj);
        label.textContent = obj.userData.hot.label + ' · tap again';
        projectLabel(label, obj, camera, canvas);
    }
});

document.getElementById('resetCam').addEventListener('click', () => {
    setFocus(null);
    panel.hide();
});

// Visit chips so every game panel is reachable even on a small screen
const bar = document.querySelector('.demoBar .row');
GAMES.forEach((g) => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.type = 'button';
    b.textContent = g.name.split(':')[0];
    b.addEventListener('click', () => {
        const mesh = interactives.find((m) => m.userData.hot && m.userData.hot.kind === 'game' && m.userData.hot.id === g.id);
        if (mesh) { setFocus(mesh); activate(mesh); }
    });
    bar.appendChild(b);
});

clockLoop((dt, t) => {
    camPos.lerp(wantPos, 1 - Math.pow(0.0008, dt));
    camLook.lerp(wantLook, 1 - Math.pow(0.0008, dt));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    swirl.position.y = 1.4 + Math.sin(t * 1.6) * 0.03;
    swirl.rotation.y = t;
    lamp.intensity = 1.3 + Math.sin(t * 7) * 0.08;
    if (hover) projectLabel(label, hover, camera, canvas);
    renderer.render(scene, camera);
});
