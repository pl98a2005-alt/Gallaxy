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
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._tm);
  toast._tm = setTimeout(() => t.classList.remove('show'), 1700);
}

function hideToast() {
  const t = $('toast');
  t.classList.remove('show');
  clearTimeout(toast._tm);
}

// ===== 10 ISLANDS (100 LEVELS) =====
const ISLANDS = [
  { id: 1, name: 'الفجر السديمي', gateStars: 20, bgTop: '#040614', bgMid: '#0c1432', accent: '#38f8ff', platTop: '#38f8ff', platBody: '#132145', bossName: 'حارس المدار', bossColor: '#f43f5e', mentorTip: 'اضغط (صد/اندفاع) عند وميض الخطر، واستغل فترة استشفاء العدو بعد هجومه!', mentorLine: 'أهلاً بك يا طليعة النبض! سأحمي ظهرك وأريك توقيت الصد والاندفاع قبل أن نعيد التوازن للسديم.', story: 'استيقظت طليعة النبض في أطراف السديم بعد اضطراب المدارات. يرافقك المرشد الدفاعي في أولى الخطوات لاختبار رد فعلك قبل مواجهة حارس المدار.' },
  { id: 2, name: 'الجمر البركاني', gateStars: 22, bgTop: '#160508', bgMid: '#3b0d14', accent: '#fb923c', platTop: '#fb923c', platBody: '#2b1216', bossName: 'سيد الصهارة', bossColor: '#ff4d2a', mentorTip: 'القفز المزدوج والاندفاع يبعدانك عن الاندفاعات النارية المباشرة.', mentorLine: 'الحرارة هنا مرتفعة؛ تحرّك بين المنصات ولا تبقَ في خط الاندفاع المباشر.', story: 'بعد تهدئة الفجر السديمي قادت آثار الطاقة نحو قلب بركاني مشتعل، حيث يتطلب التمركز والاندفاع دقة أعلى قبل لقاء سيد الصهارة.' },
  { id: 3, name: 'الصقيع الكريستالي', gateStars: 24, bgTop: '#051124', bgMid: '#0e294b', accent: '#7dd3fc', platTop: '#bae6fd', platBody: '#133156', bossName: 'عملاق البلور', bossColor: '#38bdf8', mentorTip: 'راقب مسار المقذوفات الجليدية وارتدّها نحو مطلقيها بصد متقن.', mentorLine: 'البلورات تعكس طاقة قاسية؛ اقرأ الزاوية جيداً واستعد للارتداد.', story: 'خلف حزام الجمر تمتد جزر متجمدة تحفظ بلورات طاقة قديمة تحرسها وحدات بعيدة المدى يقودها عملاق البلور.' },
  { id: 4, name: 'العاصفة الرعدية', gateStars: 25, bgTop: '#0c0724', bgMid: '#21134d', accent: '#fde047', platTop: '#fde047', platBody: '#1d163d', bossName: 'ملك الصواعق', bossColor: '#facc15', mentorTip: 'استخدم الصواعق والاندفاع السريع لقطع هجمات العاصفة المتتابعة.', mentorLine: 'العاصفة هنا سريعة؛ ابقَ في حركة مستمرة ولا تتأخر في الهجوم المرتد.', story: 'تشتد المقاومة في العاصفة الرعدية؛ هجمات أسرع وومضات متلاحقة تسبق المواجهة مع ملك الصواعق.' },
  { id: 5, name: 'الظلال المعمارية', gateStars: 26, bgTop: '#090617', bgMid: '#1d1138', accent: '#c084fc', platTop: '#c084fc', platBody: '#19112e', bossName: 'شبح الظل', bossColor: '#a855f7', mentorTip: 'القتال من المنصات العلوية يمنحك رؤية أفضل ويفاجئ المهاجمين.', mentorLine: 'الظلال تخفي المناورات؛ اصعد للمنصات واستغل ارتفاعك بذكاء.', story: 'في أطلال معمارية قديمة تغمرها الظلال تتربص هجمات مباغتة تقودها إرادة شبح الظل.' },
  { id: 6, name: 'الرمال الذهبية', gateStars: 27, bgTop: '#191004', bgMid: '#3d270a', accent: '#fbbf24', platTop: '#fbbf24', platBody: '#2e1f0c', bossName: 'حامي الكثبان', bossColor: '#f59e0b', mentorTip: 'حافظ على استمرارية الكومبو وفعّل قدراتك عند تجمع الأعداء.', mentorLine: 'الأعداد هنا تتزايد؛ اجمع الكومبو ووزّع قدراتك في اللحظة المناسبة.', story: 'عواصف ذهبية كثيفة تلف ساحة الرمال؛ كثافة المهاجمين تختبر قدرتك على السيطرة قبل تحدي حامي الكثبان.' },
  { id: 7, name: 'النواة المغناطيسية', gateStars: 28, bgTop: '#041226', bgMid: '#0b2a54', accent: '#22d3ee', platTop: '#22d3ee', platBody: '#102847', bossName: 'قلب النواة', bossColor: '#06b6d4', mentorTip: 'كل ضربة محسوبة في نافذة الاستشفاء تعوّض عن الاندفاع العشوائي.', mentorLine: 'المجال المغناطيسي مشحون؛ اضرب بدقة عندما يهدأ العدو بعد هجومه.', story: 'اقتربت الرحلة من مراكز الطاقة النابضة حيث تختبر النواة المغناطيسية اتزانك قبل مواجهة قلب النواة.' },
  { id: 8, name: 'الشفق القرمزي', gateStars: 28, bgTop: '#1a040e', bgMid: '#420b23', accent: '#fb7185', platTop: '#fb7185', platBody: '#2e0b1b', bossName: 'نصل الشفق', bossColor: '#f43f5e', mentorTip: 'تجنّب التسرع؛ الصد المتقن في الشفق القرمزي يحسم الاشتباك.', mentorLine: 'الأفق قرمزي والهجمات حادة؛ توقيت الصد هنا يصنع الفارق.', story: 'يشتعل الأفق بلون الشفق القرمزي مع اقترابك من ذروة التحدي، حيث يختبر نصل الشفق سرعة استجابتك.' },
  { id: 9, name: 'الفراغ الكوني', gateStars: 29, bgTop: '#050412', bgMid: '#150d36', accent: '#e879f9', platTop: '#e879f9', platBody: '#161030', bossName: 'سيد الفراغ', bossColor: '#d946ef', mentorTip: 'ادمج القفز والاندفاع والقدرات معاً لتجاوز موجات الفراغ المتسارعة.', mentorLine: 'في الفراغ الكوني لا مجال للتردد؛ كل حركة محسوبة تقرّبنا من الحقيقة.', story: 'جزر معلّقة في فراغ سحيق تقترب بك من كشف مصدر الخلل خلف سيد الفراغ.' },
  { id: 10, name: 'القمة السيادية', gateStars: 30, bgTop: '#140f04', bgMid: '#332409', accent: '#fde047', platTop: '#fde047', platBody: '#261d0b', bossName: 'إمبراطور السديم', bossColor: '#facc15', mentorTip: 'أظهر كل ما أتقنته في رحلتك؛ الصد، الاندفاع، التمركز، والقدرات!', mentorLine: 'هذه هي القمة السيادية؛ قاتل بقلب واحد لنعيد النور الكامل إلى المدار!', story: 'وصلت إلى القمة السيادية حيث تتجمع أقصى التحديات في مواجهة إمبراطور السديم لحسم مصير المدار.' }
];

function getIslandByLevel(lv) {
  const idx = clamp(Math.floor((lv - 1) / 10), 0, ISLANDS.length - 1);
  return ISLANDS[idx];
}

function getIslandStars(islId) {
  const startLv = (islId - 1) * 10 + 1;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += (Save.data.levelStars[startLv + i] || 0);
  }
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

