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
  const workedMins = typeof getTotalWorkedMinutes === 'function' ? getTotalWorkedMinutes() : 0;

  chip.classList.toggle('is-goal-active', hasGoal);
  chip.classList.toggle('is-goal-done', hasGoal && workedMins >= goalMinutes);
  if (!hasGoal) {
    chip.classList.remove('goal-reached');
  }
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

function initTopSoundMenu() {
  const oldBtn = document.getElementById('btn-top-sound');
  const popover = document.getElementById('sound-popover');
  const btnMuteAll = document.getElementById('btn-sound-mute-all');
  const btnOnlySfx = document.getElementById('btn-sound-only-sfx');
  if (!oldBtn || !popover || oldBtn.dataset.soundMenuBound === '1') return;

  const btn = oldBtn.cloneNode(true);
  btn.dataset.soundMenuBound = '1';
  oldBtn.parentNode.replaceChild(btn, oldBtn);

  const isSfxActive = () => (typeof sfxEnabled !== 'undefined' ? Boolean(sfxEnabled) : true);
  const isMusicActive = () => {
    if (typeof sound !== 'undefined' && sound) return Boolean(sound.musicEnabled);
    if (typeof musicEnabled !== 'undefined') return Boolean(musicEnabled);
    return true;
  };

  const setSfxState = (val) => {
    if (typeof sfxEnabled !== 'undefined') sfxEnabled = Boolean(val);
    if (typeof SFX_KEY !== 'undefined') {
      localStorage.setItem(SFX_KEY, String(Boolean(val)));
    }
    if (!val && typeof sound !== 'undefined' && sound && typeof sound.stopIntroSound === 'function') {
      sound.stopIntroSound();
    }
  };

  const setMusicState = (val) => {
    const next = Boolean(val);
    if (typeof sound !== 'undefined' && sound) {
      sound.musicEnabled = next;
      if (next) {
        if (typeof sound.startAmbient === 'function') sound.startAmbient();
      } else {
        if (typeof sound.stopAmbient === 'function') sound.stopAmbient();
      }
    }
    if (typeof musicEnabled !== 'undefined') {
      musicEnabled = next;
    }
  };

  const closeMenu = () => {
    popover.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
  };

  const syncSoundMenuUI = () => {
    const sfxOn = isSfxActive();
    const musicOn = isMusicActive();
    const allMuted = !sfxOn && !musicOn;
    const onlySfx = sfxOn && !musicOn;

    const textEl = document.getElementById('btn-top-sound-text');
    if (textEl) {
      textEl.textContent = allMuted ? 'Без звука ▾' : (onlySfx ? 'Эффекты ▾' : 'Звук ▾');
    }

    const iconSlot = document.getElementById('crow-icon-slot');
    if (iconSlot && typeof createCrowSVG === 'function') {
      iconSlot.innerHTML = createCrowSVG(allMuted);
    }

    btn.classList.toggle('is-muted', allMuted);

    if (btnMuteAll) {
      btnMuteAll.textContent = allMuted ? '🔊 Вкл все звуки' : '🔇 Выкл все звуки';
      btnMuteAll.classList.toggle('is-active', allMuted);
    }

    if (btnOnlySfx) {
      btnOnlySfx.textContent = onlySfx ? '🎵 Музыка + эффекты' : '🔔 Только эффекты';
      btnOnlySfx.classList.toggle('is-active', onlySfx);
    }
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = popover.classList.contains('hidden');
    if (isHidden) {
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
      const allMuted = !isSfxActive() && !isMusicActive();

      if (allMuted) {
        // Включаем всё обратно
        setSfxState(true);
        setMusicState(true);
        if (typeof forestChimeEnabled !== 'undefined') {
          forestChimeEnabled = true;
          if (typeof CHIME_ENABLED_KEY !== 'undefined') {
            localStorage.setItem(CHIME_ENABLED_KEY, 'true');
          }
        }
        if (typeof rainPower !== 'undefined' && rainPower === 0) {
          const savedRain = parseInt(localStorage.getItem('pumpky_muted_prev_rain_v1') || '50', 10);
          rainPower = Number.isFinite(savedRain) && savedRain > 0 ? savedRain : 50;
          if (typeof RAIN_KEY !== 'undefined') localStorage.setItem(RAIN_KEY, String(rainPower));
          if (typeof renderRainDrops === 'function') renderRainDrops();
        }
        if (typeof setRainSoundVolume === 'function' && getRainSoundVolume() === 0) {
          setRainSoundVolume(50);
        }
      } else {
        // Выключаем все звуки
        if (typeof rainPower !== 'undefined' && rainPower > 0) {
          localStorage.setItem('pumpky_muted_prev_rain_v1', String(rainPower));
          rainPower = 0;
          if (typeof RAIN_KEY !== 'undefined') localStorage.setItem(RAIN_KEY, '0');
          if (typeof renderRainDrops === 'function') renderRainDrops();
        }
        setSfxState(false);
        setMusicState(false);
      }

      if (typeof syncRainAudio === 'function') syncRainAudio();
      if (typeof applyLanguageUI === 'function') applyLanguageUI();
      if (typeof syncSettingsControlsUI === 'function') syncSettingsControlsUI();
      if (typeof saveState === 'function') saveState();
      syncSoundMenuUI();
      if (!allMuted === false && typeof playButtonClick === 'function') {
        playButtonClick();
      }
      closeMenu();
    });
  }

  if (btnOnlySfx) {
    btnOnlySfx.addEventListener('click', (e) => {
      e.stopPropagation();
      const onlySfx = isSfxActive() && !isMusicActive();

      if (onlySfx) {
        // Возвращаем музыку + эффекты
        setSfxState(true);
        setMusicState(true);
      } else {
        // Оставляем только эффекты, музыку выключаем
        setSfxState(true);
        setMusicState(false);
      }

      if (typeof syncRainAudio === 'function') syncRainAudio();
      if (typeof applyLanguageUI === 'function') applyLanguageUI();
      if (typeof syncSettingsControlsUI === 'function') syncSettingsControlsUI();
      if (typeof saveState === 'function') saveState();
      syncSoundMenuUI();
      if (typeof playButtonClick === 'function') playButtonClick();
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

window.PumpkyFeatures = {
  getRainSoundVolume,
  setRainSoundVolume,
  syncRainSoundUI,
  initRainVolumeControl,
  syncGoalChipGlow,
  initTopSoundMenu
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTopSoundMenu);
} else {
  initTopSoundMenu();
}