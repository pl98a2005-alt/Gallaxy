(() => {
'use strict';

const $ = id => document.getElementById(id);
const canvas = $('gameCanvas');
const ctx = canvas.getContext('2d');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);

function toast(msg) {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._tm);
  toast._tm = setTimeout(() => t.classList.remove('show'), 2400);
}

function hideToast() {
  const t = $('toast');
  if (!t) return;
  t.classList.remove('show');
  clearTimeout(toast._tm);
}

function showOverlay(id) {
  document.querySelectorAll('.overlay').forEach(s => {
    s.classList.add('hidden');
    s.style.display = 'none';
  });
  if (id && $(id)) {
    $(id).classList.remove('hidden');
    $(id).style.display = 'flex';
  }
}

const LANG_UI = {
  SOUTH_IRAQI: {
    dir: 'rtl', lang: 'ar',
    continueStage: stg => stg > 1 ? `▶ أكمل المستوى ${stg}` : '▶ ابدأ الجولة',
    islandsBtn: 'مود الجزر والقصص',
    shopBtn: 'المتجر', charsBtn: 'الجلود والطلائع', achievBtn: 'العلامات والأرشيف', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والهوية',
    islandsTitle: 'مود الجزر • سكانها وقصصها',
    islandsLead: 'اختر الجزيرة، ثم القصة (3 قصص بكل جزيرة)، ثم المستوى (9 مستويات للمبتدئ: 3×3).',
    shopTitle: 'متجر الطليعة', charsTitle: 'الجلود وفئات الطليعة', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات والسجل',
    settingsTitle: 'الإعدادات والهوية والبيانات', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
    levelupTitle: 'ترقية فورية', levelupLead: 'اختر ميزة أو تآزراً إضافياً لهذه الجولة',
    pauseTitle: 'إيقاف مؤقت', resumeBtn: 'استئناف', restartBtn: 'إعادة المستوى الحالي', exitBtn: 'القائمة الرئيسية',
    overTitle: 'سقطت الطليعة', retryBtn: 'إعادة المستوى الحالي', overIslandsBtn: 'الجزر والمستويات', overMenuBtn: 'الرئيسية',
    dlgContinue: 'متابعة / تخطي ←', backBtn: '← رجوع',
    hpLbl: '❤ دم', enLbl: '⚡ طاقة', lvLbl: 'مستوى', comboLbl: 'كومبو',
    ovScoreLbl: 'النتيجة', ovWaveLbl: 'المستوى / الجولة', ovKillsLbl: 'القتلات', ovGainLbl: 'المكتسبات'
  },
  MIX_ALL: {
    dir: 'rtl', lang: 'ar',
    continueStage: stg => stg > 1 ? `▶ Continue LEVEL ${stg}` : '▶ ابدأ RUN',
    islandsBtn: 'ISLANDS & LORE',
    shopBtn: 'المتجر • SHOP', charsBtn: 'الجلود • SKINS', achievBtn: 'MARKS & CODEX', statsBtn: 'الإحصائيات • STATS', settingsBtn: 'الضبط والهوية',
    islandsTitle: 'ISLANDS MODE • سكان الجزر وقصصها',
    islandsLead: 'اختر الجزيرة والقصة والمستوى — كل جزيرة 3 قصص وكل قصة 3 مستويات للمبتدئ.',
    shopTitle: 'متجر الطليعة • ARMORY', charsTitle: 'الجلود وفئات الطليعة', achievTitle: 'العلامات والأرشيف • CODEX', statsTitle: 'الإحصائيات • STATS',
    settingsTitle: 'الإعدادات والهوية • SETTINGS', langLbl: 'اللغة • LANG', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
    levelupTitle: 'ترقية فورية • SYNERGY', levelupLead: 'اختر ميزة أو تآزراً إضافياً لهذه الجولة',
    pauseTitle: 'إيقاف مؤقت • PAUSED', resumeBtn: 'استئناف • RESUME', restartBtn: 'إعادة المستوى', exitBtn: 'القائمة الرئيسية',
    overTitle: 'سقطت الطليعة • RUN ENDED', retryBtn: 'إعادة المستوى', overIslandsBtn: 'الجزر • ISLANDS', overMenuBtn: 'الرئيسية',
    dlgContinue: 'متابعة / NEXT →', backBtn: '← رجوع • BACK',
    hpLbl: '❤ دم', enLbl: '⚡ طاقة', lvLbl: 'LV', comboLbl: 'COMBO',
    ovScoreLbl: 'النتيجة', ovWaveLbl: 'المستوى / الجولة', ovKillsLbl: 'القتلات', ovGainLbl: 'المكتسبات'
  },
  MSA: {
    dir: 'rtl', lang: 'ar',
    continueStage: stg => stg > 1 ? `▶ متابعة المستوى ${stg}` : '▶ بدء الجولة',
    islandsBtn: 'طور الجزر والقصص',
    shopBtn: 'المتجر', charsBtn: 'الجلود والطلائع', achievBtn: 'العلامات والأرشيف', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والهوية',
    islandsTitle: 'طور الجزر • سكانها وقصصها',
    islandsLead: 'اختر الجزيرة ثم القصة ثم المستوى؛ ثلاث قصص لكل جزيرة وثلاثة مستويات للمبتدئ.',
    shopTitle: 'متجر العتاد والترقيات', charsTitle: 'الجلود وفئات الطليعة', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات التفصيلية',
    settingsTitle: 'الإعدادات والهوية والبيانات', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
    levelupTitle: 'ترقية فورية', levelupLead: 'اختر ميزة أو تآزراً قتالياً لهذه الجولة',
    pauseTitle: 'إيقاف مؤقت', resumeBtn: 'استئناف', restartBtn: 'إعادة المستوى الحالي', exitBtn: 'القائمة الرئيسية',
    overTitle: 'سقطت الطليعة', retryBtn: 'إعادة المستوى الحالي', overIslandsBtn: 'الجزر والمستويات', overMenuBtn: 'الرئيسية',
    dlgContinue: 'متابعة ←', backBtn: '← رجوع',
    hpLbl: '❤ الصحة', enLbl: '⚡ الطاقة', lvLbl: 'مستوى', comboLbl: 'التتابع',
    ovScoreLbl: 'النقاط', ovWaveLbl: 'المستوى / الموجة', ovKillsLbl: 'الانتصارات', ovGainLbl: 'الغنائم'
  },
  GULF: {
    dir: 'rtl', lang: 'ar',
    continueStage: stg => stg > 1 ? `▶ كمل المستوى ${stg}` : '▶ ابدأ اللعب',
    islandsBtn: 'الجزر والقصص',
    shopBtn: 'المتجر', charsBtn: 'الجلود والطلائع', achievBtn: 'العلامات والأرشيف', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والهوية',
    islandsTitle: 'مود الجزر • سكانها وقصصها',
    islandsLead: 'اختر الجزيرة والقصة والمستوى وخلك صامل؛ تقدمك محفوظ وما يرجع من الصفر.',
    shopTitle: 'متجر الطليعة', charsTitle: 'الجلود والطلائع', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات',
    settingsTitle: 'الإعدادات والهوية والبيانات', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
    levelupTitle: 'ترقية سريعة', levelupLead: 'اختر ميزة أو تآزر يشد حيلك هالجولة',
    pauseTitle: 'توقف مؤقت', resumeBtn: 'كمل اللعب', restartBtn: 'إعادة المستوى', exitBtn: 'الرئيسية',
    overTitle: 'طاحت الطليعة', retryBtn: 'إعادة المستوى', overIslandsBtn: 'الجزر والمستويات', overMenuBtn: 'الرئيسية',
    dlgContinue: 'كمل ←', backBtn: '← رجوع',
    hpLbl: '❤ صحة', enLbl: '⚡ طاقة', lvLbl: 'مستوى', comboLbl: 'كومبو',
    ovScoreLbl: 'النتيجة', ovWaveLbl: 'المستوى / الجولة', ovKillsLbl: 'القتلات', ovGainLbl: 'المكتسبات'
  },
  EN: {
    dir: 'ltr', lang: 'en',
    continueStage: stg => stg > 1 ? `▶ Continue LEVEL ${stg}` : '▶ Start RUN',
    islandsBtn: 'Islands & Lore',
    shopBtn: 'Shop', charsBtn: 'Skins & Vanguards', achievBtn: 'Marks & Codex', statsBtn: 'Stats', settingsBtn: 'Settings & Identity',
    islandsTitle: 'Islands Mode • Inhabitants & Lore',
    islandsLead: 'Pick an island, story (3 per island), and level (9 beginner levels: 3×3).',
    shopTitle: 'Vanguard Armory', charsTitle: 'Skins & Vanguards', achievTitle: 'Marks & Codex', statsTitle: 'Statistics & Log',
    settingsTitle: 'Settings, Identity & Data', langLbl: 'Language', musicLbl: 'Music / Theme', sfxLbl: 'SFX', vibeLbl: 'Vibration',
    levelupTitle: 'Instant Upgrade', levelupLead: 'Pick a perk or synergy for this run',
    pauseTitle: 'Paused', resumeBtn: 'Resume', restartBtn: 'Restart Level', exitBtn: 'Main Menu',
    overTitle: 'Vanguard Fallen', retryBtn: 'Restart Level', overIslandsBtn: 'Islands & Levels', overMenuBtn: 'Main Menu',
    dlgContinue: 'Continue →', backBtn: '← Back',
    hpLbl: '❤ HP', enLbl: '⚡ EN', lvLbl: 'LV', comboLbl: 'COMBO',
    ovScoreLbl: 'Score', ovWaveLbl: 'Level / Wave', ovKillsLbl: 'Kills', ovGainLbl: 'Rewards'
  }
};