// ===== CUSTOM VECTOR ARTWORKS (SVG) =====
function artSvg(kind) {
  const map = {
    blaster: `<svg viewBox="0 0 64 44"><rect x="10" y="18" width="26" height="10" rx="3" fill="#334155" stroke="#38f8ff" stroke-width="1.5"/><rect x="34" y="20" width="16" height="6" rx="2" fill="#0ea5e9"/><path d="M16 28 L12 38 L20 38 L23 28 Z" fill="#1e293b" stroke="#38f8ff" stroke-width="1.2"/><circle cx="42" cy="23" r="3" fill="#a5f3fc"/></svg>`,
    shotgun: `<svg viewBox="0 0 64 44"><rect x="8" y="16" width="28" height="12" rx="3" fill="#475569" stroke="#f59e0b" stroke-width="1.5"/><rect x="35" y="15" width="17" height="4" rx="1.5" fill="#fbbf24"/><rect x="35" y="21" width="19" height="4" rx="1.5" fill="#f97316"/><rect x="35" y="27" width="17" height="4" rx="1.5" fill="#fbbf24"/><path d="M14 28 L10 38 L19 38 L22 28 Z" fill="#1e293b"/></svg>`,
    laser: `<svg viewBox="0 0 64 44"><rect x="8" y="17" width="25" height="10" rx="3" fill="#1e293b" stroke="#fb7185" stroke-width="1.6"/><rect x="32" y="19" width="12" height="6" rx="2" fill="#e11d48"/><line x1="44" y1="22" x2="60" y2="22" stroke="#fb7185" stroke-width="3.5" stroke-linecap="round"/><line x1="44" y1="22" x2="60" y2="22" stroke="#fff1f2" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    meteor: `<svg viewBox="0 0 64 44"><path d="M10 22 Q28 10 48 16 Q36 28 16 30 Z" fill="#fb923c" stroke="#fde047" stroke-width="1.5"/><circle cx="46" cy="18" r="7" fill="#f97316" stroke="#fff7ed" stroke-width="1.5"/><line x1="8" y1="16" x2="22" y2="18" stroke="#fde047" stroke-width="2" stroke-linecap="round"/></svg>`,
    volt: `<svg viewBox="0 0 64 44"><rect x="9" y="17" width="24" height="10" rx="3" fill="#1e1b4b" stroke="#fde047" stroke-width="1.6"/><polygon points="36,12 45,20 38,22 48,32 32,24 39,21" fill="#fde047"/></svg>`,
    bomb: `<svg viewBox="0 0 64 44"><circle cx="30" cy="25" r="11" fill="#1e293b" stroke="#fbbf24" stroke-width="2.2"/><path d="M38 16 L45 9" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/><circle cx="48" cy="7" r="4.5" fill="#fb7185"/><circle cx="27" cy="22" r="3" fill="#fde047"/></svg>`,
    shield: `<svg viewBox="0 0 64 44"><path d="M32 7 L48 13 V24 C48 32 40 37 32 40 C24 37 16 32 16 24 V13 Z" fill="rgba(56,248,255,0.24)" stroke="#38f8ff" stroke-width="2.2"/><path d="M32 13 L42 17 V24 C42 29 37 33 32 35" fill="none" stroke="#a5f3fc" stroke-width="1.6"/></svg>`,
    slow: `<svg viewBox="0 0 64 44"><circle cx="32" cy="24" r="13" fill="#1e1038" stroke="#c084fc" stroke-width="2.2"/><path d="M32 16 V24 L38 28" fill="none" stroke="#e879f9" stroke-width="2.2" stroke-linecap="round"/><rect x="28" y="6" width="8" height="3" rx="1" fill="#c084fc"/></svg>`,
    bolt: `<svg viewBox="0 0 64 44"><polygon points="36,6 18,25 30,25 26,38 46,18 33,18" fill="#fde047" stroke="#f59e0b" stroke-width="1.5"/></svg>`,
    vanguard: `<svg viewBox="0 0 64 44"><path d="M32 6 L46 28 L38 35 L32 31 L26 35 L18 28 Z" fill="#0f172a" stroke="#22f6ff" stroke-width="2"/><circle cx="32" cy="21" r="4" fill="#c084fc"/></svg>`,
    striker: `<svg viewBox="0 0 64 44"><path d="M32 5 L49 24 L36 27 L39 39 L24 22 L35 19 Z" fill="#1e1b4b" stroke="#ff5cf4" stroke-width="2"/><circle cx="33" cy="20" r="3" fill="#fde047"/></svg>`,
    warden: `<svg viewBox="0 0 64 44"><path d="M18 11 H46 V24 C46 33 32 39 32 39 C32 39 18 33 18 24 Z" fill="#052e16" stroke="#4ade80" stroke-width="2.2"/><rect x="29" y="16" width="6" height="14" rx="1.5" fill="#4ade80"/><rect x="25" y="20" width="14" height="6" rx="1.5" fill="#4ade80"/></svg>`,
    hp: `<svg viewBox="0 0 64 44"><path d="M32 36 C32 36 14 25 14 15 C14 10 19 7 24 7 C28 7 31 10 32 12 C33 10 36 7 40 7 C45 7 50 10 50 15 C50 25 32 36 32 36 Z" fill="#fb7185" stroke="#fecdd3" stroke-width="1.5"/></svg>`,
    dmg: `<svg viewBox="0 0 64 44"><line x1="16" y1="34" x2="46" y2="9" stroke="#38f8ff" stroke-width="3.5" stroke-linecap="round"/><line x1="48" y1="34" x2="18" y2="9" stroke="#c084fc" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="21.5" r="4" fill="#fde047"/></svg>`,
    spd: `<svg viewBox="0 0 64 44"><path d="M12 16 H40 C45 16 48 13 48 10 C48 7 45 5 42 5" fill="none" stroke="#38f8ff" stroke-width="2.5" stroke-linecap="round"/><path d="M10 24 H48 C52 24 55 27 55 30 C55 33 52 35 49 35" fill="none" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"/><path d="M16 32 H34" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>`,
    parry: `<svg viewBox="0 0 64 44"><polygon points="32,6 37,17 49,22 37,27 32,38 27,27 15,22 27,17" fill="#4ade80" stroke="#dcfce7" stroke-width="1.5"/></svg>`,
    slash: `<svg viewBox="0 0 64 44"><path d="M14 34 Q34 8 52 10 Q38 22 22 36 Z" fill="#38f8ff" stroke="#e0f2fe" stroke-width="1.5"/></svg>`,
    fire: `<svg viewBox="0 0 64 44"><path d="M32 7 C40 16 46 21 46 29 A14 14 0 0 1 18 29 C18 22 25 16 32 7 Z" fill="#fb923c" stroke="#fde047" stroke-width="1.5"/></svg>`,
    feather: `<svg viewBox="0 0 64 44"><path d="M16 34 C22 18 36 10 50 9 C45 22 34 31 20 34 Z" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.5"/><line x1="14" y1="36" x2="48" y2="10" stroke="#fff" stroke-width="1.5"/></svg>`,
    heal: `<svg viewBox="0 0 64 44"><rect x="14" y="10" width="36" height="24" rx="6" fill="#064e3b" stroke="#4ade80" stroke-width="2"/><rect x="29" y="15" width="6" height="14" rx="1.5" fill="#4ade80"/><rect x="25" y="19" width="14" height="6" rx="1.5" fill="#4ade80"/></svg>`
  };
  return map[kind] || artSvg('vanguard');
}

function buildStorySceneSvg(isl) {
  return `<svg viewBox="0 0 520 132">
    <defs>
      <linearGradient id="scBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isl.bgTop}"/>
        <stop offset="100%" stop-color="${isl.bgMid}"/>
      </linearGradient>
    </defs>
    <rect width="520" height="132" fill="url(#scBg)"/>
    <circle cx="95" cy="36" r="22" fill="${isl.accent}" opacity="0.22"/>
    <circle cx="420" cy="42" r="28" fill="${isl.bossColor}" opacity="0.2"/>
    <rect x="0" y="96" width="520" height="36" fill="${isl.platBody}"/>
    <line x1="0" y1="96" x2="520" y2="96" stroke="${isl.platTop}" stroke-width="2.5"/>
    <!-- Mentor with shield -->
    <g transform="translate(155,74)">
      <line x1="-4" y1="6" x2="-7" y2="22" stroke="#94a3b8" stroke-width="4"/>
      <line x1="4" y1="6" x2="7" y2="22" stroke="#cbd5e1" stroke-width="4"/>
      <rect x="-8" y="-10" width="16" height="17" rx="4" fill="#14532d" stroke="#4ade80" stroke-width="2"/>
      <circle cx="0" cy="-16" r="6.5" fill="#bbf7d0" stroke="#4ade80" stroke-width="1.5"/>
      <path d="M15 -14 L25 -10 V4 C25 11 15 15 15 15 Z" fill="rgba(74,222,128,0.28)" stroke="#4ade80" stroke-width="2"/>
    </g>
    <!-- Vanguard hero -->
    <g transform="translate(230,74)">
      <line x1="-4" y1="6" x2="-8" y2="22" stroke="#94a3b8" stroke-width="4"/>
      <line x1="4" y1="6" x2="8" y2="22" stroke="#e2e8f0" stroke-width="4"/>
      <rect x="-9" y="-10" width="18" height="17" rx="4" fill="#0f172a" stroke="${isl.accent}" stroke-width="2"/>
      <circle cx="0" cy="-16" r="7" fill="#e0f2fe" stroke="${isl.accent}" stroke-width="1.5"/>
      <line x1="10" y1="-3" x2="26" y2="-3" stroke="${isl.accent}" stroke-width="3.5" stroke-linecap="round"/>
    </g>
    <!-- Distant island boss silhouette -->
    <g transform="translate(390,68)">
      <polygon points="0,-24 22,6 12,28 -12,28 -22,6" fill="#1e1024" stroke="${isl.bossColor}" stroke-width="2.2"/>
      <circle cx="0" cy="-4" r="5" fill="${isl.bossColor}"/>
    </g>
  </svg>`;
}

function hydrateAbilityIcons() {
  for (const ab of ABILITY_META) {
    const btn = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
    if (!btn) continue;
    const iconEl = btn.querySelector('.ab-icon');
    if (iconEl) iconEl.innerHTML = artSvg(ab.art);
  }
}

// ===== SAVE SYSTEM =====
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
  settings: { music: 45, sfx: 75, vibe: 45 }
};

const Save = {
  data: structuredClone ? structuredClone(DEFAULT_SAVE) : JSON.parse(JSON.stringify(DEFAULT_SAVE)),
  load() {
    try {
      const raw = localStorage.getItem('nebula_vanguard_save_v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        this.data = {
          ...DEFAULT_SAVE,
          ...parsed,
          levelStars: { ...(parsed.levelStars || {}) },
          upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) },
          achievements: { ...(parsed.achievements || {}) },
          settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) }
        };
      }
    } catch (_) {}
  },
  save() {
    try { localStorage.setItem('nebula_vanguard_save_v2', JSON.stringify(this.data)); } catch (_) {}
  },
  reset() {
    localStorage.removeItem('nebula_vanguard_save_v2');
    location.reload();
  }
};
Save.load();

