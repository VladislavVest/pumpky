// pumpky-visuals.js — живой лес: день и ночь, фаза луны, звёзды, туман от мыши, ворон на ветке,
// летучие мыши, котик, пасхалка «boo», комбо и золотые тыквы. Каждая фишка включается в настройках.
(function () {
  if (window.__pumpkyVisualsInstalled) return;
  window.__pumpkyVisualsInstalled = true;

  function fun(key) {
    return window.PumpkyFun ? Boolean(window.PumpkyFun.get(key)) : true;
  }

  function tr(key, ...args) {
    if (typeof t === 'function') {
      const v = t(key, ...args);
      if (v !== undefined) return v;
    }
    return key;
  }

  function canSfx() {
    return window.PumpkyAudio ? window.PumpkyAudio.canPlaySfx() : true;
  }

  function audioCtx() {
    return window.PumpkyAudio && window.PumpkyAudio.getAudioContext ? window.PumpkyAudio.getAudioContext() : null;
  }

  function masterVol() {
    return window.PumpkyAudio ? window.PumpkyAudio.getMasterVolume() : 1;
  }

  const sceneBg = document.getElementById('scene-bg');

  // ---------- День и ночь ----------
  function timeOfDay(hour) {
    if (hour >= 21 || hour < 5) return 'night';
    if (hour < 8) return 'dawn';
    if (hour < 17) return 'day';
    return 'dusk';
  }

  function ensureStars() {
    const layer = document.getElementById('stars-layer');
    if (!layer || layer.childElementCount > 0) return;
    for (let i = 0; i < 70; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      s.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      s.style.top = `${(Math.random() * 42).toFixed(2)}%`;
      s.style.setProperty('--star-size', `${(1 + Math.random() * 1.8).toFixed(1)}px`);
      s.style.setProperty('--twinkle-dur', `${(2.5 + Math.random() * 4).toFixed(1)}s`);
      s.style.setProperty('--twinkle-delay', `${(-Math.random() * 6).toFixed(1)}s`);
      layer.appendChild(s);
    }
  }

  function applyDayNight() {
    const body = document.body;
    ['tod-night', 'tod-dawn', 'tod-day', 'tod-dusk'].forEach((c) => body.classList.remove(c));
    if (!fun('dayNight')) return;
    ensureStars();
    body.classList.add(`tod-${timeOfDay(new Date().getHours())}`);
  }

  // ---------- Фаза луны ----------
  function moonPhase(date = new Date()) {
    const synodic = 29.530588853;
    const ref = Date.UTC(2000, 0, 6, 18, 14);
    const days = (date.getTime() - ref) / 86400000;
    const age = ((days % synodic) + synodic) % synodic;
    const illum = (1 - Math.cos((2 * Math.PI * age) / synodic)) / 2;
    return { illum, waxing: age < synodic / 2 };
  }

  function applyMoon() {
    const wrap = document.getElementById('moon-wrap');
    const shadow = document.getElementById('moon-shadow');
    if (!wrap || !shadow) return;
    const isDay = fun('dayNight') && timeOfDay(new Date().getHours()) === 'day';
    if (!fun('moonPhase')) {
      wrap.style.opacity = isDay ? '0.35' : '';
      shadow.style.display = 'none';
      return;
    }
    const { illum, waxing } = moonPhase();
    wrap.style.opacity = String(((0.3 + 0.7 * illum) * (isDay ? 0.35 : 1)).toFixed(2));
    if (illum > 0.97) {
      shadow.style.display = 'none';
      return;
    }
    shadow.style.display = '';
    // Тень сбоку диска: растущая луна освещена справа, убывающая — слева
    // Сдвиг тени на долю освещённости: тонкий серп = тень почти на весь диск
    const lit = illum * 100;
    shadow.style.setProperty('--shadow-shift', `${(waxing ? -lit : lit).toFixed(1)}%`);
  }

  // ---------- Туман расходится от мыши ----------
  const mist = sceneBg ? sceneBg.querySelector('.mist') : null;
  const mistPos = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  let mistRaf = null;

  function stepMist() {
    mistPos.x += (mistPos.tx - mistPos.x) * 0.12;
    mistPos.y += (mistPos.ty - mistPos.y) * 0.12;
    if (mist) {
      mist.style.setProperty('--mx', `${mistPos.x.toFixed(1)}px`);
      mist.style.setProperty('--my', `${mistPos.y.toFixed(1)}px`);
    }
    if (Math.abs(mistPos.tx - mistPos.x) > 0.5 || Math.abs(mistPos.ty - mistPos.y) > 0.5) {
      mistRaf = requestAnimationFrame(stepMist);
    } else {
      mistRaf = null;
    }
  }

  function applyMistMouse() {
    if (!mist) return;
    mist.classList.toggle('is-mouse-reactive', fun('mistMouse'));
  }

  document.addEventListener('mousemove', (e) => {
    if (!mist || !fun('mistMouse')) return;
    const rect = mist.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) * (mist.offsetWidth / rect.width);
    const ny = (e.clientY - rect.top) * (mist.offsetHeight / rect.height);
    if (mistPos.x < -5000) {
      mistPos.x = nx;
      mistPos.y = ny;
    }
    mistPos.tx = nx;
    mistPos.ty = ny;
    if (!mistRaf) mistRaf = requestAnimationFrame(stepMist);
  });

  // ---------- Ворон на камне (дозор) ----------
  // Сидит на камне, пока включён дозор. Клик — каркает (каждый раз по-разному),
  // взлетает, делает круг по случайной траектории и возвращается на камень.
  const CROW_PERCH = { x: 924, y: 506 }; // левый верх ворона, лапы стоят на камне back.png

  const CROW_PERCHED_SVG = `
    <svg class="crow-perched" width="80" height="64" viewBox="0 0 80 64" fill="none">
      <path d="M26 40 L4 50 L7 53 L3 57 L12 55 L11 59 L30 46 Z" fill="#0a0d16" stroke="#8ea2c4" stroke-opacity="0.35" stroke-width="0.8"/>
      <path d="M50 16 C58 20, 60 30, 56 38 C52 45, 42 48, 32 46 C26 45, 22 42, 24 36 C27 27, 36 18, 50 16 Z" fill="#0b0f1a" stroke="#8ea2c4" stroke-opacity="0.45" stroke-width="0.9"/>
      <path d="M48 22 C40 22, 30 28, 26 38 C24 43, 20 48, 14 52 C24 50, 34 46, 42 40 C48 35, 51 28, 48 22 Z" fill="#141b2b"/>
      <path d="M40 30 C34 35, 28 41, 20 48 M44 33 C38 38, 32 43, 25 48" stroke="#2c3a55" stroke-width="1" stroke-linecap="round"/>
      <path d="M46 20 C46 12, 52 7, 58 8 C63 9, 65 13, 64 17 C63 21, 58 24, 52 24 Z" fill="#0b0f1a" stroke="#8ea2c4" stroke-opacity="0.45" stroke-width="0.9"/>
      <path class="crow-beak-top" d="M61 11 C66 11, 72 13, 78 17 C72 17, 66 17, 62 17 Z" fill="#1f2937" stroke="#64748b" stroke-opacity="0.5" stroke-width="0.6"/>
      <path class="crow-beak-bottom" d="M62 17 C67 17, 72 17.5, 76 18 C71 20, 66 20.5, 62 19.5 Z" fill="#111827"/>
      <circle cx="57" cy="13" r="1.9" fill="#1e293b"/>
      <circle cx="57.6" cy="12.4" r="0.7" fill="#e2e8f0"/>
      <path d="M40 46 L39 58 M39 58 L35 61 M39 58 L42 61 M39 58 L38.5 61.5 M47 44 L48 58 M48 58 L44 61 M48 58 L51 61 M48 58 L47.5 61.5" stroke="#3b4a63" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;

  const CROW_FLYING_SVG = `
    <svg class="crow-flying" width="100" height="70" viewBox="0 0 100 70" fill="none">
      <g class="crow-wing crow-wing-back">
        <path d="M66 40 C64 29, 58 17, 50 7 L47 12 L45 6 L42 12 L39 7 L38 14 L34 10 L35 18 C39 27, 44 34, 48 40 Z" fill="#1a2234"/>
      </g>
      <path d="M26 42 L6 34 L9 40 L3 43 L9 46 L6 52 L26 47 Z" fill="#0a0d16" stroke="#8ea2c4" stroke-opacity="0.3" stroke-width="0.7"/>
      <path d="M22 44 C28 36, 46 33, 62 34 C72 35, 78 38, 78 42 C77 47, 66 51, 50 51 C36 51, 26 49, 22 44 Z" fill="#0b0f1a" stroke="#8ea2c4" stroke-opacity="0.4" stroke-width="0.8"/>
      <path d="M70 34 C74 29, 82 29, 85 34 C87 38, 84 43, 78 44 Z" fill="#0b0f1a" stroke="#8ea2c4" stroke-opacity="0.4" stroke-width="0.8"/>
      <path d="M84 33 C89 33, 94 35, 99 38 C94 39, 89 39.5, 85 39.5 Z" fill="#1f2937" stroke="#64748b" stroke-opacity="0.5" stroke-width="0.5"/>
      <circle cx="80.5" cy="34" r="1.5" fill="#1e293b"/>
      <circle cx="81" cy="33.5" r="0.6" fill="#e2e8f0"/>
      <path d="M44 50 L40 56 M50 51 L47 57" stroke="#3b4a63" stroke-width="1.4" stroke-linecap="round"/>
      <g class="crow-wing crow-wing-front">
        <path d="M60 41 C58 29, 50 16, 40 5 L37 11 L34 4 L31 11 L27 5 L26 13 L21 9 L22 18 C27 28, 34 35, 40 41 Z" fill="#0b0f1a" stroke="#8ea2c4" stroke-opacity="0.45" stroke-width="0.8"/>
        <path d="M52 38 C48 30, 42 22, 35 14 M46 39 C41 32, 35 25, 28 18" stroke="#2c3a55" stroke-width="0.9" stroke-linecap="round"/>
      </g>
    </svg>`;

  let crowEl = null;
  let crowFlying = false;
  let crowCawTimer = null;

  // Разное карканье из одного crow.wav: высота тона, скорость, громкость, 1–3 «кар» подряд
  function playCrowCaws() {
    if (!canSfx()) return;
    const count = Math.random() < 0.5 ? 1 : (Math.random() < 0.6 ? 2 : 3);
    let delay = 0;
    for (let i = 0; i < count; i++) {
      const rate = 0.78 + Math.random() * 0.5;
      setTimeout(() => {
        try {
          const a = new Audio('Sources/sound/crow.wav');
          a.preservesPitch = false;
          a.mozPreservesPitch = false;
          a.webkitPreservesPitch = false;
          a.playbackRate = rate;
          const base = 0.18 + Math.random() * 0.14;
          a.volume = window.PumpkyAudio ? window.PumpkyAudio.scaledVol(base) : base;
          const p = a.play();
          if (p && typeof p.catch === 'function') p.catch(() => { });
        } catch (_) { }
      }, delay);
      delay += 260 + Math.random() * 380;
    }
  }

  function cawAnimation() {
    if (!crowEl) return;
    crowEl.classList.remove('is-cawing');
    void crowEl.offsetWidth;
    crowEl.classList.add('is-cawing');
    clearTimeout(crowCawTimer);
    crowCawTimer = setTimeout(() => crowEl && crowEl.classList.remove('is-cawing'), 1500);
  }

  function setCrowPos(x, y, facingLeft) {
    crowEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scaleX(${facingLeft ? -1 : 1})`;
  }

  function cubic(p0, p1, p2, p3, tt) {
    const u = 1 - tt;
    return u * u * u * p0 + 3 * u * u * tt * p1 + 3 * u * tt * tt * p2 + tt * tt * tt * p3;
  }

  function rnd(a, b) {
    return a + Math.random() * (b - a);
  }

  // Случайный облёт: 2–3 кривые Безье через случайные точки неба, конец — снова камень
  function buildFlightPath() {
    const start = { x: CROW_PERCH.x, y: CROW_PERCH.y };
    const pts = [start];
    // Круг над лесом: случайный центр, радиусы и направление — каждый раз новая траектория
    const hops = 2 + Math.floor(Math.random() * 3);
    const cx = rnd(380, 760);
    const cy = rnd(170, 300);
    const rx = rnd(260, 420);
    const ry = rnd(110, 170);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const a0 = Math.atan2(start.y - cy, start.x - cx);
    for (let i = 1; i <= hops; i++) {
      const a = a0 + dir * (Math.PI * 2 * i) / (hops + 1) + rnd(-0.35, 0.35);
      pts.push({
        x: Math.max(40, Math.min(1060, cx + Math.cos(a) * rx * rnd(0.8, 1.15))),
        y: Math.max(30, Math.min(420, cy + Math.sin(a) * ry * rnd(0.8, 1.2)))
      });
    }
    pts.push({ x: CROW_PERCH.x, y: CROW_PERCH.y });
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      segs.push({
        p0: a,
        c1: { x: a.x + rnd(-120, 120), y: a.y + rnd(-120, 60) },
        c2: { x: b.x + rnd(-120, 120), y: b.y + rnd(-120, 60) },
        p3: b
      });
    }
    // Взлёт вверх и посадка сверху выглядят естественнее
    segs[0].c1 = { x: start.x + rnd(-60, 60), y: start.y - rnd(120, 220) };
    segs[segs.length - 1].c2 = { x: start.x + rnd(-80, 80), y: start.y - rnd(140, 240) };
    return segs;
  }

  function flyAround() {
    if (!crowEl || crowFlying) return;
    crowFlying = true;
    playCrowCaws();
    crowEl.classList.add('is-flying');
    const segs = buildFlightPath();
    const segDur = rnd(1300, 1900);
    const total = segDur * segs.length;
    const startAt = performance.now();
    let prevX = CROW_PERCH.x;

    const step = (now) => {
      if (!crowEl) return;
      const raw = Math.min(1, (now - startAt) / total);
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const pos = eased * segs.length;
      const idx = Math.min(segs.length - 1, Math.floor(pos));
      const local = pos - idx;
      const s = segs[idx];
      const x = cubic(s.p0.x, s.c1.x, s.c2.x, s.p3.x, local);
      const y = cubic(s.p0.y, s.c1.y, s.c2.y, s.p3.y, local);
      setCrowPos(x, y, x < prevX - 0.2);
      if (Math.abs(x - prevX) > 0.2) crowEl.dataset.dir = x < prevX ? 'left' : 'right';
      prevX = x;
      if (raw < 1) {
        requestAnimationFrame(step);
      } else {
        crowFlying = false;
        crowEl.classList.remove('is-flying');
        setCrowPos(CROW_PERCH.x, CROW_PERCH.y, false);
        crowEl.classList.add('is-landing');
        setTimeout(() => crowEl && crowEl.classList.remove('is-landing'), 450);
      }
    };
    requestAnimationFrame(step);
  }

  function ensureCrow() {
    if (crowEl) return crowEl;
    crowEl = document.createElement('div');
    crowEl.id = 'crow-perch';
    crowEl.className = 'crow-actor';
    crowEl.innerHTML = CROW_PERCHED_SVG + CROW_FLYING_SVG;
    crowEl.title = 'Кар!';
    crowEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      flyAround();
    });
    document.body.appendChild(crowEl);
    setCrowPos(CROW_PERCH.x, CROW_PERCH.y, false);
    return crowEl;
  }

  function syncCrow() {
    const patrolOn = typeof forestChimeEnabled !== 'undefined' ? Boolean(forestChimeEnabled) : true;
    const show = fun('crowPerch') && patrolOn;
    if (!show && !crowEl) return;
    const el = ensureCrow();
    if (crowFlying) return;
    el.classList.toggle('hidden', !show);
  }

  window.addEventListener('pumpky:patrol', () => {
    if (!fun('crowPerch') || !crowEl || crowFlying) return;
    cawAnimation();
  });

  // ---------- Сугробы: снег копится внизу, зажатая ЛКМ расчищает ----------
  const SNOW_H = 150;          // высота холста
  const SNOW_MAX = 78;         // максимальная высота сугроба
  const COL_W = 4;
  let snowCanvas = null;
  let snowCtx = null;
  let snowHeights = null;
  let snowPuffs = [];
  let snowRaf = null;
  let snowAccumTimer = null;
  let mouseDown = false;

  function snowActive() {
    const leaves = typeof leavesCount !== 'undefined' ? leavesCount : 2;
    const winter = typeof getSeason === 'function' ? getSeason() === 'winter' : false;
    return fun('seasonal') && fun('snowPile') && winter && leaves > 0;
  }

  function ensureSnowCanvas() {
    if (snowCanvas) return;
    snowCanvas = document.createElement('canvas');
    snowCanvas.className = 'snow-pile-canvas';
    snowCanvas.width = 1160;
    snowCanvas.height = SNOW_H;
    document.body.appendChild(snowCanvas);
    snowCtx = snowCanvas.getContext('2d');
    snowHeights = new Float32Array(Math.ceil(1160 / COL_W) + 1);
  }

  function drawSnow() {
    if (!snowCtx) return;
    const ctx = snowCtx;
    ctx.clearRect(0, 0, 1160, SNOW_H);
    const n = snowHeights.length;
    const grad = ctx.createLinearGradient(0, SNOW_H - SNOW_MAX, 0, SNOW_H);
    grad.addColorStop(0, 'rgba(241, 245, 255, 0.95)');
    grad.addColorStop(1, 'rgba(186, 204, 235, 0.9)');
    ctx.beginPath();
    ctx.moveTo(0, SNOW_H);
    for (let i = 0; i < n; i++) {
      ctx.lineTo(i * COL_W, SNOW_H - snowHeights[i]);
    }
    ctx.lineTo(1160, SNOW_H);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.shadowColor = 'rgba(219, 234, 254, 0.55)';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;

    // искорки на снегу
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 3; i < n; i += 7) {
      if (snowHeights[i] > 6 && ((i * 7919 + Math.floor(performance.now() / 700)) % 11 === 0)) {
        ctx.fillRect(i * COL_W, SNOW_H - snowHeights[i] + 3, 1.5, 1.5);
      }
    }

    // снежная пыль из-под «лопаты»
    snowPuffs = snowPuffs.filter((p) => p.life > 0);
    snowPuffs.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life -= 1;
      ctx.fillStyle = `rgba(241, 245, 255, ${Math.max(0, p.life / 40).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function snowLoop() {
    drawSnow();
    if (snowPuffs.length > 0 || mouseDown) {
      snowRaf = requestAnimationFrame(snowLoop);
    } else {
      snowRaf = null;
    }
  }

  function requestSnowDraw() {
    if (!snowRaf) snowRaf = requestAnimationFrame(snowLoop);
  }

  function accumulateSnow() {
    if (!snowActive() || document.hidden) return;
    const leaves = typeof leavesCount !== 'undefined' ? leavesCount : 2;
    const n = snowHeights.length;
    const drops = 16 + leaves * 14;
    for (let k = 0; k < drops; k++) {
      const i = Math.floor(Math.random() * n);
      snowHeights[i] = Math.min(SNOW_MAX, snowHeights[i] + 0.35 + Math.random() * 0.5);
    }
    // снег оседает: сглаживаем соседние столбики
    const copy = snowHeights.slice();
    for (let i = 1; i < n - 1; i++) {
      snowHeights[i] = copy[i] * 0.6 + (copy[i - 1] + copy[i + 1]) * 0.2;
    }
    requestSnowDraw();
  }

  function clearSnowAt(clientX, clientY) {
    if (!snowCanvas || !snowActive()) return;
    const rect = snowCanvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (y < SNOW_H - SNOW_MAX - 30 || x < -40 || x > 1200) return;
    const radius = 42;
    const n = snowHeights.length;
    let removed = 0;
    for (let i = Math.max(0, Math.floor((x - radius) / COL_W)); i <= Math.min(n - 1, Math.ceil((x + radius) / COL_W)); i++) {
      const dx = Math.abs(i * COL_W - x) / radius;
      const cut = (1 - dx * dx) * 9;
      if (cut > 0 && snowHeights[i] > 0) {
        const before = snowHeights[i];
        snowHeights[i] = Math.max(0, snowHeights[i] - cut);
        removed += before - snowHeights[i];
      }
    }
    if (removed > 0.5) {
      for (let k = 0; k < Math.min(6, Math.ceil(removed / 6)); k++) {
        snowPuffs.push({
          x: x + rnd(-14, 14),
          y: SNOW_H - rnd(10, 40),
          vx: rnd(-2.5, 2.5),
          vy: rnd(-4, -1.5),
          r: rnd(1.2, 2.8),
          life: 40
        });
      }
      requestSnowDraw();
    }
  }

  function syncSnowPile() {
    if (snowActive()) {
      ensureSnowCanvas();
      snowCanvas.classList.remove('hidden');
      if (!snowAccumTimer) snowAccumTimer = setInterval(accumulateSnow, 1500);
      requestSnowDraw();
    } else if (snowCanvas) {
      snowCanvas.classList.add('hidden');
      clearInterval(snowAccumTimer);
      snowAccumTimer = null;
      snowHeights.fill(0);
      drawSnow();
    }
  }

  document.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    mouseDown = true;
    clearSnowAt(e.clientX, e.clientY);
  });
  document.addEventListener('mouseup', () => {
    mouseDown = false;
  });
  document.addEventListener('mousemove', (e) => {
    if (!mouseDown || !(e.buttons & 1)) return;
    clearSnowAt(e.clientX, e.clientY);
  });

  // ---------- Летучие мыши ----------
  const BAT_SVG = `
    <svg width="34" height="18" viewBox="0 0 34 18" fill="none">
      <path class="bat-wing bat-wing-l" d="M17 9 C12 2, 6 2, 0 6 C4 7, 5 10, 4 13 C8 10, 12 11, 15 12 Z" fill="#0b0f1a"/>
      <path class="bat-wing bat-wing-r" d="M17 9 C22 2, 28 2, 34 6 C30 7, 29 10, 30 13 C26 10, 22 11, 19 12 Z" fill="#0b0f1a"/>
      <ellipse cx="17" cy="10" rx="3" ry="4" fill="#111827"/>
      <circle cx="16" cy="8.5" r="0.7" fill="#f87171"/>
      <circle cx="18" cy="8.5" r="0.7" fill="#f87171"/>
    </svg>`;

  function releaseBats() {
    if (!fun('bats')) return;
    const count = 7;
    for (let i = 0; i < count; i++) {
      const bat = document.createElement('div');
      bat.className = 'flying-bat';
      bat.innerHTML = BAT_SVG;
      const startY = 520 + Math.random() * 180;
      const endY = -60 - Math.random() * 80;
      bat.style.setProperty('--bat-x0', `${-60 - Math.random() * 120}px`);
      bat.style.setProperty('--bat-y0', `${startY}px`);
      bat.style.setProperty('--bat-x1', `${450 + Math.random() * 300}px`);
      bat.style.setProperty('--bat-y1', `${200 + Math.random() * 200}px`);
      bat.style.setProperty('--bat-x2', `${1220 + Math.random() * 100}px`);
      bat.style.setProperty('--bat-y2', `${endY}px`);
      bat.style.setProperty('--bat-scale', (1.2 + Math.random() * 1).toFixed(2));
      bat.style.animationDelay = `${(i * 0.18 + Math.random() * 0.2).toFixed(2)}s`;
      document.body.appendChild(bat);
      setTimeout(() => bat.remove(), 6000);
    }
  }

  window.addEventListener('pumpky:goal-reached', releaseBats);

  // ---------- Комбо и золотые тыквы ----------
  function cardById(id) {
    return document.querySelector(`.pumpkin-card[data-pumpkin-id="${id}"]`);
  }

  window.addEventListener('pumpky:pop', (e) => {
    const d = e.detail || {};
    const card = cardById(d.id);
    if ((d.combo || 1) >= 2 && fun('combo') && card) {
      const label = document.createElement('div');
      label.className = 'combo-label';
      label.textContent = `x${d.combo}!`;
      card.appendChild(label);
      setTimeout(() => label.remove(), 1400);
    }
    if (d.golden) {
      if (window.PumpkyToast) window.PumpkyToast(tr('goldenToast'), '');
      if (card) {
        const glow = document.createElement('div');
        glow.className = 'golden-sparkles';
        for (let i = 0; i < 12; i++) {
          const s = document.createElement('span');
          s.style.setProperty('--a', `${i * 30}deg`);
          s.style.setProperty('--d', `${40 + Math.random() * 30}px`);
          glow.appendChild(s);
        }
        card.appendChild(glow);
        setTimeout(() => glow.remove(), 1800);
      }
    }
    if (d.allPopped) releaseBats();
  });

  // ---------- Котик ----------
  const CAT_SVG = `
    <svg width="74" height="46" viewBox="0 0 74 46" fill="none">
      <path class="cat-tail" d="M10 22 C2 18, 0 8, 6 4" stroke="#0b0f1a" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="30" cy="25" rx="20" ry="10" fill="#0b0f1a"/>
      <circle cx="54" cy="18" r="9" fill="#0b0f1a"/>
      <path d="M48 12 L49 3 L55 10 Z M56 10 L61 3 L62 12 Z" fill="#0b0f1a"/>
      <circle class="cat-eye" cx="57" cy="17" r="1.6" fill="#facc15"/>
      <circle class="cat-eye" cx="52" cy="17" r="1.4" fill="#facc15"/>
      <path class="cat-leg cat-leg-a" d="M16 32 L14 44" stroke="#0b0f1a" stroke-width="4" stroke-linecap="round"/>
      <path class="cat-leg cat-leg-b" d="M24 33 L25 44" stroke="#0b0f1a" stroke-width="4" stroke-linecap="round"/>
      <path class="cat-leg cat-leg-a" d="M38 33 L39 44" stroke="#0b0f1a" stroke-width="4" stroke-linecap="round"/>
      <path class="cat-leg cat-leg-b" d="M45 31 L44 44" stroke="#0b0f1a" stroke-width="4" stroke-linecap="round"/>
    </svg>`;

  let catEl = null;
  // Каждое 5–8-е поглаживание вместо сердечек — «Поддержи автора».
  let catPets = 0;
  let catPetsUntilHint = 5 + Math.floor(Math.random() * 4);
  let catTimer = null;

  function playPurr() {
    if (!canSfx()) return;
    const ctx = audioCtx();
    if (!ctx) return;
    try {
      const dur = 1.6;
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        last = (last + 0.05 * (Math.random() * 2 - 1)) / 1.05;
        const tSec = i / ctx.sampleRate;
        const am = 0.5 + 0.5 * Math.sin(2 * Math.PI * 24 * tSec);
        const env = Math.min(1, tSec * 6) * Math.min(1, (dur - tSec) * 4);
        data[i] = last * am * env * 5;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 320;
      const gain = ctx.createGain();
      gain.gain.value = 0.5 * masterVol();
      src.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch (_) { }
  }

  function walkCat() {
    if (!fun('cat') || document.hidden || catEl) {
      scheduleCat();
      return;
    }
    catEl = document.createElement('div');
    catEl.className = 'garden-cat';
    catEl.innerHTML = CAT_SVG;
    catEl.title = '🐈';
    catEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!catEl || catEl.classList.contains('is-sitting')) return;
      catEl.classList.add('is-sitting');
      playPurr();
      catPets += 1;
      if (catPets >= catPetsUntilHint) {
        catPets = 0;
        catPetsUntilHint = 5 + Math.floor(Math.random() * 4);
        const hint = document.createElement('span');
        hint.className = 'cat-support-hint';
        hint.textContent = tr('catSupportHint');
        hint.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (window.pumpkyAPI && window.pumpkyAPI.openSupportPage) window.pumpkyAPI.openSupportPage();
        });
        catEl.appendChild(hint);
        setTimeout(() => hint.remove(), 3600);
        setTimeout(() => catEl && catEl.classList.remove('is-sitting'), 3600);
        return;
      }
      for (let i = 0; i < 3; i++) {
        const h = document.createElement('span');
        h.className = 'cat-heart';
        h.textContent = '❤';
        h.style.left = `${40 + i * 10}px`;
        h.style.animationDelay = `${i * 0.2}s`;
        catEl.appendChild(h);
        setTimeout(() => h.remove(), 1800);
      }
      setTimeout(() => catEl && catEl.classList.remove('is-sitting'), 2200);
    });
    catEl.addEventListener('animationend', (e) => {
      if (e.animationName !== 'catWalkAcross') return;
      if (catEl) catEl.remove();
      catEl = null;
      scheduleCat();
    });
    document.body.appendChild(catEl);
  }

  function scheduleCat(firstTime) {
    if (catTimer) clearTimeout(catTimer);
    const delay = firstTime ? 45000 + Math.random() * 45000 : 240000 + Math.random() * 240000;
    catTimer = setTimeout(walkCat, delay);
  }

  // ---------- Пасхалка: набери «boo» ----------
  let booBuffer = [];
  function showGhost() {
    if (document.querySelector('.boo-ghost')) return;
    const ghost = document.createElement('div');
    ghost.className = 'boo-ghost';
    ghost.innerHTML = `
      <svg width="90" height="100" viewBox="0 0 90 100" fill="none">
        <path d="M10 95 L10 45 C10 20, 25 5, 45 5 C65 5, 80 20, 80 45 L80 95 L70 85 L60 95 L50 85 L40 95 L30 85 L20 95 Z" fill="#f8fafc" fill-opacity="0.92"/>
        <ellipse cx="34" cy="42" rx="6" ry="9" fill="#0f172a"/>
        <ellipse cx="56" cy="42" rx="6" ry="9" fill="#0f172a"/>
        <ellipse cx="45" cy="64" rx="8" ry="10" fill="#0f172a"/>
      </svg>
      <span class="boo-bubble">Бу!</span>`;
    if (typeof currentLang !== 'undefined' && currentLang === 'en') {
      ghost.querySelector('.boo-bubble').textContent = 'Boo!';
    }
    document.body.appendChild(ghost);
    if (canSfx()) {
      const ctx = audioCtx();
      if (ctx) {
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(520, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 1.1);
          gain.gain.setValueAtTime(0.0001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.12 * masterVol()), ctx.currentTime + 0.1);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 1.25);
        } catch (_) { }
      }
    }
    window.dispatchEvent(new CustomEvent('pumpky:boo'));
    setTimeout(() => ghost.remove(), 3400);
  }

  document.addEventListener('keydown', (e) => {
    if (!fun('boo') || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const now = Date.now();
    booBuffer = booBuffer.filter((x) => now - x.at < 1500);
    booBuffer.push({ code: e.code, at: now });
    const seq = booBuffer.slice(-3).map((x) => x.code).join(',');
    if (seq === 'KeyB,KeyO,KeyO') {
      booBuffer = [];
      showGhost();
    }
  });

  // ---------- Общая синхронизация ----------
  function applyAll() {
    applyDayNight();
    applyMoon();
    applyMistMouse();
    syncCrow();
    syncSnowPile();
    if (!fun('cat') && catEl) {
      catEl.remove();
      catEl = null;
    }
  }

  window.addEventListener('pumpky:fun-changed', applyAll);
  window.addEventListener('pumpky:settings-reset', applyAll);

  function init() {
    applyAll();
    setInterval(() => {
      applyDayNight();
      applyMoon();
    }, 5 * 60 * 1000);
    setInterval(() => {
      syncCrow();
      syncSnowPile();
    }, 2000);
    scheduleCat(true);
  }

  window.PumpkyVisuals = { releaseBats, showGhost, walkCat, moonPhase, applyAll, flyCrow: flyAround, snowTick: accumulateSnow, snowLevel: () => (snowHeights ? Math.max(...snowHeights) : 0) };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
