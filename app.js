const APP_VERSION = '1.3.1';

const introOverlay = document.getElementById('intro-overlay');
const introVideo = document.getElementById('intro-video');
const btnSkipIntro = document.getElementById('btn-skip-intro');

// --- Ключи настроек ---
const LANG_KEY = 'pumpky_lang_v1';
const SFX_KEY = 'pumpky_sfx_enabled_v1';
const FIREFLIES_KEY = 'pumpky_fireflies_count_v1';
const LEAVES_KEY = 'pumpky_leaves_count_v1';
const MIST_KEY = 'pumpky_mist_power_v1';
const RAIN_KEY = 'pumpky_rain_power_v1';
const TRACK_KEY = 'pumpky_music_track_v1';
const SKIN_KEY = 'pumpky_pumpkin_skin_v1';
const POP_POWER_KEY = 'pumpky_pop_power_v1';
const CUSTOM_BG_KEY = 'pumpky_custom_bg_v1';
const CHIME_ENABLED_KEY = 'pumpky_forest_chime_v1';
const CHIME_INTERVAL_KEY = 'pumpky_chime_interval_v1';
const GOAL_MINS_KEY = 'pumpky_goal_minutes_v1';
const GOAL_PAUSED_KEY = 'pumpky_goal_paused_v1';
const GOAL_ELAPSED_KEY = 'pumpky_goal_elapsed_sec_v1';
const GOAL_LAST_TICK_KEY = 'pumpky_goal_last_tick_v1';
const HIDE_POPPED_KEY = 'pumpky_hide_popped_v1';

// Список треков в Sourses/sound/ — можно легко пополнять новыми объектами
const MUSIC_TRACKS = [
  {
    id: 'main-d',
    src: 'Sourses/sound/main-d.mp3',
    ru: 'Главная тема',
    en: 'Main Theme'
  },
  {
    id: 'main-witch',
    src: 'Sourses/sound/main-witch.mp3',
    ru: 'Ведьмин лес в долине мхов',
    en: 'Witch Forest in the Moss Valley'
  }
];

// 6 скинов тыкв с разным видом, остатками и брызгами при лопании
const PUMPKIN_SKINS = [
  {
    id: 'classic',
    ru: '🎃 Классическая',
    en: '🎃 Classic',
    splatPalette: ['#ff9f43', '#ff793f', '#fb923c', '#f97316', '#ffb142', '#fdba74'],
    splatAccent: '#fef08a',
    splatSpread: 52,
    splatDuration: 2.2,
    renderIntact(hueShift) {
      return `
        <svg width="64" height="58" viewBox="0 0 64 58" style="filter: hue-rotate(${hueShift}deg);" fill="none">
          <path d="M32 14 C32 8, 37 5, 41 7" stroke="#4d7c0f" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="20" cy="34" rx="13" ry="18" fill="#ea580c"/>
          <ellipse cx="44" cy="34" rx="13" ry="18" fill="#ea580c"/>
          <ellipse cx="32" cy="34" rx="12" ry="19" fill="#f97316"/>
          <path d="M27 21 C25 27, 25 38, 27 45" stroke="#fdba74" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
        </svg>
      `;
    },
    renderPopped() {
      return `
        <svg width="60" height="52" viewBox="0 0 64 56" fill="none">
          <ellipse cx="32" cy="44" rx="22" ry="7" fill="#3b2618"/>
          <path d="M18 42 C22 34, 28 36, 31 43" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>
          <path d="M45 41 C41 33, 35 36, 33 43" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
          <circle cx="24" cy="45" r="2" fill="#fde68a"/>
          <circle cx="38" cy="46" r="2" fill="#fde68a"/>
        </svg>
      `;
    }
  },
  {
    id: 'witch',
    ru: '🧙 Ведьминская',
    en: '🧙 Witchy',
    splatPalette: ['#9333ea', '#7e22ce', '#4ade80', '#22c55e', '#c084fc', '#a855f7'],
    splatAccent: '#bbf7d0',
    splatSpread: 60,
    splatDuration: 2.5,
    renderIntact(hueShift) {
      return `
        <svg width="66" height="60" viewBox="0 0 66 60" style="filter: hue-rotate(${hueShift}deg);" fill="none">
          <path d="M20 15 L33 4 L46 15 Z" fill="#4c1d95"/>
          <line x1="17" y1="15" x2="49" y2="15" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="21" cy="36" rx="12.5" ry="17" fill="#581c87"/>
          <ellipse cx="45" cy="36" rx="12.5" ry="17" fill="#581c87"/>
          <ellipse cx="33" cy="36" rx="11.5" ry="18" fill="#7e22ce"/>
          <circle cx="28" cy="34" r="2.2" fill="#86efac"/>
          <circle cx="38" cy="34" r="2.2" fill="#86efac"/>
        </svg>
      `;
    },
    renderPopped() {
      return `
        <svg width="60" height="52" viewBox="0 0 64 56" fill="none">
          <ellipse cx="32" cy="45" rx="23" ry="6.5" fill="#2e1065"/>
          <path d="M17 43 L25 36 L30 44" stroke="#86efac" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M47 43 L39 37 L34 44" stroke="#c084fc" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="32" cy="45" r="2.2" fill="#4ade80"/>
        </svg>
      `;
    }
  },
  {
    id: 'ghost',
    ru: '👻 Призрачная',
    en: '👻 Spectral',
    splatPalette: ['#bae6fd', '#7dd3fc', '#a5f3fc', '#e0f2fe', '#67e8f9', '#cbd5e1'],
    splatAccent: '#ffffff',
    splatSpread: 64,
    splatDuration: 2.7,
    renderIntact(hueShift) {
      return `
        <svg width="64" height="58" viewBox="0 0 64 58" style="filter: hue-rotate(${hueShift}deg);" fill="none">
          <path d="M32 13 C32 7, 36 5, 39 7" stroke="#67e8f9" stroke-width="3.5" stroke-linecap="round"/>
          <ellipse cx="20" cy="34" rx="13" ry="17.5" fill="#38bdf8" fill-opacity="0.75"/>
          <ellipse cx="44" cy="34" rx="13" ry="17.5" fill="#38bdf8" fill-opacity="0.75"/>
          <ellipse cx="32" cy="34" rx="12" ry="18.5" fill="#bae6fd" fill-opacity="0.88"/>
          <ellipse cx="27.5" cy="33" rx="2.3" ry="3.5" fill="#0f172a"/>
          <ellipse cx="36.5" cy="33" rx="2.3" ry="3.5" fill="#0f172a"/>
        </svg>
      `;
    },
    renderPopped() {
      return `
        <svg width="60" height="52" viewBox="0 0 64 56" fill="none">
          <ellipse cx="32" cy="45" rx="22" ry="6" fill="#0f172a" fill-opacity="0.7"/>
          <path d="M19 42 Q25 35 31 43" stroke="#bae6fd" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M45 42 Q39 36 33 43" stroke="#67e8f9" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="26" cy="45" r="1.8" fill="#ffffff"/>
          <circle cx="38" cy="45" r="1.8" fill="#e0f2fe"/>
        </svg>
      `;
    }
  },
  {
    id: 'ember',
    ru: '🔥 Огненная',
    en: '🔥 Ember',
    splatPalette: ['#ef4444', '#f97316', '#fbbf24', '#dc2626', '#f59e0b', '#fb7185'],
    splatAccent: '#fef08a',
    splatSpread: 58,
    splatDuration: 2.0,
    renderIntact(hueShift) {
      return `
        <svg width="64" height="58" viewBox="0 0 64 58" style="filter: hue-rotate(${hueShift}deg);" fill="none">
          <path d="M32 14 C30 7, 36 3, 40 7 C38 10, 41 12, 39 15" fill="#fbbf24"/>
          <ellipse cx="20" cy="34" rx="13" ry="18" fill="#b91c1c"/>
          <ellipse cx="44" cy="34" rx="13" ry="18" fill="#b91c1c"/>
          <ellipse cx="32" cy="34" rx="12" ry="19" fill="#ef4444"/>
          <ellipse cx="32" cy="35" rx="6.5" ry="10" fill="#fb923c" opacity="0.65"/>
        </svg>
      `;
    },
    renderPopped() {
      return `
        <svg width="60" height="52" viewBox="0 0 64 56" fill="none">
          <ellipse cx="32" cy="45" rx="23" ry="6.5" fill="#450a0a"/>
          <path d="M18 43 L24 35 L30 43" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M46 43 L40 36 L34 43" stroke="#f97316" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="32" cy="44" r="2.2" fill="#fef08a"/>
        </svg>
      `;
    }
  },
  {
    id: 'moss',
    ru: '🌿 Мшистая',
    en: '🌿 Mossy',
    splatPalette: ['#65a30d', '#84cc16', '#4d7c0f', '#a3e635', '#d97706', '#a16207'],
    splatAccent: '#ecfccb',
    splatSpread: 50,
    splatDuration: 2.4,
    renderIntact(hueShift) {
      return `
        <svg width="64" height="58" viewBox="0 0 64 58" style="filter: hue-rotate(${hueShift}deg);" fill="none">
          <path d="M32 14 C32 8, 37 5, 41 7" stroke="#84cc16" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="20" cy="34" rx="13" ry="18" fill="#3f6212"/>
          <ellipse cx="44" cy="34" rx="13" ry="18" fill="#3f6212"/>
          <ellipse cx="32" cy="34" rx="12" ry="19" fill="#65a30d"/>
          <path d="M21 23 C25 20, 31 21, 35 24" stroke="#a3e635" stroke-width="2.5" stroke-linecap="round" opacity="0.85"/>
        </svg>
      `;
    },
    renderPopped() {
      return `
        <svg width="60" height="52" viewBox="0 0 64 56" fill="none">
          <ellipse cx="32" cy="45" rx="22" ry="6.5" fill="#1a2e05"/>
          <path d="M18 42 C22 35, 28 37, 31 43" stroke="#84cc16" stroke-width="3" stroke-linecap="round"/>
          <path d="M45 42 C41 35, 35 37, 33 43" stroke="#a3e635" stroke-width="3" stroke-linecap="round"/>
          <circle cx="25" cy="45" r="2" fill="#ecfccb"/>
          <circle cx="38" cy="45" r="2" fill="#d97706"/>
        </svg>
      `;
    }
  },
  {
    id: 'jack',
    ru: '😈 Хеллоуинская',
    en: "😈 Jack-o'-Lantern",
    splatPalette: ['#ff793f', '#f97316', '#facc15', '#ea580c', '#fde047', '#fb923c'],
    splatAccent: '#fef9c3',
    splatSpread: 56,
    splatDuration: 2.3,
    renderIntact(hueShift) {
      return `
        <svg width="64" height="58" viewBox="0 0 64 58" style="filter: hue-rotate(${hueShift}deg);" fill="none">
          <path d="M32 14 C32 8, 37 5, 41 7" stroke="#4d7c0f" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="20" cy="34" rx="13" ry="18" fill="#ea580c"/>
          <ellipse cx="44" cy="34" rx="13" ry="18" fill="#ea580c"/>
          <ellipse cx="32" cy="34" rx="12" ry="19" fill="#f97316"/>
          <polygon points="26,27 22,33 29,33" fill="#fef08a"/>
          <polygon points="38,27 35,33 42,33" fill="#fef08a"/>
          <polygon points="32,33 29.5,37 34.5,37" fill="#fde047"/>
          <path d="M21 40 L26 44 L30 40 L32 45 L34 40 L38 44 L43 40 L39 47 L25 47 Z" fill="#fef08a"/>
        </svg>
      `;
    },
    renderPopped() {
      return `
        <svg width="60" height="52" viewBox="0 0 64 56" fill="none">
          <ellipse cx="32" cy="44" rx="22" ry="7" fill="#3b2618"/>
          <polygon points="24,41 21,45 27,45" fill="#fef08a" opacity="0.8"/>
          <polygon points="40,41 37,45 43,45" fill="#fef08a" opacity="0.8"/>
          <path d="M18 42 C22 34, 28 36, 31 43" stroke="#ea580c" stroke-width="3" stroke-linecap="round"/>
          <path d="M45 41 C41 33, 35 36, 33 43" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>
        </svg>
      `;
    }
  }
];