const DEFAULT_CONTROL_LAYOUT = {
  stick: { x: 14, y: -14, scale: 1.0, opacity: 0.92 },
  parry: { x: -88, y: -14, scale: 1.0, opacity: 0.95 },
  atk: { x: -14, y: -14, scale: 1.0, opacity: 0.96 },
  jump: { x: -18, y: -88, scale: 1.0, opacity: 0.95 },
  abilities: { x: 0, y: -14, scale: 1.0, opacity: 0.95 }
};

const DEFAULT_SAVE = {
  onboarded: false,
  profile: { name: 'طليعة', age: 'prime' },
  coins: 120,
  gems: 2,
  bestScore: 0,
  bestWave: 1,
  highestStage: 1,
  currentIsland: 'dawn_isle',
  currentStory: 's1',
  currentStage: 1,
  totalKills: 0,
  totalParries: 0,
  totalGames: 0,
  char: 'vanguard',
  weapon: 'blaster',
  ownedWeapons: ['blaster'],
  unlockedAbilities: ['bomb', 'shield', 'slow', 'bolt'],
  upgrades: { hp: 0, dmg: 0, spd: 0, parry: 0 },
  storyMemory: { secretUnlocked: false, betrayalTriggered: false, betrayalExposed: false },
  controlLayout: JSON.parse(JSON.stringify(DEFAULT_CONTROL_LAYOUT)),
  codex: {},
  marks: {},
  achievements: {},
  settings: { lang: 'SOUTH_IRAQI', music: 45, sfx: 75, vibe: 45 }
};

