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
  toast._tm = setTimeout(() => t.classList.remove('show'), 1800);
}

window.onerror = function (message, source, lineno) {
  toast(`خطأ (${lineno || 0}): ${message}`);
  return false;
};

const ISLANDS = [
  { id: 1, name: 'الفجر السديمي', gateStars: 20, bgTop: '#040614', bgMid: '#0c1432', accent: '#38f8ff', platTop: '#38f8ff', platBody: '#132145', bossName: 'حارس المدار', bossColor: '#f43f5e', mentorTip: 'اضغط (صد) لحظة الضربة أو المقذوف لارتدادها، واستخدم (اندفاع) للمناورة!', mentorLine: 'أهلاً بك يا طليعة النبض! سأحمي ظهرك وأريك توقيت الصد والاندفاع.', story: 'استيقظت طليعة النبض في أطراف السديم بعد اضطراب المدارات.' },
  { id: 2, name: 'الجمر البركاني', gateStars: 22, bgTop: '#160508', bgMid: '#3b0d14', accent: '#fb923c', platTop: '#fb923c', platBody: '#2b1216', bossName: 'سيد الصهارة', bossColor: '#ff4d2a', mentorTip: 'راقب مناطق الخطر الأرضية والتفّ خلف المدرّعين.', mentorLine: 'الحرارة هنا مرتفعة؛ تحرّك بين المنصات وتجنّب الدرع الأمامي.', story: 'قلعة بركانية مشتعلة تحرسها وحدات متطورة قبل سيد الصهارة.' },
  { id: 3, name: 'الصقيع الكريستالي', gateStars: 24, bgTop: '#051124', bgMid: '#0e294b', accent: '#7dd3fc', platTop: '#bae6fd', platBody: '#133156', bossName: 'عملاق البلور', bossColor: '#38bdf8', mentorTip: 'احتمِ بالحاجز المؤقت وارتدّ مقذوفات القنّاص بالصد.', mentorLine: 'القنّاص يراقب الخطوط المفتوحة؛ استخدم السواتر أو المنصات.', story: 'جزر متجمدة تحفظ بلورات طاقة يقودها عملاق البلور.' },
  { id: 4, name: 'العاصفة الرعدية', gateStars: 25, bgTop: '#0c0724', bgMid: '#21134d', accent: '#fde047', platTop: '#fde047', platBody: '#1d163d', bossName: 'ملك الصواعق', bossColor: '#facc15', mentorTip: 'تخلّص من الداعم أولاً أو قاطع الهجمات أثناء التحضير.', mentorLine: 'الداعم يقوّي الصفوف؛ قرّر أولويتك بسرعة.', story: 'موجات متلاحقة تسبق المواجهة مع ملك الصواعق.' },
  { id: 5, name: 'الظلال المعمارية', gateStars: 26, bgTop: '#090617', bgMid: '#1d1138', accent: '#c084fc', platTop: '#c084fc', platBody: '#19112e', bossName: 'شبح الظل', bossColor: '#a855f7', mentorTip: 'المنصة المتحركة والمنصات العلوية تمنحك زاوية هجوم آمنة.', mentorLine: 'الظلال تختبر قراءتك للزوايا؛ استغل ارتفاعك.', story: 'أطلال معمارية قديمة تقودها إرادة شبح الظل.' },
  { id: 6, name: 'الرمال الذهبية', gateStars: 27, bgTop: '#191004', bgMid: '#3d270a', accent: '#fbbf24', platTop: '#fbbf24', platBody: '#2e1f0c', bossName: 'حامي الكثبان', bossColor: '#f59e0b', mentorTip: 'فجّر خلايا الطاقة عند تجمع الأعداء.', mentorLine: 'التجمعات فرصة مثالية لانتقال الصاعقة وتفجير الخلايا.', story: 'عواصف ذهبية كثيفة قبل تحدي حامي الكثبان.' },
  { id: 7, name: 'النواة المغناطيسية', gateStars: 28, bgTop: '#041226', bgMid: '#0b2a54', accent: '#22d3ee', platTop: '#22d3ee', platBody: '#102847', bossName: 'قلب النواة', bossColor: '#06b6d4', mentorTip: 'الضربات ضد الأعداء المترنحين تمنح ضرراً مضاعفاً.', mentorLine: 'اضرب بدقة عندما يهدأ العدو أو ينكشف.', story: 'مراكز الطاقة النابضة قبل مواجهة قلب النواة.' },
  { id: 8, name: 'الشفق القرمزي', gateStars: 28, bgTop: '#1a040e', bgMid: '#420b23', accent: '#fb7185', platTop: '#fb7185', platBody: '#2e0b1b', bossName: 'نصل الشفق', bossColor: '#f43f5e', mentorTip: 'راقب تحوّل الزعيم في المرحلة الثانية.', mentorLine: 'اقرأ التحذير ولا تتسرع في الاندفاع.', story: 'أفق قرمزي حاد يختبر استجابتك أمام نصل الشفق.' },
  { id: 9, name: 'الفراغ الكوني', gateStars: 29, bgTop: '#050412', bgMid: '#150d36', accent: '#e879f9', platTop: '#e879f9', platBody: '#161030', bossName: 'سيد الفراغ', bossColor: '#d946ef', mentorTip: 'ادمج القفز والاندفاع والصد والقدرات معاً.', mentorLine: 'كل قرار محسوب يقرّبنا من الحقيقة.', story: 'جزر معلّقة في فراغ سحيق خلف سيد الفراغ.' },
  { id: 10, name: 'القمة السيادية', gateStars: 30, bgTop: '#140f04', bgMid: '#332409', accent: '#fde047', platTop: '#fde047', platBody: '#261d0b', bossName: 'إمبراطور السديم', bossColor: '#facc15', mentorTip: 'أظهر كل ما أتقنته في رحلتك!', mentorLine: 'هذه هي القمة السيادية؛ قاتل بقلب واحد!', story: 'المواجهة النهائية أمام إمبراطور السديم.' }
];

const CHARS = [
  { id: 'vanguard', name: 'طليعة النبض', color: '#22f6ff', accent: '#c084fc', hp: 110, spd: 340, dmg: 24, desc: 'متوازن مع صد مرن وسرعة ثابتة' },
  { id: 'striker', name: 'صياد الشفق', color: '#ff5cf4', accent: '#fde047', hp: 95, spd: 405, dmg: 28, desc: 'اندفاع خاطف وهجوم مرتفع' },
  { id: 'warden', name: 'حارس المدار', color: '#4ade80', accent: '#22f6ff', hp: 155, spd: 305, dmg: 22, desc: 'درع عالٍ وقدرة تحمل كبيرة' }
];