const I18N = {
  ru: {
    tabSession: 'Сессия',
    tabSettings: 'Настройки',
    langBtn: '🌐 RU',
    sfxOn: '🔊 ВКЛ',
    sfxOff: '🔇 ВЫКЛ',
    skipIntro: 'Пропустить →',
    subtitle: 'Выставь количество задач на сессию. Каждая тыква — один закрытый шаг.',
    countLabel: 'Количество тыкв (от 1 до 36):',
    startSession: 'Посадить тыквы',
    continueSaved: 'Продолжить сохранённое',
    settingsHeading: 'Настройки',
    settingLang: 'Язык интерфейса',
    settingSfx: 'Звуки эффектов и кликов',
    settingMusic: 'Фоновая музыка',
    settingTrack: 'Трек',
    settingSkin: 'Скин тыкв',
    settingPopPower: 'Сила лопанья тыкв',
    settingFireflies: 'Светлячки в лесу (0–10)',
    settingLeaves: 'Падающие листья (0–8)',
    settingRain: 'Дождь и капли на стекле',
    settingMist: 'Сила тумана',
    settingBg: 'Режим просмотра фона (H)',
    settingCustomBg: 'Свой фон',
    chooseBgBtn: '🖼 Выбрать',
    resetBgBtn: '↺ Сброс',
    settingCheckUpdate: 'Автообновление',
    checkUpdateBtn: '🔄 Проверить обновления',
    updateChecking: 'Проверяем...',
    updateAvailable: (v) => `Найдена v${v}`,
    updateNotAvailable: 'Актуальная версия',
    updateError: 'Ошибка проверки',
    updateUnavailableApi: 'Только в сборке',
    settingResetDefaults: 'Сброс настроек',
    resetDefaultsBtn: '↺ По умолчанию',
    settingChime: 'Ворон в лесу (crow.wav)',
    settingChimeInterval: 'Крик ворона каждые (мин)',
    settingControls: 'Управление и правила',
    openControlsBtn: '🎮 Управление',
    settingAbout: 'Информация',
    openAboutBtn: '📜 О программе',
    settingSupport: 'Поддержать автора',
    supportBtn: '🧡 Boosty',
    aboutBack: '← Вернуться',
    aboutDesc: 'Программа построена на технике «помидоро»: работаешь короткими фокусированными подходами без отвлечений, а затем делаешь паузу, чтобы держать темп и не выгореть.',
    settingExit: 'Завершение работы',
    backToPumpkins: '🎃 К тыквам',
    doneLabel: '🎃 Выполнено:',
    autosaveOn: 'Автосохранение включено',
    savedFlash: 'Сохранено ✓',
    startPrefix: 'Старт:',
    minutesUnit: 'мин',
    musicOn: '🎵 ВКЛ',
    musicOff: '🔇 ВЫКЛ',
    zenBg: '🌲 Фон',
    zenCards: '🎃 Карточки',
    addPumpkin: '+ Тыква',
    pumpkinMenuBtn: '🎃 Тыква ▾',
    removePumpkin: '− Тыква',
    focusBtn: '🎯 Фокус',
    hidePoppedBtn: '👁 Скрыть лопнутые',
    showPoppedBtn: '👁 Показать лопнутые',
    save: '💾 Сохранить',
    alarmBtn: '⏱ Таймер',
    topSoundOn: 'Звук',
    topSoundOff: 'Тихо',
    restart: '🔄 Рестарт',
    menu: '⚙ Меню',
    exit: '⏻ Выход',
    goalTitle: 'Цель и лесной дозор ворона',
    goalSub: 'Выбери цель в минутах (0 — без цели). Здесь же можно включить или выключить дозор ворона (crow.wav) и задать его интервал.',
    goalPatrolLabel: 'Дозор ворона (crow.wav)',
    goalPatrolIntervalLabel: 'Интервал дозора (мин, 1–60)',
    goalPauseBtn: '⏸ Поставить цель на паузу',
    goalResumeBtn: '▶ Возобновить цель',
    goalPausedBadge: 'Пауза',
    goalResetTimerBtn: '↺ Сбросить отсчёт цели',
    goalClear: 'Без цели',
    goalClose: 'Закрыть',
    controlsTitle: 'Управление и правила',
    controlsSub: 'Все кнопки, звуки и правила работы в лесу.',
    goalReachedTitle: 'Цель достигнута!',
    goalReachedText: (mins) => `Лесная сова подала знак: ты набрал цель ${mins} мин. Продолжаем работу или завершаем сессию?`,
    goalContinueBtn: 'Продолжить',
    goalFinishBtn: 'Завершить сессию',
    crowNotice: (mins) => `🪶 Дозор ворона: пройдено ${mins} мин работы`,
    alarmTitle: 'Таймер',
    alarmSub: 'Выставь часы и минуты — по окончании прозвучит сигнал.',
    alarmHours: 'Часы',
    alarmMinutes: 'Минуты',
    alarmStart: '▶ Запустить',
    alarmStop: '⏹ Сбросить',
    alarmClose: 'Закрыть',
    restartTitle: 'Сбросить сессию?',
    restartCancel: 'Отмена',
    restartConfirm: 'Да, рестарт',
    confirmRestart: 'Текущая сессия будет полностью сброшена, и вы вернётесь к выбору количества тыкв.',
    exitTitle: 'Вы уверены?',
    exitText: 'Прогресс будет сохранён, а работа программы завершится.',
    exitCancel: 'Отмена',
    exitConfirm: 'Да, выйти',
    summaryTitle: 'Сессия завершена!',
    summarySub: 'Все тыквы лопнуты — вот итог твоего фокуса.',
    summaryTotalTime: 'Общее время',
    summaryDone: 'Закрыто тыкв',
    summaryAvg: 'Среднее на задачу',
    summaryFinishedAt: 'Завершено в',
    summaryLongest: 'Самая долгая задача',
    summaryStay: 'К поляне',
    summaryNew: 'Новая сессия',
    taskDefault: (n) => `Задача #${n}`,
    taskPlaceholder: (n) => `Задача #${n}`,
    enterTextHint: 'Введите текст',
    inProgress: 'В работе',
    poppedAt: (t) => `Лопнута: ${t}`,
    popTitle: 'Нажми, чтобы лопнуть тыкву (выполнить)',
    replantTitle: 'Нажми, чтобы посадить тыкву заново',
    timerTitle: 'Нажми для запуска или паузы таймера',
    deleteTitle: 'Удалить тыкву',
    controlsItems: [
      { name: 'Таймер на карточке', desc: 'Клик по таймеру (▶/⏸) запускает или ставит на паузу отсчёт задачи. В сессии может быть от 1 до 36 тыкв.' },
      { name: 'Лопанье и удаление (×)', desc: 'Клик по тыкве лопает её с брызгами и фиксирует время; повторный клик сажает заново. Крестик × удаляет карточку, если тыкв больше одной.' },
      { name: 'Название и порядок', desc: 'Клик по названию меняет текст задачи; перетаскивание карточки меняет тыквы местами.' },
      { name: 'Кнопка «🎃 Тыква ▾»', desc: 'Открывает меню: «+ Тыква», «− Тыква» и «Скрыть / Показать лопнутые».' },
      { name: 'Цель и дозор ворона (🔥)', desc: 'Клик по плашке 🔥 открывает цель в минутах (30 / 60 / 90 / 120 или своё число), а также включение/выключение и интервал дозора ворона (crow.wav) по наработанному времени. При достижении цели звучит OWL.wav и открывается окно выбора.' },
      { name: 'Режим фокуса и лес (H)', desc: '«🎯 Фокус» приглушает остальные карточки во время работы. Клавиша H или «🌲 Фон» в настройках скрывает интерфейс для просмотра леса.' },
      { name: 'Горячие клавиши (Space, F, T)', desc: 'Пробел (Space) ставит на паузу активную тыкву или запускает таймер; F переключает режим «Фокус»; T открывает или закрывает «Таймер»; H скрывает интерфейс для просмотра леса.' },
      {
        name: 'Прогресс цели и статистика (📊)', desc: 'В плашке цели (🔥) отображается полоска выполнения и усиливается свечение по мере приближения к цели. Кнопка «📊 Статы» открывает журнал завершённых сессий: минуты за сегодня, тыквы за 7 дней, частый трек и скин.'
      }
    ]
  },
  en: {
    tabSession: 'Session',
    tabSettings: 'Settings',
    langBtn: '🌐 EN',
    sfxOn: '🔊 ON',
    sfxOff: '🔇 OFF',
    skipIntro: 'Skip →',
    subtitle: 'Set how many tasks to plant for this session. Each pumpkin is one completed step.',
    countLabel: 'Number of pumpkins (1 to 36):',
    startSession: 'Plant pumpkins',
    continueSaved: 'Continue saved',
    settingsHeading: 'Settings',
    settingLang: 'Interface language',
    settingSfx: 'SFX & click sounds',
    settingMusic: 'Background music',
    settingTrack: 'Track',
    settingSkin: 'Pumpkin skin',
    settingPopPower: 'Pumpkin pop power',
    settingFireflies: 'Forest fireflies (0–10)',
    settingLeaves: 'Falling leaves (0–8)',
    settingRain: 'Rain & window drops',
    settingMist: 'Mist intensity',
    settingBg: 'Forest view mode (H)',
    settingCustomBg: 'Custom background',
    chooseBgBtn: '🖼 Choose',
    resetBgBtn: '↺ Reset',
    settingCheckUpdate: 'Auto-update',
    checkUpdateBtn: '🔄 Check updates',
    updateChecking: 'Checking...',
    updateAvailable: (v) => `Found v${v}`,
    updateNotAvailable: 'Up to date',
    updateError: 'Check failed',
    updateUnavailableApi: 'Packaged app only',
    settingResetDefaults: 'Reset settings',
    resetDefaultsBtn: '↺ Default',
    settingChime: 'Forest crow (crow.wav)',
    settingChimeInterval: 'Crow cue every (min)',
    settingControls: 'Controls & rules',
    openControlsBtn: '🎮 Controls',
    settingAbout: 'Info',
    openAboutBtn: '📜 About',
    settingSupport: 'Support the author',
    supportBtn: '🧡 Boosty',
    aboutBack: '← Back',
    aboutDesc: 'Built around the Pomodoro technique: work in short focused sprints without distractions, then take a break to stay sharp without burning out.',
    settingExit: 'Exit application',
    backToPumpkins: '🎃 To pumpkins',
    doneLabel: '🎃 Done:',
    autosaveOn: 'Autosave enabled',
    savedFlash: 'Saved ✓',
    startPrefix: 'Started:',
    minutesUnit: 'min',
    musicOn: '🎵 ON',
    musicOff: '🔇 OFF',
    zenBg: '🌲 Forest',
    zenCards: '🎃 Cards',
    addPumpkin: '+ Pumpkin',
    pumpkinMenuBtn: '🎃 Pumpkin ▾',
    removePumpkin: '− Pumpkin',
    focusBtn: '🎯 Focus',
    hidePoppedBtn: '👁 Hide popped',
    showPoppedBtn: '👁 Show popped',
    save: '💾 Save',
    alarmBtn: '⏱ Timer',
    topSoundOn: 'Sound',
    topSoundOff: 'Muted',
    restart: '🔄 Restart',
    menu: '⚙ Menu',
    exit: '⏻ Exit',
    goalTitle: 'Goal & forest crow patrol',
    goalSub: 'Choose a minute goal (0 — no goal). Toggle the crow patrol (crow.wav) and set its interval right here too.',
    goalPatrolLabel: 'Crow patrol (crow.wav)',
    goalPatrolIntervalLabel: 'Patrol interval (min, 1–60)',
    goalPauseBtn: '⏸ Pause goal',
    goalResumeBtn: '▶ Resume goal',
    goalPausedBadge: 'Paused',
    goalResetTimerBtn: '↺ Reset goal timer',
    goalClear: 'No goal',
    goalClose: 'Close',
    controlsTitle: 'Controls & rules',
    controlsSub: 'All buttons, sounds, and forest rules in one place.',
    goalReachedTitle: 'Goal reached!',
    goalReachedText: (mins) => `The forest owl signals your ${mins} min goal is reached. Continue or finish the session?`,
    goalContinueBtn: 'Continue',
    goalFinishBtn: 'Finish session',
    crowNotice: (mins) => `🪶 Crow patrol: ${mins} min worked`,
    alarmTitle: 'Timer',
    alarmSub: 'Set hours and minutes — an alarm will play when finished.',
    alarmHours: 'Hours',
    alarmMinutes: 'Minutes',
    alarmStart: '▶ Start',
    alarmStop: '⏹ Reset',
    alarmClose: 'Close',
    restartTitle: 'Reset session?',
    restartCancel: 'Cancel',
    restartConfirm: 'Yes, restart',
    confirmRestart: 'This will reset the entire session and return to the pumpkin count menu.',
    exitTitle: 'Are you sure?',
    exitText: 'Your progress will be saved and the app will close.',
    exitCancel: 'Cancel',
    exitConfirm: 'Yes, exit',
    summaryTitle: 'Session complete!',
    summarySub: 'All pumpkins popped — here is your focus summary.',
    summaryTotalTime: 'Total time',
    summaryDone: 'Pumpkins done',
    summaryAvg: 'Avg per task',
    summaryFinishedAt: 'Finished at',
    summaryLongest: 'Longest task',
    summaryStay: 'To garden',
    summaryNew: 'New session',
    taskDefault: (n) => `Task #${n}`,
    taskPlaceholder: (n) => `Task #${n}`,
    enterTextHint: 'Enter text',
    inProgress: 'Active',
    poppedAt: (t) => `Popped: ${t}`,
    popTitle: 'Click to pop pumpkin (complete)',
    replantTitle: 'Click to plant a fresh pumpkin',
    timerTitle: 'Click to start or pause timer',
    deleteTitle: 'Delete pumpkin',
    controlsItems: [
      { name: 'Card timer', desc: 'Click the timer pill (▶/⏸) to start or pause a task. Sessions support from 1 to 36 pumpkins.' },
      { name: 'Pop & delete (×)', desc: 'Click a pumpkin to pop it with a splat and log time; click again to replant. Use × to remove a card when more than 1 remains.' },
      { name: 'Title & swap order', desc: 'Click a task title to edit it; drag cards to swap their order on the field.' },
      { name: '«🎃 Pumpkin ▾» menu', desc: 'Opens actions: «+ Pumpkin», «− Pumpkin», and «Hide / Show popped».' },
      { name: 'Goal & crow patrol (🔥)', desc: 'Click 🔥 to set a minute goal (30 / 60 / 90 / 120 or custom), plus toggle and set the interval of the crow patrol (crow.wav) on worked time. Reaching the goal plays OWL.wav with continue/finish options.' },
      { name: 'Focus mode & forest (H)', desc: '«🎯 Focus» dims idle cards while one runs. Press H or toggle Forest view in Settings to admire the scene.' },
      { name: 'Hotkeys (Space, F, T)', desc: 'Space pauses the active pumpkin or starts a timer; F toggles Focus mode; T opens or closes the Timer modal; H toggles the clean forest view.' },
      {
        name: 'Goal progress & stats (📊)', desc: 'The goal chip (🔥) shows a progress bar and glow as you approach your target. «📊 Stats» opens your local session log: minutes today, pumpkins popped over 7 days, top track, and top skin.'
      }
    ]
  }
};

function createCrowSVG(muted) {
  if (muted) {
    return `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
        <path d="M18 6 L6 18" stroke="#f87171" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M6 6 L18 18" stroke="#f87171" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M15 9 C17 9, 19 10, 21 11 L18 13 C17 16, 13 18, 9 18 C6 18, 4 16, 4 14 C4 11, 7 8, 11 7 Z" fill="#94a3b8" opacity="0.65"/>
      </svg>
    `;
  }
  return `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M15 7 C17.5 7, 19.5 8.5, 22 10 L18.5 12.2 C17.5 16, 13.5 18.5, 9 18.5 C5.8 18.5, 3.5 16.5, 3.5 14 C3.5 10.5, 7 7, 12 6.5 Z" fill="#1e293b" stroke="#ffb142" stroke-width="1.4"/>
      <circle cx="15.5" cy="9.5" r="1.4" fill="#ffb142"/>
      <path d="M8 13 C10.5 11.5, 13 12, 14 14.5" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `;
}

function clampFireflies(val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return 3;
  return Math.min(10, Math.max(0, num));
}

function clampLeaves(val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return 2;
  return Math.min(8, Math.max(0, num));
}

function clampRainPower(val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return 0;
  return Math.min(100, Math.max(0, num));
}

function clampMistPower(val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return 70;
  return Math.min(100, Math.max(0, num));
}

function clampPopPower(val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return 1;
  return Math.min(10, Math.max(1, num));
}

function clampChimeInterval(val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return 10;
  return Math.min(60, Math.max(1, num));
}

function clampGoalMinutes(val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return 0;
  return Math.min(999, Math.max(0, num));
}

function getValidTrackId(savedId) {
  if (MUSIC_TRACKS.some(tr => tr.id === savedId)) return savedId;
  return MUSIC_TRACKS[0].id;
}

function getTrackById(id) {
  return MUSIC_TRACKS.find(tr => tr.id === id) || MUSIC_TRACKS[0];
}

function getTrackLabel(track) {
  return currentLang === 'en' ? track.en : track.ru;
}

function getValidSkinId(savedId) {
  if (PUMPKIN_SKINS.some(sk => sk.id === savedId)) return savedId;
  return PUMPKIN_SKINS[0].id;
}

function getSkinById(id) {
  return PUMPKIN_SKINS.find(sk => sk.id === id) || PUMPKIN_SKINS[0];
}

function getSkinLabel(skin) {
  return currentLang === 'en' ? skin.en : skin.ru;
}

let currentLang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ru';
let sfxEnabled = localStorage.getItem(SFX_KEY) !== 'false';
let firefliesCount = clampFireflies(localStorage.getItem(FIREFLIES_KEY) ?? '3');
let leavesCount = clampLeaves(localStorage.getItem(LEAVES_KEY) ?? '2');
let rainPower = clampRainPower(localStorage.getItem(RAIN_KEY) ?? '0');
let mistPower = clampMistPower(localStorage.getItem(MIST_KEY) ?? '70');
let currentTrackId = getValidTrackId(localStorage.getItem(TRACK_KEY));
let currentSkinId = getValidSkinId(localStorage.getItem(SKIN_KEY));
let popPower = clampPopPower(localStorage.getItem(POP_POWER_KEY) || '1');
let customBgDataUrl = localStorage.getItem(CUSTOM_BG_KEY) || '';

function openBgDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('pumpky_assets_db', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveCustomBgToDb(dataUrl) {
  const db = await openBgDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readwrite');
    tx.objectStore('kv').put(dataUrl, CUSTOM_BG_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function loadCustomBgFromDb() {
  try {
    const db = await openBgDb();
    const val = await new Promise((resolve, reject) => {
      const tx = db.transaction('kv', 'readonly');
      const req = tx.objectStore('kv').get(CUSTOM_BG_KEY);
      req.onsuccess = () => resolve(req.result || '');
      req.onerror = () => reject(req.error);
    });
    if (val) {
      customBgDataUrl = val;
      applyCustomBackground();
    }
  } catch (_) {}
}

loadCustomBgFromDb();
let forestChimeEnabled = localStorage.getItem(CHIME_ENABLED_KEY) !== 'false';
let chimeIntervalMin = clampChimeInterval(localStorage.getItem(CHIME_INTERVAL_KEY) || '10');
let goalMinutes = clampGoalMinutes(localStorage.getItem(GOAL_MINS_KEY) || '0');
let goalPaused = localStorage.getItem(GOAL_PAUSED_KEY) === 'true';
let goalElapsedSec = Math.max(0, parseInt(localStorage.getItem(GOAL_ELAPSED_KEY) || '0', 10) || 0);
let goalLastTickMs = Number(localStorage.getItem(GOAL_LAST_TICK_KEY) || '0') || 0;

goalLastTickMs = Date.now();
localStorage.setItem(GOAL_ELAPSED_KEY, String(goalElapsedSec));
localStorage.setItem(GOAL_LAST_TICK_KEY, String(goalLastTickMs));
let hidePoppedPumpkins = localStorage.getItem(HIDE_POPPED_KEY) === 'true';
let saveFlashTimer = null;
let updateCheckStatusText = '';

function t(key, ...args) {
  const dict = I18N[currentLang] || I18N.ru;
  const val = dict[key];
  return typeof val === 'function' ? val(...args) : val;
}

// --- Кастомная всплывающая подсказка при наведении на поле ввода текста ---
const hoverHintEl = document.createElement('div');
hoverHintEl.className = 'task-hover-hint';
document.body.appendChild(hoverHintEl);

// --- Тихая подсказка при дозоре ворона ---
const crowNoticeEl = document.createElement('div');
crowNoticeEl.className = 'task-hover-hint';
crowNoticeEl.style.position = 'fixed';
crowNoticeEl.style.left = 'auto';
crowNoticeEl.style.right = '22px';
crowNoticeEl.style.top = 'auto';
crowNoticeEl.style.bottom = '20px';
crowNoticeEl.style.transform = 'none';
crowNoticeEl.style.pointerEvents = 'none';
document.body.appendChild(crowNoticeEl);

let crowNoticeTimer = null;

function showCrowNotice(workedMins) {
  if (!crowNoticeEl) return;
  crowNoticeEl.textContent = t('crowNotice', workedMins);
  crowNoticeEl.classList.add('visible');
  if (crowNoticeTimer) clearTimeout(crowNoticeTimer);
  crowNoticeTimer = setTimeout(() => {
    crowNoticeEl.classList.remove('visible');
  }, 3600);
}

function showTextInputHint(targetEl) {
  if (!targetEl) return;
  const rect = targetEl.getBoundingClientRect();
  hoverHintEl.textContent = t('enterTextHint');
  hoverHintEl.style.left = `${Math.round(rect.left + rect.width / 2)}px`;
  hoverHintEl.style.top = `${Math.max(8, Math.round(rect.top - 6))}px`;
  hoverHintEl.classList.add('visible');
}

function moveTextInputHint(targetEl) {
  if (!hoverHintEl.classList.contains('visible') || !targetEl) return;
  const rect = targetEl.getBoundingClientRect();
  hoverHintEl.style.left = `${Math.round(rect.left + rect.width / 2)}px`;
  hoverHintEl.style.top = `${Math.max(8, Math.round(rect.top - 6))}px`;
}

function hideTextInputHint() {
  hoverHintEl.classList.remove('visible');
}

// --- Лёгкий синтезируемый клик кнопок + мягкий шум дождя (Web Audio API) ---
let clickAudioCtx = null;
let rainNoiseNode = null;
let rainFilterNode = null;
let rainGainNode = null;

function ensureAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!clickAudioCtx) {
    clickAudioCtx = new AudioCtx();
  }
  if (clickAudioCtx.state === 'suspended') {
    clickAudioCtx.resume().catch(() => { });
  }
  return clickAudioCtx;
}

function syncRainAudio() {
  const rainVolPct = window.PumpkyFeatures && typeof window.PumpkyFeatures.getRainSoundVolume === 'function'
    ? window.PumpkyFeatures.getRainSoundVolume()
    : 50;
  const shouldPlay = rainPower > 0 && rainVolPct > 0;
  if (!shouldPlay) {
    if (rainGainNode && clickAudioCtx) {
      try {
        rainGainNode.gain.setTargetAtTime(0.0001, clickAudioCtx.currentTime, 0.08);
      } catch (_) { }
    }
    return;
  }

  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    if (!rainNoiseNode) {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = output[i];
        output[i] *= 2.6;
      }

      rainNoiseNode = ctx.createBufferSource();
      rainNoiseNode.buffer = noiseBuffer;
      rainNoiseNode.loop = true;

      rainFilterNode = ctx.createBiquadFilter();
      rainFilterNode.type = 'bandpass';
      rainFilterNode.frequency.value = 950;
      rainFilterNode.Q.value = 0.65;

      rainGainNode = ctx.createGain();
      rainGainNode.gain.value = 0.0001;

      rainNoiseNode.connect(rainFilterNode);
      rainFilterNode.connect(rainGainNode);
      rainGainNode.connect(ctx.destination);
      rainNoiseNode.start();
    }

    const soundLevel = rainVolPct / 100;
    const intensity = rainPower / 100;
    const targetGain = (0.015 + intensity * 0.085) * soundLevel;
    rainFilterNode.frequency.setTargetAtTime(750 + intensity * 750, ctx.currentTime, 0.12);
    rainGainNode.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.12);
  } catch (_) { }
}

function playButtonClick() {
  if (!sfxEnabled) return;
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.028);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.035);
  } catch (_) { }
}

const growUpSound = new Audio('Sourses/sound/gr-up.wav');
growUpSound.volume = 0.65;

const alarmSound = new Audio('Sourses/sound/alarm.mp3');
alarmSound.volume = 0.85;

const owlGoalSound = new Audio('Sourses/sound/OWL.wav');
owlGoalSound.volume = 0.72;

let goalNotifiedForTarget = 0;

function playOwlGoalSound() {
  if (!sfxEnabled) return;
  try {
    owlGoalSound.currentTime = 0;
    const p = owlGoalSound.play();
    if (p && typeof p.catch === 'function') p.catch(() => { });
  } catch (_) { }
}

