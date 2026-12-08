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
  toast._tm = setTimeout(() => t.classList.remove('show'), 1700);
}

function hideToast() {
  const t = $('toast');
  if (!t) return;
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

// ===== HIGH-CRAFT VECTOR ARTWORKS (SVG) =====
function artSvg(kind) {
  const map = {
    blaster: `<svg viewBox="0 0 68 46"><defs><linearGradient id="gBl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><path d="M10 18 L36 16 L54 20 L54 26 L36 28 L12 28 Z" fill="#1e293b" stroke="url(#gBl)" stroke-width="1.8"/><rect x="20" y="19" width="18" height="6" rx="2" fill="url(#gBl)"/><path d="M15 28 L11 39 L20 39 L23 28 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.3"/><circle cx="48" cy="23" r="4" fill="#e0f2fe"/><circle cx="48" cy="23" r="2" fill="#38f8ff"/></svg>`,
    shotgun: `<svg viewBox="0 0 68 46"><defs><linearGradient id="gSh" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs><path d="M8 16 L36 15 L36 29 L10 29 Z" fill="#1e293b" stroke="url(#gSh)" stroke-width="1.8"/><rect x="36" y="14" width="20" height="4" rx="1.5" fill="#fde047"/><rect x="36" y="20" width="22" height="4.5" rx="1.5" fill="#fb923c"/><rect x="36" y="26.5" width="20" height="4" rx="1.5" fill="#f97316"/><path d="M14 29 L9 39 L19 39 L23 29 Z" fill="#0f172a" stroke="#fbbf24" stroke-width="1.3"/></svg>`,
    laser: `<svg viewBox="0 0 68 46"><path d="M8 17 L32 16 L42 19 L42 27 L32 29 L9 29 Z" fill="#18181b" stroke="#fb7185" stroke-width="1.8"/><rect x="16" y="20" width="16" height="5" rx="2" fill="#e11d48"/><line x1="42" y1="22.5" x2="63" y2="22.5" stroke="#fb7185" stroke-width="5" stroke-linecap="round" opacity="0.55"/><line x1="42" y1="22.5" x2="63" y2="22.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/></svg>`,
    meteor: `<svg viewBox="0 0 68 46"><defs><radialGradient id="gMe" cx="65%" cy="45%" r="55%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#fb923c"/><stop offset="100%" stop-color="#dc2626"/></radialGradient></defs><path d="M8 23 Q28 8 48 15 Q38 30 14 33 Z" fill="url(#gMe)" opacity="0.88"/><circle cx="48" cy="19" r="8.5" fill="url(#gMe)" stroke="#fff7ed" stroke-width="1.6"/><circle cx="50" cy="17" r="3" fill="#ffffff"/><path d="M10 15 L25 16 M12 31 L27 28" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    volt: `<svg viewBox="0 0 68 46"><defs><linearGradient id="gVo" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#eab308"/></linearGradient></defs><rect x="8" y="17" width="25" height="11" rx="3" fill="#1e1b4b" stroke="url(#gVo)" stroke-width="1.8"/><polygon points="36,9 47,19 39,21 52,35 33,24 41,21" fill="url(#gVo)" stroke="#ffffff" stroke-width="1.1"/></svg>`,
    bomb: `<svg viewBox="0 0 68 46"><defs><radialGradient id="gBo" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></radialGradient></defs><circle cx="31" cy="26" r="12" fill="url(#gBo)" stroke="#fde68a" stroke-width="2"/><path d="M40 16 L48 8" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/><polygon points="51,4 53,8 57,9 53,11 51,15 49,11 45,9 49,8" fill="#fb7185"/></svg>`,
    shield: `<svg viewBox="0 0 68 46"><defs><linearGradient id="gSi" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a5f3fc"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><path d="M34 6 L51 12 V25 C51 34 42 39 34 42 C26 39 17 34 17 25 V12 Z" fill="rgba(56,248,255,0.22)" stroke="url(#gSi)" stroke-width="2.4"/><path d="M34 12 L45 16 V25 C45 31 39 35 34 37" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.85"/></svg>`,
    slow: `<svg viewBox="0 0 68 46"><defs><radialGradient id="gSl" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="60%" stop-color="#a855f7"/><stop offset="100%" stop-color="#3b0764"/></radialGradient></defs><circle cx="34" cy="25" r="13.5" fill="url(#gSl)" stroke="#e879f9" stroke-width="2.2"/><path d="M34 16 V25 L41 29" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round"/><rect x="29" y="5" width="10" height="3.5" rx="1.5" fill="#c084fc"/></svg>`,
    bolt: `<svg viewBox="0 0 68 46"><polygon points="38,5 17,26 31,26 26,41 49,18 34,18" fill="#fde047" stroke="#ffffff" stroke-width="1.5"/></svg>`,
    vanguard: `<svg viewBox="0 0 68 46"><path d="M34 5 L50 24 L41 39 L34 34 L27 39 L18 24 Z" fill="#0f172a" stroke="#22f6ff" stroke-width="2.2"/><path d="M24 21 L34 12 L44 21 L34 30 Z" fill="rgba(34,246,255,0.2)" stroke="#c084fc" stroke-width="1.6"/><circle cx="34" cy="21" r="4" fill="#ffffff"/></svg>`,
    striker: `<svg viewBox="0 0 68 46"><polygon points="34,4 53,22 38,26 42,41 22,23 36,19" fill="#1e1b4b" stroke="#ff5cf4" stroke-width="2.2"/><circle cx="35" cy="21" r="3.8" fill="#fde047"/></svg>`,
    warden: `<svg viewBox="0 0 68 46"><path d="M17 9 H51 V24 C51 34 34 41 34 41 C34 41 17 34 17 24 Z" fill="#052e16" stroke="#4ade80" stroke-width="2.4"/><rect x="31" y="15" width="6" height="16" rx="1.5" fill="#86efac"/><rect x="26" y="20" width="16" height="6" rx="1.5" fill="#86efac"/></svg>`,
    hp: `<svg viewBox="0 0 68 46"><path d="M34 38 C34 38 13 26 13 15 C13 9 19 6 24 6 C28 6 32 9 34 12 C36 9 40 6 44 6 C49 6 55 9 55 15 C55 26 34 38 34 38 Z" fill="#fb7185" stroke="#ffe4e6" stroke-width="1.7"/></svg>`,
    dmg: `<svg viewBox="0 0 68 46"><line x1="16" y1="36" x2="49" y2="9" stroke="#38f8ff" stroke-width="4" stroke-linecap="round"/><line x1="51" y1="36" x2="18" y2="9" stroke="#c084fc" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="22.5" r="4.5" fill="#fde047"/></svg>`,
    spd: `<svg viewBox="0 0 68 46"><path d="M12 16 H42 C48 16 51 13 51 9 C51 6 48 4 44 4" fill="none" stroke="#38f8ff" stroke-width="2.6" stroke-linecap="round"/><path d="M10 25 H50 C55 25 58 28 58 32 C58 35 55 37 51 37" fill="none" stroke="#4ade80" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    parry: `<svg viewBox="0 0 68 46"><polygon points="34,5 40,17 53,23 40,29 34,41 28,29 15,23 28,17" fill="#4ade80" stroke="#ffffff" stroke-width="1.6"/></svg>`,
    slash: `<svg viewBox="0 0 68 46"><path d="M14 36 Q35 7 55 10 Q40 23 22 38 Z" fill="#38f8ff" stroke="#ffffff" stroke-width="1.5"/></svg>`,
    fire: `<svg viewBox="0 0 68 46"><path d="M34 6 C43 16 50 22 50 30 A16 16 0 0 1 18 30 C18 22 26 16 34 6 Z" fill="#fb923c" stroke="#fde047" stroke-width="1.6"/></svg>`,
    feather: `<svg viewBox="0 0 68 46"><path d="M15 36 C22 18 37 9 53 8 C47 22 35 32 20 36 Z" fill="#c084fc" stroke="#ffffff" stroke-width="1.5"/></svg>`,
    heal: `<svg viewBox="0 0 68 46"><rect x="14" y="10" width="40" height="26" rx="7" fill="#064e3b" stroke="#4ade80" stroke-width="2.2"/><rect x="31" y="15" width="6" height="16" rx="1.5" fill="#86efac"/><rect x="26" y="20" width="16" height="6" rx="1.5" fill="#86efac"/></svg>`
  };
  return map[kind] || map.vanguard;
}

function buildStorySceneSvg(isl) {
  return `<svg viewBox="0 0 520 146"><defs><linearGradient id="scBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${isl.bgTop}"/><stop offset="100%" stop-color="${isl.bgMid}"/></linearGradient></defs><rect width="520" height="146" fill="url(#scBg)"/><circle cx="100" cy="38" r="34" fill="${isl.accent}" opacity="0.22"/><circle cx="420" cy="44" r="40" fill="${isl.bossColor}" opacity="0.22"/><rect x="0" y="106" width="520" height="40" fill="${isl.platBody}"/><line x1="0" y1="106" x2="520" y2="106" stroke="${isl.platTop}" stroke-width="3"/><g transform="translate(152,84)"><path d="M-8 -11 L-24 -3 L-11 4 Z" fill="#4ade80" opacity="0.78"/><line x1="-4" y1="7" x2="-8" y2="22" stroke="#86efac" stroke-width="4.5" stroke-linecap="round"/><line x1="4" y1="7" x2="8" y2="22" stroke="#dcfce7" stroke-width="4.5" stroke-linecap="round"/><polygon points="-10,-12 10,-12 8,8 -8,8" fill="#064e3b" stroke="#4ade80" stroke-width="2.2"/><circle cx="0" cy="-18" r="7" fill="#dcfce7" stroke="#4ade80" stroke-width="1.8"/><path d="M16 -16 C26 -12 26 4 16 10" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round"/></g><g transform="translate(232,84)"><path d="M-10 -11 L-28 -18 L-15 -3 Z" fill="#c084fc" opacity="0.82"/><line x1="-4" y1="7" x2="-9" y2="22" stroke="#64748b" stroke-width="5" stroke-linecap="round"/><line x1="4" y1="7" x2="9" y2="22" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/><polygon points="-11,-12 11,-12 8,8 -8,8" fill="#0f172a" stroke="${isl.accent}" stroke-width="2.4"/><path d="M-9 -14 Q0 -31 12 -20 L10 -12 Z" fill="#e0f2fe" stroke="${isl.accent}" stroke-width="2"/><line x1="10" y1="-4" x2="29" y2="-4" stroke="${isl.accent}" stroke-width="4" stroke-linecap="round"/></g><g transform="translate(396,76)"><polygon points="0,-28 26,6 15,30 -15,30 -26,6" fill="#180c24" stroke="${isl.bossColor}" stroke-width="2.6"/><polygon points="0,-14 11,-2 0,10 -11,-2" fill="${isl.bossColor}"/></g></svg>`;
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
  settings: { music: 60, sfx: 80, vibe: 45 }
};

const Save = {
  data: JSON.parse(JSON.stringify(DEFAULT_SAVE)),
  load() {
    try {
      const raw = localStorage.getItem('nebula_vanguard_save_v4');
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
    try { localStorage.setItem('nebula_vanguard_save_v4', JSON.stringify(this.data)); } catch (_) {}
  },
  reset() {
    try { localStorage.removeItem('nebula_vanguard_save_v4'); } catch (_) {}
    location.reload();
  }
};
Save.load();

// ===== AUDIO SYSTEM (MP3/WAV ASSETS + SOFT SYNTH FALLBACK) =====
const AUDIO_FILES = {
  bgm: ['assets/audio/bgm_space.mp3', 'assets/audio/bgm_space.wav', 'assets/audio/bgm_space.ogg'],
  shoot: ['assets/audio/shoot.wav', 'assets/audio/shoot.mp3', 'assets/audio/shoot.ogg'],
  laser: ['assets/audio/laser.wav', 'assets/audio/laser.mp3', 'assets/audio/laser.ogg'],
  hit: ['assets/audio/hit.wav', 'assets/audio/hit.mp3', 'assets/audio/hit.ogg'],
  dash: ['assets/audio/dash.wav', 'assets/audio/dash.mp3', 'assets/audio/dash.ogg']
};

const Sound = {
  ctx: null,
  bgmEl: null,
  sfxBank: {},
  inited: false,
  ensure() {
    if (!this.inited) {
      this.inited = true;
      try {
        this.bgmEl = new Audio();
        this.bgmEl.loop = true;
        this.bgmEl.preload = 'auto';
        this.tryLoadSource(this.bgmEl, AUDIO_FILES.bgm);

        for (const [key, list] of Object.entries(AUDIO_FILES)) {
          if (key === 'bgm') continue;
          const a = new Audio();
          a.preload = 'auto';
          this.tryLoadSource(a, list);
          this.sfxBank[key] = a;
        }
      } catch (_) {}
    }
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try { this.ctx = new AC(); } catch (_) {}
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.applyVolumes();
  },
  tryLoadSource(audioObj, candidates) {
    if (!audioObj || !candidates || !candidates.length) return;
    let idx = 0;
    const setNext = () => {
      if (idx >= candidates.length) return;
      audioObj.src = candidates[idx++];
      try { audioObj.load(); } catch (_) {}
    };
    audioObj.onerror = () => setNext();
    setNext();
  },
  applyVolumes() {
    const mVol = clamp((Save.data.settings.music || 0) / 100 * 0.75, 0, 0.85);
    const sVol = clamp((Save.data.settings.sfx || 0) / 100 * 0.9, 0, 1);
    if (this.bgmEl) this.bgmEl.volume = mVol;
    for (const a of Object.values(this.sfxBank)) {
      if (a) a.volume = sVol;
    }
  },
  playFileSfx(key) {
    this.ensure();
    const sVol = (Save.data.settings.sfx || 0) / 100;
    if (sVol <= 0.01) return false;
    const base = this.sfxBank[key];
    if (!base || !base.src) return false;
    try {
      const clone = base.cloneNode(true);
      clone.volume = clamp(sVol * 0.9, 0, 1);
      clone.currentTime = 0;
      const p = clone.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return true;
    } catch (_) {
      return false;
    }
  },
  playTone(freq, dur, type = 'sine', gainPeak = 0.05, slideTo = null) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const sVol = (Save.data.settings.sfx || 0) / 100;
    if (sVol <= 0.01) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainPeak * sVol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  },
  slash() {
    if (!this.playFileSfx('hit')) this.playTone(340, 0.08, 'sine', 0.06, 170);
  },
  shoot() {
    if (!this.playFileSfx('shoot')) this.playTone(540, 0.07, 'triangle', 0.06, 240);
  },
  laser() {
    if (!this.playFileSfx('laser')) this.playTone(760, 0.11, 'sine', 0.06, 280);
  },
  meteor() {
    if (!this.playFileSfx('laser')) this.playTone(320, 0.14, 'triangle', 0.07, 130);
  },
  volt() {
    if (!this.playFileSfx('shoot')) this.playTone(680, 0.07, 'sine', 0.06, 300);
  },
  dash() {
    if (!this.playFileSfx('dash')) this.playTone(460, 0.09, 'sine', 0.06, 720);
  },
  parry() {
    if (!this.playFileSfx('dash')) this.playTone(780, 0.12, 'sine', 0.07, 1120);
  },
  hit() {
    if (!this.playFileSfx('hit')) this.playTone(220, 0.1, 'triangle', 0.07, 95);
  },
  explode() {
    if (!this.playFileSfx('hit')) this.playTone(150, 0.18, 'sine', 0.08, 65);
  },
  bolt() {
    if (!this.playFileSfx('laser')) this.playTone(840, 0.1, 'sine', 0.06, 360);
  },
  pickup() {
    this.playTone(620, 0.09, 'sine', 0.06, 980);
  },
  levelup() {
    this.playTone(523.25, 0.12, 'sine', 0.07);
    setTimeout(() => this.playTone(659.25, 0.12, 'sine', 0.07), 80);
    setTimeout(() => this.playTone(783.99, 0.18, 'sine', 0.08, 1046.5), 160);
  },
  gameover() {
    this.playTone(392, 0.16, 'sine', 0.07, 261.63);
    setTimeout(() => this.playTone(261.63, 0.24, 'sine', 0.07, 150), 150);
  },
  startMusic() {
    this.ensure();
    if (!this.bgmEl || (Save.data.settings.music || 0) <= 0) return;
    this.applyVolumes();
    try {
      const p = this.bgmEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  },
  stopMusic() {
    if (this.bgmEl) {
      try { this.bgmEl.pause(); } catch (_) {}
    }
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

const CHAR_DRAFT_CARDS = [
  { kind: 'char', tag: 'بطاقة شخصية', name: 'نبض الحياة', art: 'hp', desc: '+25 صحة قصوى وترميم 45 دم مع نبضة شفاء', apply: p => { p.maxHp += 25; p.hp = Math.min(p.maxHp, p.hp + 45); addShockwave(p.x, p.y, 74, '#4ade80'); spawnParticles(p.x, p.y, '#4ade80', 14, 190); } },
  { kind: 'char', tag: 'بطاقة شخصية', name: 'خفة مدار', art: 'feather', desc: '+16% سرعة حركة واندفاع أسرع مع أثر مدار', apply: p => { p.spd *= 1.16; p.dashCdMax = Math.max(0.4, p.dashCdMax * 0.78); addShockwave(p.x, p.y, 68, '#c084fc'); spawnParticles(p.x, p.y, '#c084fc', 12, 210); } },
  { kind: 'char', tag: 'بطاقة شخصية', name: 'مكثف الطاقة', art: 'heal', desc: '+30 طاقة وتقليل انتظار القدرات 18%', apply: p => { p.energy = Math.min(100, p.energy + 30); for (const k of Object.keys(State.cd)) State.cd[k] *= 0.82; addShockwave(p.x, p.y, 72, '#38f8ff'); } },
  { kind: 'char', tag: 'بطاقة شخصية', name: 'نصل الارتداد', art: 'parry', desc: '+32% مدى الضربة القريبة وضرر الصد', apply: p => { p.slashRadius *= 1.32; p.parryBonus += 0.32; addShockwave(p.x, p.y, 82, '#4ade80'); } }
];

function getWeaponDraftCards() {
  const w = WEAPONS.find(item => item.id === Save.data.weapon) || WEAPONS[0];
  return [
    { kind: 'weap', tag: `سلاح: ${w.name}`, name: 'تواتر الفوهة', art: w.art, desc: `+25% سرعة إطلاق لـ (${w.name})`, apply: p => { p.fireRateMult *= 0.76; addShockwave(p.x, p.y, 58, '#fde047'); } },
    { kind: 'weap', tag: `سلاح: ${w.name}`, name: 'نواة الشحن', art: 'fire', desc: `+30% ضرر لـ (${w.name})`, apply: p => { p.dmgMult += 0.3; addShockwave(p.x, p.y, 64, '#fb923c'); } },
    { kind: 'weap', tag: `سلاح: ${w.name}`, name: 'حزمة مزدوجة', art: 'slash', desc: `+1 مقذوف أو حزمة إضافية لـ (${w.name})`, apply: p => { p.extraShots += 1; addShockwave(p.x, p.y, 66, '#38f8ff'); } }
  ];
}

function hydrateAbilityIcons() {
  for (const ab of ABILITY_META) {
    const btn = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
    if (!btn) continue;
    const iconEl = btn.querySelector('.ab-icon');
    if (iconEl) iconEl.innerHTML = artSvg(ab.art);
  }
}

// ===== ENGINE STATE =====
const State = {
  running: false, paused: false, stageCleared: false,
  width: 360, height: 640, dpr: Math.min(window.devicePixelRatio || 1, 2),
  zoom: 1.42, worldW: 1600, worldH: 900,
  time: 0, hitstop: 0, slowTimer: 0, shake: 0,
  shockwaves: [], beams: [], bolts: [],
  camX: 0, camY: 0,
  levelStage: 1, stageKills: 0, stageTarget: 5, bossSpawned: false,
  score: 0, runCoins: 0, runGems: 0, kills: 0,
  xp: 0, xpNeed: 60, level: 1, combo: 1, comboTimer: 0,
  spawnTimer: 0, mentorTimer: 4.5,
  player: null, mentor: null, platforms: [],
  enemies: [], projectiles: [], particles: [], pickups: [], popups: [],
  cd: { bomb: 0, shield: 0, slow: 0, bolt: 0 }, shieldTimer: 0,
  input: { left: false, right: false, jump: false, joyX: 0, joyY: 0 },
  stars: []
};

let selectedWorldsIsland = 1;
let pendingStoryAction = null;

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
  const shift = ((isl.id - 1) % 3) * 22;
  State.platforms = [
    { x: 0, y: groundY, w: State.worldW, h: 80, main: true },
    { x: 240 + shift, y: groundY - 120, w: 250, h: 18, main: false },
    { x: 640 - shift, y: groundY - 210, w: 280, h: 18, main: false },
    { x: 1050 + shift, y: groundY - 130, w: 255, h: 18, main: false }
  ];
}

function createPlayer() {
  const ch = CHARS.find(c => c.id === Save.data.char) || CHARS[0];
  const u = Save.data.upgrades;
  const maxHp = ch.hp + u.hp * 20;
  return {
    id: ch.id, x: State.worldW * 0.42, y: State.worldH - 130,
    vx: 0, vy: 0, r: 22, facing: 1, onGround: false, jumpsLeft: 2,
    coyoteTimer: 0, jumpBuffer: 0, maxHp, hp: maxHp, energy: 100,
    baseDmg: ch.dmg + u.dmg * 6, dmgMult: 1, fireRateMult: 1, extraShots: 0, parryBonus: 0,
    spd: ch.spd + u.spd * 25, slashCd: 0, shootCd: 0, dashCd: 0, dashCdMax: 1.0,
    dashTimer: 0, parryWindow: 0, invuln: 0, slashRadius: 74, slashArc: null, landSquash: 0,
    color: ch.color, accent: ch.accent
  };
}

function createMentor() {
  return { x: State.worldW * 0.42 - 54, y: State.worldH - 130, vx: 0, vy: 0, r: 19, facing: 1, atkCd: 1.0, guardPulse: 0 };
}

function showMentorTip(msg, duration = 3.6) {
  const el = $('mentorBanner');
  if (!el || !$('mentorText')) return;
  $('mentorText').textContent = msg;
  el.classList.remove('hidden');
  State.mentorTimer = duration;
}

function addPopup(x, y, text, color = '#38f8ff') { State.popups.push({ x, y, text, color, life: 0.75 }); }
function addShockwave(x, y, maxR, color) { State.shockwaves.push({ x, y, r: 8, maxR, color, life: 0.28, maxLife: 0.28 }); }
function addLaserBeam(x1, y1, x2, y2, color) { State.beams.push({ x1, y1, x2, y2, color, life: 0.16, maxLife: 0.16 }); }
function addChainBolt(x1, y1, x2, y2) { State.bolts.push({ x1, y1, x2, y2, life: 0.22, maxLife: 0.22 }); }

function spawnParticles(x, y, color, count = 10, speed = 220) {
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2);
    const sp = rand(40, speed);
    State.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: rand(3, 6.5), color, life: rand(0.25, 0.55), maxLife: 0.55 });
  }
}

