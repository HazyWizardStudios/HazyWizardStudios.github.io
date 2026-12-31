/* Shared helpers for the four Wizard's Lair concept demos. */
import * as THREE from 'three';

export const GOLD = 0xCEAB67;
export const GOLD_HI = 0xF1DCA4;
export const CREAM = 0xF6E2CA;
export const INK = 0x0B0D12;
export const isSmall = matchMedia('(max-width: 768px), (pointer: coarse)').matches;
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const GAMES = [
    {
        id: 'spooky',
        name: 'Spooky Investigation',
        status: 'Demo available now',
        pitch: 'A horror RPG that plays like Magic: The Gathering. Gillian is on a quest to save her missing brother. Explore, battle and talk your way toward the truth.',
        page: 'spooky-investigation.html',
        pageLabel: 'See the game',
        demoHref: 'https://hazy-wizard-studios.itch.io/spooky-investigation',
        demoLink: 'itch.spooky',
        demoLabel: 'Play the demo on itch.io',
        accent: 0x4CFF9A,
        glow: 0x1a6b3c
    },
    {
        id: 'guns',
        name: 'Only Guns',
        status: 'Playtest out now',
        pitch: "It's like Only Up, but you have a gun. Shoot targets, solve puzzles and climb high above Granton City, where every shot, jump and decision counts.",
        page: 'only-guns.html',
        pageLabel: 'See Only Guns',
        demoHref: 'https://hazy-wizard-studios.itch.io/only-guns',
        demoLink: 'itch.onlyGuns',
        demoLabel: 'Play the playtest on itch.io',
        accent: 0xE0B15A,
        glow: 0x6a4a18
    },
    {
        id: 'angels',
        name: 'No Angels: Criminal Trespass',
        status: 'In development',
        pitch: 'An open-world crime satire set in Pecos, a parody Texas full of bro-country radio, megachurch money, taco trucks, tamale ladies, slab cars and cops who really want to talk about your truck.',
        page: 'no-angels.html',
        pageLabel: 'See No Angels',
        demoHref: '',
        demoLink: '',
        demoLabel: '',
        accent: 0xC46BFF,
        glow: 0x5a1a7a
    },
    {
        id: 'meridian',
        name: 'Meridian: Proving Grounds',
        status: 'In development · Coming later',
        pitch: 'Fight waves of monsters. Level up. Get better gear. The first game in the Meridian world, and it starts with one rule: prove yourself.',
        page: 'proving-grounds.html',
        pageLabel: 'See Proving Grounds',
        demoHref: '',
        demoLink: '',
        demoLabel: '',
        accent: 0xF0D48A,
        glow: 0x8a6a28
    }
];

export const SITE = {
    arcade: { title: 'Arcade', eyebrow: 'Browser cabinets', text: 'Bite-sized browser games with leaderboards. Wick & Wand and Wisp Catcher are playable now.', href: 'arcade.html', cta: 'Open the Arcade' },
    wiki: { title: 'Wiki', eyebrow: 'Lore + rules', text: 'Crown and Blood rules and Meridian lore, kept by studio officers.', href: 'wiki.html', cta: 'Open the wiki' },
    news: { title: 'News', eyebrow: 'Devlog', text: 'Dispatches from the studio: development updates on the games in the workshop.', href: 'news.html', cta: 'Read the news' },
    radio: { title: 'No Angels Radio', eyebrow: 'Eight stations', text: 'Tejano, corridos, pop country, outlaw country, chopped and screwed, worship rock, indie and 80s synth, playing in your browser.', href: 'no-angels-radio.html', cta: 'Open the radio' }
};

export function gameById(id) {
    return GAMES.find((g) => g.id === id);
}

export function mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
        color,
        metalness: opts.metalness ?? 0.18,
        roughness: opts.roughness ?? 0.62,
        emissive: opts.emissive ?? 0x000000,
        emissiveIntensity: opts.emissiveIntensity ?? 1,
        flatShading: opts.flatShading ?? true,
        transparent: opts.transparent ?? false,
        opacity: opts.opacity ?? 1,
        side: opts.side ?? THREE.FrontSide
    });
}

export function goldMat() {
    return mat(GOLD, { metalness: 0.92, roughness: 0.32, emissive: 0x3a2a10, emissiveIntensity: 0.18 });
}

