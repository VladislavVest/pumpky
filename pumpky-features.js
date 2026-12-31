// pumpky-features.js — громкость дождя, меню «Звук ▾», подвкладки настроек, переключатели фишек, экспорт/импорт
const RAIN_VOLUME_KEY = 'pumpky_rain_volume_v1';
const SETTINGS_TAB_KEY = 'pumpky_settings_tab_v1';

function tr(key, ...args) {
  if (typeof t === 'function') {
    const val = t(key, ...args);
    if (val !== undefined) return val;
  }
  return key;
}

function clickSfx() {
  if (typeof playButtonClick === 'function') playButtonClick();
}

// ---------- Громкость шума дождя ----------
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
  if (!slider || slider.dataset.rainBound === '1') return;
  slider.dataset.rainBound = '1';

  slider.addEventListener('input', () => {
    setRainSoundVolume(slider.value);
  });
  slider.addEventListener('change', clickSfx);
}

// ---------- Возврат в окно ----------
function syncAfterReturn() {
  if (typeof state === 'undefined' || !Array.isArray(state.pumpkins)) return;
  if (typeof checkForestChimeByWorkedTime === 'function') checkForestChimeByWorkedTime();
  if (typeof checkSessionGoalReached === 'function') checkSessionGoalReached();
  if (typeof updateTopStatsMeta === 'function') updateTopStatsMeta();
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) syncAfterReturn();
});

// ---------- Меню «Звук ▾» ----------
// Работает через window.PumpkyAudio (app.js): «Выкл все звуки» ставит общий mute
// и НЕ меняет ни силу дождя, ни настройки эффектов/музыки/ворона.
function audioApi() {
  return window.PumpkyAudio || null;
}

function syncSoundMenuUI() {
  const api = audioApi();
  const btn = document.getElementById('btn-top-sound');
  if (!api || !btn) return;
  const btnMuteAll = document.getElementById('btn-sound-mute-all');
  const btnOnlySfx = document.getElementById('btn-sound-only-sfx');

  const muted = api.isMuted();
  const onlySfx = !muted && api.isSfxEnabled() && !api.isMusicEnabled();

  const textEl = document.getElementById('btn-top-sound-text');
  if (textEl) {
    textEl.textContent = muted ? tr('soundMenuOff') : (onlySfx ? tr('soundMenuSfx') : tr('soundMenuOn'));
  }
  const iconSlot = document.getElementById('crow-icon-slot');
  if (iconSlot && typeof createCrowSVG === 'function') {
    iconSlot.innerHTML = createCrowSVG(muted);
  }
  btn.classList.toggle('is-muted', muted);

  if (btnMuteAll) {
    btnMuteAll.textContent = muted ? tr('unmuteAll') : tr('muteAll');
    btnMuteAll.classList.toggle('is-active', muted);
  }
  if (btnOnlySfx) {
    btnOnlySfx.textContent = onlySfx ? tr('musicAndSfx') : tr('onlySfx');
    btnOnlySfx.classList.toggle('is-active', onlySfx);
  }

  const masterBtn = document.getElementById('btn-master-mute');
  if (masterBtn) {
    masterBtn.textContent = muted ? tr('sfxOff') : tr('sfxOn');
    masterBtn.classList.toggle('is-off', muted);
  }
}

function afterSoundChange() {
  if (typeof applyLanguageUI === 'function') applyLanguageUI();
  syncSoundMenuUI();
}