function syncGoalElapsedSec(now = Date.now()) {
  if (goalMinutes <= 0) {
    goalLastTickMs = now;
    return goalElapsedSec;
  }
  if (!goalPaused) {
    if (goalLastTickMs > 0) {
      const deltaSec = Math.max(0, Math.floor((now - goalLastTickMs) / 1000));
      if (deltaSec > 0) {
        goalElapsedSec += deltaSec;
        goalLastTickMs += deltaSec * 1000;
      }
    } else {
      goalLastTickMs = now;
    }
  } else {
    goalLastTickMs = now;
  }
  try {
    localStorage.setItem(GOAL_ELAPSED_KEY, String(goalElapsedSec));
    localStorage.setItem(GOAL_LAST_TICK_KEY, String(goalLastTickMs));
  } catch (_) {}
  return goalElapsedSec;
}

function getGoalElapsedMinutes() {
  syncGoalElapsedSec();
  return Math.floor(goalElapsedSec / 60);
}

function toggleGoalPaused() {
  syncGoalElapsedSec();
  goalPaused = !goalPaused;
  goalLastTickMs = Date.now();
  localStorage.setItem(GOAL_PAUSED_KEY, String(goalPaused));
  localStorage.setItem(GOAL_LAST_TICK_KEY, String(goalLastTickMs));
  syncGoalModalPatrolUI();
  updateTopStatsMeta();
}

function resetGoalProgressTimer() {
  goalElapsedSec = 0;
  goalLastTickMs = Date.now();
  goalPaused = false;
  goalNotifiedForTarget = 0;
  lastChimeMilestoneSec = 0;
  localStorage.setItem(GOAL_ELAPSED_KEY, '0');
  localStorage.setItem(GOAL_LAST_TICK_KEY, String(goalLastTickMs));
  localStorage.setItem(GOAL_PAUSED_KEY, 'false');
  syncGoalModalPatrolUI();
  updateTopStatsMeta();
}

function checkSessionGoalReached() {
  if (goalMinutes <= 0 || goalPaused) return;

  const workedMins = getGoalElapsedMinutes();
  if (workedMins >= goalMinutes) {
    playOwlGoalSound();
    openGoalReachedModal();
    resetGoalProgressTimer();
  }
}

const crowChimeSound = new Audio('Sourses/sound/crow.wav');
crowChimeSound.volume = 0.22;

let lastChimeMilestoneSec = 0;

function playAlarmSound() {
  try {
    alarmSound.currentTime = 0;
    const p = alarmSound.play();
    if (p && typeof p.catch === 'function') p.catch(() => { });
  } catch (_) { }
}

function playCrowChimeSound() {
  if (!sfxEnabled || !forestChimeEnabled) return;
  try {
    crowChimeSound.currentTime = 0;
    const p = crowChimeSound.play();
    if (p && typeof p.catch === 'function') p.catch(() => { });
  } catch (_) { }
}

function getPatrolTrackedSec() {
  if (goalMinutes > 0) {
    syncGoalElapsedSec();
    return goalElapsedSec;
  }
  return state.pumpkins.reduce((sum, p) => sum + (Number(p.seconds) || 0), 0);
}

function syncChimeMilestoneToWorkedSec(totalSec) {
  const intervalSec = chimeIntervalMin * 60;
  if (intervalSec <= 0) return;
  const baseSec = typeof totalSec === 'number' ? totalSec : getPatrolTrackedSec();
  lastChimeMilestoneSec = Math.floor(Math.max(0, baseSec) / intervalSec) * intervalSec;
}

function checkForestChimeByWorkedTime() {
  if (!forestChimeEnabled || !sfxEnabled) return;
  if (goalMinutes > 0 && goalPaused) return;
  const intervalSec = chimeIntervalMin * 60;
  if (intervalSec <= 0) return;

  const trackedSec = getPatrolTrackedSec();
  const currentMilestone = Math.floor(trackedSec / intervalSec) * intervalSec;

  if (currentMilestone > lastChimeMilestoneSec && currentMilestone > 0) {
    lastChimeMilestoneSec = currentMilestone;
    playCrowChimeSound();
    showCrowNotice(Math.floor(currentMilestone / 60));
  }
}

let lastGrownPumpkinId = null;
let lastPoppedPumpkinId = null;
const pendingHidePoppedTimers = new Map();
let editingTaskId = null;
let cardsHiddenForBg = false;
let focusModeEnabled = false;
let draggedPumpkinId = null;

function playGrowUpSound() {
  if (!sfxEnabled) return;
  try {
    growUpSound.currentTime = 0;
    const playPromise = growUpSound.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => { });
    }
  } catch (_) { }
}

// --- Звуковой движок ---
class SoundEngine {
  constructor() {
    this.musicEnabled = true;

    const initialTrack = getTrackById(currentTrackId);
    this.bgmAudio = new Audio(initialTrack.src);
    this.bgmAudio.loop = true;

    const savedVol = parseFloat(localStorage.getItem('pumpky_music_volume'));
    this.bgmAudio.volume = Number.isFinite(savedVol) ? Math.min(1, Math.max(0, savedVol)) : 0.35;

    this.introAudio = new Audio('Sourses/sound/intro.wav');
    this.introAudio.volume = 0.7;

    this.popPaths = [
      'Sourses/sound/tomato/1.mp3',
      'Sourses/sound/tomato/2.mp3',
      'Sourses/sound/tomato/3.mp3',
      'Sourses/sound/tomato/4.mp3',
      'Sourses/sound/tomato/5.mp3',
      'Sourses/sound/tomato/6.mp3',
      'Sourses/sound/tomato/7.mp3'
    ];
    this.lastPopIndex = -1;

    this.windPaths = [
      'Sourses/sound/wind.mp3',
      'Sourses/sound/wind2.wav'
    ];
    this.lastWindIndex = -1;
  }

  init() { }

  setTrack(trackId) {
    const track = getTrackById(trackId);
    currentTrackId = track.id;
    localStorage.setItem(TRACK_KEY, currentTrackId);

    const wasPlaying = !this.bgmAudio.paused;
    this.bgmAudio.pause();
    this.bgmAudio.src = track.src;
    this.bgmAudio.currentTime = 0;
    this.bgmAudio.load();

    if (this.musicEnabled && wasPlaying) {
      this.startAmbient();
    }
  }

  setMusicVolume(volume01) {
    const clamped = Math.min(1, Math.max(0, volume01));
    this.bgmAudio.volume = clamped;
    localStorage.setItem('pumpky_music_volume', String(clamped));
  }

  playIntroSound() {
    if (!sfxEnabled) return;
    try {
      this.introAudio.currentTime = 0;
      const p = this.introAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => { });
    } catch (_) { }
  }

  stopIntroSound() {
    try {
      this.introAudio.pause();
      this.introAudio.currentTime = 0;
    } catch (_) { }
  }

  playWelcomeChord() {
    if (this.musicEnabled) {
      this.startAmbient();
    }
  }

  playPopSound() {
    if (!sfxEnabled || this.popPaths.length === 0) return;

    let idx = Math.floor(Math.random() * this.popPaths.length);
    if (this.popPaths.length > 1 && idx === this.lastPopIndex) {
      idx = (idx + 1) % this.popPaths.length;
    }
    this.lastPopIndex = idx;

    try {
      const popAudio = new Audio(this.popPaths[idx]);
      popAudio.volume = 0.8;
      const p = popAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => { });
    } catch (_) { }
  }

  playWindSound() {
    if (!sfxEnabled || this.windPaths.length === 0) return;

    let idx = Math.floor(Math.random() * this.windPaths.length);
    if (this.windPaths.length > 1 && idx === this.lastWindIndex) {
      idx = (idx + 1) % this.windPaths.length;
    }
    this.lastWindIndex = idx;

    try {
      const windAudio = new Audio(this.windPaths[idx]);
      windAudio.volume = 0.25;
      const p = windAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => { });
    } catch (_) { }
  }

  startAmbient() {
    if (!this.musicEnabled) return;
    try {
      if (this.bgmAudio.paused) {
        const p = this.bgmAudio.play();
        if (p && typeof p.catch === 'function') p.catch(() => { });
      }
    } catch (_) { }
  }

  stopAmbient() {
    try {
      this.bgmAudio.pause();
    } catch (_) { }
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) {
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
    return this.musicEnabled;
  }
}

const sound = new SoundEngine();

// --- Капли дождя ---
const rainDropsLayerEl = document.getElementById('rain-drops-layer');
const rainDropsPool = [];
let rainRafId = null;
let rainLastTime = 0;

function syncRainStreaks(targetStreakCount) {
  if (!rainDropsLayerEl) return;
  rainDropsLayerEl.querySelectorAll('.rain-streak').forEach((el) => el.remove());

  if (rainPower <= 0 || targetStreakCount <= 0) return;

  const vw = window.innerWidth || 1160;
  const intensity = rainPower / 100;

  for (let i = 0; i < targetStreakCount; i++) {
    const streak = document.createElement('div');
    streak.className = 'rain-streak';

    const leftPx = Math.random() * vw;
    const widthPx = (1 + Math.random() * (1.2 + intensity * 1.2)).toFixed(1);
    const heightPx = Math.round(45 + Math.random() * (65 + intensity * 60));
    const durSec = (1.35 - intensity * 0.55 + Math.random() * 0.55).toFixed(2);
    const delaySec = (-(Math.random() * 2.5)).toFixed(2);
    const alpha = (0.08 + intensity * 0.16 + Math.random() * 0.08).toFixed(2);

    streak.style.left = `${leftPx.toFixed(0)}px`;
    streak.style.setProperty('--streak-w', `${widthPx}px`);
    streak.style.setProperty('--streak-h', `${heightPx}px`);
    streak.style.setProperty('--streak-dur', `${durSec}s`);
    streak.style.setProperty('--streak-delay', `${delaySec}s`);
    streak.style.setProperty('--streak-alpha', alpha);

    rainDropsLayerEl.appendChild(streak);
  }
}

function spawnClungDrop(drop, viewportW, viewportH, instantCling = false) {
  const intensity = rainPower / 100;
  const isLargeDrop = Math.random() < 0.24 + intensity * 0.14;
  const isTinyDrop = !isLargeDrop && Math.random() < 0.45;

  const w = isLargeDrop
    ? 9.5 + Math.random() * (4.5 + intensity * 3.5)
    : isTinyDrop
      ? 2.6 + Math.random() * 2.4
      : 5 + Math.random() * 4;

  const h = w * (isLargeDrop ? 1.25 + Math.random() * 0.35 : 1.05 + Math.random() * 0.35);
  const x = Math.random() * Math.max(80, viewportW - 24);
  const y = instantCling
    ? Math.random() * Math.max(120, viewportH * 0.75)
    : 10 + Math.random() * Math.max(120, viewportH * 0.65);

  drop.x = x;
  drop.y = y;
  drop.vx = (Math.random() - 0.5) * 9;
  drop.vy = 0;
  drop.gravity = isLargeDrop
    ? 125 + Math.random() * (170 + intensity * 140)
    : 42 + Math.random() * (95 + intensity * 90);
  drop.wobblePhase = Math.random() * Math.PI * 2;
  drop.wobbleFreq = 1.8 + Math.random() * 4.8;
  drop.wobbleAmp = isLargeDrop ? 0.55 + Math.random() * 1.4 : 0.25 + Math.random() * 0.9;
  drop.stickRemaining = isLargeDrop
    ? 0.25 + Math.random() * (1.2 - intensity * 0.5)
    : 0.7 + Math.random() * (3.6 - intensity * 1.3);
  drop.sliding = false;
  drop.trailLen = Math.round((isLargeDrop ? 28 : 12) + Math.random() * (42 + intensity * 44));

  const opacityVariance = isTinyDrop
    ? 0.22 + Math.random() * 0.28
    : 0.38 + Math.random() * 0.54;
  drop.alpha = Math.min(0.94, opacityVariance * (0.65 + intensity * 0.55));

  drop.el.style.setProperty('--drop-w', `${w.toFixed(1)}px`);
  drop.el.style.setProperty('--drop-h', `${h.toFixed(1)}px`);
  drop.el.style.setProperty('--trail-len', `${drop.trailLen}px`);
  drop.el.style.setProperty('--drop-alpha', drop.alpha.toFixed(2));
  drop.el.classList.remove('is-sliding');
  drop.el.classList.add('is-clinging');
  drop.el.style.transform = `translate3d(${drop.x.toFixed(1)}px, ${drop.y.toFixed(1)}px, 0)`;
}

function stepRainDrops(now) {
  if (rainPower <= 0) {
    rainRafId = null;
    rainLastTime = 0;
    return;
  }

  if (!rainLastTime) rainLastTime = now;
  const dt = Math.min(0.05, Math.max(0, (now - rainLastTime) / 1000));
  rainLastTime = now;

  const intensity = rainPower / 100;
  const vw = window.innerWidth || 1160;
  const vh = window.innerHeight || 740;

  for (let i = 0; i < rainDropsPool.length; i++) {
    const d = rainDropsPool[i];
    if (!d.active) continue;

    if (!d.sliding) {
      d.stickRemaining -= dt;
      const jitterX = Math.sin(now * 0.012 + d.wobblePhase) * 0.45;
      d.el.style.transform = `translate3d(${(d.x + jitterX).toFixed(1)}px, ${d.y.toFixed(1)}px, 0)`;

      if (d.stickRemaining <= 0) {
        d.sliding = true;
        d.vy = 14 + Math.random() * (36 + intensity * 40);
        d.el.classList.remove('is-clinging');
        d.el.classList.add('is-sliding');
      }
    } else {
      d.vy += d.gravity * dt * (0.75 + intensity * 0.85);
      d.wobblePhase += d.wobbleFreq * dt;
      d.vx += Math.sin(d.wobblePhase) * d.wobbleAmp * 28 * dt;
      d.vx *= 0.94;

      d.x += d.vx * dt;
      d.y += d.vy * dt;

      if (d.y > vh * 0.25 && d.y < vh * 0.68 && Math.random() < 0.0035 * (1 - intensity * 0.5)) {
        d.sliding = false;
        d.vy = 0;
        d.stickRemaining = 0.25 + Math.random() * 0.85;
        d.el.classList.remove('is-sliding');
        d.el.classList.add('is-clinging');
      }

      d.el.style.transform = `translate3d(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px, 0)`;

      if (d.y > vh + 45 || d.x < -30 || d.x > vw + 30) {
        spawnClungDrop(d, vw, vh, false);
      }
    }
  }

  rainRafId = requestAnimationFrame(stepRainDrops);
}

function renderRainDrops() {
  if (!rainDropsLayerEl) return;

  if (rainPower <= 0) {
    rainDropsLayerEl.innerHTML = '';
    rainDropsPool.length = 0;
    if (rainRafId) {
      cancelAnimationFrame(rainRafId);
      rainRafId = null;
    }
    syncRainAudio();
    return;
  }

  const streakCount = Math.round((rainPower / 100) * 32);
  syncRainStreaks(streakCount);

  const targetCount = Math.max(8, Math.round((rainPower / 100) * 58));
  const vw = window.innerWidth || 1160;
  const vh = window.innerHeight || 740;

  while (rainDropsPool.length > targetCount) {
    const removed = rainDropsPool.pop();
    if (removed && removed.el) removed.el.remove();
  }

  while (rainDropsPool.length < targetCount) {
    const el = document.createElement('div');
    el.className = 'rain-clung-drop';
    rainDropsLayerEl.appendChild(el);
    const drop = {
      el,
      active: true,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      gravity: 90,
      wobblePhase: 0,
      wobbleFreq: 3,
      wobbleAmp: 0.7,
      stickRemaining: 1,
      sliding: false,
      trailLen: 24,
      alpha: 0.7
    };
    spawnClungDrop(drop, vw, vh, true);
    rainDropsPool.push(drop);
  }

  rainDropsPool.forEach((d, idx) => {
    d.active = true;
    if (idx >= targetCount - 10) {
      spawnClungDrop(d, vw, vh, true);
    }
  });

  syncRainAudio();
  if (!rainRafId) {
    rainLastTime = performance.now();
    rainRafId = requestAnimationFrame(stepRainDrops);
  }
}

// --- Светлячки ---
const firefliesLayerEl = document.getElementById('fireflies-layer');
const fireflyRuntimeList = [];
let fireflyLoopRafId = null;
let fireflyLastFrameTime = 0;
let fireflyChimeAudio = null;

const FIREFLY_BURST_THEMES = [
  { bg: '#fffbeb', g1: 'rgba(255, 245, 190, 1)', g2: 'rgba(255, 196, 82, 0.9)' },
  { bg: '#e0faff', g1: 'rgba(165, 243, 252, 1)', g2: 'rgba(56, 189, 248, 0.88)' },
  { bg: '#ffedd5', g1: 'rgba(255, 190, 118, 1)', g2: 'rgba(249, 115, 22, 0.9)' },
  { bg: '#fef9c3', g1: 'rgba(254, 240, 138, 1)', g2: 'rgba(250, 204, 21, 0.85)' }
];

const FIREFLY_PATHS = [
  [[90, 540], [340, 190], [880, 150], [990, 550], [470, 620]],
  [[930, 180], [610, 490], [180, 320], [440, 120], [790, 590]],
  [[220, 145], [750, 240], [1010, 440], [300, 570]],
  [[680, 595], [165, 420], [530, 170], [940, 330]]
];