const Save = {
  data: JSON.parse(JSON.stringify(DEFAULT_SAVE)),
  load() {
    try {
      const raw = localStorage.getItem('nebula_vanguard_save_v5');
      if (raw) {
        const parsed = JSON.parse(raw);
        this.data = {
          ...DEFAULT_SAVE,
          ...parsed,
          profile: { ...DEFAULT_SAVE.profile, ...(parsed.profile || {}) },
          upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) },
          storyMemory: { ...DEFAULT_SAVE.storyMemory, ...(parsed.storyMemory || {}) },
          controlLayout: { ...DEFAULT_CONTROL_LAYOUT, ...(parsed.controlLayout || {}) },
          codex: { ...(parsed.codex || {}) },
          marks: { ...(parsed.marks || {}) },
          achievements: { ...(parsed.achievements || {}) },
          settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) }
        };
      }
    } catch (_) {}
  },
  save() {
    try { localStorage.setItem('nebula_vanguard_save_v5', JSON.stringify(this.data)); } catch (_) {}
  },
  reset() {
    try { localStorage.removeItem('nebula_vanguard_save_v5'); } catch (_) {}
    location.reload();
  }
};
Save.load();

function getLang() {
  return Save.data.settings.lang || 'SOUTH_IRAQI';
}

function loc(mapObj) {
  const lg = getLang();
  return mapObj[lg] || mapObj.SOUTH_IRAQI || mapObj.MIX_ALL || mapObj.EN;
}

function getAgeBanter(name, ageGroup) {
  const n = (name || 'طليعة').trim();
  const veteranRespect = Save.data.highestStage >= 4 || Save.data.totalKills >= 30;
  if (ageGroup === 'young') {
    return veteranRespect
      ? `اي ${n} يا صغيّر، صرت تلعب بروح أكبر من عمرك — بس لا يغرك الحماس، المدار ما يرحم!`
      : `ها ${n} يا صغيّر؟ بعدك غض وعظامك طرية وتركض للموجة بلهفة — خلّ نشوف إذا إيدك تتحمل لو بس حماس!`;
  }
  if (ageGroup === 'elder') {
    return veteranRespect
      ? `عمي ${n}، صح فقراتك تعبت بس ضربتك توجع وتخلي الصغار يصفنون — واصل هالنفس!`
      : `هلا عمي ${n}، أضنك كبرت وفقراتك تعبت! لا توكع بنص الجولة وتدور كرسي — صدّ زين وخلّي الشباب يتعلمون!`;
  }
  return `يا هلا بيك ${n}! المستوى يعلّي إيدك، والجولة تمتحن قلبك — خلك صاحي وصدّ بوقته.`;
}

