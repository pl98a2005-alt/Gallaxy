(function () {
'use strict';

function $(id) {
  return document.getElementById(id);
}

var canvas = $('gameCanvas');
var ctx = canvas ? canvas.getContext('2d') : null;

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function rand(a, b) {
  return a + Math.random() * (b - a);
}

function toast(msg) {
  var t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._tm);
  toast._tm = setTimeout(function () {
    t.classList.remove('show');
  }, 2300);
}

function hideToast() {
  var t = $('toast');
  if (!t) return;
  t.classList.remove('show');
  clearTimeout(toast._tm);
}

var LANG_UI = {
  SOUTH_IRAQI: {
    dir: 'rtl', lang: 'ar',
    continueStage: function (stg) { return stg > 1 ? ('▶ أكمل المستوى ' + stg) : '▶ ابدأ الجولة'; },
    islandsBtn: 'مود الجزر والقصص',
    shopBtn: 'المتجر', charsBtn: 'الجلود والطلائع', achievBtn: 'العلامات والأرشيف', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والتحكم',
    islandsTitle: 'مود الجزر • سكانها وقصصها',
    islandsLead: 'اختر الجزيرة والقصة والمستوى.',
    shopTitle: 'متجر الطليعة', charsTitle: 'الجلود وفئات الطليعة', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات والسجل',
    settingsTitle: 'الإعدادات والتحكم والهوية', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
    levelupTitle: 'ترقية فورية', levelupLead: 'اختر ميزة أو تآزراً لهذه الجولة',
    pauseTitle: 'إيقاف مؤقت', resumeBtn: 'استئناف', restartBtn: 'إعادة المستوى الحالي', exitBtn: 'القائمة الرئيسية',
    overTitle: 'سقطت الطليعة', retryBtn: 'إعادة المستوى الحالي', overIslandsBtn: 'الجزر والمستويات', overMenuBtn: 'الرئيسية',
    dlgContinue: 'متابعة ←', backBtn: '← رجوع',
    hpLbl: '❤ دم', enLbl: '⚡ طاقة', lvLbl: 'مستوى', comboLbl: 'كومبو',
    ovScoreLbl: 'النتيجة', ovWaveLbl: 'المستوى / الجولة', ovKillsLbl: 'القتلات', ovGainLbl: 'المكتسبات'
  },
  MIX_ALL: {
    dir: 'rtl', lang: 'ar',
    continueStage: function (stg) { return stg > 1 ? ('▶ Continue LV ' + stg) : '▶ ابدأ RUN'; },
    islandsBtn: 'ISLANDS & LORE',
    shopBtn: 'المتجر • SHOP', charsBtn: 'الجلود • SKINS', achievBtn: 'MARKS & CODEX', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والتحكم',
    islandsTitle: 'ISLANDS MODE • سكان الجزر وقصصها',
    islandsLead: 'اختر الجزيرة والقصة والمستوى.',
    shopTitle: 'متجر الطليعة • ARMORY', charsTitle: 'الجلود وفئات الطليعة', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات',
    settingsTitle: 'الإعدادات والتحكم • CONTROLS', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
    levelupTitle: 'ترقية فورية', levelupLead: 'اختر ميزة أو تآزراً لهذه الجولة',
    pauseTitle: 'إيقاف مؤقت', resumeBtn: 'استئناف', restartBtn: 'إعادة المستوى', exitBtn: 'القائمة الرئيسية',
    overTitle: 'سقطت الطليعة', retryBtn: 'إعادة المستوى', overIslandsBtn: 'الجزر والمستويات', overMenuBtn: 'الرئيسية',
    dlgContinue: 'متابعة →', backBtn: '← رجوع',
    hpLbl: '❤ دم', enLbl: '⚡ طاقة', lvLbl: 'LV', comboLbl: 'COMBO',
    ovScoreLbl: 'النتيجة', ovWaveLbl: 'المستوى / الجولة', ovKillsLbl: 'القتلات', ovGainLbl: 'المكتسبات'
  },
  MSA: {
    dir: 'rtl', lang: 'ar',
    continueStage: function (stg) { return stg > 1 ? ('▶ متابعة المستوى ' + stg) : '▶ بدء الجولة'; },
    islandsBtn: 'طور الجزر والقصص',
    shopBtn: 'المتجر', charsBtn: 'الجلود والطلائع', achievBtn: 'العلامات والأرشيف', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والتحكم',
    islandsTitle: 'طور الجزر • سكانها وقصصها',
    islandsLead: 'اختر الجزيرة ثم القصة ثم المستوى.',
    shopTitle: 'متجر العتاد والترقيات', charsTitle: 'الجلود وفئات الطليعة', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات التفصيلية',
    settingsTitle: 'الإعدادات والتحكم والهوية', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
    levelupTitle: 'ترقية فورية', levelupLead: 'اختر ميزة أو تآزراً قتالياً لهذه الجولة',
    pauseTitle: 'إيقاف مؤقت', resumeBtn: 'استئناف', restartBtn: 'إعادة المستوى الحالي', exitBtn: 'القائمة الرئيسية',
    overTitle: 'سقطت الطليعة', retryBtn: 'إعادة المستوى الحالي', overIslandsBtn: 'الجزر والمستويات', overMenuBtn: 'الرئيسية',
    dlgContinue: 'متابعة ←', backBtn: '← رجوع',
    hpLbl: '❤ الصحة', enLbl: '⚡ الطاقة', lvLbl: 'مستوى', comboLbl: 'التتابع',
    ovScoreLbl: 'النقاط', ovWaveLbl: 'المستوى / الموجة', ovKillsLbl: 'الانتصارات', ovGainLbl: 'الغنائم'
  },
  GULF: {
    dir: 'rtl', lang: 'ar',
    continueStage: function (stg) { return stg > 1 ? ('▶ كمل المستوى ' + stg) : '▶ ابدأ اللعب'; },
    islandsBtn: 'الجزر والقصص',
    shopBtn: 'المتجر', charsBtn: 'الجلود والطلائع', achievBtn: 'العلامات والأرشيف', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والتحكم',
    islandsTitle: 'مود الجزر • سكانها وقصصها',
    islandsLead: 'اختر الجزيرة والقصة والمستوى.',
    shopTitle: 'متجر الطليعة', charsTitle: 'الجلود والطلائع', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات',
    settingsTitle: 'الإعدادات والتحكم والهوية', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
    levelupTitle: 'ترقية سريعة', levelupLead: 'اختر ميزة أو تآزر هالجولة',
    pauseTitle: 'توقف مؤقت', resumeBtn: 'كمل اللعب', restartBtn: 'إعادة المستوى', exitBtn: 'الرئيسية',
    overTitle: 'طاحت الطليعة', retryBtn: 'إعادة المستوى', overIslandsBtn: 'الجزر والمستويات', overMenuBtn: 'الرئيسية',
    dlgContinue: 'كمل ←', backBtn: '← رجوع',
    hpLbl: '❤ صحة', enLbl: '⚡ طاقة', lvLbl: 'مستوى', comboLbl: 'كومبو',
    ovScoreLbl: 'النتيجة', ovWaveLbl: 'المستوى / الجولة', ovKillsLbl: 'القتلات', ovGainLbl: 'المكتسبات'
  },
  EN: {
    dir: 'ltr', lang: 'en',
    continueStage: function (stg) { return stg > 1 ? ('▶ Continue LV ' + stg) : '▶ Start RUN'; },
    islandsBtn: 'Islands & Lore',
    shopBtn: 'Shop', charsBtn: 'Skins & Vanguards', achievBtn: 'Marks & Codex', statsBtn: 'Stats', settingsBtn: 'Settings & Controls',
    islandsTitle: 'Islands Mode • Inhabitants & Lore',
    islandsLead: 'Choose an island, story, and level.',
    shopTitle: 'Vanguard Armory', charsTitle: 'Skins & Vanguards', achievTitle: 'Marks & Codex', statsTitle: 'Statistics & Log',
    settingsTitle: 'Settings, Controls & Identity', langLbl: 'Language', musicLbl: 'Music / Theme', sfxLbl: 'SFX', vibeLbl: 'Vibration',
    levelupTitle: 'Instant Upgrade', levelupLead: 'Pick a perk or synergy for this run',
    pauseTitle: 'Paused', resumeBtn: 'Resume', restartBtn: 'Restart Level', exitBtn: 'Main Menu',
    overTitle: 'Vanguard Fallen', retryBtn: 'Restart Level', overIslandsBtn: 'Islands & Levels', overMenuBtn: 'Main Menu',
    dlgContinue: 'Continue →', backBtn: '← Back',
    hpLbl: '❤ HP', enLbl: '⚡ EN', lvLbl: 'LV', comboLbl: 'COMBO',
    ovScoreLbl: 'Score', ovWaveLbl: 'Level / Wave', ovKillsLbl: 'Kills', ovGainLbl: 'Rewards'
  }
};

var DEFAULT_SAVE = {
  schemaVersion: 5,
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
  hudLayout: {},
  codex: {},
  marks: {},
  achievements: {},
  settings: { lang: 'SOUTH_IRAQI', music: 45, sfx: 75, vibe: 45 }
};

function migrateSave(rawObj) {
  var base = JSON.parse(JSON.stringify(DEFAULT_SAVE));
  if (!rawObj || typeof rawObj !== 'object') return base;
  return Object.assign({}, base, rawObj, {
    schemaVersion: 5,
    profile: Object.assign({}, base.profile, rawObj.profile || {}),
    upgrades: Object.assign({}, base.upgrades, rawObj.upgrades || {}),
    storyMemory: Object.assign({}, base.storyMemory, rawObj.storyMemory || {}),
    hudLayout: Object.assign({}, rawObj.hudLayout || {}),
    codex: Object.assign({}, rawObj.codex || {}),
    marks: Object.assign({}, rawObj.marks || {}),
    achievements: Object.assign({}, rawObj.achievements || {}),
    settings: Object.assign({}, base.settings, rawObj.settings || {})
  });
}

var Save = {
  data: JSON.parse(JSON.stringify(DEFAULT_SAVE)),
  load: function () {
    var keys = ['nebula_vanguard_save_v5', 'nebula_vanguard_save_v4', 'nebula_vanguard_save_v3'];
    for (var i = 0; i < keys.length; i++) {
      try {
        var raw = localStorage.getItem(keys[i]);
        if (raw) {
          this.data = migrateSave(JSON.parse(raw));
          this.save();
          return;
        }
      } catch (e) {}
    }
  },
  save: function () {
    try { localStorage.setItem('nebula_vanguard_save_v5', JSON.stringify(this.data)); } catch (e) {}
  },
  reset: function () {
    ['nebula_vanguard_save_v5', 'nebula_vanguard_save_v4', 'nebula_vanguard_save_v3'].forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) {}
    });
    location.reload();
  }
};
Save.load();

function getLang() {
  return (Save.data.settings && Save.data.settings.lang) || 'SOUTH_IRAQI';
}

function loc(mapObj) {
  var lg = getLang();
  return mapObj[lg] || mapObj.SOUTH_IRAQI || mapObj.MIX_ALL || mapObj.EN;
}

var ISLANDS = [
  {
    id: 'dawn_isle',
    themeClass: 'theme-dawn',
    skyTop: '#040d17',
    skyMid: '#0c2c3f',
    skyBot: '#05141e',
    name: 'جزيرة الفجر المداري',
    tier: 'LEVEL 1-9',
    scale: 1.0,
    accent: '#2dd4bf',
    platFill: '#102b3c',
    inhabitants: 'سكانها: حراس المنارات وبناة المراسي؛ انقسموا بين صامد ومنسحب يوم اضطرب المدار.',
    stories: [
      { id: 's1', title: 'قصة 1: شرارة المدار الأولى', lore: 'حراس المنارات يراقبون الأفق؛ من يضبط الصدّ والاندفاع يفتح باب المدار.' },
      { id: 's2', title: 'قصة 2: حارس الجسر المكسور', lore: 'بناة المراسي تركوا أبراجهم؛ والمدرب يختبر صبرك قبل الموجات الثقيلة.' },
      { id: 's3', title: 'قصة 3: صدى الطليعة المفقودة', lore: 'رسالة من بقايا الحراس تلمّح إلى سرّ خفي لمن يعبر المستويات التسعة.' }
    ]
  },
  {
    id: 'storm_isle',
    themeClass: 'theme-storm',
    skyTop: '#080416',
    skyMid: '#2a0f4d',
    skyBot: '#110624',
    name: 'جزيرة العاصفة والصاعقة',
    tier: 'STORM',
    scale: 1.28,
    accent: '#a855f7',
    platFill: '#241042',
    inhabitants: 'سكانها: صيادو العواصف وأصحاب أبراج البرق اللي تحولت تجاربهم إلى صواعق دائمة.',
    stories: [
      { id: 's1', title: 'قصة 1: زمجرة السحاب القرمزي', lore: 'صيادو العواصف يراقبون السحاب؛ الصد الدقيق يرد النار على أصحابها.' },
      { id: 's2', title: 'قصة 2: خليج الرماة والظلال', lore: 'ظلّ مريب يمرّ بين الأبراج قبل أن يختفي تاركاً أثر غدر.' },
      { id: 's3', title: 'قصة 3: قلب العاصفة', lore: 'كل مستوى هنا يكشف خيطاً جديداً عن المدرب والغامض.' }
    ]
  },
  {
    id: 'abyss_isle',
    themeClass: 'theme-abyss',
    skyTop: '#12030b',
    skyMid: '#450a24',
    skyBot: '#1a040e',
    name: 'جزيرة العرش والمدار المظلم',
    tier: 'ABYSS',
    scale: 1.56,
    accent: '#f43f5e',
    platFill: '#3b0a1e',
    inhabitants: 'سكانها: حرس العرش وأمناء السجلات والمنفيون الذين عرفوا أسرار الغدر والنهايات.',
    stories: [
      { id: 's1', title: 'قصة 1: بوابة العرش الموصدة', lore: 'أمناء السجلات يحرسون المدار؛ التآزر والصدّ يصنعان الفارق.' },
      { id: 's2', title: 'قصة 2: ظل المرشد البديل', lore: 'الغموض يخيّم على العرش: من يقف خلف الظلال ومن يراقب خطواتك؟' },
      { id: 's3', title: 'قصة 3: ختام المدار الأخير', lore: 'من يكشف الغدر ويصمد عبر الجولات يكتب نهاية المدار.' }
    ]
  }
];

var ENEMY_LORE = [
  { id: 'rusher', title: 'المندفع', story: 'عدّاءو الموانئ السابقون؛ اندفاعهم سريع ومباشر.' },
  { id: 'shooter', title: 'قناص الأبراج', story: 'حراس أبراج الإشارة؛ يطلقون قذائف يمكن صدّها وارتدادها.' },
  { id: 'brute', title: 'المدرّع الثقيل', story: 'بناة الدروع؛ ثقلهم عالٍ ويحتاجون ضربات متقنة أو ارتداداً.' },
  { id: 'jumper', title: 'قافز العاصفة', story: 'كشّافة القفز والمباغتة من المنصات.' },
  { id: 'boss', title: 'زعيم المدار', story: 'قائد المدار؛ يبدّل أنماطه ويستدعي مساندين في النصف الثاني من صحته.' }
];

var REWARD_MARKS = {
  mystery_star: { name: 'نجم الغموض', icon: '✦', desc: 'قصة سرية' },
  betrayal_blade: { name: 'نصل الغدر', icon: '⚔', desc: 'خيانة أو غدر' },
  mentor_seal: { name: 'ختم المدرب', icon: '◈', desc: 'اختبار المدرب' },
  enemy_eye: { name: 'عين السجل', icon: '◎', desc: 'سجل الأعداء' }
};

var CHARS = [
  { id: 'vanguard', name: 'طليعة النبض', art: 'vanguard', color: '#22f6ff', accent: '#c084fc', hp: 110, spd: 340, dmg: 24, desc: 'جلد الطليعة الكلاسيكي • صد مرن وسرعة متوازنة' },
  { id: 'striker', name: 'صياد الشفق', art: 'striker', color: '#ff5cf4', accent: '#fde047', hp: 90, spd: 400, dmg: 28, desc: 'جلد الشفق المتمرّد • اندفاع خاطف وهجوم مرتفع' },
  { id: 'warden', name: 'حارس المدار', art: 'warden', color: '#4ade80', accent: '#22f6ff', hp: 150, spd: 300, dmg: 22, desc: 'جلد الحارس العتيق • درع عالٍ وهيبة قتالية' }
];

var WEAPONS = [
  { id: 'blaster', name: 'نبض الفجر', art: 'blaster', price: 0, gems: 0, rate: 0.23, count: 1, spread: 0, speed: 700, desc: 'طلقة طاقة دقيقة وسريعة' },
  { id: 'shotgun', name: 'مشتت النجوم', art: 'shotgun', price: 300, gems: 1, rate: 0.4, count: 3, spread: 0.16, speed: 640, desc: '3 طلقات متفرعة بمدى قريب ومتوسط' },
  { id: 'laser', name: 'شعاع الفوتون', art: 'laser', price: 550, gems: 2, rate: 0.26, count: 1, spread: 0, speed: 940, desc: 'شعاع فوتوني خطي عالي الطاقة' },
  { id: 'plasma', name: 'قاذف البلازما', art: 'plasma', price: 700, gems: 2, rate: 0.36, count: 1, spread: 0, speed: 620, desc: 'قذيفة بلازما متفجرة تضر القريبين' },
  { id: 'blade', name: 'نصل الشفق', art: 'blade', price: 480, gems: 1, rate: 0.22, count: 1, spread: 0, speed: 780, desc: 'شفرة طاقة سريعة بمدى قريب عالٍ' }
];