// ===== OFFLINE WEB AUDIO SYNTH =====
const Sound = {
  ctx: null, musicTimer: null, step: 0,
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },
  play(freq, dur, type = 'triangle', gainPeak = 0.08, slideTo = null, channel = 'sfx', cutoff = 2800) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const vol = channel === 'music' ? Save.data.settings.music / 100 * 0.28 : Save.data.settings.sfx / 100 * 0.5;
    if (vol <= 0.005) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(cutoff, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainPeak * vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  },
  slash() { this.play(480, 0.085, 'triangle', 0.12, 180, 'sfx', 2200); },
  shoot() { this.play(820, 0.08, 'sawtooth', 0.12, 260, 'sfx', 2600); },
  laser() {
    this.play(1560, 0.12, 'sawtooth', 0.14, 340, 'sfx', 3200);
    this.play(780, 0.1, 'sine', 0.1, 190, 'sfx', 1800);
  },
  meteor() {
    this.play(310, 0.16, 'sawtooth', 0.15, 95, 'sfx', 1500);
    this.play(620, 0.1, 'triangle', 0.1, 220, 'sfx', 2400);
  },
  volt() {
    this.play(1740, 0.07, 'square', 0.11, 520, 'sfx', 3500);
  },
  parry() {
    this.play(1046, 0.14, 'sine', 0.2, 1568, 'sfx', 3600);
    this.play(1568, 0.16, 'triangle', 0.14, 2093, 'sfx', 3800);
  },
  hit() { this.play(165, 0.13, 'sawtooth', 0.18, 58, 'sfx', 1100); },
  explode() { this.play(115, 0.28, 'sawtooth', 0.22, 34, 'sfx', 900); },
  bolt() { this.play(1680, 0.12, 'square', 0.12, 420, 'sfx', 3400); },
  pickup() { this.play(698, 0.09, 'triangle', 0.14, 1318, 'sfx', 3000); },
  levelup() {
    this.play(523.25, 0.11, 'triangle', 0.15, null, 'sfx', 2600);
    setTimeout(() => this.play(659.25, 0.11, 'triangle', 0.15, null, 'sfx', 2800), 75);
    setTimeout(() => this.play(783.99, 0.16, 'triangle', 0.16, 1046.5, 'sfx', 3200), 150);
  },
  gameover() {
    this.play(392, 0.18, 'sawtooth', 0.15, 293.66, 'sfx', 1500);
    setTimeout(() => this.play(261.63, 0.28, 'sawtooth', 0.15, 130.81, 'sfx', 1100), 150);
  },
  startMusic() {
    this.stopMusic();
    const isl = getIslandByLevel(State.levelStage || 1);
    const scales = [
      [293.66, 349.23, 440.00, 523.25, 440.00, 392.00, 349.23, 329.63],
      [220.00, 261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66],
      [329.63, 392.00, 493.88, 587.33, 493.88, 440.00, 392.00, 329.63],
      [246.94, 293.66, 369.99, 440.00, 493.88, 440.00, 369.99, 329.63]
    ];
    const lead = scales[(isl.id - 1) % scales.length];
    const bass = [73.42, 73.42, 87.31, 98.00];
    const tempo = Math.max(210, 295 - isl.id * 7);
    this.musicTimer = setInterval(() => {
      if (!State.running || State.paused) return;
      const n = lead[this.step % lead.length];
      this.play(n, 0.21, isl.id % 2 === 0 ? 'sawtooth' : 'triangle', 0.07, null, 'music', 1450);
      if (this.step % 2 === 0) {
        const b = bass[(this.step / 2) % bass.length];
        this.play(b, 0.36, 'sine', 0.11, null, 'music', 640);
      }
      this.step++;
    }, tempo);
  },
  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
};

// ===== CATALOGS =====
const CHARS = [
  { id: 'vanguard', name: 'طليعة النبض', art: 'vanguard', color: '#22f6ff', accent: '#c084fc', hp: 110, spd: 340, dmg: 24, desc: 'متوازن مع صد مرن وسرعة ثابتة' },
  { id: 'striker', name: 'صياد الشفق', art: 'striker', color: '#ff5cf4', accent: '#fde047', hp: 95, spd: 405, dmg: 28, desc: 'اندفاع خاطف وهجوم مرتفع' },
  { id: 'warden', name: 'حارس المدار', art: 'warden', color: '#4ade80', accent: '#22f6ff', hp: 155, spd: 305, dmg: 22, desc: 'درع عالٍ وقدرة تحمل كبيرة' }
];

const WEAPONS = [
  { id: 'blaster', name: 'نبض الفجر', art: 'blaster', price: 0, gems: 0, rate: 0.22, count: 1, spread: 0, speed: 720, desc: 'طلقة طاقة دقيقة وسريعة' },
  { id: 'shotgun', name: 'مشتت النجوم', art: 'shotgun', price: 280, gems: 1, rate: 0.38, count: 3, spread: 0.16, speed: 650, desc: '3 طلقات متفرعة بمدى قريب ومتوسط' },
  { id: 'laser', name: 'شعاع الفوتون', art: 'laser', price: 520, gems: 2, rate: 0.25, count: 1, spread: 0, speed: 960, desc: 'شعاع فوتوني خطي عالي الطاقة' },
  { id: 'meteor', name: 'قوس النيزك', art: 'meteor', price: 680, gems: 2, rate: 0.44, count: 1, spread: 0, speed: 610, desc: 'نيزك متوهج يضرب بقوة وينثر شرارات' },
  { id: 'volt', name: 'موزّع الصواعق', art: 'volt', price: 760, gems: 3, rate: 0.2, count: 2, spread: 0.08, speed: 860, desc: 'شحنتان كهربائيتان سريعتان' }
];

const ABILITY_META = [
  { id: 'bomb', name: 'قنبلة نبضية', art: 'bomb', price: 0, cd: 8, desc: 'تضر وتدفع كل الأعداء القريبين' },
  { id: 'shield', name: 'درع طاقة', art: 'shield', price: 250, cd: 12, desc: 'حماية مؤقتة لـ 4.5 ثانية' },
  { id: 'slow', name: 'إبطاء الزمن', art: 'slow', price: 350, cd: 10, desc: 'يبطئ الأعداء والمقذوفات لـ 3 ثوانٍ' },
  { id: 'bolt', name: 'صاعقة سلسلة', art: 'bolt', price: 450, cd: 6, desc: 'تضرب حتى 5 أعداء بصواعق متتابعة' }
];

const UPGRADES_META = [
  { id: 'hp', name: 'درع الهيكل', art: 'hp', price: 140, max: 6, desc: '+20 صحة قصوى' },
  { id: 'dmg', name: 'مضاعف النواة', art: 'dmg', price: 170, max: 6, desc: '+6 ضرر أساسي' },
  { id: 'spd', name: 'محرك الدفع', art: 'spd', price: 150, max: 6, desc: '+25 سرعة حركة' },
  { id: 'parry', name: 'مكثف الصد', art: 'parry', price: 190, max: 5, desc: '+25% ضرر ارتداد الصد' }
];

const ACHIEVEMENTS = [
  { id: 'k10', name: 'أول اشتباك', desc: 'اهزم 10 أعداء', fn: d => d.totalKills >= 10 },
  { id: 'k50', name: 'كاسح المدار', desc: 'اهزم 50 عدواً', fn: d => d.totalKills >= 50 },
  { id: 'p5', name: 'سيد الارتداد', desc: 'نفّذ 5 عمليات صد', fn: d => d.totalParries >= 5 },
  { id: 'l10', name: 'قاهر الجزر', desc: 'افتح المستوى 10 أو أعلى', fn: d => d.unlockedLevel >= 10 },
  { id: 's2000', name: 'نجم الطليعة', desc: 'اجمع 2000 نقطة', fn: d => d.bestScore >= 2000 }
];

const DRAFT_CARDS = [
  { name: 'شفرة واسعة', art: 'slash', desc: '+30% مدى هجوم قريب', apply: p => { p.slashRadius *= 1.3; } },
  { name: 'طاقة متفجرة', art: 'fire', desc: '+25% ضرر أسلحة', apply: p => { p.dmgMult += 0.25; } },
  { name: 'خفة مدار', art: 'feather', desc: '+15% سرعة واندفاع أسرع', apply: p => { p.spd *= 1.15; p.dashCdMax = Math.max(0.45, p.dashCdMax * 0.8); } },
  { name: 'ترميم فوري', art: 'heal', desc: 'استعادة 40 صحة + 15 طاقة', apply: p => { p.hp = Math.min(p.maxHp, p.hp + 40); p.energy = Math.min(100, p.energy + 15); } }
];

// ===== ENGINE STATE =====
const State = {
  running: false,
  paused: false,
  width: 360,
  height: 640,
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
  levelStage: 1,
  stageKills: 0,
  stageTarget: 6,
  bossSpawned: false,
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
  mentorTimer: 4.5,
  player: null,
  mentor: null,
  platforms: [],
  enemies: [],
  projectiles: [],
  particles: [],
  pickups: [],
  popups: [],
  cd: { bomb: 0, shield: 0, slow: 0, bolt: 0 },
  shieldTimer: 0,
  input: { left: false, right: false, jump: false, joyX: 0, joyY: 0 },
  stars: []
};

let selectedWorldsIsland = 1;
let pendingStoryAction = null;
let lastOutcomeWon = false;

function initStars() {
  State.stars = [0, 1, 2].map(layer => Array.from({ length: 48 }, (_, i) => ({
    x: ((i * 173 + layer * 89) % 1000) / 1000,
    y: ((i * 251 + layer * 61) % 1000) / 1000,
    r: 1.2 + layer * 0.95,
    sp: 0.16 + layer * 0.24,
    a: 0.28 + layer * 0.24
  })));
}
initStars();

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  State.width = Math.max(1, Math.floor(rect.width));
  State.height = Math.max(1, Math.floor(rect.height));
  State.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(State.width * State.dpr);
  canvas.height = Math.floor(State.height * State.dpr);
  ctx.setTransform(State.dpr, 0, 0, State.dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function buildPlatforms() {
  const groundY = State.worldH - 80;
  const isl = getIslandByLevel(State.levelStage);
  const shift = ((isl.id - 1) % 3) * 28;
  State.platforms = [
    { x: 0, y: groundY, w: State.worldW, h: 80, main: true },
    { x: 220 + shift, y: groundY - 125, w: 265, h: 18, main: false },
    { x: 640 - shift, y: groundY - 220, w: 295, h: 18, main: false },
    { x: 1060 + shift, y: groundY - 140, w: 275, h: 18, main: false },
    { x: 1450 - shift, y: groundY - 225, w: 270, h: 18, main: false }
  ];
}

function createPlayer() {
  const ch = CHARS.find(c => c.id === Save.data.char) || CHARS[0];
  const u = Save.data.upgrades;
  const maxHp = ch.hp + u.hp * 20;
  return {
    id: ch.id,
    x: State.worldW * 0.35,
    y: State.worldH - 130,
    vx: 0, vy: 0,
    r: 22,
    facing: 1,
    onGround: false,
    jumpsLeft: 2,
    coyoteTimer: 0,
    jumpBuffer: 0,
    maxHp,
    hp: maxHp,
    energy: 100,
    baseDmg: ch.dmg + u.dmg * 6,
    dmgMult: 1,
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

function createMentor() {
  return {
    x: State.worldW * 0.35 - 52,
    y: State.worldH - 130,
    vx: 0, vy: 0,
    r: 19,
    facing: 1,
    atkCd: 1.1,
    guardPulse: 0
  };
}

function showMentorTip(msg, duration = 3.6) {
  const el = $('mentorBanner');
  $('mentorText').textContent = msg;
  el.classList.remove('hidden');
  State.mentorTimer = duration;
}

function addPopup(x, y, text, color = '#38f8ff') {
  State.popups.push({ x, y, text, color, life: 0.75 });
}

function addShockwave(x, y, maxR, color) {
  State.shockwaves.push({ x, y, r: 8, maxR, color, life: 0.28, maxLife: 0.28 });
}

function addLaserBeam(x1, y1, x2, y2, color) {
  State.beams.push({ x1, y1, x2, y2, color, life: 0.16, maxLife: 0.16 });
}

function addChainBolt(x1, y1, x2, y2) {
  State.bolts.push({ x1, y1, x2, y2, life: 0.22, maxLife: 0.22 });
}

function spawnParticles(x, y, color, count = 10, speed = 220) {
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2);
    const sp = rand(40, speed);
    State.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: rand(3, 6.5),
      color,
      life: rand(0.25, 0.55),
      maxLife: 0.55
    });
  }
}

