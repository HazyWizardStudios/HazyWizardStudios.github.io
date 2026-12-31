/* Concept 4 — Portal flight: 2.5D broom run through a starry sky. */
import {
    THREE, GAMES, CREAM, isSmall, mat, goldMat, canvasTexture, makeStars, makeBroomWizard,
    makeRenderer, bindResize, createPanel, hideHintSoon, bindKeys, bindHoldPad, clockLoop
} from './shared.js';

const canvas = document.getElementById('demoCanvas');
const stage = document.getElementById('demoStage');
const renderer = makeRenderer(canvas, stage);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070f);

const camera = new THREE.PerspectiveCamera(isSmall ? 58 : 48, 1, 0.1, 80);
camera.position.set(0, 0.4, 11);
camera.lookAt(0, 0.2, 0);
bindResize(renderer, camera, canvas);

scene.add(new THREE.AmbientLight(0xb0b6c8, 0.62));
const moon = new THREE.DirectionalLight(0xF6E2CA, 1.05);
moon.position.set(-4, 6, 8);
scene.add(moon);
scene.add(makeStars(800, 40));

function cloud(x, y, s) {
    const g = new THREE.Group();
    const m = mat(0xd8c8a8, { roughness: 0.95, flatShading: true });
    [[0, 0, 0.7], [0.5, 0.1, 0.5], [-0.45, 0.05, 0.48], [0.15, 0.28, 0.4]].forEach(([cx, cy, r]) => {
        const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), m);
        p.position.set(cx, cy, 0);
        g.add(p);
    });
    g.position.set(x, y, -2.4);
    g.scale.setScalar(s);
    scene.add(g);
    return g;
}
const clouds = [cloud(-8, 2.4, 1.1), cloud(-2, -2.6, 0.9), cloud(5, 2.8, 1.2), cloud(11, -2.2, 1), cloud(17, 2.2, 1.15), cloud(23, -2.5, 0.95)];

function makePortal(game, x, y) {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.09, 8, 20), goldMat());
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.92, 20), mat(game.glow, { emissive: game.accent, emissiveIntensity: 0.55, side: THREE.DoubleSide }));
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.4, 4), goldMat());
    crown.position.y = 1.28;
    g.add(frame, inner, crown);

    if (game.id === 'spooky') {
        const house = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.1), mat(0x1a2420, { emissive: 0x1a6b3c, emissiveIntensity: 0.4 }));
        house.position.z = 0.05;
        g.add(house);
    } else if (game.id === 'guns') {
        const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.12, 8), mat(0x6a4a28));
        hat.position.set(0, -0.15, 0.08);
        g.add(hat);
    } else if (game.id === 'angels') {
        const tape = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.04), mat(0xf0d24a));
        tape.position.z = 0.08;
        tape.rotation.z = 0.3;
        g.add(tape);
    } else {
        const sun = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), mat(0xF0D48A, { emissive: 0xF0D48A, emissiveIntensity: 0.7 }));
        sun.position.z = 0.06;
        g.add(sun);
    }

    const light = new THREE.PointLight(game.accent, 1.1, 5);
    g.add(light);
    g.userData.game = game;
    scene.add(g);
    return g;
}

const portals = [
    makePortal(GAMES[0], 6.5, 1.3),
    makePortal(GAMES[1], 12.2, -1.2),
    makePortal(GAMES[2], 18.0, 1.15),
    makePortal(GAMES[3], 23.6, -0.4)
];

function starMesh() {
    const shape = new THREE.Shape();
    for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const b = a + Math.PI / 5;
        const fn = i === 0 ? 'moveTo' : 'lineTo';
        shape[fn](Math.cos(a) * 0.16, Math.sin(a) * 0.16);
        shape.lineTo(Math.cos(b) * 0.07, Math.sin(b) * 0.07);
    }
    shape.closePath();
    return new THREE.Mesh(new THREE.ShapeGeometry(shape), mat(0xF1DCA4, { emissive: 0xCEAB67, emissiveIntensity: 0.7, side: THREE.DoubleSide }));
}

