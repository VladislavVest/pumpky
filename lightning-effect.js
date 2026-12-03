// lightning-effect.js — вспышки молний, раскаты грома и настройка частоты
(function () {
  if (window.__pumpkyLightningInstalled) return;
  window.__pumpkyLightningInstalled = true;

  const FREQ_KEY = 'pumpky_lightning_freq_v1'; // 0..100 (0 = выкл)
  const VOL_KEY = 'pumpky_lightning_vol_v1';   // 0..100

  const THUNDER_PATHS = [
    'Sourses/sound/thunder/1.wav',
    'Sourses/sound/thunder/2.mp3',
    'Sourses/sound/thunder/3.wav'
  ];
  let lastThunderIndex = -1;

  let timerId = null;
  let audioCtx = null;

  function loadNum(key, fallback, min, max) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === '') return fallback;
      const n = Number(raw);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveVal(key, val) {
    try {
      localStorage.setItem(key, String(val));
    } catch (_) {}
  }

  function ensureFlashOverlay() {
    let overlay = document.getElementById('pumpky-lightning-flash');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'pumpky-lightning-flash';
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'pointer-events:none',
      'z-index:9998',
      'opacity:0',
      'background:radial-gradient(circle at 50% 15%, rgba(224,242,254,0.92), rgba(186,230,253,0.45) 45%, rgba(15,23,42,0) 80%)',
      'transition:opacity 70ms ease-out',
      'mix-blend-mode:screen'
    ].join(';');
    document.body.appendChild(overlay);
    return overlay;
  }

  function playSynthThunder(vol) {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }

      const duration = 1.6 + Math.random() * 1.1;
      const sampleRate = audioCtx.sampleRate;
      const frameCount = Math.floor(sampleRate * duration);
      const buffer = audioCtx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);

      let lastOut = 0;
      for (let i = 0; i < frameCount; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.03 * white) / 1.03;
        const env = Math.pow(1 - i / frameCount, 1.8);
        const rumblePulse = 0.75 + 0.25 * Math.sin((i / sampleRate) * Math.PI * 7);
        data[i] = lastOut * env * rumblePulse * 3.2;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(190, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(55, audioCtx.currentTime + duration);

      const gain = audioCtx.createGain();
      const peakGain = Math.min(0.85, vol * 0.75);
      gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(peakGain, audioCtx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      noise.start();
      noise.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  function playThunderSound(volPercent) {
    const vol = Math.max(0, Math.min(100, Number(volPercent) || 0)) / 100;
    if (vol <= 0.005) return;

    if (typeof window.playThunder === 'function') {
      try {
        window.playThunder(vol);
        return;
      } catch (_) {}
    }

    if (THUNDER_PATHS.length > 0) {
      let idx = Math.floor(Math.random() * THUNDER_PATHS.length);
      if (THUNDER_PATHS.length > 1 && idx === lastThunderIndex) {
        idx = (idx + 1) % THUNDER_PATHS.length;
      }
      lastThunderIndex = idx;

      try {
        const audio = new Audio(THUNDER_PATHS[idx]);
        audio.volume = Math.min(1, vol);
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            playSynthThunder(vol);
          });
        }
        return;
      } catch (_) {}
    }

    playSynthThunder(vol);
  }

  function triggerLightning(volPercent) {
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
    setTimeout(() => {
      playThunderSound(volPercent);
    }, thunderDelayMs);

    window.dispatchEvent(new CustomEvent('pumpky:lightning'));
  }

  function normalizeFreq0to100(rawVal, sliderEl) {
    const num = Number(rawVal);
    if (!Number.isFinite(num) || num <= 0) return 0;
    const maxAttr = sliderEl ? Number(sliderEl.max) : 100;
    if (maxAttr > 0 && maxAttr <= 10) {
      return Math.max(0, Math.min(100, Math.round((num / maxAttr) * 100)));
    }
    return Math.max(0, Math.min(100, Math.round(num)));
  }

  function getDelayRangeMs(freqPct) {
    const pct = normalizeFreq0to100(freqPct);
    if (pct <= 0) return null;

    const t = pct / 100;
    const minMs = Math.round(75000 - t * 68000);
    const maxMs = Math.round(105000 - t * 92000);
    return [Math.max(5000, minMs), Math.max(8000, maxMs)];
  }

  function scheduleNextLightning() {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }

    const freqPct = loadNum(FREQ_KEY, 0, 0, 100);
    const volPercent = loadNum(VOL_KEY, 55, 0, 100);
    const range = getDelayRangeMs(freqPct);
    if (!range) return;

    const [minMs, maxMs] = range;
    const waitMs = minMs + Math.floor(Math.random() * (maxMs - minMs + 1));

    timerId = setTimeout(() => {
      triggerLightning(volPercent);
      scheduleNextLightning();
    }, waitMs);
  }

  function freqLabelText(pct) {
    const val = normalizeFreq0to100(pct);
    if (val <= 0) return 'ВЫКЛ';
    return `${val}%`;
  }

  function findFreqValueLabel(sliderEl) {
    if (!sliderEl) return null;
    const row = sliderEl.closest('.setting-row, .settings-row, div') || sliderEl.parentElement;
    if (!row) return null;
    const candidates = row.querySelectorAll('span, .setting-value, .slider-value, [id*="freq"][id*="val"], [id*="freq"][id*="label"]');
    for (const el of candidates) {
      if (el !== sliderEl && el.tagName !== 'LABEL') {
        return el;
      }
    }
    return null;
  }

  function bindExistingOrCreateControls() {
    const freqVal = loadNum(FREQ_KEY, 0, 0, 100);
    const volVal = loadNum(VOL_KEY, 55, 0, 100);

    let freqSlider = document.getElementById('lightning-freq-slider');
    let freqLabel = document.getElementById('lightning-freq-label');

    if (freqSlider) {
      if (!freqSlider.dataset.pumpkyBound) {
        freqSlider.dataset.pumpkyBound = '1';
        const maxAttr = Number(freqSlider.max) || 100;
        freqSlider.value = String(maxAttr <= 10 ? Math.round((freqVal / 100) * maxAttr) : freqVal);

        if (!freqLabel) {
          freqLabel = findFreqValueLabel(freqSlider);
        }
        if (freqLabel) {
          freqLabel.textContent = freqLabelText(freqVal);
        }

        freqSlider.addEventListener('input', () => {
          const pct = normalizeFreq0to100(freqSlider.value, freqSlider);
          saveVal(FREQ_KEY, pct);
          const lbl = document.getElementById('lightning-freq-label') || findFreqValueLabel(freqSlider);
          if (lbl) lbl.textContent = freqLabelText(pct);
          scheduleNextLightning();
        });
      }
    } else if (!document.getElementById('pumpky-lightning-controls')) {
      const wrap = document.createElement('div');
      wrap.id = 'pumpky-lightning-controls';
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;margin:10px 0;padding-top:8px;border-top:1px solid rgba(255,255,255,0.08);';

      wrap.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <label for="lightning-freq-slider" style="font-size:13px;cursor:pointer;">⚡ Частота молний</label>
          <div style="display:flex;align-items:center;gap:8px;">
            <input id="lightning-freq-slider" type="range" min="0" max="100" step="1" value="${freqVal}" />
            <span id="lightning-freq-label" style="min-width:52px;text-align:right;font-size:12px;opacity:0.9;">${freqLabelText(freqVal)}</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <label for="lightning-vol-slider" style="font-size:13px;cursor:pointer;">🌩 Громкость грома</label>
          <div style="display:flex;align-items:center;gap:8px;">
            <input id="lightning-vol-slider" type="range" min="0" max="100" step="1" value="${volVal}" />
            <span id="lightning-vol-label" style="min-width:52px;text-align:right;font-size:12px;opacity:0.9;">${volVal}%</span>
          </div>
        </div>
      `;

      const rainSplit = document.getElementById('pumpky-rain-split-controls');
      if (rainSplit && rainSplit.parentElement) {
        rainSplit.insertAdjacentElement('afterend', wrap);
      } else {
        document.body.appendChild(wrap);
      }

      freqSlider = document.getElementById('lightning-freq-slider');
      freqLabel = document.getElementById('lightning-freq-label');
      freqSlider.dataset.pumpkyBound = '1';

      freqSlider.addEventListener('input', () => {
        const pct = normalizeFreq0to100(freqSlider.value, freqSlider);
        saveVal(FREQ_KEY, pct);
        if (freqLabel) freqLabel.textContent = freqLabelText(pct);
        scheduleNextLightning();
      });
    }

    const volSlider = document.getElementById('lightning-vol-slider') || document.getElementById('thunder-vol-slider');
    const volLabel = document.getElementById('lightning-vol-label') || (volSlider ? findFreqValueLabel(volSlider) : null);
    if (volSlider && !volSlider.dataset.pumpkyBound) {
      volSlider.dataset.pumpkyBound = '1';
      volSlider.value = String(volVal);
      if (volLabel) volLabel.textContent = `${volVal}%`;

      volSlider.addEventListener('input', () => {
        const v = Math.max(0, Math.min(100, Number(volSlider.value) || 0));
        saveVal(VOL_KEY, v);
        if (volLabel) volLabel.textContent = `${v}%`;
      });
    }
  }

  window.PumpkyLightning = {
    triggerNow: () => triggerLightning(loadNum(VOL_KEY, 55, 0, 100)),
    setFrequency: (pct) => {
      const clean = normalizeFreq0to100(pct);
      saveVal(FREQ_KEY, clean);
      const sl = document.getElementById('lightning-freq-slider');
      const lb = document.getElementById('lightning-freq-label') || (sl ? findFreqValueLabel(sl) : null);
      if (sl) {
        const maxAttr = Number(sl.max) || 100;
        sl.value = String(maxAttr <= 10 ? Math.round((clean / 100) * maxAttr) : clean);
      }
      if (lb) lb.textContent = freqLabelText(clean);
      scheduleNextLightning();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      bindExistingOrCreateControls();
      scheduleNextLightning();
    });
  } else {
    bindExistingOrCreateControls();
    scheduleNextLightning();
  }

  const obs = new MutationObserver(() => {
    bindExistingOrCreateControls();
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
})();