function evalSmoothClosedPath(points, t) {
  const n = points.length;
  const wrapped = ((t % 1) + 1) % 1;
  const scaled = wrapped * n;
  const i1 = Math.floor(scaled) % n;
  const localT = scaled - Math.floor(scaled);

  const i0 = (i1 - 1 + n) % n;
  const i2 = (i1 + 1) % n;
  const i3 = (i1 + 2) % n;

  const p0 = points[i0];
  const p1 = points[i1];
  const p2 = points[i2];
  const p3 = points[i3];

  const t2 = localT * localT;
  const t3 = t2 * localT;

  const x =
    0.5 *
    (2 * p1[0] +
      (-p0[0] + p2[0]) * localT +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
      (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);

  const y =
    0.5 *
    (2 * p1[1] +
      (-p0[1] + p2[1]) * localT +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);

  return [x, y];
}

function playFireflyClickSounds() {
  if (!sfxEnabled) return;

  try {
    sound.init();
    if (sound.bgmAudio && sound.bgmAudio.paused && sound.musicEnabled) {
      sound.startAmbient();
    }
  } catch (_) { }

  try {
    playButtonClick();
  } catch (_) { }

  try {
    sound.playWindSound();
  } catch (_) { }

  try {
    if (!fireflyChimeAudio) {
      fireflyChimeAudio = new Audio('Sourses/sound/gr-up.wav');
    }
    fireflyChimeAudio.volume = 0.22;
    fireflyChimeAudio.currentTime = 0;
    const p = fireflyChimeAudio.play();
    if (p && typeof p.catch === 'function') p.catch(() => { });
  } catch (_) { }
}

function stepFireflies(now) {
  if (fireflyRuntimeList.length === 0) {
    fireflyLoopRafId = null;
    fireflyLastFrameTime = 0;
    return;
  }

  if (!fireflyLastFrameTime) fireflyLastFrameTime = now;
  const dtSec = Math.min(0.05, Math.max(0, (now - fireflyLastFrameTime) / 1000));
  fireflyLastFrameTime = now;

  for (let i = 0; i < fireflyRuntimeList.length; i++) {
    const item = fireflyRuntimeList[i];
    if (now < item.boostUntil) {
      item.speedMult += (item.targetBoostMult - item.speedMult) * Math.min(1, dtSec * 6.5);
    } else {
      item.speedMult += (1 - item.speedMult) * Math.min(1, dtSec * 0.85);
      if (Math.abs(item.speedMult - 1) < 0.006) {
        item.speedMult = 1;
        item.wrapper.classList.remove('is-calming', 'is-fading');
      }
    }

    item.progress = (item.progress + (dtSec / item.baseDurSec) * item.speedMult) % 1;
    const [x, y] = evalSmoothClosedPath(item.points, item.progress);
    item.wrapper.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }

  fireflyLoopRafId = requestAnimationFrame(stepFireflies);
}

function ensureFireflyLoop() {
  if (!fireflyLoopRafId && fireflyRuntimeList.length > 0) {
    fireflyLastFrameTime = performance.now();
    fireflyLoopRafId = requestAnimationFrame(stepFireflies);
  }
}

function triggerFireflyBurst(wrapper) {
  if (!wrapper) return;

  playFireflyClickSounds();

  const theme = FIREFLY_BURST_THEMES[Math.floor(Math.random() * FIREFLY_BURST_THEMES.length)];
  wrapper.style.setProperty('--ff-burst-bg', theme.bg);
  wrapper.style.setProperty('--ff-burst-glow-1', theme.g1);
  wrapper.style.setProperty('--ff-burst-glow-2', theme.g2);

  wrapper.classList.remove('is-calming', 'is-fading');
  wrapper.classList.add('is-excited');

  const item = fireflyRuntimeList.find((f) => f.wrapper === wrapper);
  const now = performance.now();
  if (item) {
    item.targetBoostMult = 3.2;
    item.boostUntil = now + 2200;
  }

  if (wrapper._calmTimer) clearTimeout(wrapper._calmTimer);
  if (wrapper._doneTimer) clearTimeout(wrapper._doneTimer);

  wrapper._calmTimer = setTimeout(() => {
    wrapper.classList.remove('is-excited');
    wrapper.classList.add('is-fading');

    wrapper._doneTimer = setTimeout(() => {
      wrapper.classList.remove('is-fading', 'is-calming');
    }, 1800);
  }, 1400);
}

function renderFireflies() {
  if (!firefliesLayerEl) return;
  firefliesLayerEl.innerHTML = '';
  fireflyRuntimeList.length = 0;

  if (firefliesCount <= 0) {
    if (fireflyLoopRafId) {
      cancelAnimationFrame(fireflyLoopRafId);
      fireflyLoopRafId = null;
    }
    return;
  }

  const sizes = [6, 7, 8, 7.5, 6.5, 8.5, 7, 6.5, 8, 7];

  for (let i = 0; i < firefliesCount; i++) {
    const wrapper = document.createElement('div');
    wrapper.className = 'firefly-slot';

    const el = document.createElement('div');
    el.className = 'firefly';

    const sizePx = sizes[i % sizes.length] + ((i * 7) % 5) * 0.25;
    const points = FIREFLY_PATHS[i % FIREFLY_PATHS.length];
    const baseDurSec = 21 + ((i * 5) % 13);
    const initialProgress = (((i * 0.23) % 1) + 1) % 1;
    const glowDur = (32 + ((i * 7) % 15)).toFixed(1) + 's';
    const glowDelay = (-((i * 5.3) % 24)).toFixed(1) + 's';

    const [startX, startY] = evalSmoothClosedPath(points, initialProgress);
    wrapper.style.transform = `translate3d(${startX.toFixed(1)}px, ${startY.toFixed(1)}px, 0)`;

    el.style.setProperty('--ff-size', `${sizePx.toFixed(1)}px`);
    el.style.setProperty('--ff-glow-dur', glowDur);
    el.style.setProperty('--ff-glow-delay', glowDelay);

    const onHit = (e) => {
      e.preventDefault();
      e.stopPropagation();
      triggerFireflyBurst(wrapper);
    };

    wrapper.addEventListener('pointerdown', onHit);
    el.addEventListener('pointerdown', onHit);

    wrapper.appendChild(el);
    firefliesLayerEl.appendChild(wrapper);

    fireflyRuntimeList.push({
      wrapper,
      points,
      baseDurSec,
      progress: initialProgress,
      speedMult: 1,
      targetBoostMult: 1,
      boostUntil: 0
    });
  }

  ensureFireflyLoop();
}

// --- Состояние приложения ---
const STORAGE_KEY = 'pump_tracker_state_v1';
const appLaunchTimeStr = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

let state = {
  pumpkins: [],
  popHistory: []
};

let tickerInterval = null;
let lastTickerNow = 0;
let showingSavedFlash = false;

// --- Таймер обратного отсчёта ---
let alarmRemainingSec = 0;
let alarmRunning = false;
let alarmInterval = null;
let alarmEndTime = 0;

// --- Элементы DOM ---
const sceneBgEl = document.getElementById('scene-bg');
const startOverlay = document.getElementById('start-overlay');
const workspace = document.getElementById('workspace');
const countInput = document.getElementById('pumpkin-count');
const countSlider = document.getElementById('pumpkin-slider');
const btnMinus = document.getElementById('btn-minus');
const btnPlus = document.getElementById('btn-plus');
const btnStartSession = document.getElementById('btn-start-session');
const btnContinueSaved = document.getElementById('btn-continue-saved');

const tabSession = document.getElementById('tab-session');
const tabSettings = document.getElementById('tab-settings');
const panelSession = document.getElementById('panel-session');
const panelSettings = document.getElementById('panel-settings');

const settingsHeadingEl = document.getElementById('settings-heading');
const settingLangLabelEl = document.getElementById('setting-lang-label');
const settingSfxLabelEl = document.getElementById('setting-sfx-label');
const settingMusicLabelEl = document.getElementById('setting-music-label');
const settingTrackLabelEl = document.getElementById('setting-track-label');
const settingSkinLabelEl = document.getElementById('setting-skin-label');
const settingPopPowerLabelEl = document.getElementById('setting-pop-power-label');
const settingFirefliesLabelEl = document.getElementById('setting-fireflies-label');
const settingLeavesLabelEl = document.getElementById('setting-leaves-label');
const settingRainLabelEl = document.getElementById('setting-rain-label');
const settingMistLabelEl = document.getElementById('setting-mist-label');
const settingBgLabelEl = document.getElementById('setting-bg-label');
const settingCustomBgLabelEl = document.getElementById('setting-custom-bg-label');
const settingCheckUpdateLabelEl = document.getElementById('setting-check-update-label');
const settingResetDefaultsLabelEl = document.getElementById('setting-reset-defaults-label');
const settingChimeLabelEl = document.getElementById('setting-forest-chime-label');
const settingChimeIntervalLabelEl = document.getElementById('setting-forest-chime-interval-label');
const settingControlsLabelEl = document.getElementById('setting-controls-label');
const settingAboutLabelEl = document.getElementById('setting-about-label');
const settingExitLabelEl = document.getElementById('setting-exit-label');

const btnLang = document.getElementById('btn-lang');
const btnSfx = document.getElementById('btn-sfx');
const btnMenuMusicToggle = document.getElementById('btn-menu-music-toggle');
const menuMusicSlider = document.getElementById('menu-music-slider');
const menuMusicValue = document.getElementById('menu-music-value');
const musicTrackSelect = document.getElementById('music-track-select');
const pumpkinSkinSelect = document.getElementById('pumpkin-skin-select');
const popPowerSlider = document.getElementById('pop-power-slider');
const popPowerValue = document.getElementById('pop-power-value');
const btnFirefliesMinus = document.getElementById('btn-fireflies-minus');
const btnFirefliesPlus = document.getElementById('btn-fireflies-plus');
const firefliesCountValEl = document.getElementById('fireflies-count-val');
const btnLeavesMinus = document.getElementById('btn-leaves-minus');
const btnLeavesPlus = document.getElementById('btn-leaves-plus');
const leavesCountValEl = document.getElementById('leaves-count-val');
const rainPowerSlider = document.getElementById('rain-power-slider');
const rainPowerValue = document.getElementById('rain-power-value');
const mistPowerSlider = document.getElementById('mist-power-slider');
const mistPowerValue = document.getElementById('mist-power-value');
const btnMenuZen = document.getElementById('btn-menu-zen');
const btnChooseBg = document.getElementById('btn-choose-bg');
const btnResetBg = document.getElementById('btn-reset-bg');
const customBgInput = document.getElementById('custom-bg-input');
const btnCheckUpdate = document.getElementById('btn-check-update');
const updateCheckStatusEl = document.getElementById('update-check-status');
const btnResetDefaults = document.getElementById('btn-reset-defaults');
const btnForestChime = document.getElementById('btn-forest-chime');
const btnChimeIntervalMinus = document.getElementById('btn-chime-interval-minus');
const chimeIntervalValEl = document.getElementById('chime-interval-val');
const btnChimeIntervalPlus = document.getElementById('btn-chime-interval-plus');
const btnOpenControls = document.getElementById('btn-open-controls');
const btnOpenAbout = document.getElementById('btn-open-about');
const settingSupportLabelEl = document.getElementById('setting-support-label');
const btnSupportAuthor = document.getElementById('btn-support-author');
const btnMenuExit = document.getElementById('btn-menu-exit');
const btnSettingsToPumpkins = document.getElementById('btn-settings-to-pumpkins');

const menuSubtitleEl = document.getElementById('menu-subtitle');
const menuCountLabelEl = document.getElementById('menu-count-label');

const gardenGrid = document.getElementById('garden-grid');
const labelDoneEl = document.getElementById('label-done');
const doneCountEl = document.getElementById('done-count');
const totalCountEl = document.getElementById('total-count');
const saveStatusEl = document.getElementById('save-status');
const appStartTimeEl = document.getElementById('app-start-time');
const fireTotalMinutesEl = document.getElementById('fire-total-minutes');

const btnAddPumpkin = document.getElementById('btn-add-pumpkin');
const btnFocusMode = document.getElementById('btn-focus-mode');
const btnFilterPopped = document.getElementById('btn-filter-popped');
const btnSave = document.getElementById('btn-save');
const btnTopSound = document.getElementById('btn-top-sound');
const crowIconSlot = document.getElementById('crow-icon-slot');
const btnTopSoundText = document.getElementById('btn-top-sound-text');
const btnRestart = document.getElementById('btn-restart');
const btnMenu = document.getElementById('btn-menu');
const btnExit = document.getElementById('btn-exit');

const btnPumpkinMenu = document.getElementById('btn-pumpkin-menu');
const pumpkinPopover = document.getElementById('pumpkin-popover');
const btnRemovePumpkin = document.getElementById('btn-remove-pumpkin');

const goalReachedModal = document.getElementById('goal-reached-modal');
const goalReachedTitle = document.getElementById('goal-reached-title');
const goalReachedText = document.getElementById('goal-reached-text');
const btnGoalContinue = document.getElementById('btn-goal-continue');
const btnGoalFinish = document.getElementById('btn-goal-finish');

const goalModal = document.getElementById('goal-modal');
const goalModalTitle = document.getElementById('goal-modal-title');
const goalModalSub = document.getElementById('goal-modal-sub');
const goalPatrolLabel = document.getElementById('goal-patrol-label');
const goalPatrolIntervalLabel = document.getElementById('goal-patrol-interval-label');
const btnGoalPatrolToggle = document.getElementById('btn-goal-patrol-toggle');
const btnGoalPatrolMinus = document.getElementById('btn-goal-patrol-minus');
const goalPatrolIntervalInput = document.getElementById('goal-patrol-interval-input');
const btnGoalPatrolPlus = document.getElementById('btn-goal-patrol-plus');
const goalCustomInput = document.getElementById('goal-custom-input');
const btnGoalSave = document.getElementById('btn-goal-save');
const btnGoalClear = document.getElementById('btn-goal-clear');
const btnGoalClose = document.getElementById('btn-goal-close');

const controlsModal = document.getElementById('controls-modal');
const controlsModalTitle = document.getElementById('controls-modal-title');
const controlsModalSub = document.getElementById('controls-modal-sub');
const controlsModalList = document.getElementById('controls-modal-list');
const btnControlsBack = document.getElementById('btn-controls-back');

const aboutModal = document.getElementById('about-modal');
const aboutModalText = document.getElementById('about-modal-text');
const btnAboutBack = document.getElementById('btn-about-back');

const alarmModal = document.getElementById('alarm-modal');
const alarmModalTitle = document.getElementById('alarm-modal-title');
const alarmModalSub = document.getElementById('alarm-modal-sub');
const alarmCountdownDisplay = document.getElementById('alarm-countdown-display');
const alarmHoursLabel = document.getElementById('alarm-hours-label');
const alarmMinutesLabel = document.getElementById('alarm-minutes-label');
const alarmHoursInput = document.getElementById('alarm-hours-input');
const alarmMinutesInput = document.getElementById('alarm-minutes-input');
const btnAlarmStart = document.getElementById('btn-alarm-start');
const btnAlarmStop = document.getElementById('btn-alarm-stop');
const btnAlarmClose = document.getElementById('btn-alarm-close');

const restartModal = document.getElementById('restart-modal');
const restartModalTitle = document.getElementById('restart-modal-title');
const restartModalText = document.getElementById('restart-modal-text');
const btnRestartCancel = document.getElementById('btn-restart-cancel');
const btnRestartConfirm = document.getElementById('btn-restart-confirm');

const exitModal = document.getElementById('exit-modal');
const exitModalTitle = document.getElementById('exit-modal-title');
const exitModalText = document.getElementById('exit-modal-text');
const btnExitCancel = document.getElementById('btn-exit-cancel');
const btnExitConfirm = document.getElementById('btn-exit-confirm');

const summaryModal = document.getElementById('summary-modal');
const summaryModalTitle = document.getElementById('summary-modal-title');
const summaryModalSub = document.getElementById('summary-modal-sub');
const summaryLabelTotalTime = document.getElementById('summary-label-total-time');
const summaryLabelDone = document.getElementById('summary-label-done');
const summaryLabelAvg = document.getElementById('summary-label-avg');
const summaryLabelFinishedAt = document.getElementById('summary-label-finished-at');
const summaryLabelLongest = document.getElementById('summary-label-longest');
const summaryTotalTimeEl = document.getElementById('summary-total-time');
const summaryDoneCountEl = document.getElementById('summary-done-count');
const summaryAvgTimeEl = document.getElementById('summary-avg-time');
const summaryFinishedAtEl = document.getElementById('summary-finished-at');
const summaryLongestTaskEl = document.getElementById('summary-longest-task');
const btnSummaryStay = document.getElementById('btn-summary-stay');
const btnSummaryNew = document.getElementById('btn-summary-new');

let summaryShownForSession = false;

function renderFallingLeaves() {
  if (!sceneBgEl) return;
  sceneBgEl.querySelectorAll('.falling-leaf').forEach((el) => el.remove());

  if (leavesCount <= 0) return;

  const anims = ['leafFallRareA', 'leafFallRareB'];
  for (let i = 0; i < leavesCount; i++) {
    const leaf = document.createElement('div');
    leaf.className = 'falling-leaf';

    const w = 8 + (i % 4) * 1.5;
    const h = 5.5 + (i % 3) * 1;
    const dur = (26 + ((i * 7) % 19)).toFixed(1) + 's';
    const delay = (i * 4.5 - 6).toFixed(1) + 's';

    leaf.style.setProperty('--leaf-w', `${w.toFixed(1)}px`);
    leaf.style.setProperty('--leaf-h', `${h.toFixed(1)}px`);
    leaf.style.setProperty('--leaf-anim', anims[i % anims.length]);
    leaf.style.setProperty('--leaf-dur', dur);
    leaf.style.setProperty('--leaf-delay', delay);

    sceneBgEl.appendChild(leaf);
  }
}

function applyMistStrength() {
  const mistEl = sceneBgEl && sceneBgEl.querySelector('.mist');
  if (!mistEl) return;
  mistEl.style.setProperty('--mist-strength', String(mistPower / 100));
}

function formatHMS(totalSec) {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600).toString().padStart(2, '0');
  const m = Math.floor((safe % 3600) / 60).toString().padStart(2, '0');
  const s = (safe % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function formatMinSec(sec) {
  const safe = Math.max(0, Math.round(sec));
  const m = Math.floor(safe / 60).toString().padStart(2, '0');
  const s = (safe % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function renderSessionSummary() {
  const totalCount = state.pumpkins.length;
  const doneCount = state.pumpkins.filter(p => p.popped).length;
  const totalSec = state.pumpkins.reduce((sum, p) => sum + (Number(p.seconds) || 0), 0);
  const avgSec = totalCount > 0 ? totalSec / totalCount : 0;

  let longestPumpkin = null;
  state.pumpkins.forEach((p, idx) => {
    const sec = Number(p.seconds) || 0;
    if (!longestPumpkin || sec > (Number(longestPumpkin.seconds) || 0)) {
      longestPumpkin = { ...p, _index: idx };
    }
  });

  const lastPoppedId = state.popHistory[state.popHistory.length - 1];
  const lastPoppedPumpkin = state.pumpkins.find(p => p.id === lastPoppedId);
  const finishedAt = (lastPoppedPumpkin && lastPoppedPumpkin.completedAt) || getCurrentClockTime();

  if (summaryTotalTimeEl) summaryTotalTimeEl.textContent = formatHMS(totalSec);
  if (summaryDoneCountEl) summaryDoneCountEl.textContent = `${doneCount} / ${totalCount}`;
  if (summaryAvgTimeEl) summaryAvgTimeEl.textContent = formatMinSec(avgSec);
  if (summaryFinishedAtEl) summaryFinishedAtEl.textContent = finishedAt;

  if (summaryLongestTaskEl) {
    if (!longestPumpkin || (Number(longestPumpkin.seconds) || 0) <= 0) {
      summaryLongestTaskEl.textContent = '—';
    } else {
      const label = longestPumpkin.title && longestPumpkin.title.trim()
        ? longestPumpkin.title.trim()
        : t('taskDefault', longestPumpkin._index + 1);
      summaryLongestTaskEl.textContent = `${label} (${formatMinSec(longestPumpkin.seconds)})`;
    }
  }
}

function openSummaryModal() {
  if (!summaryModal) return;
  renderSessionSummary();
  summaryModal.classList.remove('hidden');
}

function closeSummaryModal() {
  if (!summaryModal) return;
  summaryModal.classList.add('hidden');
}

function checkAndShowSessionSummary() {
  if (summaryShownForSession) return;
  const totalCount = state.pumpkins.length;
  if (totalCount === 0) return;
  const allPopped = state.pumpkins.every(p => p.popped);
  if (allPopped) {
    summaryShownForSession = true;
    openSummaryModal();
  }
}

function getInputAlarmSeconds() {
  const h = Math.min(23, Math.max(0, parseInt(alarmHoursInput && alarmHoursInput.value, 10) || 0));
  const m = Math.min(59, Math.max(0, parseInt(alarmMinutesInput && alarmMinutesInput.value, 10) || 0));
  if (alarmHoursInput) alarmHoursInput.value = String(h);
  if (alarmMinutesInput) alarmMinutesInput.value = String(m);
  return h * 3600 + m * 60;
}

function syncAlarmUI() {
  const displaySec = alarmRunning || alarmRemainingSec > 0 ? alarmRemainingSec : getInputAlarmSeconds();
  if (alarmCountdownDisplay) {
    alarmCountdownDisplay.textContent = formatHMS(displaySec);
  }
  if (btnAlarmStop) {
    btnAlarmStop.classList.toggle('hidden', !alarmRunning && alarmRemainingSec === 0);
  }
}

function refreshAlarmCountdown() {
  if (!alarmRunning) return;
  const leftSec = Math.max(0, Math.ceil((alarmEndTime - Date.now()) / 1000));
  alarmRemainingSec = leftSec;
  if (leftSec <= 0) {
    stopAlarmCountdown();
    playAlarmSound();
  } else {
    syncAlarmUI();
  }
}

function stopAlarmCountdown() {
  alarmRunning = false;
  alarmRemainingSec = 0;
  alarmEndTime = 0;
  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }
  syncAlarmUI();
}

function startAlarmCountdown() {
  const sec = getInputAlarmSeconds();
  if (sec <= 0) return;

  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }

  alarmRemainingSec = sec;
  alarmEndTime = Date.now() + sec * 1000;
  alarmRunning = true;
  syncAlarmUI();

  alarmInterval = setInterval(refreshAlarmCountdown, 500);
}

function openAlarmModal() {
  if (!alarmModal) return;
  syncAlarmUI();
  alarmModal.classList.remove('hidden');
}

function closeAlarmModal() {
  if (!alarmModal) return;
  alarmModal.classList.add('hidden');
}

function syncGoalPresetChipsUI(activeMins) {
  const targetMins = typeof activeMins === 'number'
    ? activeMins
    : (goalCustomInput && goalCustomInput.value !== ''
        ? clampGoalMinutes(goalCustomInput.value)
        : goalMinutes);

  document.querySelectorAll('.goal-preset-chip').forEach(chip => {
    const chipMins = parseInt(chip.dataset.goalMins || '0', 10) || 0;
    const isSelected = targetMins > 0 && chipMins === targetMins;
    chip.classList.toggle('is-active', isSelected);
    chip.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
  });
}

function syncGoalModalPatrolUI() {
  if (btnGoalPatrolToggle) {
    btnGoalPatrolToggle.textContent = forestChimeEnabled ? t('sfxOn') : t('sfxOff');
    btnGoalPatrolToggle.classList.toggle('is-off', !forestChimeEnabled);
  }
  if (goalPatrolIntervalInput) {
    goalPatrolIntervalInput.value = String(chimeIntervalMin);
  }
  if (btnGoalPatrolMinus) btnGoalPatrolMinus.disabled = chimeIntervalMin <= 1;
  if (btnGoalPatrolPlus) btnGoalPatrolPlus.disabled = chimeIntervalMin >= 60;

  if (btnGoalPauseToggle) {
    btnGoalPauseToggle.textContent = goalPaused ? t('goalResumeBtn') : t('goalPauseBtn');
    btnGoalPauseToggle.classList.toggle('is-paused', goalPaused);
  }
  if (btnGoalResetTimer) {
    btnGoalResetTimer.textContent = t('goalResetTimerBtn');
  }
  if (goalStatusLineEl) {
    const elapsedFormatted = formatHMS(goalElapsedSec);
    const pauseTag = goalPaused ? ` · ${t('goalPausedBadge')}` : '';
    goalStatusLineEl.textContent = `⏱ ${elapsedFormatted}${pauseTag}`;
    goalStatusLineEl.classList.toggle('is-paused', goalPaused);
  }
  syncGoalPresetChipsUI();
}

function applyPatrolEnabled(enabled) {
  forestChimeEnabled = Boolean(enabled);
  localStorage.setItem(CHIME_ENABLED_KEY, String(forestChimeEnabled));
  if (forestChimeEnabled) {
    syncChimeMilestoneToWorkedSec();
  }
  syncGoalModalPatrolUI();
  syncSettingsControlsUI();
}

function applyPatrolInterval(mins) {
  chimeIntervalMin = clampChimeInterval(mins);
  localStorage.setItem(CHIME_INTERVAL_KEY, String(chimeIntervalMin));
  syncChimeMilestoneToWorkedSec();
  syncGoalModalPatrolUI();
  syncSettingsControlsUI();
}

let btnGoalPauseToggle = document.getElementById('btn-goal-pause-toggle');
let btnGoalResetTimer = document.getElementById('btn-goal-reset-timer');
let goalStatusLineEl = document.getElementById('goal-status-line');

function ensureGoalPauseControls() {
  if (!goalModal) return;
  const card = goalModal.querySelector('.dark-dialog-card') || goalModal;
  if (!goalStatusLineEl) {
    goalStatusLineEl = document.createElement('div');
    goalStatusLineEl.id = 'goal-status-line';
    goalStatusLineEl.className = 'goal-status-line';
    const anchor = goalCustomInput ? goalCustomInput.parentElement : (btnGoalSave && btnGoalSave.parentElement);
    if (anchor && anchor.parentElement) {
      anchor.parentElement.insertBefore(goalStatusLineEl, anchor);
    } else {
      card.appendChild(goalStatusLineEl);
    }
  }
  if (!btnGoalPauseToggle || !btnGoalResetTimer) {
    let row = document.getElementById('goal-pause-controls-row');
    if (!row) {
      row = document.createElement('div');
      row.id = 'goal-pause-controls-row';
      row.className = 'goal-pause-controls-row';
      const actionsAnchor = (btnGoalSave && btnGoalSave.parentElement) || card;
      actionsAnchor.parentElement.insertBefore(row, actionsAnchor);
    }
    if (!btnGoalPauseToggle) {
      btnGoalPauseToggle = document.createElement('button');
      btnGoalPauseToggle.type = 'button';
      btnGoalPauseToggle.id = 'btn-goal-pause-toggle';
      btnGoalPauseToggle.className = 'secondary-btn goal-pause-btn';
      btnGoalPauseToggle.addEventListener('click', () => {
        playButtonClick();
        toggleGoalPaused();
      });
      row.appendChild(btnGoalPauseToggle);
    }
    if (!btnGoalResetTimer) {
      btnGoalResetTimer = document.createElement('button');
      btnGoalResetTimer.type = 'button';
      btnGoalResetTimer.id = 'btn-goal-reset-timer';
      btnGoalResetTimer.className = 'secondary-btn goal-reset-timer-btn';
      btnGoalResetTimer.addEventListener('click', () => {
        playButtonClick();
        resetGoalProgressTimer();
      });
      row.appendChild(btnGoalResetTimer);
    }
  }
  syncGoalModalPatrolUI();
}

function openGoalModal() {
  if (!goalModal) return;
  syncGoalElapsedSec();
  ensureGoalPauseControls();
  if (goalCustomInput) {
    goalCustomInput.value = String(goalMinutes > 0 ? goalMinutes : 60);
  }
  syncGoalModalPatrolUI();
  goalModal.classList.remove('hidden');
}

function closeGoalModal() {
  if (!goalModal) return;
  goalModal.classList.add('hidden');
}

function openGoalReachedModal() {
  if (!goalReachedModal) return;
  if (goalReachedText) {
    goalReachedText.textContent = t('goalReachedText', goalMinutes);
  }
  goalReachedModal.classList.remove('hidden');
}

function closeGoalReachedModal() {
  if (!goalReachedModal) return;
  goalReachedModal.classList.add('hidden');
}

function removeLastPumpkin() {
  if (state.pumpkins.length <= 1) return;
  const candidateIdx = [...state.pumpkins]
    .map((p, i) => ({ p, i }))
    .reverse()
    .find(x => !x.p.running);
  const targetIdx = candidateIdx ? candidateIdx.i : state.pumpkins.length - 1;
  const removed = state.pumpkins[targetIdx];
  if (!removed) return;

  deletePumpkinById(removed.id);
}

function closePumpkinPopover() {
  if (!pumpkinPopover) return;
  pumpkinPopover.classList.add('hidden');
  if (btnPumpkinMenu) btnPumpkinMenu.setAttribute('aria-expanded', 'false');
}

function setSessionGoalMinutes(mins) {
  const prevGoal = goalMinutes;
  goalMinutes = clampGoalMinutes(mins);
  goalNotifiedForTarget = 0;
  if (goalMinutes > 0 && prevGoal === 0) {
    goalElapsedSec = 0;
    goalPaused = false;
    lastChimeMilestoneSec = 0;
  } else {
    syncChimeMilestoneToWorkedSec();
  }
  goalLastTickMs = Date.now();
  localStorage.setItem(GOAL_MINS_KEY, String(goalMinutes));
  localStorage.setItem(GOAL_PAUSED_KEY, String(goalPaused));
  localStorage.setItem(GOAL_ELAPSED_KEY, String(goalElapsedSec));
  localStorage.setItem(GOAL_LAST_TICK_KEY, String(goalLastTickMs));
  if (goalCustomInput) {
    goalCustomInput.value = String(goalMinutes);
  }
  syncGoalPresetChipsUI(goalMinutes);
  syncGoalModalPatrolUI();
  updateTopStatsMeta();
}

function renderControlsGuide() {
  if (!controlsModalList) return;
  const items = t('controlsItems') || [];
  controlsModalList.innerHTML = items.map((item, idx) => `
    <div class="controls-guide-item">
      <div class="controls-guide-num">${idx + 1}</div>
      <div class="controls-guide-body">
        <div class="controls-guide-name">${item.name}</div>
        <div class="controls-guide-desc">${item.desc}</div>
      </div>
    </div>
  `).join('');
}

function openRestartModal() {
  if (!restartModal) return;
  restartModal.classList.remove('hidden');
}

function closeRestartModal() {
  if (!restartModal) return;
  restartModal.classList.add('hidden');
}

function openExitModal() {
  if (!exitModal) return;
  exitModal.classList.remove('hidden');
}

function closeExitModal() {
  if (!exitModal) return;
  exitModal.classList.add('hidden');
}

function resetAllSettingsToDefault() {
  currentLang = 'ru';
  sfxEnabled = true;
  firefliesCount = 3;
  leavesCount = 2;
  rainPower = 0;
  mistPower = 70;
  currentTrackId = MUSIC_TRACKS[0].id;
  currentSkinId = PUMPKIN_SKINS[0].id;
  popPower = 1;
  customBgDataUrl = '';
  forestChimeEnabled = true;
  chimeIntervalMin = 10;
  goalMinutes = 0;
  goalPaused = false;
  goalElapsedSec = 0;
  goalLastTickMs = Date.now();
  goalNotifiedForTarget = 0;
  hidePoppedPumpkins = false;
  focusModeEnabled = false;
  cardsHiddenForBg = false;
  if (workspace) workspace.classList.remove('cards-hidden');

  localStorage.removeItem(LANG_KEY);
  localStorage.removeItem(SFX_KEY);
  localStorage.removeItem(FIREFLIES_KEY);
  localStorage.removeItem(LEAVES_KEY);
  localStorage.removeItem(RAIN_KEY);
  localStorage.removeItem(MIST_KEY);
  localStorage.removeItem(TRACK_KEY);
  localStorage.removeItem(SKIN_KEY);
  localStorage.removeItem(POP_POWER_KEY);
  localStorage.removeItem(CUSTOM_BG_KEY);
  saveCustomBgToDb('').catch(() => {});
  localStorage.removeItem(CHIME_ENABLED_KEY);
  localStorage.removeItem(CHIME_INTERVAL_KEY);
  localStorage.removeItem(GOAL_MINS_KEY);
  localStorage.removeItem(GOAL_PAUSED_KEY);
  localStorage.removeItem(GOAL_ELAPSED_KEY);
  localStorage.removeItem(GOAL_LAST_TICK_KEY);
  localStorage.removeItem(HIDE_POPPED_KEY);
  localStorage.removeItem('pumpky_music_volume');

  syncChimeMilestoneToWorkedSec();

  sound.musicEnabled = true;
  sound.setMusicVolume(0.35);
  sound.setTrack(currentTrackId);
  sound.startAmbient();

  applyCustomBackground();
  renderFireflies();
  renderFallingLeaves();
  renderRainDrops();
  applyMistStrength();
  applyLanguageUI();
}

function applyCustomBackground() {
  if (!sceneBgEl) return;
  if (customBgDataUrl) {
    sceneBgEl.style.backgroundImage = `linear-gradient(180deg, rgba(8, 11, 19, 0.18) 0%, rgba(8, 11, 19, 0.38) 100%), url("${customBgDataUrl}")`;
  } else {
    sceneBgEl.style.backgroundImage = '';
  }
  if (btnResetBg) {
    btnResetBg.classList.toggle('hidden', !customBgDataUrl);
  }
}

function syncTopSoundButton() {
  const isSoundActive = sfxEnabled || sound.musicEnabled;
  if (btnTopSound) {
    btnTopSound.classList.toggle('is-muted', !isSoundActive);
  }
  if (crowIconSlot) {
    crowIconSlot.innerHTML = createCrowSVG(!isSoundActive);
  }
  if (btnTopSoundText) {
    btnTopSoundText.textContent = isSoundActive ? t('topSoundOn') : t('topSoundOff');
  }
}

function setAllSoundEnabled(enabled) {
  sfxEnabled = enabled;
  sound.musicEnabled = enabled;
  localStorage.setItem(SFX_KEY, String(sfxEnabled));
  if (enabled) {
    sound.startAmbient();
    playButtonClick();
  } else {
    sound.stopAmbient();
    sound.stopIntroSound();
  }
  syncRainAudio();
  applyLanguageUI();
}

function syncSettingsBackButton() {
  if (!btnSettingsToPumpkins) return;
  const hasSession = Array.isArray(state.pumpkins) && state.pumpkins.length >= 1;
  btnSettingsToPumpkins.classList.toggle('hidden', !hasSession);
}

function renderTrackOptions() {
  if (!musicTrackSelect) return;
  musicTrackSelect.innerHTML = '';
  MUSIC_TRACKS.forEach(tr => {
    const opt = document.createElement('option');
    opt.value = tr.id;
    opt.textContent = getTrackLabel(tr);
    if (tr.id === currentTrackId) opt.selected = true;
    musicTrackSelect.appendChild(opt);
  });
}

function renderSkinOptions() {
  if (!pumpkinSkinSelect) return;
  pumpkinSkinSelect.innerHTML = '';
  PUMPKIN_SKINS.forEach(sk => {
    const opt = document.createElement('option');
    opt.value = sk.id;
    opt.textContent = getSkinLabel(sk);
    if (sk.id === currentSkinId) opt.selected = true;
    pumpkinSkinSelect.appendChild(opt);
  });
}

function setMenuTab(tabName) {
  const isSettings = tabName === 'settings';
  if (tabSession) tabSession.classList.toggle('active', !isSettings);
  if (tabSettings) tabSettings.classList.toggle('active', isSettings);
  if (panelSession) panelSession.classList.toggle('hidden', isSettings);
  if (panelSettings) panelSettings.classList.toggle('hidden', !isSettings);
  syncSettingsBackButton();
}

function formatDuration(sec) {
  const safe = Math.max(0, Math.floor(Number(sec) || 0));
  const mins = Math.floor(safe / 60).toString().padStart(2, '0');
  const secs = (safe % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

function getCurrentClockTime() {
  const now = new Date();
  return now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function clampCount(val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return 12;
  return Math.min(36, Math.max(1, num));
}

function getTotalWorkedMinutes() {
  const totalSec = state.pumpkins.reduce((sum, p) => sum + (Number(p.seconds) || 0), 0);
  return Math.floor(totalSec / 60);
}

function updateTopStatsMeta() {
  if (appStartTimeEl) {
    appStartTimeEl.textContent = `${t('startPrefix')} ${appLaunchTimeStr}`;
  }
  if (fireTotalMinutesEl) {
    const workedMins = getGoalElapsedMinutes();
    fireTotalMinutesEl.classList.remove('is-goal-active', 'is-goal-half', 'is-goal-done', 'goal-reached', 'is-goal-paused');
    if (goalMinutes > 0) {
      const pauseSuffix = goalPaused ? ` (${t('goalPausedBadge')})` : '';
      fireTotalMinutesEl.textContent = `🔥 ${workedMins} / ${goalMinutes} ${t('minutesUnit')}${pauseSuffix}`;
      if (goalPaused) {
        fireTotalMinutesEl.classList.add('is-goal-paused');
      }
      if (workedMins >= goalMinutes) {
        fireTotalMinutesEl.classList.add('is-goal-done', 'goal-reached');
      } else if (workedMins > 0) {
        fireTotalMinutesEl.classList.add('is-goal-active');
        if (workedMins >= goalMinutes * 0.5) {
          fireTotalMinutesEl.classList.add('is-goal-half');
        }
      }
    } else {
      fireTotalMinutesEl.textContent = `🔥 ${workedMins} ${t('minutesUnit')}`;
    }
  }
  if (saveStatusEl) {
    saveStatusEl.textContent = showingSavedFlash ? t('savedFlash') : t('autosaveOn');
  }
  if (btnSave) {
    btnSave.classList.toggle('is-saved-flash', showingSavedFlash);
    btnSave.textContent = showingSavedFlash ? t('savedFlash') : t('save');
  }
  if (btnFilterPopped) {
    btnFilterPopped.classList.toggle('is-active', hidePoppedPumpkins);
    btnFilterPopped.textContent = hidePoppedPumpkins ? t('showPoppedBtn') : t('hidePoppedBtn');
  }
  if (btnFocusMode) {
    btnFocusMode.classList.toggle('is-active', focusModeEnabled);
    btnFocusMode.textContent = t('focusBtn');
  }
  if (window.PumpkyFeatures && typeof window.PumpkyFeatures.syncGoalChipGlow === 'function') {
    window.PumpkyFeatures.syncGoalChipGlow();
  }
  if (window.PumpkyExtras && typeof window.PumpkyExtras.updateGoalBar === 'function') {
    window.PumpkyExtras.updateGoalBar();
  }
}

function syncSettingsControlsUI() {
  const pct = Math.round(sound.bgmAudio.volume * 100);
  if (menuMusicSlider) menuMusicSlider.value = pct;
  if (menuMusicValue) menuMusicValue.textContent = `${pct}%`;
  if (btnMenuMusicToggle) {
    btnMenuMusicToggle.textContent = sound.musicEnabled ? t('musicOn') : t('musicOff');
    btnMenuMusicToggle.classList.toggle('is-off', !sound.musicEnabled);
  }
  renderTrackOptions();
  renderSkinOptions();

  if (popPowerSlider) popPowerSlider.value = String(popPower);
  if (popPowerValue) popPowerValue.textContent = `${popPower}x`;

  if (firefliesCountValEl) {
    firefliesCountValEl.textContent = String(firefliesCount);
  }
  if (btnFirefliesMinus) btnFirefliesMinus.disabled = firefliesCount <= 0;
  if (btnFirefliesPlus) btnFirefliesPlus.disabled = firefliesCount >= 10;

  if (leavesCountValEl) {
    leavesCountValEl.textContent = String(leavesCount);
  }
  if (btnLeavesMinus) btnLeavesMinus.disabled = leavesCount <= 0;
  if (btnLeavesPlus) btnLeavesPlus.disabled = leavesCount >= 8;

  if (rainPowerSlider) rainPowerSlider.value = String(rainPower);
  if (rainPowerValue) rainPowerValue.textContent = `${rainPower}%`;

  if (mistPowerSlider) mistPowerSlider.value = String(mistPower);
  if (mistPowerValue) mistPowerValue.textContent = `${mistPower}%`;

  if (btnCheckUpdate) btnCheckUpdate.textContent = t('checkUpdateBtn');
  if (updateCheckStatusEl) updateCheckStatusEl.textContent = updateCheckStatusText;

  if (btnForestChime) {
    btnForestChime.textContent = forestChimeEnabled ? t('sfxOn') : t('sfxOff');
    btnForestChime.classList.toggle('is-off', !forestChimeEnabled);
  }

  if (chimeIntervalValEl) {
    chimeIntervalValEl.textContent = `${chimeIntervalMin} ${t('minutesUnit')}`;
  }
  if (btnChimeIntervalMinus) btnChimeIntervalMinus.disabled = chimeIntervalMin <= 1;
  if (btnChimeIntervalPlus) btnChimeIntervalPlus.disabled = chimeIntervalMin >= 60;

  syncGoalModalPatrolUI();

  if (btnMenuZen) {
    btnMenuZen.textContent = cardsHiddenForBg ? t('zenCards') : t('zenBg');
    btnMenuZen.classList.toggle('active-mode', cardsHiddenForBg);
  }

  if (btnResetBg) {
    btnResetBg.classList.toggle('hidden', !customBgDataUrl);
  }

  syncSettingsBackButton();
  syncTopSoundButton();
  syncAlarmUI();
}

function applyLanguageUI() {
  document.documentElement.lang = currentLang;
  if (tabSession) tabSession.textContent = t('tabSession');
  if (tabSettings) tabSettings.textContent = t('tabSettings');
  if (btnLang) btnLang.textContent = t('langBtn');
  if (btnSfx) {
    btnSfx.textContent = sfxEnabled ? t('sfxOn') : t('sfxOff');
    btnSfx.classList.toggle('is-off', !sfxEnabled);
  }
  if (btnSkipIntro) btnSkipIntro.textContent = t('skipIntro');
  if (menuSubtitleEl) menuSubtitleEl.textContent = t('subtitle');
  if (menuCountLabelEl) menuCountLabelEl.textContent = t('countLabel');
  if (btnStartSession) btnStartSession.textContent = t('startSession');
  if (btnContinueSaved) btnContinueSaved.textContent = t('continueSaved');
  if (settingsHeadingEl) settingsHeadingEl.textContent = `${t('settingsHeading')} · v${APP_VERSION}`;
  if (settingLangLabelEl) settingLangLabelEl.textContent = t('settingLang');
  if (settingSfxLabelEl) settingSfxLabelEl.textContent = t('settingSfx');
  if (settingMusicLabelEl) settingMusicLabelEl.textContent = t('settingMusic');
  if (settingTrackLabelEl) settingTrackLabelEl.textContent = t('settingTrack');
  if (settingSkinLabelEl) settingSkinLabelEl.textContent = t('settingSkin');
  if (settingPopPowerLabelEl) settingPopPowerLabelEl.textContent = t('settingPopPower');
  if (settingFirefliesLabelEl) settingFirefliesLabelEl.textContent = t('settingFireflies');
  if (settingLeavesLabelEl) settingLeavesLabelEl.textContent = t('settingLeaves');
  if (settingRainLabelEl) settingRainLabelEl.textContent = t('settingRain');
  if (settingMistLabelEl) settingMistLabelEl.textContent = t('settingMist');
  if (settingBgLabelEl) settingBgLabelEl.textContent = t('settingBg');
  if (settingCustomBgLabelEl) settingCustomBgLabelEl.textContent = t('settingCustomBg');
  if (btnChooseBg) btnChooseBg.textContent = t('chooseBgBtn');
  if (btnResetBg) btnResetBg.textContent = t('resetBgBtn');
  if (settingCheckUpdateLabelEl) settingCheckUpdateLabelEl.textContent = t('settingCheckUpdate');
  if (btnCheckUpdate) btnCheckUpdate.textContent = t('checkUpdateBtn');
  if (settingResetDefaultsLabelEl) settingResetDefaultsLabelEl.textContent = t('settingResetDefaults');
  if (btnResetDefaults) btnResetDefaults.textContent = t('resetDefaultsBtn');
  if (settingChimeLabelEl) settingChimeLabelEl.textContent = t('settingChime');
  if (settingChimeIntervalLabelEl) settingChimeIntervalLabelEl.textContent = t('settingChimeInterval');
  if (settingControlsLabelEl) settingControlsLabelEl.textContent = t('settingControls');
  if (btnOpenControls) btnOpenControls.textContent = t('openControlsBtn');
  if (settingAboutLabelEl) settingAboutLabelEl.textContent = t('settingAbout');
  if (btnOpenAbout) btnOpenAbout.textContent = t('openAboutBtn');
  if (settingSupportLabelEl) settingSupportLabelEl.textContent = t('settingSupport');
  if (btnSupportAuthor) btnSupportAuthor.textContent = t('supportBtn');
  if (aboutModalText) aboutModalText.textContent = `${t('aboutDesc')} (v${APP_VERSION})`;
  if (btnAboutBack) btnAboutBack.textContent = t('aboutBack');
  if (settingExitLabelEl) settingExitLabelEl.textContent = t('settingExit');
  if (btnMenuExit) btnMenuExit.textContent = t('exit');
  if (btnSettingsToPumpkins) btnSettingsToPumpkins.textContent = t('backToPumpkins');

  if (goalModalTitle) goalModalTitle.textContent = t('goalTitle');
  if (goalModalSub) goalModalSub.textContent = t('goalSub');
  if (goalPatrolLabel) goalPatrolLabel.textContent = t('goalPatrolLabel');
  if (goalPatrolIntervalLabel) goalPatrolIntervalLabel.textContent = t('goalPatrolIntervalLabel');
  if (btnGoalClear) btnGoalClear.textContent = t('goalClear');
  if (btnGoalClose) btnGoalClose.textContent = t('goalClose');

  if (goalReachedTitle) goalReachedTitle.textContent = t('goalReachedTitle');
  if (btnGoalContinue) btnGoalContinue.textContent = t('goalContinueBtn');
  if (btnGoalFinish) btnGoalFinish.textContent = t('goalFinishBtn');
  if (goalReachedText && goalReachedModal && !goalReachedModal.classList.contains('hidden')) {
    goalReachedText.textContent = t('goalReachedText', goalMinutes);
  }

  if (controlsModalTitle) controlsModalTitle.textContent = t('controlsTitle');
  if (controlsModalSub) controlsModalSub.textContent = t('controlsSub');
  if (btnControlsBack) btnControlsBack.textContent = t('aboutBack');
  renderControlsGuide();

  if (labelDoneEl) labelDoneEl.textContent = t('doneLabel');
  if (btnAddPumpkin) btnAddPumpkin.textContent = t('addPumpkin');
  if (btnPumpkinMenu) btnPumpkinMenu.textContent = t('pumpkinMenuBtn');
  if (btnRemovePumpkin) btnRemovePumpkin.textContent = t('removePumpkin');
  if (btnSave) btnSave.textContent = showingSavedFlash ? t('savedFlash') : t('save');
  if (btnRestart) btnRestart.textContent = t('restart');
  if (btnMenu) btnMenu.textContent = t('menu');
  if (btnExit) btnExit.textContent = t('exit');

  if (alarmModalTitle) alarmModalTitle.textContent = t('alarmTitle');
  if (alarmModalSub) alarmModalSub.textContent = t('alarmSub');
  if (alarmHoursLabel) alarmHoursLabel.textContent = t('alarmHours');
  if (alarmMinutesLabel) alarmMinutesLabel.textContent = t('alarmMinutes');
  if (btnAlarmStart) btnAlarmStart.textContent = t('alarmStart');
  if (btnAlarmStop) btnAlarmStop.textContent = t('alarmStop');
  if (btnAlarmClose) btnAlarmClose.textContent = t('alarmClose');

  if (restartModalTitle) restartModalTitle.textContent = t('restartTitle');
  if (restartModalText) restartModalText.textContent = t('confirmRestart');
  if (btnRestartCancel) btnRestartCancel.textContent = t('restartCancel');
  if (btnRestartConfirm) btnRestartConfirm.textContent = t('restartConfirm');

  if (exitModalTitle) exitModalTitle.textContent = t('exitTitle');
  if (exitModalText) exitModalText.textContent = t('exitText');
  if (btnExitCancel) btnExitCancel.textContent = t('exitCancel');
  if (btnExitConfirm) btnExitConfirm.textContent = t('exitConfirm');

  if (summaryModalTitle) summaryModalTitle.textContent = t('summaryTitle');
  if (summaryModalSub) summaryModalSub.textContent = t('summarySub');
  if (summaryLabelTotalTime) summaryLabelTotalTime.textContent = t('summaryTotalTime');
  if (summaryLabelDone) summaryLabelDone.textContent = t('summaryDone');
  if (summaryLabelAvg) summaryLabelAvg.textContent = t('summaryAvg');
  if (summaryLabelFinishedAt) summaryLabelFinishedAt.textContent = t('summaryFinishedAt');
  if (summaryLabelLongest) summaryLabelLongest.textContent = t('summaryLongest');
  if (btnSummaryStay) btnSummaryStay.textContent = t('summaryStay');
  if (btnSummaryNew) btnSummaryNew.textContent = t('summaryNew');

  updateTopStatsMeta();
  syncSettingsControlsUI();
  if (window.PumpkyFeatures && typeof window.PumpkyFeatures.syncRainSoundUI === 'function') {
    window.PumpkyFeatures.syncRainSoundUI();
  }
  if (workspace && !workspace.classList.contains('hidden')) {
    renderGarden();
  }
  if (summaryModal && !summaryModal.classList.contains('hidden')) {
    renderSessionSummary();
  }
}

function makeFreshPumpkin(id) {
  return {
    id,
    title: '',
    seconds: 0,
    running: false,
    popped: false,
    completedAt: null,
    hueShift: Math.floor(Math.random() * 14) - 7,
    scale: (0.94 + Math.random() * 0.14).toFixed(2)
  };
}

function saveState(showFlash = false) {
  const toSave = {
    pumpkins: state.pumpkins.map(p => ({ ...p, running: false, lastTickAt: null })),
    popHistory: state.popHistory
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (_) { }

  if (showFlash) {
    showingSavedFlash = true;
    updateTopStatsMeta();
    if (saveFlashTimer) clearTimeout(saveFlashTimer);
    saveFlashTimer = setTimeout(() => {
      showingSavedFlash = false;
      updateTopStatsMeta();
    }, 1500);
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.pumpkins) && parsed.pumpkins.length >= 1) {
      parsed.pumpkins = parsed.pumpkins.map(p => ({
        ...p,
        title: typeof p.title === 'string' ? p.title : '',
        running: false,
        lastTickAt: null
      }));
      return parsed;
    }
  } catch (e) {
    console.error('Ошибка чтения сохранения:', e);
  }
  return null;
}

function spawnPumpkinSplatOnElement(hostEl, skin) {
  if (!hostEl) return;

  const activeSkin = skin || getSkinById(currentSkinId);
  const burst = document.createElement('div');
  burst.className = 'splat-burst';

  const palette = activeSkin.splatPalette;
  const piecesCount = Math.round(13 + (popPower - 1) * 5);
  const powerBoost = 1 + (popPower - 1) * 0.34;
  const baseSpread = (activeSkin.splatSpread || 52) * powerBoost;
  const baseDur = (activeSkin.splatDuration || 2.2) + (popPower - 1) * 0.08;

  for (let i = 0; i < piecesCount; i++) {
    const piece = document.createElement('span');
    piece.className = 'splat-piece';

    const angle = (Math.PI * 2 * i) / piecesCount + (Math.random() * 0.55 - 0.275);
    const dist = baseSpread * 0.58 + Math.random() * baseSpread * 0.95;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist - (6 + (popPower - 1) * 2.2);
    const rawSize = i % 7 === 0 ? 8 : Math.round(8 + Math.random() * 11);
    const sz = Math.min(34, Math.round(rawSize * (1 + (popPower - 1) * 0.14)));
    const sc = ((0.9 + Math.random() * 0.7) * (1 + (popPower - 1) * 0.12)).toFixed(2);
    const rot = `${Math.floor(Math.random() * 360 - 180)}deg`;
    const dur = `${(baseDur + (Math.random() * 0.6 - 0.3)).toFixed(2)}s`;
    const col = i % 7 === 0 ? activeSkin.splatAccent : palette[i % palette.length];

    piece.style.setProperty('--tx', `${tx.toFixed(1)}px`);
    piece.style.setProperty('--ty', `${ty.toFixed(1)}px`);
    piece.style.setProperty('--sz', `${sz}px`);
    piece.style.setProperty('--sc', sc);
    piece.style.setProperty('--rot', rot);
    piece.style.setProperty('--dur', dur);
    piece.style.setProperty('--col', col);

    burst.appendChild(piece);
  }

  const maxPieceDurSec = baseDur + 0.3;
  const cleanupDelayMs = Math.max(3600, Math.ceil(maxPieceDurSec * 1000) + 200);

  hostEl.appendChild(burst);

  setTimeout(() => {
    burst.remove();
  }, cleanupDelayMs);

  return Math.ceil(maxPieceDurSec * 1000);
}

function createPumpkinSVG(hueShift, popped) {
  const skin = getSkinById(currentSkinId);
  if (popped) {
    return skin.renderPopped(hueShift);
  }
  return skin.renderIntact(hueShift);
}

function commitTaskTitle(id, rawValue) {
  const target = state.pumpkins.find(p => p.id === id);
  if (target) {
    target.title = rawValue.trim().slice(0, 48);
    saveState();
  }
  editingTaskId = null;
  hideTextInputHint();
  renderGarden();
}

function reorderPumpkinsBySwap(sourceId, targetId) {
  if (!sourceId || !targetId || sourceId === targetId) return;
  const fromIdx = state.pumpkins.findIndex(p => p.id === sourceId);
  const toIdx = state.pumpkins.findIndex(p => p.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return;

  const temp = state.pumpkins[fromIdx];
  state.pumpkins[fromIdx] = state.pumpkins[toIdx];
  state.pumpkins[toIdx] = temp;

  playButtonClick();
  saveState();
  renderGarden();
}

function deletePumpkinById(id) {
  if (state.pumpkins.length <= 1) return;
  const idx = state.pumpkins.findIndex(p => p.id === id);
  if (idx === -1) return;

  state.pumpkins.splice(idx, 1);
  state.popHistory = state.popHistory.filter(item => item !== id);
  if (editingTaskId === id) {
    editingTaskId = null;
    hideTextInputHint();
  }

  playButtonClick();
  renderGarden();
  saveState();
  checkAndShowSessionSummary();
}

function renderGarden() {
  if (!gardenGrid) return;
  gardenGrid.innerHTML = '';
  const activeSkin = getSkinById(currentSkinId);
  const anyRunning = state.pumpkins.some(item => item.running);

  let done = 0;
  state.pumpkins.forEach((p, index) => {
    if (p.popped) done++;
    const isHidingPopped = hidePoppedPumpkins && p.popped && pendingHidePoppedTimers.has(p.id);
    if (hidePoppedPumpkins && p.popped && !isHidingPopped) return;

    const card = document.createElement('div');
    card.className = 'pumpkin-card';
    card.setAttribute('data-pumpkin-id', String(p.id));
    if (p.running) card.classList.add('running');
    if (p.popped) card.classList.add('popped');
    if (isHidingPopped) card.classList.add('is-hiding-popped');
    if (focusModeEnabled && anyRunning && !p.running) {
      card.classList.add('is-dimmed');
    }

    if (state.pumpkins.length > 1) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'card-delete-btn';
      delBtn.textContent = '×';
      delBtn.title = t('deleteTitle');
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deletePumpkinById(p.id);
      });
      card.appendChild(delBtn);
    }

    card.draggable = editingTaskId !== p.id;

    card.addEventListener('dragstart', (e) => {
      if (editingTaskId === p.id) {
        e.preventDefault();
        return;
      }
      draggedPumpkinId = p.id;
      card.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(p.id));
      }
    });

    card.addEventListener('dragover', (e) => {
      if (!draggedPumpkinId || draggedPumpkinId === p.id) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      card.classList.add('drag-over');
    });

    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-over');
    });

    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('drag-over');
      const sourceId = draggedPumpkinId || Number(e.dataTransfer && e.dataTransfer.getData('text/plain'));
      draggedPumpkinId = null;
      reorderPumpkinsBySwap(sourceId, p.id);
    });

    card.addEventListener('dragend', () => {
      draggedPumpkinId = null;
      gardenGrid.querySelectorAll('.pumpkin-card.is-dragging, .pumpkin-card.drag-over').forEach(el => {
        el.classList.remove('is-dragging', 'drag-over');
      });
    });

    const wobbleDur = (3 + (index % 5) * 0.35).toFixed(2) + 's';
    const wobbleDelay = ((index % 7) * -0.4).toFixed(2) + 's';

    const visual = document.createElement('div');
    visual.className = 'pumpkin-visual';
    if (p.id === lastGrownPumpkinId) {
      visual.classList.add('pumpkin-growing');
    }
    visual.style.setProperty('--wobble-dur', wobbleDur);
    visual.style.setProperty('--wobble-delay', wobbleDelay);
    visual.style.transform = `scale(${p.scale})`;
    visual.title = p.popped ? t('replantTitle') : t('popTitle');
    visual.innerHTML = createPumpkinSVG(p.hueShift, p.popped);

    if (p.id === lastPoppedPumpkinId) {
      const splatMs = spawnPumpkinSplatOnElement(visual, activeSkin) || 2400;
      if (hidePoppedPumpkins && p.popped && pendingHidePoppedTimers.has(p.id)) {
        const existing = pendingHidePoppedTimers.get(p.id);
        clearTimeout(existing.timerId);
        const waitMs = Math.max(200, splatMs - (Date.now() - existing.startedAt));
        const timerId = setTimeout(() => {
          pendingHidePoppedTimers.delete(p.id);
          if (hidePoppedPumpkins && p.popped) {
            renderGarden();
          }
        }, waitMs);
        pendingHidePoppedTimers.set(p.id, { timerId, startedAt: existing.startedAt });
      }
    }

    visual.addEventListener('click', () => {
      playButtonClick();
      togglePopPumpkin(p.id);
    });

    const timerPill = document.createElement('div');
    timerPill.className = 'timer-pill';
    timerPill.title = t('timerTitle');
    timerPill.textContent = p.running ? `⏸ ${formatDuration(p.seconds)}` : `▶ ${formatDuration(p.seconds)}`;
    timerPill.addEventListener('click', () => {
      playButtonClick();
      toggleTimer(p.id);
    });

    const titleWrap = document.createElement('div');
    titleWrap.className = 'task-field-wrap';

    if (editingTaskId === p.id) {
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'task-title-input';
      input.value = p.title || '';
      input.placeholder = t('enterTextHint');
      input.maxLength = 48;

      input.addEventListener('mouseenter', () => showTextInputHint(input));
      input.addEventListener('mousemove', () => moveTextInputHint(input));
      input.addEventListener('mouseleave', hideTextInputHint);

      let finished = false;
      const finishEdit = (save) => {
        if (finished) return;
        finished = true;
        hideTextInputHint();
        if (save) {
          commitTaskTitle(p.id, input.value);
        } else {
          editingTaskId = null;
          renderGarden();
        }
      };

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          finishEdit(true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finishEdit(false);
        }
      });

      input.addEventListener('blur', () => finishEdit(true));

      titleWrap.appendChild(input);
      setTimeout(() => {
        input.focus();
        input.select();
      }, 0);
    } else {
      const box = document.createElement('div');
      const hasCustomTitle = Boolean(p.title && p.title.trim());
      box.className = 'task-title-box' + (hasCustomTitle ? '' : ' is-placeholder');
      box.textContent = hasCustomTitle ? p.title : t('taskPlaceholder', index + 1);

      box.addEventListener('mouseenter', () => showTextInputHint(box));
      box.addEventListener('mousemove', () => moveTextInputHint(box));
      box.addEventListener('mouseleave', hideTextInputHint);

      box.addEventListener('click', (e) => {
        e.stopPropagation();
        playButtonClick();
        hideTextInputHint();
        editingTaskId = p.id;
        renderGarden();
      });
      titleWrap.appendChild(box);
    }

    const doneBox = document.createElement('div');
    doneBox.className = 'done-time-box' + (p.popped ? '' : ' is-empty');
    doneBox.textContent = p.popped ? t('poppedAt', p.completedAt) : '';

    card.appendChild(visual);
    card.appendChild(timerPill);
    card.appendChild(titleWrap);
    card.appendChild(doneBox);
    gardenGrid.appendChild(card);
  });

  if (doneCountEl) doneCountEl.textContent = String(done);
  if (totalCountEl) totalCountEl.textContent = String(state.pumpkins.length);
  if (btnAddPumpkin) {
    btnAddPumpkin.disabled = state.pumpkins.length >= 36;
  }
  if (btnRemovePumpkin) {
    btnRemovePumpkin.disabled = state.pumpkins.length <= 1;
  }

  updateTopStatsMeta();
  lastGrownPumpkinId = null;
  lastPoppedPumpkinId = null;
}