function initTopSoundMenu() {
  const btn = document.getElementById('btn-top-sound');
  const popover = document.getElementById('sound-popover');
  const btnMuteAll = document.getElementById('btn-sound-mute-all');
  const btnOnlySfx = document.getElementById('btn-sound-only-sfx');
  if (!btn || !popover || btn.dataset.soundMenuBound === '1') return;
  btn.dataset.soundMenuBound = '1';

  const closeMenu = () => {
    popover.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    clickSfx();
    if (popover.classList.contains('hidden')) {
      syncSoundMenuUI();
      popover.classList.remove('hidden');
      btn.setAttribute('aria-expanded', 'true');
    } else {
      closeMenu();
    }
  });

  if (btnMuteAll) {
    btnMuteAll.addEventListener('click', (e) => {
      e.stopPropagation();
      const api = audioApi();
      if (!api) return;
      const willMute = !api.isMuted();
      api.setMuted(willMute);
      if (!willMute) clickSfx();
      afterSoundChange();
      closeMenu();
    });
  }

  if (btnOnlySfx) {
    btnOnlySfx.addEventListener('click', (e) => {
      e.stopPropagation();
      const api = audioApi();
      if (!api) return;
      const onlySfx = !api.isMuted() && api.isSfxEnabled() && !api.isMusicEnabled();
      if (api.isMuted()) api.setMuted(false);
      api.setSfxEnabled(true);
      api.setMusicEnabled(onlySfx);
      clickSfx();
      afterSoundChange();
      closeMenu();
    });
  }

  document.addEventListener('click', (e) => {
    if (!popover.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  syncSoundMenuUI();
}

// ---------- Общая громкость и «Выключить все звуки» в настройках ----------
function initMasterAudioControls() {
  const slider = document.getElementById('master-vol-slider');
  const valueEl = document.getElementById('master-vol-value');
  const muteBtn = document.getElementById('btn-master-mute');
  const api = audioApi();
  if (!api) return;

  const syncSlider = () => {
    const pct = Math.round(api.getMasterVolume() * 100);
    if (slider) slider.value = String(pct);
    if (valueEl) valueEl.textContent = `${pct}%`;
  };

  if (slider && !slider.dataset.bound) {
    slider.dataset.bound = '1';
    slider.addEventListener('input', () => {
      api.setMasterVolume(slider.value);
      syncSlider();
    });
    slider.addEventListener('change', clickSfx);
  }

  if (muteBtn && !muteBtn.dataset.bound) {
    muteBtn.dataset.bound = '1';
    muteBtn.addEventListener('click', () => {
      const willMute = !api.isMuted();
      api.setMuted(willMute);
      if (!willMute) clickSfx();
      afterSoundChange();
    });
  }

  window.addEventListener('pumpky:audio-changed', () => {
    syncSlider();
    syncSoundMenuUI();
  });
  syncSlider();
}

// ---------- Подвкладки настроек ----------
function setSettingsTab(name) {
  const tabs = document.querySelectorAll('.settings-subtab');
  const groups = document.querySelectorAll('.settings-group');
  let found = false;
  tabs.forEach((tab) => {
    const active = tab.dataset.settingsTab === name;
    if (active) found = true;
    tab.classList.toggle('active', active);
  });
  if (!found) name = 'sound';
  groups.forEach((g) => g.classList.toggle('hidden', g.dataset.settingsGroup !== name));
  tabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.settingsTab === name));
  const list = document.querySelector('#panel-settings .settings-list');
  if (list) list.scrollTop = 0;
  try {
    localStorage.setItem(SETTINGS_TAB_KEY, name);
  } catch (_) { }
}

function initSettingsTabs() {
  document.querySelectorAll('.settings-subtab').forEach((tab) => {
    if (tab.dataset.bound) return;
    tab.dataset.bound = '1';
    tab.addEventListener('click', () => {
      clickSfx();
      setSettingsTab(tab.dataset.settingsTab);
    });
  });
  setSettingsTab(localStorage.getItem(SETTINGS_TAB_KEY) || 'sound');
}

// ---------- Переключатели и степперы фишек (data-fun-toggle / data-fun-step) ----------
function funApi() {
  return window.PumpkyFun || null;
}

function syncFunControlsUI() {
  const api = funApi();
  if (!api) return;
  document.querySelectorAll('[data-fun-toggle]').forEach((btn) => {
    const on = Boolean(api.get(btn.dataset.funToggle));
    const isSoundToggle = btn.dataset.funToggle === 'signalsIgnoreMute';
    btn.textContent = on ? tr(isSoundToggle ? 'sfxOn' : 'funOn') : tr(isSoundToggle ? 'sfxOff' : 'funOff');
    btn.classList.toggle('is-off', !on);
  });
  document.querySelectorAll('[data-fun-value]').forEach((el) => {
    el.textContent = `${api.get(el.dataset.funValue)} ${tr('minutesUnit')}`;
  });
  document.querySelectorAll('[data-fun-step]').forEach((btn) => {
    const val = Number(api.get(btn.dataset.funStep)) || 0;
    const dir = Number(btn.dataset.dir);
    btn.disabled = dir < 0 ? val <= Number(btn.dataset.min) : val >= Number(btn.dataset.max);
  });
}

