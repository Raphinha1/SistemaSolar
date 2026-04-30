/**
 * utils.js - Shared utility functions for the Solar System application
 */

import * as THREE from './vendor/three.module.min.js';
import { TEXTURE_PATHS } from './planets.js';

// ─────────────────────────────────────────────
//  Starfield Generator (Updated to use Milky Way texture if available)
// ─────────────────────────────────────────────

export function createStarfield(scene, count = 8000) {
  const textureLoader = new THREE.TextureLoader();
  
  // Create a large sphere for the background texture
  const starGeo = new THREE.SphereGeometry(950, 64, 64);
  const starMat = new THREE.MeshBasicMaterial({
    map: textureLoader.load(TEXTURE_PATHS.Stars),
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.8
  });
  
  const starSphere = new THREE.Mesh(starGeo, starMat);
  scene.add(starSphere);
  
  // Add some random points for depth variation
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const r = 850 + Math.random() * 50;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    colors[i * 3] = colors[i * 3 + 1] = colors[i * 3 + 2] = 1.0;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.3,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
  });

  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
  return starSphere;
}

// ─────────────────────────────────────────────
//  Orbit Ring Creator
// ─────────────────────────────────────────────

export function createOrbitRing(radius, color = 0x444466) {
  const segments = 128;
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.25,
  });
  return new THREE.Line(geometry, material);
}

// ─────────────────────────────────────────────
//  Planet Creator (Updated for Realism)
// ─────────────────────────────────────────────

export function createPlanet(config, textureLoader) {
  const {
    name,
    radius,
    orbitRadius,
    color,
    axialTilt = 0,
    hasRings = false,
    ringConfig = null,
    hasAtmosphere = false,
    hasBumpMap = false,
    moonData = null
  } = config;

  const pivot = new THREE.Group();
  const geometry = new THREE.SphereGeometry(radius, 64, 64);

  // High-quality materials
  const material = new THREE.MeshStandardMaterial({
    color: color || 0xaaaaaa,
    roughness: 0.7,
    metalness: 0.1,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = { name, config };
  mesh.rotation.z = THREE.MathUtils.degToRad(axialTilt);
  mesh.position.x = orbitRadius;

  pivot.add(mesh);

  // Load Main Texture
  const texKey = name.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // Remove accents for key matching
  const texturePath = TEXTURE_PATHS[texKey] || TEXTURE_PATHS[name];
  
  if (texturePath) {
    textureLoader.load(texturePath, (tex) => {
      material.color.setHex(0xffffff); // Fix dark texture issue
      material.map = tex;
      if (hasBumpMap) {
        material.bumpMap = tex; // Use same texture as bump map for simple relief effect
        material.bumpScale = 0.02;
      }
      material.needsUpdate = true;
    });
  }

  // ── Optional Atmosphere/Clouds Layer ────────────────────
  if (hasAtmosphere) {
    const cloudGeom = new THREE.SphereGeometry(radius * 1.015, 64, 64);
    const cloudMat = new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    
    // Choose appropriate atmosphere texture
    let atmosKey = (name === 'Tierra' || name === 'Earth') ? 'VenusAtmosphere' : 'VenusAtmosphere';
    if (config.atmosphereTexture) atmosKey = config.atmosphereTexture;

    textureLoader.load(TEXTURE_PATHS[atmosKey], (tex) => {
      cloudMat.map = tex;
      cloudMat.needsUpdate = true;
    });

    const clouds = new THREE.Mesh(cloudGeom, cloudMat);
    clouds.position.x = orbitRadius;
    pivot.add(clouds);
    
    // Attach clouds to mesh userData so we can rotate them differently if needed
    mesh.userData.clouds = clouds;
  }

  // ── Optional Saturn-like Ring System ──────────────────────
  if (hasRings && ringConfig) {
    const { innerRadius, outerRadius } = ringConfig;
    const ringGeom = new THREE.RingGeometry(innerRadius, outerRadius, 128);

    // Fix UV mapping for ring
    const pos = ringGeom.attributes.position;
    const uv  = ringGeom.attributes.uv;
    const v3  = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const len = v3.length();
      uv.setXY(i, (len - innerRadius) / (outerRadius - innerRadius), 1);
    }

    const ringMat = new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    });

    textureLoader.load(TEXTURE_PATHS.SaturnRing, (tex) => {
      ringMat.map = tex;
      ringMat.needsUpdate = true;
    });

    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.rotation.x = Math.PI / 2.2; 
    ring.position.x = orbitRadius;
    pivot.add(ring);
  }

  // ── Optional Moons ──────────────────────
  const moons = [];
  if (moonData && Array.isArray(moonData)) {
    moonData.forEach(moonConf => {
      const moonPivot = new THREE.Group();
      moonPivot.position.x = orbitRadius; 
      
      const moonGeom = new THREE.SphereGeometry(moonConf.radius, 32, 32);
      const moonMat = new THREE.MeshStandardMaterial({
        color: moonConf.color || 0xcccccc,
        roughness: 0.8,
        metalness: 0.1
      });

      if (moonConf.texture && TEXTURE_PATHS[moonConf.texture]) {
        textureLoader.load(TEXTURE_PATHS[moonConf.texture], (tex) => {
          moonMat.color.setHex(0xffffff);
          moonMat.map = tex;
          moonMat.needsUpdate = true;
        });
      }

      const moonMesh = new THREE.Mesh(moonGeom, moonMat);
      moonMesh.castShadow = true;
      moonMesh.receiveShadow = true;
      moonMesh.position.x = moonConf.orbitRadius;
      moonMesh.userData = { name: moonConf.name, config: moonConf, isMoon: true, parentPlanet: name };

      // Selection halo for moon
      const moonSelectionGlow = createSelectionGlow(
        moonConf.radius,
        '#' + (moonConf.color || 0xcccccc).toString(16).padStart(6, '0')
      );
      moonSelectionGlow.visible = false;
      moonMesh.add(moonSelectionGlow);

      // Invisible collider sphere — 4× the moon radius so it is easy to click
      const colliderGeom = new THREE.SphereGeometry(moonConf.radius * 4, 8, 8);
      const colliderMat  = new THREE.MeshBasicMaterial({ visible: false });
      const moonCollider = new THREE.Mesh(colliderGeom, colliderMat);
      moonCollider.position.x = moonConf.orbitRadius;
      moonCollider.userData = { name: moonConf.name, config: moonConf, isMoon: true, parentPlanet: name };
      
      moonPivot.add(moonMesh);
      moonPivot.add(moonCollider);
      pivot.add(moonPivot);

      const mRing = createOrbitRing(moonConf.orbitRadius, 0xaaaaaa);
      mRing.material.opacity = 0.15;
      moonPivot.add(mRing);

      // Moon orbit highlight (bright ring)
      const moonOrbitHighlight = createOrbitRingHighlight(
        moonConf.orbitRadius,
        moonConf.color || 0xcccccc
      );
      moonOrbitHighlight.visible = false;
      moonPivot.add(moonOrbitHighlight);

      moons.push({ pivot: moonPivot, mesh: moonMesh, collider: moonCollider, config: moonConf, selectionGlow: moonSelectionGlow, orbitHighlight: moonOrbitHighlight });
    });
  }

  return { mesh, pivot, moons };
}

