// lightning-effect.js — вспышки молний и раскаты грома
// Гром подчиняется общей звуковой политике (window.PumpkyAudio): «Выкл все звуки» и общая громкость.
(function () {
  if (window.__pumpkyLightningInstalled) return;
  window.__pumpkyLightningInstalled = true;

  const FREQ_KEY = 'pumpky_lightning_freq_v1'; // 0..100 (0 = выкл)
  const VOL_KEY = 'pumpky_lightning_vol_v1';   // 0..100
  const DEFAULT_FREQ = 0;
  const DEFAULT_VOL = 55;

  const THUNDER_PATHS = [
    'Sources/sound/thunder/1.wav',
    'Sources/sound/thunder/2.mp3',
    'Sources/sound/thunder/3.wav'
  ];
  let lastThunderIndex = -1;
  let timerId = null;
  let activeThunder = null;   // текущий <audio> грома, чтобы заглушить его на лету
  let synthGainNode = null;   // текущий синтезированный гром

  function loadNum(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === '') return fallback;
      const n = Number(raw);
      return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveVal(key, val) {
    try {
      localStorage.setItem(key, String(val));
    } catch (_) { }
  }

  function getFreq() {
    return loadNum(FREQ_KEY, DEFAULT_FREQ);
  }

  function getVol() {
    return loadNum(VOL_KEY, DEFAULT_VOL);
  }

  function offLabel() {
    return typeof t === 'function' ? t('lightningOff') : 'ВЫКЛ';
  }

  // Можно ли сейчас греметь и с какой итоговой громкостью (0..1)
  function thunderVolume01() {
    const api = window.PumpkyAudio;
    if (api && !api.canPlayAmbient()) return 0;
    const own = getVol() / 100;
    return api ? api.scaledVol(own) : own;
  }

  function stopThunderNow() {
    if (activeThunder) {
      try {
        activeThunder.pause();
      } catch (_) { }
      activeThunder = null;
    }
    if (synthGainNode) {
      try {
        synthGainNode.gain.cancelScheduledValues(0);
        synthGainNode.gain.value = 0;
      } catch (_) { }
      synthGainNode = null;
    }
  }

  function ensureFlashOverlay() {
    let overlay = document.getElementById('pumpky-lightning-flash');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'pumpky-lightning-flash';
    overlay.className = 'lightning-flash-overlay';
    document.body.appendChild(overlay);
    return overlay;
  }

  function playSynthThunder(vol) {
    try {
      const api = window.PumpkyAudio;
      const ctx = api && typeof api.getAudioContext === 'function' ? api.getAudioContext() : null;
      if (!ctx) return;

      const duration = 1.6 + Math.random() * 1.1;
      const sampleRate = ctx.sampleRate;
      const frameCount = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);

      let lastOut = 0;
      for (let i = 0; i < frameCount; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.03 * white) / 1.03;
        const env = Math.pow(1 - i / frameCount, 1.8);
        const rumblePulse = 0.75 + 0.25 * Math.sin((i / sampleRate) * Math.PI * 7);
        data[i] = lastOut * env * rumblePulse * 3.2;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(190, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + duration);

      const gain = ctx.createGain();
      const peakGain = Math.max(0.002, Math.min(0.85, vol * 0.75));
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(peakGain, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      synthGainNode = gain;
      noise.start();
      noise.stop(ctx.currentTime + duration);
      noise.onended = () => {
        if (synthGainNode === gain) synthGainNode = null;
      };
    } catch (_) { }
  }

  function playThunderSound() {
    // Громкость и mute проверяем в момент удара, а не при планировании
    const vol = thunderVolume01();
    if (vol <= 0.005) return;

    let idx = Math.floor(Math.random() * THUNDER_PATHS.length);
    if (THUNDER_PATHS.length > 1 && idx === lastThunderIndex) {
      idx = (idx + 1) % THUNDER_PATHS.length;
    }
    lastThunderIndex = idx;

    try {
      const audio = new Audio(THUNDER_PATHS[idx]);
      audio.volume = Math.min(1, vol);
      activeThunder = audio;
      audio.addEventListener('ended', () => {
        if (activeThunder === audio) activeThunder = null;
      });
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (activeThunder === audio) activeThunder = null;
          playSynthThunder(thunderVolume01());
        });
      }
    } catch (_) {
      playSynthThunder(vol);
    }
  }

  function triggerLightning() {
    const overlay = ensureFlashOverlay();

    overlay.style.transition = 'opacity 55ms ease-out';
    overlay.style.opacity = String(0.55 + Math.random() * 0.35);

    setTimeout(() => {
      overlay.style.transition = 'opacity 140ms ease-in';
      overlay.style.opacity = '0.08';
    }, 75);

    setTimeout(() => {
      overlay.style.transition = 'opacity 60ms ease-out';
      overlay.style.opacity = String(0.35 + Math.random() * 0.3);
    }, 170);

    setTimeout(() => {
      overlay.style.transition = 'opacity 420ms ease-out';
      overlay.style.opacity = '0';
    }, 240);

    const thunderDelayMs = 220 + Math.floor(Math.random() * 680);
    setTimeout(playThunderSound, thunderDelayMs);

    window.dispatchEvent(new CustomEvent('pumpky:lightning'));
  }

  function getDelayRangeMs(freqPct) {
    if (freqPct <= 0) return null;
    const tt = freqPct / 100;
    const minMs = Math.round(75000 - tt * 68000);
    const maxMs = Math.round(105000 - tt * 92000);
    return [Math.max(5000, minMs), Math.max(8000, maxMs)];
  }

  function scheduleNextLightning() {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
    const range = getDelayRangeMs(getFreq());
    if (!range) return;

    const [minMs, maxMs] = range;
    const waitMs = minMs + Math.floor(Math.random() * (maxMs - minMs + 1));
    timerId = setTimeout(() => {
      triggerLightning();
      scheduleNextLightning();
    }, waitMs);
  }

  function syncUI() {
    const freq = getFreq();
    const vol = getVol();
    const freqSlider = document.getElementById('lightning-freq-slider');
    const freqValue = document.getElementById('lightning-freq-value');
    const volSlider = document.getElementById('thunder-vol-slider');
    const volValue = document.getElementById('thunder-vol-value');
    if (freqSlider) freqSlider.value = String(freq);
    if (freqValue) freqValue.textContent = freq <= 0 ? offLabel() : `${freq}%`;
    if (volSlider) volSlider.value = String(vol);
    if (volValue) volValue.textContent = vol <= 0 ? offLabel() : `${vol}%`;
  }

  function bindControls() {
    const freqSlider = document.getElementById('lightning-freq-slider');
    const volSlider = document.getElementById('thunder-vol-slider');

    if (freqSlider && !freqSlider.dataset.pumpkyBound) {
      freqSlider.dataset.pumpkyBound = '1';
      freqSlider.addEventListener('input', () => {
        saveVal(FREQ_KEY, Math.max(0, Math.min(100, Number(freqSlider.value) || 0)));
        syncUI();
        scheduleNextLightning();
      });
      freqSlider.addEventListener('change', () => {
        if (typeof playButtonClick === 'function') playButtonClick();
      });
    }

    if (volSlider && !volSlider.dataset.pumpkyBound) {
      volSlider.dataset.pumpkyBound = '1';
      volSlider.addEventListener('input', () => {
        saveVal(VOL_KEY, Math.max(0, Math.min(100, Number(volSlider.value) || 0)));
        syncUI();
        if (activeThunder) activeThunder.volume = Math.min(1, thunderVolume01());
      });
      volSlider.addEventListener('change', () => {
        if (typeof playButtonClick === 'function') playButtonClick();
      });
    }
    syncUI();
  }

  // «Выкл все звуки» / общая громкость — глушим или подстраиваем гром, который уже звучит
  window.addEventListener('pumpky:audio-changed', () => {
    const vol = thunderVolume01();
    if (vol <= 0.005) {
      stopThunderNow();
    } else if (activeThunder) {
      activeThunder.volume = Math.min(1, vol);
    }
  });

  // При смене языка обновляем подпись «ВЫКЛ / OFF»
  window.addEventListener('pumpky:lang-changed', syncUI);

  window.PumpkyLightning = {
    triggerNow: triggerLightning,
    setFrequency: (pct) => {
      saveVal(FREQ_KEY, Math.max(0, Math.min(100, Math.round(Number(pct) || 0))));
      syncUI();
      scheduleNextLightning();
    },
    resetToDefaults: () => {
      try {
        localStorage.removeItem(FREQ_KEY);
        localStorage.removeItem(VOL_KEY);
      } catch (_) { }
      stopThunderNow();
      syncUI();
      scheduleNextLightning();
    },
    syncUI
  };

  function init() {
    bindControls();
    scheduleNextLightning();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
