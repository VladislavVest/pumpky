// pumpky-extras.js — полоска цели, горячие клавиши, статистика, серия дней, достижения,
// режим помидоро и уведомления Windows. Общается с app.js через события window «pumpky:*».
(function () {
  if (window.__pumpkyExtrasInstalled) return;
  window.__pumpkyExtrasInstalled = true;

  const HISTORY_KEY = 'pumpky_session_history_v1';
  const LAST_ACTIVE_ID_KEY = 'pumpky_last_active_pumpkin_v1';
  const DAILY_KEY = 'pumpky_daily_v1';
  const ACH_KEY = 'pumpky_achievements_v1';
  const GOLDEN_COUNT_KEY = 'pumpky_golden_count_v1';

  const ACHIEVEMENTS = [
    { id: 'first_pop', icon: '🎃' },
    { id: 'ten_today', icon: '🧺' },
    { id: 'hour_nonstop', icon: '⏳' },
    { id: 'night_shift', icon: '🌙' },
    { id: 'marathon', icon: '🧙' },
    { id: 'golden', icon: '✨' },
    { id: 'streak7', icon: '📅' },
    { id: 'combo', icon: '💥' },
    { id: 'ghost', icon: '👻' }
  ];

  let lastActivePumpkinId = Number(localStorage.getItem(LAST_ACTIVE_ID_KEY) || 0) || null;

  function tr(key, ...args) {
    if (typeof t === 'function') {
      const v = t(key, ...args);
      if (v !== undefined) return v;
    }
    return key;
  }

  function fun(key) {
    return window.PumpkyFun ? window.PumpkyFun.get(key) : true;
  }

  function clickSound() {
    if (typeof playButtonClick === 'function') playButtonClick();
  }

  function dateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) { }
  }

  // ---------- Тост (всплывашка снизу) ----------
  let toastWrap = null;
  function showToast(text, icon = '🎃', sub = '') {
    if (!toastWrap) {
      toastWrap = document.createElement('div');
      toastWrap.className = 'pumpky-toast-wrap';
      document.body.appendChild(toastWrap);
    }
    const el = document.createElement('div');
    el.className = 'pumpky-toast';
    const iconEl = document.createElement('span');
    iconEl.className = 'pumpky-toast-icon';
    iconEl.textContent = icon;
    if (!icon) iconEl.style.display = 'none';
    const body = document.createElement('span');
    body.className = 'pumpky-toast-body';
    const title = document.createElement('strong');
    title.textContent = text;
    body.appendChild(title);
    if (sub) {
      const subEl = document.createElement('small');
      subEl.textContent = sub;
      body.appendChild(subEl);
    }
    el.appendChild(iconEl);
    el.appendChild(body);
    toastWrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('visible'));
    setTimeout(() => {
      el.classList.remove('visible');
      setTimeout(() => el.remove(), 500);
    }, 4200);
  }
  window.PumpkyToast = showToast;

  // ---------- Уведомления Windows ----------
  function notify(body) {
    if (!fun('notifications') || typeof Notification === 'undefined') return;
    if (document.hasFocus() && !document.hidden) return; // окно и так перед глазами
    const show = () => {
      try {
        new Notification('Pumpky', { body, silent: true });
      } catch (_) { }
    };
    if (Notification.permission === 'granted') {
      show();
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then((p) => {
        if (p === 'granted') show();
      }).catch(() => { });
    }
  }
  window.PumpkyNotify = notify;

  // ---------- Полоска цели в плашке 🔥 ----------
  function updateGoalBar() {
    const chip = document.getElementById('fire-total-minutes');
    const fill = document.getElementById('pumpky-goal-fill');
    if (!chip || !fill) return;
    const goal = typeof goalMinutes === 'number' ? goalMinutes : 0;
    const done = goal > 0 && typeof getGoalElapsedMinutes === 'function' ? getGoalElapsedMinutes() : 0;
    chip.classList.toggle('has-goal', goal > 0);
    const ratio = goal > 0 ? Math.max(0, Math.min(1, done / goal)) : 0;
    fill.style.width = ratio > 0 ? `${Math.max(6, Math.round(ratio * 100))}%` : '0%';
  }

  // ---------- Горячие клавиши ----------
  const MODAL_IDS = [
    'goal-modal', 'goal-reached-modal', 'controls-modal', 'about-modal',
    'alarm-modal', 'restart-modal', 'exit-modal', 'summary-modal', 'stats-modal'
  ];

  function openModalId() {
    for (const id of MODAL_IDS) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) return id;
    }
    return null;
  }

  function isTyping() {
    const active = document.activeElement;
    if (active) {
      const tag = active.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable) return true;
    }
    return typeof editingTaskId !== 'undefined' && editingTaskId !== null;
  }

  function rememberActive(id) {
    lastActivePumpkinId = id;
    localStorage.setItem(LAST_ACTIVE_ID_KEY, String(id));
  }

  function handleSpaceToggleTask() {
    if (typeof state === 'undefined' || !Array.isArray(state.pumpkins) || state.pumpkins.length === 0) return;
    if (typeof toggleTimer !== 'function') return;

    const runningPumpkin = state.pumpkins.find((p) => p && p.running && !p.popped);
    const target = runningPumpkin ||
      state.pumpkins.find((p) => p && p.id === lastActivePumpkinId && !p.popped) ||
      state.pumpkins.find((p) => p && !p.popped);
    if (!target) return;
    rememberActive(target.id);
    clickSound();
    toggleTimer(target.id);
  }

  function handleQuickFocus() {
    if (typeof focusModeEnabled === 'undefined') return;
    focusModeEnabled = !focusModeEnabled;
    clickSound();
    if (typeof updateTopStatsMeta === 'function') updateTopStatsMeta();
    if (typeof renderGarden === 'function') renderGarden();
  }

  function handleQuickTimerModal() {
    const alarmEl = document.getElementById('alarm-modal');
    if (!alarmEl) return;
    clickSound();
    if (!alarmEl.classList.contains('hidden')) {
      if (typeof closeAlarmModal === 'function') closeAlarmModal();
      else alarmEl.classList.add('hidden');
    } else if (typeof openAlarmModal === 'function') {
      openAlarmModal();
    } else {
      alarmEl.classList.remove('hidden');
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTyping()) return;

    const ws = document.getElementById('workspace');
    const inWorkspace = ws && !ws.classList.contains('hidden');
    if (!inWorkspace) return;

    const modal = openModalId();
    const isTimerKey = e.code === 'KeyT';
    // T закрывает таймер, даже если он открыт; остальные клавиши не работают поверх окон
    if (modal && !(isTimerKey && modal === 'alarm-modal')) return;

    if (e.code === 'Space') {
      e.preventDefault();
      handleSpaceToggleTask();
    } else if (e.code === 'KeyF') {
      e.preventDefault();
      handleQuickFocus();
    } else if (isTimerKey) {
      e.preventDefault();
      handleQuickTimerModal();
    }
  });

  document.addEventListener('click', (e) => {
    const pill = e.target && e.target.closest ? e.target.closest('.pumpkin-card .timer-pill') : null;
    if (!pill) return;
    const card = pill.closest('.pumpkin-card');
    const pid = card ? Number(card.getAttribute('data-pumpkin-id')) : 0;
    if (pid > 0) rememberActive(pid);
  });

  // ---------- Дневная статистика (минуты и тыквы по дням) ----------
  let daily = readJson(DAILY_KEY, null);
  let dailyDirty = false;

  function seedDailyFromHistory() {
    const result = {};
    loadSessionHistory().forEach((item) => {
      if (!item || !item.date) return;
      const d = result[item.date] || { sec: 0, popped: 0 };
      d.sec += (Number(item.seconds) || (Number(item.minutes) || 0) * 60);
      d.popped += Number(item.popped) || 0;
      result[item.date] = d;
    });
    return result;
  }

  if (!daily || typeof daily !== 'object' || Array.isArray(daily)) {
    daily = seedDailyFromHistory();
    dailyDirty = true;
  }

  function dayEntry(key = dateKey()) {
    if (!daily[key]) daily[key] = { sec: 0, popped: 0 };
    return daily[key];
  }

  function flushDaily() {
    if (!dailyDirty) return;
    const keys = Object.keys(daily).sort();
    if (keys.length > 400) keys.slice(0, keys.length - 400).forEach((k) => delete daily[k]);
    writeJson(DAILY_KEY, daily);
    dailyDirty = false;
  }
  setInterval(flushDaily, 15000);
  window.addEventListener('beforeunload', flushDaily);

  function isActiveDay(entry) {
    return entry && ((Number(entry.sec) || 0) >= 60 || (Number(entry.popped) || 0) >= 1);
  }

  function getStreak() {
    const d = new Date();
    if (!isActiveDay(daily[dateKey(d)])) d.setDate(d.getDate() - 1);
    let streak = 0;
    while (isActiveDay(daily[dateKey(d)])) {
      streak++;
      d.setDate(d.getDate() - 1);
      if (streak > 3650) break;
    }
    return streak;
  }

  function updateStreakChip() {
    const chip = document.getElementById('streak-chip');
    if (!chip) return;
    const n = getStreak();
    const show = Boolean(fun('streak')) && n >= 1;
    chip.classList.toggle('hidden', !show);
    if (show) chip.textContent = tr('streakChip', n);
  }

  // ---------- История сессий (одна запись на сессию, обновляется по ходу) ----------
  function loadSessionHistory() {
    const list = readJson(HISTORY_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveSessionHistory(list) {
    writeJson(HISTORY_KEY, list.slice(-120));
  }

  function clearSessionHistory() {
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(DAILY_KEY);
    localStorage.removeItem(GOLDEN_COUNT_KEY);
    daily = {};
    dailyDirty = false;
    updateStreakChip();
  }

  function trackTitle() {
    if (typeof MUSIC_TRACKS !== 'undefined' && typeof currentTrackId !== 'undefined') {
      const found = MUSIC_TRACKS.find((x) => x.id === currentTrackId);
      if (found) return found.id;
    }
    return '';
  }

  function skinTitle() {
    return typeof currentSkinId !== 'undefined' ? currentSkinId : '';
  }

  function upsertCurrentSession() {
    if (typeof state === 'undefined' || !Array.isArray(state.pumpkins) || state.pumpkins.length === 0) return;
    const totalSec = state.pumpkins.reduce((acc, p) => acc + (Number(p && p.seconds) || 0), 0);
    const popped = state.pumpkins.filter((p) => p && p.popped).length;
    if (totalSec < 15 && popped === 0) return;

    const sessionId = state.sessionId || 0;
    const history = loadSessionHistory();
    let entry = sessionId ? history.find((h) => h && h.sessionId === sessionId) : null;
    if (!entry) {
      entry = { id: Date.now(), sessionId, date: dateKey() };
      history.push(entry);
    }
    entry.finishedAt = typeof getCurrentClockTime === 'function' ? getCurrentClockTime() : '';
    entry.minutes = Math.max(1, Math.round(totalSec / 60));
    entry.seconds = totalSec;
    entry.popped = popped;
    entry.total = state.pumpkins.length;
    entry.trackId = trackTitle();
    entry.skinId = skinTitle();
    saveSessionHistory(history);
  }

  let upsertTimer = null;
  function scheduleUpsert() {
    if (upsertTimer) return;
    upsertTimer = setTimeout(() => {
      upsertTimer = null;
      upsertCurrentSession();
      flushDaily();
    }, 3000);
  }

  // ---------- Достижения ----------
  let unlocked = readJson(ACH_KEY, {});
  if (!unlocked || typeof unlocked !== 'object') unlocked = {};

  function achText(id) {
    const all = tr('achievements');
    return (all && all[id]) || [id, ''];
  }

  function unlock(id) {
    if (unlocked[id]) return;
    unlocked[id] = dateKey();
    writeJson(ACH_KEY, unlocked);
    if (fun('achievements')) {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      const [name, desc] = achText(id);
      showToast(`${tr('achUnlocked')} ${name}`, def ? def.icon : '🏆', desc);
      if (window.PumpkyAudio) window.PumpkyAudio.playSynthChime('golden');
    }
  }
  window.PumpkyUnlock = unlock;

  // ---------- Режим помидоро ----------
  const pomo = { phase: 'idle', remaining: 0, pausedIds: [], resuming: false };
  let breakBanner = null;

  function anyRunning() {
    return typeof state !== 'undefined' && Array.isArray(state.pumpkins) && state.pumpkins.some((p) => p && p.running && !p.popped);
  }

  function fmtMmSs(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function ensureBreakBanner() {
    if (breakBanner) return breakBanner;
    breakBanner = document.createElement('div');
    breakBanner.className = 'pomodoro-break-banner hidden';
    breakBanner.innerHTML = '<span class="pomodoro-break-text"></span><button type="button" class="mini-pill-btn pomodoro-skip-btn"></button>';
    breakBanner.querySelector('button').addEventListener('click', () => {
      clickSound();
      finishBreak(true);
    });
    document.body.appendChild(breakBanner);
    return breakBanner;
  }

  function syncPomodoroUI() {
    const chip = document.getElementById('pomodoro-chip');
    const on = Boolean(fun('pomodoro'));
    if (chip) {
      const show = on && pomo.phase !== 'idle';
      chip.classList.toggle('hidden', !show);
      chip.classList.toggle('is-break', pomo.phase === 'break');
      if (show) chip.textContent = `${pomo.phase === 'break' ? '☕' : '🍅'} ${fmtMmSs(pomo.remaining)}`;
    }
    const banner = ensureBreakBanner();
    const showBanner = on && pomo.phase === 'break';
    banner.classList.toggle('hidden', !showBanner);
    if (showBanner) {
      banner.querySelector('.pomodoro-break-text').textContent = `${tr('breakTitle')} · ${fmtMmSs(pomo.remaining)}`;
      banner.querySelector('button').textContent = tr('breakSkip');
    }
  }

  function startWorkPhase() {
    pomo.phase = 'work';
    pomo.remaining = (Number(fun('pomodoroWork')) || 25) * 60;
  }

  function finishWork() {
    pomo.pausedIds = state.pumpkins.filter((p) => p && p.running && !p.popped).map((p) => p.id);
    pomo.resuming = true;
    pomo.pausedIds.forEach((id) => toggleTimer(id));
    pomo.resuming = false;
    pomo.phase = 'break';
    pomo.remaining = (Number(fun('pomodoroBreak')) || 5) * 60;
    if (window.PumpkyAudio) window.PumpkyAudio.playSynthChime('signal');
    showToast(tr('pomodoroWorkDone'), '');
    notify(tr('pomodoroWorkDone'));
  }

  function finishBreak(skipped) {
    if (pomo.phase !== 'break') return;
    const ids = pomo.pausedIds.slice();
    pomo.pausedIds = [];
    pomo.resuming = true;
    ids.forEach((id) => {
      const p = state.pumpkins.find((x) => x && x.id === id);
      if (p && !p.popped && !p.running) toggleTimer(id);
    });
    pomo.resuming = false;
    if (anyRunning()) startWorkPhase();
    else pomo.phase = 'idle';
    if (!skipped) {
      if (window.PumpkyAudio) window.PumpkyAudio.playSynthChime('signal');
      showToast(tr('pomodoroBreakDone'), '');
      notify(tr('pomodoroBreakDone'));
    }
    syncPomodoroUI();
  }

  function pomodoroTick() {
    if (!fun('pomodoro') || typeof state === 'undefined' || typeof toggleTimer !== 'function') {
      if (pomo.phase !== 'idle') {
        pomo.phase = 'idle';
        pomo.pausedIds = [];
      }
      syncPomodoroUI();
      return;
    }
    if (pomo.phase === 'idle' && anyRunning()) startWorkPhase();
    if (pomo.phase === 'work' && anyRunning()) {
      pomo.remaining -= 1;
      if (pomo.remaining <= 0) finishWork();
    } else if (pomo.phase === 'break') {
      pomo.remaining -= 1;
      if (pomo.remaining <= 0) finishBreak(false);
    }
    syncPomodoroUI();
  }
  setInterval(pomodoroTick, 1000);

  window.addEventListener('pumpky:timer', (e) => {
    if (pomo.resuming) return;
    // Запустил тыкву сам во время перерыва — значит перерыв окончен
    if (pomo.phase === 'break' && e.detail && e.detail.running) {
      pomo.pausedIds = [];
      startWorkPhase();
      syncPomodoroUI();
    }
  });

  // ---------- Реакция на события app.js ----------
  window.addEventListener('pumpky:tick', (e) => {
    const added = (e.detail && e.detail.addedSec) || 0;
    if (added > 0) {
      dayEntry().sec += added;
      dailyDirty = true;
    }
    const now = Date.now();
    if (typeof state !== 'undefined' && state.pumpkins.some((p) => p && p.running && p.runStartAt && now - p.runStartAt >= 3600000)) {
      unlock('hour_nonstop');
    }
  });

  window.addEventListener('pumpky:pop', (e) => {
    const d = e.detail || {};
    const today = dayEntry();
    today.popped += 1;
    dailyDirty = true;
    unlock('first_pop');
    if (today.popped >= 10) unlock('ten_today');
    if (typeof d.hour === 'number' && d.hour < 5) unlock('night_shift');
    if (d.golden) unlock('golden');
    if ((d.combo || 1) >= 3) unlock('combo');
    if (d.allPopped && d.total >= 36) unlock('marathon');
    if (getStreak() >= 7) unlock('streak7');
    updateStreakChip();
    scheduleUpsert();
  });

  window.addEventListener('pumpky:replant', () => {
    const today = dayEntry();
    if (today.popped > 0) {
      today.popped -= 1;
      dailyDirty = true;
    }
    scheduleUpsert();
  });

  window.addEventListener('pumpky:boo', () => unlock('ghost'));
  window.addEventListener('pumpky:state-saved', scheduleUpsert);
  window.addEventListener('pumpky:summary', () => {
    upsertCurrentSession();
    flushDaily();
  });
  window.addEventListener('pumpky:session-end', () => {
    upsertCurrentSession();
    flushDaily();
    pomo.phase = 'idle';
    pomo.pausedIds = [];
    syncPomodoroUI();
  });
  window.addEventListener('pumpky:app-exit', () => {
    upsertCurrentSession();
    flushDaily();
  });
  window.addEventListener('pumpky:goal-reached', (e) => {
    notify(tr('goalNotify', (e.detail && e.detail.minutes) || 0));
  });
  window.addEventListener('pumpky:alarm-done', () => notify(tr('alarmDoneNotify')));
  window.addEventListener('pumpky:fun-changed', () => {
    updateStreakChip();
    syncPomodoroUI();
  });
  window.addEventListener('pumpky:lang-changed', () => {
    updateStreakChip();
    syncPomodoroUI();
  });

  // ---------- Окно статистики ----------
  function fmtHms(totalSec) {
    const s = Math.max(0, Math.floor(Number(totalSec) || 0));
    const hh = String(Math.floor(s / 3600)).padStart(2, '0');
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function mostFrequent(list, field) {
    const counts = {};
    list.forEach((item) => {
      const key = item && item[field];
      if (key) counts[key] = (counts[key] || 0) + 1;
    });
    let best = null;
    Object.keys(counts).forEach((k) => {
      if (!best || counts[k] > counts[best]) best = k;
    });
    return best;
  }

  function labelFor(list, id, fallbackField) {
    if (!id) return '—';
    const isEnLang = typeof currentLang !== 'undefined' && currentLang === 'en';
    const found = list.find((x) => x.id === id);
    if (found) return isEnLang ? found.en : found.ru;
    return fallbackField || '—';
  }

  function renderWeekChart() {
    const box = document.getElementById('stats-week-chart');
    if (!box) return;
    const days = [];
    const d = new Date();
    d.setDate(d.getDate() - 6);
    for (let i = 0; i < 7; i++) {
      const entry = daily[dateKey(d)] || { sec: 0, popped: 0 };
      days.push({ label: tr('weekdays')[d.getDay()], mins: Math.round((Number(entry.sec) || 0) / 60), isToday: i === 6 });
      d.setDate(d.getDate() + 1);
    }
    const max = Math.max(1, ...days.map((x) => x.mins));
    box.innerHTML = '';
    days.forEach((day) => {
      const col = document.createElement('div');
      col.className = 'week-col' + (day.isToday ? ' is-today' : '');
      const val = document.createElement('span');
      val.className = 'week-val';
      val.textContent = day.mins > 0 ? String(day.mins) : '';
      const bar = document.createElement('div');
      bar.className = 'week-bar';
      bar.style.height = `${Math.max(3, Math.round((day.mins / max) * 64))}px`;
      const lbl = document.createElement('span');
      lbl.className = 'week-label';
      lbl.textContent = day.label;
      col.appendChild(val);
      col.appendChild(bar);
      col.appendChild(lbl);
      box.appendChild(col);
    });
  }

  function renderAchievements() {
    const box = document.getElementById('stats-achievements');
    if (!box) return;
    const show = Boolean(fun('achievements'));
    box.classList.toggle('hidden', !show);
    const title = box.previousElementSibling;
    if (title && title.classList.contains('stats-section-title')) title.classList.toggle('hidden', !show);
    if (!show) return;
    box.innerHTML = '';
    ACHIEVEMENTS.forEach((a) => {
      const [name, desc] = achText(a.id);
      const el = document.createElement('div');
      el.className = 'ach-badge' + (unlocked[a.id] ? ' is-unlocked' : '');
      el.title = `${name}: ${desc}`;
      el.textContent = unlocked[a.id] ? a.icon : '🔒';
      box.appendChild(el);
    });
  }

  function openStatsModal() {
    clickSound();
    const modal = document.getElementById('stats-modal');
    if (!modal) return;

    upsertCurrentSession();
    flushDaily();

    const pumpkinsArr = (typeof state !== 'undefined' && Array.isArray(state.pumpkins)) ? state.pumpkins : [];
    const doneCount = pumpkinsArr.filter((p) => p && p.popped).length;
    const sessionSec = pumpkinsArr.reduce((acc, p) => acc + (Number(p && p.seconds) || 0), 0);
    const targetMins = (typeof goalMinutes === 'number' && goalMinutes > 0) ? goalMinutes : 0;
    const goalWorkedMins = typeof getGoalElapsedMinutes === 'function' ? getGoalElapsedMinutes() : 0;

    const history = loadSessionHistory();
    const historyMins = history.reduce((acc, item) => acc + (Number(item && item.minutes) || 0), 0);
    const historyPopped = history.reduce((acc, item) => acc + (Number(item && item.popped) || 0), 0);
    const today = daily[dateKey()] || { sec: 0, popped: 0 };
    const unit = tr('minutesUnit');

    const set = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    set('stats-session-done', `${doneCount} / ${pumpkinsArr.length}`);
    set('stats-session-time', fmtHms(sessionSec));
    set('stats-goal-progress', targetMins > 0 ? `${goalWorkedMins} / ${targetMins} ${unit}` : tr('statsGoalNone'));
    set('stats-today', `${Math.round((Number(today.sec) || 0) / 60)} ${unit} · 🎃 ${Number(today.popped) || 0}`);
    set('stats-streak', `${getStreak()} ${tr('daysUnit')}`);
    set('stats-golden', String(parseInt(localStorage.getItem(GOLDEN_COUNT_KEY) || '0', 10) || 0));
    set('stats-all-done', String(historyPopped));
    set('stats-all-minutes', `${historyMins} ${unit}`);

    const favTrackId = mostFrequent(history, 'trackId');
    const favSkinId = mostFrequent(history, 'skinId');
    set('stats-fav-track', typeof MUSIC_TRACKS !== 'undefined' ? labelFor(MUSIC_TRACKS, favTrackId, mostFrequent(history, 'track')) : '—');
    set('stats-fav-skin', typeof PUMPKIN_SKINS !== 'undefined' ? labelFor(PUMPKIN_SKINS, favSkinId, mostFrequent(history, 'skin')) : '—');

    renderWeekChart();
    renderAchievements();
    modal.classList.remove('hidden');
  }

  function closeStatsModal() {
    clickSound();
    const modal = document.getElementById('stats-modal');
    if (modal) modal.classList.add('hidden');
  }

  document.addEventListener('click', (e) => {
    const el = e.target;
    if (!el || !el.closest) return;
    if (el.closest('#btn-open-stats')) {
      e.preventDefault();
      openStatsModal();
      return;
    }
    if (el.closest('#btn-stats-close') || el.id === 'stats-modal') {
      e.preventDefault();
      closeStatsModal();
    }
  });

  function initClearHistoryButton() {
    const btn = document.getElementById('btn-stats-clear-history');
    if (!btn || btn.dataset.bound) return;
    btn.dataset.bound = '1';
    if (typeof window.armConfirmButton === 'function') {
      window.armConfirmButton(btn, () => {
        clearSessionHistory();
        btn.textContent = tr('statsClear');
        const modal = document.getElementById('stats-modal');
        if (modal && !modal.classList.contains('hidden')) {
          modal.classList.add('hidden');
          openStatsModal();
        }
      });
    }
  }

  window.PumpkyExtras = { updateGoalBar, getStreak, openStatsModal, notify, showToast, _pomodoro: pomo };

  function init() {
    initClearHistoryButton();
    updateGoalBar();
    updateStreakChip();
    syncPomodoroUI();
    if (getStreak() >= 7) unlock('streak7');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