const WEAPONS = [
  { id: 'blaster', name: 'نبض الفجر', price: 0, gems: 0, rate: 0.22, count: 1, spread: 0, speed: 720, desc: 'إصابة دقيقة ومكافأة قوية ضد المترنحين' },
  { id: 'shotgun', name: 'مشتت النجوم', price: 280, gems: 1, rate: 0.38, count: 3, spread: 0.16, speed: 650, desc: '3 طلقات متفرعة مع دفع قوي' },
  { id: 'laser', name: 'شعاع الفوتون', price: 520, gems: 2, rate: 0.25, count: 1, spread: 0, speed: 960, desc: 'يخترق الصفوف ويضعف الدروع' },
  { id: 'meteor', name: 'قوس النيزك', price: 680, gems: 2, rate: 0.44, count: 1, spread: 0, speed: 610, desc: 'نيزك بموجة صدمية تكسر الدروع' },
  { id: 'volt', name: 'موزّع الصواعق', price: 760, gems: 3, rate: 0.2, count: 2, spread: 0.08, speed: 860, desc: 'شحنات كهربائية تقفز بين الأعداء' }
];

const ABILITY_META = [
  { id: 'bomb', name: 'قنبلة نبضية', sym: '💣', price: 0, cd: 8, cost: 25, desc: 'تضر وتقاطع وتدفع الأعداء القريبين (25 طاقة)' },
  { id: 'shield', name: 'درع طاقة', sym: '🛡', price: 250, cd: 12, cost: 20, desc: 'حماية مؤقتة لـ 4.5 ثانية (20 طاقة)' },
  { id: 'slow', name: 'إبطاء الزمن', sym: '⏳', price: 350, cd: 10, cost: 20, desc: 'يبطئ الأعداء والمقذوفات لـ 3 ثوانٍ (20 طاقة)' },
  { id: 'bolt', name: 'صاعقة سلسلة', sym: '⚡', price: 450, cd: 6, cost: 15, desc: 'صواعق متتابعة على حتى 5 أعداء (15 طاقة)' }
];

const UPGRADES_META = [
  { id: 'hp', name: 'درع الهيكل', sym: '❤', price: 140, max: 6, desc: '+20 صحة قصوى' },
  { id: 'dmg', name: 'مضاعف النواة', sym: '⚔', price: 170, max: 6, desc: '+6 ضرر أساسي' },
  { id: 'spd', name: 'محرك الدفع', sym: '🏃', price: 150, max: 6, desc: '+25 سرعة حركة' },
  { id: 'parry', name: 'مكثف الصد', sym: '🛡', price: 190, max: 5, desc: '+25% ضرر ارتداد الصد ونافذة أوسع' }
];

const ACHIEVEMENTS = [
  { id: 'k10', name: 'أول اشتباك', desc: 'اهزم 10 أعداء', fn: d => d.totalKills >= 10 },
  { id: 'k50', name: 'كاسح المدار', desc: 'اهزم 50 عدواً', fn: d => d.totalKills >= 50 },
  { id: 'p5', name: 'سيد الارتداد', desc: 'نفّذ 5 عمليات صد موقوتة', fn: d => d.totalParries >= 5 },
  { id: 'l10', name: 'قاهر الجزر', desc: 'افتح المستوى 10 أو أعلى', fn: d => d.unlockedLevel >= 10 },
  { id: 's2000', name: 'نجم الطليعة', desc: 'اجمع 2000 نقطة', fn: d => d.bestScore >= 2000 }
];

const DEFAULT_SAVE = {
  coins: 120,
  gems: 2,
  bestScore: 0,
  bestWave: 1,
  totalKills: 0,
  totalParries: 0,
  totalGames: 0,
  unlockedLevel: 1,
  levelStars: {},
  char: 'vanguard',
  weapon: 'blaster',
  ownedWeapons: ['blaster'],
  unlockedAbilities: ['bomb', 'shield', 'slow', 'bolt'],
  upgrades: { hp: 0, dmg: 0, spd: 0, parry: 0 },
  achievements: {},
  settings: { music: 45, sfx: 75, vibe: 45, padSwapped: false, padScale: 100, padAlpha: 92, hitFlash: true }
};

function sanitizeSave(raw) {
  const s = (raw && typeof raw === 'object') ? raw : {};
  const n = (v, fb, min, max) => {
    const x = Number(v);
    return Number.isFinite(x) ? clamp(x, min, max) : fb;
  };
  const validChars = CHARS.map(c => c.id);
  const validWeapons = WEAPONS.map(w => w.id);
  const char = validChars.includes(s.char) ? s.char : 'vanguard';
  const ownedWeapons = Array.isArray(s.ownedWeapons)
    ? Array.from(new Set(s.ownedWeapons.filter(id => validWeapons.includes(id))))
    : ['blaster'];
  if (!ownedWeapons.includes('blaster')) ownedWeapons.unshift('blaster');
  const weapon = validWeapons.includes(s.weapon) && ownedWeapons.includes(s.weapon) ? s.weapon : ownedWeapons[0];

  return {
    coins: Math.floor(n(s.coins, 120, 0, 999999)),
    gems: Math.floor(n(s.gems, 2, 0, 99999)),
    bestScore: Math.floor(n(s.bestScore, 0, 0, 99999999)),
    bestWave: Math.floor(n(s.bestWave, 1, 1, 100)),
    totalKills: Math.floor(n(s.totalKills, 0, 0, 9999999)),
    totalParries: Math.floor(n(s.totalParries, 0, 0, 9999999)),
    totalGames: Math.floor(n(s.totalGames, 0, 0, 9999999)),
    unlockedLevel: Math.floor(n(s.unlockedLevel, 1, 1, 100)),
    levelStars: (s.levelStars && typeof s.levelStars === 'object') ? { ...s.levelStars } : {},
    char,
    weapon,
    ownedWeapons,
    unlockedAbilities: ['bomb', 'shield', 'slow', 'bolt'],
    upgrades: {
      hp: Math.floor(n(s.upgrades && s.upgrades.hp, 0, 0, 6)),
      dmg: Math.floor(n(s.upgrades && s.upgrades.dmg, 0, 0, 6)),
      spd: Math.floor(n(s.upgrades && s.upgrades.spd, 0, 0, 6)),
      parry: Math.floor(n(s.upgrades && s.upgrades.parry, 0, 0, 5))
    },
    achievements: (s.achievements && typeof s.achievements === 'object') ? { ...s.achievements } : {},
    settings: {
      music: n(s.settings && s.settings.music, 45, 0, 100),
      sfx: n(s.settings && s.settings.sfx, 75, 0, 100),
      vibe: n(s.settings && s.settings.vibe, 45, 0, 100),
      padSwapped: Boolean(s.settings && s.settings.padSwapped),
      padScale: n(s.settings && s.settings.padScale, 100, 80, 125),
      padAlpha: n(s.settings && s.settings.padAlpha, 92, 45, 100),
      hitFlash: s.settings && typeof s.settings.hitFlash === 'boolean' ? s.settings.hitFlash : true
    }
  };
}

