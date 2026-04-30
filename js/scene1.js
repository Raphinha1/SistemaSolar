/**
 * scene1.js — Basic Solar System Scene
 */

import * as THREE from './vendor/three.module.min.js';
import { createStarfield, createOrbitRing, createOrbitRingHighlight, createPlanet, createSunGlow, createSelectionGlow } from './utils.js';
import { BASIC_PLANETS, SUN_CONFIG, TEXTURE_PATHS } from './planets.js';

export class Scene1 {
  constructor(container, uiCallbacks) {
    this.container = container;
    this.uiCallbacks = uiCallbacks; 

    // Animation state
    this.isRunning = false;
    this.speedMultiplier = 1.0;
    this.animationId = null;
    this.clock = new THREE.Clock();

    // Scene objects
    this.planetMeshes = [];  // [{ mesh, pivot, config, orbitHighlight, selectionGlow }]
    this.orbitRings = [];

    // Selection state
    this.selectedEntry = null; // currently selected { mesh, config, orbitHighlight, selectionGlow, moonOrbitHighlights }

    // Camera drag state
    this._cameraTheta = Math.PI / 4;
    this._cameraPhi = Math.PI / 6;
    this._cameraRadius = 85;

    this._init();
  }

  _init() {
    this._createRenderer();
    this._createScene();
    this._createCamera();
    this._createLights();
    this._createSun();
    this._createPlanets();
    this._createStarfield();
    this._setupBasicCameraControl();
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
    this.renderer.toneMappingExposure = 1.0;
    this.container.appendChild(this.renderer.domElement);
  }

  _createScene() {
    this.scene = new THREE.Scene();
  }