export function createSunGlow(scene, size = 25) {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0.0, 'rgba(255, 240, 100, 0.9)');
  gradient.addColorStop(0.2, 'rgba(255, 180, 0, 0.6)');
  gradient.addColorStop(0.5, 'rgba(255, 100, 0, 0.2)');
  gradient.addColorStop(1.0, 'rgba(255, 50, 0, 0.0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(size, size, 1);
  scene.add(sprite);
  return sprite;
}

export function createLabel(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);
  ctx.font = 'bold 28px Inter, system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 8;
  ctx.fillText(name, 128, 42);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(8, 2, 1);
  return sprite;
}

export function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// ─────────────────────────────────────────────
//  Selection Glow Sprite
// ─────────────────────────────────────────────

/**
 * Creates a sprite glow/halo effect for a selected planet.
 * @param {number} radius - Planet radius, used to scale the glow.
 * @param {number} [glowColor='#ffffff'] - CSS color string for the glow tint.
 * @returns {THREE.Sprite}
 */
export function createSelectionGlow(radius, glowColor = '#ffffff') {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Parse a hex or named CSS color to rgba components
  const tmp = document.createElement('div');
  tmp.style.color = glowColor;
  document.body.appendChild(tmp);
  const computed = getComputedStyle(tmp).color;
  document.body.removeChild(tmp);
  const rgb = computed.match(/\d+/g) || ['255', '255', '255'];
  const [r, g, b] = rgb.map(Number);

  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0.0,  `rgba(${r},${g},${b},0.0)`);
  gradient.addColorStop(0.55, `rgba(${r},${g},${b},0.0)`);
  gradient.addColorStop(0.70, `rgba(${r},${g},${b},0.55)`);
  gradient.addColorStop(0.85, `rgba(${r},${g},${b},0.25)`);
  gradient.addColorStop(1.0,  `rgba(${r},${g},${b},0.0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  const texture  = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  const scale  = radius * 3.6;
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

// ─────────────────────────────────────────────
//  Orbit Ring — Highlighted variant
// ─────────────────────────────────────────────

/**
 * Creates a brighter, wider orbit ring used as a selection highlight.
 * @param {number} radius - Orbit radius.
 * @param {number} [color=0xffffff] - Ring color.
 * @returns {THREE.Line}
 */
export function createOrbitRingHighlight(radius, color = 0xffffff) {
  const segments = 256;
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.85,
    linewidth: 2, // Note: only works on some WebGL implementations
  });
  const line = new THREE.Line(geometry, material);
  line.visible = false; // hidden by default; shown on selection
  return line;
}

export function focusCamera(camera, controls, targetPos, distance = 20, duration = 1200) {
  const startPos    = camera.position.clone();
  const startTarget = controls.target.clone();
  const endTarget   = targetPos.clone();
  const dir = camera.position.clone().sub(controls.target).normalize();
  const endPos = endTarget.clone().add(dir.multiplyScalar(distance));
  const startTime = performance.now();

  function tick() {
    const elapsed = performance.now() - startTime;
    const t = Math.min(elapsed / duration, 1);
    const eased = easeInOutCubic(t);
    camera.position.lerpVectors(startPos, endPos, eased);
    controls.target.lerpVectors(startTarget, endTarget, eased);
    controls.update();
    if (t < 1) requestAnimationFrame(tick);
  }
  tick();
}