export function canvasTexture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
}

export function makeStars(count, radius, color = CREAM) {
    const pos = [];
    for (let i = 0; i < count; i++) {
        const v = new THREE.Vector3().randomDirection().multiplyScalar(radius * (0.72 + Math.random() * 0.28));
        pos.push(v.x, v.y, v.z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({
        color, size: isSmall ? 1.4 : 1.7, sizeAttenuation: false, depthWrite: false, fog: false
    }));
}

export function makeWizard(scale = 1) {
    const g = new THREE.Group();
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.95, 7), mat(0x2a3d6e, { roughness: 0.7 }));
    robe.position.y = 0.5;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 10), goldMat());
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.78;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(0xE8C8A0, { roughness: 0.55 }));
    head.position.y = 1.08;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.045, 8), mat(0x243868));
    brim.position.y = 1.18;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 7), mat(0x243868));
    hat.position.y = 1.44;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 5, 10), goldMat());
    band.rotation.x = Math.PI / 2;
    band.position.y = 1.22;
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.25, 5), goldMat());
    staff.position.set(0.32, 0.7, 0.05);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), mat(0xF6E2CA, { emissive: 0xCEAB67, emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.25 }));
    gem.position.set(0.32, 1.36, 0.05);
    g.add(robe, trim, head, brim, hat, band, staff, gem);
    g.scale.setScalar(scale);
    g.userData.bob = robe;
    return g;
}

export function makeBroomWizard() {
    const g = new THREE.Group();
    const rider = makeWizard(0.85);
    rider.rotation.z = -0.18;
    rider.position.set(-0.05, 0.12, 0);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.7, 6), mat(0x6a4a28, { roughness: 0.8 }));
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.05, 0.08, 0);
    const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 6), mat(0xC4A46A, { roughness: 0.85 }));
    bristles.rotation.z = -Math.PI / 2;
    bristles.position.set(-0.95, 0.08, 0);
    g.add(rider, shaft, bristles);
    return g;
}

export function makeRenderer(canvas, stage) {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: !isSmall, powerPreference: 'high-performance' });
    } catch (err) {
        stage.insertAdjacentHTML('beforeend', `<div class="demoFallback"><h2>This demo needs WebGL</h2><p class="dim">Your browser couldn't start 3D graphics.</p><a class="btn btnGold" href="lair-demos/index.html">Back to demos</a></div>`);
        throw err;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.2 : 1.55));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;
    return renderer;
}

export function bindResize(renderer, camera, canvas, onResize) {
    const apply = () => {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false);
        if (camera.isPerspectiveCamera) {
            camera.aspect = w / Math.max(h, 1);
            camera.updateProjectionMatrix();
        }
        if (onResize) onResize(w, h);
    };
    apply();
    window.addEventListener('resize', apply);
    return apply;
}

export function createPanel() {
    const card = document.getElementById('demoCard');
    const eyebrow = document.getElementById('cardEyebrow');
    const title = document.getElementById('cardTitle');
    const text = document.getElementById('cardText');
    const actions = document.getElementById('cardActions');
    const closeBtn = document.getElementById('cardClose');
    let openId = null;

    function hide() {
        card.classList.remove('isOpen');
        openId = null;
    }

    function fillLinks() {
        if (window.HWS && HWS.fillLinks) HWS.fillLinks();
        actions.querySelectorAll('[data-link]').forEach((a) => {
            if (a.getAttribute('href') === '#') {
                a.classList.add('isDisabled');
                a.setAttribute('aria-disabled', 'true');
            }
        });
    }

    function openGame(game) {
        openId = game.id;
        eyebrow.textContent = game.status;
        title.textContent = game.name;
        text.textContent = game.pitch;
        const bits = [`<a class="btn btnGold btnSmall" href="${game.page}">${game.pageLabel}</a>`];
        if (game.demoLink) {
            bits.push(`<a class="btn btnSmall" data-link="${game.demoLink}" href="${game.demoHref}" target="_blank" rel="noopener">${game.demoLabel}</a>`);
        }
        bits.push('<button class="btn btnSmall" type="button" id="cardCloseInner">Close</button>');
        actions.innerHTML = bits.join('');
        card.classList.add('isOpen');
        fillLinks();
        actions.querySelector('#cardCloseInner').addEventListener('click', hide);
    }

    function openSite(item) {
        openId = item.href;
        eyebrow.textContent = item.eyebrow;
        title.textContent = item.title;
        text.textContent = item.text;
        actions.innerHTML = `<a class="btn btnGold btnSmall" href="${item.href}">${item.cta}</a><button class="btn btnSmall" type="button" id="cardCloseInner">Close</button>`;
        card.classList.add('isOpen');
        actions.querySelector('#cardCloseInner').addEventListener('click', hide);
    }

    closeBtn.addEventListener('click', hide);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });

    return {
        openGame,
        openSite,
        hide,
        get openId() { return openId; },
        get isOpen() { return card.classList.contains('isOpen'); }
    };
}