const Save = {
  data: sanitizeSave(DEFAULT_SAVE),
  load() {
    try {
      const raw = localStorage.getItem('nebula_vanguard_save_v7');
      if (raw) this.data = sanitizeSave(JSON.parse(raw));
    } catch (_) {
      this.data = sanitizeSave(DEFAULT_SAVE);
    }
  },
  save() {
    try { localStorage.setItem('nebula_vanguard_save_v7', JSON.stringify(this.data)); } catch (_) {}
  },
  reset() {
    try { localStorage.removeItem('nebula_vanguard_save_v7'); } catch (_) {}
    this.data = sanitizeSave(DEFAULT_SAVE);
    this.save();
    refreshMenu();
    toast('تم تصفير الحفظ');
  }
};
Save.load();

const Sound = {
  ctx: null, musicTimer: null, step: 0,
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },
  play(freq, dur, type = 'triangle', gainPeak = 0.08, slideTo = null, channel = 'sfx') {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const vol = channel === 'music' ? Save.data.settings.music / 100 * 0.25 : Save.data.settings.sfx / 100 * 0.45;
    if (vol <= 0.005) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(gainPeak * vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  },
  startMusic() {
    this.stopMusic();
    const notes = [293.66, 349.23, 440, 523.25, 440, 392, 349.23, 329.63];
    this.musicTimer = setInterval(() => {
      if (!State.running || State.paused) return;
      this.play(notes[this.step % notes.length], 0.2, 'triangle', 0.06, null, 'music');
      this.step++;
    }, 260);
  },
  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
};

function getIslandByLevel(lv) {
  return ISLANDS[clamp(Math.floor((lv - 1) / 10), 0, ISLANDS.length - 1)];
}

function getIslandStars(islId) {
  const startLv = (islId - 1) * 10 + 1;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += (Save.data.levelStars[startLv + i] || 0);
  return sum;
}

function isLevelUnlocked(lv) {
  if (lv <= 1) return true;
  if (lv - 1 > Save.data.unlockedLevel) return false;
  if (lv % 10 === 0) {
    const isl = getIslandByLevel(lv);
    return getIslandStars(isl.id) >= isl.gateStars;
  }
  return true;
}

const State = {
  running: false, paused: false, stageCleared: false,
  width: 360, height: 640, zoom: 1.38, worldW: 1600, worldH: 900,
  time: 0, hitstop: 0, slowTimer: 0, shake: 0, damageFlash: 0,
  camX: 0, camY: 0, levelStage: 1, stageKills: 0, stageTarget: 5, bossSpawned: false,
  score: 0, runCoins: 0, runGems: 0, kills: 0, xp: 0, xpNeed: 60, level: 1,
  combo: 1, comboTimer: 0, spawnTimer: 0.25, hazardTimer: 2.5, mentorTimer: 4,
  player: null, mentor: null, platforms: [], enemies: [], projectiles: [],
  particles: [], shockwaves: [], pickups: [], popups: [], hazards: [],
  cd: { bomb: 0, shield: 0, slow: 0, bolt: 0 }, shieldTimer: 0,
  input: { left: false, right: false, jump: false, joyX: 0, joyY: 0 },
  stars: []
};

let selectedWorldsIsland = 1;
let pendingStoryAction = null;
let currentShopTab = 'upgrades';

State.stars = Array.from({ length: 65 }, (_, i) => ({
  x: ((i * 173) % 1000) / 1000,
  y: ((i * 251) % 1000) / 1000,
  r: 1.2 + (i % 3) * 0.8,
  a: 0.3 + (i % 4) * 0.16
}));

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  State.width = Math.max(1, Math.floor(rect.width));
  State.height = Math.max(1, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(State.width * dpr);
  canvas.height = Math.floor(State.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function showOverlay(id) {
  document.querySelectorAll('.overlay').forEach(s => s.classList.add('hidden'));
  if (id && $(id)) $(id).classList.remove('hidden');
}

function refreshMenu() {
  $('menuCoins').textContent = Save.data.coins;
  $('menuGems').textContent = Save.data.gems;
  $('menuBest').textContent = Save.data.bestScore;
  $('menuNextLv').textContent = Save.data.unlockedLevel;
}

function applyTouchPadLayout() {
  const s = Save.data.settings;
  $('actionPad').classList.toggle('swapped', !!s.padSwapped);
  $('touchControls').style.transform = `scale(${(s.padScale || 100) / 100})`;
  $('touchControls').style.opacity = `${(s.padAlpha || 92) / 100}`;
}

function hydrateAbilities() {
  for (const ab of ABILITY_META) {
    const btn = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
    if (btn) {
      const ic = btn.querySelector('.ab-icon');
      if (ic) ic.textContent = ab.sym;
    }
  }
}

function addPopup(x, y, text, color = '#38f8ff') {
  State.popups.push({ x, y, text, color, life: 0.75 });
}
function addShockwave(x, y, maxR, color) {
  State.shockwaves.push({ x, y, r: 8, maxR, color, life: 0.25, maxLife: 0.25 });
}
function spawnParticles(x, y, color, count = 10, speed = 200) {
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2);
    const sp = rand(40, speed);
    State.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: rand(3, 6), color, life: 0.45, maxLife: 0.45 });
  }
}

function createPlayer() {
  const ch = CHARS.find(c => c.id === Save.data.char) || CHARS[0];
  const u = Save.data.upgrades;
  const maxHp = ch.hp + u.hp * 20;
  return {
    id: ch.id, x: State.worldW * 0.4, y: State.worldH - 130, vx: 0, vy: 0, r: 22, facing: 1,
    onGround: false, jumpsLeft: 2, maxHp, hp: maxHp, energy: 100,
    baseDmg: ch.dmg + u.dmg * 6, dmgMult: 1, fireRateMult: 1, extraShots: 0,
    spd: ch.spd + u.spd * 25, slashCd: 0, shootCd: 0, dashCd: 0, dashTimer: 0,
    parryCd: 0, parryWindow: 0, invuln: 0, slashRadius: 76, color: ch.color, accent: ch.accent
  };
}