var ABILITY_META = [
  { id: 'bomb', name: 'قنبلة نبضية', art: 'bomb', price: 0, cd: 8, desc: 'تضر وتدفع كل الأعداء القريبين' },
  { id: 'shield', name: 'درع طاقة', art: 'shield', price: 250, cd: 12, desc: 'حماية مؤقتة لـ 4.5 ثانية' },
  { id: 'slow', name: 'إبطاء الزمن', art: 'slow', price: 350, cd: 10, desc: 'يبطئ الأعداء والمقذوفات لـ 3 ثوانٍ' },
  { id: 'bolt', name: 'صاعقة سلسلة', art: 'bolt', price: 450, cd: 6, desc: 'تضرب حتى 5 أعداء بصواعق متتابعة' }
];

var UPGRADES_META = [
  { id: 'hp', name: 'درع الهيكل', art: 'hp', price: 150, max: 6, desc: '+20 صحة قصوى' },
  { id: 'dmg', name: 'مضاعف النواة', art: 'dmg', price: 180, max: 6, desc: '+6 ضرر أساسي' },
  { id: 'spd', name: 'محرك الدفع', art: 'spd', price: 160, max: 6, desc: '+25 سرعة حركة' },
  { id: 'parry', name: 'مكثف الصد', art: 'parry', price: 200, max: 5, desc: '+25% ضرر ارتداد الصد' }
];

var ACHIEVEMENTS = [
  { id: 'k10', name: 'أول اشتباك', desc: 'اهزم 10 أعداء', fn: function (d) { return d.totalKills >= 10; } },
  { id: 'k50', name: 'كاسح المدار', desc: 'اهزم 50 عدواً', fn: function (d) { return d.totalKills >= 50; } },
  { id: 'p5', name: 'سيد الارتداد', desc: 'نفّذ 5 عمليات صد', fn: function (d) { return d.totalParries >= 5; } },
  { id: 'st3', name: 'صاعد المستوى الثالث', desc: 'اصل إلى المستوى 3', fn: function (d) { return d.highestStage >= 3; } },
  { id: 's2000', name: 'نجم الطليعة', desc: 'اجمع 2000 نقطة', fn: function (d) { return d.bestScore >= 2000; } }
];

var DRAFT_CARDS = [
  { name: 'شفرة واسعة', tag: 'هجومي', art: 'slash', desc: '+30% مدى هجوم قريب', apply: function (p) { p.slashRadius *= 1.3; } },
  { name: 'طاقة متفجرة', tag: 'هجومي', art: 'fire', desc: '+25% ضرر أسلحة', apply: function (p) { p.dmgMult += 0.25; } },
  { name: 'خفة مدار', tag: 'حركي', art: 'feather', desc: '+15% سرعة واندفاع أسرع', apply: function (p) { p.spd *= 1.15; p.dashCdMax = Math.max(0.45, p.dashCdMax * 0.8); } },
  { name: 'تآزر الصد والصاعقة', tag: 'تآزر SYNERGY', art: 'bolt', desc: 'الـ PARRY يطلق موجة صدمة أوسع ويشحن 35 طاقة', apply: function (p) { p.parrySynergy = true; p.dmgMult += 0.12; } },
  { name: 'تآزر الاندفاع والبرق', tag: 'تآزر SYNERGY', art: 'parry', desc: 'الاندفاع يفرّغ صاعقة صغيرة على أقرب عدو', apply: function (p) { p.dashBolt = true; p.spd *= 1.08; } },
  { name: 'ترميم فوري', tag: 'علاجي', art: 'heal', desc: 'استعادة 40 صحة + 15 طاقة', apply: function (p) { p.hp = Math.min(p.maxHp, p.hp + 40); p.energy = Math.min(100, p.energy + 15); } }
];

var State = {
  running: false,
  paused: false,
  hudEditing: false,
  width: window.innerWidth || 360,
  height: window.innerHeight || 640,
  dpr: Math.min(window.devicePixelRatio || 1, 2),
  zoom: 1.42,
  worldW: 1900,
  worldH: 900,
  time: 0,
  hitstop: 0,
  slowTimer: 0,
  shake: 0,
  shockwaves: [],
  beams: [],
  bolts: [],
  camX: 0,
  camY: 0,
  stage: 1,
  wave: 1,
  waveType: 'عادي',
  waveKills: 0,
  waveTarget: 6,
  score: 0,
  runCoins: 0,
  runGems: 0,
  kills: 0,
  xp: 0,
  xpNeed: 60,
  level: 1,
  combo: 1,
  comboTimer: 0,
  spawnTimer: 0,
  player: null,
  platforms: [],
  enemies: [],
  projectiles: [],
  particles: [],
  pickups: [],
  popups: [],
  cd: { bomb: 0, shield: 0, slow: 0, bolt: 0 },
  shieldTimer: 0,
  input: { left: false, right: false, jump: false, joyX: 0, joyY: 0 },
  stars: [],
  onDialogueDone: null
};

function getCurrentIsland() {
  for (var i = 0; i < ISLANDS.length; i++) {
    if (ISLANDS[i].id === Save.data.currentIsland) return ISLANDS[i];
  }
  return ISLANDS[0];
}

function getCurrentStory() {
  var isl = getCurrentIsland();
  for (var i = 0; i < isl.stories.length; i++) {
    if (isl.stories[i].id === Save.data.currentStory) return isl.stories[i];
  }
  return isl.stories[0];
}

function syncBackgroundTheme() {
  document.body.classList.remove('theme-lobby', 'theme-dawn', 'theme-storm', 'theme-abyss');
  if (!State.running) {
    document.body.classList.add('theme-lobby');
  } else {
    var isl = getCurrentIsland();
    document.body.classList.add(isl.themeClass || 'theme-dawn');
  }
}

function artSvg(kind) {
  var map = {
    blaster: '<svg viewBox="0 0 64 44"><rect x="10" y="18" width="26" height="10" rx="3" fill="#334155" stroke="#38f8ff" stroke-width="1.5"/><rect x="34" y="20" width="16" height="6" rx="2" fill="#0ea5e9"/><path d="M16 28 L12 38 L20 38 L23 28 Z" fill="#1e293b" stroke="#38f8ff" stroke-width="1.2"/><circle cx="42" cy="23" r="3" fill="#a5f3fc"/></svg>',
    shotgun: '<svg viewBox="0 0 64 44"><rect x="8" y="16" width="28" height="12" rx="3" fill="#475569" stroke="#f59e0b" stroke-width="1.5"/><rect x="35" y="15" width="17" height="4" rx="1.5" fill="#fbbf24"/><rect x="35" y="21" width="19" height="4" rx="1.5" fill="#f97316"/><rect x="35" y="27" width="17" height="4" rx="1.5" fill="#fbbf24"/><path d="M14 28 L10 38 L19 38 L22 28 Z" fill="#1e293b"/></svg>',
    laser: '<svg viewBox="0 0 64 44"><rect x="8" y="17" width="25" height="10" rx="3" fill="#1e293b" stroke="#fb7185" stroke-width="1.6"/><rect x="32" y="19" width="12" height="6" rx="2" fill="#e11d48"/><line x1="44" y1="22" x2="60" y2="22" stroke="#fb7185" stroke-width="3.5" stroke-linecap="round"/><line x1="44" y1="22" x2="60" y2="22" stroke="#fff1f2" stroke-width="1.4" stroke-linecap="round"/></svg>',
    plasma: '<svg viewBox="0 0 64 44"><rect x="8" y="17" width="24" height="11" rx="3" fill="#1e1b4b" stroke="#c084fc" stroke-width="1.6"/><circle cx="43" cy="22.5" r="9" fill="rgba(192,132,252,0.28)" stroke="#e879f9" stroke-width="1.8"/><circle cx="43" cy="22.5" r="4.5" fill="#fde047"/></svg>',
    blade: '<svg viewBox="0 0 64 44"><path d="M12 33 Q34 10 54 11 Q39 24 22 36 Z" fill="#22f6ff" stroke="#e0f2fe" stroke-width="1.6"/><rect x="10" y="30" width="8" height="5" rx="1.5" fill="#f59e0b"/></svg>',
    bomb: '<svg viewBox="0 0 64 44"><circle cx="30" cy="25" r="11" fill="#1e293b" stroke="#fbbf24" stroke-width="2.2"/><path d="M38 16 L45 9" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/><circle cx="48" cy="7" r="4.5" fill="#fb7185"/><circle cx="27" cy="22" r="3" fill="#fde047"/></svg>',
    shield: '<svg viewBox="0 0 64 44"><path d="M32 7 L48 13 V24 C48 32 40 37 32 40 C24 37 16 32 16 24 V13 Z" fill="rgba(56,248,255,0.24)" stroke="#38f8ff" stroke-width="2.2"/><path d="M32 13 L42 17 V24 C42 29 37 33 32 35" fill="none" stroke="#a5f3fc" stroke-width="1.6"/></svg>',
    slow: '<svg viewBox="0 0 64 44"><circle cx="32" cy="24" r="13" fill="#1e1038" stroke="#c084fc" stroke-width="2.2"/><path d="M32 16 V24 L38 28" fill="none" stroke="#e879f9" stroke-width="2.2" stroke-linecap="round"/><rect x="28" y="6" width="8" height="3" rx="1" fill="#c084fc"/></svg>',
    bolt: '<svg viewBox="0 0 64 44"><polygon points="36,6 18,25 30,25 26,38 46,18 33,18" fill="#fde047" stroke="#f59e0b" stroke-width="1.5"/></svg>',
    vanguard: '<svg viewBox="0 0 64 44"><path d="M32 6 L46 28 L38 35 L32 31 L26 35 L18 28 Z" fill="#0f172a" stroke="#22f6ff" stroke-width="2"/><circle cx="32" cy="21" r="4" fill="#c084fc"/></svg>',
    striker: '<svg viewBox="0 0 64 44"><path d="M32 5 L49 24 L36 27 L39 39 L24 22 L35 19 Z" fill="#1e1b4b" stroke="#ff5cf4" stroke-width="2"/><circle cx="33" cy="20" r="3" fill="#fde047"/></svg>',
    warden: '<svg viewBox="0 0 64 44"><path d="M18 11 H46 V24 C46 33 32 39 32 39 C32 39 18 33 18 24 Z" fill="#052e16" stroke="#4ade80" stroke-width="2.2"/><rect x="29" y="16" width="6" height="14" rx="1.5" fill="#4ade80"/><rect x="25" y="20" width="14" height="6" rx="1.5" fill="#4ade80"/></svg>',
    hp: '<svg viewBox="0 0 64 44"><path d="M32 36 C32 36 14 25 14 15 C14 10 19 7 24 7 C28 7 31 10 32 12 C33 10 36 7 40 7 C45 7 50 10 50 15 C50 25 32 36 32 36 Z" fill="#fb7185" stroke="#fecdd3" stroke-width="1.5"/></svg>',
    dmg: '<svg viewBox="0 0 64 44"><line x1="16" y1="34" x2="46" y2="9" stroke="#38f8ff" stroke-width="3.5" stroke-linecap="round"/><line x1="48" y1="34" x2="18" y2="9" stroke="#c084fc" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="21.5" r="4" fill="#fde047"/></svg>',
    spd: '<svg viewBox="0 0 64 44"><path d="M12 16 H40 C45 16 48 13 48 10 C48 7 45 5 42 5" fill="none" stroke="#38f8ff" stroke-width="2.5" stroke-linecap="round"/><path d="M10 24 H48 C52 24 55 27 55 30 C55 33 52 35 49 35" fill="none" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"/><path d="M16 32 H34" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>',
    parry: '<svg viewBox="0 0 64 44"><polygon points="32,6 37,17 49,22 37,27 32,38 27,27 15,22 27,17" fill="#4ade80" stroke="#dcfce7" stroke-width="1.5"/></svg>',
    slash: '<svg viewBox="0 0 64 44"><path d="M14 34 Q34 8 52 10 Q38 22 22 36 Z" fill="#38f8ff" stroke="#e0f2fe" stroke-width="1.5"/></svg>',
    fire: '<svg viewBox="0 0 64 44"><path d="M32 7 C40 16 46 21 46 29 A14 14 0 0 1 18 29 C18 22 25 16 32 7 Z" fill="#fb923c" stroke="#fde047" stroke-width="1.5"/></svg>',
    feather: '<svg viewBox="0 0 64 44"><path d="M16 34 C22 18 36 10 50 9 C45 22 34 31 20 34 Z" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.5"/><line x1="14" y1="36" x2="48" y2="10" stroke="#fff" stroke-width="1.5"/></svg>',
    heal: '<svg viewBox="0 0 64 44"><rect x="14" y="10" width="36" height="24" rx="6" fill="#064e3b" stroke="#4ade80" stroke-width="2"/><rect x="29" y="15" width="6" height="14" rx="1.5" fill="#4ade80"/><rect x="25" y="19" width="14" height="6" rx="1.5" fill="#4ade80"/></svg>'
  };
  return map[kind] || map.vanguard;
}

function hydrateAbilityIcons() {
  for (var i = 0; i < ABILITY_META.length; i++) {
    var ab = ABILITY_META[i];
    var btn = $('ab' + ab.id.charAt(0).toUpperCase() + ab.id.slice(1));
    if (!btn) continue;
    var iconEl = btn.querySelector('.ab-icon');
    if (iconEl) iconEl.innerHTML = artSvg(ab.art);
  }
}

function recordCodex(key, title, body) {
  Save.data.codex[key] = { title: title, body: body, unlockedAt: Date.now() };
}

function grantRewardMark(markKey, bonusCoins, bonusGems, label) {
  var mk = REWARD_MARKS[markKey];
  if (!mk) return;
  bonusCoins = bonusCoins || 60;
  bonusGems = bonusGems || 0;
  label = label || '';
  var firstTime = !Save.data.marks[markKey];
  Save.data.marks[markKey] = true;
  Save.data.coins += bonusCoins;
  Save.data.gems += bonusGems;
  Save.save();
  Sound.pickup();
  toast(mk.icon + ' ' + mk.name + (label ? ' • ' + label : '') + ' (+' + bonusCoins + ' 🪙' + (bonusGems ? (' +' + bonusGems + ' 💎') : '') + (firstTime ? ' • جديد' : '') + ')');
}

function getAgeBanter(name, ageGroup) {
  var n = (name || 'طليعة').trim();
  var veteranRespect = Save.data.highestStage >= 4 || Save.data.totalKills >= 30;
  if (ageGroup === 'young') {
    if (veteranRespect) {
      return loc({
        SOUTH_IRAQI: 'اي ' + n + ' يا صغيّر، صرت تلعب بروح أكبر من عمرك — بس لا يغرك الحماس، المدار ما يرحم!',
        MIX_ALL: 'اي ' + n + ' يا صغيّر، لعبك تطور — بس خلك مركز على الـ PARRY!',
        MSA: 'أحسنت يا ' + n + '؛ رغم صغر سنك أثبتّ ثباتاً يستحق التقدير.',
        GULF: 'كفو ' + n + '، صرت تلعب بثقل رغم صغرك — بس لا تستعجل.',
        EN: 'Not bad ' + n + ', your timing is catching up to your youth.'
      });
    }
    return loc({
      SOUTH_IRAQI: 'ها ' + n + ' يا صغيّر؟ بعدك غض وعظامك طرية وتركض للموجة بلهفة — خلّ نشوف إذا إيدك تتحمل!',
      MIX_ALL: 'ها ' + n + ' يا صغيّر؟ بعدك غض وتركض بلهفة — خلّ نشوف الـ PARRY مالك!',
      MSA: 'يا ' + n + '، ما زلت غضّ العود ومندفعاً؛ أثبت بثباتك أن العزم يسبق السن.',
      GULF: 'هلا ' + n + ' يا صغير، بعدك توك على هالموجات — ورنا لعبك.',
      EN: 'Careful ' + n + ", still young and eager—let's see if your timing holds."
    });
  }
  if (ageGroup === 'elder') {
    if (veteranRespect) {
      return loc({
        SOUTH_IRAQI: 'عمي ' + n + '، صح فقراتك تعبت بس ضربتك توجع وتخلي الصغار يصفنون — واصل!',
        MIX_ALL: 'عمي ' + n + '، فقراتك تعبت بس خبرتك بالـ PARRY تغطي على الكل!',
        MSA: 'يا ' + n + '، وإن أثقلت السنين الفقرات، فقد برهنت أن خبرة المخضرم سلاح ماضٍ.',
        GULF: 'عمي ' + n + '، ما شاء الله عليك صامل رغم تعب الفقرات — واصل.',
        EN: 'Respect ' + n + ', even with creaking joints your counter-timing shines.'
      });
    }
    return loc({
      SOUTH_IRAQI: 'هلا عمي ' + n + '، أضنك كبرت وفقراتك تعبت! لا توكع بنص الجولة وتدور كرسي — صدّ زين!',
      MIX_ALL: 'هلا عمي ' + n + '، أضنك كبرت وفقراتك تعبت! لا توكع بنص WAVE — PARRY بوقته!',
      MSA: 'يا ' + n + '، يبدو أن السنين أثقلت الفقرات، لكن الخبرة أحياناً أقطع من النصل.',
      GULF: 'هلا ' + n + '، عساك طيب؟ لا تتعب فقراتك بدري وخلك صامل.',
      EN: 'Easy there ' + n + ', watch your back—experience beats youth when your PARRY lands.'
    });
  }
  return loc({
    SOUTH_IRAQI: 'يا هلا بيك ' + n + '! المستوى يعلّي إيدك، والجولة تمتحن قلبك — خلك صاحي وصدّ بوقته.',
    MIX_ALL: 'يا هلا بيك ' + n + '! LEVEL يعلّي إيدك، وWAVE تمتحن قلبك — PARRY بوقته.',
    MSA: 'أهلاً بك يا ' + n + '؛ المستوى يرفع اقتدارك والجولة تختبر ثباتك.',
    GULF: 'حياك الله يا ' + n + '، المستوى يرفع قوتك والجولة تختبر صبرك.',
    EN: 'Welcome ' + n + ': LEVEL builds your power, WAVE tests your nerve.'
  });
}

