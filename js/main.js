
import { Scene1 } from './scene1.js';
import { Scene2 } from './scene2.js';

// ─────────────────────────────────────────────
//  State
// ─────────────────────────────────────────────

let activeScene = null;       // Current scene instance
let currentSceneId = null;    // 'basic' | 'advanced'
let isPaused = false;

// Expose to window so inline legend script can access current scene
Object.defineProperty(window, '_activeScene', { get: () => activeScene });
Object.defineProperty(window, '_currentSceneId', { get: () => currentSceneId });

// ─────────────────────────────────────────────
//  DOM References
// ─────────────────────────────────────────────

const canvasContainer  = document.getElementById('canvas-container');
const loadingOverlay   = document.getElementById('loading-overlay');
const infoPanel        = document.getElementById('info-panel');
const infoPlanetName   = document.getElementById('info-planet-name');
const infoPlanetBody   = document.getElementById('info-planet-body');
const infoPanelClose   = document.getElementById('info-panel-close');

const btnBasic         = document.getElementById('btn-basic');
const btnAdvanced      = document.getElementById('btn-advanced');
const btnPause         = document.getElementById('btn-pause');

const speedSlider      = document.getElementById('speed-slider');
const speedValue       = document.getElementById('speed-value');

// Scene 2-only controls
const advancedControls = document.getElementById('advanced-controls');
const toggleOrbits     = document.getElementById('toggle-orbits');
const lightingSelect   = document.getElementById('lighting-select');
const focusSelect      = document.getElementById('focus-select');

// Transition overlay
const transitionOverlay = document.getElementById('transition-overlay');

// ─────────────────────────────────────────────
//  Scene Switching with Fade Transition
// ─────────────────────────────────────────────