function buildArena() {
  const gY = State.worldH - 80;
  State.platforms = [
    { x: 0, y: gY, w: State.worldW, h: 80, main: true },
    { x: 250, y: gY - 120, w: 250, h: 18, main: false },
    { x: 640, y: gY - 210, w: 280, h: 18, main: false, moving: true, baseX: 640, ampX: 65, phase: 0 },
    { x: 1060, y: gY - 130, w: 250, h: 18, main: false }
  ];
}

function spawnEnemy(forceBoss = false) {
  const p = State.player;
  if (!p || State.stageCleared) return;
  const isl = getIslandByLevel(State.levelStage);
  const side = Math.random() < 0.5 ? -1 : 1;
  const isBoss = forceBoss || (State.levelStage % 10 === 0 && !State.bossSpawned);
  const kind = isBoss ? 'boss' : (Math.random() < 0.35 ? 'shooter' : (Math.random() < 0.65 ? 'rusher' : 'tank'));
  if (isBoss) State.bossSpawned = true;
  const scale = 1 + (State.levelStage - 1) * 0.08;
  const hp = (isBoss ? 280 : kind === 'tank' ? 75 : 44) * scale;
  State.enemies.push({
    kind, x: clamp(p.x + side * rand(180, 320), 90, State.worldW - 90), y: State.worldH - 130,
    vx: 0, vy: 0, r: isBoss ? 36 : kind === 'tank' ? 23 : 20,
    hp, maxHp: hp, spd: isBoss ? 165 : kind === 'tank' ? 115 : 225, dmg: isBoss ? 20 : 12,
    color: isBoss ? isl.bossColor : kind === 'shooter' ? '#e879f9' : kind === 'tank' ? '#60a5fa' : isl.accent,
    state: 'chase', stateTimer: 0, staggerTimer: 0, openPunishTimer: 0, hitFlash: 0, onGround: false
  });
}

function damageEnemy(e, amount, knockX, crit = false) {
  e.hp -= amount;
  e.hitFlash = 0.12;
  e.vx = lerp(e.vx, knockX, 0.7);
  addPopup(e.x, e.y - e.r - 20, `${crit ? '⚡' : ''}${Math.round(amount)}`, crit ? '#4ade80' : '#fde047');
  spawnParticles(e.x, e.y, e.color, 7, 180);
  if (e.hp <= 0) {
    const idx = State.enemies.indexOf(e);
    if (idx !== -1) State.enemies.splice(idx, 1);
    State.kills++;
    State.stageKills++;
    State.combo = Math.min(12, State.combo + 1);
    State.comboTimer = 3.2;
    State.score += (e.kind === 'boss' ? 500 : 95) * State.combo;
    State.runCoins += e.kind === 'boss' ? 40 : 8;
    if (e.kind === 'boss' || Math.random() < 0.08) State.runGems++;
    addShockwave(e.x, e.y, e.kind === 'boss' ? 105 : 50, e.color);
    Sound.play(110, 0.22, 'sawtooth', 0.18, 40);
    if ((State.levelStage % 10 === 0 && State.bossSpawned && !State.enemies.some(x => x.kind === 'boss')) ||
        (State.levelStage % 10 !== 0 && State.stageKills >= State.stageTarget)) {
      finishStage(true);
    }
  }
}

function damagePlayer(dmg) {
  const p = State.player;
  if (!p || p.invuln > 0 || State.shieldTimer > 0 || State.stageCleared) return;
  p.hp = Math.max(0, p.hp - dmg);
  p.invuln = 0.45;
  State.damageFlash = 0.22;
  State.combo = 1;
  State.shake = 10;
  Sound.play(170, 0.14, 'square', 0.16, 65);
  if (p.hp <= 0) finishStage(false);
}

function triggerAttack() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;
  if (p.slashCd <= 0) {
    p.slashCd = 0.25;
    Sound.play(460, 0.08, 'triangle', 0.12, 180);
    for (const e of [...State.enemies]) {
      const dx = e.x - p.x;
      if (Math.hypot(dx, e.y - p.y) <= p.slashRadius + e.r && dx * p.facing >= -16) {
        damageEnemy(e, p.baseDmg * p.dmgMult, p.facing * 240, (e.openPunishTimer || 0) > 0);
        p.energy = Math.min(100, p.energy + 10);
      }
    }
  }
  const w = WEAPONS.find(x => x.id === Save.data.weapon) || WEAPONS[0];
  if (p.shootCd <= 0) {
    p.shootCd = Math.max(0.08, w.rate * p.fireRateMult);
    Sound.play(780, 0.08, 'sawtooth', 0.11, 260);
    const total = w.count + p.extraShots;
    const baseAng = p.facing > 0 ? 0 : Math.PI;
    for (let i = 0; i < total; i++) {
      const off = total === 1 ? 0 : (i - (total - 1) / 2) * 0.14;
      const ang = baseAng + off;
      State.projectiles.push({
        x: p.x + p.facing * 28, y: p.y - 4,
        vx: Math.cos(ang) * w.speed, vy: Math.sin(ang) * w.speed,
        r: 7, dmg: p.baseDmg * 0.85 * p.dmgMult, fromEnemy: false, color: p.color, life: 1.3
      });
    }
  }
}

function triggerJump() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;
  if (p.onGround || p.jumpsLeft > 0) {
    p.vy = -650;
    p.onGround = false;
    p.jumpsLeft = Math.max(0, p.jumpsLeft - 1);
    Sound.play(380, 0.08, 'sine', 0.1, 600);
  }
}

function triggerParry() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared || p.parryCd > 0) return;
  p.parryCd = 0.5;
  p.parryWindow = 0.28;
  addShockwave(p.x + p.facing * 16, p.y, 48, '#4ade80');
  Sound.play(980, 0.12, 'sine', 0.16, 1480);
  for (const e of [...State.enemies]) {
    if (Math.hypot(e.x - p.x, e.y - p.y) <= 95 + e.r) {
      e.state = 'staggered';
      e.staggerTimer = 1.3;
      e.openPunishTimer = 1.5;
      Save.data.totalParries++;
      State.score += 120 * State.combo;
      p.energy = Math.min(100, p.energy + 25);
      damageEnemy(e, p.baseDmg * 1.4, (e.x >= p.x ? 1 : -1) * 240, true);
    }
  }
}

function triggerDash() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared || p.dashCd > 0) return;
  p.dashCd = 0.7;
  p.dashTimer = 0.16;
  p.invuln = Math.max(p.invuln, 0.2);
  p.vx = p.facing * p.spd * 2.6;
  addShockwave(p.x, p.y, 44, p.color);
  Sound.play(520, 0.09, 'sine', 0.12, 860);
}