function triggerDashOrParry() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;
  if (p.dashCd > 0) return;

  let parriedAny = false;
  for (const pr of State.projectiles) {
    if (pr.fromEnemy && Math.hypot(pr.x - p.x, pr.y - p.y) <= 115) {
      pr.fromEnemy = false;
      pr.color = '#4ade80';
      pr.vx = -pr.vx * 1.5;
      pr.vy = -pr.vy * 1.5;
      pr.dmg = p.baseDmg * (1.85 + Save.data.upgrades.parry * 0.25 + p.parryBonus);
      pr.life = 2.0;
      parriedAny = true;
    }
  }

  for (const e of [...State.enemies]) {
    if ((e.state === 'windup' || e.state === 'attack') && Math.hypot(e.x - p.x, e.y - p.y) <= 106) {
      e.state = 'recover';
      e.stateTimer = 0;
      e.vx = (e.x >= p.x ? 1 : -1) * 260;
      damageEnemy(e, p.baseDmg * (1.25 + Save.data.upgrades.parry * 0.25 + p.parryBonus), (e.x >= p.x ? 1 : -1) * 260);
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
  Sound.dash();
  spawnParticles(p.x, p.y, p.color, 8, 160);
}

function triggerAttack() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;

  const w = WEAPONS.find(item => item.id === Save.data.weapon) || WEAPONS[0];
  const isLaser = w.id === 'laser';

  if (p.slashCd <= 0 && !isLaser) {
    p.slashCd = 0.28;
    p.slashArc = { x: p.x, y: p.y, dir: p.facing, r: p.slashRadius * 0.88, life: 0.12 };
    Sound.slash();
    const meleeDmg = p.baseDmg * p.dmgMult * (State.combo >= 6 ? 1.35 : 1);
    for (const e of [...State.enemies]) {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      if (Math.hypot(dx, dy) <= p.slashRadius * 0.88 + e.r && dx * p.facing >= -16) {
        damageEnemy(e, meleeDmg, p.facing * 240);
        p.energy = Math.min(100, p.energy + 10);
      }
    }
  }

  if (p.shootCd <= 0) {
    p.shootCd = Math.max(0.08, w.rate * p.fireRateMult);
    const startX = p.x + p.facing * 32;
    const startY = p.y - 4;

    if (isLaser) {
      Sound.laser();
      const maxLen = 580;
      const endX = clamp(startX + p.facing * maxLen, 20, State.worldW - 20);
      const beamOffsets = p.extraShots > 0 ? [-7, 7] : [0];
      for (const offY of beamOffsets) addLaserBeam(startX, startY + offY, endX, startY + offY, '#fb7185');
      spawnParticles(startX + p.facing * 12, startY, '#fb7185', 6, 180);
      for (const e of [...State.enemies]) {
        const withinX = p.facing > 0 ? (e.x >= startX - 10 && e.x <= endX + e.r) : (e.x <= startX + 10 && e.x >= endX - e.r);
        if (withinX && Math.abs(e.y - startY) <= e.r + 24 + p.extraShots * 6) {
          damageEnemy(e, p.baseDmg * (1.25 + p.extraShots * 0.22) * p.dmgMult, p.facing * 185);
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
    const totalShots = w.count + p.extraShots;
    const spreadStep = totalShots > 1 ? Math.max(0.08, w.spread || 0.09) : 0;
    for (let i = 0; i < totalShots; i++) {
      const offset = totalShots === 1 ? 0 : (i - (totalShots - 1) / 2) * spreadStep;
      const ang = baseAngle + offset;
      State.projectiles.push({
        x: startX, y: startY,
        vx: Math.cos(ang) * w.speed, vy: Math.sin(ang) * w.speed,
        r: w.id === 'meteor' ? 11 + Math.min(4, p.extraShots) : w.id === 'shotgun' ? 6 : 7,
        dmg: p.baseDmg * (w.id === 'meteor' ? 1.45 : w.id === 'volt' ? 0.65 : 0.85) * p.dmgMult,
        fromEnemy: false, color: orbColor, trail: [], life: 1.35
      });
    }
  }
}

function triggerJump() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;
  p.jumpBuffer = 0.14;
}

function useAbility(id) {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;
  if (!Save.data.unlockedAbilities.includes(id) || State.cd[id] > 0) return;

  if (id === 'bomb') {
    State.cd.bomb = 8; State.shake = 18; State.hitstop = 0.045;
    addShockwave(p.x, p.y, 195, '#fbbf24'); addShockwave(p.x, p.y, 130, '#fb7185');
    Sound.explode(); spawnParticles(p.x, p.y, '#fde047', 28, 380); spawnParticles(p.x, p.y, '#fb7185', 16, 260);
    for (const e of [...State.enemies]) if (Math.hypot(e.x - p.x, e.y - p.y) <= 270) damageEnemy(e, p.baseDmg * 2.2, (e.x >= p.x ? 1 : -1) * 320);
  } else if (id === 'shield') {
    State.cd.shield = 12; State.shieldTimer = 4.5; p.invuln = Math.max(p.invuln, 1.0);
    addShockwave(p.x, p.y, 76, '#38f8ff'); spawnParticles(p.x, p.y, '#38f8ff', 16, 210); Sound.parry(); toast('درع الطاقة نشط');
  } else if (id === 'slow') {
    State.cd.slow = 10; State.slowTimer = 3.0;
    addShockwave(p.x, p.y, 210, '#c084fc'); spawnParticles(p.x, p.y, '#e879f9', 18, 190); Sound.dash(); toast('تباطؤ الزمن مفعل');
  } else if (id === 'bolt') {
    State.cd.bolt = 6; Sound.bolt();
    const near = [...State.enemies].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 5);
    let prevX = p.x, prevY = p.y - 6;
    for (const e of near) {
      addChainBolt(prevX, prevY, e.x, e.y); prevX = e.x; prevY = e.y;
      damageEnemy(e, p.baseDmg * 1.7, 0); addShockwave(e.x, e.y, 52, '#fde047'); spawnParticles(e.x, e.y, '#fde047', 12, 240);
    }
  }
}

function spawnEnemy(forceBoss = false) {
  const p = State.player;
  if (!p || State.stageCleared) return;
  const isl = getIslandByLevel(State.levelStage);
  const side = Math.random() < 0.5 ? -1 : 1;
  const spawnOnPlat = !forceBoss && Math.random() < 0.28 && State.platforms.length > 1;
  const chosenPlat = spawnOnPlat ? State.platforms[1 + Math.floor(Math.random() * (State.platforms.length - 1))] : null;
  const x = chosenPlat ? rand(chosenPlat.x + 24, chosenPlat.x + chosenPlat.w - 24) : clamp(p.x + side * rand(180, 320), 90, State.worldW - 90);
  const y = chosenPlat ? chosenPlat.y - 28 : State.worldH - 130;
  const roll = Math.random();
  const isBoss = forceBoss || (State.levelStage % 10 === 0 && !State.bossSpawned);

  let kind = 'rusher';
  if (isBoss) kind = 'boss';
  else if (roll > 0.65) kind = 'shooter';
  else if (roll > 0.35) kind = 'jumper';

  const scale = 1 + (State.levelStage - 1) * 0.08;
  const cfg = kind === 'boss'
    ? { hp: 290 * scale, r: 36, spd: 165, color: isl.bossColor, dmg: 20 }
    : kind === 'shooter'
    ? { hp: 46 * scale, r: 20, spd: 130, color: '#e879f9', dmg: 13 }
    : kind === 'jumper'
    ? { hp: 50 * scale, r: 20, spd: 215, color: '#fb923c', dmg: 14 }
    : { hp: 40 * scale, r: 20, spd: 235 * Math.min(1.45, 1 + State.levelStage * 0.012), color: isl.accent, dmg: 12 };

  if (kind === 'boss') {
    State.bossSpawned = true;
    showMentorTip(`حذار! ${isl.bossName} دخل الساحة — راقب تحضيره وارتدّ ضرباته!`, 4.2);
  }

  State.enemies.push({
    kind, islandId: isl.id, x, y, vx: 0, vy: 0, r: cfg.r,
    hp: cfg.hp, maxHp: cfg.hp, spd: cfg.spd, dmg: cfg.dmg, color: cfg.color,
    state: 'chase', stateTimer: 0, bossPattern: 0, enraged: false, hitFlash: 0,
    onGround: false, stridePhase: rand(0, Math.PI * 2)
  });
}

function computeEarnedStars() {
  const p = State.player;
  const hpRatio = p ? p.hp / Math.max(1, p.maxHp) : 0;
  if (hpRatio >= 0.55 || State.combo >= 4) return 3;
  if (hpRatio >= 0.25) return 2;
  return 1;
}

function checkStageWinCondition() {
  if (!State.running || State.stageCleared) return false;
  if (State.levelStage % 10 === 0) {
    if (State.bossSpawned && !State.enemies.some(e => e.kind === 'boss')) {
      completeStage();
      return true;
    }
  } else if (State.stageKills >= State.stageTarget) {
    completeStage();
    return true;
  }
  return false;
}

function completeStage() {
  if (State.stageCleared) return;
  State.stageCleared = true;
  const stars = computeEarnedStars();
  const prev = Save.data.levelStars[State.levelStage] || 0;
  if (stars > prev) Save.data.levelStars[State.levelStage] = stars;
  if (State.levelStage < 100 && State.levelStage + 1 > Save.data.unlockedLevel) Save.data.unlockedLevel = State.levelStage + 1;
  State.runCoins += 25 + stars * 10;
  if (State.levelStage % 10 === 0) State.runGems += 1;
  endRunScreen(true, stars);
}

function damageEnemy(e, amount, knockX) {
  e.hp -= amount;
  e.hitFlash = 0.09;
  e.vx += knockX;
  if (e.kind === 'boss' && !e.enraged && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
    e.enraged = true; e.spd *= 1.24;
    addShockwave(e.x, e.y, 120, '#ff4d6d'); spawnParticles(e.x, e.y, '#ff4d6d', 24, 320);
    addPopup(e.x, e.y - e.r - 34, 'غضب الزعيم!', '#ff4d6d');
    showMentorTip('الزعيم دخل مرحلة الغضب! هجماته أسرع فاحذر وتجنّب التسرع.', 3.6);
  }
  addPopup(e.x, e.y - e.r - 22, Math.round(amount), '#fde047');
  spawnParticles(e.x, e.y, e.color, 6, 170);

  if (e.hp <= 0) {
    const idx = State.enemies.indexOf(e);
    if (idx !== -1) State.enemies.splice(idx, 1);
    State.kills++; State.stageKills++;
    State.combo = Math.min(12, State.combo + 1); State.comboTimer = 3.2;
    State.score += (e.kind === 'boss' ? 500 : 95) * State.combo;
    State.runCoins += e.kind === 'boss' ? 40 : 8;
    if (e.kind === 'boss' || Math.random() < 0.08) State.runGems++;
    State.xp += e.kind === 'boss' ? 45 : 14;
    addShockwave(e.x, e.y, e.kind === 'boss' ? 110 : 52, e.color);
    Sound.explode();
    spawnParticles(e.x, e.y, e.color, e.kind === 'boss' ? 32 : 14, 290);

    if (Math.random() < 0.35) {
      State.pickups.push({ x: e.x, y: e.y - 10, vy: -190, kind: Math.random() < 0.55 ? 'coin' : 'heal', life: 10 });
    }

    if (State.xp >= State.xpNeed) {
      State.xp -= State.xpNeed; State.level++; State.xpNeed = Math.round(State.xpNeed * 1.35);
      openLevelup();
      return;
    }
    checkStageWinCondition();
  }
}

function damagePlayer(dmg) {
  const p = State.player;
  if (!p || p.invuln > 0 || State.shieldTimer > 0 || State.stageCleared) return;
  if (State.mentor && State.mentor.guardPulse <= 0 && Math.random() < 0.28) {
    State.mentor.guardPulse = 0.45;
    addShockwave(State.mentor.x, State.mentor.y, 56, '#4ade80');
    addPopup(State.mentor.x, State.mentor.y - 28, 'حماية المرشد!', '#4ade80');
    showMentorTip('تصدّيتُ لهجمة قريبة! استخدم الاندفاع أو الصد ولا تبقَ في المنتصف.', 3.2);
    return;
  }
  p.hp = Math.max(0, p.hp - dmg);
  p.invuln = 0.75;
  State.combo = 1; State.shake = 12; State.hitstop = 0.035;
  addShockwave(p.x, p.y, 48, '#ff4d6d');
  Sound.hit();
  spawnParticles(p.x, p.y, '#ff4d6d', 12, 220);
  if (p.hp < p.maxHp * 0.35) showMentorTip('صحتك منخفضة! اجمع كرات الشفاء أو فعّل درع الطاقة.', 3.4);
  if (navigator.vibrate && Save.data.settings.vibe > 0) {
    try { navigator.vibrate(Math.round(Save.data.settings.vibe * 0.4)); } catch (_) {}
  }
  if (p.hp <= 0) endRunScreen(false, 0);
}

function stepMentor(dt, enemyDt) {
  const m = State.mentor, p = State.player;
  if (!m || !p) return;
  m.guardPulse = Math.max(0, m.guardPulse - dt);
  m.atkCd = Math.max(0, m.atkCd - enemyDt);
  const desiredX = clamp(p.x - p.facing * 56, 50, State.worldW - 50);
  m.vx = lerp(m.vx, (desiredX - m.x) * 6.5, Math.min(1, dt * 10));
  m.facing = p.facing;

  for (const pr of State.projectiles) {
    if (pr.fromEnemy && m.guardPulse <= 0 && Math.hypot(pr.x - m.x, pr.y - m.y) < 46) {
      pr.fromEnemy = false; pr.color = '#4ade80'; pr.vx = -pr.vx * 1.25; pr.vy = -pr.vy * 1.25; pr.dmg = p.baseDmg * 0.75;
      m.guardPulse = 0.35; addShockwave(m.x, m.y, 42, '#4ade80'); Sound.parry();
    }
  }

  if (m.atkCd <= 0 && State.enemies.length > 0) {
    const target = State.enemies.find(e => Math.hypot(e.x - m.x, e.y - m.y) < 320);
    if (target) {
      m.atkCd = 1.45;
      const ang = Math.atan2(target.y - m.y, target.x - m.x);
      State.projectiles.push({ x: m.x + m.facing * 18, y: m.y - 4, vx: Math.cos(ang) * 580, vy: Math.sin(ang) * 580, r: 5.5, dmg: p.baseDmg * 0.5, fromEnemy: false, color: '#4ade80', trail: [], life: 0.85 });
    }
  }

  const mPrevY = m.y;
  m.vy += 1650 * dt;
  m.x = clamp(m.x + m.vx * dt, m.r + 16, State.worldW - m.r - 16);
  m.y += m.vy * dt;
  for (const pl of State.platforms) {
    const withinX = m.x + m.r * 0.5 > pl.x && m.x - m.r * 0.5 < pl.x + pl.w;
    if (withinX && m.vy >= 0 && mPrevY + m.r <= pl.y + 10 && m.y + m.r >= pl.y) { m.y = pl.y - m.r; m.vy = 0; }
  }
}

function stepSimulation(dt) {
  const p = State.player;
  if (!p || State.stageCleared) return;
  State.time += dt;
  if (State.mentorTimer > 0) { State.mentorTimer -= dt; if (State.mentorTimer <= 0 && $('mentorBanner')) $('mentorBanner').classList.add('hidden'); }
  if (State.comboTimer > 0) { State.comboTimer -= dt; if (State.comboTimer <= 0) State.combo = 1; }
  for (const k of Object.keys(State.cd)) if (State.cd[k] > 0) State.cd[k] = Math.max(0, State.cd[k] - dt);
  if (State.shieldTimer > 0) State.shieldTimer = Math.max(0, State.shieldTimer - dt);
  if (State.slowTimer > 0) State.slowTimer = Math.max(0, State.slowTimer - dt);

  p.slashCd = Math.max(0, p.slashCd - dt); p.shootCd = Math.max(0, p.shootCd - dt); p.dashCd = Math.max(0, p.dashCd - dt);
  p.invuln = Math.max(0, p.invuln - dt); p.parryWindow = Math.max(0, p.parryWindow - dt); p.landSquash = Math.max(0, p.landSquash - dt * 5);
  if (p.slashArc) { p.slashArc.life -= dt; p.slashArc.x = p.x; p.slashArc.y = p.y; if (p.slashArc.life <= 0) p.slashArc = null; }

  let moveX = State.input.joyX;
  if (State.input.left) moveX -= 1;
  if (State.input.right) moveX += 1;
  moveX = clamp(moveX, -1, 1);

  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
  } else {
    if (Math.abs(moveX) > 0.1) { p.facing = moveX > 0 ? 1 : -1; p.vx = lerp(p.vx, moveX * p.spd, Math.min(1, dt * 16)); }
    else { p.vx = lerp(p.vx, 0, Math.min(1, dt * 14)); }
    p.vy += 1750 * dt;
  }

  p.coyoteTimer = p.onGround ? 0.1 : Math.max(0, p.coyoteTimer - dt);
  p.jumpBuffer = (State.input.jump || p.jumpBuffer > 0) ? Math.max(p.jumpBuffer, State.input.jump ? 0.14 : 0) - dt : 0;
  if (p.jumpBuffer > 0 && (p.onGround || p.coyoteTimer > 0 || p.jumpsLeft > 0)) {
    p.vy = -660; p.onGround = false; p.coyoteTimer = 0; p.jumpsLeft = Math.max(0, p.jumpsLeft - 1); p.jumpBuffer = 0;
    addShockwave(p.x, p.y + 18, 28, p.color);
    Sound.dash();
  }

  const wasOnGround = p.onGround;
  p.x = clamp(p.x + p.vx * dt, p.r + 16, State.worldW - p.r - 16);
  const prevY = p.y;
  p.y += p.vy * dt;
  p.onGround = false;
  for (const pl of State.platforms) {
    const withinX = p.x + p.r * 0.6 > pl.x && p.x - p.r * 0.6 < pl.x + pl.w;
    if (withinX && p.vy >= 0 && prevY + p.r <= pl.y + 10 && p.y + p.r >= pl.y) {
      if (!wasOnGround && p.vy > 220) p.landSquash = 1;
      p.y = pl.y - p.r; p.vy = 0; p.onGround = true; p.jumpsLeft = 2;
    }
  }

  const enemyDt = State.slowTimer > 0 ? dt * 0.42 : dt;
  stepMentor(dt, enemyDt);

  if (State.levelStage % 10 === 0 && !State.bossSpawned) {
    spawnEnemy(true);
  } else {
    State.spawnTimer -= enemyDt;
    const remaining = Math.max(0, State.stageTarget - State.stageKills);
    if (State.spawnTimer <= 0 && State.enemies.length < Math.min(remaining, 4 + Math.min(4, Math.floor(State.levelStage / 15)))) {
      spawnEnemy(false);
      State.spawnTimer = Math.max(0.5, 1.2 - (State.levelStage % 10) * 0.05);
    }
  }

  for (const e of [...State.enemies]) {
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    const rateMult = e.kind === 'boss' && e.enraged ? 1.32 : 1;
    e.stateTimer += enemyDt * rateMult;
    e.stridePhase += enemyDt * (Math.abs(e.vx) > 15 ? 14 : 4);
    const dx = p.x - e.x, dy = p.y - e.y, distX = Math.abs(dx);

    if (e.state === 'chase') {
      const dir = dx >= 0 ? 1 : -1;
      const spdMult = e.kind === 'shooter' && distX < 180 ? -0.65 : 1;
      e.vx = lerp(e.vx, dir * e.spd * spdMult, Math.min(1, enemyDt * 8));
      if ((e.kind === 'jumper' || e.kind === 'shooter') && dy < -65 && distX < 340 && e.stateTimer > 1.2 && e.onGround) { e.vy = -620; e.onGround = false; e.stateTimer = 0; }
      if (e.kind === 'boss' && e.stateTimer > (e.enraged ? 1.0 : 1.35)) { e.bossPattern = (e.bossPattern + 1) % 3; e.state = 'windup'; e.stateTimer = 0; }
      else if ((e.kind === 'shooter' && distX < 470 && e.stateTimer > 1.45) || ((e.kind === 'rusher' || e.kind === 'jumper') && distX < 255 && e.stateTimer > 1.35)) { e.state = 'windup'; e.stateTimer = 0; }
    } else if (e.state === 'windup') {
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 14));
      if (e.stateTimer >= (e.kind === 'boss' && e.enraged ? 0.32 : 0.42)) {
        e.state = 'attack'; e.stateTimer = 0;
        const dir = dx >= 0 ? 1 : -1;
        if (e.kind === 'shooter') {
          const ang = Math.atan2(p.y - e.y, p.x - e.x);
          State.projectiles.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 340, vy: Math.sin(ang) * 340, r: 6.5, dmg: e.dmg, fromEnemy: true, color: '#f472b6', trail: [], life: 2.6 });
        } else if (e.kind === 'boss') {
          if (e.bossPattern === 0) e.vx = dir * (e.spd * (e.enraged ? 3.05 : 2.65));
          else if (e.bossPattern === 1) { e.vy = -620; e.vx = dir * (e.spd * 1.45); addShockwave(e.x, e.y + e.r, 85, e.color); }
          else {
            const spreads = e.enraged ? [-0.32, -0.11, 0.11, 0.32] : [-0.22, 0, 0.22];
            for (const spread of spreads) {
              const ang = Math.atan2(p.y - e.y, p.x - e.x) + spread;
              State.projectiles.push({ x: e.x, y: e.y - 6, vx: Math.cos(ang) * (e.enraged ? 365 : 310), vy: Math.sin(ang) * (e.enraged ? 365 : 310), r: 7, dmg: e.dmg * 0.85, fromEnemy: true, color: e.color, trail: [], life: 2.8 });
            }
          }
        } else if (e.kind === 'jumper') { e.vy = -560; e.onGround = false; e.vx = dir * (e.spd * 1.9); }
        else { e.vx = dir * (e.spd * 2.45); }
      }
    } else if (e.state === 'attack') {
      if (e.stateTimer >= 0.3) { e.state = 'recover'; e.stateTimer = 0; }
    } else if (e.state === 'recover') {
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 9));
      if (e.stateTimer >= (e.kind === 'boss' ? (e.enraged ? 0.38 : 0.55) : 0.45)) { e.state = 'chase'; e.stateTimer = 0; }
    }

    const ePrevY = e.y;
    e.vy += 1650 * enemyDt;
    e.x = clamp(e.x + e.vx * enemyDt, e.r + 16, State.worldW - e.r - 16);
    e.y += e.vy * enemyDt;
    e.onGround = false;
    for (const pl of State.platforms) {
      const withinX = e.x + e.r * 0.5 > pl.x && e.x - e.r * 0.5 < pl.x + pl.w;
      if (withinX && e.vy >= 0 && ePrevY + e.r <= pl.y + 10 && e.y + e.r >= pl.y) { e.y = pl.y - e.r; e.vy = 0; e.onGround = true; }
    }
    if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) damagePlayer(e.dmg);
  }

  State.projectiles = State.projectiles.filter(pr => {
    const m = pr.fromEnemy && State.slowTimer > 0 ? 0.42 : 1;
    if (!pr.trail) pr.trail = [];
    pr.trail.push({ x: pr.x, y: pr.y });
    if (pr.trail.length > 6) pr.trail.shift();
    pr.x += pr.vx * dt * m; pr.y += pr.vy * dt * m; pr.life -= dt;
    if (pr.life <= 0) return false;
    if (pr.fromEnemy) {
      if (Math.hypot(pr.x - p.x, pr.y - p.y) < pr.r + p.r) { damagePlayer(pr.dmg); return false; }
    } else {
      for (const e of [...State.enemies]) {
        if (Math.hypot(pr.x - e.x, pr.y - e.y) < pr.r + e.r) { damageEnemy(e, pr.dmg, (pr.vx >= 0 ? 1 : -1) * 140); return false; }
      }
    }
    return true;
  });

  State.particles = State.particles.filter(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt; pt.life -= dt; return pt.life > 0; });
  State.shockwaves = State.shockwaves.filter(sw => { sw.r = lerp(sw.r, sw.maxR, Math.min(1, dt * 14)); sw.life -= dt; return sw.life > 0; });
  State.beams = State.beams.filter(bm => { bm.life -= dt; return bm.life > 0; });
  State.bolts = State.bolts.filter(bl => { bl.life -= dt; return bl.life > 0; });

  State.pickups = State.pickups.filter(pk => {
    pk.vy += 900 * dt; pk.y = Math.min(State.worldH - 92, pk.y + pk.vy * dt); pk.life -= dt;
    if (Math.hypot(pk.x - p.x, pk.y - p.y) < p.r + 18) {
      if (pk.kind === 'coin') { State.runCoins += 10; addPopup(p.x, p.y - 30, '+10 🪙', '#fde047'); }
      else { p.hp = Math.min(p.maxHp, p.hp + 25); addPopup(p.x, p.y - 30, '+25 ❤', '#4ade80'); }
      Sound.pickup(); return false;
    }
    return pk.life > 0;
  });

  State.popups = State.popups.filter(pop => { pop.y -= 38 * dt; pop.life -= dt; return pop.life > 0; });

  const viewW = State.width / State.zoom;
  const viewH = State.height / State.zoom;
  const targetCamX = clamp(p.x + p.facing * 42 - viewW * 0.45, 0, Math.max(0, State.worldW - viewW));
  const targetCamY = clamp(p.y - viewH * 0.65, 0, Math.max(0, State.worldH - viewH));
  State.camX = lerp(State.camX, targetCamX, Math.min(1, dt * 9));
  State.camY = lerp(State.camY, targetCamY, Math.min(1, dt * 8.5));
  State.shake = Math.max(0, State.shake - dt * 35);

  const isl = getIslandByLevel(State.levelStage);
  if ($('hpVal')) $('hpVal').textContent = Math.ceil(p.hp);
  if ($('maxHpVal')) $('maxHpVal').textContent = p.maxHp;
  if ($('energyVal')) $('energyVal').textContent = Math.round(p.energy);
  if ($('hpBar')) $('hpBar').style.width = `${(p.hp / p.maxHp) * 100}%`;
  if ($('energyBar')) $('energyBar').style.width = `${clamp(p.energy, 0, 100)}%`;
  if ($('xpBar')) $('xpBar').style.width = `${(State.xp / State.xpNeed) * 100}%`;
  if ($('stageHudTitle')) $('stageHudTitle').textContent = `المستوى ${State.levelStage}/100`;
  if ($('stageHudSub')) $('stageHudSub').textContent = State.levelStage % 10 === 0 ? `زعيم: ${isl.bossName}` : `${isl.name} • ${Math.min(State.stageKills, State.stageTarget)}/${State.stageTarget}`;
  if ($('lvVal')) $('lvVal').textContent = State.level;
  if ($('comboVal')) $('comboVal').textContent = `x${State.combo}`;
  if ($('scoreVal')) $('scoreVal').textContent = State.score;
  if ($('coinVal')) $('coinVal').textContent = Save.data.coins + State.runCoins;
  if ($('gemVal')) $('gemVal').textContent = Save.data.gems + State.runGems;

  for (const ab of ABILITY_META) {
    const btn = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
    if (!btn) continue;
    const cdEl = btn.querySelector('.cd');
    if (cdEl) cdEl.style.transform = `scaleY(${clamp(State.cd[ab.id] / ab.cd, 0, 1)})`;
  }
}