function triggerDashOrParry() {
  const p = State.player;
  if (!p || !State.running || State.paused) return;
  if (p.dashCd > 0) return;

  let parriedAny = false;
  for (const pr of State.projectiles) {
    if (pr.fromEnemy && Math.hypot(pr.x - p.x, pr.y - p.y) <= 108) {
      pr.fromEnemy = false;
      pr.color = '#4ade80';
      pr.vx = -pr.vx * 1.5;
      pr.vy = -pr.vy * 1.5;
      pr.dmg = p.baseDmg * (1.85 + Save.data.upgrades.parry * 0.25);
      pr.life = 2.0;
      parriedAny = true;
    }
  }

  for (const e of State.enemies) {
    if ((e.state === 'windup' || e.state === 'attack') && Math.hypot(e.x - p.x, e.y - p.y) <= 98) {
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
    p.energy = Math.min(100, p.energy + 28);
    State.hitstop = 0.045;
    State.shake = 10;
    addShockwave(p.x, p.y, 76, '#4ade80');
    Sound.parry();
    addPopup(p.x, p.y - 38, 'PARRY!', '#4ade80');
    spawnParticles(p.x, p.y, '#4ade80', 14, 280);
    showMentorTip('ارتداد رائع! أعد الهجمة أو اضغط أثناء فترة استشفاء العدو.', 3.2);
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
}

function triggerAttack() {
  const p = State.player;
  if (!p || !State.running || State.paused) return;

  const w = WEAPONS.find(item => item.id === Save.data.weapon) || WEAPONS[0];
  const isLaser = w.id === 'laser';

  if (p.slashCd <= 0 && !isLaser) {
    p.slashCd = 0.28;
    p.slashArc = { x: p.x, y: p.y, dir: p.facing, r: p.slashRadius * 0.85, life: 0.12 };
    Sound.slash();
    const meleeDmg = p.baseDmg * p.dmgMult * (State.combo >= 6 ? 1.35 : 1);
    for (const e of State.enemies) {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      if (Math.hypot(dx, dy) <= p.slashRadius * 0.85 + e.r && dx * p.facing >= -16) {
        damageEnemy(e, meleeDmg, p.facing * 240);
        p.energy = Math.min(100, p.energy + 10);
      }
    }
  }

  if (p.shootCd <= 0) {
    p.shootCd = w.rate;
    const startX = p.x + p.facing * 30;
    const startY = p.y - 4;

    if (isLaser) {
      Sound.laser();
      const maxLen = 580;
      const endX = clamp(startX + p.facing * maxLen, 20, State.worldW - 20);
      addLaserBeam(startX, startY, endX, startY, '#fb7185');
      spawnParticles(startX + p.facing * 12, startY, '#fb7185', 6, 180);
      for (const e of [...State.enemies]) {
        const withinX = p.facing > 0 ? (e.x >= startX - 10 && e.x <= endX + e.r) : (e.x <= startX + 10 && e.x >= endX - e.r);
        if (withinX && Math.abs(e.y - startY) <= e.r + 24) {
          damageEnemy(e, p.baseDmg * 1.25 * p.dmgMult, p.facing * 185);
          spawnParticles(e.x, e.y, '#fb7185', 10, 240);
          p.energy = Math.min(100, p.energy + 8);
        }
      }
      return;
    }

    if (w.id === 'meteor') Sound.meteor();
    else if (w.id === 'volt') Sound.volt();
    else Sound.shoot();

    const baseAngle = p.facing > 0 ? 0 : Math.PI;
    const orbColor = w.id === 'shotgun' ? '#fbbf24' : w.id === 'meteor' ? '#fb923c' : w.id === 'volt' ? '#fde047' : p.color;
    for (let i = 0; i < w.count; i++) {
      const offset = w.count === 1 ? 0 : (i - (w.count - 1) / 2) * w.spread;
      const ang = baseAngle + offset;
      State.projectiles.push({
        x: startX,
        y: startY,
        vx: Math.cos(ang) * w.speed,
        vy: Math.sin(ang) * w.speed,
        r: w.id === 'meteor' ? 11 : w.id === 'shotgun' ? 6 : 7,
        dmg: p.baseDmg * (w.id === 'meteor' ? 1.45 : w.id === 'volt' ? 0.65 : 0.82) * p.dmgMult,
        fromEnemy: false,
        color: orbColor,
        trail: [],
        life: 1.35
      });
    }
  }
}

function triggerJump() {
  const p = State.player;
  if (!p || !State.running || State.paused) return;
  p.jumpBuffer = 0.14;
}

function useAbility(id) {
  const p = State.player;
  if (!p || !State.running || State.paused) return;
  if (!Save.data.unlockedAbilities.includes(id) || State.cd[id] > 0) return;

  if (id === 'bomb') {
    State.cd.bomb = 8;
    State.shake = 18;
    State.hitstop = 0.045;
    addShockwave(p.x, p.y, 195, '#fbbf24');
    addShockwave(p.x, p.y, 130, '#fb7185');
    Sound.explode();
    spawnParticles(p.x, p.y, '#fde047', 28, 380);
    spawnParticles(p.x, p.y, '#fb7185', 16, 260);
    for (const e of [...State.enemies]) {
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
    toast('درع الطاقة نشط');
  } else if (id === 'slow') {
    State.cd.slow = 10;
    State.slowTimer = 3.0;
    addShockwave(p.x, p.y, 210, '#c084fc');
    spawnParticles(p.x, p.y, '#e879f9', 18, 190);
    Sound.play(320, 0.25, 'sine', 0.14, 150);
    toast('تباطؤ الزمن مفعل');
  } else if (id === 'bolt') {
    State.cd.bolt = 6;
    Sound.bolt();
    const near = [...State.enemies]
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
      .slice(0, 5);
    let prevX = p.x, prevY = p.y - 6;
    for (const e of near) {
      addChainBolt(prevX, prevY, e.x, e.y);
      prevX = e.x;
      prevY = e.y;
      damageEnemy(e, p.baseDmg * 1.7, 0);
      addShockwave(e.x, e.y, 52, '#fde047');
      spawnParticles(e.x, e.y, '#fde047', 12, 240);
    }
  }
}

function spawnEnemy(forceBoss = false) {
  const p = State.player;
  if (!p) return;
  const isl = getIslandByLevel(State.levelStage);
  const side = Math.random() < 0.5 ? -1 : 1;
  const spawnOnPlat = !forceBoss && Math.random() < 0.35 && State.platforms.length > 1;
  const chosenPlat = spawnOnPlat ? State.platforms[1 + Math.floor(Math.random() * (State.platforms.length - 1))] : null;
  const x = chosenPlat
    ? rand(chosenPlat.x + 24, chosenPlat.x + chosenPlat.w - 24)
    : clamp(p.x + side * rand(280, 520), 70, State.worldW - 70);
  const y = chosenPlat ? chosenPlat.y - 28 : State.worldH - 130;
  const roll = Math.random();
  const isBoss = forceBoss || (State.levelStage % 10 === 0 && !State.bossSpawned);

  let kind = 'rusher';
  if (isBoss) kind = 'boss';
  else if (roll > 0.65) kind = 'shooter';
  else if (roll > 0.35) kind = 'jumper';

  const scale = 1 + (State.levelStage - 1) * 0.08;
  const cfg = kind === 'boss'
    ? { hp: 310 * scale, r: 36, spd: 165, color: isl.bossColor, dmg: 22 }
    : kind === 'shooter'
    ? { hp: 50 * scale, r: 20, spd: 125, color: '#e879f9', dmg: 14 }
    : kind === 'jumper'
    ? { hp: 56 * scale, r: 20, spd: 215, color: '#fb923c', dmg: 16 }
    : { hp: 44 * scale, r: 20, spd: 235 * Math.min(1.5, 1 + State.levelStage * 0.015), color: isl.accent, dmg: 13 };

  if (kind === 'boss') {
    State.bossSpawned = true;
    showMentorTip(`حذار! ${isl.bossName} دخل الساحة — راقب تحضيره وارتدّ ضرباته!`, 4.2);
  }

  State.enemies.push({
    kind,
    x, y,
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
    hitFlash: 0
  });
}

function computeEarnedStars() {
  const p = State.player;
  const hpRatio = p ? p.hp / Math.max(1, p.maxHp) : 0;
  if (hpRatio >= 0.55 || State.combo >= 5) return 3;
  if (hpRatio >= 0.25) return 2;
  return 1;
}

function completeStage() {
  const stars = computeEarnedStars();
  const prev = Save.data.levelStars[State.levelStage] || 0;
  if (stars > prev) Save.data.levelStars[State.levelStage] = stars;
  if (State.levelStage < 100 && State.levelStage + 1 > Save.data.unlockedLevel) {
    Save.data.unlockedLevel = State.levelStage + 1;
  }
  State.runCoins += 20 + stars * 10;
  if (State.levelStage % 10 === 0) State.runGems += 1;
  endRunScreen(true, stars);
}

function damageEnemy(e, amount, knockX) {
  e.hp -= amount;
  e.hitFlash = 0.09;
  e.vx += knockX;
  addPopup(e.x, e.y - e.r - 22, Math.round(amount), '#fde047');
  spawnParticles(e.x, e.y, e.color, 6, 170);

  if (e.hp <= 0) {
    const idx = State.enemies.indexOf(e);
    if (idx !== -1) State.enemies.splice(idx, 1);
    State.kills++;
    State.stageKills++;
    State.combo = Math.min(12, State.combo + 1);
    State.comboTimer = 3.2;
    const pts = (e.kind === 'boss' ? 500 : 95) * State.combo;
    State.score += pts;
    State.runCoins += e.kind === 'boss' ? 40 : 8;
    if (e.kind === 'boss' || Math.random() < 0.08) State.runGems++;
    State.xp += e.kind === 'boss' ? 45 : 14;
    addShockwave(e.x, e.y, e.kind === 'boss' ? 110 : 52, e.color);
    Sound.explode();
    spawnParticles(e.x, e.y, e.color, e.kind === 'boss' ? 32 : 14, 290);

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

    if (State.levelStage % 10 === 0 && e.kind === 'boss') {
      completeStage();
    } else if (State.levelStage % 10 !== 0 && State.stageKills >= State.stageTarget) {
      completeStage();
    }
  }
}

function damagePlayer(dmg) {
  const p = State.player;
  if (!p || p.invuln > 0 || State.shieldTimer > 0) return;

  if (State.mentor && State.mentor.guardPulse <= 0 && Math.random() < 0.25) {
    State.mentor.guardPulse = 0.45;
    addShockwave(State.mentor.x, State.mentor.y, 56, '#4ade80');
    addPopup(State.mentor.x, State.mentor.y - 28, 'حماية المرشد!', '#4ade80');
    showMentorTip('تصدّيتُ لهجمة قريبة! استخدم الاندفاع أو الصد ولا تبقَ في المنتصف.', 3.2);
    return;
  }

  p.hp = Math.max(0, p.hp - dmg);
  p.invuln = 0.75;
  State.combo = 1;
  State.shake = 12;
  State.hitstop = 0.035;
  addShockwave(p.x, p.y, 48, '#ff4d6d');
  Sound.hit();
  spawnParticles(p.x, p.y, '#ff4d6d', 12, 220);
  if (p.hp < p.maxHp * 0.35) {
    showMentorTip('صحتك منخفضة! اجمع كرات الشفاء أو فعّل درع الطاقة.', 3.4);
  }
  if (navigator.vibrate && Save.data.settings.vibe > 0) {
    try { navigator.vibrate(Math.round(Save.data.settings.vibe * 0.4)); } catch (_) {}
  }
  if (p.hp <= 0) endRunScreen(false, 0);
}

function stepMentor(dt, enemyDt) {
  const m = State.mentor;
  const p = State.player;
  if (!m || !p) return;

  m.guardPulse = Math.max(0, m.guardPulse - dt);
  m.atkCd = Math.max(0, m.atkCd - enemyDt);

  const desiredX = clamp(p.x - p.facing * 54, 50, State.worldW - 50);
  m.vx = lerp(m.vx, (desiredX - m.x) * 6.5, Math.min(1, dt * 10));
  m.facing = p.facing;

  for (const pr of State.projectiles) {
    if (pr.fromEnemy && m.guardPulse <= 0 && Math.hypot(pr.x - m.x, pr.y - m.y) < 44) {
      pr.fromEnemy = false;
      pr.color = '#4ade80';
      pr.vx = -pr.vx * 1.25;
      pr.vy = -pr.vy * 1.25;
      pr.dmg = p.baseDmg * 0.75;
      m.guardPulse = 0.35;
      addShockwave(m.x, m.y, 40, '#4ade80');
      Sound.play(920, 0.07, 'sine', 0.1, 1320);
    }
  }

  if (m.atkCd <= 0 && State.enemies.length > 0) {
    const target = State.enemies.find(e => Math.hypot(e.x - m.x, e.y - m.y) < 260);
    if (target) {
      m.atkCd = 1.65;
      const ang = Math.atan2(target.y - m.y, target.x - m.x);
      State.projectiles.push({
        x: m.x + m.facing * 16,
        y: m.y - 4,
        vx: Math.cos(ang) * 560,
        vy: Math.sin(ang) * 560,
        r: 5,
        dmg: p.baseDmg * 0.45,
        fromEnemy: false,
        color: '#4ade80',
        trail: [],
        life: 0.75
      });
    }
  }

  const mPrevY = m.y;
  m.vy += 1650 * dt;
  m.x = clamp(m.x + m.vx * dt, m.r + 16, State.worldW - m.r - 16);
  m.y += m.vy * dt;
  for (const pl of State.platforms) {
    const withinX = m.x + m.r * 0.5 > pl.x && m.x - m.r * 0.5 < pl.x + pl.w;
    if (withinX && m.vy >= 0 && mPrevY + m.r <= pl.y + 10 && m.y + m.r >= pl.y) {
      m.y = pl.y - m.r;
      m.vy = 0;
    }
  }
}

function stepSimulation(dt) {
  const p = State.player;
  if (!p) return;

  State.time += dt;
  if (State.mentorTimer > 0) {
    State.mentorTimer -= dt;
    if (State.mentorTimer <= 0) $('mentorBanner').classList.add('hidden');
  }
  if (State.comboTimer > 0) {
    State.comboTimer -= dt;
    if (State.comboTimer <= 0) State.combo = 1;
  }

  for (const k of Object.keys(State.cd)) {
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

  let moveX = State.input.joyX;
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
  const prevY = p.y;
  p.y += p.vy * dt;
  p.onGround = false;

  for (const pl of State.platforms) {
    const withinX = p.x + p.r * 0.6 > pl.x && p.x - p.r * 0.6 < pl.x + pl.w;
    if (withinX && p.vy >= 0 && prevY + p.r <= pl.y + 10 && p.y + p.r >= pl.y) {
      p.y = pl.y - p.r;
      p.vy = 0;
      p.onGround = true;
      p.jumpsLeft = 2;
    }
  }

  const enemyDt = State.slowTimer > 0 ? dt * 0.42 : dt;
  stepMentor(dt, enemyDt);

  if (State.levelStage % 10 === 0 && !State.bossSpawned) {
    spawnEnemy(true);
  } else {
    State.spawnTimer -= enemyDt;
    const remaining = Math.max(0, State.stageTarget - State.stageKills);
    if (State.spawnTimer <= 0 && State.enemies.length < Math.min(remaining, 5 + Math.min(5, Math.floor(State.levelStage / 12)))) {
      spawnEnemy(false);
      State.spawnTimer = Math.max(0.7, 1.75 - (State.levelStage % 10) * 0.07);
    }
  }

  for (const e of State.enemies) {
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.stateTimer += enemyDt;
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const distX = Math.abs(dx);

    if (e.state === 'chase') {
      const dir = dx >= 0 ? 1 : -1;
      const spdMult = e.kind === 'shooter' && distX < 180 ? -0.65 : 1;
      e.vx = lerp(e.vx, dir * e.spd * spdMult, Math.min(1, enemyDt * 8));

      if ((e.kind === 'jumper' || e.kind === 'shooter') && dy < -65 && distX < 340 && e.stateTimer > 1.2 && e.onGround) {
        e.vy = -620;
        e.onGround = false;
        e.stateTimer = 0;
      }

      if (e.kind === 'boss' && e.stateTimer > 1.35) {
        e.bossPattern = (e.bossPattern + 1) % 3;
        e.state = 'windup';
        e.stateTimer = 0;
      } else if ((e.kind === 'shooter' && distX < 470 && e.stateTimer > 1.45) ||
                 ((e.kind === 'rusher' || e.kind === 'jumper') && distX < 255 && e.stateTimer > 1.35)) {
        e.state = 'windup';
        e.stateTimer = 0;
      }
    } else if (e.state === 'windup') {
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 14));
      if (e.stateTimer >= 0.42) {
        e.state = 'attack';
        e.stateTimer = 0;
        const dir = dx >= 0 ? 1 : -1;
        if (e.kind === 'shooter') {
          const ang = Math.atan2(p.y - e.y, p.x - e.x);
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
            e.vx = dir * (e.spd * 2.65);
          } else if (e.bossPattern === 1) {
            e.vy = -620;
            e.vx = dir * (e.spd * 1.4);
            addShockwave(e.x, e.y + e.r, 85, e.color);
          } else {
            for (const spread of [-0.22, 0, 0.22]) {
              const ang = Math.atan2(p.y - e.y, p.x - e.x) + spread;
              State.projectiles.push({
                x: e.x, y: e.y - 6,
                vx: Math.cos(ang) * 310,
                vy: Math.sin(ang) * 310,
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
          e.vx = dir * (e.spd * 1.9);
        } else {
          e.vx = dir * (e.spd * 2.45);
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

    const ePrevY = e.y;
    e.vy += 1650 * enemyDt;
    e.x = clamp(e.x + e.vx * enemyDt, e.r + 16, State.worldW - e.r - 16);
    e.y += e.vy * enemyDt;
    e.onGround = false;

    for (const pl of State.platforms) {
      const withinX = e.x + e.r * 0.5 > pl.x && e.x - e.r * 0.5 < pl.x + pl.w;
      if (withinX && e.vy >= 0 && ePrevY + e.r <= pl.y + 10 && e.y + e.r >= pl.y) {
        e.y = pl.y - e.r;
        e.vy = 0;
        e.onGround = true;
      }
    }

    if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) {
      damagePlayer(e.dmg);
    }
  }

  State.projectiles = State.projectiles.filter(pr => {
    const m = pr.fromEnemy && State.slowTimer > 0 ? 0.42 : 1;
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
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 320 * dt;
    pt.life -= dt;
    return pt.life > 0;
  });

  State.shockwaves = State.shockwaves.filter(sw => {
    sw.r = lerp(sw.r, sw.maxR, Math.min(1, dt * 14));
    sw.life -= dt;
    return sw.life > 0;
  });

  State.beams = State.beams.filter(bm => {
    bm.life -= dt;
    return bm.life > 0;
  });

  State.bolts = State.bolts.filter(bl => {
    bl.life -= dt;
    return bl.life > 0;
  });

  State.pickups = State.pickups.filter(pk => {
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

  State.popups = State.popups.filter(pop => {
    pop.y -= 38 * dt;
    pop.life -= dt;
    return pop.life > 0;
  });

  const viewW = State.width / State.zoom;
  const viewH = State.height / State.zoom;
  const targetCamX = clamp(p.x - viewW * 0.45, 0, Math.max(0, State.worldW - viewW));
  const targetCamY = clamp(p.y - viewH * 0.65, 0, Math.max(0, State.worldH - viewH));
  State.camX = lerp(State.camX, targetCamX, Math.min(1, dt * 8));
  State.camY = lerp(State.camY, targetCamY, Math.min(1, dt * 8));
  State.shake = Math.max(0, State.shake - dt * 35);

  const isl = getIslandByLevel(State.levelStage);
  $('hpVal').textContent = Math.ceil(p.hp);
  $('maxHpVal').textContent = p.maxHp;
  $('energyVal').textContent = Math.round(p.energy);
  $('hpBar').style.width = `${(p.hp / p.maxHp) * 100}%`;
  $('energyBar').style.width = `${clamp(p.energy, 0, 100)}%`;
  $('xpBar').style.width = `${(State.xp / State.xpNeed) * 100}%`;
  $('stageHudTitle').textContent = `المستوى ${State.levelStage}/100`;
  $('stageHudSub').textContent = State.levelStage % 10 === 0
    ? `زعيم: ${isl.bossName}`
    : `${isl.name} • ${State.stageKills}/${State.stageTarget}`;
  $('lvVal').textContent = State.level;
  $('comboVal').textContent = `x${State.combo}`;
  $('scoreVal').textContent = State.score;
  $('coinVal').textContent = Save.data.coins + State.runCoins;
  $('gemVal').textContent = Save.data.gems + State.runGems;

  for (const ab of ABILITY_META) {
    const btn = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
    if (!btn) continue;
    const cdEl = btn.querySelector('.cd');
    cdEl.style.transform = `scaleY(${clamp(State.cd[ab.id] / ab.cd, 0, 1)})`;
  }
}

function drawJoint(x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawMentor(m) {
  const step = Math.sin(State.time * 14 + m.x * 0.02) * 8;
  ctx.save();
  ctx.translate(m.x, m.y + 4);
  ctx.scale(m.facing, 1);

  // Mentor tactical cape
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -9);
  ctx.lineTo(-20, -2 + Math.sin(State.time * 12) * 3);
  ctx.stroke();

  // Legs
  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-3, 6);
  ctx.lineTo(-5 - step * 0.5, 19);
  ctx.moveTo(3, 6);
  ctx.lineTo(5 + step * 0.5, 19);
  ctx.stroke();

  // Torso
  ctx.fillStyle = '#064e3b';
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 2;
  ctx.fillRect(-9, -10, 18, 16);
  ctx.strokeRect(-9, -10, 18, 16);

  // Head
  ctx.fillStyle = '#dcfce7';
  ctx.beginPath();
  ctx.arc(0, -16, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Guard shield
  ctx.strokeStyle = '#4ade80';
  ctx.fillStyle = m.guardPulse > 0 ? 'rgba(74,222,128,0.35)' : 'rgba(74,222,128,0.14)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(11, -3, 12, -0.9, 0.9);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawVanguard(p) {
  const moving = Math.abs(p.vx) > 22;
  const runCycle = State.time * 18;
  const hipSwing = moving ? Math.sin(runCycle) * 14 : Math.sin(State.time * 3.5) * 1.5;
  const kneeSwing = moving ? Math.max(-6, Math.cos(runCycle) * 12) : 2;
  const liftAir = !p.onGround ? clamp(p.vy * -0.014, -10, 8) : 0;
  const lean = clamp(p.vx * 0.0006, -0.24, 0.24);
  const recoil = p.shootCd > 0 ? -3.5 : 0;

  ctx.save();
  ctx.translate(p.x, p.y + 4);
  if (p.invuln > 0 && Math.floor(State.time * 24) % 2 === 0) ctx.globalAlpha = 0.5;

  const shGrad = ctx.createRadialGradient(0, 22, 2, 0, 22, 24);
  shGrad.addColorStop(0, 'rgba(0,0,0,0.52)');
  shGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(0, 22, 24, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(lean);
  ctx.scale(p.facing, 1);

  const trailLen = p.dashTimer > 0 ? 46 : (moving ? 28 : 15) + Math.sin(State.time * 22) * 4;
  ctx.strokeStyle = p.dashTimer > 0 ? '#fde047' : p.accent;
  ctx.lineWidth = p.id === 'warden' ? 5.5 : 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, -10);
  ctx.quadraticCurveTo(-22, -16 - Math.sin(State.time * 14) * 5, -14 - trailLen, -6 + Math.cos(State.time * 16) * 6);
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

  const bHipX = -4, bHipY = 7;
  const bKneeX = bHipX - hipSwing * 0.65, bKneeY = bHipY + 8 + liftAir * 0.4;
  const bFootX = bKneeX - hipSwing * 0.55 - kneeSwing * 0.25, bFootY = 21 + liftAir;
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

  const bShX = -4, bShY = -8;
  const bElbX = bShX + hipSwing * 0.45, bElbY = bShY + 7;
  const bHandX = bElbX + hipSwing * 0.35, bHandY = bElbY + 6;
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bShX, bShY);
  ctx.lineTo(bElbX, bElbY);
  ctx.lineTo(bHandX, bHandY);
  ctx.stroke();
  drawJoint(bElbX, bElbY, 2.2, '#64748b');

  const torsoGrad = ctx.createLinearGradient(-12, -11, 12, 8);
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

  const fHipX = 4, fHipY = 7;
  const fKneeX = fHipX + hipSwing * 0.65, fKneeY = fHipY + 8 + liftAir * 0.4;
  const fFootX = fKneeX + hipSwing * 0.55, fFootY = 21 + liftAir;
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

  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 1.5;
  ctx.fillRect(15, -4, 15, 7);
  ctx.strokeRect(15, -4, 15, 7);
  ctx.fillStyle = p.color;
  ctx.fillRect(29, -2.5, 6, 4);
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
  const dir = State.player && State.player.x < e.x ? -1 : 1;
  const step = Math.sin(State.time * 15 + e.x * 0.02) * 10;
  const bodyCol = e.hitFlash > 0 ? '#ffffff' : e.color;
  const s = e.kind === 'boss' ? 1.35 : 1;

  ctx.save();
  ctx.translate(e.x, e.y + 4);

  const eShGrad = ctx.createRadialGradient(0, e.r + 3, 2, 0, e.r + 3, e.r * 1.05);
  eShGrad.addColorStop(0, 'rgba(0,0,0,0.48)');
  eShGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = eShGrad;
  ctx.beginPath();
  ctx.ellipse(0, e.r + 3, e.r * 0.95, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (e.state === 'windup') {
    const ratio = clamp(e.stateTimer / 0.42, 0, 1);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 16 - ratio * 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fde047';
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
  } else {
    const legLift = e.kind === 'jumper' && !e.onGround ? -6 : 0;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(-4 * s, 7 * s);
    ctx.lineTo(-6 * s - step * 0.6, 15 * s + legLift);
    ctx.lineTo(-8 * s - step, (e.r + 2) * s + legLift);
    ctx.stroke();

    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-12 * s, -11 * s);
    ctx.lineTo(12 * s, -11 * s);
    ctx.lineTo(9 * s, 8 * s);
    ctx.lineTo(-9 * s, 8 * s);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 5.5 * s;
    ctx.beginPath();
    ctx.moveTo(4 * s, 7 * s);
    ctx.lineTo(6 * s + step * 0.6, 15 * s + legLift);
    ctx.lineTo(8 * s + step, (e.r + 2) * s + legLift);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(1 * s, -17 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d1e';
    ctx.fillRect(3 * s, -19 * s, 7 * s, 4 * s);
    ctx.fillStyle = e.state === 'windup' ? '#fde047' : bodyCol;
    ctx.fillRect(5 * s, -18 * s, 4 * s, 2 * s);
  }

  const bw = e.r * 1.9;
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(-bw / 2, -e.r - 22, bw, 4.5);
  ctx.fillStyle = e.kind === 'boss' ? '#facc15' : '#ff4d6d';
  ctx.fillRect(-bw / 2, -e.r - 22, bw * clamp(e.hp / e.maxHp, 0, 1), 4.5);
  ctx.restore();
}

function renderFrame() {
  const isl = getIslandByLevel(State.running ? State.levelStage : Save.data.unlockedLevel);
  const bg = ctx.createLinearGradient(0, 0, 0, State.height);
  bg.addColorStop(0, isl.bgTop);
  bg.addColorStop(0.55, isl.bgMid);
  bg.addColorStop(1, isl.bgTop);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, State.width, State.height);

  const pulse = 0.08 + Math.sin(State.time * 1.6) * 0.03;
  const neb1 = ctx.createRadialGradient(State.width * 0.25, State.height * 0.28, 12, State.width * 0.25, State.height * 0.28, State.width * 0.48);
  neb1.addColorStop(0, `${isl.accent}24`);
  neb1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, State.width, State.height);

  const driftX = State.running ? State.camX : State.time * 24;
  const driftY = State.running ? State.camY : Math.sin(State.time * 0.7) * 14;
  for (const layer of State.stars) {
    for (const s of layer) {
      const sx = (((s.x * State.width * 1.6 - driftX * s.sp) % State.width) + State.width) % State.width;
      const sy = (((s.y * State.height * 1.4 - driftY * s.sp) % State.height) + State.height) % State.height;
      const twinkle = s.a * (0.75 + 0.25 * Math.sin(State.time * 4 + s.x * 40));
      ctx.fillStyle = `rgba(215,242,255,${twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  const shX = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  const shY = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  ctx.scale(State.zoom, State.zoom);
  ctx.translate(-State.camX + shX, -State.camY + shY);

  for (let gx = 180; gx < State.worldW; gx += 380) {
    ctx.fillStyle = 'rgba(24, 40, 82, 0.36)';
    ctx.fillRect(gx, State.worldH - 260, 28, 180);
    ctx.fillStyle = `${isl.accent}26`;
    ctx.fillRect(gx + 11, State.worldH - 245, 6, 150);
  }

  for (const pl of State.platforms) {
    ctx.fillStyle = isl.platBody;
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = isl.platTop;
    ctx.fillRect(pl.x, pl.y, pl.w, 3.5);
  }

  for (const pk of State.pickups) {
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

  if (State.mentor) drawMentor(State.mentor);
  for (const e of State.enemies) drawEnemy(e);

  if (State.player) {
    drawVanguard(State.player);
    const arc = State.player.slashArc;
    if (arc) {
      ctx.save();
      ctx.globalAlpha = clamp(arc.life / 0.12, 0, 1) * 0.55;
      ctx.strokeStyle = '#38f8ff';
      ctx.lineWidth = 3;
      const base = arc.dir > 0 ? -0.6 : Math.PI - 0.6;
      ctx.beginPath();
      ctx.arc(arc.x, arc.y, arc.r, base, base + 1.2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Additive lighting pass
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const bm of State.beams) {
    const alpha = clamp(bm.life / bm.maxLife, 0, 1);
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 20 * alpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bm.x1, bm.y1);
    ctx.lineTo(bm.x2, bm.y2);
    ctx.stroke();

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4 * alpha;
    ctx.beginPath();
    ctx.moveTo(bm.x1, bm.y1);
    ctx.lineTo(bm.x2, bm.y2);
    ctx.stroke();
  }

  for (const bl of State.bolts) {
    const alpha = clamp(bl.life / bl.maxLife, 0, 1);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bl.x1, bl.y1);
    ctx.lineTo(lerp(bl.x1, bl.x2, 0.5) + rand(-12, 12), lerp(bl.y1, bl.y2, 0.5) + rand(-12, 12));
    ctx.lineTo(bl.x2, bl.y2);
    ctx.stroke();
  }

  for (const sw of State.shockwaves) {
    const alpha = clamp(sw.life / sw.maxLife, 0, 1);
    ctx.globalAlpha = alpha * 0.45;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 5 * alpha;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (const pr of State.projectiles) {
    if (pr.trail && pr.trail.length > 1) {
      for (let i = 0; i < pr.trail.length; i++) {
        const tPt = pr.trail[i];
        const ratio = (i + 1) / pr.trail.length;
        ctx.globalAlpha = ratio * 0.35;
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(tPt.x, tPt.y, pr.r * ratio * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = pr.color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const pt of State.particles) {
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1) * 0.85;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }

  ctx.restore();

  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  for (const pop of State.popups) {
    ctx.globalAlpha = clamp(pop.life / 0.75, 0, 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}

// ===== MAIN LOOP =====
let lastTime = performance.now();

function tick(now) {
  const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  if (!State.running) {
    State.time += rawDt;
  } else if (!State.paused) {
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

// ===== STORY & WORLDS SCREENS =====
function showOverlay(id) {
  document.querySelectorAll('.overlay').forEach(s => s.classList.add('hidden'));
  if (id) $(id).classList.remove('hidden');
}

function openStoryForIsland(islId, afterFn) {
  const isl = ISLANDS.find(i => i.id === islId) || ISLANDS[0];
  pendingStoryAction = afterFn || (() => { refreshMenu(); showOverlay('screenMenu'); });
  $('storyBadge').textContent = isl.id === 1 ? 'المستوى 1 • مشهد البداية مع المرشد' : `الجزيرة ${isl.id}/10 • مستويات ${(isl.id - 1) * 10 + 1}–${isl.id * 10}`;
  $('storyTitle').textContent = `جزيرة ${isl.name}`;
  $('storyArtBox').innerHTML = buildStorySceneSvg(isl);
  $('storyMentorLine').textContent = `المرشد: "${isl.mentorLine}"`;
  $('storyNarrative').textContent = isl.story;
  showOverlay('screenStory');
}

function renderWorlds() {
  const strip = $('islandsStrip');
  strip.innerHTML = '';
  for (const isl of ISLANDS) {
    const pill = document.createElement('button');
    pill.className = 'isl-pill' + (isl.id === selectedWorldsIsland ? ' active' : '');
    pill.textContent = `${isl.id}. ${isl.name} (★${getIslandStars(isl.id)})`;
    pill.onclick = () => {
      selectedWorldsIsland = isl.id;
      renderWorlds();
    };
    strip.appendChild(pill);
  }

  const curIsl = ISLANDS.find(i => i.id === selectedWorldsIsland) || ISLANDS[0];
  const earned = getIslandStars(curIsl.id);
  const bossUnlocked = earned >= curIsl.gateStars;
  $('islandGateInfo').innerHTML = `
    <span>بوابة الزعيم (المستوى ${curIsl.id * 10} — ${curIsl.bossName}): <strong>${earned} / ${curIsl.gateStars} ★</strong></span>
    <span>${bossUnlocked ? '✅ بوابة الزعيم مفتوحة' : `🔒 اجمع ${curIsl.gateStars} نجوم في الجزيرة`}</span>
  `;

  const grid = $('levelsGrid');
  grid.innerHTML = '';
  const startLv = (curIsl.id - 1) * 10 + 1;
  for (let i = 0; i < 10; i++) {
    const lv = startLv + i;
    const unlocked = isLevelUnlocked(lv);
    const stars = Save.data.levelStars[lv] || 0;
    const isBoss = (i === 9);
    const tile = document.createElement('div');
    tile.className = 'lv-tile' + (isBoss ? ' boss-tile' : '') + (!unlocked ? ' locked' : '');
    const starText = isBoss ? (unlocked ? '👑 زعيم' : `🔒 ${curIsl.gateStars}★`) : ('★'.repeat(stars) + '☆'.repeat(3 - stars));
    tile.innerHTML = `<span class="num">${lv}</span><span class="stars">${starText}</span><span class="tag-mini">${isBoss ? curIsl.bossName : `م${i + 1}`}</span>`;
    tile.onclick = () => {
      if (!unlocked) {
        toast(isBoss ? `تحتاج ${curIsl.gateStars} نجوم لفتح الزعيم` : 'أنهِ المستوى السابق أولاً');
        return;
      }
      beginStage(lv);
    };
    grid.appendChild(tile);
  }
}

function refreshMenu() {
  $('menuCoins').textContent = Save.data.coins;
  $('menuGems').textContent = Save.data.gems;
  $('menuBest').textContent = Save.data.bestScore;
  $('menuNextLv').textContent = Save.data.unlockedLevel;
}

function evaluateAchievements() {
  for (const a of ACHIEVEMENTS) {
    if (!Save.data.achievements[a.id] && a.fn(Save.data)) {
      Save.data.achievements[a.id] = true;
      Save.data.coins += 120;
      toast(`إنجاز: ${a.name} (+120 🪙)`);
    }
  }
  Save.save();
}

function beginStage(lv) {
  Sound.ensure();
  hydrateAbilityIcons();
  State.levelStage = clamp(lv, 1, 100);
  const isl = getIslandByLevel(State.levelStage);
  buildPlatforms();
  State.player = createPlayer();
  State.mentor = createMentor();
  State.enemies = [];
  State.projectiles = [];
  State.particles = [];
  State.shockwaves = [];
  State.beams = [];
  State.bolts = [];
  State.pickups = [];
  State.popups = [];
  State.stageKills = 0;
  State.stageTarget = 5 + ((State.levelStage - 1) % 10);
  State.bossSpawned = false;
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

  showOverlay(null);
  $('hud').classList.remove('hidden');
  $('pauseBtn').classList.remove('hidden');
  $('abilitiesBar').classList.remove('hidden');
  $('touchControls').classList.remove('hidden');
  showMentorTip(isl.mentorTip, 4.2);
  Sound.startMusic();
}

function startRunFromLv(lv) {
  const isl = getIslandByLevel(lv);
  const isFirstOfIsland = ((lv - 1) % 10 === 0);
  if (isFirstOfIsland) {
    openStoryForIsland(isl.id, () => beginStage(lv));
  } else {
    beginStage(lv);
  }
}

function endRunScreen(won, stars = 0) {
  lastOutcomeWon = won;
  State.running = false;
  State.paused = false;
  Sound.stopMusic();
  $('mentorBanner').classList.add('hidden');
  if (won) Sound.levelup(); else Sound.gameover();
  hideToast();

  Save.data.coins += State.runCoins;
  Save.data.gems += State.runGems;
  Save.data.bestScore = Math.max(Save.data.bestScore, State.score);
  Save.data.bestWave = Math.max(Save.data.bestWave, State.levelStage);
  Save.data.totalKills += State.kills;
  evaluateAchievements();
  Save.save();

  $('hud').classList.add('hidden');
  $('pauseBtn').classList.add('hidden');
  $('abilitiesBar').classList.add('hidden');
  $('touchControls').classList.add('hidden');

  const h = $('ovHeading');
  h.textContent = won ? `اكتمل المستوى ${State.levelStage}` : 'سقطت الطليعة';
  h.className = won ? 'win-title' : 'danger-title';
  $('ovStarsRow').textContent = won ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : '☆☆☆';
  $('ovLevel').textContent = `${State.levelStage}/100`;
  $('ovScore').textContent = State.score;
  $('ovKills').textContent = State.kills;
  $('ovGain').textContent = `🪙 +${State.runCoins} • 💎 +${State.runGems}`;

  const nextLv = Math.min(100, State.levelStage + 1);
  $('btnNextLevel').classList.toggle('hidden', !won || !isLevelUnlocked(nextLv));
  showOverlay('screenOver');
}

function openLevelup() {
  State.paused = true;
  Sound.levelup();
  const grid = $('levelupGrid');
  grid.innerHTML = '';
  const picks = [...DRAFT_CARDS].sort(() => Math.random() - 0.5).slice(0, 3);
  for (const c of picks) {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `<div class="art-box">${artSvg(c.art)}</div><div class="nm">${c.name}</div><div class="ds">${c.desc}</div>`;
    div.onclick = () => {
      if (State.player) c.apply(State.player);
      State.paused = false;
      showOverlay(null);
      toast(c.name);
    };
    grid.appendChild(div);
  }
  showOverlay('screenLevelup');
}

let currentShopTab = 'upgrades';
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
      const div = document.createElement('div');
      div.className = 'card' + (maxed ? ' owned' : '');
      div.innerHTML = `<div class="art-box">${artSvg(u.art)}</div><div class="nm">${u.name} (${lvl}/${u.max})</div><div class="ds">${u.desc}</div><div class="pr">${maxed ? 'مكتمل' : `🪙 ${cost}`}</div>`;
      div.onclick = () => {
        if (maxed) return;
        if (Save.data.coins < cost) { toast('عملات غير كافية'); return; }
        Save.data.coins -= cost;
        Save.data.upgrades[u.id] = lvl + 1;
        Save.save();
        Sound.pickup();
        renderShop();
      };
      grid.appendChild(div);
    }
  } else if (currentShopTab === 'weapons') {
    for (const w of WEAPONS) {
      const owned = Save.data.ownedWeapons.includes(w.id);
      const eq = Save.data.weapon === w.id;
      const div = document.createElement('div');
      div.className = 'card' + (owned ? ' owned' : '') + (eq ? ' equipped' : '');
      div.innerHTML = `<div class="art-box">${artSvg(w.art)}</div><div class="nm">${w.name}</div><div class="ds">${w.desc}</div><div class="pr">${eq ? 'مجهّز' : owned ? 'تجهيز' : `🪙 ${w.price} • 💎 ${w.gems}`}</div>`;
      div.onclick = () => {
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
    }
  } else {
    for (const ab of ABILITY_META) {
      const has = Save.data.unlockedAbilities.includes(ab.id);
      const div = document.createElement('div');
      div.className = 'card' + (has ? ' owned' : '');
      div.innerHTML = `<div class="art-box">${artSvg(ab.art)}</div><div class="nm">${ab.name}</div><div class="ds">${ab.desc}</div><div class="pr">${has ? 'مفتوحة' : `🪙 ${ab.price}`}</div>`;
      div.onclick = () => {
        if (has) return;
        if (Save.data.coins < ab.price) { toast('عملات غير كافية'); return; }
        Save.data.coins -= ab.price;
        Save.data.unlockedAbilities.push(ab.id);
        Save.save();
        Sound.pickup();
        renderShop();
      };
      grid.appendChild(div);
    }
  }
}

function renderChars() {
  const grid = $('charsGrid');
  grid.innerHTML = '';
  for (const c of CHARS) {
    const sel = Save.data.char === c.id;
    const div = document.createElement('div');
    div.className = 'card' + (sel ? ' equipped' : '');
    div.innerHTML = `<div class="art-box">${artSvg(c.art)}</div><div class="nm">${c.name}</div><div class="ds">${c.desc}</div><div class="pr">${sel ? 'مختارة' : 'اختيار'}</div>`;
    div.onclick = () => {
      Save.data.char = c.id;
      Save.save();
      toast(`تم اختيار ${c.name}`);
      renderChars();
    };
    grid.appendChild(div);
  }
}

function renderAchiev() {
  const grid = $('achievGrid');
  grid.innerHTML = '';
  for (const a of ACHIEVEMENTS) {
    const done = !!Save.data.achievements[a.id];
    const div = document.createElement('div');
    div.className = 'card' + (done ? ' owned' : '');
    div.innerHTML = `<div><div class="nm">${a.name}</div><div class="ds">${a.desc}</div></div><div class="pr">${done ? '✅ مفتوح' : '🔒 مغلق'}</div>`;
    grid.appendChild(div);
  }
}

function renderStats() {
  const d = Save.data;
  const totalStars = Object.values(d.levelStars || {}).reduce((a, b) => a + b, 0);
  const rows = [
    ['أعلى مستوى مفتوح', `${d.unlockedLevel}/100`],
    ['إجمالي النجوم', `${totalStars}/300`],
    ['أعلى نتيجة', d.bestScore],
    ['إجمالي القتلات', d.totalKills],
    ['إجمالي الصد', d.totalParries],
    ['عدد الجولات', d.totalGames],
    ['العملات الحالية', d.coins],
    ['الجواهر الحالية', d.gems]
  ];
  $('statsBox').innerHTML = rows.map(([k, v]) => `<div class="stat-item"><span>${k}</span><strong>${v}</strong></div>`).join('');
}

// ===== CONTROLS WIRING =====
$('btnStartPlay').onclick = () => startRunFromLv(Save.data.unlockedLevel);
$('btnOpenWorlds').onclick = () => {
  selectedWorldsIsland = getIslandByLevel(Save.data.unlockedLevel).id;
  renderWorlds();
  showOverlay('screenWorlds');
};
$('btnReplayStory').onclick = () => openStoryForIsland(selectedWorldsIsland, () => {
  renderWorlds();
  showOverlay('screenWorlds');
});
$('btnStoryProceed').onclick = () => {
  const fn = pendingStoryAction;
  pendingStoryAction = null;
  if (fn) fn();
};
$('btnStorySkip').onclick = () => {
  const fn = pendingStoryAction;
  pendingStoryAction = null;
  if (fn) fn();
};

$('btnOpenShop').onclick = () => { renderShop(); showOverlay('screenShop'); };
$('btnOpenChars').onclick = () => { renderChars(); showOverlay('screenChars'); };
$('btnOpenAchiev').onclick = () => { evaluateAchievements(); renderAchiev(); showOverlay('screenAchiev'); };
$('btnOpenStats').onclick = () => { renderStats(); showOverlay('screenStats'); };
$('btnOpenSettings').onclick = () => {
  $('rngMusic').value = Save.data.settings.music;
  $('rngSfx').value = Save.data.settings.sfx;
  $('rngVibe').value = Save.data.settings.vibe;
  showOverlay('screenSettings');
};

document.querySelectorAll('.back-btn[data-back]').forEach(b => {
  b.onclick = () => { refreshMenu(); showOverlay(b.dataset.back); };
});

document.querySelectorAll('.tab[data-shop]').forEach(t => {
  t.onclick = () => {
    document.querySelectorAll('.tab[data-shop]').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    currentShopTab = t.dataset.shop;
    renderShop();
  };
});

$('pauseBtn').onclick = () => {
  if (!State.running) return;
  State.paused = !State.paused;
  showOverlay(State.paused ? 'screenPause' : null);
};
$('btnResume').onclick = () => { State.paused = false; showOverlay(null); };
$('btnRestartPause').onclick = () => { showOverlay(null); beginStage(State.levelStage); };
$('btnExitToMenu').onclick = () => {
  State.running = false;
  State.paused = false;
  Sound.stopMusic();
  $('mentorBanner').classList.add('hidden');
  $('hud').classList.add('hidden');
  $('pauseBtn').classList.add('hidden');
  $('abilitiesBar').classList.add('hidden');
  $('touchControls').classList.add('hidden');
  refreshMenu();
  showOverlay('screenMenu');
};

$('btnNextLevel').onclick = () => startRunFromLv(Math.min(100, State.levelStage + 1));
$('btnRetryGame').onclick = () => beginStage(State.levelStage);
$('btnOverWorlds').onclick = () => {
  selectedWorldsIsland = getIslandByLevel(State.levelStage).id;
  renderWorlds();
  showOverlay('screenWorlds');
};
$('btnOverMenu').onclick = () => { refreshMenu(); showOverlay('screenMenu'); };

$('rngMusic').oninput = e => { Save.data.settings.music = +e.target.value; Save.save(); };
$('rngSfx').oninput = e => { Save.data.settings.sfx = +e.target.value; Save.save(); };
$('rngVibe').oninput = e => { Save.data.settings.vibe = +e.target.value; Save.save(); };

$('btnExportSave').onclick = () => {
  const blob = new Blob([JSON.stringify(Save.data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'nebula_vanguard_save.json';
  a.click();
};
$('btnImportSave').onclick = () => {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.json';
  inp.onchange = ev => {
    const f = ev.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        Save.data = { ...DEFAULT_SAVE, ...JSON.parse(r.result) };
        Save.save();
        toast('تم استيراد الحفظ');
      } catch (_) { toast('ملف غير صالح'); }
    };
    r.readAsText(f);
  };
  inp.click();
};
$('btnResetSave').onclick = () => { if (confirm('تصفير كل التقدم؟')) Save.reset(); };

$('btnAtk').addEventListener('pointerdown', e => { e.preventDefault(); triggerAttack(); });
$('btnJump').addEventListener('pointerdown', e => { e.preventDefault(); triggerJump(); });
$('btnDashParry').addEventListener('pointerdown', e => { e.preventDefault(); triggerDashOrParry(); });

for (const ab of ABILITY_META) {
  const el = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
  if (el) el.addEventListener('pointerdown', e => { e.preventDefault(); useAbility(ab.id); });
}

const stickZone = $('stickZone');
const stickKnob = $('stickKnob');
let stickPointerId = null;

stickZone.addEventListener('pointerdown', e => {
  e.preventDefault();
  stickPointerId = e.pointerId;
  stickZone.setPointerCapture(e.pointerId);
  updateStick(e.clientX, e.clientY);
});
stickZone.addEventListener('pointermove', e => {
  if (e.pointerId !== stickPointerId) return;
  updateStick(e.clientX, e.clientY);
});
function releaseStick(e) {
  if (e.pointerId !== stickPointerId) return;
  stickPointerId = null;
  State.input.joyX = 0;
  State.input.joyY = 0;
  stickKnob.style.transform = 'translate(-50%,-50%)';
}
stickZone.addEventListener('pointerup', releaseStick);
stickZone.addEventListener('pointercancel', releaseStick);

function updateStick(cx, cy) {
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
  if (k === 'arrowup' || k === 'w' || k === ' ') { State.input.jump = true; e.preventDefault(); }
  if (k === 'f' || k === 'j') triggerAttack();
  if (k === 'shift' || k === 'k') triggerDashOrParry();
  if (k === '1') useAbility('bomb');
  if (k === '2') useAbility('shield');
  if (k === '3') useAbility('slow');
  if (k === '4') useAbility('bolt');
  if (k === 'escape' || k === 'p') $('pauseBtn').click();
});
window.addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') State.input.left = false;
  if (k === 'arrowright' || k === 'd') State.input.right = false;
  if (k === 'arrowup' || k === 'w' || k === ' ') State.input.jump = false;
});

hydrateAbilityIcons();
refreshMenu();
})();
