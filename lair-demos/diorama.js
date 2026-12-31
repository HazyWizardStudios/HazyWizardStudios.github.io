/* Concept 2 — Floating diorama: isometric island, tap to walk. */
import {
    THREE, GAMES, GOLD, CREAM, isSmall, mat, goldMat, makeStars, makeWizard,
    makeRenderer, bindResize, createPanel, hideHintSoon, ndcFromEvent, clockLoop
} from './shared.js';

const canvas = document.getElementById('demoCanvas');
const stage = document.getElementById('demoStage');
const renderer = makeRenderer(canvas, stage);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070d);

const camera = new THREE.PerspectiveCamera(isSmall ? 42 : 34, 1, 0.1, 120);
camera.position.set(11.5, 13.5, 11.5);
camera.lookAt(0, 0.4, 0);
bindResize(renderer, camera, canvas);

scene.add(new THREE.AmbientLight(0xc5c0b0, 0.7));
const sun = new THREE.DirectionalLight(0xF6E2CA, 1.2);
sun.position.set(6, 12, 4);
scene.add(sun);
scene.add(new THREE.HemisphereLight(0x6a7aa0, 0x2a2418, 0.55));
scene.add(makeStars(900, 55));

const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(6.6, 0), mat(0x4a463e, { roughness: 0.9 }));
rock.scale.set(1.2, 0.42, 1.2);
rock.position.y = -1.55;
scene.add(rock);
const rim = new THREE.Mesh(new THREE.TorusGeometry(6.3, 0.08, 6, 24), goldMat());
rim.rotation.x = Math.PI / 2;
rim.position.y = 0.15;
scene.add(rim);
const under = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.4, 7), mat(0x2c2a28, { roughness: 0.95 }));
under.position.y = -4.3;
under.rotation.x = Math.PI;
scene.add(under);

for (let i = 0; i < 7; i++) {
    const lamp = new THREE.Group();
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 5), goldMat());
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), mat(CREAM, { emissive: 0xffc777, emissiveIntensity: 0.9 }));
    chain.position.y = -0.55;
    bulb.position.y = -1.15;
    lamp.add(chain, bulb);
    const a = (i / 7) * Math.PI * 2;
    lamp.position.set(Math.sin(a) * 5.4, -1.3, Math.cos(a) * 5.4);
    scene.add(lamp);
}

const nodes = {
    hub: { x: 0, z: 0, y: 0.55 },
    spooky: { x: 0, z: -4.3, y: 0.7 },
    guns: { x: -4.3, z: 0, y: 0.7 },
    angels: { x: 0, z: 4.3, y: 0.7 },
    meridian: { x: 4.3, z: 0, y: 0.7 }
};
const links = {
    hub: ['spooky', 'guns', 'angels', 'meridian'],
    spooky: ['hub'], guns: ['hub'], angels: ['hub'], meridian: ['hub']
};

function floorPad(w, d, color) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), mat(color, { roughness: 0.7 }));
    m.position.y = 0.5;
    return m;
}

function wall(w, h, d, color) {
    return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, { roughness: 0.78 }));
}

function makeRoom(id, x, z, theme) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const floor = floorPad(3.3, 3.3, theme.floor);
    floor.userData.node = id;
    g.add(floor);
    const back = wall(3.3, 2.1, 0.12, theme.wall);
    back.position.set(0, 1.55, -1.6);
    const left = wall(0.12, 2.1, 3.3, theme.wall);
    left.position.set(-1.6, 1.55, 0);
    g.add(back, left);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 3.4), goldMat());
    trim.position.y = 0.58;
    g.add(trim);
    g.userData.node = id;
    g.userData.floor = floor;
    scene.add(g);
    return g;
}

const hub = new THREE.Group();
const hubFloor = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.7, 0.16, 10), mat(0x1a1e28, { metalness: 0.25 }));
hubFloor.position.y = 0.5;
hubFloor.userData.node = 'hub';
const hubRing = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.05, 6, 20), goldMat());
hubRing.rotation.x = Math.PI / 2;
hubRing.position.y = 0.6;
hub.add(hubFloor, hubRing);
scene.add(hub);

function bridge(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    const len = Math.hypot(dx, dz) - 2.3;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, Math.max(len, 0.6)), goldMat());
    mesh.position.set((ax + bx) / 2, 0.58, (az + bz) / 2);
    mesh.rotation.y = Math.atan2(dx, dz);
    scene.add(mesh);
}
bridge(0, 0, 0, -4.3);
bridge(0, 0, -4.3, 0);
bridge(0, 0, 0, 4.3);
bridge(0, 0, 4.3, 0);

const rooms = {
    spooky: makeRoom('spooky', 0, -4.3, { floor: 0x24382c, wall: 0x2c4034 }),
    guns: makeRoom('guns', -4.3, 0, { floor: 0x5a4030, wall: 0x6a4c38 }),
    angels: makeRoom('angels', 0, 4.3, { floor: 0x2a2238, wall: 0x342848 }),
    meridian: makeRoom('meridian', 4.3, 0, { floor: 0x5a4c34, wall: 0x6a5a40 })
};