function drawJoint(x, y, r, fill, stroke = null) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.4; ctx.stroke(); }
}

function drawEquippedWeaponInHand(wId, color) {
  if (wId === 'shotgun') {
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 1.8;
    ctx.fillRect(14, -4.5, 19, 9); ctx.strokeRect(14, -4.5, 19, 9);
    ctx.fillStyle = '#fde047'; ctx.fillRect(32, -3.5, 7, 2.3); ctx.fillRect(32, 1.2, 7, 2.3);
  } else if (wId === 'laser') {
    ctx.fillStyle = '#18181b'; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 1.8;
    ctx.fillRect(14, -4, 17, 8); ctx.strokeRect(14, -4, 17, 8);
    ctx.fillStyle = '#ffe4e6'; ctx.fillRect(31, -2.2, 9, 4.4);
  } else if (wId === 'meteor') {
    ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(24, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(25, -1, 3.2, 0, Math.PI * 2); ctx.fill();
  } else if (wId === 'volt') {
    ctx.fillStyle = '#1e1b4b'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.8;
    ctx.fillRect(14, -4, 16, 8); ctx.strokeRect(14, -4, 16, 8);
    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.moveTo(30, -5.5); ctx.lineTo(39, 0); ctx.lineTo(31, 1.2); ctx.lineTo(40, 6.5); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = color; ctx.lineWidth = 1.8;
    ctx.fillRect(15, -4, 16, 8); ctx.strokeRect(15, -4, 16, 8);
    ctx.fillStyle = '#e0f2fe'; ctx.fillRect(29, -2, 7, 4);
  }
}

function drawMentor(m) {
  const step = Math.sin(State.time * 14 + m.x * 0.02) * 8;
  ctx.save(); ctx.translate(m.x, m.y + 4); ctx.scale(m.facing, 1);
  ctx.fillStyle = 'rgba(74,222,128,0.45)';
  ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-24 - Math.sin(State.time * 12) * 3, -3); ctx.lineTo(-14, 7); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3, 7); ctx.lineTo(-6 - step * 0.5, 20); ctx.moveTo(3, 7); ctx.lineTo(6 + step * 0.5, 20); ctx.stroke();
  ctx.fillStyle = '#064e3b'; ctx.strokeStyle = '#86efac'; ctx.lineWidth = 2.3;
  ctx.beginPath(); ctx.moveTo(-10, -11); ctx.lineTo(10, -11); ctx.lineTo(8, 8); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dcfce7'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.9;
  ctx.beginPath(); ctx.arc(0, -17, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#86efac'; ctx.fillStyle = m.guardPulse > 0 ? 'rgba(134,239,172,0.45)' : 'rgba(74,222,128,0.18)'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(13, -3, 14.5, -0.95, 0.95); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawVanguard(p) {
  const moving = Math.abs(p.vx) > 22;
  const runCycle = State.time * 18;
  const hipSwing = moving ? Math.sin(runCycle) * 14 : Math.sin(State.time * 3.5) * 1.5;
  const liftAir = !p.onGround ? clamp(p.vy * -0.014, -10, 8) : 0;
  const lean = clamp(p.vx * 0.0006, -0.24, 0.24);
  const recoil = p.shootCd > 0 ? -3.5 : 0;
  const sqX = 1 + p.landSquash * 0.14;
  const sqY = 1 - p.landSquash * 0.12;

  ctx.save(); ctx.translate(p.x, p.y + 4);
  if (p.invuln > 0 && Math.floor(State.time * 24) % 2 === 0) ctx.globalAlpha = 0.5;
  ctx.rotate(lean); ctx.scale(p.facing * sqX, sqY);

  ctx.strokeStyle = p.dashTimer > 0 ? '#fde047' : p.accent; ctx.lineWidth = 4.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-11, -10); ctx.quadraticCurveTo(-23, -17, -14 - (p.dashTimer > 0 ? 48 : 24), -6); ctx.stroke();

  ctx.strokeStyle = '#475569'; ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.moveTo(-4, 7); ctx.lineTo(-4 - hipSwing * 0.65, 15 + liftAir * 0.4); ctx.lineTo(-4 - hipSwing * 1.1, 21 + liftAir); ctx.stroke();

  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = p.color; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-12, -11); ctx.lineTo(12, -11); ctx.lineTo(9, 8); ctx.lineTo(-9, 8); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(4, 7); ctx.lineTo(4 + hipSwing * 0.65, 15 + liftAir * 0.4); ctx.lineTo(4 + hipSwing * 1.1, 21 + liftAir); ctx.stroke();

  ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = p.color; ctx.lineWidth = 2.3;
  ctx.beginPath(); ctx.moveTo(-11, -13); ctx.quadraticCurveTo(0, -32, 13, -20); ctx.lineTo(11, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = p.color; ctx.fillRect(4, -19.5, 7.5, 3);

  ctx.save(); ctx.translate(3 + recoil, -6);
  drawJoint(0, 0, 3.6, p.color, '#ffffff');
  ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(11, 2); ctx.lineTo(16, 0); ctx.stroke();
  drawEquippedWeaponInHand(Save.data.weapon, p.color);
  ctx.restore(); ctx.restore();

  if (State.shieldTimer > 0) {
    ctx.save(); ctx.strokeStyle = 'rgba(56,248,255,0.9)'; ctx.fillStyle = 'rgba(56,248,255,0.1)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}

// ===== FULL ARTICULATED ENEMY SKELETON & RIG =====
function drawEnemy(e) {
  const dir = State.player && State.player.x < e.x ? -1 : 1;
  const bodyCol = e.hitFlash > 0 ? '#ffffff' : (e.enraged ? '#ff4d6d' : e.color);
  const s = e.kind === 'boss' ? 1.45 : 1.04;
  const stride = Math.sin(e.stridePhase || State.time * 12) * (e.state === 'attack' ? 16 : 11);
  const legLift = !e.onGround ? clamp(e.vy * -0.012, -9, 7) : 0;
  const bodyLean = clamp(e.vx * 0.0005, -0.22, 0.22);
  const lungeX = e.state === 'attack' ? 7 * s : (e.state === 'windup' ? -4 * s : 0);

  ctx.save();
  ctx.translate(e.x, e.y + 4);

  // Windup / telegraph ring around enemy
  if (e.state === 'windup') {
    const pulse = 1 + Math.sin(State.time * 28) * 0.1;
    ctx.strokeStyle = e.kind === 'boss' ? '#ff4d6d' : '#fde047';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.arc(0, 0, (e.r + 13) * pulse, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.rotate(bodyLean);
  ctx.scale(dir * s, s);

  // Back wing / energy fin for boss or shooter
  if (e.kind === 'boss' || e.kind === 'shooter') {
    const flap = Math.sin(State.time * 10 + e.x * 0.03) * 5;
    ctx.fillStyle = bodyCol;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(-27, -19 + flap);
    ctx.lineTo(-22, -2 + flap);
    ctx.lineTo(-11, 5);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Back leg (hip -> knee -> ankle/foot)
  const bHipX = -4, bHipY = 7;
  const bKneeX = bHipX - stride * 0.65, bKneeY = 14.5 + legLift * 0.45;
  const bFootX = bHipX - stride * 1.15, bFootY = 21 + legLift;
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bHipX, bHipY);
  ctx.lineTo(bKneeX, bKneeY);
  ctx.lineTo(bFootX, bFootY);
  ctx.stroke();
  drawJoint(bKneeX, bKneeY, 2.5, '#64748b');

  // Back arm (shoulder -> elbow -> hand)
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.lineTo(-10 - stride * 0.35, -1);
  ctx.lineTo(-6 - stride * 0.5, 5);
  ctx.stroke();

  // Torso armor chassis
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = bodyCol;
  ctx.lineWidth = e.kind === 'boss' ? 2.8 : 2.2;
  ctx.beginPath();
  ctx.moveTo(-12.5, -11.5);
  ctx.lineTo(12.5, -11.5);
  ctx.lineTo(9.5, 8);
  ctx.lineTo(-9.5, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chest core / insignia
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.moveTo(0, -7.5);
  ctx.lineTo(6.5, -1.5);
  ctx.lineTo(0, 4.5);
  ctx.lineTo(-6.5, -1.5);
  ctx.closePath();
  ctx.fill();

  // Front leg (hip -> knee -> ankle/foot)
  const fHipX = 4, fHipY = 7;
  const fKneeX = fHipX + stride * 0.65, fKneeY = 14.5 + legLift * 0.45;
  const fFootX = fHipX + stride * 1.15, fFootY = 21 + legLift;
  ctx.strokeStyle = bodyCol;
  ctx.lineWidth = 6.6;
  ctx.beginPath();
  ctx.moveTo(fHipX, fHipY);
  ctx.lineTo(fKneeX, fKneeY);
  ctx.lineTo(fFootX, fFootY);
  ctx.stroke();
  drawJoint(fKneeX, fKneeY, 2.8, '#f8fafc', bodyCol);
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.ellipse(fFootX + 2.5, fFootY + 1, 5.2, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Neck & Head + Visor / Horns
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -11.5);
  ctx.lineTo(1, -14.5);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = bodyCol;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(1.5, -18, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Visor & glowing eye
  ctx.fillStyle = '#090d1e';
  ctx.fillRect(3.5, -20.5, 7.8, 4.8);
  ctx.fillStyle = bodyCol;
  ctx.fillRect(5.2, -19.2, 4.8, 2.3);

  // Horns / crest for boss, jumper, or shooter
  if (e.kind === 'boss') {
    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-3, -24);
    ctx.lineTo(-12, -34);
    ctx.moveTo(5, -24);
    ctx.lineTo(14, -33);
    ctx.stroke();
  } else if (e.kind === 'jumper') {
    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(-6, -33);
    ctx.moveTo(2, -26);
    ctx.lineTo(8, -32);
    ctx.stroke();
  }

  // Front arm + weapon / blade
  const shX = 3, shY = -7.5;
  const elX = shX + 6 + lungeX * 0.4, elY = shY + 4;
  const haX = shX + 13 + lungeX, haY = shY + 2;
  drawJoint(shX, shY, 3.3, bodyCol, '#ffffff');
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(shX, shY);
  ctx.lineTo(elX, elY);
  ctx.lineTo(haX, haY);
  ctx.stroke();

  if (e.kind === 'shooter') {
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.8;
    ctx.fillRect(haX, haY - 3.5, 13, 7);
    ctx.strokeRect(haX, haY - 3.5, 13, 7);
  } else {
    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(haX, haY);
    ctx.lineTo(haX + 13, haY - 4);
    ctx.stroke();
  }

  ctx.restore();

  // Enemy HP bar above head (unscaled for crispness)
  const bw = e.kind === 'boss' ? 68 : 38;
  const barY = e.y - e.r * s - 22;
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.fillRect(e.x - bw / 2, barY, bw, 5);
  ctx.fillStyle = e.enraged ? '#ff4d6d' : bodyCol;
  ctx.fillRect(e.x - bw / 2, barY, bw * clamp(e.hp / e.maxHp, 0, 1), 5);
}

function renderFrame() {
  const isl = getIslandByLevel(State.running ? State.levelStage : Save.data.unlockedLevel);
  const bg = ctx.createLinearGradient(0, 0, 0, State.height);
  bg.addColorStop(0, isl.bgTop); bg.addColorStop(0.55, isl.bgMid); bg.addColorStop(1, isl.bgTop);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, State.width, State.height);

  const driftX = State.running ? State.camX : State.time * 24;
  const driftY = State.running ? State.camY : Math.sin(State.time * 0.7) * 14;
  for (const layer of State.stars) {
    for (const s of layer) {
      const sx = (((s.x * State.width * 1.6 - driftX * s.sp) % State.width) + State.width) % State.width;
      const sy = (((s.y * State.height * 1.4 - driftY * s.sp) % State.height) + State.height) % State.height;
      ctx.fillStyle = `rgba(215,242,255,${s.a * (0.75 + 0.25 * Math.sin(State.time * 4 + s.x * 40))})`;
      ctx.beginPath(); ctx.arc(sx, sy, s.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  ctx.save();
  const shX = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  const shY = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  ctx.scale(State.zoom, State.zoom);
  ctx.translate(-State.camX + shX, -State.camY + shY);

  for (const pl of State.platforms) {
    ctx.fillStyle = isl.platBody; ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = isl.platTop; ctx.fillRect(pl.x, pl.y, pl.w, 4);
  }
  for (const pk of State.pickups) {
    ctx.save(); ctx.translate(pk.x, pk.y); ctx.fillStyle = pk.kind === 'coin' ? '#fde047' : '#4ade80';
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(9, 0); ctx.lineTo(0, 9); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if (State.mentor) drawMentor(State.mentor);
  for (const e of State.enemies) drawEnemy(e);
  if (State.player) drawVanguard(State.player);

  if (State.player && State.player.slashArc) {
    const sa = State.player.slashArc;
    ctx.save();
    ctx.globalAlpha = clamp(sa.life / 0.12, 0, 1);
    ctx.strokeStyle = State.player.color;
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (sa.dir > 0) ctx.arc(sa.x, sa.y, sa.r, -0.85, 0.85);
    else ctx.arc(sa.x, sa.y, sa.r, Math.PI - 0.85, Math.PI + 0.85);
    ctx.stroke();
    ctx.restore();
  }

  for (const bm of State.beams) {
    const alpha = clamp(bm.life / bm.maxLife, 0, 1);
    ctx.globalAlpha = alpha; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 8 * alpha;
    ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
  }
  for (const bl of State.bolts) {
    ctx.globalAlpha = clamp(bl.life / bl.maxLife, 0, 1); ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bl.x1, bl.y1); ctx.lineTo(bl.x2, bl.y2); ctx.stroke();
  }
  for (const sw of State.shockwaves) {
    ctx.globalAlpha = clamp(sw.life / sw.maxLife, 0, 1) * 0.45; ctx.strokeStyle = sw.color; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
  }
  for (const pr of State.projectiles) {
    if (pr.trail && pr.trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = pr.r * 0.9;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(pr.trail[0].x, pr.trail[0].y);
      for (let i = 1; i < pr.trail.length; i++) ctx.lineTo(pr.trail[i].x, pr.trail[i].y);
      ctx.lineTo(pr.x, pr.y);
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 0.95; ctx.fillStyle = pr.color;
    ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2); ctx.fill();
  }
  for (const pt of State.particles) {
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1); ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
  for (const pop of State.popups) {
    ctx.globalAlpha = clamp(pop.life / 0.75, 0, 1); ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  if (State.running && State.player && State.player.hp > 0 && State.player.hp < State.player.maxHp * 0.3) {
    const vig = ctx.createRadialGradient(State.width * 0.5, State.height * 0.5, Math.min(State.width, State.height) * 0.25, State.width * 0.5, State.height * 0.5, Math.max(State.width, State.height) * 0.72);
    vig.addColorStop(0, 'rgba(244,63,94,0)');
    vig.addColorStop(1, `rgba(244,63,94,${0.14 + 0.08 * Math.sin(State.time * 7)})`);
    ctx.fillStyle = vig; ctx.fillRect(0, 0, State.width, State.height);
  }
}

let lastTime = performance.now();
function tick(now) {
  const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  if (!State.running) State.time += rawDt;
  else if (!State.paused && !State.stageCleared) {
    if (State.hitstop > 0) State.hitstop = Math.max(0, State.hitstop - rawDt);
    else stepSimulation(rawDt);
  }
  renderFrame();
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ===== UI & SCREENS =====
function showOverlay(id) {
  document.querySelectorAll('.overlay').forEach(s => s.classList.add('hidden'));
  if (id && $(id)) $(id).classList.remove('hidden');
}

function openStoryForIsland(islId, afterFn) {
  const isl = ISLANDS.find(i => i.id === islId) || ISLANDS[0];
  pendingStoryAction = afterFn || (() => { refreshMenu(); showOverlay('screenMenu'); });
  if ($('storyBadge')) $('storyBadge').textContent = isl.id === 1 ? 'المستوى 1 • مشهد البداية مع المرشد' : `الجزيرة ${isl.id}/10 • مستويات ${(isl.id - 1) * 10 + 1}–${isl.id * 10}`;
  if ($('storyTitle')) $('storyTitle').textContent = `جزيرة ${isl.name}`;
  if ($('storyArtBox')) $('storyArtBox').innerHTML = buildStorySceneSvg(isl);
  if ($('storyMentorLine')) $('storyMentorLine').textContent = `المرشد: "${isl.mentorLine}"`;
  if ($('storyNarrative')) $('storyNarrative').textContent = isl.story;
  showOverlay('screenStory');
}

function renderWorlds() {
  const strip = $('islandsStrip'); if (!strip) return;
  strip.innerHTML = '';
  for (const isl of ISLANDS) {
    const pill = document.createElement('button');
    pill.className = 'isl-pill' + (isl.id === selectedWorldsIsland ? ' active' : '');
    pill.textContent = `${isl.id}. ${isl.name} (★${getIslandStars(isl.id)})`;
    pill.onclick = () => { selectedWorldsIsland = isl.id; renderWorlds(); };
    strip.appendChild(pill);
  }
  const curIsl = ISLANDS.find(i => i.id === selectedWorldsIsland) || ISLANDS[0];
  const earned = getIslandStars(curIsl.id);
  const bossUnlocked = earned >= curIsl.gateStars;
  if ($('islandGateInfo')) $('islandGateInfo').innerHTML = `<span>بوابة الزعيم (المستوى ${curIsl.id * 10} — ${curIsl.bossName}): <strong>${earned} / ${curIsl.gateStars} ★</strong></span><span>${bossUnlocked ? '✅ بوابة الزعيم مفتوحة' : `🔒 اجمع ${curIsl.gateStars} نجوم في الجزيرة`}</span>`;
  const grid = $('levelsGrid'); if (!grid) return;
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
      if (!unlocked) { toast(isBoss ? `تحتاج ${curIsl.gateStars} نجوم لفتح الزعيم` : 'أنهِ المستوى السابق أولاً'); return; }
      beginStage(lv);
    };
    grid.appendChild(tile);
  }
}

function refreshMenu() {
  if ($('menuCoins')) $('menuCoins').textContent = Save.data.coins;
  if ($('menuGems')) $('menuGems').textContent = Save.data.gems;
  if ($('menuBest')) $('menuBest').textContent = Save.data.bestScore;
  if ($('menuNextLv')) $('menuNextLv').textContent = Save.data.unlockedLevel;
}

function evaluateAchievements() {
  for (const a of ACHIEVEMENTS) {
    if (!Save.data.achievements[a.id] && a.fn(Save.data)) {
      Save.data.achievements[a.id] = true; Save.data.coins += 120;
      toast(`إنجاز: ${a.name} (+120 🪙)`);
    }
  }
  Save.save();
}

function beginStage(lv) {
  Sound.ensure();
  hydrateAbilityIcons();
  State.levelStage = clamp(lv, 1, 100);
  State.stageCleared = false;
  const isl = getIslandByLevel(State.levelStage);
  buildPlatforms();
  State.player = createPlayer();
  State.mentor = createMentor();
  State.enemies = []; State.projectiles = []; State.particles = []; State.shockwaves = []; State.beams = []; State.bolts = []; State.pickups = []; State.popups = [];
  State.stageKills = 0; State.stageTarget = 5 + ((State.levelStage - 1) % 10); State.bossSpawned = false;
  State.score = 0; State.runCoins = 0; State.runGems = 0; State.kills = 0;
  State.xp = 0; State.xpNeed = 60; State.level = 1; State.combo = 1; State.comboTimer = 0;
  State.spawnTimer = 0.25; State.slowTimer = 0; State.shieldTimer = 0;
  State.cd = { bomb: 0, shield: 0, slow: 0, bolt: 0 };
  State.running = true; State.paused = false;

  if (State.levelStage % 10 !== 0) { spawnEnemy(false); spawnEnemy(false); }
  Save.data.totalGames++; Save.save();

  showOverlay(null);
  if ($('hud')) $('hud').classList.remove('hidden');
  if ($('pauseBtn')) $('pauseBtn').classList.remove('hidden');
  if ($('abilitiesBar')) $('abilitiesBar').classList.remove('hidden');
  if ($('touchControls')) $('touchControls').classList.remove('hidden');
  showMentorTip(isl.mentorTip, 4.2);
  Sound.startMusic();
}

function startRunFromLv(lv) {
  const isl = getIslandByLevel(lv);
  if (((lv - 1) % 10 === 0)) openStoryForIsland(isl.id, () => beginStage(lv));
  else beginStage(lv);
}

function endRunScreen(won, stars = 0) {
  State.running = false; State.paused = false;
  Sound.stopMusic();
  if ($('mentorBanner')) $('mentorBanner').classList.add('hidden');
  if (won) Sound.levelup(); else Sound.gameover();
  hideToast();

  Save.data.coins += State.runCoins; Save.data.gems += State.runGems;
  Save.data.bestScore = Math.max(Save.data.bestScore, State.score);
  Save.data.bestWave = Math.max(Save.data.bestWave, State.levelStage);
  Save.data.totalKills += State.kills;
  evaluateAchievements(); Save.save();

  if ($('hud')) $('hud').classList.add('hidden');
  if ($('pauseBtn')) $('pauseBtn').classList.add('hidden');
  if ($('abilitiesBar')) $('abilitiesBar').classList.add('hidden');
  if ($('touchControls')) $('touchControls').classList.add('hidden');

  const h = $('ovHeading');
  if (h) { h.textContent = won ? `اكتمل المستوى ${State.levelStage}` : 'سقطت الطليعة'; h.className = won ? 'win-title' : 'danger-title'; }
  if ($('ovStarsRow')) $('ovStarsRow').textContent = won ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : '☆☆☆';
  if ($('ovLevel')) $('ovLevel').textContent = `${State.levelStage}/100`;
  if ($('ovScore')) $('ovScore').textContent = State.score;
  if ($('ovKills')) $('ovKills').textContent = State.kills;
  if ($('ovGain')) $('ovGain').textContent = `🪙 +${State.runCoins} • 💎 +${State.runGems}`;
  const nextLv = Math.min(100, State.levelStage + 1);
  if ($('btnNextLevel')) $('btnNextLevel').classList.toggle('hidden', !won || !isLevelUnlocked(nextLv));
  showOverlay('screenOver');
}

function openLevelup() {
  State.paused = true; Sound.levelup();
  const grid = $('levelupGrid'); if (!grid) return;
  grid.innerHTML = '';
  const picks = [...[...CHAR_DRAFT_CARDS].sort(() => Math.random() - 0.5).slice(0, 2), ...[...getWeaponDraftCards()].sort(() => Math.random() - 0.5).slice(0, 1)].sort(() => Math.random() - 0.5);
  for (const c of picks) {
    const div = document.createElement('div');
    div.className = `card ${c.kind === 'weap' ? 'card-weap' : 'card-char'}`;
    div.innerHTML = `<span class="card-tag">${c.tag}</span><div class="art-box">${artSvg(c.art)}</div><div class="nm">${c.name}</div><div class="ds">${c.desc}</div>`;
    div.onclick = () => { if (State.player) c.apply(State.player); State.paused = false; showOverlay(null); toast(c.name); checkStageWinCondition(); };
    grid.appendChild(div);
  }
  showOverlay('screenLevelup');
}

let currentShopTab = 'upgrades';
function renderShop() {
  if ($('shopCoins')) $('shopCoins').textContent = Save.data.coins;
  if ($('shopGems')) $('shopGems').textContent = Save.data.gems;
  const grid = $('shopGrid'); if (!grid) return;
  grid.innerHTML = '';
  if (currentShopTab === 'upgrades') {
    for (const u of UPGRADES_META) {
      const lvl = Save.data.upgrades[u.id] || 0, maxed = lvl >= u.max, cost = u.price * (lvl + 1);
      const div = document.createElement('div');
      div.className = 'card' + (maxed ? ' owned' : '');
      div.innerHTML = `<div class="art-box">${artSvg(u.art)}</div><div class="nm">${u.name} (${lvl}/${u.max})</div><div class="ds">${u.desc}</div><div class="pr">${maxed ? 'مكتمل' : `🪙 ${cost}`}</div>`;
      div.onclick = () => { if (maxed) return; if (Save.data.coins < cost) { toast('عملات غير كافية'); return; } Save.data.coins -= cost; Save.data.upgrades[u.id] = lvl + 1; Save.save(); Sound.pickup(); renderShop(); };
      grid.appendChild(div);
    }
  } else if (currentShopTab === 'weapons') {
    for (const w of WEAPONS) {
      const owned = Save.data.ownedWeapons.includes(w.id), eq = Save.data.weapon === w.id;
      const div = document.createElement('div');
      div.className = 'card' + (owned ? ' owned' : '') + (eq ? ' equipped' : '');
      div.innerHTML = `<div class="art-box">${artSvg(w.art)}</div><div class="nm">${w.name}</div><div class="ds">${w.desc}</div><div class="pr">${eq ? 'مجهّز' : owned ? 'تجهيز' : `🪙 ${w.price} • 💎 ${w.gems}`}</div>`;
      div.onclick = () => { if (owned) { Save.data.weapon = w.id; Save.save(); renderShop(); return; } if (Save.data.coins < w.price || Save.data.gems < w.gems) { toast('رصيد غير كافٍ'); return; } Save.data.coins -= w.price; Save.data.gems -= w.gems; Save.data.ownedWeapons.push(w.id); Save.data.weapon = w.id; Save.save(); Sound.pickup(); renderShop(); };
      grid.appendChild(div);
    }
  } else {
    for (const ab of ABILITY_META) {
      const has = Save.data.unlockedAbilities.includes(ab.id);
      const div = document.createElement('div');
      div.className = 'card' + (has ? ' owned' : '');
      div.innerHTML = `<div class="art-box">${artSvg(ab.art)}</div><div class="nm">${ab.name}</div><div class="ds">${ab.desc}</div><div class="pr">${has ? 'مفتوحة' : `🪙 ${ab.price}`}</div>`;
      div.onclick = () => { if (has) return; if (Save.data.coins < ab.price) { toast('عملات غير كافية'); return; } Save.data.coins -= ab.price; Save.data.unlockedAbilities.push(ab.id); Save.save(); Sound.pickup(); renderShop(); };
      grid.appendChild(div);
    }
  }
}

function renderChars() {
  const grid = $('charsGrid'); if (!grid) return;
  grid.innerHTML = '';
  for (const c of CHARS) {
    const sel = Save.data.char === c.id;
    const div = document.createElement('div');
    div.className = 'card' + (sel ? ' equipped' : '');
    div.innerHTML = `<div class="art-box">${artSvg(c.art)}</div><div class="nm">${c.name}</div><div class="ds">${c.desc}</div><div class="pr">${sel ? 'مختارة' : 'اختيار'}</div>`;
    div.onclick = () => { Save.data.char = c.id; Save.save(); toast(`تم اختيار ${c.name}`); renderChars(); };
    grid.appendChild(div);
  }
}

function renderAchiev() {
  const grid = $('achievGrid'); if (!grid) return;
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
  if (!$('statsBox')) return;
  const d = Save.data;
  const totalStars = Object.values(d.levelStars || {}).reduce((a, b) => a + b, 0);
  const rows = [['أعلى مستوى مفتوح', `${d.unlockedLevel}/100`], ['إجمالي النجوم', `${totalStars}/300`], ['أعلى نتيجة', d.bestScore], ['إجمالي القتلات', d.totalKills], ['إجمالي الصد', d.totalParries], ['عدد الجولات', d.totalGames], ['العملات الحالية', d.coins], ['الجواهر الحالية', d.gems]];
  $('statsBox').innerHTML = rows.map(([k, v]) => `<div class="stat-item"><span>${k}</span><strong>${v}</strong></div>`).join('');
}

// ===== CONTROLS WIRING =====
if ($('btnStartPlay')) $('btnStartPlay').onclick = () => startRunFromLv(Save.data.unlockedLevel);
if ($('btnOpenWorlds')) $('btnOpenWorlds').onclick = () => { selectedWorldsIsland = getIslandByLevel(Save.data.unlockedLevel).id; renderWorlds(); showOverlay('screenWorlds'); };
if ($('btnReplayStory')) $('btnReplayStory').onclick = () => openStoryForIsland(selectedWorldsIsland, () => { renderWorlds(); showOverlay('screenWorlds'); });
if ($('btnStoryProceed')) $('btnStoryProceed').onclick = () => { const fn = pendingStoryAction; pendingStoryAction = null; if (fn) fn(); };
if ($('btnStorySkip')) $('btnStorySkip').onclick = () => { const fn = pendingStoryAction; pendingStoryAction = null; if (fn) fn(); };
if ($('btnOpenShop')) $('btnOpenShop').onclick = () => { renderShop(); showOverlay('screenShop'); };
if ($('btnOpenChars')) $('btnOpenChars').onclick = () => { renderChars(); showOverlay('screenChars'); };
if ($('btnOpenAchiev')) $('btnOpenAchiev').onclick = () => { evaluateAchievements(); renderAchiev(); showOverlay('screenAchiev'); };
if ($('btnOpenStats')) $('btnOpenStats').onclick = () => { renderStats(); showOverlay('screenStats'); };
if ($('btnOpenSettings')) $('btnOpenSettings').onclick = () => {
  if ($('rngMusic')) $('rngMusic').value = Save.data.settings.music;
  if ($('rngSfx')) $('rngSfx').value = Save.data.settings.sfx;
  if ($('rngVibe')) $('rngVibe').value = Save.data.settings.vibe;
  showOverlay('screenSettings');
};

document.querySelectorAll('.back-btn[data-back]').forEach(b => { b.onclick = () => { refreshMenu(); showOverlay(b.dataset.back); }; });
document.querySelectorAll('.tab[data-shop]').forEach(t => {
  t.onclick = () => { document.querySelectorAll('.tab[data-shop]').forEach(x => x.classList.remove('active')); t.classList.add('active'); currentShopTab = t.dataset.shop; renderShop(); };
});

if ($('pauseBtn')) $('pauseBtn').onclick = () => { if (!State.running || State.stageCleared) return; State.paused = !State.paused; showOverlay(State.paused ? 'screenPause' : null); };
if ($('btnResume')) $('btnResume').onclick = () => { State.paused = false; showOverlay(null); };
if ($('btnRestartPause')) $('btnRestartPause').onclick = () => { showOverlay(null); beginStage(State.levelStage); };
if ($('btnExitToMenu')) $('btnExitToMenu').onclick = () => {
  State.running = false; State.paused = false; State.stageCleared = false; Sound.stopMusic();
  if ($('mentorBanner')) $('mentorBanner').classList.add('hidden');
  if ($('hud')) $('hud').classList.add('hidden');
  if ($('pauseBtn')) $('pauseBtn').classList.add('hidden');
  if ($('abilitiesBar')) $('abilitiesBar').classList.add('hidden');
  if ($('touchControls')) $('touchControls').classList.add('hidden');
  refreshMenu(); showOverlay('screenMenu');
};

if ($('btnNextLevel')) $('btnNextLevel').onclick = () => startRunFromLv(Math.min(100, State.levelStage + 1));
if ($('btnRetryGame')) $('btnRetryGame').onclick = () => beginStage(State.levelStage);
if ($('btnOverWorlds')) $('btnOverWorlds').onclick = () => { selectedWorldsIsland = getIslandByLevel(State.levelStage).id; renderWorlds(); showOverlay('screenWorlds'); };
if ($('btnOverMenu')) $('btnOverMenu').onclick = () => { refreshMenu(); showOverlay('screenMenu'); };

if ($('rngMusic')) $('rngMusic').oninput = e => { Save.data.settings.music = +e.target.value; Save.save(); Sound.applyVolumes(); if (Save.data.settings.music > 0 && State.running) Sound.startMusic(); else if (Save.data.settings.music <= 0) Sound.stopMusic(); };
if ($('rngSfx')) $('rngSfx').oninput = e => { Save.data.settings.sfx = +e.target.value; Save.save(); Sound.applyVolumes(); };
if ($('rngVibe')) $('rngVibe').oninput = e => { Save.data.settings.vibe = +e.target.value; Save.save(); };

if ($('btnExportSave')) $('btnExportSave').onclick = () => {
  const blob = new Blob([JSON.stringify(Save.data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'nebula_vanguard_save.json'; a.click();
};
if ($('btnImportSave')) $('btnImportSave').onclick = () => {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json';
  inp.onchange = ev => {
    const f = ev.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { Save.data = { ...DEFAULT_SAVE, ...JSON.parse(r.result) }; Save.save(); toast('تم استيراد الحفظ'); } catch (_) { toast('ملف غير صالح'); } };
    r.readAsText(f);
  };
  inp.click();
};
if ($('btnResetSave')) $('btnResetSave').onclick = () => { if (confirm('تصفير كل التقدم؟')) Save.reset(); };

if ($('btnAtk')) $('btnAtk').addEventListener('pointerdown', e => { e.preventDefault(); triggerAttack(); });
if ($('btnJump')) $('btnJump').addEventListener('pointerdown', e => { e.preventDefault(); triggerJump(); });
if ($('btnDashParry')) $('btnDashParry').addEventListener('pointerdown', e => { e.preventDefault(); triggerDashOrParry(); });

for (const ab of ABILITY_META) {
  const el = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
  if (el) el.addEventListener('pointerdown', e => { e.preventDefault(); useAbility(ab.id); });
}

const stickZone = $('stickZone');
const stickKnob = $('stickKnob');
let stickPointerId = null;

function updateStick(cx, cy) {
  if (!stickZone || !stickKnob) return;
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

if (stickZone) {
  stickZone.addEventListener('pointerdown', e => { e.preventDefault(); stickPointerId = e.pointerId; stickZone.setPointerCapture(e.pointerId); updateStick(e.clientX, e.clientY); });
  stickZone.addEventListener('pointermove', e => { if (e.pointerId === stickPointerId) updateStick(e.clientX, e.clientY); });
  const releaseStick = e => { if (e.pointerId !== stickPointerId) return; stickPointerId = null; State.input.joyX = 0; State.input.joyY = 0; if (stickKnob) stickKnob.style.transform = 'translate(-50%,-50%)'; };
  stickZone.addEventListener('pointerup', releaseStick);
  stickZone.addEventListener('pointercancel', releaseStick);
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
  if ((k === 'escape' || k === 'p') && $('pauseBtn')) $('pauseBtn').click();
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
