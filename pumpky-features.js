// pumpky-features.js — новые функции для v1.1.3
const RAIN_VOLUME_KEY = 'pumpky_rain_volume_v1';

function clampRainVolume(val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return 50;
  return Math.min(100, Math.max(0, num));
}

let rainSoundVolume = clampRainVolume(localStorage.getItem(RAIN_VOLUME_KEY) ?? '50');

function getRainSoundVolume() {
  return rainSoundVolume;
}

function setRainSoundVolume(val) {
  rainSoundVolume = clampRainVolume(val);
  localStorage.setItem(RAIN_VOLUME_KEY, String(rainSoundVolume));
  syncRainSoundUI();
  if (typeof syncRainAudio === 'function') {
    syncRainAudio();
  }
}

function syncRainSoundUI() {
  const slider = document.getElementById('rain-volume-slider');
  const valEl = document.getElementById('rain-volume-value');
  const labelEl = document.getElementById('setting-rain-volume-label');
  const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';

  if (labelEl) {
    labelEl.textContent = isEn ? 'Rain sound volume' : 'Шум дождя (громкость)';
  }
  if (slider) {
    slider.value = String(rainSoundVolume);
  }
  if (valEl) {
    valEl.textContent = rainSoundVolume === 0
      ? (isEn ? 'OFF' : 'ВЫКЛ')
      : `${rainSoundVolume}%`;
  }
}

function initRainVolumeControl() {
  const slider = document.getElementById('rain-volume-slider');
  syncRainSoundUI();
  if (!slider) return;

  slider.addEventListener('input', () => {
    setRainSoundVolume(slider.value);
  });
  slider.addEventListener('change', () => {
    if (typeof playButtonClick === 'function') playButtonClick();
  });
}

function syncGoalChipGlow() {
  const chip = document.getElementById('fire-total-minutes');
  if (!chip) return;

  const hasGoal = typeof goalMinutes === 'number' && goalMinutes > 0;
  const anyRunning = typeof state !== 'undefined' && Array.isArray(state.pumpkins)
    ? state.pumpkins.some(p => Boolean(p && p.running && !p.popped))
    : false;
  const workedMins = typeof getTotalWorkedMinutes === 'function' ? getTotalWorkedMinutes() : 0;

  chip.classList.toggle('is-goal-active', Boolean(hasGoal && anyRunning));
  chip.classList.toggle('is-goal-done', Boolean(hasGoal && workedMins >= goalMinutes));
}

function syncAfterReturn() {
  if (typeof state === 'undefined' || !Array.isArray(state.pumpkins)) return;
  if (typeof checkForestChimeByWorkedTime === 'function') checkForestChimeByWorkedTime();
  if (typeof checkSessionGoalReached === 'function') checkSessionGoalReached();
  if (typeof updateTopStatsMeta === 'function') updateTopStatsMeta();
  syncGoalChipGlow();

  const ws = document.getElementById('workspace');
  if (ws && !ws.classList.contains('hidden') && typeof renderGarden === 'function') {
    renderGarden();
  }
}

if (typeof openWorkspace === 'function') {
  const origOpenWorkspace = openWorkspace;
  window.openWorkspace = function (...args) {
    const res = origOpenWorkspace.apply(this, args);
    syncAfterReturn();
    return res;
  };
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    syncAfterReturn();
  }
});

window.PumpkyFeatures = {
  getRainSoundVolume,
  setRainSoundVolume,
  syncRainSoundUI,
  initRainVolumeControl,
  syncGoalChipGlow
};