/* Concept 1 — Tower study: walk a round art deco room. */
import {
    THREE, GAMES, GOLD, CREAM, INK, isSmall, mat, goldMat, canvasTexture, makeStars,
    makeWizard, makeRenderer, bindResize, createPanel, hideHintSoon, bindKeys,
    bindJoystick, ndcFromEvent, clockLoop
} from './shared.js';

const canvas = document.getElementById('demoCanvas');
const stage = document.getElementById('demoStage');
const renderer = makeRenderer(canvas, stage);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070910);
scene.fog = new THREE.FogExp2(0x070910, 0.028);

const camera = new THREE.PerspectiveCamera(isSmall ? 68 : 58, 1, 0.08, 80);
camera.position.set(0, 4.2, 7.2);
camera.lookAt(0, 1.1, 0);
bindResize(renderer, camera, canvas);

scene.add(new THREE.AmbientLight(0xcbb892, 0.62));
const key = new THREE.DirectionalLight(0xF6E2CA, 1.25);
key.position.set(4, 10, 3);
scene.add(key);
scene.add(new THREE.HemisphereLight(0x4a5878, 0x2a1c10, 0.7));

const ROOM_R = 8.2;
const floorTex = canvasTexture(512, 512, (ctx, w) => {
    ctx.fillStyle = '#1a2030';
    ctx.fillRect(0, 0, w, w);
    ctx.translate(w / 2, w / 2);
    ctx.strokeStyle = '#CEAB67';
    ctx.lineWidth = 3;
    for (const r of [40, 90, 150, 210, 248]) {
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#CEAB67';
    for (let i = 0; i < 16; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 8);
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(10, -210);
        ctx.lineTo(-10, -210);
        ctx.closePath();
        ctx.globalAlpha = i % 2 ? 0.22 : 0.4;
        ctx.fill();
        ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
});
const floor = new THREE.Mesh(new THREE.CircleGeometry(ROOM_R, 48), mat(0xffffff, { roughness: 0.55, metalness: 0.2 }));
floor.material.map = floorTex;
floor.rotation.x = -Math.PI / 2;
floor.name = 'floor';
scene.add(floor);

const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(ROOM_R + 0.15, ROOM_R + 0.15, 6.4, 32, 1, true),
    mat(0x242a38, { side: THREE.BackSide, roughness: 0.78 })
);
wall.position.y = 3.2;
scene.add(wall);

const trim = new THREE.Mesh(new THREE.TorusGeometry(ROOM_R, 0.07, 8, 48), goldMat());
trim.rotation.x = Math.PI / 2;
trim.position.y = 0.08;
scene.add(trim);
const crown = trim.clone();
crown.position.y = 5.9;
scene.add(crown);

const starSky = makeStars(700, 40);
scene.add(starSky);

for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const win = new THREE.Mesh(
        new THREE.PlaneGeometry(1.7, 3.1),
        mat(0x0a1424, { emissive: 0x1a2a48, emissiveIntensity: 0.55, roughness: 0.3 })
    );
    win.position.set(Math.sin(a) * (ROOM_R - 0.05), 3.15, Math.cos(a) * (ROOM_R - 0.05));
    win.lookAt(0, 3.15, 0);
    scene.add(win);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.05, 6, 16, Math.PI), goldMat());
    frame.position.copy(win.position);
    frame.position.y = 4.55;
    frame.lookAt(0, 4.55, 0);
    scene.add(frame);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.28, 6), mat(CREAM, { emissive: 0xffc777, emissiveIntensity: 0.7 }));
    candle.position.set(Math.sin(a) * (ROOM_R - 0.55), 1.55, Math.cos(a) * (ROOM_R - 0.55));
    scene.add(candle);
    const flame = new THREE.PointLight(0xffc777, 0.85, 6);
    flame.position.copy(candle.position).y += 0.25;
    scene.add(flame);
}

const shelfMat = mat(0x2a1c14, { roughness: 0.75 });
for (const side of [-1, 1]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 0.38), shelfMat);
    shelf.position.set(side * 6.6, 1.7, -3.4);
    scene.add(shelf);
    for (let r = 0; r < 4; r++) {
        const books = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 0.22), mat(r % 2 ? 0x3a2a18 : 0x1d3040));
        books.position.set(side * 6.6, 0.55 + r * 0.7, -3.22);
        scene.add(books);
    }
}

function addPedestal(game, angle) {
    const group = new THREE.Group();
    const x = Math.sin(angle) * 5.15;
    const z = Math.cos(angle) * 5.15;
    group.position.set(x, 0, z);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.22, 8), goldMat());
    base.position.y = 0.11;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.55, 0.85, 8), mat(0x1a1e28, { metalness: 0.3, roughness: 0.45 }));
    col.position.y = 0.64;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.58, 0.1, 8), goldMat());
    top.position.y = 1.1;
    group.add(base, col, top);

    const glow = new THREE.PointLight(game.accent, 1.1, 4.5);
    glow.position.y = 1.7;
    group.add(glow);

    if (game.id === 'spooky') {
        const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.55, 6), mat(0x1a2a22, { metalness: 0.5, roughness: 0.35 }));
        lantern.position.y = 1.48;
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(0x7dffb0, { emissive: 0x3dff88, emissiveIntensity: 1.4 }));
        core.position.y = 1.48;
        const ghost = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat(0xb8ffd4, { emissive: 0x4CFF9A, emissiveIntensity: 0.7, transparent: true, opacity: 0.7 }));
        ghost.position.set(0.35, 1.85, 0);
        group.add(lantern, core, ghost);
        group.userData.bob = ghost;
    } else if (game.id === 'guns') {
        const target = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16), mat(0xF6E2CA));
        target.rotation.x = Math.PI / 2;
        target.position.set(0, 1.7, -0.15);
        const bull = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 12), mat(0xb33a2a));
        bull.rotation.x = Math.PI / 2;
        bull.position.set(0, 1.7, -0.12);
        const gunL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.42), goldMat());
        gunL.position.set(-0.16, 1.28, 0.18);
        const gunR = gunL.clone();
        gunR.position.x = 0.16;
        group.add(target, bull, gunL, gunR);
    } else if (game.id === 'angels') {
        const jet = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 5), mat(0x1a1024, { emissive: 0x7a2cff, emissiveIntensity: 0.55 }));
        jet.rotation.z = Math.PI / 2;
        jet.position.y = 1.55;
        const tape = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.02), mat(0xf0d24a, { emissive: 0x8a7010, emissiveIntensity: 0.3 }));
        tape.position.set(0, 1.28, 0.28);
        tape.rotation.z = 0.2;
        group.add(jet, tape);
    } else {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.02), mat(0xd8dde6, { metalness: 0.8, roughness: 0.25 }));
        blade.position.set(-0.12, 1.62, 0);
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.06), goldMat());
        hilt.position.set(-0.12, 1.22, 0);
        const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 6), goldMat());
        shield.rotation.x = Math.PI / 2;
        shield.position.set(0.22, 1.5, 0.05);
        group.add(blade, hilt, shield);
    }

    group.userData.game = game;
    group.userData.radius = 0.85;
    scene.add(group);
    return group;
}