function updateRunningTimerPillsOnly() {
  if (!gardenGrid) return;
  const glowPeak = Math.sin((Date.now() / 2400) * Math.PI) > 0;
  for (const p of state.pumpkins) {
    if (!p || p.popped) continue;
    const card = gardenGrid.querySelector(`.pumpkin-card[data-pumpkin-id="${p.id}"]`);
    if (!card) continue;
    card.classList.toggle('running', Boolean(p.running));
    card.classList.toggle('glow-peak', Boolean(p.running && glowPeak));
    const pill = card.querySelector('.timer-pill');
    if (pill) {
      pill.textContent = p.running ? `⏸ ${formatDuration(p.seconds)}` : `▶ ${formatDuration(p.seconds)}`;
    }
  }
}

function createSession(count) {
  const safeCount = clampCount(count);
  state.pumpkins = Array.from({ length: safeCount }, (_, i) => makeFreshPumpkin(i + 1));
  state.popHistory = [];
  lastChimeMilestoneSec = 0;
  resetGoalProgressTimer();
  summaryShownForSession = false;
  editingTaskId = null;
  saveState();
  openWorkspace();
}

function openWorkspace() {
  if (introOverlay) {
    introOverlay.classList.remove('active');
    introOverlay.classList.add('hidden', 'is-closed');
    introOverlay.style.display = 'none';
    introOverlay.style.pointerEvents = 'none';
  }
  if (startOverlay) {
    startOverlay.classList.remove('visible');
    startOverlay.classList.add('hidden');
  }
  if (workspace) {
    workspace.classList.remove('hidden');
    requestAnimationFrame(() => workspace.classList.add('visible'));
  }

  renderGarden();
  startGlobalTicker();
}