  _createCamera() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 2500);
    this._updateCameraPosition();
  }

  _setupBasicCameraControl() {
    let isDragging = false;
    let prevX = 0, prevY = 0;
    const el = this.renderer.domElement;

    el.addEventListener('mousedown', (e) => {
      isDragging = true; prevX = e.clientX; prevY = e.clientY;
    });
    el.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX; prevY = e.clientY;
      this._cameraTheta -= dx * 0.005;
      this._cameraPhi = Math.max(0.05, Math.min(Math.PI / 2 - 0.05, this._cameraPhi - dy * 0.005));
      this._updateCameraPosition();
    });
    el.addEventListener('mouseup',    () => { isDragging = false; });
    el.addEventListener('mouseleave', () => { isDragging = false; });
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      this._cameraRadius = Math.max(20, Math.min(250, this._cameraRadius + e.deltaY * 0.15));
      this._updateCameraPosition();
    }, { passive: false });
  }

  _updateCameraPosition() {
    const r = this._cameraRadius;
    const phi = this._cameraPhi;
    const theta = this._cameraTheta;
    this.camera.position.set(
      r * Math.cos(phi) * Math.sin(theta),
      r * Math.sin(phi),
      r * Math.cos(phi) * Math.cos(theta)
    );
    this.camera.lookAt(0, 0, 0);
  }

  _createLights() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.PointLight(0xFFFFFF, 3.0, 0, 0); // Decay 0 para que la luz llegue a todos los planetas
    this.sunLight.position.set(0, 0, 0);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.scene.add(this.sunLight);
  }

  _createSun() {
    const textureLoader = new THREE.TextureLoader();
    const geometry = new THREE.SphereGeometry(SUN_CONFIG.radius, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      color: SUN_CONFIG.color,
      emissive: new THREE.Color(0xFF8800),
      emissiveIntensity: 2.0,
      roughness: 1.0,
    });

    textureLoader.load(TEXTURE_PATHS.Sun, (tex) => {
      material.map = tex;
      material.emissiveMap = tex;
      material.needsUpdate = true;
    });

    this.sunMesh = new THREE.Mesh(geometry, material);
    this.sunMesh.userData = { name: 'Sol', config: SUN_CONFIG };
    this.scene.add(this.sunMesh);

    this.sunGlow = createSunGlow(this.scene, 24);
  }

  _createPlanets() {
    const textureLoader = new THREE.TextureLoader();

    BASIC_PLANETS.forEach((config) => {
      // Normal (dimmed) orbit ring
      const ring = createOrbitRing(config.orbitRadius, 0x334466);
      this.scene.add(ring);
      this.orbitRings.push(ring);

      // Bright orbit ring shown when selected
      const orbitHighlight = createOrbitRingHighlight(
        config.orbitRadius,
        config.color || 0xffffff
      );
      this.scene.add(orbitHighlight);

      const { mesh, pivot, moons } = createPlanet(config, textureLoader);
      pivot.rotation.y = Math.random() * Math.PI * 2;
      this.scene.add(pivot);

      // Selection halo sprite (attached to the mesh's world position in animate)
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
          // The moon pivot is already at planet position, ring orbits around it
          const mHighlight = createOrbitRingHighlight(
            m.config.orbitRadius,
            m.config.color || 0xcccccc
          );
          mHighlight.visible = false;
          m.pivot.add(mHighlight);
          moonOrbitHighlights.push(mHighlight);
        });
      }

      this.planetMeshes.push({ mesh, pivot, config, moons, orbitHighlight, selectionGlow, moonOrbitHighlights });
    });
  }

  _createStarfield() {
    createStarfield(this.scene, 8000);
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
      
      const clickableMoons = this.planetMeshes.flatMap(p =>
        p.moons ? p.moons.flatMap(m => [m.mesh, m.collider].filter(Boolean)) : []
      );
      const clickable = [this.sunMesh, ...this.planetMeshes.map(p => p.mesh), ...clickableMoons];
      
      const hits = this.raycaster.intersectObjects(clickable);
      if (hits.length > 0) {
        const obj = hits[0].object;
        this._selectObject(obj);
        if (this.uiCallbacks.onPlanetClick) {
          // Enrich config for moons so info panel can show a back-button
          const cfg = obj.userData.isMoon
            ? { ...obj.userData.config, isMoon: true, parentPlanet: obj.userData.parentPlanet }
            : obj.userData.config;
          this.uiCallbacks.onPlanetClick(obj.userData.name, cfg);
        }
      } else {
        // Click on empty space — deselect
        this._clearSelection();
      }
    });
  }

  /** Highlight the clicked planet / sun / moon and its orbit. */
  _selectObject(obj) {
    this._clearSelection();

    // Sun selected
    if (obj === this.sunMesh) {
      if (!this._sunSelectionGlow) {
        this._sunSelectionGlow = createSelectionGlow(SUN_CONFIG.radius, '#FDB813');
        this.sunMesh.add(this._sunSelectionGlow);
      }
      this._sunSelectionGlow.visible = true;
      this.selectedEntry = { isSun: true };
      return;
    }

    // Moon selected — highlight moon itself
    if (obj.userData.isMoon) {
      const parentName = obj.userData.parentPlanet;
      const planetEntry = this.planetMeshes.find(e => e.config.name === parentName);
      if (planetEntry && planetEntry.moons) {
        const moonEntry = planetEntry.moons.find(m => m.mesh === obj || m.collider === obj);
        if (moonEntry) {
          this._applySelection(moonEntry, true); // true means it's a moon
          return;
        }
      }
    }

    // Planet selected
    const entry = this.planetMeshes.find(e => e.mesh === obj);
    if (entry) this._applySelection(entry, false);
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

  start() {
    this.isRunning = true;
    this.clock.start();
    this._animate();
  }

  pause() {
    this.isRunning = false;
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.clock.stop();
  }

  resume() {
    if (!this.isRunning) {
      this.isRunning = true;
      this.clock.start();
      this._animate();
    }
  }

  setSpeed(multiplier) {
    this.speedMultiplier = multiplier;
  }

  /** Simulate a click on a planet by name (used by moon back-button in UI). */
  focusOnPlanet(name) {
    if (name === 'Sol') {
      this._selectObject(this.sunMesh);
      if (this.uiCallbacks.onPlanetClick) {
        this.uiCallbacks.onPlanetClick('Sol', SUN_CONFIG);
      }
      return;
    }
    const entry = this.planetMeshes.find(e => e.config.name === name);
    if (entry) {
      this._selectObject(entry.mesh);
      if (this.uiCallbacks.onPlanetClick) {
        this.uiCallbacks.onPlanetClick(entry.config.name, entry.config);
      }
    }
  }

  /** Focus on a specific moon by name. */
  focusOnMoon(moonName, planetName) {
    const planetEntry = this.planetMeshes.find(e => e.config.name === planetName);
    if (planetEntry && planetEntry.moons) {
      const moonEntry = planetEntry.moons.find(m => m.config.name === moonName);
      if (moonEntry) {
        this._selectObject(moonEntry.mesh);
      }
    }
  }

  _animate() {
    if (!this.isRunning) return;
    this.animationId = requestAnimationFrame(() => this._animate());
    const delta = this.clock.getDelta();
    const t = Date.now() * 0.002;

    this.sunMesh.rotation.y += 0.001 * delta * 60;

    this.planetMeshes.forEach(({ mesh, pivot, config, moons, selectionGlow }) => {
      pivot.rotation.y += config.orbitSpeed * 0.005 * delta * 60 * this.speedMultiplier;
      mesh.rotation.y += config.rotationSpeed * 60 * delta;
      
      // Animación de nubes
      if (mesh.userData.clouds) {
        mesh.userData.clouds.rotation.y += config.rotationSpeed * 0.5 * 60 * delta;
      }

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

    // Pulse sun glow (and selection glow if sun selected)
    const pulse = 1.0 + 0.05 * Math.sin(t);
    this.sunGlow.scale.set(24 * pulse, 24 * pulse, 1);
    if (this._sunSelectionGlow && this._sunSelectionGlow.visible) {
      const sp = 1.0 + 0.15 * Math.sin(t * 2.5);
      const base = SUN_CONFIG.radius * 3.6;
      this._sunSelectionGlow.scale.set(base * sp, base * sp, 1);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.pause();
    window.removeEventListener('resize', this._resizeHandler);
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