function pickMentor(bucket) {
  var name = Save.data.profile.name || 'طليعة';
  var age = Save.data.profile.age || 'prime';
  if (bucket === 'intro') {
    if (Save.data.storyMemory.betrayalTriggered && !Save.data.storyMemory.betrayalExposed) {
      return loc({
        SOUTH_IRAQI: 'انتبه يا ' + name + '، الغدر صار له أثر — اكشفه بالقصص السرية!',
        MIX_ALL: 'انتبه يا ' + name + '، الغدر انكتب بالسجل — اكشفه بالقصص السرية!',
        MSA: 'احذر يا ' + name + '؛ خيط الغدر بات ظاهراً في السجل، فاكشفه عبر القصص السرية.',
        GULF: 'خلك صاحي يا ' + name + '، الغدر طلع أثره — اكشفه ولا تسكت.',
        EN: 'Careful ' + name + ', betrayal has left its mark—uncover it in secret stories.'
      });
    }
    if (Math.random() < 0.25) {
      return loc({
        SOUTH_IRAQI: 'هلا ' + name + '، الغامض طلع بمكان المدرب لثواني — الغدر يجي من أقرب زاوية!',
        MIX_ALL: 'هلا ' + name + '، الغامض طلع بدل المدرب — الغدر يجي من أقرب زاوية!',
        MSA: 'صوت بديل يظهر في الأفق يا ' + name + ': الغدر يختبئ خلف الوعود.',
        GULF: 'هلا ' + name + '، الغامض أخذ مكانه لثواني — خلك حذر.',
        EN: 'Listen ' + name + ', the Mysterious One took the line—betrayal hides close.'
      });
    }
    return getAgeBanter(name, age);
  }
  if (bucket === 'waveUp') {
    return loc({
      SOUTH_IRAQI: 'صعدت الموجة يا ' + name + '! مستواك يرفع قوتك وتقدمك محفوظ.',
      MIX_ALL: 'صعدت WAVE يا ' + name + '! LEVEL يرفع إيدك وتقدمك محفوظ.',
      MSA: 'ارتفعت الموجة يا ' + name + '؛ تقدمك محفوظ عبر المستويات.',
      GULF: 'ارتفعت الموجة يا ' + name + '! خلك صامل ومستواك محفوظ.',
      EN: 'Wave up ' + name + '! Your stage progress is saved.'
    });
  }
  return loc({
    SOUTH_IRAQI: 'جولة عدّت ودرس انحفظ يا ' + name + ' — تقدمك محفوظ وما ترجع من أول جولة!',
    MIX_ALL: 'جولة عدّت ودرس انحفظ يا ' + name + ' — LEVEL محفوظ!',
    MSA: 'انتهت الجولة وبقي الدرس يا ' + name + '؛ مستوى تقدمك محفوظ.',
    GULF: 'جولة وراحت بس الدرس محفوظ يا ' + name + ' — مستواك ثابت.',
    EN: 'Run ended, lesson learned ' + name + '—your checkpoint is saved.'
  });
}

function showOverlay(id) {
  var all = document.querySelectorAll('.overlay');
  for (var i = 0; i < all.length; i++) {
    all[i].classList.add('hidden');
  }
  if (id && $(id)) {
    $(id).classList.remove('hidden');
  }
}

function showDialogueModal(badge, speaker, text, onDone, choices) {
  State.paused = true;
  clearActivePointers();
  State.onDialogueDone = typeof onDone === 'function' ? onDone : null;
  $('dlgBadge').textContent = badge;
  $('dlgSpeaker').textContent = speaker;
  $('dlgText').textContent = text;
  $('btnDlgContinue').textContent = loc(LANG_UI).dlgContinue;

  var chBox = $('dlgChoices');
  chBox.innerHTML = '';
  if (Array.isArray(choices) && choices.length > 0) {
    for (var i = 0; i < choices.length; i++) {
      (function (c) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = c.label;
        btn.onclick = function () {
          chBox.innerHTML = '';
          if (typeof c.onPick === 'function') c.onPick();
        };
        chBox.appendChild(btn);
      })(choices[i]);
    }
  }
  showOverlay('screenDialogue');
}