async function switchScene(sceneId) {
  if (sceneId === currentSceneId) return;

  // Fade out
  transitionOverlay.style.opacity = '1';
  transitionOverlay.style.pointerEvents = 'all';

  await sleep(500); // Wait for fade-out animation (0.5s CSS transition)

  // Destroy old scene
  if (activeScene) {
    activeScene.dispose();
    activeScene = null;
  }

  // Reset page state
  infoPanel.classList.add('hidden');
  isPaused = false;
  updatePauseButton();

  currentSceneId = sceneId;

  // Show scene-specific controls
  if (sceneId === 'advanced') {
    advancedControls.classList.remove('hidden');
    populateFocusDropdown();
  } else {
    advancedControls.classList.add('hidden');
  }

  // Update nav buttons + ARIA
  btnBasic.classList.toggle('active', sceneId === 'basic');
  btnAdvanced.classList.toggle('active', sceneId === 'advanced');
  btnBasic.setAttribute('aria-pressed', sceneId === 'basic');
  btnAdvanced.setAttribute('aria-pressed', sceneId === 'advanced');

  // Create new scene
  const callbacks = { onPlanetClick: showInfoPanel };
  const speed = parseFloat(speedSlider.value);

  if (sceneId === 'basic') {
    activeScene = new Scene1(canvasContainer, callbacks);
  } else {
    activeScene = new Scene2(canvasContainer, callbacks);
  }

  activeScene.setSpeed(speed);
  activeScene.start();

  // Fade in
  await sleep(50);
  transitionOverlay.style.opacity = '0';
  transitionOverlay.style.pointerEvents = 'none';
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─────────────────────────────────────────────
//  Info Panel
// ─────────────────────────────────────────────

function showInfoPanel(name, config) {
  infoPlanetName.textContent = name;

  if (!config) {
    infoPlanetBody.innerHTML = '<p>Haz clic en un planeta o el Sol para aprender más.</p>';
    infoPanel.classList.remove('hidden');
    return;
  }

  // Construir HTML de información
  const info = config.info || {};
  const rows = [];

  const addRow = (label, value) => {
    if (value !== undefined && value !== null) {
      rows.push(`
        <div class="info-row">
          <span class="info-label">${label}</span>
          <span class="info-value">${value}</span>
        </div>`);
    }
  };

  addRow('Diámetro', info.diameter);
  addRow('Masa', info.mass);
  addRow('Distancia al Sol', info.distanceFromSun);
  addRow('Período Orbital', info.orbitalPeriod);
  addRow('Temp. Superficie', info.surfaceTemp);
  addRow('Lunas conocidas', info.moons !== undefined ? info.moons : undefined);

  const description = info.description || config.description || '';
  const funFact = config.funFact || '';

  // Moon buttons section
  const moonData = config.moonData || (config.isMoon ? null : null);
  let moonSectionHTML = '';
  if (config.moonData && config.moonData.length > 0) {
    const moonBtns = config.moonData.map(moon => `
      <button class="moon-btn" data-moon-name="${moon.name}" title="Ver info de ${moon.name}">
        🌙 ${moon.name}
      </button>
    `).join('');
    moonSectionHTML = `
      <div class="moon-section">
        <div class="moon-section-label">Lunas</div>
        <div class="moon-btn-row">${moonBtns}</div>
      </div>
    `;
  }

  // Back button if viewing a moon
  const backBtn = config.isMoon
    ? `<button id="moon-back-btn" class="moon-back-btn" title="Volver al planeta">← Volver</button>`
    : '';

  infoPlanetBody.innerHTML = `
    ${backBtn}
    ${rows.join('')}
    ${description ? `<p class="info-description">${description}</p>` : ''}
    ${funFact ? `<p class="info-funfact">💡 ${funFact}</p>` : ''}
    ${moonSectionHTML}
  `;

  // Wire moon buttons
  infoPlanetBody.querySelectorAll('.moon-btn').forEach(btn => {
    const moonName = btn.dataset.moonName;
    btn.addEventListener('click', () => {
      const moon = config.moonData.find(m => m.name === moonName);
      if (moon) {
        // Find parent name (it's the current planet's name)
        const parentPlanetName = name; 
        
        // Sincronizar selección en la escena 3D
        if (window._activeScene && window._activeScene.focusOnMoon) {
           window._activeScene.focusOnMoon(moonName, parentPlanetName);
        } else if (window._activeScene && window._activeScene.focusOnPlanet) {
           // Fallback to searching for it as if it were a planet if focusOnMoon not yet impl
           window._activeScene.focusOnPlanet(moonName); 
        }

        showInfoPanel(moonName, { ...moon, isMoon: true, parentPlanet: parentPlanetName });
      }
    });
  });

  // Wire back button
  const backEl = infoPlanetBody.querySelector('#moon-back-btn');
  if (backEl) {
    backEl.addEventListener('click', () => {
      if (window._activeScene) {
        const parentName = config.parentPlanet;
        if (parentName && window._activeScene.focusOnPlanet) {
          window._activeScene.focusOnPlanet(parentName);
        }
      }
    });
  }

  infoPanel.classList.remove('hidden');
}

// ─────────────────────────────────────────────
//  Pause / Resume
// ─────────────────────────────────────────────

function togglePause() {
  if (!activeScene) return;
  isPaused = !isPaused;
  isPaused ? activeScene.pause() : activeScene.resume();
  updatePauseButton();
}

function updatePauseButton() {
  btnPause.innerHTML = isPaused
    ? '<span class="btn-icon">▶</span> Reanudar'
    : '<span class="btn-icon">⏸</span> Pausar';
  btnPause.classList.toggle('paused', isPaused);
}

// ─────────────────────────────────────────────
//  Speed Slider
// ─────────────────────────────────────────────

speedSlider.addEventListener('input', () => {
  const val = parseFloat(speedSlider.value);
  speedValue.textContent = val.toFixed(1) + 'x';
  if (activeScene) activeScene.setSpeed(val);
});

// ─────────────────────────────────────────────
//  Advanced Controls
// ─────────────────────────────────────────────

toggleOrbits.addEventListener('change', () => {
  if (activeScene && currentSceneId === 'advanced') {
    activeScene.toggleOrbits(toggleOrbits.checked);
  }
});

lightingSelect.addEventListener('change', () => {
  if (activeScene && currentSceneId === 'advanced') {
    activeScene.setLightingMode(lightingSelect.value);
  }
});

function populateFocusDropdown() {
  import('./planets.js').then(({ ADVANCED_PLANETS }) => {
    focusSelect.innerHTML = '<option value="">Enfocar planeta…</option>';
    ADVANCED_PLANETS.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.name;
      opt.textContent = p.name;
      focusSelect.appendChild(opt);
    });
  });
}

focusSelect.addEventListener('change', () => {
  const name = focusSelect.value;
  if (name && activeScene && currentSceneId === 'advanced') {
    activeScene.focusOnPlanet(name);
    focusSelect.value = '';
  }
});

// ─────────────────────────────────────────────
//  Button Event Listeners
// ─────────────────────────────────────────────

btnBasic.addEventListener('click', () => switchScene('basic'));
btnAdvanced.addEventListener('click', () => switchScene('advanced'));
btnPause.addEventListener('click', togglePause);
infoPanelClose.addEventListener('click', () => infoPanel.classList.add('hidden'));

// Close info panel on escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') infoPanel.classList.add('hidden');
  if (e.key === ' ') { e.preventDefault(); togglePause(); }
});

// ─────────────────────────────────────────────
//  Startup
// ─────────────────────────────────────────────

// Hide loading overlay after a brief moment
window.addEventListener('load', () => {
  setTimeout(() => {
    loadingOverlay.style.opacity = '0';
    setTimeout(() => { loadingOverlay.style.display = 'none'; }, 600);
    // Start with the basic scene
    switchScene('basic');
  }, 1200);
});
