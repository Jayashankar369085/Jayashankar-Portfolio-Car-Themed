/* =============================================================
   THE GARAGE — scroll-driven 3D showroom
   Order is fixed: Thar Roxx → Fortuner → Defender.
   Vertical page scroll drives one continuous horizontal move.
   ============================================================= */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { ColladaLoader } from 'three/addons/loaders/ColladaLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const pad = (value) => String(value).padStart(2, '0');
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => motionQuery.matches;
const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

const VEHICLES = [
  {
    key: 'thar',
    name: 'Thar Roxx',
    brand: 'Mahindra',
    file: 'assets/models/thar/thar-roxx.glb',
    format: 'glb',
    megabytes: 0.9,
    fallback: { file: 'assets/models/thar/thar-roxx.dae', format: 'dae', megabytes: 12.2 },
    photo: 'assets/images/cars/thar.png',
    ownership: 'Owned',
    tagline: 'Mine. Five doors, a ladder frame and every excuse to leave the city. The one in my parking spot.',
    specs: ['5-door', '4×4', 'Ladder frame'],
    accent: '#e2571f',
    yaw: -0.62,
    paint: [
      ['Everest White', '#efede6'], ['Stealth Black', '#101113'], ['Deep Forest', '#1f4d3a'],
      ['Burnt Sienna', '#a8532a'], ['Tango Red', '#c3281d'], ['Battleship Grey', '#6b707a']
    ]
  },
  {
    key: 'fortuner',
    name: 'Fortuner',
    brand: 'Toyota',
    file: 'assets/models/fortuner/fortuner-pack.glb',
    format: 'glb',
    megabytes: 5.4,
    fallback: {
      file: 'assets/models/fortuner/fortuner.fbx',
      format: 'fbx',
      megabytes: 55.3,
      resources: 'assets/models/fortuner/textures/'
    },
    photo: 'assets/images/cars/fortuner.png',
    ownership: 'Dream car',
    tagline: 'The long-haul dream. Body-on-frame confidence for everything the Thar cannot carry.',
    specs: ['7-seat', 'Body-on-frame', '4×4'],
    accent: '#3f8fd6',
    yaw: -0.55,
    paint: [
      ['Pearl White', '#f2f1ee'], ['Attitude Black', '#0d0d0f'], ['Silver', '#b9bcc1'],
      ['Grey', '#5f646b'], ['Bronze', '#8b6b4a'], ['Midnight Blue', '#1b2a44']
    ]
  },
  {
    key: 'defender',
    name: 'Defender',
    brand: 'Land Rover',
    file: 'assets/models/defender/defender-pack.glb',
    format: 'glb',
    megabytes: 4.3,
    fallback: {
      file: 'assets/models/defender/defender.glb',
      format: 'glb',
      megabytes: 35.3
    },
    photo: 'assets/images/cars/defender.png',
    ownership: 'Dream car',
    tagline: 'The icon I am working toward. Honest utility, modern engineering, unmistakable stance.',
    specs: ['All-terrain', 'Air suspension', 'Icon'],
    accent: '#8fbf3f',
    yaw: -0.58,
    paint: [
      ['Fuji White', '#f3f3f1'], ['Santorini Black', '#0b0c0e'], ['Pangea Green', '#5f6f55'],
      ['Gondwana Stone', '#b3a58c'], ['Tasman Blue', '#2c4a6b'], ['Eiger Grey', '#6d737a']
    ]
  }
];

const PAINT_NAME = /(carpaint|bodypaint|paint)/i;
const SPACING = 8.4;
const CAR_LENGTH = 4.5;

const $ = (selector, root = document) => root.querySelector(selector);