function openStoryOrSecretDialogue(isl, sItem) {
  var name = Save.data.profile.name || 'طليعة';
  recordCodex('island_' + isl.id, isl.name, isl.inhabitants + ' — ' + sItem.lore);
  Save.save();

  var choices = [
    {
      label: loc({
        SOUTH_IRAQI: 'اسأل عن سرّ سكان الجزيرة وقصة الغدر المخفية',
        MIX_ALL: 'اسأل عن سرّ السكان والغدر • SECRET',
        MSA: 'استجوب حول سر السكان وخفايا الغدر',
        GULF: 'اسأل عن سر السكان والغدر اللي صار',
        EN: 'Ask about the inhabitants’ secret & betrayal'
      }),
      onPick: function () {
        Save.data.storyMemory.secretUnlocked = true;
        Save.data.storyMemory.betrayalExposed = true;
        recordCodex('secret_' + isl.id + '_' + sItem.id, 'سرّ ' + isl.name + ' • ' + sItem.title,
          'سكان الجزيرة كانوا حراس مدار قبل أن يغدر بيهم أحد أمناء السجلات.');
        grantRewardMark('mystery_star', 75, 1, 'قصة سرية');
        if (Save.data.storyMemory.betrayalTriggered) {
          grantRewardMark('betrayal_blade', 50, 0, 'كشف الغدر');
        }
        Save.save();
        var secretLine = loc({
          SOUTH_IRAQI: 'يا ' + name + '، الأعداء چانوا من أهل الجزيرة وانغدر بيهم يوم انكسر المدار. انحفظ السر بالأرشيف!',
          MIX_ALL: 'يا ' + name + '، الأعداء چانوا من سكان الجزيرة وانغدر بيهم — محفوظ بالأرشيف!',
          MSA: 'يا ' + name + '، الأعداء كانوا من سكان هذه الجزيرة قبل أن يطالهم الغدر وتبدّل المدار.',
          GULF: 'يا ' + name + '، هالأعداء كانوا من أهل الجزيرة وانغدر بيهم يوم تغير المدار.',
          EN: 'Listen ' + name + ', these foes once belonged to the island’s people before betrayal.'
        });
        showDialogueModal('SECRET • الغامض', 'سجل الأسرار والغدر', secretLine, null);
      }
    },
    {
      label: loc({
        SOUTH_IRAQI: 'واجه المدرب بنبرة تحدٍ',
        MIX_ALL: 'واجه المدرب بتحدٍ • SEAL',
        MSA: 'واجه المدرب بتحدٍ واختبر عزيمته',
        GULF: 'واجه المدرب بتحدٍ',
        EN: 'Challenge the Mentor'
      }),
      onPick: function () {
        grantRewardMark('mentor_seal', 65, 0, 'ختم المدرب');
        showDialogueModal('MENTOR • المدرب', 'المدرب', getAgeBanter(name, Save.data.profile.age || 'prime'), null);
      }
    }
  ];

  showDialogueModal(isl.name, sItem.title, isl.inhabitants + '

' + sItem.lore, null, choices);
}

var Sound = {
  ctx: null,
  timer: null,
  mode: 'lobby',
  step: 0,
  ensure: function () {
    if (!this.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try { this.ctx = new AC(); } catch (e) {}
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(function () {});
    }
  },
  play: function (freq, dur, type, gainPeak, slideTo, channel, cutoff) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    type = type || 'triangle';
    gainPeak = gainPeak || 0.08;
    channel = channel || 'sfx';
    cutoff = cutoff || 2800;
    var vol = channel === 'music' ? (Save.data.settings.music / 100) * 0.28 : (Save.data.settings.sfx / 100) * 0.5;
    if (vol <= 0.005) return;
    try {
      var now = this.ctx.currentTime;
      var osc = this.ctx.createOscillator();
      var flt = this.ctx.createBiquadFilter();
      var g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(cutoff, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainPeak * vol, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (e) {}
  },
  slash: function () { this.play(480, 0.085, 'triangle', 0.12, 180, 'sfx', 2200); },
  shoot: function () { this.play(820, 0.08, 'sawtooth', 0.12, 260, 'sfx', 2600); },
  laser: function () {
    this.play(1560, 0.12, 'sawtooth', 0.14, 340, 'sfx', 3200);
    this.play(780, 0.1, 'sine', 0.1, 190, 'sfx', 1800);
  },
  parry: function () {
    this.play(1046, 0.14, 'sine', 0.2, 1568, 'sfx', 3600);
    this.play(1568, 0.16, 'triangle', 0.14, 2093, 'sfx', 3800);
  },
  hit: function () { this.play(165, 0.13, 'sawtooth', 0.18, 58, 'sfx', 1100); },
  explode: function () { this.play(115, 0.28, 'sawtooth', 0.22, 34, 'sfx', 900); },
  bolt: function () { this.play(1680, 0.12, 'square', 0.12, 420, 'sfx', 3400); },
  pickup: function () { this.play(698, 0.09, 'triangle', 0.14, 1318, 'sfx', 3000); },
  levelup: function () {
    var self = this;
    this.play(523.25, 0.11, 'triangle', 0.15, null, 'sfx', 2600);
    setTimeout(function () { self.play(659.25, 0.11, 'triangle', 0.15, null, 'sfx', 2800); }, 75);
    setTimeout(function () { self.play(783.99, 0.16, 'triangle', 0.16, 1046.5, 'sfx', 3200); }, 150);
  },
  gameover: function () {
    var self = this;
    this.play(392, 0.18, 'sawtooth', 0.15, 293.66, 'sfx', 1500);
    setTimeout(function () { self.play(261.63, 0.28, 'sawtooth', 0.15, 130.81, 'sfx', 1100); }, 150);
  },
  setMusicMode: function (newMode) {
    this.mode = newMode;
    this.step = 0;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    var intervalMs = newMode === 'lobby' ? 420 : (newMode === 'boss' ? 235 : 290);
    var lobbyLead = [220.00, 261.63, 329.63, 392.00, 329.63, 293.66, 261.63, 246.94];
    var lobbyBass = [110.00, 110.00, 130.81, 98.00];
    var runLead = [293.66, 349.23, 440.00, 523.25, 440.00, 392.00, 349.23, 329.63];
    var runBass = [73.42, 73.42, 87.31, 98.00];
    var self = this;

    this.timer = setInterval(function () {
      if (!self.ctx || self.ctx.state !== 'running') return;
      if (self.mode !== 'lobby' && (!State.running || State.paused)) return;

      if (self.mode === 'lobby') {
        var n = lobbyLead[self.step % lobbyLead.length];
        self.play(n, 0.34, 'sine', 0.065, null, 'music', 1100);
        if (self.step % 2 === 0) {
          var b = lobbyBass[(self.step / 2) % lobbyBass.length];
          self.play(b, 0.52, 'triangle', 0.075, null, 'music', 520);
        }
      } else {
        var isBoss = self.mode === 'boss' || State.waveType === 'زعيم';
        var rn = runLead[self.step % runLead.length] * (isBoss ? 1.122 : 1);
        self.play(rn, 0.22, isBoss ? 'sawtooth' : 'triangle', 0.075, null, 'music', 1500);
        if (self.step % 2 === 0) {
          var rb = runBass[(self.step / 2) % runBass.length];
          self.play(rb, 0.38, 'sine', 0.11, null, 'music', 650);
        }
      }
      self.step++;
    }, intervalMs);
  }
};

function initStars() {
  State.stars = [0, 1, 2].map(function (layer) {
    return Array.from({ length: 48 }, function (_, i) {
      return {
        x: ((i * 173 + layer * 89) % 1000) / 1000,
        y: ((i * 251 + layer * 61) % 1000) / 1000,
        r: 1.2 + layer * 0.95,
        sp: 0.16 + layer * 0.24,
        a: 0.28 + layer * 0.24
      };
    });
  });
}
initStars();

function applyHudLayout() {
  var layout = Save.data.hudLayout || {};
  var els = document.querySelectorAll('[data-hud-key]');
  for (var i = 0; i < els.length; i++) {
    var el = els[i];
    var key = el.getAttribute('data-hud-key');
    var cfg = layout[key];
    if (!cfg) {
      el.style.position = '';
      el.style.left = '';
      el.style.top = '';
      el.style.right = '';
      el.style.bottom = '';
      el.style.transform = '';
      continue;
    }
    var scale = clamp(cfg.scale || 1, 0.7, 1.45);
    var w = (el.offsetWidth || 60) * scale;
    var h = (el.offsetHeight || 60) * scale;
    var safeX = clamp(cfg.x != null ? cfg.x : 20, 8, Math.max(8, State.width - w - 8));
    var safeY = clamp(cfg.y != null ? cfg.y : 20, 8, Math.max(8, State.height - h - 8));
    el.style.position = 'fixed';
    el.style.left = safeX + 'px';
    el.style.top = safeY + 'px';
    el.style.right = 'auto';
    el.style.bottom = 'auto';
    el.style.transform = 'scale(' + scale + ')';
    el.style.transformOrigin = 'top left';
  }
}

function resizeCanvas() {
  if (!canvas || !ctx) return;
  var parent = canvas.parentElement;
  var rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
  State.width = Math.max(1, Math.floor(rect.width || window.innerWidth || 360));
  State.height = Math.max(1, Math.floor(rect.height || window.innerHeight || 640));
  State.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(State.width * State.dpr);
  canvas.height = Math.floor(State.height * State.dpr);
  ctx.setTransform(State.dpr, 0, 0, State.dpr, 0, 0);
  applyHudLayout();
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', function () { setTimeout(resizeCanvas, 120); });
resizeCanvas();

function buildPlatforms() {
  var groundY = State.worldH - 80;
  State.platforms = [
    { x: 0, y: groundY, w: State.worldW, h: 80, main: true },
    { x: 240, y: groundY - 125, w: 260, h: 18, main: false },
    { x: 640, y: groundY - 220, w: 290, h: 18, main: false },
    { x: 1060, y: groundY - 135, w: 270, h: 18, main: false },
    { x: 1440, y: groundY - 230, w: 270, h: 18, main: false }
  ];
}

function createPlayer() {
  var ch = CHARS[0];
  for (var i = 0; i < CHARS.length; i++) {
    if (CHARS[i].id === Save.data.char) ch = CHARS[i];
  }
  var u = Save.data.upgrades;
  var maxHp = ch.hp + u.hp * 20;
  return {
    id: ch.id,
    x: State.worldW * 0.35,
    y: State.worldH - 130,
    vx: 0,
    vy: 0,
    r: 22,
    facing: 1,
    onGround: false,
    jumpsLeft: 2,
    coyoteTimer: 0,
    jumpBuffer: 0,
    maxHp: maxHp,
    hp: maxHp,
    energy: 100,
    baseDmg: ch.dmg + u.dmg * 6,
    dmgMult: 1,
    parrySynergy: false,
    dashBolt: false,
    spd: ch.spd + u.spd * 25,
    slashCd: 0,
    shootCd: 0,
    dashCd: 0,
    dashCdMax: 1.0,
    dashTimer: 0,
    parryWindow: 0,
    invuln: 0,
    slashRadius: 72,
    slashArc: null,
    color: ch.color,
    accent: ch.accent
  };
}

function addPopup(x, y, text, color) {
  State.popups.push({ x: x, y: y, text: text, color: color || '#38f8ff', life: 0.75 });
}

function addShockwave(x, y, maxR, color) {
  State.shockwaves.push({ x: x, y: y, r: 8, maxR: maxR, color: color, life: 0.28, maxLife: 0.28 });
}

function addLaserBeam(x1, y1, x2, y2, color) {
  State.beams.push({ x1: x1, y1: y1, x2: x2, y2: y2, color: color, life: 0.16, maxLife: 0.16 });
}

function addChainBolt(x1, y1, x2, y2) {
  State.bolts.push({ x1: x1, y1: y1, x2: x2, y2: y2, life: 0.22, maxLife: 0.22 });
}

function spawnParticles(x, y, color, count, speed) {
  count = count || 10;
  speed = speed || 220;
  for (var i = 0; i < count; i++) {
    var a = rand(0, Math.PI * 2);
    var sp = rand(40, speed);
    State.particles.push({
      x: x, y: y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: rand(3, 6.5),
      color: color,
      life: rand(0.25, 0.55),
      maxLife: 0.55
    });
  }
}

function triggerDashOrParry() {
  var p = State.player;
  if (!p || !State.running || State.paused || State.hudEditing) return;
  if (p.dashCd > 0) return;

  var parriedAny = false;
  for (var i = 0; i < State.projectiles.length; i++) {
    var pr = State.projectiles[i];
    if (pr.fromEnemy && Math.hypot(pr.x - p.x, pr.y - p.y) <= 105) {
      pr.fromEnemy = false;
      pr.color = '#4ade80';
      pr.vx = -pr.vx * 1.5;
      pr.vy = -pr.vy * 1.5;
      pr.dmg = p.baseDmg * (1.85 + Save.data.upgrades.parry * 0.25);
      pr.life = 2.0;
      parriedAny = true;
    }
  }

  for (var j = 0; j < State.enemies.length; j++) {
    var e = State.enemies[j];
    if ((e.state === 'windup' || e.state === 'attack') && Math.hypot(e.x - p.x, e.y - p.y) <= 95) {
      e.state = 'recover';
      e.stateTimer = 0;
      e.vx = (e.x >= p.x ? 1 : -1) * 260;
      damageEnemy(e, p.baseDmg * (1.25 + Save.data.upgrades.parry * 0.25), (e.x >= p.x ? 1 : -1) * 260);
      parriedAny = true;
    }
  }

  if (parriedAny) {
    Save.data.totalParries++;
    State.score += 120 * State.combo;
    p.energy = Math.min(100, p.energy + (p.parrySynergy ? 35 : 28));
    State.hitstop = 0.045;
    State.shake = 10;
    addShockwave(p.x, p.y, p.parrySynergy ? 115 : 76, '#4ade80');
    Sound.parry();
    addPopup(p.x, p.y - 38, 'PARRY!', '#4ade80');
    spawnParticles(p.x, p.y, '#4ade80', 14, 280);
  }

  p.dashTimer = 0.16;
  p.invuln = Math.max(p.invuln, 0.24);
  p.parryWindow = 0.22;
  p.dashCd = p.dashCdMax;
  p.vx = p.facing * (p.spd * 2.55);
  p.vy = -80;
  addShockwave(p.x, p.y, 44, p.color);
  Sound.play(640, 0.08, 'sine', 0.12, 920);
  spawnParticles(p.x, p.y, p.color, 8, 160);

  if (p.dashBolt && State.enemies.length > 0) {
    var sorted = State.enemies.slice().sort(function (a, b) {
      return Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y);
    });
    var nearest = sorted[0];
    if (nearest && Math.hypot(nearest.x - p.x, nearest.y - p.y) <= 260) {
      addChainBolt(p.x, p.y, nearest.x, nearest.y);
      damageEnemy(nearest, p.baseDmg * 0.75, p.facing * 120);
    }
  }
}

function triggerAttack() {
  var p = State.player;
  if (!p || !State.running || State.paused || State.hudEditing) return;

  var w = WEAPONS[0];
  for (var i = 0; i < WEAPONS.length; i++) {
    if (WEAPONS[i].id === Save.data.weapon) w = WEAPONS[i];
  }
  var isLaser = w.id === 'laser';
  var isBlade = w.id === 'blade';

  if (p.slashCd <= 0 && !isLaser) {
    p.slashCd = isBlade ? 0.18 : 0.28;
    var radMult = isBlade ? 1.32 : 0.85;
    p.slashArc = { x: p.x, y: p.y, dir: p.facing, r: p.slashRadius * radMult, life: 0.12 };
    Sound.slash();
    var meleeDmg = p.baseDmg * p.dmgMult * (isBlade ? 1.25 : 1) * (State.combo >= 6 ? 1.35 : 1);
    for (var j = 0; j < State.enemies.length; j++) {
      var e = State.enemies[j];
      var dx = e.x - p.x;
      var dy = e.y - p.y;
      if (Math.hypot(dx, dy) <= p.slashRadius * radMult + e.r && dx * p.facing >= -16) {
        damageEnemy(e, meleeDmg, p.facing * 240);
        p.energy = Math.min(100, p.energy + 10);
      }
    }
  }

  if (p.shootCd <= 0) {
    p.shootCd = w.rate;
    var startX = p.x + p.facing * 30;
    var startY = p.y - 4;

    if (isLaser) {
      Sound.laser();
      var maxLen = 580;
      var endX = clamp(startX + p.facing * maxLen, 20, State.worldW - 20);
      addLaserBeam(startX, startY, endX, startY, '#fb7185');
      spawnParticles(startX + p.facing * 12, startY, '#fb7185', 6, 180);
      var copyE = State.enemies.slice();
      for (var k = 0; k < copyE.length; k++) {
        var targetE = copyE[k];
        var withinX = p.facing > 0 ? (targetE.x >= startX - 10 && targetE.x <= endX + targetE.r) : (targetE.x <= startX + 10 && targetE.x >= endX - targetE.r);
        if (withinX && Math.abs(targetE.y - startY) <= targetE.r + 24) {
          damageEnemy(targetE, p.baseDmg * 1.25 * p.dmgMult, p.facing * 185);
          spawnParticles(targetE.x, targetE.y, '#fb7185', 10, 240);
          p.energy = Math.min(100, p.energy + 8);
        }
      }
      return;
    }

    Sound.shoot();
    var baseAngle = p.facing > 0 ? 0 : Math.PI;
    var orbColor = w.id === 'shotgun' ? '#fbbf24' : (w.id === 'plasma' ? '#e879f9' : p.color);
    for (var m = 0; m < w.count; m++) {
      var offset = w.count === 1 ? 0 : (m - (w.count - 1) / 2) * w.spread;
      var ang = baseAngle + offset;
      State.projectiles.push({
        x: startX,
        y: startY,
        vx: Math.cos(ang) * w.speed,
        vy: Math.sin(ang) * w.speed,
        r: w.id === 'plasma' ? 10 : (w.id === 'shotgun' ? 6 : 7),
        dmg: p.baseDmg * (w.id === 'plasma' ? 1.15 : 0.82) * p.dmgMult,
        explosive: w.id === 'plasma',
        fromEnemy: false,
        color: orbColor,
        trail: [],
        life: isBlade ? 0.45 : 1.35
      });
    }
  }
}

function triggerJump() {
  var p = State.player;
  if (!p || !State.running || State.paused || State.hudEditing) return;
  p.jumpBuffer = 0.14;
}

function useAbility(id) {
  var p = State.player;
  if (!p || !State.running || State.paused || State.hudEditing) return;
  if (Save.data.unlockedAbilities.indexOf(id) === -1 || State.cd[id] > 0) return;

  if (id === 'bomb') {
    State.cd.bomb = 8;
    State.shake = 18;
    State.hitstop = 0.045;
    addShockwave(p.x, p.y, 195, '#fbbf24');
    addShockwave(p.x, p.y, 130, '#fb7185');
    Sound.explode();
    spawnParticles(p.x, p.y, '#fde047', 28, 380);
    spawnParticles(p.x, p.y, '#fb7185', 16, 260);
    var listA = State.enemies.slice();
    for (var i = 0; i < listA.length; i++) {
      var e = listA[i];
      if (Math.hypot(e.x - p.x, e.y - p.y) <= 250) {
        damageEnemy(e, p.baseDmg * 2.2, (e.x >= p.x ? 1 : -1) * 320);
      }
    }
  } else if (id === 'shield') {
    State.cd.shield = 12;
    State.shieldTimer = 4.5;
    p.invuln = Math.max(p.invuln, 1.0);
    addShockwave(p.x, p.y, 76, '#38f8ff');
    spawnParticles(p.x, p.y, '#38f8ff', 16, 210);
    Sound.parry();
  } else if (id === 'slow') {
    State.cd.slow = 10;
    State.slowTimer = 3.0;
    addShockwave(p.x, p.y, 210, '#c084fc');
    spawnParticles(p.x, p.y, '#e879f9', 18, 190);
    Sound.play(320, 0.25, 'sine', 0.14, 150);
  } else if (id === 'bolt') {
    State.cd.bolt = 6;
    Sound.bolt();
    var near = State.enemies.slice().sort(function (a, b) {
      return Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y);
    }).slice(0, 5);
    var prevX = p.x, prevY = p.y - 6;
    for (var j = 0; j < near.length; j++) {
      var target = near[j];
      addChainBolt(prevX, prevY, target.x, target.y);
      prevX = target.x;
      prevY = target.y;
      damageEnemy(target, p.baseDmg * 1.7, 0);
      addShockwave(target.x, target.y, 52, '#fde047');
      spawnParticles(target.x, target.y, '#fde047', 12, 240);
    }
  }
}

function getWaveProfile(wave) {
  if (wave % 4 === 0) return 'زعيم';
  if (wave % 3 === 0) return 'سرب';
  if (wave % 2 === 0) return 'مدفعية';
  return 'عادي';
}

function spawnEnemy(forceKind, customX) {
  var p = State.player;
  if (!p) return;
  var isl = getCurrentIsland();
  var side = Math.random() < 0.5 ? -1 : 1;
  var spawnOnPlat = !forceKind && Math.random() < 0.35 && State.platforms.length > 1;
  var chosenPlat = spawnOnPlat ? State.platforms[1 + Math.floor(Math.random() * (State.platforms.length - 1))] : null;
  var x = customX != null
    ? clamp(customX, 70, State.worldW - 70)
    : chosenPlat
    ? rand(chosenPlat.x + 24, chosenPlat.x + chosenPlat.w - 24)
    : clamp(p.x + side * rand(280, 520), 70, State.worldW - 70);
  var y = chosenPlat ? chosenPlat.y - 28 : State.worldH - 130;
  var roll = Math.random();
  var bossCount = 0;
  for (var i = 0; i < State.enemies.length; i++) {
    if (State.enemies[i].kind === 'boss') bossCount++;
  }
  var isBossWave = !forceKind && State.wave % 4 === 0 && bossCount === 0 && State.waveKills === 0;

  var kind = forceKind || 'rusher';
  if (!forceKind) {
    if (isBossWave) kind = 'boss';
    else if (State.waveType === 'مدفعية' && roll > 0.32) kind = 'shooter';
    else if (State.waveType === 'سرب' && roll > 0.35) kind = 'jumper';
    else if (roll > 0.76) kind = 'brute';
    else if (roll > 0.54) kind = 'shooter';
    else if (roll > 0.32) kind = 'jumper';
  }

  var scale = isl.scale * (1 + (State.stage - 1) * 0.1 + (State.wave - 1) * 0.2);
  var bossTier = Math.max(1, Math.floor(State.wave / 4));
  var cfg = kind === 'boss'
    ? { hp: 300 * scale, r: 36, spd: 165, color: bossTier % 2 === 1 ? '#ff2a55' : '#a855f7', dmg: 22 }
    : kind === 'brute'
    ? { hp: 96 * scale, r: 24, spd: 120, color: '#38bdf8', dmg: 19 }
    : kind === 'shooter'
    ? { hp: 50 * scale, r: 20, spd: 125, color: '#e879f9', dmg: 14 }
    : kind === 'jumper'
    ? { hp: 56 * scale, r: 20, spd: 215, color: '#fb923c', dmg: 16 }
    : { hp: 44 * scale, r: 20, spd: 235 * Math.min(1.5, 1 + State.wave * 0.04), color: '#f43f5e', dmg: 13 };

  State.enemies.push({
    kind: kind,
    bossTier: bossTier,
    x: x, y: y,
    vx: 0, vy: 0,
    r: cfg.r,
    hp: cfg.hp,
    maxHp: cfg.hp,
    spd: cfg.spd,
    dmg: cfg.dmg,
    color: cfg.color,
    state: 'chase',
    stateTimer: 0,
    bossPattern: 0,
    summonedAdds: false,
    hitFlash: 0
  });
}

function damageEnemy(e, amount, knockX) {
  var kMult = e.kind === 'brute' ? 0.45 : 1;
  e.hp -= amount;
  e.hitFlash = 0.09;
  e.vx += knockX * kMult;
  addPopup(e.x, e.y - e.r - 22, Math.round(amount), '#fde047');
  spawnParticles(e.x, e.y, e.color, 6, 170);

  if (e.kind === 'boss' && !e.summonedAdds && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
    e.summonedAdds = true;
    spawnEnemy('rusher', e.x - 95);
    spawnEnemy('shooter', e.x + 95);
    addShockwave(e.x, e.y, 95, '#c084fc');
    Sound.setMusicMode('boss');
  }

  if (e.hp <= 0) {
    for (var i = 0; i < ENEMY_LORE.length; i++) {
      var loreObj = ENEMY_LORE[i];
      if (loreObj.id === e.kind && !Save.data.codex['enemy_' + loreObj.id]) {
        recordCodex('enemy_' + loreObj.id, loreObj.title, loreObj.story);
      }
    }

    var idx = State.enemies.indexOf(e);
    if (idx !== -1) State.enemies.splice(idx, 1);
    State.kills++;
    State.waveKills++;
    State.combo = Math.min(12, State.combo + 1);
    State.comboTimer = 3.2;
    var pts = (e.kind === 'boss' ? 450 : 90) * State.combo;
    State.score += pts;
    State.runCoins += e.kind === 'boss' ? 35 : 8;
    if (e.kind === 'boss' || Math.random() < 0.08) State.runGems++;
    State.xp += e.kind === 'boss' ? 45 : 14;
    addShockwave(e.x, e.y, e.kind === 'boss' ? 110 : 52, e.color);
    Sound.explode();
    spawnParticles(e.x, e.y, e.color, e.kind === 'boss' ? 32 : 14, 290);

    if (e.kind === 'boss' && Math.random() < 0.45) {
      grantRewardMark('enemy_eye', 50, 1, 'سجل الزعيم');
    }

    if (Math.random() < 0.35) {
      State.pickups.push({
        x: e.x, y: e.y - 10,
        vy: -190,
        kind: Math.random() < 0.55 ? 'coin' : 'heal',
        life: 10
      });
    }

    if (State.xp >= State.xpNeed) {
      State.xp -= State.xpNeed;
      State.level++;
      State.xpNeed = Math.round(State.xpNeed * 1.35);
      openLevelup();
      return;
    }

    if (State.waveKills >= State.waveTarget) {
      State.wave++;
      State.waveType = getWaveProfile(State.wave);
      State.waveKills = 0;
      State.waveTarget = 6 + State.wave * 3;
      State.runCoins += 25;
      Sound.setMusicMode(State.waveType === 'زعيم' ? 'boss' : 'run');
      if (State.wave % 2 === 0) {
        State.stage = Math.min(9, State.stage + 1);
        Save.data.currentStage = State.stage;
        Save.data.highestStage = Math.max(Save.data.highestStage, State.stage);
        Save.save();
        if (Math.random() < 0.42) {
          var st = getCurrentStory();
          var betrayRoll = Math.random() < 0.35;
          var stolen = 0;
          if (betrayRoll) {
            Save.data.storyMemory.betrayalTriggered = true;
            stolen = Math.min(State.runCoins, 15);
            State.runCoins = Math.max(0, State.runCoins - stolen);
            recordCodex('betrayal_event', 'واقعة الغدر في المدار',
              'حليف أخلّ بالوعد وسحب ' + stolen + ' عملة قبل أن يختفي.');
            Save.save();
            grantRewardMark('betrayal_blade', 55, 0, 'نصل الغدر');
          }
          showDialogueModal(
            betrayRoll ? 'BETRAYAL' : ('LEVEL ' + State.stage),
            betrayRoll ? 'الغموض والغدر' : st.title,
            betrayRoll
              ? ('غدر وقع في المدار وسُحبت ' + stolen + ' عملة — ' + pickMentor('waveUp'))
              : (st.lore + ' — ' + pickMentor('waveUp'))
          );
          return;
        }
      }
      toast('موجة ' + State.wave + ' • ' + State.waveType);
    }
  }
}

function damagePlayer(dmg) {
  var p = State.player;
  if (!p || p.invuln > 0 || State.shieldTimer > 0) return;
  p.hp = Math.max(0, p.hp - dmg);
  p.invuln = 0.75;
  State.combo = 1;
  State.shake = 12;
  State.hitstop = 0.035;
  addShockwave(p.x, p.y, 48, '#ff4d6d');
  Sound.hit();
  spawnParticles(p.x, p.y, '#ff4d6d', 12, 220);
  if (navigator.vibrate && Save.data.settings.vibe > 0) {
    try { navigator.vibrate(Math.round(Save.data.settings.vibe * 0.4)); } catch (e) {}
  }
  if (p.hp <= 0) finishRun();
}

function stepSimulation(dt) {
  var p = State.player;
  if (!p) return;

  State.time += dt;
  if (State.comboTimer > 0) {
    State.comboTimer -= dt;
    if (State.comboTimer <= 0) State.combo = 1;
  }

  for (var k in State.cd) {
    if (State.cd[k] > 0) State.cd[k] = Math.max(0, State.cd[k] - dt);
  }
  if (State.shieldTimer > 0) State.shieldTimer = Math.max(0, State.shieldTimer - dt);
  if (State.slowTimer > 0) State.slowTimer = Math.max(0, State.slowTimer - dt);

  p.slashCd = Math.max(0, p.slashCd - dt);
  p.shootCd = Math.max(0, p.shootCd - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.invuln = Math.max(0, p.invuln - dt);
  p.parryWindow = Math.max(0, p.parryWindow - dt);
  if (p.slashArc) {
    p.slashArc.life -= dt;
    p.slashArc.x = p.x;
    p.slashArc.y = p.y;
    if (p.slashArc.life <= 0) p.slashArc = null;
  }

  var moveX = State.input.joyX;
  if (State.input.left) moveX -= 1;
  if (State.input.right) moveX += 1;
  moveX = clamp(moveX, -1, 1);

  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
  } else {
    if (Math.abs(moveX) > 0.1) {
      p.facing = moveX > 0 ? 1 : -1;
      p.vx = lerp(p.vx, moveX * p.spd, Math.min(1, dt * 16));
    } else {
      p.vx = lerp(p.vx, 0, Math.min(1, dt * 14));
    }
    p.vy += 1750 * dt;
  }

  p.coyoteTimer = p.onGround ? 0.1 : Math.max(0, p.coyoteTimer - dt);
  p.jumpBuffer = (State.input.jump || p.jumpBuffer > 0) ? Math.max(p.jumpBuffer, State.input.jump ? 0.14 : 0) - dt : 0;
  if (p.jumpBuffer > 0 && (p.onGround || p.coyoteTimer > 0 || p.jumpsLeft > 0)) {
    p.vy = -660;
    p.onGround = false;
    p.coyoteTimer = 0;
    p.jumpsLeft = Math.max(0, p.jumpsLeft - 1);
    p.jumpBuffer = 0;
    addShockwave(p.x, p.y + 18, 28, p.color);
    Sound.play(380, 0.08, 'sine', 0.1, 620);
  }

  p.x = clamp(p.x + p.vx * dt, p.r + 16, State.worldW - p.r - 16);
  var prevY = p.y;
  p.y += p.vy * dt;
  p.onGround = false;

  for (var i = 0; i < State.platforms.length; i++) {
    var pl = State.platforms[i];
    var withinX = p.x + p.r * 0.6 > pl.x && p.x - p.r * 0.6 < pl.x + pl.w;
    if (withinX && p.vy >= 0 && prevY + p.r <= pl.y + 10 && p.y + p.r >= pl.y) {
      p.y = pl.y - p.r;
      p.vy = 0;
      p.onGround = true;
      p.jumpsLeft = 2;
    }
  }

  var isl = getCurrentIsland();
  var stormBoost = isl.id === 'storm_isle' ? 1.16 : 1.0;
  var enemyDt = (State.slowTimer > 0 ? dt * 0.42 : dt) * stormBoost;
  State.spawnTimer -= enemyDt;
  var maxActiveEnemies = (State.waveType === 'سرب' ? 9 : 6) + Math.min(6, State.wave);
  if (State.spawnTimer <= 0 && State.enemies.length < maxActiveEnemies) {
    spawnEnemy();
    var baseRate = State.waveType === 'سرب' ? 1.25 : 1.85;
    State.spawnTimer = Math.max(0.55, baseRate - State.wave * 0.08);
  }

  for (var aIdx = 0; aIdx < State.enemies.length; aIdx++) {
    for (var bIdx = aIdx + 1; bIdx < State.enemies.length; bIdx++) {
      var ea = State.enemies[aIdx], eb = State.enemies[bIdx];
      var sdx = eb.x - ea.x, sdy = Math.abs(eb.y - ea.y);
      var minDist = (ea.r + eb.r) * 0.72;
      if (sdy < 34 && Math.abs(sdx) < minDist) {
        var push = (minDist - Math.abs(sdx)) * 0.5 * (sdx >= 0 ? 1 : -1);
        ea.x -= push;
        eb.x += push;
      }
    }
  }

  for (var j = 0; j < State.enemies.length; j++) {
    var e = State.enemies[j];
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.stateTimer += enemyDt;
    var dx = p.x - e.x;
    var dy = p.y - e.y;
    var distX = Math.abs(dx);
    var bossPhase2 = e.kind === 'boss' && e.hp <= e.maxHp * 0.5;
    var bossFactor = bossPhase2 ? 1.22 : 1.0;

    if (e.state === 'chase') {
      var dir = dx >= 0 ? 1 : -1;
      var spdMult = e.kind === 'shooter' && distX < 180 ? -0.65 : 1;
      e.vx = lerp(e.vx, dir * e.spd * spdMult * bossFactor, Math.min(1, enemyDt * 8));

      if ((e.kind === 'jumper' || e.kind === 'shooter') && dy < -65 && distX < 340 && e.stateTimer > 1.2 && e.onGround) {
        e.vy = -620;
        e.onGround = false;
        e.stateTimer = 0;
      }

      if (e.kind === 'boss' && e.stateTimer > (bossPhase2 ? 0.95 : 1.25)) {
        e.bossPattern = (e.bossPattern + 1) % 3;
        e.state = 'windup';
        e.stateTimer = 0;
      } else if ((e.kind === 'shooter' && distX < 470 && e.stateTimer > 1.45) ||
                 ((e.kind === 'rusher' || e.kind === 'jumper' || e.kind === 'brute') && distX < 255 && e.stateTimer > 1.35)) {
        e.state = 'windup';
        e.stateTimer = 0;
      }
    } else if (e.state === 'windup') {
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 14));
      if (e.stateTimer >= 0.42) {
        e.state = 'attack';
        e.stateTimer = 0;
        var adir = dx >= 0 ? 1 : -1;
        if (e.kind === 'shooter') {
          var ang = Math.atan2(p.y - e.y, p.x - e.x);
          State.projectiles.push({
            x: e.x, y: e.y,
            vx: Math.cos(ang) * 340,
            vy: Math.sin(ang) * 340,
            r: 6.5,
            dmg: e.dmg,
            fromEnemy: true,
            color: '#f472b6',
            trail: [],
            life: 2.6
          });
        } else if (e.kind === 'boss') {
          if (e.bossPattern === 0) {
            e.vx = adir * (e.spd * 2.75 * bossFactor);
          } else if (e.bossPattern === 1) {
            e.vy = -640;
            e.vx = adir * (e.spd * 1.45);
            addShockwave(e.x, e.y + e.r, 95, e.color);
          } else {
            var spreads = [-0.26, -0.08, 0.08, 0.26];
            for (var spIdx = 0; spIdx < spreads.length; spIdx++) {
              var bang = Math.atan2(p.y - e.y, p.x - e.x) + spreads[spIdx];
              State.projectiles.push({
                x: e.x, y: e.y - 6,
                vx: Math.cos(bang) * 320,
                vy: Math.sin(bang) * 320,
                r: 7,
                dmg: e.dmg * 0.85,
                fromEnemy: true,
                color: e.color,
                trail: [],
                life: 2.8
              });
            }
          }
        } else if (e.kind === 'jumper') {
          e.vy = -560;
          e.onGround = false;
          e.vx = adir * (e.spd * 1.9);
        } else if (e.kind === 'brute') {
          e.vx = adir * (e.spd * 2.15);
          addShockwave(e.x, e.y + e.r, 64, '#38bdf8');
        } else {
          e.vx = adir * (e.spd * 2.45);
        }
      }
    } else if (e.state === 'attack') {
      if (e.stateTimer >= 0.3) {
        e.state = 'recover';
        e.stateTimer = 0;
      }
    } else if (e.state === 'recover') {
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 9));
      if (e.stateTimer >= (e.kind === 'boss' ? 0.55 : 0.45)) {
        e.state = 'chase';
        e.stateTimer = 0;
      }
    }

    var ePrevY = e.y;
    e.vy += 1650 * enemyDt;
    e.x = clamp(e.x + e.vx * enemyDt, e.r + 16, State.worldW - e.r - 16);
    e.y += e.vy * enemyDt;
    e.onGround = false;

    for (var pIdx = 0; pIdx < State.platforms.length; pIdx++) {
      var epl = State.platforms[pIdx];
      var eWithinX = e.x + e.r * 0.5 > epl.x && e.x - e.r * 0.5 < epl.x + epl.w;
      if (eWithinX && e.vy >= 0 && ePrevY + e.r <= epl.y + 10 && e.y + e.r >= epl.y) {
        e.y = epl.y - e.r;
        e.vy = 0;
        e.onGround = true;
      }
    }

    if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) {
      damagePlayer(e.dmg);
    }
  }

  State.projectiles = State.projectiles.filter(function (pr) {
    var m = pr.fromEnemy && State.slowTimer > 0 ? 0.42 : 1;
    if (!pr.trail) pr.trail = [];
    pr.trail.push({ x: pr.x, y: pr.y });
    if (pr.trail.length > 6) pr.trail.shift();
    pr.x += pr.vx * dt * m;
    pr.y += pr.vy * dt * m;
    pr.life -= dt;
    if (pr.life <= 0) return false;

    if (pr.fromEnemy) {
      if (Math.hypot(pr.x - p.x, pr.y - p.y) < pr.r + p.r) {
        damagePlayer(pr.dmg);
        return false;
      }
    } else {
      var copyEn = State.enemies.slice();
      for (var ei = 0; ei < copyEn.length; ei++) {
        var targetEn = copyEn[ei];
        if (Math.hypot(pr.x - targetEn.x, pr.y - targetEn.y) < pr.r + targetEn.r) {
          damageEnemy(targetEn, pr.dmg, (pr.vx >= 0 ? 1 : -1) * 140);
          if (pr.explosive) {
            addShockwave(pr.x, pr.y, 75, '#e879f9');
            spawnParticles(pr.x, pr.y, '#e879f9', 12, 220);
            for (var oi = 0; oi < copyEn.length; oi++) {
              var other = copyEn[oi];
              if (other !== targetEn && Math.hypot(other.x - pr.x, other.y - pr.y) <= 95) {
                damageEnemy(other, pr.dmg * 0.55, (other.x >= pr.x ? 1 : -1) * 120);
              }
            }
          }
          return false;
        }
      }
    }
    return true;
  });

  State.particles = State.particles.filter(function (pt) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 320 * dt;
    pt.life -= dt;
    return pt.life > 0;
  });

  State.shockwaves = State.shockwaves.filter(function (sw) {
    sw.r = lerp(sw.r, sw.maxR, Math.min(1, dt * 14));
    sw.life -= dt;
    return sw.life > 0;
  });

  State.beams = State.beams.filter(function (bm) {
    bm.life -= dt;
    return bm.life > 0;
  });

  State.bolts = State.bolts.filter(function (bl) {
    bl.life -= dt;
    return bl.life > 0;
  });

  State.pickups = State.pickups.filter(function (pk) {
    pk.vy += 900 * dt;
    pk.y = Math.min(State.worldH - 92, pk.y + pk.vy * dt);
    pk.life -= dt;
    if (Math.hypot(pk.x - p.x, pk.y - p.y) < p.r + 18) {
      if (pk.kind === 'coin') { State.runCoins += 10; addPopup(p.x, p.y - 30, '+10 🪙', '#fde047'); }
      else { p.hp = Math.min(p.maxHp, p.hp + 25); addPopup(p.x, p.y - 30, '+25 ❤', '#4ade80'); }
      Sound.pickup();
      return false;
    }
    return pk.life > 0;
  });

  State.popups = State.popups.filter(function (pop) {
    pop.y -= 38 * dt;
    pop.life -= dt;
    return pop.life > 0;
  });

  var viewW = State.width / State.zoom;
  var viewH = State.height / State.zoom;
  var targetCamX = clamp(p.x - viewW * 0.45, 0, Math.max(0, State.worldW - viewW));
  var targetCamY = clamp(p.y - viewH * 0.65, 0, Math.max(0, State.worldH - viewH));
  State.camX = lerp(State.camX, targetCamX, Math.min(1, dt * 8));
  State.camY = lerp(State.camY, targetCamY, Math.min(1, dt * 8));
  State.shake = Math.max(0, State.shake - dt * 35);

  if ($('hpVal')) $('hpVal').textContent = Math.ceil(p.hp);
  if ($('maxHpVal')) $('maxHpVal').textContent = p.maxHp;
  if ($('energyVal')) $('energyVal').textContent = Math.round(p.energy);
  if ($('hpBar')) $('hpBar').style.width = ((p.hp / p.maxHp) * 100) + '%';
  if ($('energyBar')) $('energyBar').style.width = clamp(p.energy, 0, 100) + '%';
  if ($('xpBar')) $('xpBar').style.width = ((State.xp / State.xpNeed) * 100) + '%';
  if ($('waveTag')) $('waveTag').textContent = 'م ' + State.stage + ' • م ' + State.wave + ' (' + State.waveType + ')';
  if ($('waveVal')) $('waveVal').textContent = '';
  if ($('lvVal')) $('lvVal').textContent = State.level;
  if ($('comboVal')) $('comboVal').textContent = 'x' + State.combo;
  if ($('scoreVal')) $('scoreVal').textContent = State.score;
  if ($('coinVal')) $('coinVal').textContent = Save.data.coins + State.runCoins;
  if ($('gemVal')) $('gemVal').textContent = Save.data.gems + State.runGems;

  for (var abIdx = 0; abIdx < ABILITY_META.length; abIdx++) {
    var ab = ABILITY_META[abIdx];
    var btn = $('ab' + ab.id.charAt(0).toUpperCase() + ab.id.slice(1));
    if (!btn) continue;
    var cdEl = btn.querySelector('.cd');
    if (cdEl) cdEl.style.transform = 'scaleY(' + clamp(State.cd[ab.id] / ab.cd, 0, 1) + ')';
  }
}