function openMenu(initialTab = 'session') {
  closePumpkinPopover();
  editingTaskId = null;
  hideTextInputHint();
  setMenuTab(initialTab);
  syncSettingsControlsUI();

  if (workspace) {
    workspace.classList.remove('visible');
    workspace.classList.add('hidden');
  }
  if (startOverlay) {
    startOverlay.classList.remove('hidden');
    requestAnimationFrame(() => startOverlay.classList.add('visible'));
  }
}

function toggleBackgroundView() {
  if (!workspace || workspace.classList.contains('hidden')) return;
  cardsHiddenForBg = !cardsHiddenForBg;
  workspace.classList.toggle('cards-hidden', cardsHiddenForBg);
  syncSettingsControlsUI();
}

function exitApplication() {
  state.pumpkins.forEach(p => {
    p.running = false;
    p.lastTickAt = null;
  });
  saveState();
  sound.stopAmbient();
  sound.stopIntroSound();
  if (window.pumpkyAPI && typeof window.pumpkyAPI.quitApp === 'function') {
    window.pumpkyAPI.quitApp();
  } else {
    window.close();
  }
}

function toggleTimer(id) {
  sound.init();
  const target = state.pumpkins.find(p => p.id === id);
  if (!target || target.popped) return;

  const now = Date.now();
  if (target.running && target.lastTickAt) {
    target.seconds += Math.max(0, Math.floor((now - target.lastTickAt) / 1000));
  }

  target.running = !target.running;
  target.lastTickAt = target.running ? now : null;

  checkForestChimeByWorkedTime();
  checkSessionGoalReached();
  renderGarden();
  saveState();
}