export function hideHintSoon(ms = 5200) {
    const hint = document.getElementById('demoHint');
    if (!hint) return;
    const hide = () => hint.classList.add('isGone');
    const t = setTimeout(hide, ms);
    const once = () => { hide(); clearTimeout(t); window.removeEventListener('pointerdown', once); window.removeEventListener('keydown', once); };
    window.addEventListener('pointerdown', once, { once: true });
    window.addEventListener('keydown', once, { once: true });
}

export function bindKeys() {
    const keys = new Set();
    const down = (e) => {
        keys.add(e.key.toLowerCase());
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
    };
    const up = (e) => keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return {
        keys,
        axis() {
            let x = 0, y = 0;
            if (keys.has('a') || keys.has('arrowleft')) x -= 1;
            if (keys.has('d') || keys.has('arrowright')) x += 1;
            if (keys.has('w') || keys.has('arrowup')) y += 1;
            if (keys.has('s') || keys.has('arrowdown')) y -= 1;
            return { x, y };
        }
    };
}

export function bindJoystick(el) {
    const state = { x: 0, y: 0, active: false };
    if (!el) return state;
    const knob = el.querySelector('.joyKnob');
    const setKnob = (x, y) => {
        knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`;
    };
    const read = (e) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        let x = (e.clientX - cx) / (r.width * 0.42);
        let y = (e.clientY - cy) / (r.height * 0.42);
        const m = Math.hypot(x, y);
        if (m > 1) { x /= m; y /= m; }
        state.x = x; state.y = -y; state.active = true;
        setKnob(x, y);
    };
    const end = () => { state.x = 0; state.y = 0; state.active = false; setKnob(0, 0); };
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); read(e); });
    el.addEventListener('pointermove', (e) => { if (state.active) read(e); });
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    return state;
}

export function bindHoldPad(root) {
    const held = { x: 0, y: 0 };
    if (!root) return held;
    const press = (btn, on) => {
        const dir = btn.dataset.dir;
        if (dir === 'l') held.x = on ? -1 : (held.x < 0 ? 0 : held.x);
        if (dir === 'r') held.x = on ? 1 : (held.x > 0 ? 0 : held.x);
        if (dir === 'u') held.y = on ? 1 : (held.y > 0 ? 0 : held.y);
        if (dir === 'd') held.y = on ? -1 : (held.y < 0 ? 0 : held.y);
    };
    root.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.setPointerCapture(e.pointerId); press(btn, true); });
        btn.addEventListener('pointerup', () => press(btn, false));
        btn.addEventListener('pointercancel', () => press(btn, false));
        btn.addEventListener('pointerleave', () => press(btn, false));
    });
    return held;
}

export function ndcFromEvent(canvas, e) {
    const r = canvas.getBoundingClientRect();
    return new THREE.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
    );
}

export function projectLabel(label, obj, camera, canvas) {
    if (!label || !obj) return;
    const v = obj.getWorldPosition(new THREE.Vector3());
    v.project(camera);
    if (v.z > 1) { label.style.display = 'none'; return; }
    const r = canvas.getBoundingClientRect();
    label.style.display = 'block';
    label.style.left = `${(v.x * 0.5 + 0.5) * r.width}px`;
    label.style.top = `${(-v.y * 0.5 + 0.5) * r.height}px`;
}

export function clockLoop(fn) {
    let last = performance.now();
    let elapsed = 0;
    const tick = (now) => {
        const dt = Math.min(Math.max((now - last) / 1000, 0), 0.1);
        last = now;
        elapsed += dt;
        fn(dt, elapsed);
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

export { THREE };