function useAbility(id) {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;
  const meta = ABILITY_META.find(a => a.id === id);
  if (!meta) return;
  if (State.cd[id] > 0) { toast(`${meta.name} قيد الانتظار`); return; }
  if (p.energy < meta.cost) { toast(`تحتاج ${meta.cost}⚡ طاقة`); return; }
  p.energy -= meta.cost;
  if (id === 'bomb') {
    State.cd.bomb = 8;
    State.shake = 16;
    addShockwave(p.x, p.y, 180, '#fbbf24');
    Sound.play(115, 0.25, 'sawtooth', 0.2, 35);
    for (const e of [...State.enemies]) {
      if (Math.hypot(e.x - p.x, e.y - p.y) <= 260) damageEnemy(e, p.baseDmg * 2, (e.x >= p.x ? 1 : -1) * 280, true);
    }
  } else if (id === 'shield') {
    State.cd.shield = 12;
    State.shieldTimer = 4.5;
    toast('درع الطاقة نشط');
  } else if (id === 'slow') {
    State.cd.slow = 10;
    State.slowTimer = 3.0;
    toast('إبطاء الزمن نشط');
  } else if (id === 'bolt') {
    State.cd.bolt = 6;
    Sound.play(1500, 0.12, 'square', 0.12, 420);
    for (const e of State.enemies.slice(0, 5)) damageEnemy(e, p.baseDmg * 1.6, 0, true);
  }
}

function stepSim(dt) {
  const p = State.player;
  if (!p || State.stageCleared) return;
  State.time += dt;
  State.damageFlash = Math.max(0, State.damageFlash - dt);
  if (State.mentorTimer > 0) {
    State.mentorTimer -= dt;
    if (State.mentorTimer <= 0) $('mentorBanner').classList.add('hidden');
  }
  if (State.comboTimer > 0) {
    State.comboTimer -= dt;
    if (State.comboTimer <= 0) State.combo = 1;
  }

  for (const pl of State.platforms) {
    if (pl.moving) {
      const nx = pl.baseX + Math.sin(State.time * 1.4 + pl.phase) * pl.ampX;
      pl.dx = nx - pl.x;
      pl.x = nx;
    } else pl.dx = 0;
  }

  for (const k of Object.keys(State.cd)) if (State.cd[k] > 0) State.cd[k] = Math.max(0, State.cd[k] - dt);
  if (State.shieldTimer > 0) State.shieldTimer = Math.max(0, State.shieldTimer - dt);
  if (State.slowTimer > 0) State.slowTimer = Math.max(0, State.slowTimer - dt);

  p.energy = Math.min(100, p.energy + dt * 5);
  p.slashCd = Math.max(0, p.slashCd - dt);
  p.shootCd = Math.max(0, p.shootCd - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.parryCd = Math.max(0, p.parryCd - dt);
  p.parryWindow = Math.max(0, p.parryWindow - dt);
  p.invuln = Math.max(0, p.invuln - dt);

  let moveX = State.input.joyX;
  if (State.input.left) moveX -= 1;
  if (State.input.right) moveX += 1;
  moveX = clamp(moveX, -1, 1);

  if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
  else {
    if (Math.abs(moveX) > 0.1) {
      p.facing = moveX > 0 ? 1 : -1;
      p.vx = lerp(p.vx, moveX * p.spd, Math.min(1, dt * 16));
    } else p.vx = lerp(p.vx, 0, Math.min(1, dt * 14));
    p.vy += 1750 * dt;
  }

  const prevY = p.y;
  p.x = clamp(p.x + p.vx * dt, p.r + 16, State.worldW - p.r - 16);
  p.y += p.vy * dt;
  p.onGround = false;
  for (const pl of State.platforms) {
    const wx = p.x + p.r * 0.6 > pl.x && p.x - p.r * 0.6 < pl.x + pl.w;
    if (wx && p.vy >= 0 && prevY + p.r <= pl.y + 10 && p.y + p.r >= pl.y) {
      p.y = pl.y - p.r;
      p.vy = 0;
      p.onGround = true;
      p.jumpsLeft = 2;
      if (pl.dx) p.x = clamp(p.x + pl.dx, p.r + 16, State.worldW - p.r - 16);
    }
  }

  const eDt = State.slowTimer > 0 ? dt * 0.42 : dt;
  if (State.levelStage % 10 === 0 && !State.bossSpawned) spawnEnemy(true);
  else {
    State.spawnTimer -= eDt;
    if (State.spawnTimer <= 0 && State.enemies.length < 5) {
      spawnEnemy(false);
      State.spawnTimer = 1.0;
    }
  }

  for (const e of [...State.enemies]) {
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.openPunishTimer = Math.max(0, (e.openPunishTimer || 0) - eDt);
    const dx = p.x - e.x;
    if (e.state === 'staggered') {
      e.staggerTimer -= eDt;
      e.vx = lerp(e.vx, 0, Math.min(1, eDt * 7));
      if (e.staggerTimer <= 0) e.state = 'chase';
    } else {
      e.stateTimer += eDt;
      const dir = dx >= 0 ? 1 : -1;
      e.vx = lerp(e.vx, dir * e.spd, Math.min(1, eDt * 8));
      if (e.kind === 'shooter' && Math.abs(dx) < 460 && e.stateTimer > 1.5) {
        e.stateTimer = 0;
        const ang = Math.atan2(p.y - e.y, p.x - e.x);
        State.projectiles.push({
          x: e.x + Math.cos(ang) * (e.r + 8), y: e.y + Math.sin(ang) * (e.r + 8),
          vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320,
          r: 6.5, dmg: e.dmg, fromEnemy: true, color: '#f472b6', life: 2.5
        });
      }
    }
    const ePrevY = e.y;
    e.vy += 1650 * eDt;
    e.x = clamp(e.x + e.vx * eDt, e.r + 16, State.worldW - e.r - 16);
    e.y += e.vy * eDt;
    for (const pl of State.platforms) {
      const wx = e.x + e.r * 0.5 > pl.x && e.x - e.r * 0.5 < pl.x + pl.w;
      if (wx && e.vy >= 0 && ePrevY + e.r <= pl.y + 10 && e.y + e.r >= pl.y) {
        e.y = pl.y - e.r;
        e.vy = 0;
        e.onGround = true;
      }
    }
    if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) damagePlayer(e.dmg);
  }

  State.projectiles = State.projectiles.filter(pr => {
    const m = pr.fromEnemy && State.slowTimer > 0 ? 0.42 : 1;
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
      for (const e of [...State.enemies]) {
        if (Math.hypot(pr.x - e.x, pr.y - e.y) < pr.r + e.r) {
          damageEnemy(e, pr.dmg, (pr.vx >= 0 ? 1 : -1) * 140);
          return false;
        }
      }
    }
    return true;
  });

  State.particles = State.particles.filter(pt => {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 300 * dt; pt.life -= dt;
    return pt.life > 0;
  });
  State.shockwaves = State.shockwaves.filter(sw => {
    sw.r = lerp(sw.r, sw.maxR, Math.min(1, dt * 14)); sw.life -= dt;
    return sw.life > 0;
  });
  State.popups = State.popups.filter(pop => {
    pop.y -= 36 * dt; pop.life -= dt;
    return pop.life > 0;
  });

  const viewW = State.width / State.zoom;
  const viewH = State.height / State.zoom;
  State.camX = lerp(State.camX, clamp(p.x - viewW * 0.45, 0, Math.max(0, State.worldW - viewW)), Math.min(1, dt * 9));
  State.camY = lerp(State.camY, clamp(p.y - viewH * 0.65, 0, Math.max(0, State.worldH - viewH)), Math.min(1, dt * 8.5));
  State.shake = Math.max(0, State.shake - dt * 35);

  const isl = getIslandByLevel(State.levelStage);
  $('hpVal').textContent = Math.ceil(p.hp);
  $('maxHpVal').textContent = p.maxHp;
  $('energyVal').textContent = Math.round(p.energy);
  $('hpBar').style.width = `${(p.hp / p.maxHp) * 100}%`;
  $('energyBar').style.width = `${clamp(p.energy, 0, 100)}%`;
  $('stageHudTitle').textContent = `المستوى ${State.levelStage}/100`;
  $('stageHudSub').textContent = State.levelStage % 10 === 0 ? `زعيم: ${isl.bossName}` : `${isl.name} • ${Math.min(State.stageKills, State.stageTarget)}/${State.stageTarget}`;
  $('comboVal').textContent = `x${State.combo}`;
  $('scoreVal').textContent = State.score;
  $('coinVal').textContent = Save.data.coins + State.runCoins;
  $('gemVal').textContent = Save.data.gems + State.runGems;

  for (const ab of ABILITY_META) {
    const btn = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
    if (btn) {
      const cdEl = btn.querySelector('.cd');
      if (cdEl) cdEl.style.transform = `scaleY(${clamp(State.cd[ab.id] / ab.cd, 0, 1)})`;
      btn.classList.toggle('low-en', p.energy < ab.cost);
    }
  }
}