function applyLanguageToUI() {
  const u = loc(LANG_UI);
  document.documentElement.dir = u.dir;
  document.documentElement.lang = u.lang;
  if ($('lblHp')) $('lblHp').textContent = u.hpLbl;
  if ($('lblEn')) $('lblEn').textContent = u.enLbl;
  if ($('lblLv')) $('lblLv').textContent = u.lvLbl;
  if ($('lblCombo')) $('lblCombo').textContent = u.comboLbl;
  document.querySelectorAll('.back-btn').forEach(b => { b.textContent = u.backBtn; });
}

function refreshMenu() {
  applyLanguageToUI();
  const stg = Save.data.currentStage || 1;
  const pName = Save.data.profile.name || 'طليعة';
  const pAge = Save.data.profile.age || 'prime';
  if ($('playerIdentityBadge')) $('playerIdentityBadge').textContent = `${pName} • ${pAge.toUpperCase()} • LV ${stg}`;
  if ($('menuCoins')) $('menuCoins').textContent = Save.data.coins;
  if ($('menuGems')) $('menuGems').textContent = Save.data.gems;
  if ($('menuBest')) $('menuBest').textContent = Save.data.bestScore;
  if ($('mentorBanner')) $('mentorBanner').textContent = getAgeBanter(pName, pAge);
  if ($('btnStartPlay')) $('btnStartPlay').textContent = loc(LANG_UI).continueStage(stg);
}

let _confirmLock = false;
function confirmIdentityAndEnter(ev) {
  if (ev) {
    ev.preventDefault();
    ev.stopPropagation();
  }
  if (_confirmLock) return;
  _confirmLock = true;
  setTimeout(() => { _confirmLock = false; }, 250);

  try {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
  } catch (_) {}

  const rawName = ($('inpPlayerName') ? $('inpPlayerName').value : '').trim();
  const chosenAge = ($('selPlayerAge') ? $('selPlayerAge').value : 'prime') || 'prime';
  const chosenLang = ($('selObLang') ? $('selObLang').value : 'SOUTH_IRAQI') || 'SOUTH_IRAQI';

  Save.data.profile.name = rawName || 'طليعة';
  Save.data.profile.age = chosenAge;
  Save.data.settings.lang = chosenLang;
  Save.data.onboarded = true;
  Save.save();

  refreshMenu();
  showOverlay('screenMenu');
  setTimeout(() => toast(getAgeBanter(Save.data.profile.name, Save.data.profile.age)), 70);
}

const btnConfirm = $('btnConfirmIdentity');
if (btnConfirm) {
  ['click', 'pointerup', 'touchend'].forEach(evtName => {
    btnConfirm.addEventListener(evtName, confirmIdentityAndEnter, { passive: false });
  });
}

if ($('btnEditIdentity')) {
  $('btnEditIdentity').onclick = () => {
    if ($('inpPlayerName')) $('inpPlayerName').value = Save.data.profile.name === 'طليعة' ? '' : (Save.data.profile.name || '');
    if ($('selPlayerAge')) $('selPlayerAge').value = Save.data.profile.age || 'prime';
    if ($('selObLang')) $('selObLang').value = Save.data.settings.lang || 'SOUTH_IRAQI';
    showOverlay('screenOnboarding');
  };
}

document.querySelectorAll('.back-btn[data-back]').forEach(b => {
  b.onclick = () => { refreshMenu(); showOverlay(b.dataset.back); };
});

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width));
  canvas.height = Math.max(1, Math.floor(rect.height));
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function drawBackdrop(t) {
  const w = canvas.width, h = canvas.height;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#040614');
  g.addColorStop(0.55, '#0c1432');
  g.addColorStop(1, '#050814');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(185,235,255,0.45)';
  for (let i = 0; i < 42; i++) {
    const sx = (((i * 197 + t * 24) % w) + w) % w;
    const sy = (((i * 131 + Math.sin(t + i) * 12) % h) + h) % h;
    ctx.fillRect(sx, sy, 2, 2);
  }
}

let prevTs = performance.now();
let elapsed = 0;
function loop(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - prevTs) / 1000));
  prevTs = ts;
  elapsed += dt;
  drawBackdrop(elapsed);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if (Save.data.onboarded) {
  refreshMenu();
  showOverlay('screenMenu');
} else {
  if ($('inpPlayerName')) $('inpPlayerName').value = Save.data.profile.name === 'طليعة' ? '' : (Save.data.profile.name || '');
  if ($('selPlayerAge')) $('selPlayerAge').value = Save.data.profile.age || 'prime';
  if ($('selObLang')) $('selObLang').value = Save.data.settings.lang || 'SOUTH_IRAQI';
  showOverlay('screenOnboarding');
}
})();