// Spooky lab
{
    const g = rooms.spooky;
    const ghost = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 6), mat(0xb8ffd4, { emissive: 0x4CFF9A, emissiveIntensity: 0.9, transparent: true, opacity: 0.75 }));
    ghost.position.set(0, 1.45, 0);
    const flask = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 6), mat(0x3dff88, { emissive: 0x1a6b3c, emissiveIntensity: 0.6 }));
    flask.position.set(-0.8, 0.85, -0.7);
    g.add(ghost, flask);
    g.userData.bob = ghost;
    const light = new THREE.PointLight(0x4CFF9A, 1.3, 5);
    light.position.set(0, 1.8, 0);
    g.add(light);
}
// Only Guns range
{
    const g = rooms.guns;
    const target = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14), mat(0xF6E2CA));
    target.rotation.z = Math.PI / 2;
    target.position.set(-1.35, 1.45, 0);
    const dummy = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.7, 0.18), mat(0x6a4a28));
    dummy.position.set(0.5, 1.0, 0.4);
    g.add(target, dummy);
    g.userData.bob = target;
}
// No Angels street
{
    const g = rooms.angels;
    for (let i = 0; i < 4; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8 + i * 0.15, 0.4), mat(0x141018, { emissive: 0x5a1a7a, emissiveIntensity: 0.25 }));
        b.position.set(-1.1 + i * 0.7, 1.05, -1.15);
        g.add(b);
        const neon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.04), mat(0xC46BFF, { emissive: 0xC46BFF, emissiveIntensity: 1 }));
        neon.position.set(-1.1 + i * 0.7, 1.45, -0.92);
        g.add(neon);
    }
    const tape = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.07, 0.03), mat(0xf0d24a));
    tape.position.set(0, 0.85, 0.2);
    tape.rotation.z = 0.15;
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.32), mat(0x1a1020, { emissive: 0x401060, emissiveIntensity: 0.3 }));
    car.position.set(0.2, 0.75, 0.55);
    g.add(tape, car);
    g.userData.bob = tape;
    const light = new THREE.PointLight(0xC46BFF, 1.2, 5);
    light.position.set(0, 1.8, 0);
    g.add(light);
}
// Meridian arena
{
    const g = rooms.meridian;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 6, 16), goldMat());
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.62;
    const fighterA = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 5), mat(0x8a6a40));
    fighterA.position.set(-0.35, 0.95, 0.1);
    const fighterB = fighterA.clone();
    fighterB.position.x = 0.35;
    const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), mat(0xF0D48A, { emissive: 0xF0D48A, emissiveIntensity: 0.6 }));
    sunDisc.position.set(1.2, 1.7, -1.45);
    g.add(ring, fighterA, fighterB, sunDisc);
    g.userData.bob = ring;
    const light = new THREE.PointLight(0xF0D48A, 1.1, 5);
    light.position.set(0, 2, 0);
    g.add(light);
}

const wizard = makeWizard(0.58);
wizard.position.set(0, 0.58, 0);
scene.add(wizard);

const clickables = [hubFloor, rooms.spooky.userData.floor, rooms.guns.userData.floor, rooms.angels.userData.floor, rooms.meridian.userData.floor];
const panel = createPanel();
hideHintSoon();
const nearLabel = document.getElementById('nearLabel');
const visitRow = document.getElementById('visitRow');
visitRow.innerHTML = GAMES.map((g) => `<button class="btn" type="button" data-node="${g.id}">${g.name.split(':')[0]}</button>`).join('');

let path = [];
let current = 'hub';
let armed = null;
const raycaster = new THREE.Raycaster();

function goTo(nodeId) {
    if (!nodes[nodeId]) return;
    if (nodeId === current && path.length === 0) {
        arrive(nodeId);
        return;
    }
    if (current === 'hub' || nodeId === 'hub') path = [nodeId];
    else path = ['hub', nodeId];
}

function arrive(nodeId) {
    current = nodeId;
    const game = GAMES.find((g) => g.id === nodeId);
    if (game) {
        nearLabel.textContent = game.name;
        if (armed !== game.id) {
            armed = game.id;
            panel.openGame(game);
        }
    } else {
        nearLabel.textContent = 'Hub';
        armed = null;
    }
}

visitRow.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-node]');
    if (btn) goTo(btn.dataset.node);
});

canvas.addEventListener('pointerdown', (e) => {
    raycaster.setFromCamera(ndcFromEvent(canvas, e), camera);
    const hits = raycaster.intersectObjects(clickables, false);
    if (hits[0] && hits[0].object.userData.node) goTo(hits[0].object.userData.node);
});

clockLoop((dt, t) => {
    if (path.length) {
        const dest = nodes[path[0]];
        const dx = dest.x - wizard.position.x;
        const dz = dest.z - wizard.position.z;
        const d = Math.hypot(dx, dz);
        const speed = 3.4;
        if (d < 0.08) {
            wizard.position.x = dest.x;
            wizard.position.z = dest.z;
            const arrived = path.shift();
            if (!path.length) arrive(arrived);
            else current = arrived;
        } else {
            wizard.position.x += (dx / d) * speed * dt;
            wizard.position.z += (dz / d) * speed * dt;
            wizard.rotation.y = Math.atan2(dx, dz);
        }
    }
    wizard.position.y = 0.58 + Math.sin(t * 7) * 0.02;
    rooms.spooky.userData.bob.position.y = 1.45 + Math.sin(t * 2) * 0.1;
    rooms.meridian.userData.bob.rotation.z = t * 0.4;

    camera.position.x = 11.5 + Math.sin(t * 0.08) * 0.25;
    camera.lookAt(0, 0.5, 0);
    renderer.render(scene, camera);
});
