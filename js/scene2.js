/**
 * scene2.js — Advanced Solar System Scene
 */

import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { createStarfield, createOrbitRing, createOrbitRingHighlight, createPlanet, createSunGlow, createLabel, createSelectionGlow, easeInOutCubic } from './utils.js';
import { ADVANCED_PLANETS, SUN_CONFIG, TEXTURE_PATHS } from './planets.js';

export class Scene2 {
  constructor(container, uiCallbacks) {
    this.container = container;
    this.uiCallbacks = uiCallbacks;

    // Animation state
    this.isRunning = false;
    this.speedMultiplier = 1.0;
    this.animationId = null;
    this.clock = new THREE.Clock();

    // Scene objects
    this.planetObjects = []; 
    this.orbitRings    = [];
    this.showOrbits    = true;
    this.lightingMode  = 'realistic';

    // Selection state
    this.selectedEntry = null; // { mesh, config, orbitHighlight, selectionGlow, moonOrbitHighlights } | { isSun: true }

    this._init();
  }

  _init() {
    this._createRenderer();
    this._createScene();
    this._createCamera();
    this._createControls();
    this._createLights();
    this._createSun();
    this._createPlanets();
    this._createStarfield();
    this._setupRaycaster();
    this._setupResizeHandler();
  }

  _createRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.container.appendChild(this.renderer.domElement);
  }

  _createScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x000008, 0.0004);
  }

  _createCamera() {
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 3000);
    this.camera.position.set(0, 100, 180);
    this.camera.lookAt(0, 0, 0);
  }

  _createControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping   = true;      
    this.controls.dampingFactor   = 0.06;
    this.controls.minDistance     = 8;
    this.controls.maxDistance     = 800;
  }

  _createLights() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.PointLight(0xFFFFFF, 3.0, 0, 0); // zero decay for equal lighting
    this.sunLight.position.set(0, 0, 0);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.scene.add(this.sunLight);
  }

  _createSun() {
    const textureLoader = new THREE.TextureLoader();
    const geometry  = new THREE.SphereGeometry(SUN_CONFIG.radius, 64, 64);
    this.sunMaterial = new THREE.MeshStandardMaterial({
      color: SUN_CONFIG.color,
      emissive: new THREE.Color(0xFF8000),
      emissiveIntensity: 2.2,
      roughness: 1.0,
    });

    textureLoader.load(TEXTURE_PATHS.Sun, (tex) => {
      this.sunMaterial.map = tex;
      this.sunMaterial.emissiveMap = tex;
      this.sunMaterial.needsUpdate = true;
    });

    this.sunMesh = new THREE.Mesh(geometry, this.sunMaterial);
    this.sunMesh.userData = { name: 'Sol', config: SUN_CONFIG, isSun: true };
    this.scene.add(this.sunMesh);

    this.sunGlow = createSunGlow(this.scene, 32);
    this.sunLabel = createLabel('\u2600 Sol');
    this.sunLabel.position.set(0, SUN_CONFIG.radius + 4, 0);
    this.scene.add(this.sunLabel);
  }

  _createPlanets() {
    const textureLoader = new THREE.TextureLoader();

    ADVANCED_PLANETS.forEach((config, index) => {
      // Dimmed orbit ring
      const ring = createOrbitRing(config.orbitRadius, config.orbitColor || 0x334455);
      this.scene.add(ring);
      this.orbitRings.push(ring);

      // Bright orbit highlight (hidden by default)
      const orbitHighlight = createOrbitRingHighlight(
        config.orbitRadius,
        config.color || 0xffffff
      );
      this.scene.add(orbitHighlight);

      const { mesh, pivot, moons } = createPlanet(config, textureLoader);
      pivot.rotation.y = (index / ADVANCED_PLANETS.length) * Math.PI * 2;
      this.scene.add(pivot);

      const label = createLabel(config.name);
      label.position.set(config.orbitRadius, config.radius + 3, 0);
      pivot.add(label);

      // Selection halo (attached to mesh so it follows the planet)
      const selectionGlow = createSelectionGlow(
        config.radius,
        '#' + config.color.toString(16).padStart(6, '0')
      );
      selectionGlow.visible = false;
      mesh.add(selectionGlow);

      // Moon orbit highlights
      const moonOrbitHighlights = [];
      if (moons) {
        moons.forEach(m => {
          const mHighlight = createOrbitRingHighlight(
            m.config.orbitRadius,
            m.config.color || 0xcccccc
          );
          mHighlight.visible = false;
          m.pivot.add(mHighlight);
          moonOrbitHighlights.push(mHighlight);
        });
      }

      this.planetObjects.push({ mesh, pivot, config, label, moons, orbitHighlight, selectionGlow, moonOrbitHighlights });
    });
  }

  _createStarfield() {
    createStarfield(this.scene, 10000);
  }

  _setupRaycaster() {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    let mouseDownPos = { x: 0, y: 0 };
    const el = this.renderer.domElement;

    el.addEventListener('mousedown', (e) => {
      mouseDownPos = { x: e.clientX, y: e.clientY };
    });

    el.addEventListener('mouseup', (e) => {
      if (Math.abs(e.clientX - mouseDownPos.x) > 5 || Math.abs(e.clientY - mouseDownPos.y) > 5) return;
      const rect = el.getBoundingClientRect();
      this.mouse.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
      
      const clickableMoons = this.planetObjects.flatMap(p =>
        p.moons ? p.moons.flatMap(m => [m.mesh, m.collider].filter(Boolean)) : []
      );
      const clickable = [this.sunMesh, ...this.planetObjects.map(p => p.mesh), ...clickableMoons];
      
      const hits = this.raycaster.intersectObjects(clickable);
      if (hits.length > 0) {
        this._selectObject(hits[0].object);
      } else {
        this._clearSelection();
      }
    });
  }

  _selectObject(obj) {
    const name = obj.userData.name;
    const radius = obj.userData.config?.radius || SUN_CONFIG.radius;

    // ── Visual selection ──────────────────────────────────────────
    this._clearSelection();

    if (obj === this.sunMesh) {
      if (!this._sunSelectionGlow) {
        this._sunSelectionGlow = createSelectionGlow(SUN_CONFIG.radius, '#FDB813');
        this.sunMesh.add(this._sunSelectionGlow);
      }
      this._sunSelectionGlow.visible = true;
      this.selectedEntry = { isSun: true };
    } else if (obj.userData.isMoon) {
      // Moon click — highlight moon itself
      const parentName = obj.userData.parentPlanet;
      const planetEntry = this.planetObjects.find(e => e.config.name === parentName);
      if (planetEntry && planetEntry.moons) {
        const moonEntry = planetEntry.moons.find(m => m.mesh === obj || m.collider === obj);
        if (moonEntry) {
          this._applySelection(moonEntry, true); // true means it's a moon
        }
      }
    } else {
      const entry = this.planetObjects.find(e => e.mesh === obj);
      if (entry) this._applySelection(entry, false);
    }
    // ─────────────────────────────────────────────────────────────

    // ── Camera focus (existing behaviour) ────────────────────────
    this.focusedPlanet = obj;
    this.focusTransition = 0;
    this.focusDuration = 1.2;
    this.focusStartPos = this.camera.position.clone();
    this.focusStartTarget = this.controls.target.clone();
    this.targetFollowDistance = Math.max(radius * 8, 15);

    let dir = this.camera.position.clone().sub(this.controls.target);
    if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
    this.focusDir = dir.normalize();

    this.lastPlanetPos = new THREE.Vector3();
    obj.getWorldPosition(this.lastPlanetPos);

    if (this.uiCallbacks.onPlanetClick) {
      const cfg = obj.userData.isMoon
        ? { ...obj.userData.config, isMoon: true, parentPlanet: obj.userData.parentPlanet }
        : obj.userData.config;
      this.uiCallbacks.onPlanetClick(name, cfg);
    }
  }

  _applySelection(entry, isMoon) {
    entry.selectionGlow.visible = true;
    if (isMoon) {
      if (entry.orbitHighlight) entry.orbitHighlight.visible = true;
    } else {
      entry.orbitHighlight.visible = true;
      if (entry.moonOrbitHighlights) {
        entry.moonOrbitHighlights.forEach(h => { h.visible = true; });
      }
    }
    this.selectedEntry = { ...entry, isMoon };
  }

  _clearSelection() {
    if (!this.selectedEntry) return;
    if (this.selectedEntry.isSun) {
      if (this._sunSelectionGlow) this._sunSelectionGlow.visible = false;
    } else {
      this.selectedEntry.selectionGlow.visible = false;
      if (this.selectedEntry.isMoon) {
        if (this.selectedEntry.orbitHighlight) this.selectedEntry.orbitHighlight.visible = false;
      } else {
        this.selectedEntry.orbitHighlight.visible = false;
        if (this.selectedEntry.moonOrbitHighlights) {
          this.selectedEntry.moonOrbitHighlights.forEach(h => { h.visible = false; });
        }
      }
    }
    this.selectedEntry = null;
  }

  _setupResizeHandler() {
    this._resizeHandler = () => {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this._resizeHandler);
  }

  toggleOrbits(visible) {
    this.showOrbits = visible;
    this.orbitRings.forEach(r => { r.visible = visible; });
  }

  setLightingMode(mode) {
    this.lightingMode = mode;
    if (mode === 'ambient') {
      this.ambientLight.intensity = 1.5;
      this.sunLight.intensity     = 0.5;
    } else {
      this.ambientLight.intensity = 0.4;
      this.sunLight.intensity     = 3.0;
    }
  }

  setSpeed(multiplier) {
    this.speedMultiplier = multiplier;
  }

  focusOnPlanet(name) {
    const found = this.planetObjects.find(p => p.config.name === name);
    if (found) this._selectObject(found.mesh);
    else if (name === 'Sol') this._selectObject(this.sunMesh);
  }

  /** Focus on a specific moon by name and handle camera tracking. */
  focusOnMoon(moonName, planetName) {
    const planetEntry = this.planetObjects.find(e => e.config.name === planetName);
    if (planetEntry && planetEntry.moons) {
      const moonEntry = planetEntry.moons.find(m => m.config.name === moonName);
      if (moonEntry) {
        this._selectObject(moonEntry.mesh);
      }
    }
  }

  start() {
    this.isRunning = true;
    this.clock.start();
    this._animate();
  }

  pause() {
    this.isRunning = false;
    if (this.animationId) cancelAnimationFrame(this.animationId);
  }

  resume() {
    if (!this.isRunning) {
      this.isRunning = true;
      this.clock.start();
      this._animate();
    }
  }

  _animate() {
    if (!this.isRunning) return;
    this.animationId = requestAnimationFrame(() => this._animate());
    const delta = this.clock.getDelta();
    const t = Date.now() * 0.002;

    this.sunMesh.rotation.y += 0.0005 * delta * 60;

    this.planetObjects.forEach(({ mesh, pivot, config, label, moons, selectionGlow }) => {
      pivot.rotation.y += config.orbitSpeed * 0.004 * delta * 60 * this.speedMultiplier;
      mesh.rotation.y += config.rotationSpeed * 60 * delta;
      
      if (mesh.userData.clouds) {
        mesh.userData.clouds.rotation.y += config.rotationSpeed * 0.4 * 60 * delta;
      }

      if (label) label.quaternion.copy(this.camera.quaternion);

      // Pulse the selection glow
      if (selectionGlow && selectionGlow.visible) {
        const pulse = 1.0 + 0.18 * Math.sin(t * 2.5);
        const base = config.radius * 3.6;
        selectionGlow.scale.set(base * pulse, base * pulse, 1);
      }

      // Animación de lunas
      if (moons) {
        moons.forEach(m => {
          m.pivot.rotation.y += m.config.orbitSpeed * 0.01 * delta * 60 * this.speedMultiplier;
          m.mesh.rotation.y += m.config.rotationSpeed * 60 * delta;

          // Pulse moon selection glow if selected
          if (m.selectionGlow && m.selectionGlow.visible) {
            const pulse = 1.0 + 0.18 * Math.sin(t * 2.5);
            const base = m.config.radius * 3.6;
            m.selectionGlow.scale.set(base * pulse, base * pulse, 1);
          }
        });
      }
    });

    if (this.sunLabel) this.sunLabel.quaternion.copy(this.camera.quaternion);

    // --- Dynamic Camera Following ---
    if (this.focusedPlanet) {
      const currentTargetPos = new THREE.Vector3();
      this.focusedPlanet.getWorldPosition(currentTargetPos);

      if (this.focusTransition < 1) {
        this.focusTransition += delta / this.focusDuration;
        if (this.focusTransition > 1) this.focusTransition = 1;
        
        const eased = easeInOutCubic(this.focusTransition);
        const endPos = currentTargetPos.clone().add(this.focusDir.clone().multiplyScalar(this.targetFollowDistance));
        
        this.camera.position.lerpVectors(this.focusStartPos, endPos, eased);
        this.controls.target.lerpVectors(this.focusStartTarget, currentTargetPos, eased);
      } else {
        const deltaMove = currentTargetPos.clone().sub(this.lastPlanetPos);
        this.camera.position.add(deltaMove);
        this.controls.target.copy(currentTargetPos);
      }
      this.lastPlanetPos.copy(currentTargetPos);
    }

    const pulse = 1.0 + 0.04 * Math.sin(t);
    this.sunGlow.scale.set(32 * pulse, 32 * pulse, 1);
    if (this._sunSelectionGlow && this._sunSelectionGlow.visible) {
      const sp = 1.0 + 0.15 * Math.sin(t * 2.5);
      const base = SUN_CONFIG.radius * 3.6;
      this._sunSelectionGlow.scale.set(base * sp, base * sp, 1);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.pause();
    window.removeEventListener('resize', this._resizeHandler);
    this.controls.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
