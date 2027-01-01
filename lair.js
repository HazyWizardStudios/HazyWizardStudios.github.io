/* ==========================================================
   lair.js — The Wizard's Lair
   A seated art deco desk. Hover or tap an object to look
   closer, then open it. Built with three.js r184.
   ========================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';

window.LAIR_BOOT = true;

const canvas = document.getElementById('lairCanvas');
const stage = document.getElementById('lairStage');
const loaderEl = document.getElementById('lairLoader');
const barEl = document.getElementById('lairLoadBar');
const pctEl = document.getElementById('lairLoadPct');
const labelEl = document.getElementById('lairLoadLabel');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const smallScreen = matchMedia('(max-width: 768px)').matches;

const GAMES = [
    { id: 'spooky', name: 'Spooky Investigation', status: 'Demo available now', pitch: 'A horror RPG that plays like Magic: The Gathering. Gillian is on a quest to save her missing brother. Explore, battle and talk your way toward the truth.', page: 'spooky-investigation.html', pageLabel: 'See the game', demoLink: 'itch.spooky', demoHref: 'https://hazy-wizard-studios.itch.io/spooky-investigation', demoLabel: 'Play the demo on itch.io' },
    { id: 'guns', name: 'Only Guns', status: 'Playtest out now', pitch: "It's like Only Up, but you have a gun. Shoot targets, solve puzzles and climb high above Granton City, where every shot, jump and decision counts.", page: 'only-guns.html', pageLabel: 'See Only Guns', demoLink: 'itch.onlyGuns', demoHref: 'https://hazy-wizard-studios.itch.io/only-guns', demoLabel: 'Play the playtest on itch.io' },
    { id: 'angels', name: 'No Angels: Criminal Trespass', status: 'In development', pitch: 'An open-world crime satire set in Pecos, a parody Texas full of bro-country radio, megachurch money, taco trucks, tamale ladies, slab cars and cops who really want to talk about your truck.', page: 'no-angels.html', pageLabel: 'See No Angels' },
    { id: 'meridian', name: 'Meridian: Proving Grounds', status: 'In development · Coming later', pitch: 'Fight waves of monsters. Level up. Get better gear. The first game in the Meridian world, and it starts with one rule: prove yourself.', page: 'proving-grounds.html', pageLabel: 'See Proving Grounds' }
];
const SITE = {
    wiki: { title: 'Tome of Knowledge', eyebrow: 'Lore + rules', text: 'Crown and Blood rules and Meridian lore, kept by studio officers.', href: 'wiki.html', cta: 'Open the wiki' },
    arcade: { title: 'Arcade', eyebrow: 'Browser cabinets', text: 'Bite-sized browser games with leaderboards. Wick & Wand and Wisp Catcher are playable now.', href: 'arcade.html', cta: 'Open the Arcade' },
    radio: { title: 'No Angels Radio', eyebrow: 'Eight stations', text: 'Tejano, corridos, pop country, outlaw country, chopped and screwed, worship rock, indie and 80s synth, playing in your browser.', href: 'no-angels-radio.html', cta: 'Open the radio' },
    news: { title: 'News', eyebrow: 'Devlog', text: 'Dispatches from the studio: development updates on the games in the workshop.', href: 'news.html', cta: 'Read the news' },
    games: { title: 'Games', eyebrow: 'The workshop', text: 'Every Hazy Wizard Studios project, from the games in development to the experiments in the vault.', href: 'games.html', cta: 'See the games' }
};

function setProgress(ratio, text) {
    const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
    barEl.style.width = pct + '%';
    pctEl.textContent = pct + '%';
    if (text) labelEl.textContent = text;
}

function showFallback() {
    document.getElementById('lairFallback').hidden = false;
    loaderEl.classList.add('isGone');
}

let renderer;
try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, powerPreference: 'high-performance', alpha: false });
} catch (err) {
    showFallback();
    throw err;
}

const gl = renderer.getContext();
const dbg = gl.getExtension('WEBGL_debug_renderer_info');
const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
const weakGpu = /llvmpipe|intel.+hd graphics [1-4]|mali-4|adreno \(tm\) [1-3]/i.test(gpuName);
const lowTier = coarse || smallScreen || weakGpu || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowTier ? 1.15 : 1.6));
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = !lowTier;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x0B0D12, 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0B0D12);
scene.fog = new THREE.FogExp2(0x0B0D12, 0.045);

const camera = new THREE.PerspectiveCamera(lowTier ? 58 : 46, 1, 0.05, 30);
const HOME = { pos: new THREE.Vector3(0.02, 1.42, 1.72), look: new THREE.Vector3(0.0, 1.02, -0.15) };
camera.position.copy(HOME.pos);
camera.lookAt(HOME.look);

function resize() {
    const w = canvas.clientWidth || stage.clientWidth;
    const h = canvas.clientHeight || stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    if (composer) composer.setSize(w, h);
}
window.addEventListener('resize', resize);

const manager = new THREE.LoadingManager();
manager.onProgress = (_url, loaded, total) => setProgress(0.08 + 0.72 * (loaded / Math.max(total, 1)), 'Gathering the desk');
manager.onError = (url) => window.lairFail('Could not load ' + url);

const ktx2 = new KTX2Loader(manager).setTranscoderPath('./vendor/three/addons/libs/basis/').detectSupport(renderer);
const gltfLoader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx2);
const hdrLoader = new HDRLoader(manager);

function loadKTX(path, color) {
    return new Promise((resolve, reject) => {
        ktx2.load(path, (tex) => {
            tex.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
            tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
            tex.anisotropy = lowTier ? 2 : 8;
            resolve(tex);
        }, undefined, reject);
    });
}
function loadGLB(path) {
    return new Promise((resolve, reject) => gltfLoader.load(path, resolve, undefined, reject));
}
const texLoader = new THREE.TextureLoader(manager);
function loadTex(path) {
    return new Promise((resolve, reject) => {
        texLoader.load(path, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = lowTier ? 2 : 8;
            resolve(tex);
        }, undefined, reject);
    });
}
function loadHDR(path) {
    return new Promise((resolve, reject) => hdrLoader.load(path, resolve, undefined, reject));
}

function canvasTex(draw, w = 256, h = 256) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
}

function glyphTexture(kind) {
    return canvasTex((ctx, w, h) => {
        ctx.fillStyle = '#10141c';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#CEAB67';
        ctx.lineWidth = 6;
        ctx.strokeRect(16, 16, w - 32, h - 32);
        ctx.fillStyle = '#F6E2CA';
        ctx.strokeStyle = '#F1DCA4';
        if (kind === 'spooky') {
            ctx.fillStyle = '#7dffb0';
            ctx.beginPath(); ctx.arc(w / 2, h / 2 + 8, 46, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#10141c';
            ctx.beginPath(); ctx.arc(w / 2 - 14, h / 2, 6, 0, 7); ctx.arc(w / 2 + 14, h / 2, 6, 0, 7); ctx.fill();
        } else if (kind === 'guns') {
            ctx.beginPath(); ctx.arc(w / 2, h / 2, 52, 0, 7); ctx.stroke();
            ctx.beginPath(); ctx.arc(w / 2, h / 2, 28, 0, 7); ctx.stroke();
            ctx.fillStyle = '#b33a2a';
            ctx.beginPath(); ctx.arc(w / 2, h / 2, 10, 0, 7); ctx.fill();
        } else if (kind === 'angels') {
            ctx.fillStyle = '#C46BFF';
            ctx.fillRect(48, h / 2 - 16, w - 96, 32);
            ctx.fillStyle = '#f0d24a';
            ctx.fillRect(40, h / 2 + 28, w - 80, 10);
        } else {
            ctx.fillStyle = '#F0D48A';
            ctx.beginPath(); ctx.moveTo(w / 2, 48); ctx.lineTo(w / 2 + 54, h - 52); ctx.lineTo(w / 2 - 54, h - 52); ctx.closePath(); ctx.fill();
        }
    });
}

function arcadeTexture() {
    return canvasTex((ctx, w, h) => {
        ctx.fillStyle = '#071018';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#6FA7B2';
        for (let i = 0; i < 18; i++) ctx.fillRect(18, 16 + i * 12, 40 + ((i * 37) % 160), 6);
        ctx.fillStyle = '#F6E2CA';
        ctx.font = '28px sans-serif';
        ctx.fillText('WISP', 28, h - 28);
    }, 256, 192);
}

const GradeShader = {
    uniforms: {
        tDiffuse: { value: null },
        time: { value: 0 },
        grain: { value: lowTier ? 0.025 : 0.045 },
        vignette: { value: 0.42 }
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
        uniform sampler2D tDiffuse; uniform float time; uniform float grain; uniform float vignette; varying vec2 vUv;
        void main(){
            vec4 c = texture2D(tDiffuse, vUv);
            c.rgb = mix(c.rgb, c.rgb * vec3(1.04, 0.98, 0.90), 0.35);
            float d = distance(vUv, vec2(0.5));
            c.rgb *= 1.0 - vignette * smoothstep(0.35, 0.85, d);
            float n = fract(sin(dot(vUv * vec2(120.0, 80.0) + time, vec2(12.9898, 78.233))) * 43758.5453);
            c.rgb += (n - 0.5) * grain;
            gl_FragColor = c;
        }`
};

let composer = null;
let bokeh = null;
let gradePass = null;

function buildComposer() {
    if (lowTier) return;
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    try {
        const gtao = new GTAOPass(scene, camera, canvas.clientWidth, canvas.clientHeight);
        gtao.output = GTAOPass.OUTPUT.Default;
        composer.addPass(gtao);
    } catch (err) {
        console.warn('GTAO unavailable', err);
    }
    const bloom = new UnrealBloomPass(new THREE.Vector2(canvas.clientWidth, canvas.clientHeight), 0.28, 0.55, 0.82);
    composer.addPass(bloom);
    if (!reduceMotion) {
        bokeh = new BokehPass(scene, camera, { focus: 1.6, aperture: 0.00012, maxblur: 0.008 });
        composer.addPass(bokeh);
    }
    composer.addPass(new OutputPass());
    gradePass = new ShaderPass(GradeShader);
    composer.addPass(gradePass);
}

const hotspots = [];
function markHot(object, data) {
    object.traverse((child) => {
        if (!child.isMesh) return;
        child.userData.hot = data;
        if (child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            const cloned = mats.map((mat) => mat.clone());
            child.material = Array.isArray(child.material) ? cloned : cloned[0];
            const lead = cloned[0];
            child.userData.baseEmissive = lead.emissive ? lead.emissive.clone() : new THREE.Color(0x000000);
            child.userData.baseIntensity = lead.emissiveIntensity || 0;
        }
    });
    object.userData.hot = data;
    hotspots.push(object);
}
function setHighlight(object, on) {
    if (!object) return;
    object.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((mat) => {
            if (!mat.emissive) return;
            if (mat.map || mat.transmission) {
                mat.emissive.copy(child.userData.baseEmissive);
                mat.emissiveIntensity = child.userData.baseIntensity;
                return;
            }
            mat.emissive.copy(on ? new THREE.Color(0xCEAB67) : child.userData.baseEmissive);
            mat.emissiveIntensity = on ? Math.max(0.7, child.userData.baseIntensity) : child.userData.baseIntensity;
        });
    });
}

function applyMaps(root, maps) {
    root.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const mat = obj.material;
        const name = mat.name || '';
        mat.envMapIntensity = 0.85;
        if (name === 'Wood' || name === 'PanelWood') {
            const set = name === 'Wood' ? maps.wood : maps.panel;
            mat.map = set.diff; mat.normalMap = set.nor; mat.roughnessMap = set.rough; mat.aoMap = set.ao;
            mat.roughness = 1; mat.metalness = 0.04;
            obj.geometry.setAttribute('uv2', obj.geometry.attributes.uv);
        } else if (name === 'Leather' || name === 'BookLeather') {
            mat.map = maps.leather.diff; mat.normalMap = maps.leather.nor; mat.roughnessMap = maps.leather.rough;
            mat.color = new THREE.Color(0x6a4630);
        } else if (name === 'Gold') {
            mat.map = maps.metal.diff; mat.normalMap = maps.metal.nor; mat.roughnessMap = maps.metal.rough;
            mat.color = new THREE.Color(0xCEAB67); mat.metalness = 1; mat.roughness = 0.38;
        } else if (name === 'DeskVelvet') {
            mat.color = new THREE.Color(0x0c1018); mat.roughness = 0.62; mat.metalness = 0.04;
            mat.normalMap = maps.velvet.nor;
        }
        mat.needsUpdate = true;
        obj.castShadow = !lowTier;
        obj.receiveShadow = !lowTier;
    });
}

function makeCrystal(position) {
    const group = new THREE.Group();
    group.position.copy(position);
    const glass = new THREE.Mesh(
        new THREE.SphereGeometry(0.20, lowTier ? 24 : 48, lowTier ? 16 : 32),
        new THREE.MeshPhysicalMaterial({
            color: 0xd7e4f2, metalness: 0, roughness: 0.04,             transmission: lowTier ? 0 : 0.92, thickness: 0.35, ior: 1.52, transparent: true,
            opacity: lowTier ? 0.42 : 1, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0.04,
            attenuationColor: new THREE.Color(0xf4f7fb), attenuationDistance: 1.4
        })
    );
    const headlineTex = canvasTex((ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(246,226,202,0.98)';
        ctx.font = 'bold 26px Georgia';
        ctx.textAlign = 'center';
        ['A new home, fit for a wizard', 'Only Guns internal demo', 'Crown and Blood rules update'].forEach((line, i) => {
            ctx.fillText(line, w / 2, 78 + i * 52);
        });
    }, 512, 256);
    headlineTex.wrapS = THREE.RepeatWrapping;
    const inner = new THREE.Mesh(
        new THREE.SphereGeometry(0.145, 24, 16),
        new THREE.ShaderMaterial({
            transparent: true, depthWrite: false,
            uniforms: { time: { value: 0 } },
            vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
            fragmentShader: `
                uniform float time; varying vec3 vP;
                float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
                void main(){
                    vec3 p = normalize(vP);
                    float stars = step(0.992, hash(floor(p * 28.0 + time * 0.15)));
                    float swirl = 0.5 + 0.5 * sin(p.x * 8.0 + p.y * 5.0 + time);
                    vec3 col = mix(vec3(0.15,0.18,0.28), vec3(0.85,0.72,0.42), swirl * 0.35) + stars;
                    gl_FragColor = vec4(col, 0.28);
                }`
        })
    );
    const headlines = new THREE.Sprite(new THREE.SpriteMaterial({
        map: headlineTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false
    }));
    headlines.scale.set(0.34, 0.17, 1);
    headlines.position.y = 0.045;
    headlines.renderOrder = 8;
    group.add(glass, inner, headlines);
    group.userData.inner = inner;
    group.userData.headlines = headlines;
    group.userData.glass = glass;
    scene.add(group);
    return group;
}

function makeDust() {
    const count = lowTier ? 80 : 220;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 1.6;
        pos[i * 3 + 1] = 0.9 + Math.random() * 1.3;
        pos[i * 3 + 2] = (Math.random() - 0.4) * 1.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xF6E2CA, size: 0.006, transparent: true, opacity: 0.35, depthWrite: false, sizeAttenuation: true }));
    scene.add(points);
    return points;
}

const card = document.getElementById('lairCard');
const actions = document.getElementById('cardActions');
function hideCard() { card.classList.remove('isOpen'); }
function fillDemoLinks() {
    if (window.HWS && HWS.fillLinks) HWS.fillLinks();
}
function openGame(game) {
    document.getElementById('cardEyebrow').textContent = game.status;
    document.getElementById('cardTitle').textContent = game.name;
    document.getElementById('cardText').textContent = game.pitch;
    const bits = [`<a class="btn btnGold btnSmall" href="${game.page}">${game.pageLabel}</a>`];
    if (game.demoLink) bits.push(`<a class="btn btnSmall" data-link="${game.demoLink}" href="${game.demoHref}" target="_blank" rel="noopener">${game.demoLabel}</a>`);
    bits.push('<button class="btn btnSmall" type="button" id="cardCloseInner">Close</button>');
    actions.innerHTML = bits.join('');
    card.classList.add('isOpen');
    fillDemoLinks();
    document.getElementById('cardCloseInner').onclick = hideCard;
}
function openSite(item) {
    document.getElementById('cardEyebrow').textContent = item.eyebrow;
    document.getElementById('cardTitle').textContent = item.title;
    document.getElementById('cardText').textContent = item.text;
    actions.innerHTML = `<a class="btn btnGold btnSmall" href="${item.href}">${item.cta}</a><button class="btn btnSmall" type="button" id="cardCloseInner">Close</button>`;
    card.classList.add('isOpen');
    document.getElementById('cardCloseInner').onclick = hideCard;
}
document.getElementById('cardClose').onclick = hideCard;

const label = document.getElementById('lairLabel');
const hint = document.getElementById('lairHint');
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hover = null;
let focused = null;
let crystalBall = null;
const camPos = HOME.pos.clone();
const camLook = HOME.look.clone();
let wantPos = HOME.pos.clone();
let wantLook = HOME.look.clone();

function ndc(e) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
}
function pick(e) {
    ndc(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hotspots, true);
    for (const hit of hits) {
        let o = hit.object;
        while (o && !hotspots.includes(o)) o = o.parent;
        if (o) return o;
    }
    return null;
}
function focusOn(obj) {
    focused = obj;
    if (!obj) {
        wantPos.copy(HOME.pos);
        wantLook.copy(HOME.look);
        return;
    }
    const data = obj.userData.hot;
    wantPos.copy(data.focus);
    wantLook.copy(data.look);
}
function activate(obj) {
    const data = obj.userData.hot;
    if (data.kind === 'game') openGame(GAMES.find((g) => g.id === data.id));
    else openSite(SITE[data.id]);
}
function showLabel(obj) {
    if (!obj) { label.style.display = 'none'; return; }
    const p = obj.getWorldPosition(new THREE.Vector3());
    p.project(camera);
    const r = canvas.getBoundingClientRect();
    label.style.display = 'block';
    label.textContent = obj.userData.hot.label;
    label.style.left = ((p.x * 0.5 + 0.5) * r.width) + 'px';
    label.style.top = ((-p.y * 0.5 + 0.5) * r.height) + 'px';
}

canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const next = pick(e);
    if (hover !== next) {
        setHighlight(hover, false);
        setHighlight(next, true);
        if (crystalBall && crystalBall.userData.headlines) {
            crystalBall.userData.headlines.material.opacity = next === crystalBall ? 0.96 : 0;
            const glassMat = crystalBall.userData.glass && crystalBall.userData.glass.material;
            if (glassMat && glassMat.transmission !== undefined) glassMat.transmission = next === crystalBall ? 0.72 : (lowTier ? 0 : 0.92);
        }
        hover = next;
    }
    canvas.classList.toggle('isHot', !!hover);
    showLabel(hover);
    if (hover && !reduceMotion) focusOn(hover);
    else if (!hover && !focused) focusOn(null);
});
canvas.addEventListener('pointerdown', (e) => {
    hint.classList.add('isGone');
    const obj = pick(e);
    if (!obj) { focused = null; focusOn(null); hideCard(); label.style.display = 'none'; return; }
    if (focused === obj || (focused && focused.userData.hot.label === obj.userData.hot.label)) activate(obj);
    else { focused = obj; focusOn(obj); showLabel(obj); }
});
document.getElementById('sitBack').onclick = () => { focused = null; focusOn(null); hideCard(); };

async function start() {
    setProgress(0.04, 'Lighting the desk');
    resize();
    renderer.render(scene, camera);

    const [hdr, deskGltf, polishGltf, lampGltf, tomeGltf, arcadeGltf, booksGltf, quillGltf, scrollGltf, woodDiff, woodNor, woodRough, woodAo, panelDiff, panelNor, panelRough, panelAo, leatherDiff, leatherNor, leatherRough, metalDiff, metalNor, metalRough, velvetNor, spookyFront, spookySpine, gunsFront, gunsSpine, angelsFront, angelsSpine, meridianFront, meridianSpine] = await Promise.all([
        loadHDR('lair/wooden_lounge_1k.hdr'),
        loadGLB('lair/models/desk.glb'),
        loadGLB('lair/models/polish_props.glb'),
        loadGLB('lair/models/vintage_oil_lamp.glb'),
        loadGLB('lair/models/tome_of_knowledge.glb'),
        loadGLB('lair/models/arcade_cabinet.glb'),
        loadGLB('lair/models/desk_books.glb'),
        loadGLB('lair/models/quill_inkwell.glb'),
        loadGLB('lair/models/parchment_scroll.glb'),
        loadKTX('lair/tex/dark_wood_diff.ktx2', true),
        loadKTX('lair/tex/dark_wood_nor.ktx2', false),
        loadKTX('lair/tex/dark_wood_rough.ktx2', false),
        loadKTX('lair/tex/dark_wood_ao.ktx2', false),
        loadKTX('lair/tex/dark_paneled_wood_diff.ktx2', true),
        loadKTX('lair/tex/dark_paneled_wood_nor.ktx2', false),
        loadKTX('lair/tex/dark_paneled_wood_rough.ktx2', false),
        loadKTX('lair/tex/dark_paneled_wood_ao.ktx2', false),
        loadKTX('lair/tex/fabric_leather_02_diff.ktx2', true),
        loadKTX('lair/tex/fabric_leather_02_nor.ktx2', false),
        loadKTX('lair/tex/fabric_leather_02_rough.ktx2', false),
        loadKTX('lair/tex/metal_plate_02_diff.ktx2', true),
        loadKTX('lair/tex/metal_plate_02_nor.ktx2', false),
        loadKTX('lair/tex/metal_plate_02_rough.ktx2', false),
        loadKTX('lair/tex/velour_velvet_nor.ktx2', false),
        loadTex('lair/boxes/spooky-front.jpg'),
        loadTex('lair/boxes/spooky-spine.jpg'),
        loadTex('lair/boxes/guns-front.jpg'),
        loadTex('lair/boxes/guns-spine.jpg'),
        loadTex('lair/boxes/angels-front.jpg'),
        loadTex('lair/boxes/angels-spine.jpg'),
        loadTex('lair/boxes/meridian-front.jpg'),
        loadTex('lair/boxes/meridian-spine.jpg')
    ]);

    setProgress(0.86, 'Setting the room');
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromEquirectangular(hdr).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    hdr.dispose();
    pmrem.dispose();

    const maps = {
        wood: { diff: woodDiff, nor: woodNor, rough: woodRough, ao: woodAo },
        panel: { diff: panelDiff, nor: panelNor, rough: panelRough, ao: panelAo },
        leather: { diff: leatherDiff, nor: leatherNor, rough: leatherRough },
        metal: { diff: metalDiff, nor: metalNor, rough: metalRough },
        velvet: { nor: velvetNor }
    };

    const desk = deskGltf.scene;
    scene.add(desk);
    applyMaps(desk, maps);

    const byName = (name) => desk.getObjectByName(name);
    const stand = byName('CrystalStand');
    const standPos = stand ? stand.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 0.9, 0);
    const crystal = makeCrystal(standPos.clone().add(new THREE.Vector3(0, 0.24, 0)));
    crystalBall = crystal;

    const panelMap = {
        PanelSpooky: 'spooky', PanelGuns: 'guns', PanelAngels: 'angels', PanelMeridian: 'meridian'
    };
    Object.entries(panelMap).forEach(([meshName, id]) => {
        const mesh = byName(meshName);
        if (!mesh) return;
        mesh.material = mesh.material.clone();
        mesh.material.map = glyphTexture(id);
        mesh.material.emissive = new THREE.Color(0xffffff);
        mesh.material.emissiveMap = mesh.material.map;
        mesh.material.emissiveIntensity = 0.55;
        mesh.material.needsUpdate = true;
    });
    desk.traverse((obj) => {
        if (/^(Spellbook|SpellPage|Arcade|BookStack)/.test(obj.name)) obj.visible = false;
    });

    const polish = polishGltf.scene;
    polish.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const mat = obj.material;
        if (mat.name === 'TomeLeather') {
            mat.map = maps.leather.diff; mat.normalMap = maps.leather.nor; mat.roughnessMap = maps.leather.rough;
            mat.color = new THREE.Color(0x8a5538); mat.roughness = 0.62; mat.metalness = 0.04;
        } else if (mat.name === 'TomeBrass') {
            mat.map = maps.metal.diff; mat.normalMap = maps.metal.nor; mat.roughnessMap = maps.metal.rough;
            mat.color = new THREE.Color(0xCEAB67); mat.metalness = 1; mat.roughness = 0.32;
        }
        mat.envMapIntensity = 0.9;
        mat.needsUpdate = true;
        obj.castShadow = !lowTier;
        obj.receiveShadow = !lowTier;
    });
    scene.add(polish);

    const attract = document.createElement('canvas');
    attract.width = 256; attract.height = 192;
    const attractCtx = attract.getContext('2d');
    const attractTex = new THREE.CanvasTexture(attract);
    attractTex.colorSpace = THREE.SRGBColorSpace;
    function drawAttract(t) {
        const ctx = attractCtx;
        ctx.fillStyle = '#12343c';
        ctx.fillRect(0, 0, 256, 192);
        ctx.fillStyle = '#9fe7ef';
        for (let i = 0; i < 8; i++) {
            const y = 22 + i * 14;
            ctx.fillRect(18, y, 70 + ((i * 29 + Math.floor(t * 20)) % 120), 7);
        }
        ctx.fillStyle = '#F6E2CA';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(Math.floor(t * 2) % 2 ? 'INSERT COIN' : 'WISP CATCHER', 22, 168);
        attractTex.needsUpdate = true;
    }
    drawAttract(0);
    ['TomeOfKnowledge', 'ArcadeCabinet', 'OldBookStack', 'QuillInk', 'WaxScroll'].forEach((name) => {
        const obj = polish.getObjectByName(name);
        if (obj) obj.visible = false;
    });

    const lamp = lampGltf.scene;
    lamp.scale.setScalar(0.18);
    lamp.position.set(-1.15, 0.81, -0.42);
    scene.add(lamp);
    const deskTop = byName('DeskTop');
    const deskPos = deskTop ? deskTop.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 0.8, 0);
    HOME.look.set(deskPos.x + (smallScreen ? 0.22 : 0), deskPos.y + 0.28, deskPos.z - 0.15);
    HOME.pos.set(deskPos.x + (smallScreen ? 0.16 : 0.02), deskPos.y + (smallScreen ? 0.96 : 0.58), deskPos.z - (smallScreen ? 3.55 : 1.72));
    if (smallScreen) camera.fov = 68;
    camPos.copy(HOME.pos); camLook.copy(HOME.look);
    wantPos.copy(HOME.pos); wantLook.copy(HOME.look);
    camera.position.copy(HOME.pos);
    camera.lookAt(HOME.look);

    function focusFor(obj, dist) {
        const look = obj.getWorldPosition(new THREE.Vector3());
        const focus = HOME.pos.clone().lerp(look, 0.28);
        focus.y += 0.04;
        const aim = HOME.look.clone().lerp(look, 0.42);
        return { look: aim, focus };
    }
    const place = (name, x, y, z, rotY = 0) => {
        const obj = polish.getObjectByName(name);
        if (!obj) return null;
        obj.position.set(deskPos.x + x, deskPos.y + y, deskPos.z + z);
        obj.rotation.y = rotY;
        return obj;
    };
    const deskSurface = deskPos.y + 0.032;
    const tome = tomeGltf.scene;
    tome.position.set(deskPos.x + 0.40, deskSurface, deskPos.z - 0.34);
    tome.rotation.y = 1.22;
    tome.scale.setScalar(1.12);
    scene.add(tome);
    const cabinet = arcadeGltf.scene;
    cabinet.position.set(deskPos.x + 0.96, deskSurface, deskPos.z + 0.18);
    cabinet.rotation.y = Math.PI;
    cabinet.scale.setScalar(0.92);
    scene.add(cabinet);
    const cabScreen = cabinet.getObjectByName('CabScreen');
    if (cabScreen) {
        cabScreen.material = new THREE.MeshBasicMaterial({
            map: attractTex,
            side: THREE.DoubleSide,
            toneMapped: false
        });
    }
    cabinet.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        if (obj.name !== 'CabSideL' && obj.name !== 'CabSideR' && obj.name !== 'CabDeckArt') return;
        obj.material = obj.material.clone();
        obj.material.emissive = new THREE.Color(0xffffff);
        obj.material.emissiveMap = obj.material.map || null;
        obj.material.emissiveIntensity = obj.name === 'CabDeckArt' ? 0.35 : 0.55;
    });
    const books = booksGltf.scene;
    const leftBooks = books.getObjectByName('BookStackLeft');
    const rightBooks = books.getObjectByName('BookStackRight');
    if (leftBooks) {
        leftBooks.position.set(deskPos.x - 0.38, deskSurface, deskPos.z - 0.22);
        leftBooks.rotation.y = -0.35;
        leftBooks.scale.setScalar(0.78);
        scene.add(leftBooks);
    }
    if (rightBooks) {
        rightBooks.position.set(deskPos.x + 0.42, deskSurface, deskPos.z + 0.30);
        rightBooks.rotation.y = 0.25;
        rightBooks.scale.setScalar(0.68);
        rightBooks.children.forEach((child) => { child.position.x -= 0.6; });
        scene.add(rightBooks);
    }
    [tome, cabinet, leftBooks, rightBooks].forEach((root) => {
        if (!root) return;
        root.traverse((obj) => {
            if (!obj.isMesh) return;
            obj.castShadow = !lowTier;
            obj.receiveShadow = !lowTier;
        });
    });
    place('Armillary', -0.48, 0.03, 0.02);
    place('Hourglass', -0.22, 0.03, 0.34);
    place('Telescope', -0.64, 0.03, 0.30, 1.15);
    place('Skull', -0.72, 0.03, -0.28);
    place('DripCandle', -0.62, 0.03, -0.16);
    const quill = quillGltf.scene;
    quill.position.set(deskPos.x - 0.16, deskSurface, deskPos.z - 0.46);
    quill.rotation.y = 0.18;
    quill.scale.setScalar(1.42);
    scene.add(quill);
    const scroll = scrollGltf.scene;
    scroll.position.set(deskPos.x + 1.00, deskSurface + 0.002, deskPos.z - 0.22);
    scroll.rotation.y = Math.PI + 0.18;
    scroll.scale.setScalar(1.10);
    scene.add(scroll);
    [quill, scroll].forEach((root) => {
        root.traverse((obj) => {
            if (!obj.isMesh) return;
            obj.castShadow = !lowTier;
            obj.receiveShadow = !lowTier;
            if (obj.name === 'QuillVane' && obj.material) {
                obj.material.transparent = true;
                obj.material.alphaTest = 0.22;
                obj.material.depthWrite = true;
                obj.material.side = THREE.DoubleSide;
                obj.material.color = new THREE.Color(0xf0e2c8);
                obj.material.roughness = 0.62;
            } else if (obj.material && obj.material.transparent) {
                obj.material.depthWrite = false;
            }
        });
    });
    ['Armillary', 'Hourglass', 'Telescope', 'Skull', 'DripCandle'].forEach((name) => {
        const obj = polish.getObjectByName(name);
        if (obj) obj.scale.setScalar(1.7);
    });
    const shelfShift = 0.175;
    ['PotionShelf', 'Potion0', 'Potion1', 'Potion2', 'PotionNeck0', 'PotionNeck1', 'PotionNeck2'].forEach((name) => {
        const obj = byName(name);
        if (obj) obj.position.z += shelfShift;
    });
    const hourGlass = polish.getObjectByName('HourGlass');
    if (hourGlass) {
        hourGlass.material = hourGlass.material.clone();
        hourGlass.material.color = new THREE.Color(0xd7e4f2);
        hourGlass.material.emissive = new THREE.Color(0x000000);
        hourGlass.material.transparent = true;
        hourGlass.material.opacity = 0.35;
        hourGlass.material.roughness = 0.08;
    }
    const vials = polish.getObjectByName('GlowVial0');
    if (vials) {
        polish.getObjectByName('GlowVial0').position.set(deskPos.x + 0.30, deskSurface + 0.035, deskPos.z + 0.40);
        polish.getObjectByName('GlowVial1').position.set(deskPos.x + 0.36, deskSurface + 0.035, deskPos.z + 0.44);
        polish.getObjectByName('GlowVial2').position.set(deskPos.x + 0.42, deskSurface + 0.035, deskPos.z + 0.39);
    }
    const gem = polish.getObjectByName('DeskGem');
    if (gem) gem.position.set(deskPos.x + 0.02, deskSurface, deskPos.z - 0.34);
    const relic = byName('Relic1');
    if (relic) relic.position.set(deskPos.x + 0.74, deskSurface + 0.02, deskPos.z - 0.14);

    ['DecoFrame', 'DecoFan', 'Papers', 'Paper1', 'Paper2', 'PanelSpooky', 'PanelGuns', 'PanelAngels', 'PanelMeridian', 'PanelSpookyRim', 'PanelGunsRim', 'PanelAngelsRim', 'PanelMeridianRim'].forEach((name) => {
        const obj = byName(name);
        if (obj) obj.visible = false;
    });

    const shelfWood = new THREE.MeshStandardMaterial({
        map: maps.wood.diff, normalMap: maps.wood.nor, roughnessMap: maps.wood.rough,
        roughness: 1, metalness: 0.04
    });
    const shelfBrass = new THREE.MeshStandardMaterial({
        map: maps.metal.diff, normalMap: maps.metal.nor, roughnessMap: maps.metal.rough,
        color: 0xCEAB67, metalness: 1, roughness: 0.34
    });
    const gameShelf = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.04, 0.15), shelfWood);
    board.position.set(-0.04, 1.42, 1.725);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.045, 0.018), shelfBrass);
    lip.position.set(-0.04, 1.42, 1.642);
    gameShelf.add(board, lip);
    [-0.66, 0.58].forEach((x) => {
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.14, 0.12), shelfBrass);
        bracket.position.set(x, 1.33, 1.74);
        gameShelf.add(bracket);
    });
    const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.08, 0.014),
        new THREE.MeshStandardMaterial({
            map: canvasTex((ctx, w, h) => {
                ctx.fillStyle = '#2a2114';
                ctx.fillRect(0, 0, w, h);
                ctx.strokeStyle = '#CEAB67';
                ctx.lineWidth = 6;
                ctx.strokeRect(8, 8, w - 16, h - 16);
                ctx.fillStyle = '#F6E2CA';
                ctx.font = 'bold 28px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('ALL GAMES', w / 2, h / 2 + 10);
            }, 256, 64),
            metalness: 0.55,
            roughness: 0.38,
            color: 0xCEAB67
        })
    );
    plaque.position.set(-0.04, 1.345, 1.628);
    gameShelf.add(plaque);
    gameShelf.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = !lowTier;
        obj.receiveShadow = !lowTier;
    });
    scene.add(gameShelf);

    const wallShelf = (x, y, zBack, width) => {
        const group = new THREE.Group();
        const depth = 0.16;
        const boardMesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.032, depth), shelfWood);
        boardMesh.position.set(x, y, zBack - depth * 0.5);
        const lipMesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.028, 0.016), shelfBrass);
        lipMesh.position.set(x, y, zBack - depth + 0.004);
        group.add(boardMesh, lipMesh);
        [-width * 0.38, width * 0.38].forEach((dx) => {
            const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.12, 0.11), shelfBrass);
            bracket.position.set(x + dx, y - 0.07, zBack - 0.055);
            group.add(bracket);
        });
        group.traverse((obj) => {
            if (!obj.isMesh) return;
            obj.castShadow = !lowTier;
            obj.receiveShadow = !lowTier;
        });
        scene.add(group);
        return y + 0.016;
    };
    const wallFront = 1.805;
    [-0.10, 0.10].forEach((dx) => {
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.12, 0.11), shelfBrass);
        bracket.position.set(1.18 + dx, 1.08, wallFront - 0.055);
        bracket.castShadow = !lowTier;
        scene.add(bracket);
    });
    const rightShelfY = wallShelf(-1.28, 1.15, wallFront, 0.62);
    ['Potion0', 'Potion1', 'Potion2'].forEach((name, i) => {
        const src = byName(name);
        if (!src) return;
        const copy = src.clone();
        copy.position.set(-1.46 + i * 0.12, rightShelfY + 0.10, wallFront - 0.08);
        scene.add(copy);
        const neck = byName(`PotionNeck${i}`);
        if (!neck) return;
        const neckCopy = neck.clone();
        neckCopy.position.set(-1.46 + i * 0.12, rightShelfY + 0.20, wallFront - 0.08);
        scene.add(neckCopy);
    });
    const rightSkull = polish.getObjectByName('Skull')?.clone();
    if (rightSkull) {
        rightSkull.position.set(-1.08, rightShelfY + 0.02, wallFront - 0.08);
        rightSkull.rotation.y = 0.4;
        rightSkull.scale.setScalar(1.05);
        scene.add(rightSkull);
    }
    if (rightBooks) {
        const shelfBooks = rightBooks.clone();
        shelfBooks.position.set(-1.30, rightShelfY + 0.01, wallFront - 0.08);
        shelfBooks.rotation.y = 0.2;
        shelfBooks.scale.setScalar(0.70);
        scene.add(shelfBooks);
    }
    const rightShelfLight = new THREE.PointLight(0xffd2a0, lowTier ? 0.55 : 1.05, 1.8, 2);
    rightShelfLight.position.set(-1.28, 1.38, 1.48);
    scene.add(rightShelfLight);

    const boxArt = {
        spooky: [spookyFront, spookySpine],
        guns: [gunsFront, gunsSpine],
        angels: [angelsFront, angelsSpine],
        meridian: [meridianFront, meridianSpine]
    };
    const boxes = [];
    GAMES.forEach((game, i) => {
        const [frontSrc, spineSrc] = boxArt[game.id];
        const front = frontSrc.clone();
        const spine = spineSrc.clone();
        const edge = new THREE.MeshStandardMaterial({ color: 0x1a140e, roughness: 0.7 });
        const mats = [
            new THREE.MeshStandardMaterial({ map: spine, roughness: 0.65 }),
            edge,
            edge, edge,
            edge,
            new THREE.MeshStandardMaterial({ map: front, roughness: 0.55 })
        ];
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.43, 0.04), mats);
        box.position.set(0.44 - i * 0.32, 1.655, 1.72);
        box.castShadow = !lowTier;
        scene.add(box);
        boxes.push(box);
        markHot(box, { kind: 'game', id: game.id, label: game.name, ...focusFor(box, 0.7) });
    });

    const spareCandle = polish.getObjectByName('DripCandle')?.clone();
    if (spareCandle) {
        spareCandle.position.set(deskPos.x + 0.76, deskSurface, deskPos.z - 0.56);
        spareCandle.scale.setScalar(1.45);
        scene.add(spareCandle);
    }
    const spareGem = polish.getObjectByName('DeskGem')?.clone();
    if (spareGem) {
        spareGem.position.set(deskPos.x - 0.08, deskSurface, deskPos.z - 0.28);
        scene.add(spareGem);
    }
    const crystalHot = crystal;
    markHot(crystalHot, { kind: 'site', id: 'news', label: 'Crystal ball', ...focusFor(crystal, 0.85) });
    if (tome) markHot(tome, { kind: 'site', id: 'wiki', label: 'Tome of Knowledge', ...focusFor(tome, 0.7) });
    if (cabinet) markHot(cabinet, { kind: 'site', id: 'arcade', label: 'Arcade cabinet', ...focusFor(cabinet, 0.7) });
    const gramophone = byName('Gramophone');
    if (gramophone) markHot(gramophone, { kind: 'site', id: 'radio', label: 'Gramophone', ...focusFor(gramophone, 0.7) });
    markHot(plaque, { kind: 'site', id: 'games', label: 'All games', ...focusFor(plaque, 0.9) });

    const candle = byName('CandleFlame') || byName('Candle');
    const candlePos = candle ? candle.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(-1.1, 1.1, -0.4);
    const candleLight = new THREE.PointLight(0xffb15a, lowTier ? 1.4 : 2.2, 4.5, 2);
    candleLight.position.copy(candlePos).add(new THREE.Vector3(0, 0.05, 0));
    candleLight.castShadow = !lowTier;
    if (!lowTier) candleLight.shadow.mapSize.set(1024, 1024);
    scene.add(candleLight);

    const key = new THREE.SpotLight(0xffd7a8, lowTier ? 8 : 14, 8, Math.PI / 5, 0.45, 1.2);
    key.position.set(-1.4, 2.3, 1.1);
    key.target.position.copy(deskPos);
    key.castShadow = !lowTier;
    scene.add(key, key.target);
    scene.add(new THREE.HemisphereLight(0x8ea0c4, 0x1a120c, 0.28));
    const shelfLight = new THREE.SpotLight(0xffe2b8, lowTier ? 4 : 7, 4, Math.PI / 5, 0.5, 1.1);
    shelfLight.position.set(0, 2.15, 0.7);
    shelfLight.target.position.set(-0.04, 1.66, 1.72);
    scene.add(shelfLight, shelfLight.target);

    const dust = makeDust();
    const shaftMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { time: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `
            uniform float time; varying vec2 vUv;
            void main(){
                float radial = pow(max(1.0 - abs(vUv.x - 0.5) * 2.0, 0.0), 2.4);
                float along = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y));
                float dust = 0.72 + 0.28 * sin(vUv.y * 28.0 + time * 0.7 + vUv.x * 9.0);
                float a = radial * along * dust * 0.12;
                gl_FragColor = vec4(1.0, 0.84, 0.58, a);
            }`
    });
    const shaft = new THREE.Group();
    const beamA = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.8), shaftMat);
    const beamB = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.8), shaftMat);
    beamB.rotation.y = Math.PI / 2;
    shaft.add(beamA, beamB);
    shaft.position.set(-0.55, 1.65, 0.15);
    shaft.rotation.z = 0.28;
    scene.add(shaft);

    const poiMenu = document.getElementById('poiMenu');
    const poiButton = document.getElementById('poiButton');
    const poiItems = hotspots.map((obj) => obj.userData.hot);
    poiMenu.innerHTML = poiItems.map((h, i) => `<button type="button" data-i="${i}">${h.label}</button>`).join('');
    poiButton.onclick = () => {
        const open = !poiMenu.classList.contains('isOpen');
        poiMenu.classList.toggle('isOpen', open);
        poiButton.setAttribute('aria-expanded', open);
    };
    poiMenu.onclick = (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const obj = hotspots[Number(btn.dataset.i)];
        focused = obj; focusOn(obj); activate(obj);
        poiMenu.classList.remove('isOpen');
    };

    buildComposer();
    resize();
    setProgress(0.94, 'Warming the lamps');
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
    else renderer.compile(scene, camera);

    setProgress(1, 'The desk is ready');
    loaderEl.classList.add('isGone');
    setTimeout(() => { loaderEl.hidden = true; }, 800);
    setTimeout(() => hint.classList.add('isGone'), 5600);

    const clock = { last: performance.now(), t: 0, frames: 0, accum: 0 };
    function frame(now) {
      try {
        const dt = Math.min((now - clock.last) / 1000, 0.05);
        clock.last = now;
        clock.t += dt;
        clock.frames += 1;
        clock.accum += dt;
        if (clock.frames === 8 && clock.accum / clock.frames > 0.034) {
            composer = null;
            renderer.shadowMap.enabled = false;
            const glass = crystal.children[0];
            if (glass && glass.material.transmission) {
                glass.material.transmission = 0;
                glass.material.opacity = 0.42;
                glass.material.needsUpdate = true;
            }
        }
        const breathe = reduceMotion ? 0 : Math.sin(clock.t * 0.7) * 0.012;
        const ease = 1 - Math.pow(0.04, dt);
        camPos.lerp(wantPos, ease);
        camLook.lerp(wantLook, ease);
        const baseFov = smallScreen ? 68 : (lowTier ? 58 : 46);
        const wantFov = focused ? baseFov + 4 : baseFov;
        camera.fov += (wantFov - camera.fov) * ease;
        camera.updateProjectionMatrix();
        camera.position.copy(camPos);
        camera.position.y += breathe;
        camera.lookAt(camLook);
        if (!reduceMotion) {
            candleLight.intensity = (lowTier ? 1.4 : 2.2) + Math.sin(clock.t * 11.0) * 0.18 + Math.sin(clock.t * 23.0) * 0.08;
            crystal.userData.inner.material.uniforms.time.value = clock.t;
            crystal.rotation.y = clock.t * 0.15;
            if (crystal.userData.headlines) crystal.userData.headlines.material.rotation = Math.sin(clock.t * 0.8) * 0.12;
            dust.rotation.y = clock.t * 0.02;
            const arm = polish.getObjectByName('Armillary');
            if (arm) arm.rotation.y = clock.t * 0.25;
            const sand = polish.getObjectByName('HourSand');
            if (sand) sand.position.y = 0.07 + Math.sin(clock.t * 0.6) * 0.008;
            drawAttract(clock.t);
            shaftMat.uniforms.time.value = clock.t;
        }
        if (bokeh && focused) {
            const dist = camera.position.distanceTo(focused.getWorldPosition(new THREE.Vector3()));
            bokeh.uniforms.focus.value = dist;
        }
        if (gradePass) gradePass.uniforms.time.value = clock.t;
        if (composer) composer.render();
        else renderer.render(scene, camera);
        requestAnimationFrame(frame);
      } catch (err) {
        console.error(err);
      }
    }
    requestAnimationFrame(frame);
}

start().catch((err) => {
    console.error(err);
    window.lairFail(err && err.message ? err.message : 'The lair failed to load.');
});