function togglePopPumpkin(id) {
  const target = state.pumpkins.find(p => p.id === id);
  if (!target) return;

  if (!target.popped) {
    if (target.running && target.lastTickAt) {
      target.seconds += Math.max(0, Math.floor((Date.now() - target.lastTickAt) / 1000));
    }
    target.popped = true;
    target.running = false;
    target.lastTickAt = null;
    target.completedAt = getCurrentClockTime();
    state.popHistory.push(id);
    lastPoppedPumpkinId = id;
    sound.playPopSound();

    if (hidePoppedPumpkins) {
      const prevTimer = pendingHidePoppedTimers.get(id);
      if (prevTimer) clearTimeout(prevTimer.timerId);
      const activeSkin = getSkinById(currentSkinId);
      const baseDurSec = (activeSkin && activeSkin.splatDuration ? activeSkin.splatDuration : 2.2) + (popPower - 1) * 0.08 + 0.3;
      const waitMs = Math.ceil(baseDurSec * 1000);
      const startedAt = Date.now();
      const timerId = setTimeout(() => {
        pendingHidePoppedTimers.delete(id);
        const currentTarget = state.pumpkins.find(item => item.id === id);
        if (hidePoppedPumpkins && currentTarget && currentTarget.popped) {
          renderGarden();
        }
      }, waitMs);
      pendingHidePoppedTimers.set(id, { timerId, startedAt });
    }
  } else {
    const prevTimer = pendingHidePoppedTimers.get(id);
    if (prevTimer) {
      clearTimeout(prevTimer.timerId);
      pendingHidePoppedTimers.delete(id);
    }
    target.popped = false;
    target.running = false;
    target.lastTickAt = null;
    target.seconds = 0;
    target.completedAt = null;
    state.popHistory = state.popHistory.filter(item => item !== id);
    summaryShownForSession = false;
    lastGrownPumpkinId = id;
    playGrowUpSound();
  }

  checkForestChimeByWorkedTime();
  checkSessionGoalReached();
  renderGarden();
  saveState();
  checkAndShowSessionSummary();
}

function addFreshPumpkin() {
  if (state.pumpkins.length >= 36) return;
  const maxId = state.pumpkins.reduce((acc, p) => Math.max(acc, p.id), 0);
  const newPumpkin = makeFreshPumpkin(maxId + 1);
  state.pumpkins.push(newPumpkin);
  summaryShownForSession = false;
  lastGrownPumpkinId = newPumpkin.id;
  playGrowUpSound();
  renderGarden();
  saveState();
}

function startGlobalTicker() {
  if (tickerInterval) clearInterval(tickerInterval);
  lastTickerNow = Date.now();

  tickerInterval = setInterval(() => {
    const now = Date.now();
    const diffSec = Math.max(0, Math.min(5, Math.floor((now - lastTickerNow) / 1000)));
    let changed = false;

    if (diffSec > 0) {
      lastTickerNow = now;
      for (const p of state.pumpkins) {
        if (p && p.running && !p.popped) {
          p.seconds = (Number(p.seconds) || 0) + diffSec;
          p.lastTickAt = now;
          changed = true;
        }
      }
    }

    const prevGoalMins = Math.floor(goalElapsedSec / 60);
    syncGoalElapsedSec(now);
    const currGoalMins = Math.floor(goalElapsedSec / 60);
    const goalMinuteChanged = goalMinutes > 0 && !goalPaused && currGoalMins !== prevGoalMins;

    if (changed || goalMinuteChanged) {
      checkForestChimeByWorkedTime();
      if (goalMinutes > 0 && !goalPaused) {
        checkSessionGoalReached();
      }
      updateTopStatsMeta();
      if (changed && state.pumpkins.some(p => p.running && p.seconds % 10 === 0)) {
        saveState();
      }
    }

    if (workspace && !workspace.classList.contains('hidden')) {
      updateRunningTimerPillsOnly();
    }
  }, 500);
}

// --- Привязка событий ---
if (tabSession) {
  tabSession.addEventListener('click', () => {
    playButtonClick();
    setMenuTab('session');
  });
}

if (tabSettings) {
  tabSettings.addEventListener('click', () => {
    playButtonClick();
    setMenuTab('settings');
  });
}

if (btnSettingsToPumpkins) {
  btnSettingsToPumpkins.addEventListener('click', () => {
    playButtonClick();
    sound.playWelcomeChord();
    openWorkspace();
  });
}

if (btnFocusMode) {
  btnFocusMode.addEventListener('click', () => {
    playButtonClick();
    focusModeEnabled = !focusModeEnabled;
    updateTopStatsMeta();
    renderGarden();
  });
}

if (btnFilterPopped) {
  btnFilterPopped.addEventListener('click', () => {
    playButtonClick();
    hidePoppedPumpkins = !hidePoppedPumpkins;
    localStorage.setItem(HIDE_POPPED_KEY, String(hidePoppedPumpkins));
    if (!hidePoppedPumpkins) {
      pendingHidePoppedTimers.forEach((entry) => clearTimeout(entry.timerId));
      pendingHidePoppedTimers.clear();
    }
    closePumpkinPopover();
    updateTopStatsMeta();
    renderGarden();
  });
}

if (fireTotalMinutesEl) {
  fireTotalMinutesEl.addEventListener('click', () => {
    playButtonClick();
    openGoalModal();
  });
}

if (btnGoalPatrolToggle) {
  btnGoalPatrolToggle.addEventListener('click', () => {
    const next = !forestChimeEnabled;
    if (next) playButtonClick();
    applyPatrolEnabled(next);
  });
}

if (btnGoalPatrolMinus) {
  btnGoalPatrolMinus.addEventListener('click', () => {
    playButtonClick();
    applyPatrolInterval(chimeIntervalMin - 1);
  });
}

if (btnGoalPatrolPlus) {
  btnGoalPatrolPlus.addEventListener('click', () => {
    playButtonClick();
    applyPatrolInterval(chimeIntervalMin + 1);
  });
}

if (goalPatrolIntervalInput) {
  goalPatrolIntervalInput.addEventListener('change', () => {
    playButtonClick();
    applyPatrolInterval(goalPatrolIntervalInput.value);
  });
}

document.querySelectorAll('.goal-preset-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    playButtonClick();
    const mins = parseInt(chip.dataset.goalMins || '0', 10) || 0;
    if (goalCustomInput) {
      goalCustomInput.value = String(mins);
    }
    syncGoalPresetChipsUI(mins);
    setSessionGoalMinutes(mins);
  });
});

if (goalCustomInput) {
  goalCustomInput.addEventListener('input', () => {
    const raw = parseInt(goalCustomInput.value, 10);
    syncGoalPresetChipsUI(Number.isNaN(raw) ? 0 : raw);
  });
}

if (btnGoalSave) {
  btnGoalSave.addEventListener('click', () => {
    playButtonClick();
    setSessionGoalMinutes(goalCustomInput ? goalCustomInput.value : 0);
    if (goalPatrolIntervalInput) {
      applyPatrolInterval(goalPatrolIntervalInput.value);
    }
    closeGoalModal();
  });
}

if (btnGoalClear) {
  btnGoalClear.addEventListener('click', () => {
    playButtonClick();
    setSessionGoalMinutes(0);
    closeGoalModal();
  });
}

if (btnGoalClose) {
  btnGoalClose.addEventListener('click', () => {
    playButtonClick();
    closeGoalModal();
  });
}

if (goalModal) {
  goalModal.addEventListener('click', (e) => {
    if (e.target === goalModal) closeGoalModal();
  });
}

if (btnForestChime) {
  btnForestChime.addEventListener('click', () => {
    const next = !forestChimeEnabled;
    if (next) playButtonClick();
    applyPatrolEnabled(next);
  });
}

if (btnChimeIntervalMinus) {
  btnChimeIntervalMinus.addEventListener('click', () => {
    playButtonClick();
    applyPatrolInterval(chimeIntervalMin - 1);
  });
}

if (btnChimeIntervalPlus) {
  btnChimeIntervalPlus.addEventListener('click', () => {
    playButtonClick();
    applyPatrolInterval(chimeIntervalMin + 1);
  });
}

if (btnOpenControls && controlsModal) {
  btnOpenControls.addEventListener('click', () => {
    playButtonClick();
    renderControlsGuide();
    controlsModal.classList.remove('hidden');
  });
}

if (btnControlsBack && controlsModal) {
  btnControlsBack.addEventListener('click', () => {
    playButtonClick();
    controlsModal.classList.add('hidden');
  });
}

if (controlsModal) {
  controlsModal.addEventListener('click', (e) => {
    if (e.target === controlsModal) controlsModal.classList.add('hidden');
  });
}

if (btnChooseBg && customBgInput) {
  btnChooseBg.addEventListener('click', () => {
    playButtonClick();
    customBgInput.click();
  });

  customBgInput.addEventListener('change', () => {
    const file = customBgInput.files && customBgInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      customBgDataUrl = reader.result;
      localStorage.removeItem(CUSTOM_BG_KEY);
      try {
        await saveCustomBgToDb(customBgDataUrl);
      } catch (_) { }
      applyCustomBackground();
    };
    reader.readAsDataURL(file);
    customBgInput.value = '';
  });
}

if (btnResetBg) {
  btnResetBg.addEventListener('click', () => {
    playButtonClick();
    customBgDataUrl = '';
    localStorage.removeItem(CUSTOM_BG_KEY);
    saveCustomBgToDb('').catch(() => {});
    applyCustomBackground();
  });
}

if (btnCheckUpdate) {
  btnCheckUpdate.addEventListener('click', async () => {
    playButtonClick();
    updateCheckStatusText = t('updateChecking');
    if (updateCheckStatusEl) updateCheckStatusEl.textContent = updateCheckStatusText;
    btnCheckUpdate.disabled = true;

    try {
      if (window.pumpkyAPI && typeof window.pumpkyAPI.checkForUpdates === 'function') {
        const res = await window.pumpkyAPI.checkForUpdates();
        if (res && res.updateInfo && res.updateInfo.version && res.updateInfo.version !== APP_VERSION) {
          updateCheckStatusText = t('updateAvailable', res.updateInfo.version);
        } else if (res && res.ok === false) {
          updateCheckStatusText = t('updateError');
        } else {
          updateCheckStatusText = t('updateNotAvailable');
        }
      } else {
        updateCheckStatusText = t('updateUnavailableApi');
      }
    } catch (_) {
      updateCheckStatusText = t('updateError');
    } finally {
      if (updateCheckStatusEl) updateCheckStatusEl.textContent = updateCheckStatusText;
      btnCheckUpdate.disabled = false;
    }
  });
}

if (btnResetDefaults) {
  btnResetDefaults.addEventListener('click', () => {
    playButtonClick();
    resetAllSettingsToDefault();
  });
}

if (btnSupportAuthor) {
  btnSupportAuthor.addEventListener('click', () => {
    if (window.pumpkyAPI && window.pumpkyAPI.openSupportPage) {
      window.pumpkyAPI.openSupportPage();
    }
  });
}

if (btnOpenAbout && aboutModal) {
  btnOpenAbout.addEventListener('click', () => {
    playButtonClick();
    aboutModal.classList.remove('hidden');
  });
}

if (btnAboutBack && aboutModal) {
  btnAboutBack.addEventListener('click', () => {
    playButtonClick();
    aboutModal.classList.add('hidden');
  });
}

if (aboutModal) {
  aboutModal.addEventListener('click', (e) => {
    if (e.target === aboutModal) aboutModal.classList.add('hidden');
  });
}

