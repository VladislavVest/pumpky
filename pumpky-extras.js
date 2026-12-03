// pumpky-extras.js — прогресс цели, горячие клавиши и статистика сессий
(function () {
  if (window.__pumpkyExtrasInstalled) return;
  window.__pumpkyExtrasInstalled = true;

  const HISTORY_KEY = 'pumpky_session_history_v1';
  const LAST_ACTIVE_ID_KEY = 'pumpky_last_active_pumpkin_v1';

  let lastActivePumpkinId = Number(localStorage.getItem(LAST_ACTIVE_ID_KEY) || 0) || null;
  let lastRecordedSessionSig = '';

  function isEn() {
    return typeof currentLang !== 'undefined' && currentLang === 'en';
  }

  function clickSound() {
    if (typeof playButtonClick === 'function') playButtonClick();
  }

  function readGoalPair() {
    const chip = document.getElementById('fire-total-minutes');
    const text = chip ? (chip.textContent || '') : '';
    const m = text.match(/(\d+)\s*\/\s*(\d+)/);
    if (m) {
      return {
        done: Math.max(0, parseInt(m[1], 10) || 0),
        goal: Math.max(0, parseInt(m[2], 10) || 0)
      };
    }
    const targetMins = typeof goalMinutes === 'number' ? Math.max(0, goalMinutes) : 0;
    const doneMins = typeof getTotalWorkedMinutes === 'function' ? Math.max(0, getTotalWorkedMinutes()) : 0;
    return { done: doneMins, goal: targetMins };
  }

  function updateGoalBar() {
    const chip = document.getElementById('fire-total-minutes');
    if (!chip) return;

    chip.style.setProperty('transform', 'none', 'important');
    chip.style.setProperty('animation', 'none', 'important');

    let bar = document.getElementById('pumpky-goal-bar');
    if (!bar) {
      bar = document.createElement('span');
      bar.id = 'pumpky-goal-bar';
      bar.style.cssText =
        'display:block;width:100%;height:3px;margin-top:3px;border-radius:999px;background:rgba(255,255,255,0.16);overflow:hidden;pointer-events:none;';

      const fill = document.createElement('span');
      fill.id = 'pumpky-goal-fill';
      fill.style.cssText =
        'display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#ff7a18,#ffd166);transition:width 0.25s ease;';

      bar.appendChild(fill);
      chip.appendChild(bar);
    }

    const fill = document.getElementById('pumpky-goal-fill');
    if (!fill) return;

    const { done, goal } = readGoalPair();
    const globalGoal = typeof goalMinutes === 'number' && goalMinutes > 0 ? goalMinutes : 0;
    const activeGoal = goal > 0 ? goal : globalGoal;

    const ratio = activeGoal > 0 ? Math.max(0, Math.min(1, done / activeGoal)) : 0;

    if (!activeGoal || activeGoal <= 0 || ratio <= 0) {
      fill.style.width = '0%';
      chip.style.removeProperty('box-shadow');
      chip.style.removeProperty('border-color');
      chip.style.removeProperty('background');
      return;
    }

    const pct = Math.round(ratio * 100);
    fill.style.width = `${Math.max(8, pct)}%`;

    if (ratio >= 1) {
      chip.style.setProperty('border-color', 'rgba(74, 222, 128, 0.95)', 'important');
      chip.style.setProperty(
        'background',
        'linear-gradient(135deg, rgba(21, 128, 61, 0.85), rgba(34, 197, 94, 0.48))',
        'important'
      );
      chip.style.setProperty('box-shadow', '0 0 22px rgba(74, 222, 128, 0.85)', 'important');
    } else if (ratio >= 0.5) {
      chip.style.setProperty('border-color', 'rgba(253, 224, 71, 0.9)', 'important');
      chip.style.setProperty(
        'background',
        'linear-gradient(135deg, rgba(234, 88, 12, 0.82), rgba(245, 158, 11, 0.48))',
        'important'
      );
      chip.style.setProperty('box-shadow', '0 0 18px rgba(251, 191, 36, 0.75)', 'important');
    } else {
      const glowAlpha = (0.18 + ratio * 0.45).toFixed(2);
      chip.style.setProperty('border-color', 'rgba(251, 191, 60, 0.65)', 'important');
      chip.style.setProperty(
        'background',
        'linear-gradient(135deg, rgba(180, 83, 9, 0.65), rgba(234, 88, 12, 0.35))',
        'important'
      );
      chip.style.setProperty('box-shadow', `0 0 12px rgba(251, 146, 60, ${glowAlpha})`, 'important');
    }
  }

  window.PumpkyExtras = { updateGoalBar };

  function isTypingOrModalOpen() {
    const active = document.activeElement;
    if (active) {
      const tag = active.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable) {
        return true;
      }
    }
    if (typeof editingTaskId !== 'undefined' && editingTaskId !== null) return true;

    const modalIds = [
      'goal-modal',
      'goal-reached-modal',
      'controls-modal',
      'about-modal',
      'alarm-modal',
      'restart-modal',
      'exit-modal',
      'summary-modal',
      'stats-modal'
    ];
    return modalIds.some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    });
  }

  function handleSpaceToggleTask() {
    if (typeof state === 'undefined' || !Array.isArray(state.pumpkins) || state.pumpkins.length === 0) {
      return;
    }
    if (typeof toggleTimer !== 'function') return;

    const runningPumpkin = state.pumpkins.find((p) => p && p.running && !p.popped);
    if (runningPumpkin) {
      lastActivePumpkinId = runningPumpkin.id;
      localStorage.setItem(LAST_ACTIVE_ID_KEY, String(lastActivePumpkinId));
      clickSound();
      toggleTimer(runningPumpkin.id);
      return;
    }

    const preferred =
      state.pumpkins.find((p) => p && p.id === lastActivePumpkinId && !p.popped) ||
      state.pumpkins.find((p) => p && !p.popped);

    if (preferred) {
      lastActivePumpkinId = preferred.id;
      localStorage.setItem(LAST_ACTIVE_ID_KEY, String(lastActivePumpkinId));
      clickSound();
      toggleTimer(preferred.id);
    }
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
    } else {
      if (typeof openAlarmModal === 'function') openAlarmModal();
      else alarmEl.classList.remove('hidden');
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingOrModalOpen()) return;

    const ws = document.getElementById('workspace');
    const inWorkspace = ws && !ws.classList.contains('hidden');

    if (e.code === 'Space') {
      if (!inWorkspace) return;
      e.preventDefault();
      handleSpaceToggleTask();
    } else if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
      if (!inWorkspace) return;
      e.preventDefault();
      handleQuickFocus();
    } else if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
      if (!inWorkspace) return;
      e.preventDefault();
      handleQuickTimerModal();
    }
  });

  document.addEventListener('click', (e) => {
    const pill = e.target && e.target.closest ? e.target.closest('.pumpkin-card .timer-pill') : null;
    if (!pill) return;
    const card = pill.closest('.pumpkin-card');
    const pid = card ? Number(card.getAttribute('data-pumpkin-id')) : 0;
    if (pid > 0) {
      lastActivePumpkinId = pid;
      localStorage.setItem(LAST_ACTIVE_ID_KEY, String(lastActivePumpkinId));
    }
  });

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function loadSessionHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveSessionHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(-120)));
    } catch (_) {}
  }

  function clearSessionHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (_) {}
    lastRecordedSessionSig = '';
  }

  function getActiveTrackTitle() {
    if (typeof MUSIC_TRACKS !== 'undefined' && typeof currentTrackId !== 'undefined') {
      const found = MUSIC_TRACKS.find((tr) => tr.id === currentTrackId);
      if (found) return isEn() ? found.en : found.ru;
    }
    return '—';
  }

  function getActiveSkinTitle() {
    if (typeof PUMPKIN_SKINS !== 'undefined' && typeof currentSkinId !== 'undefined') {
      const found = PUMPKIN_SKINS.find((sk) => sk.id === currentSkinId);
      if (found) return isEn() ? found.en : found.ru;
    }
    return '—';
  }

  function recordCurrentSessionIfMeaningful() {
    if (typeof state === 'undefined' || !Array.isArray(state.pumpkins) || state.pumpkins.length === 0) {
      return;
    }

    const totalSec = state.pumpkins.reduce((acc, p) => acc + (Number(p && p.seconds) || 0), 0);
    const poppedCount = state.pumpkins.filter((p) => p && p.popped).length;
    const totalCount = state.pumpkins.length;

    if (totalSec < 15 && poppedCount === 0) return;

    const sig = `${getTodayKey()}|${totalCount}|${poppedCount}|${totalSec}`;
    if (sig === lastRecordedSessionSig) return;
    lastRecordedSessionSig = sig;

    const entry = {
      id: Date.now(),
      date: getTodayKey(),
      finishedAt:
        typeof getCurrentClockTime === 'function'
          ? getCurrentClockTime()
          : new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      minutes: Math.max(1, Math.round(totalSec / 60)),
      seconds: totalSec,
      popped: poppedCount,
      total: totalCount,
      track: getActiveTrackTitle(),
      skin: getActiveSkinTitle()
    };

    const history = loadSessionHistory();
    history.push(entry);
    saveSessionHistory(history);
  }

  function fmtHms(totalSec) {
    const s = Math.max(0, Math.floor(Number(totalSec) || 0));
    const hh = String(Math.floor(s / 3600)).padStart(2, '0');
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function openStatsModal() {
    clickSound();
    const modal = document.getElementById('stats-modal');
    if (!modal) return;

    const pumpkinsArr = (typeof state !== 'undefined' && Array.isArray(state.pumpkins)) ? state.pumpkins : [];
    const doneCount = pumpkinsArr.filter(p => p && p.popped).length;
    const totalCount = pumpkinsArr.length;
    const sessionSec = pumpkinsArr.reduce((acc, p) => acc + (Number(p && p.seconds) || 0), 0);
    const sessionMins = Math.floor(sessionSec / 60);

    const targetMins = (typeof goalMinutes === 'number' && goalMinutes > 0) ? goalMinutes : 0;
    const goalWorkedMins = (typeof getGoalElapsedMinutes === 'function') ? getGoalElapsedMinutes() : sessionMins;

    const history = loadSessionHistory();
    const historyMins = history.reduce((acc, item) => acc + (Number(item && item.minutes) || 0), 0);
    const historyPopped = history.reduce((acc, item) => acc + (Number(item && item.popped) || 0), 0);

    const sDone = document.getElementById('stats-session-done');
    const sTime = document.getElementById('stats-session-time');
    const sGoal = document.getElementById('stats-goal-progress');
    const sAllDone = document.getElementById('stats-all-done');
    const sAllMin = document.getElementById('stats-all-minutes');

    if (sDone) sDone.textContent = `${doneCount} / ${totalCount}`;
    if (sTime) sTime.textContent = fmtHms(sessionSec);
    if (sGoal) {
      sGoal.textContent = targetMins > 0 ? `${goalWorkedMins} / ${targetMins} мин` : 'Не задана';
    }
    if (sAllDone) sAllDone.textContent = String(historyPopped + doneCount);
    if (sAllMin) sAllMin.textContent = `${historyMins + sessionMins} мин`;

    let clearBtn = document.getElementById('btn-stats-clear-history');
    if (!clearBtn) {
      const closeBtn = document.getElementById('btn-stats-close');
      const parent = (closeBtn && closeBtn.parentElement) || modal.querySelector('.dark-dialog-card') || modal;
      clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.id = 'btn-stats-clear-history';
      clearBtn.className = 'secondary-btn';
      clearBtn.textContent = '🗑 Сбросить историю';
      clearBtn.style.marginRight = '8px';
      clearBtn.addEventListener('click', () => {
        clickSound();
        clearSessionHistory();
        openStatsModal();
      });
      if (closeBtn && closeBtn.parentElement === parent) {
        parent.insertBefore(clearBtn, closeBtn);
      } else {
        parent.appendChild(clearBtn);
      }
    }

    modal.classList.remove('hidden');
  }

  function closeStatsModal() {
    clickSound();
    const modal = document.getElementById('stats-modal');
    if (modal) modal.classList.add('hidden');
  }

  document.addEventListener('click', (e) => {
    const tEl = e.target;
    if (!tEl || !tEl.closest) return;

    if (tEl.closest('#btn-open-stats')) {
      e.preventDefault();
      e.stopPropagation();
      openStatsModal();
      return;
    }

    if (tEl.closest('#btn-stats-close') || tEl.id === 'stats-modal') {
      e.preventDefault();
      closeStatsModal();
    }
  });

  if (typeof openSummaryModal === 'function') {
    const origOpenSummary = openSummaryModal;
    window.openSummaryModal = function (...args) {
      recordCurrentSessionIfMeaningful();
      return origOpenSummary.apply(this, args);
    };
  }

  if (typeof btnRestartConfirm !== 'undefined' && btnRestartConfirm) {
    btnRestartConfirm.addEventListener('click', () => {
      recordCurrentSessionIfMeaningful();
      lastRecordedSessionSig = '';
    }, true);
  }

  if (typeof btnSummaryNew !== 'undefined' && btnSummaryNew) {
    btnSummaryNew.addEventListener('click', () => {
      recordCurrentSessionIfMeaningful();
      lastRecordedSessionSig = '';
    }, true);
  }

  document.addEventListener('DOMContentLoaded', updateGoalBar);
})();