const stars = [];
for (let i = 0; i < 18; i++) {
    const s = starMesh();
    s.position.set(1.4 + i * 1.35, Math.sin(i * 1.3) * 1.8, 0.2);
    s.userData.taken = false;
    scene.add(s);
    stars.push(s);
}

const wizard = makeBroomWizard();
wizard.scale.setScalar(1.25);
wizard.position.set(-1.2, 0, 0.3);
scene.add(wizard);

const panel = createPanel();
const keys = bindKeys();
const pad = bindHoldPad(document.getElementById('flyPad'));
hideHintSoon();

const nearLabel = document.getElementById('nearLabel');
const visitRow = document.getElementById('visitRow');
visitRow.innerHTML = GAMES.map((g) => `<button class="btn" type="button" data-game="${g.id}">${g.name.split(':')[0]}</button>`).join('');
visitRow.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-game]');
    if (!btn) return;
    const p = portals.find((x) => x.userData.game.id === btn.dataset.game);
    wizard.position.x = p.position.x;
    wizard.position.y = p.position.y;
    vx = 0; vy = 0;
});

let score = 0;
let armed = null;
let vx = 0, vy = 0;

// tap / hold on the canvas: hold upper half to climb, lower to dive, right side to speed up
const hold = { up: 0, down: 0, thrust: 0 };
canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const ny = (e.clientY - r.top) / r.height;
    hold.up = ny < 0.45 ? 1 : 0;
    hold.down = ny > 0.62 ? 1 : 0;
    hold.thrust = 1;
});
canvas.addEventListener('pointerup', () => { hold.up = hold.down = hold.thrust = 0; });
canvas.addEventListener('pointercancel', () => { hold.up = hold.down = hold.thrust = 0; });

clockLoop((dt, t) => {
    if (panel.isOpen) {
        renderer.render(scene, camera);
        return;
    }
    const axis = keys.axis();
    const ix = axis.x + pad.x + (hold.thrust ? 0.65 : 0);
    const iy = axis.y + pad.y + hold.up - hold.down;
    vx += ix * 8 * dt;
    vy += iy * 8 * dt;
    vx *= Math.pow(0.08, dt);
    vy *= Math.pow(0.08, dt);
    vx = Math.max(-2.2, Math.min(4.2, vx + 0.55 * dt));
    wizard.position.x += vx * dt;
    wizard.position.y += vy * dt;
    wizard.position.y = Math.max(-2.6, Math.min(2.8, wizard.position.y));
    if (wizard.position.x < -2) { wizard.position.x = -2; vx = 0; }
    wizard.rotation.z = -vy * 0.08;
    wizard.position.z = 0.3;

    for (const s of stars) {
        if (s.userData.taken) continue;
        s.rotation.z = t * 1.5;
        if (s.position.distanceTo(wizard.position) < 0.55) {
            s.userData.taken = true;
            s.visible = false;
            score += 1;
        }
    }

    let hit = null;
    for (const p of portals) {
        p.rotation.z = Math.sin(t + p.position.x) * 0.04;
        const d = Math.hypot(wizard.position.x - p.position.x, wizard.position.y - p.position.y);
        if (d < 0.95) hit = p;
    }
    if (hit) {
        nearLabel.textContent = `${hit.userData.game.name} · Stars ${score}`;
        if (armed !== hit.userData.game.id) {
            armed = hit.userData.game.id;
            panel.openGame(hit.userData.game);
            wizard.position.x = hit.position.x - 1.7;
            vx = 0; vy = 0;
        }
    } else {
        nearLabel.textContent = `Stars ${score}`;
        if (armed) {
            const p = portals.find((x) => x.userData.game.id === armed);
            if (!p || Math.hypot(wizard.position.x - p.position.x, wizard.position.y - p.position.y) > 1.6) armed = null;
        }
    }

    const camX = wizard.position.x + 1.6;
    camera.position.x += (camX - camera.position.x) * Math.min(1, dt * 3);
    camera.position.y += (wizard.position.y * 0.25 + 0.3 - camera.position.y) * Math.min(1, dt * 3);
    camera.lookAt(camera.position.x, camera.position.y - 0.1, 0);
    clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.2 + i) * 0.002; });
    renderer.render(scene, camera);
});