function initFunControls() {
  const api = funApi();
  if (!api) return;

  document.querySelectorAll('[data-fun-toggle]').forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const key = btn.dataset.funToggle;
      api.set(key, !api.get(key));
      clickSfx();
      syncFunControlsUI();
    });
  });

  document.querySelectorAll('[data-fun-step]').forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const key = btn.dataset.funStep;
      const min = Number(btn.dataset.min);
      const max = Number(btn.dataset.max);
      const step = Number(btn.dataset.step) || 1;
      const cur = Number(api.get(key)) || min;
      const next = Math.min(max, Math.max(min, cur + step * Number(btn.dataset.dir)));
      api.set(key, next);
      clickSfx();
      syncFunControlsUI();
    });
  });

  window.addEventListener('pumpky:fun-changed', syncFunControlsUI);
  syncFunControlsUI();
}

// ---------- Экспорт / импорт сохранения ----------
// В файл попадают все ключи Pumpky из localStorage (тыквы, настройки, статистика).
// Свой фон (картинка в IndexedDB) не экспортируется — он может весить мегабайты.
function isPumpkyKey(key) {
  return key && (key.startsWith('pumpky_') || key.startsWith('pump_tracker_'));
}

function exportSave() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (isPumpkyKey(key) && key !== 'pumpky_custom_bg_v1') {
      data[key] = localStorage.getItem(key);
    }
  }
  const payload = {
    app: 'pumpky',
    version: typeof APP_VERSION !== 'undefined' ? APP_VERSION : '',
    exportedAt: new Date().toISOString(),
    data
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  a.href = url;
  a.download = `pumpky-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function importSaveFromText(text, statusBtn) {
  let parsed = null;
  try {
    parsed = JSON.parse(text);
  } catch (_) {
    parsed = null;
  }
  if (!parsed || parsed.app !== 'pumpky' || !parsed.data || typeof parsed.data !== 'object') {
    if (statusBtn) {
      statusBtn.textContent = tr('importError');
      setTimeout(() => { statusBtn.textContent = tr('importBtn'); }, 2200);
    }
    return;
  }
  Object.keys(parsed.data).forEach((key) => {
    if (isPumpkyKey(key) && typeof parsed.data[key] === 'string') {
      localStorage.setItem(key, parsed.data[key]);
    }
  });
  if (statusBtn) statusBtn.textContent = tr('importDone');
  setTimeout(() => window.location.reload(), 700);
}

function initExportImport() {
  const btnExport = document.getElementById('btn-export-save');
  const btnImport = document.getElementById('btn-import-save');
  const input = document.getElementById('import-save-input');

  if (btnExport && !btnExport.dataset.bound) {
    btnExport.dataset.bound = '1';
    btnExport.addEventListener('click', () => {
      clickSfx();
      if (typeof saveState === 'function') saveState();
      exportSave();
    });
  }

  if (btnImport && input && !btnImport.dataset.bound) {
    btnImport.dataset.bound = '1';
    btnImport.addEventListener('click', () => {
      clickSfx();
      input.click();
    });
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => importSaveFromText(String(reader.result || ''), btnImport);
      reader.readAsText(file);
      input.value = '';
    });
  }
}

window.PumpkyFeatures = {
  getRainSoundVolume,
  setRainSoundVolume,
  syncRainSoundUI,
  initRainVolumeControl,
  syncAfterReturn,
  initTopSoundMenu,
  syncSoundMenuUI,
  setSettingsTab,
  syncFunControlsUI
};

function initFeatures() {
  initTopSoundMenu();
  initMasterAudioControls();
  initSettingsTabs();
  initFunControls();
  initExportImport();
  syncSoundMenuUI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFeatures);
} else {
  initFeatures();
}