if (btnMenuExit) {
  btnMenuExit.addEventListener('click', () => {
    playButtonClick();
    openExitModal();
  });
}

if (btnExitCancel) {
  btnExitCancel.addEventListener('click', () => {
    playButtonClick();
    closeExitModal();
  });
}

if (btnExitConfirm) {
  btnExitConfirm.addEventListener('click', () => {
    playButtonClick();
    closeExitModal();
    exitApplication();
  });
}

if (exitModal) {
  exitModal.addEventListener('click', (e) => {
    if (e.target === exitModal) closeExitModal();
  });
}

if (btnSummaryStay) {
  btnSummaryStay.addEventListener('click', () => {
    playButtonClick();
    closeSummaryModal();
  });
}

if (btnSummaryNew) {
  btnSummaryNew.addEventListener('click', () => {
    playButtonClick();
    closeSummaryModal();
    summaryShownForSession = false;
    lastChimeMilestoneSec = 0;
    resetGoalProgressTimer();
    state.pumpkins.forEach(p => {
      p.running = false;
      p.lastTickAt = null;
    });
    state = {
      pumpkins: [],
      popHistory: []
    };
    editingTaskId = null;
    hideTextInputHint();
    localStorage.removeItem(STORAGE_KEY);
    if (btnContinueSaved) btnContinueSaved.classList.add('hidden');
    updateTopStatsMeta();
    openMenu('session');
  });
}

if (summaryModal) {
  summaryModal.addEventListener('click', (e) => {
    if (e.target === summaryModal) closeSummaryModal();
  });
}

if (btnLang) {
  btnLang.addEventListener('click', () => {
    playButtonClick();
    currentLang = currentLang === 'ru' ? 'en' : 'ru';
    localStorage.setItem(LANG_KEY, currentLang);
    applyLanguageUI();
  });
}

if (btnSfx) {
  btnSfx.addEventListener('click', () => {
    sfxEnabled = !sfxEnabled;
    localStorage.setItem(SFX_KEY, String(sfxEnabled));
    if (sfxEnabled) {
      playButtonClick();
    } else {
      sound.stopIntroSound();
    }
    syncRainAudio();
    applyLanguageUI();
  });
}

if (btnTopSound && !document.getElementById('sound-popover')) {
  btnTopSound.addEventListener('click', () => {
    const isSoundActive = sfxEnabled || sound.musicEnabled;
    setAllSoundEnabled(!isSoundActive);
  });
}

if (alarmHoursInput) {
  alarmHoursInput.addEventListener('input', () => {
    if (!alarmRunning) syncAlarmUI();
  });
}

if (alarmMinutesInput) {
  alarmMinutesInput.addEventListener('input', () => {
    if (!alarmRunning) syncAlarmUI();
  });
}

document.querySelectorAll('.preset-chip:not(.goal-preset-chip)').forEach(chip => {
  chip.addEventListener('click', () => {
    playButtonClick();
    const totalMins = parseInt(chip.dataset.mins || '15', 10) || 15;
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    if (alarmHoursInput) alarmHoursInput.value = String(h);
    if (alarmMinutesInput) alarmMinutesInput.value = String(m);
    if (!alarmRunning) {
      alarmRemainingSec = 0;
      syncAlarmUI();
    }
  });
});

if (btnAlarmStart) {
  btnAlarmStart.addEventListener('click', () => {
    playButtonClick();
    startAlarmCountdown();
  });
}

if (btnAlarmStop) {
  btnAlarmStop.addEventListener('click', () => {
    playButtonClick();
    stopAlarmCountdown();
  });
}

if (btnAlarmClose) {
  btnAlarmClose.addEventListener('click', () => {
    playButtonClick();
    closeAlarmModal();
  });
}

if (alarmModal) {
  alarmModal.addEventListener('click', (e) => {
    if (e.target === alarmModal) closeAlarmModal();
  });
}

if (btnMenuMusicToggle) {
  btnMenuMusicToggle.addEventListener('click', () => {
    playButtonClick();
    sound.toggleMusic();
    syncSettingsControlsUI();
  });
}

if (menuMusicSlider) {
  menuMusicSlider.addEventListener('input', () => {
    const pct = Number(menuMusicSlider.value);
    sound.setMusicVolume(pct / 100);
    if (pct > 0 && !sound.musicEnabled) {
      sound.musicEnabled = true;
      sound.startAmbient();
    }
    syncSettingsControlsUI();
  });
}

if (musicTrackSelect) {
  musicTrackSelect.addEventListener('change', () => {
    playButtonClick();
    sound.setTrack(musicTrackSelect.value);
    syncSettingsControlsUI();
  });
}

if (pumpkinSkinSelect) {
  pumpkinSkinSelect.addEventListener('change', () => {
    playButtonClick();
    currentSkinId = getValidSkinId(pumpkinSkinSelect.value);
    localStorage.setItem(SKIN_KEY, currentSkinId);
    syncSettingsControlsUI();
    if (workspace && !workspace.classList.contains('hidden')) {
      renderGarden();
    }
  });
}

if (popPowerSlider) {
  popPowerSlider.addEventListener('input', () => {
    popPower = clampPopPower(popPowerSlider.value);
    localStorage.setItem(POP_POWER_KEY, String(popPower));
    if (popPowerValue) popPowerValue.textContent = `${popPower}x`;
  });

  popPowerSlider.addEventListener('change', () => {
    playButtonClick();
  });
}

if (btnFirefliesMinus) {
  btnFirefliesMinus.addEventListener('click', () => {
    playButtonClick();
    firefliesCount = clampFireflies(firefliesCount - 1);
    localStorage.setItem(FIREFLIES_KEY, String(firefliesCount));
    renderFireflies();
    syncSettingsControlsUI();
  });
}

if (btnFirefliesPlus) {
  btnFirefliesPlus.addEventListener('click', () => {
    playButtonClick();
    firefliesCount = clampFireflies(firefliesCount + 1);
    localStorage.setItem(FIREFLIES_KEY, String(firefliesCount));
    renderFireflies();
    syncSettingsControlsUI();
  });
}

if (btnLeavesMinus) {
  btnLeavesMinus.addEventListener('click', () => {
    playButtonClick();
    leavesCount = clampLeaves(leavesCount - 1);
    localStorage.setItem(LEAVES_KEY, String(leavesCount));
    renderFallingLeaves();
    syncSettingsControlsUI();
  });
}

if (btnLeavesPlus) {
  btnLeavesPlus.addEventListener('click', () => {
    playButtonClick();
    leavesCount = clampLeaves(leavesCount + 1);
    localStorage.setItem(LEAVES_KEY, String(leavesCount));
    renderFallingLeaves();
    syncSettingsControlsUI();
  });
}

if (rainPowerSlider) {
  rainPowerSlider.addEventListener('input', () => {
    rainPower = clampRainPower(rainPowerSlider.value);
    localStorage.setItem(RAIN_KEY, String(rainPower));
    if (rainPowerValue) rainPowerValue.textContent = `${rainPower}%`;
    renderRainDrops();
  });

  rainPowerSlider.addEventListener('change', () => {
    playButtonClick();
  });
}

if (mistPowerSlider) {
  mistPowerSlider.addEventListener('input', () => {
    mistPower = clampMistPower(mistPowerSlider.value);
    localStorage.setItem(MIST_KEY, String(mistPower));
    if (mistPowerValue) mistPowerValue.textContent = `${mistPower}%`;
    applyMistStrength();
  });

  mistPowerSlider.addEventListener('change', () => {
    playButtonClick();
  });
}

if (btnMenuZen) {
  btnMenuZen.addEventListener('click', () => {
    playButtonClick();
    cardsHiddenForBg = !cardsHiddenForBg;
    if (workspace) {
      workspace.classList.toggle('cards-hidden', cardsHiddenForBg);
    }
    syncSettingsControlsUI();
  });
}

if (btnMinus && countInput && countSlider) {
  btnMinus.addEventListener('click', () => {
    playButtonClick();
    const val = clampCount(Number(countInput.value) - 1);
    countInput.value = val;
    countSlider.value = val;
  });
}

if (btnPlus && countInput && countSlider) {
  btnPlus.addEventListener('click', () => {
    playButtonClick();
    const val = clampCount(Number(countInput.value) + 1);
    countInput.value = val;
    countSlider.value = val;
  });
}

if (countSlider && countInput) {
  countSlider.addEventListener('input', () => {
    countInput.value = countSlider.value;
  });

  countInput.addEventListener('change', () => {
    const val = clampCount(countInput.value);
    countInput.value = val;
    countSlider.value = val;
  });
}

if (btnStartSession && countInput) {
  btnStartSession.addEventListener('click', () => {
    playButtonClick();
    sound.playWelcomeChord();
    createSession(countInput.value);
  });
}

if (btnContinueSaved) {
  btnContinueSaved.addEventListener('click', () => {
    playButtonClick();
    const saved = loadState();
    if (saved) {
      state = saved;
      syncChimeMilestoneToWorkedSec();
      goalNotifiedForTarget = 0;
      summaryShownForSession = false;
      sound.playWelcomeChord();
      openWorkspace();
    }
  });
}

if (btnAddPumpkin) {
  btnAddPumpkin.addEventListener('click', () => {
    playButtonClick();
    addFreshPumpkin();
    closePumpkinPopover();
  });
}

if (btnPumpkinMenu && pumpkinPopover) {
  btnPumpkinMenu.addEventListener('click', (e) => {
    e.stopPropagation();
    playButtonClick();
    const willOpen = pumpkinPopover.classList.contains('hidden');
    pumpkinPopover.classList.toggle('hidden', !willOpen);
    btnPumpkinMenu.setAttribute('aria-expanded', String(willOpen));
  });

  document.addEventListener('click', (e) => {
    if (!pumpkinPopover.classList.contains('hidden') && !pumpkinPopover.contains(e.target) && e.target !== btnPumpkinMenu) {
      closePumpkinPopover();
    }
  });
}

if (btnRemovePumpkin) {
  btnRemovePumpkin.addEventListener('click', () => {
    playButtonClick();
    removeLastPumpkin();
    closePumpkinPopover();
  });
}

if (btnGoalContinue) {
  btnGoalContinue.addEventListener('click', () => {
    playButtonClick();
    closeGoalReachedModal();
  });
}

if (btnGoalFinish) {
  btnGoalFinish.addEventListener('click', () => {
    playButtonClick();
    closeGoalReachedModal();
    state.pumpkins.forEach(p => {
      p.running = false;
      p.lastTickAt = null;
    });
    saveState();
    openSummaryModal();
  });
}

if (btnSave) {
  btnSave.addEventListener('click', () => {
    playButtonClick();
    saveState(true);
  });
}

if (btnRestart) {
  btnRestart.addEventListener('click', () => {
    playButtonClick();
    openRestartModal();
  });
}

if (btnRestartCancel) {
  btnRestartCancel.addEventListener('click', () => {
    playButtonClick();
    closeRestartModal();
  });
}

if (btnRestartConfirm) {
  btnRestartConfirm.addEventListener('click', () => {
    playButtonClick();
    closeRestartModal();
    summaryShownForSession = false;
    lastChimeMilestoneSec = 0;
    resetGoalProgressTimer();

    state.pumpkins.forEach(p => {
      p.running = false;
      p.lastTickAt = null;
    });
    state = {
      pumpkins: [],
      popHistory: []
    };
    editingTaskId = null;
    hideTextInputHint();
    localStorage.removeItem(STORAGE_KEY);
    if (btnContinueSaved) btnContinueSaved.classList.add('hidden');
    updateTopStatsMeta();
    openMenu('session');
  });
}

if (restartModal) {
  restartModal.addEventListener('click', (e) => {
    if (e.target === restartModal) closeRestartModal();
  });
}

if (btnMenu) {
  btnMenu.addEventListener('click', () => {
    playButtonClick();
    const now = Date.now();
    state.pumpkins.forEach(p => {
      if (p.running && p.lastTickAt) {
        p.seconds += Math.max(0, Math.floor((now - p.lastTickAt) / 1000));
        p.lastTickAt = now;
      }
    });
    saveState();
    const saved = loadState();
    if (saved && btnContinueSaved) btnContinueSaved.classList.remove('hidden');
    openMenu('session');
  });
}

if (btnExit) {
  btnExit.addEventListener('click', () => {
    playButtonClick();
    openExitModal();
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (goalReachedModal && !goalReachedModal.classList.contains('hidden')) {
      closeGoalReachedModal();
      return;
    }
    if (goalModal && !goalModal.classList.contains('hidden')) {
      closeGoalModal();
      return;
    }
    if (controlsModal && !controlsModal.classList.contains('hidden')) {
      controlsModal.classList.add('hidden');
      return;
    }
    if (aboutModal && !aboutModal.classList.contains('hidden')) {
      aboutModal.classList.add('hidden');
      return;
    }
    if (alarmModal && !alarmModal.classList.contains('hidden')) {
      closeAlarmModal();
      return;
    }
    if (restartModal && !restartModal.classList.contains('hidden')) {
      closeRestartModal();
      return;
    }
    if (exitModal && !exitModal.classList.contains('hidden')) {
      closeExitModal();
      return;
    }
    if (summaryModal && !summaryModal.classList.contains('hidden')) {
      closeSummaryModal();
      return;
    }
  }

  if (editingTaskId !== null) return;
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') {
    playButtonClick();
    toggleBackgroundView();
  }
});

let introFinished = false;

function finishIntro() {
  if (introFinished) return;
  introFinished = true;

  sound.stopIntroSound();

  if (introVideo) {
    try {
      introVideo.pause();
    } catch (_) { }
  }

  if (introOverlay) {
    introOverlay.classList.remove('active');
    introOverlay.classList.add('fade-out');
    introOverlay.style.pointerEvents = 'none';
    setTimeout(() => {
      introOverlay.classList.add('hidden', 'is-closed');
      introOverlay.style.display = 'none';
    }, 350);
  }

  sound.playWelcomeChord();
}

window.addEventListener('DOMContentLoaded', () => {
  applyCustomBackground();
  renderFireflies();
  renderFallingLeaves();
  renderRainDrops();
  applyMistStrength();
  applyLanguageUI();

  if (window.PumpkyFeatures && typeof window.PumpkyFeatures.initRainVolumeControl === 'function') {
    window.PumpkyFeatures.initRainVolumeControl();
  }
  if (window.PumpkyFeatures && typeof window.PumpkyFeatures.initTopSoundMenu === 'function') {
    window.PumpkyFeatures.initTopSoundMenu();
  }

  if (btnSkipIntro) {
    btnSkipIntro.addEventListener('click', () => {
      playButtonClick();
      finishIntro();
    });
  }

  if (introVideo && introOverlay) {
    introOverlay.classList.remove('hidden', 'fade-out', 'is-closed');
    introOverlay.classList.add('active');
    introOverlay.style.display = 'flex';
    introOverlay.style.pointerEvents = 'auto';

    sound.playIntroSound();

    introVideo.addEventListener('ended', finishIntro, { once: true });
    introVideo.addEventListener('error', finishIntro, { once: true });

    const playPromise = introVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => { });
    }
  } else {
    finishIntro();
  }

  initGameUpdateBanner();
});

function initGameUpdateBanner() {
  if (!window.pumpkyAPI || typeof window.pumpkyAPI.onUpdateStatus !== 'function') {
    return;
  }

  const banner = document.createElement('div');
  banner.className = 'update-banner hidden';
  banner.innerHTML = `
    <div class="update-banner-top">
      <div class="update-banner-title" id="update-banner-title">🎃 Обновление</div>
      <div class="update-banner-pct" id="update-banner-pct">0%</div>
    </div>
    <div class="update-progress-track">
      <div class="update-progress-fill" id="update-progress-fill"></div>
    </div>
    <div class="update-banner-actions">
      <button type="button" class="update-dismiss-btn" id="update-dismiss-btn">Позже</button>
      <button type="button" class="update-install-btn hidden" id="update-install-btn">Обновить и перезапустить</button>
    </div>
  `;
  document.body.appendChild(banner);

  const titleEl = banner.querySelector('#update-banner-title');
  const pctEl = banner.querySelector('#update-banner-pct');
  const fillEl = banner.querySelector('#update-progress-fill');
  const dismissBtn = banner.querySelector('#update-dismiss-btn');
  const installBtn = banner.querySelector('#update-install-btn');

  dismissBtn.addEventListener('click', () => {
    playButtonClick();
    banner.classList.add('hidden');
  });

  installBtn.addEventListener('click', () => {
    playButtonClick();
    if (typeof window.pumpkyAPI.installUpdateNow === 'function') {
      window.pumpkyAPI.installUpdateNow();
    }
  });

  window.pumpkyAPI.onUpdateStatus((payload) => {
    if (!payload || !payload.state) return;

    if (payload.state === 'checking') {
      updateCheckStatusText = t('updateChecking');
      if (updateCheckStatusEl) updateCheckStatusEl.textContent = updateCheckStatusText;
    } else if (payload.state === 'available') {
      updateCheckStatusText = payload.version ? t('updateAvailable', payload.version) : '';
      if (updateCheckStatusEl) updateCheckStatusEl.textContent = updateCheckStatusText;
      banner.classList.remove('hidden');
      installBtn.classList.add('hidden');
      const verText = payload.version ? ` v${payload.version}` : '';
      titleEl.textContent = currentLang === 'en'
        ? `🎃 Found update${verText}...`
        : `🎃 Найдено обновление${verText}...`;
      pctEl.textContent = '0%';
      fillEl.style.width = '0%';
    } else if (payload.state === 'downloading') {
      const pct = typeof payload.percent === 'number' ? payload.percent : 0;
      banner.classList.remove('hidden');
      installBtn.classList.add('hidden');
      titleEl.textContent = currentLang === 'en'
        ? '🎃 Gathering pumpkins (downloading)...'
        : '🎃 Скачиваем обновление...';
      pctEl.textContent = `${pct}%`;
      fillEl.style.width = `${pct}%`;
    } else if (payload.state === 'downloaded') {
      const verText = payload.version ? ` v${payload.version}` : '';
      banner.classList.remove('hidden');
      installBtn.classList.remove('hidden');
      titleEl.textContent = currentLang === 'en'
        ? `🎃 Ready to install${verText}!`
        : `🎃 Обновление${verText} готово!`;
      pctEl.textContent = '100%';
      fillEl.style.width = '100%';
    } else if (payload.state === 'error') {
      updateCheckStatusText = t('updateError');
      if (updateCheckStatusEl) updateCheckStatusEl.textContent = updateCheckStatusText;
      banner.classList.remove('hidden');
      installBtn.classList.add('hidden');
      titleEl.textContent = payload.message ? `⚠️ ${payload.message}` : `⚠️ ${t('updateError')}`;
    }
  });
}