const pedestals = GAMES.map((game, i) => addPedestal(game, -Math.PI / 2 + i * (Math.PI / 2)));

const wizard = makeWizard(1);
wizard.position.set(0, 0, 0.4);
scene.add(wizard);

const panel = createPanel();
const keys = bindKeys();
const joy = bindJoystick(document.getElementById('joy'));
hideHintSoon();

const visitRow = document.getElementById('visitRow');
visitRow.innerHTML = GAMES.map((g) => `<button class="btn" type="button" data-game="${g.id}">${g.name.split(':')[0]}</button>`).join('');
visitRow.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-game]');
    if (!btn) return;
    const ped = pedestals.find((p) => p.userData.game.id === btn.dataset.game);
    moveTarget = ped.position.clone();
    moveTarget.y = 0;
});

const nearLabel = document.getElementById('nearLabel');
let moveTarget = null;
let facing = 0;
let camYaw = 0.35;
let armed = { id: null };
const raycaster = new THREE.Raycaster();

canvas.addEventListener('pointerdown', (e) => {
    if (e.target !== canvas) return;
    raycaster.setFromCamera(ndcFromEvent(canvas, e), camera);
    const hits = raycaster.intersectObject(floor);
    if (hits[0]) {
        moveTarget = hits[0].point.clone();
        moveTarget.y = 0;
    }
});

function collide(pos) {
    const r = Math.hypot(pos.x, pos.z);
    if (r > ROOM_R - 0.7) {
        pos.x *= (ROOM_R - 0.7) / r;
        pos.z *= (ROOM_R - 0.7) / r;
    }
    for (const p of pedestals) {
        const dx = pos.x - p.position.x;
        const dz = pos.z - p.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.95 && d > 0.0001) {
            pos.x = p.position.x + (dx / d) * 0.95;
            pos.z = p.position.z + (dz / d) * 0.95;
        }
    }
}

clockLoop((dt, t) => {
    const axis = keys.axis();
    let mx = axis.x + joy.x;
    let mz = -(axis.y + joy.y);
    const speed = 4.2;
    if (Math.hypot(mx, mz) > 0.12) {
        moveTarget = null;
        const len = Math.hypot(mx, mz);
        mx /= len; mz /= len;
        const cy = Math.cos(camYaw), sy = Math.sin(camYaw);
        const wx = mx * cy + mz * sy;
        const wz = -mx * sy + mz * cy;
        wizard.position.x += wx * speed * dt;
        wizard.position.z += wz * speed * dt;
        facing = Math.atan2(wx, wz);
    } else if (moveTarget) {
        const dx = moveTarget.x - wizard.position.x;
        const dz = moveTarget.z - wizard.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.12) moveTarget = null;
        else {
            wizard.position.x += (dx / d) * speed * dt;
            wizard.position.z += (dz / d) * speed * dt;
            facing = Math.atan2(dx, dz);
        }
    }
    collide(wizard.position);
    wizard.rotation.y = facing;
    wizard.position.y = Math.sin(t * 6) * 0.015;

    camYaw += ((facing + Math.PI) - camYaw) * Math.min(1, dt * 1.6);
    const camDist = isSmall ? 6.4 : 5.6;
    camera.position.lerp(new THREE.Vector3(
        wizard.position.x + Math.sin(camYaw) * camDist,
        3.5,
        wizard.position.z + Math.cos(camYaw) * camDist
    ), 1 - Math.pow(0.001, dt));
    camera.lookAt(wizard.position.x, 1.15, wizard.position.z);

    let nearest = null, nearestD = 99;
    for (const p of pedestals) {
        const d = Math.hypot(wizard.position.x - p.position.x, wizard.position.z - p.position.z);
        if (d < nearestD) { nearestD = d; nearest = p; }
        if (p.userData.bob) p.userData.bob.position.y = 1.85 + Math.sin(t * 2.2) * 0.08;
    }
    if (nearest && nearestD < 1.7) {
        nearLabel.textContent = nearest.userData.game.name;
        if (armed.id !== nearest.userData.game.id) {
            armed.id = nearest.userData.game.id;
            panel.openGame(nearest.userData.game);
        }
    } else {
        nearLabel.textContent = 'Walk the compass';
        if (nearestD > 2.15) armed.id = null;
    }

    starSky.rotation.y = t * 0.01;
    renderer.render(scene, camera);
});