export function createGarage(options = {}) {
  const section = $('#garage');
  const stage = $('#garageStage');
  const canvas = $('#garageCanvas');
  const loadBox = $('#garageLoad');
  const loadBar = $('#garageLoadBar');
  const loadText = $('#garageLoadText');
  const errorBox = $('#garageError');
  const errorText = $('#garageErrorText');
  const photoBox = $('#garagePhoto');
  const photoImg = $('#garagePhotoImg');
  const photoName = $('#garagePhotoName');
  const hint = $('#garageHint');
  const dotsBox = $('#carDots');
  const swatchBox = $('#carSwatches');
  const paintBlock = $('.garage__paint');

  if (!section || !stage || !canvas) return { setProgress() {}, refreshTheme() {} };

  const api = {
    setProgress: () => {},
    refreshTheme: () => {}
  };

  const cars = VEHICLES.map((vehicle, index) => ({
    ...vehicle,
    index,
    object: null,
    holder: null,
    paintMaterials: [],
    paintTargets: [],
    baseColors: [],
    paintSupported: false,
    state: 'idle',
    percent: 0,
    spin: 0,
    dragYaw: 0,
    velocity: 0
  }));

  let progress = 0;
  let activeIndex = 0;
  let targetX = 0;
  let cameraDistance = 10.6;
  let cameraDistanceTarget = 10.6;

  /* ---------------- information panel ---------------- */
  const photoLoaded = new Map();

  function paintPhoto(car) {
    if (!photoBox || !photoImg) return;
    const state = photoLoaded.get(car.key);

    if (state === 'ok') {
      photoImg.src = car.photo;
      photoImg.alt = '';
      photoBox.classList.remove('no-image');
    } else {
      photoImg.removeAttribute('src');
      photoBox.classList.add('no-image');
      if (photoName) photoName.textContent = car.name.toUpperCase();
      if (state === 'error' && !photoBox.hidden) {
        console.info('[garage] no cut-out available at ' + car.photo + ' — the 3D model is the only view.');
      }
    }
  }

  function probePhoto(car) {
    const probe = new Image();
    probe.onload = () => {
      photoLoaded.set(car.key, 'ok');
      if (car.index === activeIndex) paintPhoto(car);
    };
    probe.onerror = () => {
      photoLoaded.set(car.key, 'error');
      if (car.index === activeIndex) paintPhoto(car);
    };
    probe.src = car.photo;
  }

  function setActive(index, force) {
    if (index === activeIndex && !force) return;
    activeIndex = index;
    const car = cars[index];

    const count = $('#carIndex');
    const brand = $('#carBrand');
    const name = $('#carName');
    const tagline = $('#carTagline');
    const specs = $('#carSpecs');
    const owned = $('#carOwned');

    if (count) count.textContent = pad(index + 1);
    if (brand) brand.textContent = car.brand.toUpperCase();
    if (name) name.textContent = car.name;
    if (tagline) tagline.textContent = car.tagline;
    if (specs) specs.innerHTML = car.specs.map((spec) => `<li>${spec}</li>`).join('');
    if (owned) {
      owned.textContent = car.ownership || '';
      owned.classList.toggle('is-owned', car.ownership === 'Owned');
    }

    if (dotsBox) {
      Array.from(dotsBox.children).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
        dot.setAttribute('aria-selected', String(i === index));
      });
    }

    if (stage) stage.style.setProperty('--car-accent', car.accent);

    paintPhoto(car);

  }

  if (dotsBox) {
    dotsBox.innerHTML = cars.map((car, index) => (
      `<button type="button" role="tab" aria-selected="${index === 0}" aria-label="${car.name}" data-car="${index}"></button>`
    )).join('');

    dotsBox.addEventListener('click', (event) => {
      const dot = event.target.closest('[data-car]');
      if (!dot) return;
      const index = Number(dot.dataset.car);
      const track = $('#garageTrack');
      if (!track || !stage) return;
      const span = Math.max(0, track.offsetHeight - stage.offsetHeight);
      const top = track.getBoundingClientRect().top + window.scrollY;
      const portion = cars.length > 1 ? index / (cars.length - 1) : 0;
      window.scrollTo({ top: top + portion * span, behavior: 'smooth' });
    });
  }

  cars.forEach(probePhoto);

  if (hint) {
    hint.textContent = window.matchMedia('(pointer: coarse)').matches
      ? 'Swipe to move · drag to orbit'
      : 'Scroll to move · drag to orbit';
  }

  /* ---------------- progress → motion ---------------- */
  api.setProgress = (value) => {
    progress = clamp(Number(value) || 0, 0, 1);
    const exact = progress * (cars.length - 1);
    const segment = Math.min(cars.length - 2, Math.floor(exact));
    const fraction = exact - segment;
    const eased = segment + fraction * fraction * (3 - 2 * fraction);
    const nearest = Math.round(eased);
    if (nearest !== activeIndex) setActive(nearest);
    targetX = eased;
  };

  setActive(0, true);
  if (photoBox) photoBox.classList.add('is-visible');

  /* ---------------- WebGL ---------------- */
  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: window.devicePixelRatio <= 2,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (error) {
    console.warn('[garage] WebGL unavailable', error);
    section.classList.remove('is-webgl');
    if (photoBox) photoBox.classList.add('is-visible');
    if (errorText) errorText.textContent = 'WebGL is not available in this browser. The garage is showing reference images instead of the interactive 3D models.';
    if (errorBox) errorBox.hidden = false;
    if (loadBox) loadBox.classList.add('is-done');
    return api;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 90);
  camera.position.set(0, 1.72, 10.6);

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearAlpha(0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  scene.environment = environment;

  const keyLight = new THREE.DirectionalLight(0xfff6ee, 2.35);
  keyLight.position.set(6, 9, 7);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdfe7ff, 0.75);
  fillLight.position.set(-7, 4, 3);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 1.5);
  rimLight.position.set(-4, 3.5, -8);
  scene.add(rimLight);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x2a2a2a, 0.45);
  scene.add(hemiLight);

  const carousel = new THREE.Group();
  scene.add(carousel);

  /* contact shadow — cheaper and cleaner than a shadow map */
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 128;
  {
    const context = shadowCanvas.getContext('2d');
    const gradient = context.createRadialGradient(64, 64, 3, 64, 64, 62);
    gradient.addColorStop(0, 'rgba(0,0,0,0.72)');
    gradient.addColorStop(0.55, 'rgba(0,0,0,0.28)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas);

  const slots = cars.map((car) => {
    const slot = new THREE.Group();
    slot.position.x = car.index * SPACING;
    carousel.add(slot);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(CAR_LENGTH * 1.55, CAR_LENGTH * 0.9),
      new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, opacity: 0.85 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.006;
    slot.add(shadow);
    car.shadow = shadow;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.17, 96),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.09, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.004;
    slot.add(ring);
    car.ring = ring;

    return slot;
  });

  /* ---------------- materials ---------------- */
  const materialCache = new Map();

  function prepare(obj, car) {
    const remove = [];

    obj.traverse((node) => {
      if (node.isLine || node.isLineSegments || node.isPoints) {
        remove.push(node);
        return;
      }
      if (!node.isMesh) return;

      const materials = Array.isArray(node.material) ? node.material : [node.material];
      if (materials.some((material) => material && /^(top_)?shadow$|^edge_color/i.test(material.name || ''))) {
        remove.push(node);
        return;
      }

      const updated = materials.map((material) => upgrade(material, car));
      node.material = Array.isArray(node.material) ? updated : updated[0];

      if (node.geometry && node.geometry.attributes && !node.geometry.attributes.normal) {
        node.geometry.computeVertexNormals();
      }
    });

    remove.forEach((node) => { if (node.parent) node.parent.remove(node); });
  }

  function upgrade(material, car) {
    if (!material) return new THREE.MeshStandardMaterial({ color: 0x8a8a8a });
    if (material.isMeshStandardMaterial || material.isMeshPhysicalMaterial) {
      material.envMapIntensity = 1.15;
      normaliseColour(material);
      maybePaint(material, car);
      return material;
    }

    if (materialCache.has(material)) return materialCache.get(material);

    const name = material.name || '';
    const opacity = material.opacity == null ? 1 : material.opacity;
    const glass = /glass|window|windscreen|windshield|screen/i.test(name) || (material.transparent && opacity < 0.6);

    const next = new THREE.MeshPhysicalMaterial({
      name,
      color: material.color ? material.color.clone() : new THREE.Color(0x8a8a8a),
      map: material.map || null,
      normalMap: material.normalMap || null,
      side: material.side,
      transparent: Boolean(material.transparent),
      opacity,
      envMapIntensity: 1.1
    });

    if (glass) {
      next.color.set(0x0a0d12);
      next.metalness = 0.85;
      next.roughness = 0.08;
      next.transparent = true;
      next.opacity = 0.42;
      next.depthWrite = false;
      next.side = THREE.DoubleSide;
    } else if (PAINT_NAME.test(name)) {
      next.metalness = 0.55;
      next.roughness = 0.28;
      next.clearcoat = 1;
      next.clearcoatRoughness = 0.06;
      maybePaint(next, car);
    } else if (/chrom|crom|silver|alloy|rim|metal/i.test(name)) {
      next.metalness = 1;
      next.roughness = 0.22;
    } else if (/tyre|tire|rubber|tread|grill|grille|plastic|black/i.test(name)) {
      next.metalness = 0.05;
      next.roughness = 0.92;
    } else {
      next.metalness = 0.2;
      next.roughness = 0.62;
    }

    if (material.emissive && material.emissive.getHex() > 0) {
      next.emissive = material.emissive.clone();
      next.emissiveIntensity = 1;
    }

    materialCache.set(material, next);
    return next;
  }

  /* FBX conversions without their textures keep the exporter's unset slot:
     a flat yellow at 48% alpha. Give every such part its real colour so
     the car does not arrive painted high-visibility. */
  function normaliseColour(material) {
    const colour = material.color;
    if (!colour || material.map) return;
    const unset = colour.r > 0.97 && colour.g > 0.97 && colour.b < 0.04;
    if (!unset) return;

    const name = (material.name || '').toLowerCase();
    const paint = /carpaint|bodypaint|paint/.test(name);
    const chrome = /chrom|crom|alloy|rim|metal|silver/.test(name);

    let hex = 0x2b2d32;
    if (paint) hex = 0xf2f1ee;
    else if (chrome) hex = 0xc7cbd1;
    else if (/leather|seat|stitch/.test(name)) hex = 0x1a1714;
    else if (/plastic|tyre|tire|rubber|black|grill|grille/.test(name)) hex = 0x101216;
    else if (/decal|logo|badge/.test(name)) hex = 0x16181c;
    else if (/light|lamp|ind_/.test(name)) hex = 0x2a0b0b;

    colour.set(hex);
    material.transparent = false;
    material.opacity = 1;
    material.depthWrite = true;
    material.metalness = paint ? 0.5 : chrome ? 1 : 0.15;
    material.roughness = paint ? 0.3 : chrome ? 0.2 : 0.72;
    material.needsUpdate = true;
  }

  function maybePaint(material, car) {
    if (!PAINT_NAME.test(material.name || '')) return;
    if (material.map) return; // textured paint stays untouched
    if (!material.color) return;
    if (!car.paintMaterials.includes(material)) {
      car.paintMaterials.push(material);
      car.baseColors.push(material.color.clone());
      car.paintTargets.push(material.color.clone());
    }
  }

  /* ---------------- normalise scale and orientation ---------------- */
  function fit(object) {
    const holder = new THREE.Group();
    holder.add(object);

    let box = new THREE.Box3().setFromObject(holder);
    const size = new THREE.Vector3();
    box.getSize(size);

    if (size.z > size.x * 1.25) {
      object.rotation.y += Math.PI / 2;
      holder.updateMatrixWorld(true);
      box = new THREE.Box3().setFromObject(holder);
      box.getSize(size);
    }

    const scale = CAR_LENGTH / Math.max(size.x, 0.0001);
    object.scale.multiplyScalar(scale);
    holder.updateMatrixWorld(true);

    box = new THREE.Box3().setFromObject(holder);
    const center = new THREE.Vector3();
    box.getCenter(center);
    object.position.x -= center.x;
    object.position.z -= center.z;
    object.position.y -= box.min.y;

    return holder;
  }

  /* ---------------- loading ---------------- */
  function loaderFor(source) {
    if (source.format === 'glb') {
      const loader = new GLTFLoader();
      /* the packed models use EXT_meshopt_compression */
      try { loader.setMeshoptDecoder(MeshoptDecoder); } catch (error) { /* older loader */ }
      return loader;
    }
    if (source.format === 'fbx') return new FBXLoader();
    return new ColladaLoader();
  }

  function loadOnce(source, car) {
    return new Promise((resolve, reject) => {
      const loader = loaderFor(source);
      const bytes = (source.megabytes || car.megabytes) * 1024 * 1024;
      const onProgress = (event) => {
        car.percent = event.total ? event.loaded / event.total : clamp(event.loaded / bytes, 0, 0.95);
        updateLoadBar();
      };
      const onLoad = (result) => {
        if (source.format === 'glb') resolve(result.scene);
        else if (source.format === 'fbx') resolve(result);
        else resolve(result.scene);
      };
      if (source.resources && loader.setResourcePath) loader.setResourcePath(source.resources);
      loader.load(source.file, onLoad, onProgress, reject);
    });
  }

  /* optimized asset first; if it is missing or unreadable the original
     file still renders instead of leaving an empty slot */
  async function load(car) {
    try {
      return await loadOnce(car, car);
    } catch (error) {
      if (!car.fallback) throw error;
      console.warn('[garage] ' + car.name + ' compact model unavailable, using the original file', error);
      return loadOnce(car.fallback, car);
    }
  }

  const totalWeight = cars.reduce((sum, car) => sum + car.megabytes, 0);

  function overallProgress() {
    const loaded = cars.reduce((sum, car) => {
      if (car.state === 'done' || car.state === 'failed') return sum + car.megabytes;
      return sum + car.megabytes * clamp(car.percent, 0, 1);
    }, 0);
    return loaded / totalWeight;
  }

  function updateLoadBar() {
    if (loadBar) loadBar.style.width = (overallProgress() * 100).toFixed(1) + '%';
    const loading = cars.find((car) => car.state === 'loading');
    if (loadText && loading) {
      loadText.textContent = 'Loading ' + loading.name + ' · ' + Math.round(clamp(loading.percent, 0, 1) * 100) + '%';
    }
  }

  let loadStarted = false;
  let failures = [];

  /* on phones keep the 55 MB Fortuner and the Defender off the network
     until the showroom is actually in view; desktop keeps the early
     background preload of all three */
  function waitForStage() {
    return new Promise((resolve) => {
      if (stageVisible) { resolve(); return; }
      const timer = window.setInterval(() => {
        if (stageVisible) { window.clearInterval(timer); resolve(); }
      }, 400);
    });
  }

  async function loadAll() {
    if (loadStarted) return;
    loadStarted = true;

    for (const car of cars) {
      if (car.index > 0 && coarsePointer && !stageVisible) await waitForStage();
      car.state = 'loading';
      updateLoadBar();

      /* give the browser a frame to paint before parsing the next file */
      await new Promise((resolve) => window.setTimeout(resolve, 24));

      try {
        const raw = await load(car);
        prepare(raw, car);
        const holder = fit(raw);
        holder.rotation.y = car.yaw;
        slots[car.index].add(holder);
        car.object = holder;
        car.state = 'done';
        car.paintSupported = car.paintMaterials.length > 0;
        if (car.index === activeIndex) setActive(activeIndex, true);
      } catch (error) {
        car.state = 'failed';
        failures.push(car);
        console.warn('[garage] ' + car.name + ' failed to load from ' + car.file, error);
      }
      updateLoadBar();
    }

    if (loadBox) loadBox.classList.add('is-done');

    if (failures.length) {
      if (errorText) {
        errorText.textContent = failures.map((car) => (
          car.name + ' — ' + car.file + ' could not be read. Showing the reference image for this vehicle.'
        )).join(' · ');
      }
      if (errorBox) {
        errorBox.hidden = false;
        window.setTimeout(() => { errorBox.hidden = true; }, 9000);
      }
    }

    if (options.onReady) options.onReady();
    if (cars.every((car) => car.state === 'done')) {
      console.info('[garage] all three showroom models are ready');
    }
  }

  /* ---------------- sizing ---------------- */
  let baseDistance = 10.6;
  let zoom = 1;
  let pointerX = 0;
  let pointerY = 0;
  let compositionShift = 1.6;

  function resize() {
    const width = stage.clientWidth || window.innerWidth;
    const height = stage.clientHeight || window.innerHeight;
    /* mobile quality tier: fewer device pixels, same composition */
    const coarse = coarsePointer || width < 760;
    /* 1.5 device pixels is visually identical here and ~25% cheaper
       to shade than 1.75 on a retina panel */
    const pixelCap = coarse ? 1 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelCap));
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    const narrow = width / height < 0.95;
    camera.fov = narrow ? 40 : 34;
    baseDistance = narrow ? 16.2 : 9.8;
    compositionShift = narrow ? 0 : 1.6;
    cameraDistanceTarget = clamp(baseDistance * zoom, 6.6, 24);
    camera.updateProjectionMatrix();
  }

  new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  section.classList.add('is-webgl');

  /* ---------------- theme ---------------- */
  function applyTheme() {
    const light = document.documentElement.getAttribute('data-theme') === 'light';
    keyLight.intensity = light ? 2.9 : 2.35;
    fillLight.intensity = light ? 0.95 : 0.75;
    rimLight.intensity = light ? 1.9 : 1.5;
    hemiLight.intensity = light ? 0.95 : 0.45;
    renderer.toneMappingExposure = light ? 1.05 : 1.12;

    cars.forEach((car) => {
      if (car.ring) {
        car.ring.material.color.set(light ? 0x241f18 : 0xffffff);
        car.ring.material.opacity = light ? 0.16 : 0.09;
      }
      if (car.shadow) car.shadow.material.opacity = light ? 0.5 : 0.85;
    });
  }

  api.refreshTheme = applyTheme;
  applyTheme();

  /* ---------------- interaction ---------------- */
  let dragging = false;
  let dragX = 0;
  const pointers = new Map();
  let pinchStart = 0;
  let pinchZoom = 1;

  canvas.addEventListener('pointerdown', (event) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
      pinchZoom = zoom;
      return;
    }
    dragging = true;
    dragX = event.clientX;
    try { canvas.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (pointers.has(event.pointerId)) pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size === 2 && pinchStart > 0) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      zoom = clamp(pinchZoom * (pinchStart / Math.max(distance, 1)), 0.7, 1.55);
      cameraDistanceTarget = clamp(baseDistance * zoom, 6.6, 24);
      return;
    }

    if (!dragging) return;
    const car = cars[activeIndex];
    const dx = event.clientX - dragX;
    dragX = event.clientX;
    car.dragYaw += dx * 0.0075;
    car.velocity = dx * 0.0075;
  });

  const endDrag = (event) => {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinchStart = 0;
    dragging = false;
  };

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', (event) => {
    if (!canvas.hasPointerCapture || !canvas.hasPointerCapture(event.pointerId)) dragging = false;
  });

  stage.addEventListener('wheel', (event) => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    zoom = clamp(zoom + event.deltaY * 0.0015, 0.7, 1.55);
    cameraDistanceTarget = clamp(baseDistance * zoom, 6.6, 24);
  }, { passive: false });

  window.addEventListener('pointermove', (event) => {
    pointerX = event.clientX / window.innerWidth - 0.5;
    pointerY = event.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  /* ---------------- paint ---------------- */
  if (swatchBox) {
    swatchBox.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const car = cars[activeIndex];
      if (!car || !car.paintMaterials.length) return;

      Array.from(swatchBox.children).forEach((child) => child.classList.remove('is-active'));
      button.classList.add('is-active');

      if (button.dataset.reset) {
        car.paintTargets = car.baseColors.map((color) => color.clone());
        return;
      }
      const index = Number(button.dataset.paint);
      const hex = car.paint[index] && car.paint[index][1];
      if (!hex) return;
      car.paintTargets = car.paintMaterials.map(() => new THREE.Color(hex));
    });
  }

  /* ---------------- visibility ---------------- */
  let stageVisible = false;
  let pageVisible = !document.hidden;

  const stageObserver = new IntersectionObserver((entries) => {
    stageVisible = entries.some((entry) => entry.isIntersecting);
  }, { rootMargin: '12% 0px 12% 0px' });
  stageObserver.observe(stage);

  document.addEventListener('visibilitychange', () => { pageVisible = !document.hidden; }, { passive: true });

  const loadObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      loadAll();
      loadObserver.disconnect();
    }
  }, { rootMargin: '80% 0px 80% 0px' });
  loadObserver.observe(section);

  /* start loading shortly after the module is requested, even if the
     browser never fires the observer (e.g. restored scroll position) */
  const armLoad = () => { if (!loadStarted) loadAll(); };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(armLoad, { timeout: 2200 });
  } else {
    window.setTimeout(armLoad, 1200);
  }

  /* ---------------- render loop ---------------- */
  let lastFrame = performance.now();
  let lastRender = 0;
  let elapsed = 0;
  let wasReady = null;

  function damp(current, target, lambda, dt) {
    return current + (target - current) * (1 - Math.exp(-lambda * dt));
  }

  function frame(now) {
    window.requestAnimationFrame(frame);

    if (!stageVisible || !pageVisible) { lastFrame = now; return; }

    /* frame budget: the showroom does not need 60 fps to look smooth,
       and the free time keeps the page scrolling responsively */
    if (now - lastRender < 26) return;
    const dt = clamp((now - lastFrame) / 1000, 0.008, 0.05);
    lastFrame = now;
    lastRender = now;

    elapsed += dt;

    const targetPosition = -targetX * SPACING + compositionShift;
    carousel.position.x = damp(carousel.position.x, targetPosition, 6.5, dt);

    cars.forEach((car) => {
      if (!car.object) return;
      const active = car.index === activeIndex;
      car.velocity *= Math.exp(-3.4 * dt);
      car.dragYaw += car.velocity * dt * 18;

      if (active && !dragging && !reduced()) car.spin += dt * 0.055;

      car.object.rotation.y = car.yaw + car.dragYaw + car.spin;
      car.object.position.y = 0;

      if (car.paintMaterials.length && car.paintTargets.length) {
        car.paintMaterials.forEach((material, index) => {
          if (car.paintTargets[index]) material.color.lerp(car.paintTargets[index], 1 - Math.exp(-6 * dt));
        });
      }

      if (car.ring) car.ring.material.opacity = active ? 0.18 : 0.06;
    });

    const swayX = reduced() ? 0 : pointerX * 1.15;
    const swayY = reduced() ? 0 : pointerY * 0.5;
    camera.position.x = damp(camera.position.x, swayX, 2.6, dt);
    camera.position.y = damp(camera.position.y, 1.72 - swayY, 2.6, dt);
    camera.position.z = damp(camera.position.z, cameraDistanceTarget, 3.2, dt);
    camera.lookAt(0, 0.82, 0);

    const ready = Boolean(cars[activeIndex] && cars[activeIndex].state === 'done');
    if (ready !== wasReady) {
      wasReady = ready;
      section.classList.toggle('is-ready', ready);
      if (photoBox) photoBox.classList.toggle('is-visible', !ready);
    }

    renderer.render(scene, camera);
  }

  window.requestAnimationFrame(frame);

  /* ---------------- disposal ---------------- */
  let disposed = false;

  function dispose() {
    if (disposed) return;
    disposed = true;
    stageObserver.disconnect();
    loadObserver.disconnect();

    const materials = new Set();
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
      list.forEach((material) => materials.add(material));
    });
    materials.forEach((material) => {
      ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].forEach((slot) => {
        if (material[slot] && material[slot].dispose) material[slot].dispose();
      });
      material.dispose();
    });

    shadowTexture.dispose();
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  window.addEventListener('beforeunload', dispose, { once: true });

  return api;
}