function drawJoint(x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawVanguard(p) {
  var moving = Math.abs(p.vx) > 22;
  var runCycle = State.time * 18;
  var hipSwing = moving ? Math.sin(runCycle) * 14 : Math.sin(State.time * 3.5) * 1.5;
  var kneeSwing = moving ? Math.max(-6, Math.cos(runCycle) * 12) : 2;
  var liftAir = !p.onGround ? clamp(p.vy * -0.014, -10, 8) : 0;
  var lean = clamp(p.vx * 0.0006, -0.24, 0.24);
  var recoil = p.shootCd > 0 ? -3.5 : 0;

  ctx.save();
  ctx.translate(p.x, p.y + 4);
  if (p.invuln > 0 && Math.floor(State.time * 24) % 2 === 0) ctx.globalAlpha = 0.5;

  var shGrad = ctx.createRadialGradient(0, 22, 2, 0, 22, 24);
  shGrad.addColorStop(0, 'rgba(0,0,0,0.52)');
  shGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(0, 22, 24, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(lean);
  ctx.scale(p.facing, 1);

  var trailLen = p.dashTimer > 0 ? 52 : (moving ? 34 : 18) + Math.sin(State.time * 22) * 5;
  ctx.strokeStyle = p.dashTimer > 0 ? '#fde047' : p.accent;
  ctx.lineWidth = p.id === 'warden' ? 6 : 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, -10);
  ctx.quadraticCurveTo(-24, -17 - Math.sin(State.time * 14) * 5, -14 - trailLen, -5 + Math.cos(State.time * 16) * 6);
  ctx.stroke();

  if (p.id === 'striker' || p.id === 'warden') {
    ctx.fillStyle = p.accent;
    ctx.globalAlpha = (p.invuln > 0 && Math.floor(State.time * 24) % 2 === 0) ? 0.35 : 0.75;
    ctx.beginPath();
    ctx.moveTo(-8, -9);
    ctx.lineTo(-23, -21);
    ctx.lineTo(-14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = (p.invuln > 0 && Math.floor(State.time * 24) % 2 === 0) ? 0.5 : 1;
  }

  var bHipX = -4, bHipY = 7;
  var bKneeX = bHipX - hipSwing * 0.65, bKneeY = bHipY + 8 + liftAir * 0.4;
  var bFootX = bKneeX - hipSwing * 0.55 - kneeSwing * 0.25, bFootY = 21 + liftAir;
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 6.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bHipX, bHipY);
  ctx.lineTo(bKneeX, bKneeY);
  ctx.lineTo(bFootX, bFootY);
  ctx.stroke();
  drawJoint(bKneeX, bKneeY, 2.5, '#94a3b8');
  ctx.fillStyle = '#64748b';
  ctx.fillRect(bFootX - 3, bFootY - 2, 11, 5);

  var bShX = -4, bShY = -8;
  var bElbX = bShX + hipSwing * 0.45, bElbY = bShY + 7;
  var bHandX = bElbX + hipSwing * 0.35, bHandY = bElbY + 6;
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bShX, bShY);
  ctx.lineTo(bElbX, bElbY);
  ctx.lineTo(bHandX, bHandY);
  ctx.stroke();
  drawJoint(bElbX, bElbY, 2.2, '#64748b');

  var torsoGrad = ctx.createLinearGradient(-12, -11, 12, 8);
  torsoGrad.addColorStop(0, '#1e293b');
  torsoGrad.addColorStop(1, '#090f1e');
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = p.color;
  ctx.lineWidth = p.id === 'warden' ? 3 : 2.3;
  ctx.beginPath();
  ctx.moveTo(-12, -11);
  ctx.lineTo(12, -11);
  ctx.lineTo(9, 8);
  ctx.lineTo(-9, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(2, -6.5);
  ctx.lineTo(8.5, -1.5);
  ctx.lineTo(2, 3.5);
  ctx.lineTo(-3, -1.5);
  ctx.closePath();
  ctx.fill();
  drawJoint(2, -1.5, 2, '#ffffff');

  var fHipX = 4, fHipY = 7;
  var fKneeX = fHipX + hipSwing * 0.65, fKneeY = fHipY + 8 + liftAir * 0.4;
  var fFootX = fKneeX + hipSwing * 0.55, fFootY = 21 + liftAir;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(fHipX, fHipY);
  ctx.lineTo(fKneeX, fKneeY);
  ctx.lineTo(fFootX, fFootY);
  ctx.stroke();
  drawJoint(fKneeX, fKneeY, 3, p.color);
  ctx.fillStyle = p.color;
  ctx.fillRect(fFootX - 3, fFootY - 2, 12, 5);

  ctx.fillStyle = '#e2f8ff';
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -13);
  ctx.quadraticCurveTo(0, -30, 12, -20);
  ctx.lineTo(11, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#071226';
  ctx.beginPath();
  ctx.moveTo(1, -22);
  ctx.lineTo(13, -20);
  ctx.lineTo(11, -14);
  ctx.lineTo(2, -14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.color;
  ctx.fillRect(4, -19.5, 7, 3);

  ctx.save();
  ctx.translate(3 + recoil, -6);

  drawJoint(0, 0, 3.2, p.color);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(11, 2);
  ctx.lineTo(16, 0);
  ctx.stroke();
  drawJoint(11, 2, 2.2, '#94a3b8');

  if (Save.data.weapon === 'laser') {
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.6;
    ctx.fillRect(15, -4.5, 16, 8);
    ctx.strokeRect(15, -4.5, 16, 8);
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(30, -3, 7, 5);
    ctx.fillStyle = '#fff1f2';
    ctx.fillRect(35, -1.5, 3, 2);
  } else if (Save.data.weapon === 'shotgun') {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.fillRect(15, -5, 18, 9);
    ctx.strokeRect(15, -5, 18, 9);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(32, -4, 7, 2.5);
    ctx.fillRect(32, -0.5, 8, 2.5);
  } else if (Save.data.weapon === 'plasma') {
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 1.6;
    ctx.fillRect(15, -5, 16, 9);
    ctx.strokeRect(15, -5, 16, 9);
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(34, -0.5, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (Save.data.weapon === 'blade') {
    ctx.fillStyle = '#22f6ff';
    ctx.beginPath();
    ctx.moveTo(15, -2);
    ctx.lineTo(36, -6);
    ctx.lineTo(20, 3);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.5;
    ctx.fillRect(15, -4, 15, 7);
    ctx.strokeRect(15, -4, 15, 7);
    ctx.fillStyle = p.color;
    ctx.fillRect(29, -2.5, 6, 4);
  }

  ctx.restore();
  ctx.restore();

  if (State.shieldTimer > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56,248,255,0.88)';
    ctx.fillStyle = 'rgba(56,248,255,0.08)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 14 + Math.sin(State.time * 12) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawEnemy(e) {
  var dir = State.player && State.player.x < e.x ? -1 : 1;
  var step = Math.sin(State.time * 15 + e.x * 0.02) * 10;
  var bodyCol = e.hitFlash > 0 ? '#ffffff' : e.color;
  var s = e.kind === 'boss' ? 1.35 : (e.kind === 'brute' ? 1.18 : 1);

  ctx.save();
  ctx.translate(e.x, e.y + 4);

  var eShGrad = ctx.createRadialGradient(0, e.r + 3, 2, 0, e.r + 3, e.r * 1.05);
  eShGrad.addColorStop(0, 'rgba(0,0,0,0.48)');
  eShGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = eShGrad;
  ctx.beginPath();
  ctx.ellipse(0, e.r + 3, e.r * 0.95, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (e.kind === 'boss') {
    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 10 + Math.sin(State.time * 6) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (e.state === 'windup') {
    var ratio = clamp(e.stateTimer / 0.42, 0, 1);
    var warnColor = (e.kind === 'shooter' || e.kind === 'boss') ? '#4ade80' : '#fde047';
    ctx.strokeStyle = warnColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 16 - ratio * 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = warnColor;
    ctx.beginPath();
    ctx.moveTo(0, -e.r - 36);
    ctx.lineTo(-6, -e.r - 25);
    ctx.lineTo(6, -e.r - 25);
    ctx.closePath();
    ctx.fill();
  } else if (e.state === 'recover') {
    ctx.strokeStyle = 'rgba(148,163,184,0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -e.r - 10, 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.scale(dir, 1);

  if (e.kind === 'shooter') {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4.5 * s;
    ctx.beginPath();
    ctx.moveTo(-4 * s, 7 * s);
    ctx.lineTo(-6 * s - step * 0.4, (e.r + 2) * s);
    ctx.moveTo(4 * s, 7 * s);
    ctx.lineTo(6 * s + step * 0.4, (e.r + 2) * s);
    ctx.stroke();

    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-11 * s, -10 * s);
    ctx.lineTo(10 * s, -10 * s);
    ctx.lineTo(8 * s, 8 * s);
    ctx.lineTo(-9 * s, 8 * s);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, -16 * s, 7.5 * s, 0, Math.PI * 2);
    ctx.fill();
    drawJoint(0, -16 * s, 2.2 * s, bodyCol);

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4.5 * s;
    ctx.beginPath();
    ctx.moveTo(2 * s, -4 * s);
    ctx.lineTo(15 * s, -3 * s);
    ctx.stroke();
    drawJoint(2 * s, -4 * s, 2.5 * s, bodyCol);

    ctx.fillStyle = e.state === 'windup' ? '#4ade80' : '#fef08a';
    ctx.beginPath();
    ctx.arc(18 * s, -3 * s, (e.state === 'windup' ? 5.5 : 3.5) * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    var legLift = e.kind === 'jumper' && !e.onGround ? -6 : 0;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(-4 * s, 7 * s);
    ctx.lineTo(-6 * s - step * 0.6, 15 * s + legLift);
    ctx.lineTo(-8 * s - step, (e.r + 2) * s + legLift);
    ctx.stroke();
    drawJoint(-6 * s - step * 0.6, 15 * s + legLift, 2.2 * s, '#94a3b8');

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4.5 * s;
    ctx.beginPath();
    ctx.moveTo(-3 * s, -6 * s);
    ctx.lineTo(-8 * s + step * 0.5, 4 * s);
    ctx.stroke();

    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-12 * s, -11 * s);
    ctx.lineTo(12 * s, -11 * s);
    ctx.lineTo(9 * s, 8 * s);
    ctx.lineTo(-9 * s, 8 * s);
    ctx.closePath();
    ctx.fill();

    if (e.kind === 'brute') {
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3;
      ctx.strokeRect(8 * s, -12 * s, 5 * s, 20 * s);
    }

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 5.5 * s;
    ctx.beginPath();
    ctx.moveTo(4 * s, 7 * s);
    ctx.lineTo(6 * s + step * 0.6, 15 * s + legLift);
    ctx.lineTo(8 * s + step, (e.r + 2) * s + legLift);
    ctx.stroke();
    drawJoint(6 * s + step * 0.6, 15 * s + legLift, 2.5 * s, bodyCol);

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(1 * s, -17 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d1e';
    ctx.fillRect(3 * s, -19 * s, 7 * s, 4 * s);
    ctx.fillStyle = e.state === 'windup' ? '#fde047' : bodyCol;
    ctx.fillRect(5 * s, -18 * s, 4 * s, 2 * s);

    var armAngle = e.state === 'windup' ? -0.95 : (e.state === 'recover' ? 0.35 : -0.15);
    ctx.save();
    ctx.translate(3 * s, -5 * s);
    ctx.rotate(armAngle);
    drawJoint(0, 0, 2.8 * s, bodyCol);
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 4.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(13 * s, 0);
    ctx.stroke();

    ctx.strokeStyle = e.state === 'windup' ? '#fde047' : '#fff1f2';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(13 * s, 0);
    ctx.lineTo(25 * s, -4 * s);
    ctx.stroke();
    ctx.restore();
  }

  var bw = e.r * 1.9;
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(-bw / 2, -e.r - 22, bw, 4.5);
  ctx.fillStyle = e.kind === 'boss' ? '#facc15' : '#ff4d6d';
  ctx.fillRect(-bw / 2, -e.r - 22, bw * clamp(e.hp / e.maxHp, 0, 1), 4.5);
  ctx.restore();
}

function renderFrame() {
  if (!ctx) return;
  var isl = getCurrentIsland();
  var bg = ctx.createLinearGradient(0, 0, 0, State.height);
  if (!State.running) {
    bg.addColorStop(0, '#190c2e');
    bg.addColorStop(0.55, '#0b142d');
    bg.addColorStop(1, '#040712');
  } else {
    bg.addColorStop(0, isl.skyTop || '#040614');
    bg.addColorStop(0.55, isl.skyMid || '#0c1432');
    bg.addColorStop(1, isl.skyBot || '#050814');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, State.width, State.height);

  var pulse = 0.1 + Math.sin(State.time * 1.6) * 0.03;
  var neb1 = ctx.createRadialGradient(State.width * 0.25, State.height * 0.28, 12, State.width * 0.25, State.height * 0.28, State.width * 0.48);
  neb1.addColorStop(0, (isl.accent || '#38f8ff') + '24');
  neb1.addColorStop(1, 'rgba(56, 248, 255, 0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, State.width, State.height);

  var neb2 = ctx.createRadialGradient(State.width * 0.78, State.height * 0.22, 10, State.width * 0.78, State.height * 0.22, State.width * 0.44);
  neb2.addColorStop(0, 'rgba(244, 114, 182, ' + pulse + ')');
  neb2.addColorStop(1, 'rgba(244, 114, 182, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, State.width, State.height);

  var driftX = State.running ? State.camX : State.time * 24;
  var driftY = State.running ? State.camY : Math.sin(State.time * 0.7) * 14;
  for (var li = 0; li < State.stars.length; li++) {
    var layer = State.stars[li];
    for (var si = 0; si < layer.length; si++) {
      var s = layer[si];
      var sx = (((s.x * State.width * 1.6 - driftX * s.sp) % State.width) + State.width) % State.width;
      var sy = (((s.y * State.height * 1.4 - driftY * s.sp) % State.height) + State.height) % State.height;
      var twinkle = s.a * (0.75 + 0.25 * Math.sin(State.time * 4 + s.x * 40));
      ctx.fillStyle = 'rgba(185,235,255,' + twinkle + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  var shX = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  var shY = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  ctx.scale(State.zoom, State.zoom);
  ctx.translate(-State.camX + shX, -State.camY + shY);

  for (var gx = 180; gx < State.worldW; gx += 380) {
    ctx.fillStyle = 'rgba(24, 40, 82, 0.42)';
    ctx.fillRect(gx, State.worldH - 260, 28, 180);
    ctx.fillStyle = (isl.accent || '#38f8ff') + '26';
    ctx.fillRect(gx + 11, State.worldH - 245, 6, 150);
    ctx.fillStyle = 'rgba(30, 48, 96, 0.52)';
    ctx.fillRect(gx - 32, State.worldH - 260, 92, 14);
  }

  for (var pi = 0; pi < State.platforms.length; pi++) {
    var pl = State.platforms[pi];
    ctx.fillStyle = pl.main ? '#111d3c' : (isl.platFill || '#182852');
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    if (pl.main) {
      ctx.fillStyle = 'rgba(56, 248, 255, 0.08)';
      for (var rx = pl.x + 24; rx < pl.x + pl.w - 24; rx += 64) {
        ctx.fillRect(rx, pl.y + 14, 34, 6);
      }
    } else {
      ctx.fillStyle = 'rgba(56, 248, 255, 0.16)';
      for (var px = pl.x + 18; px < pl.x + pl.w - 18; px += 46) {
        ctx.fillRect(px, pl.y + 7, 14, 4);
      }
    }
    ctx.fillStyle = isl.accent || '#38f8ff';
    ctx.fillRect(pl.x, pl.y, pl.w, 3.5);
  }

  for (var pki = 0; pki < State.pickups.length; pki++) {
    var pk = State.pickups[pki];
    ctx.save();
    ctx.translate(pk.x, pk.y);
    ctx.fillStyle = pk.kind === 'coin' ? '#fde047' : '#4ade80';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(9, 0);
    ctx.lineTo(0, 9);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  for (var ei = 0; ei < State.enemies.length; ei++) drawEnemy(State.enemies[ei]);

  if (State.player) {
    drawVanguard(State.player);
    var arc = State.player.slashArc;
    if (arc) {
      ctx.save();
      var alpha = clamp(arc.life / 0.12, 0, 1) * 0.55;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#38f8ff';
      ctx.lineWidth = 3;
      var base = arc.dir > 0 ? -0.6 : Math.PI - 0.6;
      ctx.beginPath();
      ctx.arc(arc.x, arc.y, arc.r, base, base + 1.2);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (var bmi = 0; bmi < State.beams.length; bmi++) {
    var bm = State.beams[bmi];
    var bAlpha = clamp(bm.life / bm.maxLife, 0, 1);
    ctx.globalAlpha = bAlpha * 0.55;
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 20 * bAlpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bm.x1, bm.y1);
    ctx.lineTo(bm.x2, bm.y2);
    ctx.stroke();

    ctx.globalAlpha = bAlpha;
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 8 * bAlpha;
    ctx.beginPath();
    ctx.moveTo(bm.x1, bm.y1);
    ctx.lineTo(bm.x2, bm.y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 * bAlpha;
    ctx.beginPath();
    ctx.moveTo(bm.x1, bm.y1);
    ctx.lineTo(bm.x2, bm.y2);
    ctx.stroke();
  }

  for (var bli = 0; bli < State.bolts.length; bli++) {
    var bl = State.bolts[bli];
    var blAlpha = clamp(bl.life / bl.maxLife, 0, 1);
    var segs = 5;
    ctx.globalAlpha = blAlpha * 0.5;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(bl.x1, bl.y1);
    for (var sgi = 1; sgi < segs; sgi++) {
      var t = sgi / segs;
      ctx.lineTo(lerp(bl.x1, bl.x2, t) + rand(-14, 14), lerp(bl.y1, bl.y2, t) + rand(-14, 14));
    }
    ctx.lineTo(bl.x2, bl.y2);
    ctx.stroke();

    ctx.globalAlpha = blAlpha;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  for (var swi = 0; swi < State.shockwaves.length; swi++) {
    var sw = State.shockwaves[swi];
    var swAlpha = clamp(sw.life / sw.maxLife, 0, 1);
    ctx.globalAlpha = swAlpha * 0.45;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 5 * swAlpha;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (var pri = 0; pri < State.projectiles.length; pri++) {
    var pr = State.projectiles[pri];
    if (pr.trail && pr.trail.length > 1) {
      for (var ti = 0; ti < pr.trail.length; ti++) {
        var tPt = pr.trail[ti];
        var ratio = (ti + 1) / pr.trail.length;
        ctx.globalAlpha = ratio * 0.35;
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(tPt.x, tPt.y, pr.r * ratio * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = pr.color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r * 1.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  for (var pti = 0; pti < State.particles.length; pti++) {
    var pt = State.particles[pti];
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1) * 0.85;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }

  ctx.restore();

  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  for (var ppi = 0; ppi < State.popups.length; ppi++) {
    var pop = State.popups[ppi];
    ctx.globalAlpha = clamp(pop.life / 0.75, 0, 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}

var lastTime = performance.now();
function tick(now) {
  var rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  if (!State.running) {
    State.time += rawDt;
  } else if (!State.paused && !State.hudEditing) {
    if (State.hitstop > 0) {
      State.hitstop = Math.max(0, State.hitstop - rawDt);
    } else {
      stepSimulation(rawDt);
    }
  }

  renderFrame();
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

function applyLanguageToUI() {
  var u = loc(LANG_UI);
  document.documentElement.dir = u.dir;
  document.documentElement.lang = u.lang;

  if ($('lblHp')) $('lblHp').textContent = u.hpLbl;
  if ($('lblEn')) $('lblEn').textContent = u.enLbl;
  if ($('lblLv')) $('lblLv').textContent = u.lvLbl;
  if ($('lblCombo')) $('lblCombo').textContent = u.comboLbl;

  if ($('btnOpenIslands')) $('btnOpenIslands').textContent = u.islandsBtn;
  if ($('btnOpenShop')) $('btnOpenShop').textContent = u.shopBtn;
  if ($('btnOpenChars')) $('btnOpenChars').textContent = u.charsBtn;
  if ($('btnOpenAchiev')) $('btnOpenAchiev').textContent = u.achievBtn;
  if ($('btnOpenStats')) $('btnOpenStats').textContent = u.statsBtn;
  if ($('btnOpenSettings')) $('btnOpenSettings').textContent = u.settingsBtn;

  if ($('titleIslands')) $('titleIslands').textContent = u.islandsTitle;
  if ($('islandMentorNote')) $('islandMentorNote').textContent = u.islandsLead;
  if ($('titleShop')) $('titleShop').textContent = u.shopTitle;
  if ($('titleChars')) $('titleChars').textContent = u.charsTitle;
  if ($('titleAchiev')) $('titleAchiev').textContent = u.achievTitle;
  if ($('titleStats')) $('titleStats').textContent = u.statsTitle;
  if ($('titleSettings')) $('titleSettings').textContent = u.settingsTitle;
  if ($('lblLang')) $('lblLang').textContent = u.langLbl;
  if ($('lblMusic')) $('lblMusic').textContent = u.musicLbl;
  if ($('lblSfx')) $('lblSfx').textContent = u.sfxLbl;
  if ($('lblVibe')) $('lblVibe').textContent = u.vibeLbl;

  if ($('titleLevelup')) $('titleLevelup').textContent = u.levelupTitle;
  if ($('leadLevelup')) $('leadLevelup').textContent = u.levelupLead;
  if ($('titlePause')) $('titlePause').textContent = u.pauseTitle;
  if ($('btnResume')) $('btnResume').textContent = u.resumeBtn;
  if ($('btnRestartPause')) $('btnRestartPause').textContent = u.restartBtn;
  if ($('btnExitToMenu')) $('btnExitToMenu').textContent = u.exitBtn;

  if ($('titleOver')) $('titleOver').textContent = u.overTitle;
  if ($('btnRetryGame')) $('btnRetryGame').textContent = u.retryBtn;
  if ($('btnOverIslands')) $('btnOverIslands').textContent = u.overIslandsBtn;
  if ($('btnOverMenu')) $('btnOverMenu').textContent = u.overMenuBtn;
  if ($('btnDlgContinue')) $('btnDlgContinue').textContent = u.dlgContinue;

  if ($('lblOvScore')) $('lblOvScore').textContent = u.ovScoreLbl;
  if ($('lblOvWave')) $('lblOvWave').textContent = u.ovWaveLbl;
  if ($('lblOvKills')) $('lblOvKills').textContent = u.ovKillsLbl;
  if ($('lblOvGain')) $('lblOvGain').textContent = u.ovGainLbl;

  var backs = document.querySelectorAll('.back-btn');
  for (var i = 0; i < backs.length; i++) {
    backs[i].textContent = u.backBtn;
  }
}

function refreshMenu() {
  applyLanguageToUI();
  syncBackgroundTheme();
  var isl = getCurrentIsland();
  var stg = Save.data.currentStage || 1;
  var pName = Save.data.profile.name || 'طليعة';
  var pAge = Save.data.profile.age || 'prime';
  if ($('playerIdentityBadge')) $('playerIdentityBadge').textContent = pName + ' • ' + pAge.toUpperCase() + ' • LV ' + stg;
  if ($('menuCoins')) $('menuCoins').textContent = Save.data.coins;
  if ($('menuGems')) $('menuGems').textContent = Save.data.gems;
  if ($('menuBest')) $('menuBest').textContent = Save.data.bestScore;
  if ($('mentorBanner')) $('mentorBanner').textContent = isl.name + ' — ' + pickMentor('intro');
  if ($('btnStartPlay')) $('btnStartPlay').textContent = loc(LANG_UI).continueStage(stg);
  if (!State.running) Sound.setMusicMode('lobby');
}

function renderIslandsScreen() {
  applyLanguageToUI();
  var isl = getCurrentIsland();
  var st = getCurrentStory();
  if ($('islandMentorNote')) $('islandMentorNote').textContent = isl.name + ' • ' + isl.inhabitants;

  var iGrid = $('islandsGrid');
  iGrid.innerHTML = '';
  for (var i = 0; i < ISLANDS.length; i++) {
    (function (item) {
      var sel = item.id === isl.id;
      var div = document.createElement('div');
      div.className = 'card' + (sel ? ' equipped' : '');
      div.innerHTML = '<div class="nm">' + item.name + '</div><span class="meta-pill">' + item.tier + '</span><div class="ds">' + item.inhabitants + '</div><div class="pr">' + (sel ? 'الجزيرة الحالية' : 'اختيار الجزيرة') + '</div>';
      div.onclick = function () {
        Save.data.currentIsland = item.id;
        Save.data.currentStory = item.stories[0].id;
        Save.save();
        syncBackgroundTheme();
        renderIslandsScreen();
      };
      iGrid.appendChild(div);
    })(ISLANDS[i]);
  }

  var sGrid = $('storiesGrid');
  sGrid.innerHTML = '';
  for (var s = 0; s < isl.stories.length; s++) {
    (function (sItem) {
      var sel = sItem.id === st.id;
      var div = document.createElement('div');
      div.className = 'card' + (sel ? ' owned' : '');
      div.innerHTML = '<div class="nm">' + sItem.title + '</div><span class="meta-pill">حوار وقصة</span><div class="ds">' + sItem.lore + '</div><div class="pr">' + (sel ? 'افتح الحوار' : 'اختيار القصة') + '</div>';
      div.onclick = function () {
        Save.data.currentStory = sItem.id;
        Save.save();
        renderIslandsScreen();
        openStoryOrSecretDialogue(isl, sItem);
      };
      sGrid.appendChild(div);
    })(isl.stories[s]);
  }

  var lGrid = $('levelsGrid');
  lGrid.innerHTML = '';
  for (var lv = 1; lv <= 9; lv++) {
    (function (levelNum) {
      var unlocked = levelNum <= Math.max(1, Save.data.highestStage || 1);
      var active = levelNum === (Save.data.currentStage || 1);
      var storyIdx = Math.floor((levelNum - 1) / 3) + 1;
      var subLv = ((levelNum - 1) % 3) + 1;
      var div = document.createElement('div');
      div.className = 'card' + (active ? ' equipped' : unlocked ? ' owned' : '');
      div.innerHTML = '<div class="nm">المستوى ' + levelNum + '</div><span class="meta-pill">قصة ' + storyIdx + ' • ' + subLv + '/3</span><div class="ds">' + (unlocked ? 'نقطة عبور محفوظة' : 'مستوى متاح') + '</div><div class="pr">دخول</div>';
      div.onclick = function () {
        Save.data.currentStage = levelNum;
        Save.data.highestStage = Math.max(Save.data.highestStage || 1, levelNum);
        Save.save();
        startRun(levelNum);
      };
      lGrid.appendChild(div);
    })(lv);
  }
}

function evaluateAchievements() {
  for (var i = 0; i < ACHIEVEMENTS.length; i++) {
    var a = ACHIEVEMENTS[i];
    if (!Save.data.achievements[a.id] && a.fn(Save.data)) {
      Save.data.achievements[a.id] = true;
      Save.data.coins += 120;
      toast('إنجاز: ' + a.name + ' (+120 🪙)');
    }
  }
  Save.save();
}

function startRun(overrideStage) {
  Sound.ensure();
  applyLanguageToUI();
  hydrateAbilityIcons();
  buildPlatforms();

  var chosenStage = overrideStage || Save.data.currentStage || 1;
  Save.data.currentStage = chosenStage;
  Save.data.highestStage = Math.max(Save.data.highestStage || 1, chosenStage);
  Save.save();

  State.player = createPlayer();
  State.enemies = [];
  State.projectiles = [];
  State.particles = [];
  State.shockwaves = [];
  State.beams = [];
  State.bolts = [];
  State.pickups = [];
  State.popups = [];
  State.stage = chosenStage;
  State.wave = Math.max(1, (chosenStage - 1) * 2 + 1);
  State.waveType = getWaveProfile(State.wave);
  State.waveKills = 0;
  State.waveTarget = 6 + State.wave * 3;
  State.score = 0;
  State.runCoins = 0;
  State.runGems = 0;
  State.kills = 0;
  State.xp = 0;
  State.xpNeed = 60;
  State.level = 1;
  State.combo = 1;
  State.comboTimer = 0;
  State.spawnTimer = 0.4;
  State.slowTimer = 0;
  State.shieldTimer = 0;
  State.cd = { bomb: 0, shield: 0, slow: 0, bolt: 0 };
  State.running = true;
  State.paused = false;
  Save.data.totalGames++;
  Save.save();

  syncBackgroundTheme();
  showOverlay(null);
  if ($('hud')) $('hud').classList.remove('hidden');
  if ($('pauseBtn')) $('pauseBtn').classList.remove('hidden');
  if ($('abilitiesBar')) $('abilitiesBar').classList.remove('hidden');
  if ($('touchControls')) $('touchControls').classList.remove('hidden');
  resizeCanvas();
  applyHudLayout();
  toast(pickMentor('intro'));
  Sound.setMusicMode(State.waveType === 'زعيم' ? 'boss' : 'run');
}

function finishRun() {
  State.running = false;
  State.paused = false;
  clearActivePointers();
  syncBackgroundTheme();
  Sound.gameover();
  Sound.setMusicMode('lobby');
  hideToast();
  Save.data.coins += State.runCoins;
  Save.data.gems += State.runGems;
  Save.data.bestScore = Math.max(Save.data.bestScore, State.score);
  Save.data.bestWave = Math.max(Save.data.bestWave, State.wave);
  Save.data.highestStage = Math.max(Save.data.highestStage || 1, State.stage);
  Save.data.currentStage = State.stage;
  Save.data.totalKills += State.kills;
  evaluateAchievements();
  Save.save();

  if ($('hud')) $('hud').classList.add('hidden');
  if ($('pauseBtn')) $('pauseBtn').classList.add('hidden');
  if ($('abilitiesBar')) $('abilitiesBar').classList.add('hidden');
  if ($('touchControls')) $('touchControls').classList.add('hidden');
  if ($('overMentorLine')) $('overMentorLine').textContent = pickMentor('gameOver');
  if ($('ovScore')) $('ovScore').textContent = State.score;
  if ($('ovWave')) $('ovWave').textContent = 'م ' + State.stage + ' / موجة ' + State.wave;
  if ($('ovKills')) $('ovKills').textContent = State.kills;
  if ($('ovGain')) $('ovGain').textContent = '🪙 +' + State.runCoins + ' • 💎 +' + State.runGems;
  showOverlay('screenOver');
}

function openLevelup() {
  State.paused = true;
  clearActivePointers();
  Sound.levelup();
  var grid = $('levelupGrid');
  grid.innerHTML = '';
  var picks = DRAFT_CARDS.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 3);
  for (var i = 0; i < picks.length; i++) {
    (function (c) {
      var div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = '<div class="art-box">' + artSvg(c.art) + '</div><div class="nm">' + c.name + '</div><span class="meta-pill">' + c.tag + '</span><div class="ds">' + c.desc + '</div>';
      div.onclick = function () {
        if (State.player) c.apply(State.player);
        State.paused = false;
        showOverlay(null);
        toast(c.name);
      };
      grid.appendChild(div);
    })(picks[i]);
  }
  showOverlay('screenLevelup');
}

var currentShopTab = 'upgrades';
function renderShop() {
  if ($('shopCoins')) $('shopCoins').textContent = Save.data.coins;
  if ($('shopGems')) $('shopGems').textContent = Save.data.gems;
  var grid = $('shopGrid');
  grid.innerHTML = '';

  if (currentShopTab === 'upgrades') {
    for (var i = 0; i < UPGRADES_META.length; i++) {
      (function (u) {
        var lvl = Save.data.upgrades[u.id] || 0;
        var maxed = lvl >= u.max;
        var cost = u.price * (lvl + 1);
        var div = document.createElement('div');
        div.className = 'card' + (maxed ? ' owned' : '');
        div.innerHTML = '<div class="art-box">' + artSvg(u.art) + '</div><div class="nm">' + u.name + '</div><span class="meta-pill">مستوى ' + lvl + '/' + u.max + '</span><div class="ds">' + u.desc + '</div><div class="pr">' + (maxed ? 'مكتمل' : ('🪙 ' + cost)) + '</div>';
        div.onclick = function () {
          if (maxed) return;
          if (Save.data.coins < cost) { toast('عملات غير كافية'); return; }
          Save.data.coins -= cost;
          Save.data.upgrades[u.id] = lvl + 1;
          Save.save();
          Sound.pickup();
          renderShop();
        };
        grid.appendChild(div);
      })(UPGRADES_META[i]);
    }
  } else if (currentShopTab === 'weapons') {
    for (var j = 0; j < WEAPONS.length; j++) {
      (function (w) {
        var owned = Save.data.ownedWeapons.indexOf(w.id) !== -1;
        var eq = Save.data.weapon === w.id;
        var div = document.createElement('div');
        div.className = 'card' + (owned ? ' owned' : '') + (eq ? ' equipped' : '');
        div.innerHTML = '<div class="art-box">' + artSvg(w.art) + '</div><div class="nm">' + w.name + '</div><span class="meta-pill">سرعة ' + w.speed + '</span><div class="ds">' + w.desc + '</div><div class="pr">' + (eq ? 'مجهّز' : owned ? 'تجهيز' : ('🪙 ' + w.price + ' • 💎 ' + w.gems)) + '</div>';
        div.onclick = function () {
          if (owned) {
            Save.data.weapon = w.id;
            Save.save();
            renderShop();
            return;
          }
          if (Save.data.coins < w.price || Save.data.gems < w.gems) { toast('رصيد غير كافٍ'); return; }
          Save.data.coins -= w.price;
          Save.data.gems -= w.gems;
          Save.data.ownedWeapons.push(w.id);
          Save.data.weapon = w.id;
          Save.save();
          Sound.pickup();
          renderShop();
        };
        grid.appendChild(div);
      })(WEAPONS[j]);
    }
  } else {
    for (var k = 0; k < ABILITY_META.length; k++) {
      (function (ab) {
        var has = Save.data.unlockedAbilities.indexOf(ab.id) !== -1;
        var div = document.createElement('div');
        div.className = 'card' + (has ? ' owned' : '');
        div.innerHTML = '<div class="art-box">' + artSvg(ab.art) + '</div><div class="nm">' + ab.name + '</div><span class="meta-pill">تبريد ' + ab.cd + 'ث</span><div class="ds">' + ab.desc + '</div><div class="pr">' + (has ? 'مفتوحة' : ('🪙 ' + ab.price)) + '</div>';
        div.onclick = function () {
          if (has) return;
          if (Save.data.coins < ab.price) { toast('عملات غير كافية'); return; }
          Save.data.coins -= ab.price;
          Save.data.unlockedAbilities.push(ab.id);
          Save.save();
          Sound.pickup();
          renderShop();
        };
        grid.appendChild(div);
      })(ABILITY_META[k]);
    }
  }
}

function renderChars() {
  var grid = $('charsGrid');
  grid.innerHTML = '';
  for (var i = 0; i < CHARS.length; i++) {
    (function (c) {
      var sel = Save.data.char === c.id;
      var div = document.createElement('div');
      div.className = 'card' + (sel ? ' equipped' : '');
      div.innerHTML = '<div class="art-box">' + artSvg(c.art) + '</div><div class="nm">' + c.name + '</div><span class="meta-pill">❤ ' + c.hp + ' • ⚔ ' + c.dmg + '</span><div class="ds">' + c.desc + '</div><div class="pr">' + (sel ? 'مختارة' : 'اختيار') + '</div>';
      div.onclick = function () {
        Save.data.char = c.id;
        Save.save();
        toast('تم اختيار ' + c.name);
        renderChars();
      };
      grid.appendChild(div);
    })(CHARS[i]);
  }
}

function renderAchiev() {
  var mBar = $('marksBar');
  mBar.innerHTML = '';
  for (var key in REWARD_MARKS) {
    var mk = REWARD_MARKS[key];
    var on = !!Save.data.marks[key];
    var chip = document.createElement('div');
    chip.className = 'mark-chip' + (on ? ' active' : '');
    chip.textContent = mk.icon + ' ' + mk.name + ' (' + (on ? 'مفتوحة' : 'مغلقة') + ')';
    mBar.appendChild(chip);
  }

  var cBox = $('codexBox');
  var entries = Object.values(Save.data.codex || {});
  if (entries.length === 0) {
    cBox.innerHTML = '<div class="codex-entry"><strong>أرشيف السكان والقصص والأعداء</strong><span>تُحفظ هنا قصص الجزر والأعداء والغدر عند اكتشافها.</span></div>';
  } else {
    cBox.innerHTML = entries.slice(-6).reverse().map(function (e) {
      return '<div class="codex-entry"><strong>' + e.title + '</strong><span>' + e.body + '</span></div>';
    }).join('');
  }

  var grid = $('achievGrid');
  grid.innerHTML = '';
  for (var i = 0; i < ACHIEVEMENTS.length; i++) {
    var a = ACHIEVEMENTS[i];
    var done = !!Save.data.achievements[a.id];
    var div = document.createElement('div');
    div.className = 'card' + (done ? ' owned' : '');
    div.innerHTML = '<div class="art-box">' + artSvg(done ? 'parry' : 'shield') + '</div><div class="nm">' + a.name + '</div><span class="meta-pill">' + (done ? 'مكتمل (+120 🪙)' : 'قيد التقدم') + '</span><div class="ds">' + a.desc + '</div><div class="pr">' + (done ? 'مفتوح' : 'مغلق') + '</div>';
    grid.appendChild(div);
  }
}

function renderStats() {
  var d = Save.data;
  var marksCount = Object.values(d.marks || {}).filter(Boolean).length;
  var codexCount = Object.keys(d.codex || {}).length;
  var rows = [
    ['اسم الطليعة', d.profile.name || 'طليعة'],
    ['فئة العمر', d.profile.age || 'prime'],
    ['العلامات الخاصة', marksCount + ' / ' + Object.keys(REWARD_MARKS).length],
    ['مدخلات الأرشيف', codexCount + ' سجل'],
    ['حالة الغدر', d.storyMemory.betrayalExposed ? 'مكشوف' : (d.storyMemory.betrayalTriggered ? 'وقع' : 'هادئ')],
    ['أعلى مستوى مفتوح', d.highestStage || 1],
    ['المستوى الحالي', d.currentStage || 1],
    ['أعلى نتيجة', d.bestScore],
    ['أعلى موجة', d.bestWave],
    ['إجمالي القتلات', d.totalKills],
    ['إجمالي الصد', d.totalParries],
    ['عدد الجولات', d.totalGames]
  ];
  $('statsBox').innerHTML = rows.map(function (pair) {
    return '<div class="stat-item"><span>' + pair[0] + '</span><strong>' + pair[1] + '</strong></div>';
  }).join('');
}

var stickZone = $('stickZone');
var stickKnob = $('stickKnob');
var stickPointerId = null;
var dragHudKey = null;
var dragHudOffsetX = 0;
var dragHudOffsetY = 0;

function clearActivePointers() {
  stickPointerId = null;
  dragHudKey = null;
  State.input.joyX = 0;
  State.input.joyY = 0;
  State.input.left = false;
  State.input.right = false;
  State.input.jump = false;
  if (stickKnob) stickKnob.style.transform = 'translate(-50%,-50%)';
}

function selectHudTarget(key) {
  if ($('selHudTarget')) $('selHudTarget').value = key;
  var els = document.querySelectorAll('[data-hud-key]');
  for (var i = 0; i < els.length; i++) {
    els[i].classList.toggle('hud-selected', els[i].getAttribute('data-hud-key') === key);
  }
  var cfg = (Save.data.hudLayout && Save.data.hudLayout[key]) || { scale: 1 };
  if ($('rngHudScale')) $('rngHudScale').value = Math.round((cfg.scale || 1) * 100);
}

function openHudEditor() {
  State.hudEditing = true;
  clearActivePointers();
  document.body.classList.add('hud-editing');
  showOverlay(null);
  if ($('abilitiesBar')) $('abilitiesBar').classList.remove('hidden');
  if ($('touchControls')) $('touchControls').classList.remove('hidden');
  if ($('hudEditorBar')) $('hudEditorBar').classList.remove('hidden');
  applyHudLayout();
  selectHudTarget(($('selHudTarget') && $('selHudTarget').value) || 'btnAtk');
}

function closeHudEditor() {
  State.hudEditing = false;
  clearActivePointers();
  document.body.classList.remove('hud-editing');
  var els = document.querySelectorAll('[data-hud-key]');
  for (var i = 0; i < els.length; i++) {
    els[i].classList.remove('hud-selected');
  }
  if ($('hudEditorBar')) $('hudEditorBar').classList.add('hidden');
  if (!State.running) {
    if ($('abilitiesBar')) $('abilitiesBar').classList.add('hidden');
    if ($('touchControls')) $('touchControls').classList.add('hidden');
    refreshMenu();
    showOverlay('screenMenu');
  }
}

function bindAllButtons() {
  document.addEventListener('pointerdown', function () {
    Sound.ensure();
    if (!Sound.timer) {
      Sound.setMusicMode(State.running ? (State.waveType === 'زعيم' ? 'boss' : 'run') : 'lobby');
    }
  }, { passive: true });

  if ($('btnConfirmIdentity')) {
    $('btnConfirmIdentity').onclick = function () {
      Sound.ensure();
      var rawName = ($('inpPlayerName') ? $('inpPlayerName').value : '').trim();
      Save.data.profile.name = rawName || 'طليعة';
      Save.data.profile.age = $('selPlayerAge') ? $('selPlayerAge').value : 'prime';
      Save.data.settings.lang = $('selObLang') ? $('selObLang').value : 'SOUTH_IRAQI';
      Save.data.onboarded = true;
      Save.save();
      refreshMenu();
      showOverlay('screenMenu');
      Sound.setMusicMode('lobby');
      toast('أهلاً ' + Save.data.profile.name + ' • اختر وجهتك من اللوبي');
    };
  }

  if ($('btnEditIdentity')) {
    $('btnEditIdentity').onclick = function () {
      if ($('inpPlayerName')) $('inpPlayerName').value = Save.data.profile.name || '';
      if ($('selPlayerAge')) $('selPlayerAge').value = Save.data.profile.age || 'prime';
      if ($('selObLang')) $('selObLang').value = Save.data.settings.lang || 'SOUTH_IRAQI';
      showOverlay('screenOnboarding');
    };
  }

  if ($('btnStartPlay')) $('btnStartPlay').onclick = function () { startRun(Save.data.currentStage || 1); };
  if ($('btnOpenIslands')) $('btnOpenIslands').onclick = function () { renderIslandsScreen(); showOverlay('screenIslands'); };
  if ($('btnOpenShop')) $('btnOpenShop').onclick = function () { renderShop(); showOverlay('screenShop'); };
  if ($('btnOpenChars')) $('btnOpenChars').onclick = function () { renderChars(); showOverlay('screenChars'); };
  if ($('btnOpenAchiev')) $('btnOpenAchiev').onclick = function () { evaluateAchievements(); renderAchiev(); showOverlay('screenAchiev'); };
  if ($('btnOpenStats')) $('btnOpenStats').onclick = function () { renderStats(); showOverlay('screenStats'); };
  if ($('btnOpenSettings')) {
    $('btnOpenSettings').onclick = function () {
      applyLanguageToUI();
      if ($('selLang')) $('selLang').value = Save.data.settings.lang || 'SOUTH_IRAQI';
      if ($('rngMusic')) $('rngMusic').value = Save.data.settings.music;
      if ($('rngSfx')) $('rngSfx').value = Save.data.settings.sfx;
      if ($('rngVibe')) $('rngVibe').value = Save.data.settings.vibe;
      showOverlay('screenSettings');
    };
  }

  if ($('btnOpenHudEditor')) $('btnOpenHudEditor').onclick = function () { openHudEditor(); };
  if ($('btnHudReset')) {
    $('btnHudReset').onclick = function () {
      Save.data.hudLayout = {};
      Save.save();
      applyHudLayout();
      selectHudTarget($('selHudTarget').value);
      toast('تمت استعادة التخطيط الافتراضي');
    };
  }
  if ($('btnHudSave')) {
    $('btnHudSave').onclick = function () {
      Save.save();
      closeHudEditor();
      toast('تم حفظ تخطيط أزرار التحكم');
    };
  }
  if ($('selHudTarget')) {
    $('selHudTarget').onchange = function (e) { selectHudTarget(e.target.value); };
  }
  if ($('rngHudScale')) {
    $('rngHudScale').oninput = function (e) {
      var key = $('selHudTarget').value;
      var el = document.querySelector('[data-hud-key="' + key + '"]');
      var rect = el ? el.getBoundingClientRect() : { left: 20, top: 20 };
      var prev = Save.data.hudLayout[key] || { x: rect.left, y: rect.top, scale: 1 };
      Save.data.hudLayout[key] = Object.assign({}, prev, { scale: clamp(+e.target.value / 100, 0.7, 1.45) });
      applyHudLayout();
      Save.save();
    };
  }

  if ($('selLang')) {
    $('selLang').onchange = function (e) {
      Save.data.settings.lang = e.target.value;
      Save.save();
      applyLanguageToUI();
      refreshMenu();
      toast('تم ضبط اللغة');
    };
  }

  var backs = document.querySelectorAll('.back-btn[data-back]');
  for (var i = 0; i < backs.length; i++) {
    backs[i].onclick = function () {
      var target = this.getAttribute('data-back');
      refreshMenu();
      showOverlay(target);
    };
  }

  var tabs = document.querySelectorAll('.tab[data-shop]');
  for (var t = 0; t < tabs.length; t++) {
    tabs[t].onclick = function () {
      var allTabs = document.querySelectorAll('.tab[data-shop]');
      for (var k = 0; k < allTabs.length; k++) allTabs[k].classList.remove('active');
      this.classList.add('active');
      currentShopTab = this.getAttribute('data-shop');
      renderShop();
    };
  }

  if ($('btnDlgContinue')) {
    $('btnDlgContinue').onclick = function () {
      var cb = State.onDialogueDone;
      State.onDialogueDone = null;
      showOverlay(null);
      State.paused = false;
      if (typeof cb === 'function') cb();
    };
  }

  if ($('pauseBtn')) {
    $('pauseBtn').onclick = function () {
      if (!State.running || State.hudEditing) return;
      State.paused = !State.paused;
      clearActivePointers();
      showOverlay(State.paused ? 'screenPause' : null);
    };
  }
  if ($('btnResume')) {
    $('btnResume').onclick = function () {
      State.paused = false;
      showOverlay(null);
    };
  }
  if ($('btnRestartPause')) {
    $('btnRestartPause').onclick = function () {
      showOverlay(null);
      startRun(State.stage);
    };
  }
  if ($('btnExitToMenu')) {
    $('btnExitToMenu').onclick = function () {
      State.running = false;
      State.paused = false;
      clearActivePointers();
      syncBackgroundTheme();
      Sound.setMusicMode('lobby');
      if ($('hud')) $('hud').classList.add('hidden');
      if ($('pauseBtn')) $('pauseBtn').classList.add('hidden');
      if ($('abilitiesBar')) $('abilitiesBar').classList.add('hidden');
      if ($('touchControls')) $('touchControls').classList.add('hidden');
      refreshMenu();
      showOverlay('screenMenu');
    };
  }

  if ($('btnRetryGame')) $('btnRetryGame').onclick = function () { startRun(Save.data.currentStage || 1); };
  if ($('btnOverIslands')) $('btnOverIslands').onclick = function () { renderIslandsScreen(); showOverlay('screenIslands'); };
  if ($('btnOverMenu')) $('btnOverMenu').onclick = function () { refreshMenu(); showOverlay('screenMenu'); };

  if ($('rngMusic')) $('rngMusic').oninput = function (e) { Save.data.settings.music = +e.target.value; Save.save(); };
  if ($('rngSfx')) $('rngSfx').oninput = function (e) { Save.data.settings.sfx = +e.target.value; Save.save(); };
  if ($('rngVibe')) $('rngVibe').oninput = function (e) { Save.data.settings.vibe = +e.target.value; Save.save(); };

  if ($('btnExportSave')) {
    $('btnExportSave').onclick = function () {
      var blob = new Blob([JSON.stringify(Save.data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'nebula_vanguard_save.json';
      a.click();
    };
  }
  if ($('btnImportSave')) {
    $('btnImportSave').onclick = function () {
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.json';
      inp.onchange = function (ev) {
        var f = ev.target.files[0];
        if (!f) return;
        var r = new FileReader();
        r.onload = function () {
          try {
            Save.data = migrateSave(JSON.parse(r.result));
            Save.save();
            applyLanguageToUI();
            applyHudLayout();
            toast('تم استيراد الحفظ');
          } catch (err) { toast('ملف غير صالح'); }
        };
        r.readAsText(f);
      };
      inp.click();
    };
  }
  if ($('btnResetSave')) {
    $('btnResetSave').onclick = function () {
      if (confirm('تصفير كل التقدم؟')) Save.reset();
    };
  }

  if ($('btnAtk')) {
    $('btnAtk').onclick = function (e) {
      if (State.hudEditing) return;
      if (e) e.preventDefault();
      triggerAttack();
    };
  }
  if ($('btnJump')) {
    $('btnJump').onpointerdown = function (e) {
      if (State.hudEditing) return;
      e.preventDefault();
      State.input.jump = true;
      triggerJump();
    };
    $('btnJump').onpointerup = function () { State.input.jump = false; };
    $('btnJump').onpointercancel = function () { State.input.jump = false; };
    $('btnJump').onclick = function (e) {
      if (State.hudEditing) return;
      if (e) e.preventDefault();
      triggerJump();
    };
  }
  if ($('btnDashParry')) {
    $('btnDashParry').onclick = function (e) {
      if (State.hudEditing) return;
      if (e) e.preventDefault();
      triggerDashOrParry();
    };
  }

  for (var aIdx = 0; aIdx < ABILITY_META.length; aIdx++) {
    (function (abId) {
      var abEl = $('ab' + abId.charAt(0).toUpperCase() + abId.slice(1));
      if (abEl) {
        abEl.onclick = function (e) {
          if (State.hudEditing) return;
          if (e) e.preventDefault();
          useAbility(abId);
        };
      }
    })(ABILITY_META[aIdx].id);
  }

  var hudEls = document.querySelectorAll('[data-hud-key]');
  for (var hIdx = 0; hIdx < hudEls.length; hIdx++) {
    (function (el) {
      el.addEventListener('pointerdown', function (e) {
        if (!State.hudEditing) return;
        e.preventDefault();
        e.stopPropagation();
        var key = el.getAttribute('data-hud-key');
        selectHudTarget(key);
        dragHudKey = key;
        var rect = el.getBoundingClientRect();
        dragHudOffsetX = e.clientX - rect.left;
        dragHudOffsetY = e.clientY - rect.top;
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
      });
      el.addEventListener('pointermove', function (e) {
        if (!State.hudEditing || dragHudKey !== el.getAttribute('data-hud-key')) return;
        var cur = Save.data.hudLayout[dragHudKey] || { scale: 1 };
        var scale = clamp(cur.scale || 1, 0.7, 1.45);
        var w = (el.offsetWidth || 60) * scale;
        var h = (el.offsetHeight || 60) * scale;
        var nx = clamp(e.clientX - dragHudOffsetX, 8, Math.max(8, State.width - w - 8));
        var ny = clamp(e.clientY - dragHudOffsetY, 8, Math.max(8, State.height - h - 8));
        Save.data.hudLayout[dragHudKey] = { x: nx, y: ny, scale: scale };
        applyHudLayout();
      });
      el.addEventListener('pointerup', function () {
        if (!State.hudEditing) return;
        dragHudKey = null;
        Save.save();
      });
    })(hudEls[hIdx]);
  }

  if (stickZone) {
    stickZone.addEventListener('pointerdown', function (e) {
      if (State.hudEditing) return;
      e.preventDefault();
      stickPointerId = e.pointerId;
      try { stickZone.setPointerCapture(e.pointerId); } catch (err) {}
      updateStick(e.clientX, e.clientY);
    });
    stickZone.addEventListener('pointermove', function (e) {
      if (State.hudEditing || e.pointerId !== stickPointerId) return;
      updateStick(e.clientX, e.clientY);
    });
    var releaseStick = function (e) {
      if (e.pointerId !== stickPointerId) return;
      stickPointerId = null;
      State.input.joyX = 0;
      State.input.joyY = 0;
      if (stickKnob) stickKnob.style.transform = 'translate(-50%,-50%)';
    };
    stickZone.addEventListener('pointerup', releaseStick);
    stickZone.addEventListener('pointercancel', releaseStick);
  }

  function updateStick(cx, cy) {
    if (!stickZone) return;
    var r = stickZone.getBoundingClientRect();
    var maxR = Math.max(16, r.width * 0.36);
    var dx = cx - (r.left + r.width / 2);
    var dy = cy - (r.top + r.height / 2);
    var d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    if (stickKnob) {
      stickKnob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    }
    State.input.joyX = dx / maxR;
    State.input.joyY = dy / maxR;
  }

  window.addEventListener('keydown', function (e) {
    var k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') State.input.left = true;
    if (k === 'arrowright' || k === 'd') State.input.right = true;
    if (k === 'arrowup' || k === 'w' || k === ' ') { State.input.jump = true; e.preventDefault(); }
    if (k === 'f' || k === 'j') triggerAttack();
    if (k === 'shift' || k === 'k') triggerDashOrParry();
    if (k === '1') useAbility('bomb');
    if (k === '2') useAbility('shield');
    if (k === '3') useAbility('slow');
    if (k === '4') useAbility('bolt');
    if (k === 'escape' || k === 'p') {
      if ($('pauseBtn')) $('pauseBtn').click();
    }
  });
  window.addEventListener('keyup', function (e) {
    var k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') State.input.left = false;
    if (k === 'arrowright' || k === 'd') State.input.right = false;
    if (k === 'arrowup' || k === 'w' || k === ' ') State.input.jump = false;
  });
}

hydrateAbilityIcons();
bindAllButtons();
applyHudLayout();
syncBackgroundTheme();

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