function renderFrame() {
  const isl = getIslandByLevel(State.running ? State.levelStage : Save.data.unlockedLevel);
  const bg = ctx.createLinearGradient(0, 0, 0, State.height);
  bg.addColorStop(0, isl.bgTop);
  bg.addColorStop(1, isl.bgMid);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, State.width, State.height);

  for (const s of State.stars) {
    ctx.fillStyle = `rgba(215,242,255,${s.a})`;
    ctx.beginPath();
    ctx.arc(s.x * State.width, s.y * State.height, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  const shX = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  const shY = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  ctx.scale(State.zoom, State.zoom);
  ctx.translate(-State.camX + shX, -State.camY + shY);

  for (const pl of State.platforms) {
    ctx.fillStyle = isl.platBody;
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = pl.moving ? '#fde047' : isl.platTop;
    ctx.fillRect(pl.x, pl.y, pl.w, 4);
  }

  for (const e of State.enemies) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
    ctx.beginPath();
    ctx.arc(0, 0, e.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(-e.r, -e.r - 14, e.r * 2, 5);
    ctx.fillStyle = '#ff4d6d';
    ctx.fillRect(-e.r, -e.r - 14, e.r * 2 * clamp(e.hp / e.maxHp, 0, 1), 5);
    ctx.restore();
  }

  if (State.player) {
    const p = State.player;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(p.facing * 8, -5, 10, 4);
    ctx.restore();
  }

  for (const pr of State.projectiles) {
    ctx.fillStyle = pr.color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const sw of State.shockwaves) {
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (const pt of State.particles) {
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
  }

  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  for (const pop of State.popups) {
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }

  ctx.restore();
  if (State.damageFlash > 0) {
    ctx.fillStyle = `rgba(244,63,94,${clamp(State.damageFlash, 0, 0.35)})`;
    ctx.fillRect(0, 0, State.width, State.height);
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  if (!State.running) State.time += dt;
  else if (!State.paused && !State.stageCleared) stepSim(dt);
  renderFrame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function beginStage(lv) {
  Sound.ensure();
  hydrateAbilities();
  applyTouchPadLayout();
  State.levelStage = clamp(lv, 1, 100);
  State.stageCleared = false;
  buildArena();
  State.player = createPlayer();
  State.enemies = [];
  State.projectiles = [];
  State.particles = [];
  State.shockwaves = [];
  State.popups = [];
  State.stageKills = 0;
  State.stageTarget = 5 + ((State.levelStage - 1) % 10);
  State.bossSpawned = false;
  State.score = 0;
  State.runCoins = 0;
  State.runGems = 0;
  State.kills = 0;
  State.combo = 1;
  State.comboTimer = 0;
  State.spawnTimer = 0.2;
  State.cd = { bomb: 0, shield: 0, slow: 0, bolt: 0 };
  State.running = true;
  State.paused = false;

  Save.data.totalGames++;
  Save.save();

  showOverlay(null);
  $('hud').classList.remove('hidden');
  $('pauseBtn').classList.remove('hidden');
  $('abilitiesBar').classList.remove('hidden');
  $('touchControls').classList.remove('hidden');
  $('mentorBanner').classList.remove('hidden');
  $('mentorText').textContent = getIslandByLevel(State.levelStage).mentorTip;
  State.mentorTimer = 4.0;
  Sound.startMusic();
}

function finishStage(won) {
  if (State.stageCleared) return;
  State.stageCleared = true;
  State.running = false;
  State.paused = false;
  Sound.stopMusic();

  const stars = won ? 3 : 0;
  if (won) {
    const prev = Save.data.levelStars[State.levelStage] || 0;
    if (stars > prev) Save.data.levelStars[State.levelStage] = stars;
    if (State.levelStage < 100 && State.levelStage + 1 > Save.data.unlockedLevel) Save.data.unlockedLevel = State.levelStage + 1;
    State.runCoins += 35;
  }

  Save.data.coins += State.runCoins;
  Save.data.gems += State.runGems;
  Save.data.bestScore = Math.max(Save.data.bestScore, State.score);
  Save.data.totalKills += State.kills;
  for (const a of ACHIEVEMENTS) {
    if (!Save.data.achievements[a.id] && a.fn(Save.data)) Save.data.achievements[a.id] = true;
  }
  Save.save();

  $('hud').classList.add('hidden');
  $('pauseBtn').classList.add('hidden');
  $('abilitiesBar').classList.add('hidden');
  $('touchControls').classList.add('hidden');
  $('mentorBanner').classList.add('hidden');

  $('ovHeading').textContent = won ? `اكتمل المستوى ${State.levelStage}` : 'سقطت الطليعة';
  $('ovHeading').className = won ? 'win-title' : 'danger-title';
  $('ovStarsRow').textContent = won ? '★★★' : '☆☆☆';
  $('ovChallengeNote').textContent = won ? 'تم إنهاء المرحلة بنجاح' : 'حاول مجدداً بالصد والاندفاع';
  $('ovLevel').textContent = `${State.levelStage}/100`;
  $('ovScore').textContent = State.score;
  $('ovKills').textContent = State.kills;
  $('ovGain').textContent = `🪙 +${State.runCoins} • 💎 +${State.runGems}`;
  $('btnNextLevel').classList.toggle('hidden', !won || !isLevelUnlocked(Math.min(100, State.levelStage + 1)));
  showOverlay('screenOver');
}

function renderWorlds() {
  const strip = $('islandsStrip');
  strip.innerHTML = '';
  for (const isl of ISLANDS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'isl-pill' + (isl.id === selectedWorldsIsland ? ' active' : '');
    b.textContent = `${isl.id}. ${isl.name} (★${getIslandStars(isl.id)})`;
    b.onclick = () => { selectedWorldsIsland = isl.id; renderWorlds(); };
    strip.appendChild(b);
  }
  const cur = ISLANDS.find(i => i.id === selectedWorldsIsland) || ISLANDS[0];
  const earned = getIslandStars(cur.id);
  $('islandGateInfo').innerHTML = `<span>بوابة الزعيم (المستوى ${cur.id * 10} — ${cur.bossName}): <strong>${earned}/${cur.gateStars} ★</strong></span>`;
  const grid = $('levelsGrid');
  grid.innerHTML = '';
  const startLv = (cur.id - 1) * 10 + 1;
  for (let i = 0; i < 10; i++) {
    const lv = startLv + i;
    const unlocked = isLevelUnlocked(lv);
    const stars = Save.data.levelStars[lv] || 0;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'lv-tile' + (i === 9 ? ' boss-tile' : '') + (!unlocked ? ' locked' : '');
    tile.innerHTML = `<span class="num">${lv}</span><span class="stars">${unlocked ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : '🔒'}</span><span class="tag-mini">${i === 9 ? cur.bossName : `م${i + 1}`}</span>`;
    tile.onclick = () => {
      if (!unlocked) { toast('هذا المستوى مغلق حالياً'); return; }
      beginStage(lv);
    };
    grid.appendChild(tile);
  }
}

function renderShop() {
  $('shopCoins').textContent = Save.data.coins;
  $('shopGems').textContent = Save.data.gems;
  const grid = $('shopGrid');
  grid.innerHTML = '';
  if (currentShopTab === 'upgrades') {
    for (const u of UPGRADES_META) {
      const lvl = Save.data.upgrades[u.id] || 0;
      const maxed = lvl >= u.max;
      const cost = u.price * (lvl + 1);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'card' + (maxed ? ' owned' : '');
      b.innerHTML = `<div class="art-box">${u.sym}</div><div class="nm">${u.name} (${lvl}/${u.max})</div><div class="ds">${u.desc}</div><div class="pr">${maxed ? 'مكتمل' : `🪙 ${cost}`}</div>`;
      b.onclick = () => {
        if (maxed) return;
        if (Save.data.coins < cost) { toast('عملات غير كافية'); return; }
        Save.data.coins -= cost;
        Save.data.upgrades[u.id] = lvl + 1;
        Save.save();
        renderShop();
      };
      grid.appendChild(b);
    }
  } else if (currentShopTab === 'weapons') {
    for (const w of WEAPONS) {
      const owned = Save.data.ownedWeapons.includes(w.id);
      const eq = Save.data.weapon === w.id;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'card' + (owned ? ' owned' : '') + (eq ? ' equipped' : '');
      b.innerHTML = `<div class="art-box">🔫</div><div class="nm">${w.name}</div><div class="ds">${w.desc}</div><div class="pr">${eq ? 'مجهّز' : owned ? 'تجهيز' : `🪙 ${w.price} • 💎 ${w.gems}`}</div>`;
      b.onclick = () => {
        if (owned) { Save.data.weapon = w.id; Save.save(); renderShop(); return; }
        if (Save.data.coins < w.price || Save.data.gems < w.gems) { toast('رصيد غير كافٍ'); return; }
        Save.data.coins -= w.price;
        Save.data.gems -= w.gems;
        Save.data.ownedWeapons.push(w.id);
        Save.data.weapon = w.id;
        Save.save();
        renderShop();
      };
      grid.appendChild(b);
    }
  } else {
    for (const ab of ABILITY_META) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'card owned';
      b.innerHTML = `<div class="art-box">${ab.sym}</div><div class="nm">${ab.name}</div><div class="ds">${ab.desc}</div><div class="pr">مفتوحة (${ab.cost}⚡)</div>`;
      grid.appendChild(b);
    }
  }
}

function renderChars() {
  const grid = $('charsGrid');
  grid.innerHTML = '';
  for (const c of CHARS) {
    const sel = Save.data.char === c.id;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card' + (sel ? ' equipped' : '');
    b.innerHTML = `<div class="art-box">🛡</div><div class="nm">${c.name}</div><div class="ds">${c.desc}</div><div class="pr">${sel ? 'مختارة' : 'اختيار'}</div>`;
    b.onclick = () => { Save.data.char = c.id; Save.save(); toast(`تم اختيار ${c.name}`); renderChars(); };
    grid.appendChild(b);
  }
}

function renderAchiev() {
  const grid = $('achievGrid');
  grid.innerHTML = '';
  for (const a of ACHIEVEMENTS) {
    const done = !!Save.data.achievements[a.id];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card' + (done ? ' owned' : '');
    b.innerHTML = `<div><div class="nm">${a.name}</div><div class="ds">${a.desc}</div></div><div class="pr">${done ? '✅ مفتوح' : '🔒 مغلق'}</div>`;
    grid.appendChild(b);
  }
}

function renderStats() {
  const d = Save.data;
  const rows = [
    ['أعلى مستوى مفتوح', `${d.unlockedLevel}/100`],
    ['أعلى نتيجة', d.bestScore],
    ['إجمالي القتلات', d.totalKills],
    ['إجمالي الصد المتقن', d.totalParries],
    ['عدد الجولات', d.totalGames],
    ['العملات الحالية', d.coins],
    ['الجواهر الحالية', d.gems]
  ];
  $('statsBox').innerHTML = rows.map(([k, v]) => `<div class="stat-item"><span>${k}</span><strong>${v}</strong></div>`).join('');
}

window.NV = {
  openScreen(id) {
    if (id === 'screenMenu') refreshMenu();
    if (id === 'screenWorlds') { selectedWorldsIsland = getIslandByLevel(Save.data.unlockedLevel).id; renderWorlds(); }
    if (id === 'screenShop') renderShop();
    if (id === 'screenChars') renderChars();
    if (id === 'screenAchiev') renderAchiev();
    if (id === 'screenStats') renderStats();
    if (id === 'screenSettings') {
      $('rngMusic').value = Save.data.settings.music;
      $('rngSfx').value = Save.data.settings.sfx;
      $('rngVibe').value = Save.data.settings.vibe;
      $('rngPadScale').value = Save.data.settings.padScale;
      $('rngPadAlpha').value = Save.data.settings.padAlpha;
      $('chkHitFlash').checked = Save.data.settings.hitFlash;
    }
    showOverlay(id);
  },
  playCurrent() { beginStage(Save.data.unlockedLevel); },
  replayStory() {
    const isl = ISLANDS.find(i => i.id === selectedWorldsIsland) || ISLANDS[0];
    pendingStoryAction = () => { renderWorlds(); showOverlay('screenWorlds'); };
    $('storyBadge').textContent = `الجزيرة ${isl.id}/10`;
    $('storyTitle').textContent = `جزيرة ${isl.name}`;
    $('storyMentorLine').textContent = `المرشد: "${isl.mentorLine}"`;
    $('storyNarrative').textContent = isl.story;
    showOverlay('screenStory');
  },
  storyProceed() {
    const fn = pendingStoryAction;
    pendingStoryAction = null;
    if (fn) fn(); else showOverlay('screenMenu');
  },
  setShopTab(tab) {
    currentShopTab = tab;
    document.querySelectorAll('.tab[data-shop]').forEach(x => x.classList.toggle('active', x.dataset.shop === tab));
    renderShop();
  },
  togglePause() {
    if (!State.running || State.stageCleared) return;
    State.paused = !State.paused;
    showOverlay(State.paused ? 'screenPause' : null);
  },
  resume() { State.paused = false; showOverlay(null); },
  restartStage() { showOverlay(null); beginStage(State.levelStage); },
  nextLevel() { beginStage(Math.min(100, State.levelStage + 1)); },
  exitToMenu() {
    State.running = false; State.paused = false; State.stageCleared = false;
    Sound.stopMusic();
    $('hud').classList.add('hidden');
    $('pauseBtn').classList.add('hidden');
    $('abilitiesBar').classList.add('hidden');
    $('touchControls').classList.add('hidden');
    $('mentorBanner').classList.add('hidden');
    refreshMenu();
    showOverlay('screenMenu');
  },
  swapPad() {
    Save.data.settings.padSwapped = !Save.data.settings.padSwapped;
    Save.save();
    applyTouchPadLayout();
  },
  attack: triggerAttack,
  jump: triggerJump,
  parry: triggerParry,
  dash: triggerDash,
  useAbility,
  exportSave() {
    const blob = new Blob([JSON.stringify(Save.data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'nebula_vanguard_save.json';
    a.click();
  },
  importSave() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json';
    inp.onchange = ev => {
      const f = ev.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          Save.data = sanitizeSave(JSON.parse(r.result));
          Save.save();
          applyTouchPadLayout();
          refreshMenu();
          toast('تم استيراد الحفظ');
        } catch (_) { toast('ملف غير صالح'); }
      };
      r.readAsText(f);
    };
    inp.click();
  },
  resetSave() { Save.reset(); }
};

$('rngMusic').oninput = e => { Save.data.settings.music = +e.target.value; Save.save(); };
$('rngSfx').oninput = e => { Save.data.settings.sfx = +e.target.value; Save.save(); };
$('rngVibe').oninput = e => { Save.data.settings.vibe = +e.target.value; Save.save(); };
$('rngPadScale').oninput = e => { Save.data.settings.padScale = +e.target.value; Save.save(); applyTouchPadLayout(); };
$('rngPadAlpha').oninput = e => { Save.data.settings.padAlpha = +e.target.value; Save.save(); applyTouchPadLayout(); };
$('chkHitFlash').onchange = e => { Save.data.settings.hitFlash = !!e.target.checked; Save.save(); };

const stickZone = $('stickZone');
const stickKnob = $('stickKnob');
let stickPid = null;
stickZone.addEventListener('pointerdown', e => {
  stickPid = e.pointerId;
  try { stickZone.setPointerCapture(e.pointerId); } catch (_) {}
  moveStick(e.clientX, e.clientY);
});
stickZone.addEventListener('pointermove', e => {
  if (e.pointerId === stickPid) moveStick(e.clientX, e.clientY);
});
function endStick(e) {
  if (e.pointerId !== stickPid) return;
  stickPid = null;
  State.input.joyX = 0;
  State.input.joyY = 0;
  stickKnob.style.transform = 'translate(-50%,-50%)';
}
stickZone.addEventListener('pointerup', endStick);
stickZone.addEventListener('pointercancel', endStick);
function moveStick(cx, cy) {
  const r = stickZone.getBoundingClientRect();
  const maxR = r.width * 0.36;
  let dx = cx - (r.left + r.width / 2);
  let dy = cy - (r.top + r.height / 2);
  const d = Math.hypot(dx, dy);
  if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
  stickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  State.input.joyX = dx / maxR;
  State.input.joyY = dy / maxR;
}

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') State.input.left = true;
  if (k === 'arrowright' || k === 'd') State.input.right = true;
  if (k === 'arrowup' || k === 'w' || k === ' ') State.input.jump = true;
  if (k === 'f' || k === 'j') triggerAttack();
  if (k === 'e' || k === 'k') triggerParry();
  if (k === 'shift' || k === 'l') triggerDash();
  if (k === '1') useAbility('bomb');
  if (k === '2') useAbility('shield');
  if (k === '3') useAbility('slow');
  if (k === '4') useAbility('bolt');
});
window.addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') State.input.left = false;
  if (k === 'arrowright' || k === 'd') State.input.right = false;
  if (k === 'arrowup' || k === 'w' || k === ' ') State.input.jump = false;
});

hydrateAbilities();
applyTouchPadLayout();
refreshMenu();
})();
