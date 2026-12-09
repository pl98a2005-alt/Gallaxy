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
  { id: 1, name: 'الفجر السديمي', gateStars: 20, bgTop: '#040614', bgMid: '#0c1432', accent: '#38f8ff', platTop: '#38f8ff', platBody: '#132145', bossName: 'حارس المدار', bossColor: '#f43f5e', mentorTip: 'المدرّع يصد من الأمام فالتفّ حوله، والداعم يقوّي غيره فاقضِ عليه أولاً!', mentorLine: 'أهلاً بك يا طليعة النبض! سأحمي ظهرك وأريك قراءة الأدوار والتوقيت قبل أن نعيد التوازن للسديم.', story: 'استيقظت طليعة النبض في أطراف السديم بعد اضطراب المدارات. يرافقك المرشد الدفاعي في أولى الخطوات لاختبار قراءتك للأدوار قبل مواجهة حارس المدار.' },
  { id: 2, name: 'الجمر البركاني', gateStars: 22, bgTop: '#160508', bgMid: '#3b0d14', accent: '#fb923c', platTop: '#fb923c', platBody: '#2b1216', bossName: 'سيد الصهارة', bossColor: '#ff4d2a', mentorTip: 'فجّر خلايا الطاقة عند مرور الأعداء، وتفادَ المناطق الأرضية المعلنة بالتحذير.', mentorLine: 'الحرارة هنا مرتفعة؛ استغل خلايا الطاقة والمناورة ولا تقف في خط الخطر المعلن.', story: 'بعد تهدئة الفجر السديمي قادت آثار الطاقة نحو قلب بركاني مشتعل، حيث يتطلب التمركز واستغلال الساحة دقة أعلى قبل لقاء سيد الصهارة.' },
  { id: 3, name: 'الصقيع الكريستالي', gateStars: 24, bgTop: '#051124', bgMid: '#0e294b', accent: '#7dd3fc', platTop: '#bae6fd', platBody: '#133156', bossName: 'عملاق البلور', bossColor: '#38bdf8', mentorTip: 'احتمِ بالحاجز المؤقت من القنّاص أو ارتدّ مقذوفاته بـ (صد) في اللحظة المناسبة.', mentorLine: 'البلورات تعكس طاقة قاسية؛ اقرأ خط التصويب واستعد للارتداد أو الاحتماء.', story: 'خلف حزام الجمر تمتد جزر متجمدة تحفظ بلورات طاقة قديمة تحرسها وحدات بعيدة المدى يقودها عملاق البلور.' },
  { id: 4, name: 'العاصفة الرعدية', gateStars: 25, bgTop: '#0c0724', bgMid: '#21134d', accent: '#fde047', platTop: '#fde047', platBody: '#1d163d', bossName: 'ملك الصواعق', bossColor: '#facc15', mentorTip: 'موزّع الصواعق وصاعقة السلسلة مثاليان لتفكيك التجمعات القريبة.', mentorLine: 'العاصفة هنا سريعة؛ ابقَ في حركة مستمرة ولا تتأخر في الهجوم المرتد.', story: 'تشتد المقاومة في العاصفة الرعدية؛ هجمات أسرع وموجات مختلطة تسبق المواجهة مع ملك الصواعق.' },
  { id: 5, name: 'الظلال المعمارية', gateStars: 26, bgTop: '#090617', bgMid: '#1d1138', accent: '#c084fc', platTop: '#c084fc', platBody: '#19112e', bossName: 'شبح الظل', bossColor: '#a855f7', mentorTip: 'استخدم المنصة المتحركة للوصول للأهداف العالية أو الإفلات من الضغط.', mentorLine: 'الظلال تخفي المناورات؛ استثمر المنصة المتحركة وارتفاعك بذكاء.', story: 'في أطلال معمارية قديمة تغمرها الظلال تتربص هجمات مباغتة تقودها إرادة شبح الظل.' },
  { id: 6, name: 'الرمال الذهبية', gateStars: 27, bgTop: '#191004', bgMid: '#3d270a', accent: '#fbbf24', platTop: '#fbbf24', platBody: '#2e1f0c', bossName: 'حامي الكثبان', bossColor: '#f59e0b', mentorTip: 'حافظ على استمرارية الكومبو وفعّل قدراتك عند تجمع الأعداء أو الداعمين.', mentorLine: 'الأعداد هنا تتزايد؛ اجمع الكومبو ووزّع قدراتك في اللحظة المناسبة.', story: 'عواصف ذهبية كثيفة تلف ساحة الرمال؛ كثافة المهاجمين تختبر قدرتك على السيطرة قبل تحدي حامي الكثبان.' },
  { id: 7, name: 'النواة المغناطيسية', gateStars: 28, bgTop: '#041226', bgMid: '#0b2a54', accent: '#22d3ee', platTop: '#22d3ee', platBody: '#102847', bossName: 'قلب النواة', bossColor: '#06b6d4', mentorTip: 'قاطع تحضير الهجمات واضرب في نافذة الترنّح أو الاستشفاء لضرر مضاعف.', mentorLine: 'المجال المغناطيسي مشحون؛ اضرب بدقة عندما ينكشف العدو بعد هجومه.', story: 'اقتربت الرحلة من مراكز الطاقة النابضة حيث تختبر النواة المغناطيسية اتزانك قبل مواجهة قلب النواة.' },
  { id: 8, name: 'الشفق القرمزي', gateStars: 28, bgTop: '#1a040e', bgMid: '#420b23', accent: '#fb7185', platTop: '#fb7185', platBody: '#2e0b1b', bossName: 'نصل الشفق', bossColor: '#f43f5e', mentorTip: 'شعاع الفوتون يخترق الصفوف ويترك أثراً حرارياً مستمراً على الأهداف.', mentorLine: 'الأفق قرمزي والهجمات حادة؛ توقيت الصد والاختراق هنا يصنع الفارق.', story: 'يشتعل الأفق بلون الشفق القرمزي مع اقترابك من ذروة التحدي، حيث يختبر نصل الشفق سرعة استجابتك.' },
  { id: 9, name: 'الفراغ الكوني', gateStars: 29, bgTop: '#050412', bgMid: '#150d36', accent: '#e879f9', platTop: '#e879f9', platBody: '#161030', bossName: 'سيد الفراغ', bossColor: '#d946ef', mentorTip: 'ادمج القفز والاندفاع والقدرات معاً لتجاوز موجات الفراغ المتسارعة.', mentorLine: 'في الفراغ الكوني لا مجال للتردد؛ كل حركة محسوبة تقرّبنا من الحقيقة.', story: 'جزر معلّقة في فراغ سحيق تقترب بك من كشف مصدر الخلل خلف سيد الفراغ.' },
  { id: 10, name: 'القمة السيادية', gateStars: 30, bgTop: '#140f04', bgMid: '#332409', accent: '#fde047', platTop: '#fde047', platBody: '#261d0b', bossName: 'إمبراطور السديم', bossColor: '#facc15', mentorTip: 'أظهر كل ما أتقنته في رحلتك؛ قراءة الأدوار، الصد، الاندفاع، والقدرات!', mentorLine: 'هذه هي القمة السيادية؛ قاتل بقلب واحد لنعيد النور الكامل إلى المدار!', story: 'وصلت إلى القمة السيادية حيث تتجمع أقصى التحديات في مواجهة إمبراطور السديم لحسم مصير المدار.' }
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
    blaster: `<svg viewBox="0 0 84 56">
      <defs>
        <linearGradient id="blBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="55%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#060b18"/>
        </linearGradient>
        <linearGradient id="blCore" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#0284c7"/>
          <stop offset="50%" stop-color="#38f8ff"/>
          <stop offset="100%" stop-color="#e0f2fe"/>
        </linearGradient>
      </defs>
      <path d="M12 20 L38 17 L64 21 L64 29 L44 31 L14 31 Z" fill="url(#blBody)" stroke="#38f8ff" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M18 31 L13 45 L24 45 L28 31 Z" fill="#0b1224" stroke="#38bdf8" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M28 31 L32 38 L40 38 L42 31" fill="none" stroke="#64748b" stroke-width="1.6"/>
      <rect x="22" y="21" width="22" height="6.5" rx="2" fill="#071326" stroke="#22d3ee" stroke-width="1.1"/>
      <rect x="24" y="22.5" width="18" height="3.5" rx="1.5" fill="url(#blCore)"/>
      <line x1="48" y1="18.5" x2="58" y2="19.5" stroke="#7dd3fc" stroke-width="1.4" stroke-linecap="round"/>
      <line x1="48" y1="29.5" x2="58" y2="28.5" stroke="#0284c7" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="64" cy="25" r="5" fill="#082f49" stroke="#67e8f9" stroke-width="1.5"/>
      <circle cx="64" cy="25" r="2.5" fill="#ffffff"/>
    </svg>`,

    shotgun: `<svg viewBox="0 0 84 56">
      <defs>
        <linearGradient id="shBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#451a03"/>
          <stop offset="55%" stop-color="#1c1917"/>
          <stop offset="100%" stop-color="#0c0a09"/>
        </linearGradient>
        <linearGradient id="shAccent" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#d97706"/>
          <stop offset="55%" stop-color="#fbbf24"/>
          <stop offset="100%" stop-color="#fef08a"/>
        </linearGradient>
      </defs>
      <path d="M9 17 L43 16 L46 34 L12 34 Z" fill="url(#shBody)" stroke="url(#shAccent)" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M16 34 L10 46 L22 46 L27 34 Z" fill="#18120e" stroke="#f59e0b" stroke-width="1.5"/>
      <rect x="20" y="21" width="17" height="7" rx="2" fill="#291508" stroke="#fb923c" stroke-width="1.2"/>
      <line x1="24" y1="22.5" x2="24" y2="26.5" stroke="#fbbf24" stroke-width="1.3"/>
      <line x1="28" y1="22.5" x2="28" y2="26.5" stroke="#fbbf24" stroke-width="1.3"/>
      <line x1="32" y1="22.5" x2="32" y2="26.5" stroke="#fbbf24" stroke-width="1.3"/>
      <rect x="44" y="16" width="27" height="4.6" rx="1.6" fill="#f59e0b" stroke="#fef08a" stroke-width="0.9"/>
      <rect x="45" y="22.5" width="30" height="5.2" rx="1.6" fill="url(#shAccent)" stroke="#fffbeb" stroke-width="0.9"/>
      <rect x="44" y="29.8" width="27" height="4.6" rx="1.6" fill="#ea580c" stroke="#fed7aa" stroke-width="0.9"/>
      <rect x="47" y="15" width="4" height="20.5" rx="1" fill="#292524" stroke="#fbbf24" stroke-width="1.1"/>
      <rect x="61" y="15" width="4" height="20.5" rx="1" fill="#292524" stroke="#fbbf24" stroke-width="1.1"/>
    </svg>`,

    laser: `<svg viewBox="0 0 84 56">
      <defs>
        <linearGradient id="lsBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#18181b"/>
          <stop offset="60%" stop-color="#27272a"/>
          <stop offset="100%" stop-color="#3f1122"/>
        </linearGradient>
        <linearGradient id="lsBeam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#e11d48"/>
          <stop offset="60%" stop-color="#fb7185"/>
          <stop offset="100%" stop-color="#ffffff"/>
        </linearGradient>
      </defs>
      <path d="M9 18 L39 17 L50 21 L50 33 L39 36 L11 36 Z" fill="url(#lsBody)" stroke="#fb7185" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M16 36 L12 46 L22 46 L25 36 Z" fill="#18181b" stroke="#f43f5e" stroke-width="1.4"/>
      <rect x="17" y="22.5" width="23" height="7" rx="3" fill="#1f0914" stroke="#fda4af" stroke-width="1.2"/>
      <rect x="19" y="24.3" width="19" height="3.4" rx="1.7" fill="url(#lsBeam)"/>
      <rect x="52" y="20" width="3" height="14" rx="1.2" fill="#fda4af"/>
      <rect x="58" y="21.5" width="2.5" height="11" rx="1" fill="#fb7185"/>
      <line x1="61" y1="27" x2="78" y2="27" stroke="#fb7185" stroke-width="6.5" stroke-linecap="round" opacity="0.45"/>
      <line x1="61" y1="27" x2="78" y2="27" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,

    meteor: `<svg viewBox="0 0 84 56">
      <defs>
        <radialGradient id="mtOrb" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="32%" stop-color="#fef08a"/>
          <stop offset="68%" stop-color="#f97316"/>
          <stop offset="100%" stop-color="#991b1b"/>
        </radialGradient>
        <linearGradient id="mtTail" x1="1" y1="0.5" x2="0" y2="0.5">
          <stop offset="0%" stop-color="#fb923c" stop-opacity="0.9"/>
          <stop offset="55%" stop-color="#dc2626" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="M8 28 Q26 11 54 17 L54 39 Q26 45 8 28 Z" fill="url(#mtTail)"/>
      <path d="M12 20 L34 16 M14 36 L36 40 M18 28 L42 28" stroke="#fde047" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
      <path d="M36 16 L52 14 L52 42 L36 40 Z" fill="#29110c" stroke="#fb923c" stroke-width="1.7"/>
      <circle cx="56" cy="28" r="12.5" fill="url(#mtOrb)" stroke="#ffedd5" stroke-width="1.8"/>
      <circle cx="53" cy="24" r="3.2" fill="#9a3412" opacity="0.55"/>
      <circle cx="60" cy="31" r="2.3" fill="#7c2d12" opacity="0.55"/>
    </svg>`,

    volt: `<svg viewBox="0 0 84 56">
      <defs>
        <linearGradient id="voBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#312e81"/>
          <stop offset="55%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#09081c"/>
        </linearGradient>
        <linearGradient id="voBolt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="45%" stop-color="#fef08a"/>
          <stop offset="100%" stop-color="#eab308"/>
        </linearGradient>
      </defs>
      <path d="M9 19 L40 18 L44 35 L11 35 Z" fill="url(#voBody)" stroke="#fde047" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M16 35 L12 45 L22 45 L25 35 Z" fill="#17153b" stroke="#facc15" stroke-width="1.4"/>
      <rect x="17" y="22.5" width="18" height="7" rx="2" fill="#0f0d29" stroke="#fde047" stroke-width="1.2"/>
      <circle cx="26" cy="26" r="2.6" fill="#fef08a"/>
      <path d="M42 18 L57 12 L62 15" fill="none" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M43 35 L58 41 L63 38" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="48,14 60,24 51,26 66,41 44,29 54,26" fill="url(#voBolt)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
    </svg>`,

    bomb: `<svg viewBox="0 0 68 46">
      <defs><radialGradient id="gBo" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></radialGradient></defs>
      <circle cx="31" cy="26" r="12" fill="url(#gBo)" stroke="#fde68a" stroke-width="2"/>
      <path d="M40 16 L48 8" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/>
      <polygon points="51,4 53,8 57,9 53,11 51,15 49,11 45,9 49,8" fill="#fb7185"/>
    </svg>`,
    shield: `<svg viewBox="0 0 68 46">
      <defs><linearGradient id="gSi" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a5f3fc"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs>
      <path d="M34 6 L51 12 V25 C51 34 42 39 34 42 C26 39 17 34 17 25 V12 Z" fill="rgba(56,248,255,0.22)" stroke="url(#gSi)" stroke-width="2.4"/>
      <path d="M34 12 L45 16 V25 C45 31 39 35 34 37" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.85"/>
    </svg>`,
    slow: `<svg viewBox="0 0 68 46">
      <defs><radialGradient id="gSl" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="60%" stop-color="#a855f7"/><stop offset="100%" stop-color="#3b0764"/></radialGradient></defs>
      <circle cx="34" cy="25" r="13.5" fill="url(#gSl)" stroke="#e879f9" stroke-width="2.2"/>
      <path d="M34 16 V25 L41 29" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round"/>
      <rect x="29" y="5" width="10" height="3.5" rx="1.5" fill="#c084fc"/>
    </svg>`,
    bolt: `<svg viewBox="0 0 68 46">
      <polygon points="38,5 17,26 31,26 26,41 49,18 34,18" fill="#fde047" stroke="#ffffff" stroke-width="1.5"/>
    </svg>`,
    vanguard: `<svg viewBox="0 0 68 46">
      <path d="M34 5 L50 24 L41 39 L34 34 L27 39 L18 24 Z" fill="#0f172a" stroke="#22f6ff" stroke-width="2.2"/>
      <path d="M24 21 L34 12 L44 21 L34 30 Z" fill="rgba(34,246,255,0.2)" stroke="#c084fc" stroke-width="1.6"/>
      <circle cx="34" cy="21" r="4" fill="#ffffff"/>
    </svg>`,
    striker: `<svg viewBox="0 0 68 46">
      <polygon points="34,4 53,22 38,26 42,41 22,23 36,19" fill="#1e1b4b" stroke="#ff5cf4" stroke-width="2.2"/>
      <circle cx="35" cy="21" r="3.8" fill="#fde047"/>
    </svg>`,
    warden: `<svg viewBox="0 0 68 46">
      <path d="M17 9 H51 V24 C51 34 34 41 34 41 C34 41 17 34 17 24 Z" fill="#052e16" stroke="#4ade80" stroke-width="2.4"/>
      <rect x="31" y="15" width="6" height="16" rx="1.5" fill="#86efac"/>
      <rect x="26" y="20" width="16" height="6" rx="1.5" fill="#86efac"/>
    </svg>`,
    hp: `<svg viewBox="0 0 68 46"><path d="M34 38 C34 38 13 26 13 15 C13 9 19 6 24 6 C28 6 32 9 34 12 C36 9 40 6 44 6 C49 6 55 9 55 15 C55 26 34 38 34 38 Z" fill="#fb7185" stroke="#ffe4e6" stroke-width="1.7"/></svg>`,
    dmg: `<svg viewBox="0 0 68 46"><line x1="16" y1="36" x2="49" y2="9" stroke="#38f8ff" stroke-width="4" stroke-linecap="round"/><line x1="51" y1="36" x2="18" y2="9" stroke="#c084fc" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="22.5" r="4.5" fill="#fde047"/></svg>`,
    spd: `<svg viewBox="0 0 68 46"><path d="M12 16 H42 C48 16 51 13 51 9 C51 6 48 4 44 4" fill="none" stroke="#38f8ff" stroke-width="2.6" stroke-linecap="round"/><path d="M10 25 H50 C55 25 58 28 58 32 C58 35 55 37 51 37" fill="none" stroke="#4ade80" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    parry: `<svg viewBox="0 0 68 46"><polygon points="34,5 40,17 53,23 40,29 34,41 28,29 15,23 28,17" fill="#4ade80" stroke="#ffffff" stroke-width="1.6"/></svg>`,
    slash: `<svg viewBox="0 0 68 46"><path d="M14 36 Q35 7 55 10 Q40 23 22 38 Z" fill="#38f8ff" stroke="#ffffff" stroke-width="1.5"/></svg>`,
    fire: `<svg viewBox="0 0 68 46"><path d="M34 6 C43 16 50 22 50 30 A16 16 0 0 1 18 30 C18 22 26 16 34 6 Z" fill="#fb923c" stroke="#fde047" stroke-width="1.6"/></svg>`,
    feather: `<svg viewBox="0 0 68 46"><path d="M15 36 C22 18 37 9 53 8 C47 22 35 32 20 36 Z" fill="#c084fc" stroke="#ffffff" stroke-width="1.5"/></svg>`,
    heal: `<svg viewBox="0 0 68 46"><rect x="14" y="10" width="40" height="26" rx="7" fill="#064e3b" stroke="#4ade80" stroke-width="2.2"/><rect x="31" y="15" width="6" height="16" rx="1.5" fill="#86efac"/><rect x="26" y="20" width="16" height="6" rx="1.5" fill="#86efac"/></svg>`
  };
  return map[kind] || artSvg('vanguard');
}

function buildStorySceneSvg(isl) {
  return `<svg viewBox="0 0 520 146">
    <defs>
      <linearGradient id="scBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isl.bgTop}"/>
        <stop offset="100%" stop-color="${isl.bgMid}"/>
      </linearGradient>
    </defs>
    <rect width="520" height="146" fill="url(#scBg)"/>
    <circle cx="100" cy="38" r="34" fill="${isl.accent}" opacity="0.22"/>
    <circle cx="420" cy="44" r="40" fill="${isl.bossColor}" opacity="0.22"/>
    <rect x="0" y="106" width="520" height="40" fill="${isl.platBody}"/>
    <line x1="0" y1="106" x2="520" y2="106" stroke="${isl.platTop}" stroke-width="3"/>
    <g transform="translate(152,84)">
      <path d="M-8 -11 L-24 -3 L-11 4 Z" fill="#4ade80" opacity="0.78"/>
      <line x1="-4" y1="7" x2="-8" y2="22" stroke="#86efac" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="4" y1="7" x2="8" y2="22" stroke="#dcfce7" stroke-width="4.5" stroke-linecap="round"/>
      <polygon points="-10,-12 10,-12 8,8 -8,8" fill="#064e3b" stroke="#4ade80" stroke-width="2.2"/>
      <circle cx="0" cy="-18" r="7" fill="#dcfce7" stroke="#4ade80" stroke-width="1.8"/>
      <path d="M16 -16 C26 -12 26 4 16 10" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g transform="translate(232,84)">
      <path d="M-10 -11 L-28 -18 L-15 -3 Z" fill="#c084fc" opacity="0.82"/>
      <line x1="-4" y1="7" x2="-9" y2="22" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
      <line x1="4" y1="7" x2="9" y2="22" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
      <polygon points="-11,-12 11,-12 8,8 -8,8" fill="#0f172a" stroke="${isl.accent}" stroke-width="2.4"/>
      <path d="M-9 -14 Q0 -31 12 -20 L10 -12 Z" fill="#e0f2fe" stroke="${isl.accent}" stroke-width="2"/>
      <line x1="10" y1="-4" x2="29" y2="-4" stroke="${isl.accent}" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g transform="translate(396,76)">
      <polygon points="0,-28 26,6 15,30 -15,30 -26,6" fill="#180c24" stroke="${isl.bossColor}" stroke-width="2.6"/>
      <polygon points="0,-14 11,-2 0,10 -11,-2" fill="${isl.bossColor}"/>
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

// ===== SAVE SYSTEM WITH SAFE SANITIZATION =====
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
  settings: { music: 45, sfx: 75, vibe: 45, padSwapped: false }
};

function sanitizeSave(rawObj) {
  const base = JSON.parse(JSON.stringify(DEFAULT_SAVE));
  if (!rawObj || typeof rawObj !== 'object') return base;
  const num = (v, fb, min = 0, max = 999999999) => (typeof v === 'number' && Number.isFinite(v)) ? clamp(v, min, max) : fb;
  base.coins = Math.floor(num(rawObj.coins, base.coins, 0));
  base.gems = Math.floor(num(rawObj.gems, base.gems, 0));
  base.bestScore = Math.floor(num(rawObj.bestScore, base.bestScore, 0));
  base.bestWave = Math.floor(num(rawObj.bestWave, base.bestWave, 1, 100));
  base.totalKills = Math.floor(num(rawObj.totalKills, base.totalKills, 0));
  base.totalParries = Math.floor(num(rawObj.totalParries, base.totalParries, 0));
  base.totalGames = Math.floor(num(rawObj.totalGames, base.totalGames, 0));
  base.unlockedLevel = Math.floor(num(rawObj.unlockedLevel, base.unlockedLevel, 1, 100));

  if (rawObj.levelStars && typeof rawObj.levelStars === 'object') {
    for (const [k, v] of Object.entries(rawObj.levelStars)) {
      const lvNum = Number(k);
      if (lvNum >= 1 && lvNum <= 100 && typeof v === 'number' && Number.isFinite(v)) {
        base.levelStars[lvNum] = clamp(Math.floor(v), 0, 3);
      }
    }
  }

  if (typeof rawObj.char === 'string' && CHARS.some(c => c.id === rawObj.char)) base.char = rawObj.char;
  if (Array.isArray(rawObj.ownedWeapons)) {
    const valid = rawObj.ownedWeapons.filter(id => typeof id === 'string' && WEAPONS.some(w => w.id === id));
    if (valid.length > 0) base.ownedWeapons = Array.from(new Set(['blaster', ...valid]));
  }
  if (typeof rawObj.weapon === 'string' && base.ownedWeapons.includes(rawObj.weapon)) base.weapon = rawObj.weapon;

  if (Array.isArray(rawObj.unlockedAbilities)) {
    const validAb = rawObj.unlockedAbilities.filter(id => typeof id === 'string' && ABILITY_META.some(a => a.id === id));
    if (validAb.length > 0) base.unlockedAbilities = Array.from(new Set(['bomb', ...validAb]));
  }

  if (rawObj.upgrades && typeof rawObj.upgrades === 'object') {
    for (const u of UPGRADES_META) {
      base.upgrades[u.id] = clamp(Math.floor(num(rawObj.upgrades[u.id], 0, 0, u.max)), 0, u.max);
    }
  }

  if (rawObj.achievements && typeof rawObj.achievements === 'object') {
    for (const a of ACHIEVEMENTS) {
      base.achievements[a.id] = !!rawObj.achievements[a.id];
    }
  }

  if (rawObj.settings && typeof rawObj.settings === 'object') {
    base.settings.music = Math.floor(num(rawObj.settings.music, base.settings.music, 0, 100));
    base.settings.sfx = Math.floor(num(rawObj.settings.sfx, base.settings.sfx, 0, 100));
    base.settings.vibe = Math.floor(num(rawObj.settings.vibe, base.settings.vibe, 0, 100));
    base.settings.padSwapped = !!rawObj.settings.padSwapped;
  }

  return base;
}

const Save = {
  data: sanitizeSave(DEFAULT_SAVE),
  load() {
    try {
      const raw = localStorage.getItem('nebula_vanguard_save_v5');
      if (raw) this.data = sanitizeSave(JSON.parse(raw));
    } catch (_) {
      this.data = sanitizeSave(DEFAULT_SAVE);
    }
  },
  save() {
    try { localStorage.setItem('nebula_vanguard_save_v5', JSON.stringify(this.data)); } catch (_) {}
  },
  reset() {
    localStorage.removeItem('nebula_vanguard_save_v5');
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
  volt() { this.play(1740, 0.07, 'square', 0.11, 520, 'sfx', 3500); },
  dash() { this.play(540, 0.09, 'sine', 0.13, 880, 'sfx', 2400); },
  parry() {
    this.play(1046, 0.14, 'sine', 0.22, 1568, 'sfx', 3600);
    this.play(1568, 0.16, 'triangle', 0.16, 2093, 'sfx', 3800);
  },
  armorBreak() {
    this.play(640, 0.11, 'square', 0.18, 210, 'sfx', 2400);
    this.play(260, 0.16, 'sawtooth', 0.16, 90, 'sfx', 1400);
  },
  hit(heavy = false) {
    if (heavy) {
      this.play(230, 0.12, 'square', 0.2, 82, 'sfx', 1800);
      this.play(115, 0.18, 'sawtooth', 0.22, 42, 'sfx', 1100);
    } else {
      this.play(195, 0.08, 'triangle', 0.13, 85, 'sfx', 1500);
    }
  },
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
  { id: 'blaster', name: 'نبض الفجر', art: 'blaster', price: 0, gems: 0, rate: 0.22, count: 1, spread: 0, speed: 720, desc: 'طلقة دقيقة تكافئ الإصابة على الأعداء المربكين أو المكشوفين' },
  { id: 'shotgun', name: 'مشتت النجوم', art: 'shotgun', price: 280, gems: 1, rate: 0.38, count: 3, spread: 0.16, speed: 650, desc: '3 طلقات متفرعة بدفع قوي وتأثير عالٍ ضد الدروع الأمامية' },
  { id: 'laser', name: 'شعاع الفوتون', art: 'laser', price: 520, gems: 2, rate: 0.25, count: 1, spread: 0, speed: 960, desc: 'شعاع يخترق الصفوف والمدرّعين ويسبب ضرراً مستمراً بالحرق' },
  { id: 'meteor', name: 'قوس النيزك', art: 'meteor', price: 680, gems: 2, rate: 0.44, count: 1, spread: 0, speed: 610, desc: 'نيزك متوهج بانفجار موجة صدمية عند الإصابة' },
  { id: 'volt', name: 'موزّع الصواعق', art: 'volt', price: 760, gems: 3, rate: 0.2, count: 2, spread: 0.08, speed: 860, desc: 'شحنات كهربائية تقفز بصاعقة إضافية وتُربك العدو مؤقتاً' }
];

const ABILITY_META = [
  { id: 'bomb', name: 'قنبلة نبضية', art: 'bomb', price: 0, cd: 8, cost: 25, desc: 'تضر وتدفع وتقاطع الأعداء القريبين (تستهلك 25 طاقة)' },
  { id: 'shield', name: 'درع طاقة', art: 'shield', price: 250, cd: 12, cost: 20, desc: 'حماية مؤقتة لـ 4.5 ثانية (تستهلك 20 طاقة)' },
  { id: 'slow', name: 'إبطاء الزمن', art: 'slow', price: 350, cd: 10, cost: 20, desc: 'يبطئ الأعداء والمقذوفات لـ 3 ثوانٍ (تستهلك 20 طاقة)' },
  { id: 'bolt', name: 'صاعقة سلسلة', art: 'bolt', price: 450, cd: 6, cost: 15, desc: 'تضرب حتى 5 أعداء بصواعق متتابعة (تستهلك 15 طاقة)' }
];

const UPGRADES_META = [
  { id: 'hp', name: 'درع الهيكل', art: 'hp', price: 140, max: 6, desc: '+20 صحة قصوى' },
  { id: 'dmg', name: 'مضاعف النواة', art: 'dmg', price: 170, max: 6, desc: '+6 ضرر أساسي' },
  { id: 'spd', name: 'محرك الدفع', art: 'spd', price: 150, max: 6, desc: '+25 سرعة حركة' },
  { id: 'parry', name: 'مكثف الصد', art: 'parry', price: 190, max: 5, desc: '+25% ضرر ارتداد الصد ونافذة أوسع' }
];

const ACHIEVEMENTS = [
  { id: 'k10', name: 'أول اشتباك', desc: 'اهزم 10 أعداء', fn: d => d.totalKills >= 10 },
  { id: 'k50', name: 'كاسح المدار', desc: 'اهزم 50 عدواً', fn: d => d.totalKills >= 50 },
  { id: 'p5', name: 'سيد الارتداد', desc: 'نفّذ 5 عمليات صد موقوتة', fn: d => d.totalParries >= 5 },
  { id: 'l10', name: 'قاهر الجزر', desc: 'افتح المستوى 10 أو أعلى', fn: d => d.unlockedLevel >= 10 },
  { id: 's2000', name: 'نجم الطليعة', desc: 'اجمع 2000 نقطة', fn: d => d.bestScore >= 2000 }
];

const CHAR_DRAFT_CARDS = [
  {
    kind: 'char', tag: 'بطاقة شخصية', name: 'نبض الحياة', art: 'hp',
    desc: '+25 صحة قصوى وترميم 45 دم مع نبضة شفاء',
    apply: p => {
      p.maxHp += 25;
      p.hp = Math.min(p.maxHp, p.hp + 45);
      addShockwave(p.x, p.y, 74, '#4ade80');
      spawnParticles(p.x, p.y, '#4ade80', 14, 190);
    }
  },
  {
    kind: 'char', tag: 'بطاقة شخصية', name: 'خفة مدار', art: 'feather',
    desc: '+16% سرعة حركة واندفاع أسرع مع أثر مدار',
    apply: p => {
      p.spd *= 1.16;
      p.dashCdMax = Math.max(0.35, p.dashCdMax * 0.78);
      addShockwave(p.x, p.y, 68, '#c084fc');
      spawnParticles(p.x, p.y, '#c084fc', 12, 210);
    }
  },
  {
    kind: 'char', tag: 'بطاقة شخصية', name: 'مكثف الطاقة', art: 'heal',
    desc: '+40 طاقة وتقليل انتظار القدرات 18%',
    apply: p => {
      p.energy = Math.min(100, p.energy + 40);
      for (const k of Object.keys(State.cd)) State.cd[k] *= 0.82;
      addShockwave(p.x, p.y, 72, '#38f8ff');
    }
  },
  {
    kind: 'char', tag: 'بطاقة شخصية', name: 'نصل الارتداد', art: 'parry',
    desc: '+32% مدى الضربة القريبة وضرر الصد',
    apply: p => {
      p.slashRadius *= 1.32;
      p.parryBonus += 0.32;
      addShockwave(p.x, p.y, 82, '#4ade80');
    }
  }
];

function getWeaponDraftCards() {
  const w = WEAPONS.find(item => item.id === Save.data.weapon) || WEAPONS[0];
  return [
    {
      kind: 'weap', tag: `سلاح: ${w.name}`, name: 'تواتر الفوهة', art: w.art,
      desc: `+25% سرعة إطلاق لـ (${w.name})`,
      apply: p => {
        p.fireRateMult *= 0.76;
        addShockwave(p.x, p.y, 58, '#fde047');
      }
    },
    {
      kind: 'weap', tag: `سلاح: ${w.name}`, name: 'نواة الشحن', art: 'fire',
      desc: `+30% ضرر لـ (${w.name})`,
      apply: p => {
        p.dmgMult += 0.3;
        addShockwave(p.x, p.y, 64, '#fb923c');
      }
    },
    {
      kind: 'weap', tag: `سلاح: ${w.name}`, name: 'حزمة مزدوجة', art: 'slash',
      desc: `+1 مقذوف أو حزمة إضافية لـ (${w.name})`,
      apply: p => {
        p.extraShots += 1;
        addShockwave(p.x, p.y, 66, '#38f8ff');
      }
    }
  ];
}

// ===== ENGINE STATE =====
const State = {
  running: false,
  paused: false,
  stageCleared: false,
  width: 360,
  height: 640,
  dpr: Math.min(window.devicePixelRatio || 1, 2),
  zoom: 1.42,
  worldW: 1600,
  worldH: 900,
  time: 0,
  hitstop: 0,
  slowTimer: 0,
  shake: 0,
  damageFlash: 0,
  shockwaves: [],
  beams: [],
  bolts: [],
  camX: 0,
  camY: 0,
  levelStage: 1,
  stageKills: 0,
  stageTarget: 5,
  bossSpawned: false,
  waveQueue: [],
  challenge: null,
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
  arenaProps: [],
  hazards: [],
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
    { x: 0, y: groundY, w: State.worldW, h: 80, main: true, vx: 0, vy: 0 },
    { x: 240 + shift, y: groundY - 120, w: 250, h: 18, main: false, vx: 0, vy: 0 },
    {
      x: 640 - shift, y: groundY - 210, w: 250, h: 18, main: false,
      moving: true, baseX: 640 - shift, baseY: groundY - 210, rangeX: 75, vx: 0, vy: 0
    },
    { x: 1050 + shift, y: groundY - 130, w: 255, h: 18, main: false, vx: 0, vy: 0 }
  ];
}

function buildArenaProps() {
  const groundY = State.worldH - 80;
  State.arenaProps = [
    {
      id: 'cover_1', kind: 'cover',
      x: 520, y: groundY - 46, w: 18, h: 46,
      hp: 95, maxHp: 95, broken: false, respawnTimer: 0
    },
    {
      id: 'cell_1', kind: 'cell',
      x: 840, y: groundY - 22, r: 16,
      active: true, respawnTimer: 0
    },
    {
      id: 'cell_2', kind: 'cell',
      x: 1180, y: groundY - 22, r: 16,
      active: true, respawnTimer: 0
    }
  ];
  State.hazards = [
    {
      id: 'haz_1', x: 960, y: groundY - 6, w: 130, h: 10,
      phase: 'warn', timer: 1.8, warnDur: 2.0, activeDur: 1.4, cooldownDur: 2.8, dmg: 14
    }
  ];
}

function setupStageChallenge() {
  const options = [
    { id: 'support_first', label: 'تحدي: اقضِ على الداعمين أولاً', status: 'active', bonusCoins: 30, progress: 0, target: 1 },
    { id: 'no_hit', label: 'تحدي: أنهِ المرحلة دون تلقي ضرر', status: 'active', bonusCoins: 35, progress: 0, target: 1 },
    { id: 'parry_2', label: 'تحدي: نفّذ صدّين متقنين على الأقل', status: 'active', bonusCoins: 30, progress: 0, target: 2 }
  ];
  State.challenge = options[State.levelStage % options.length];
  updateChallengeHud();
}

function failChallenge(reason) {
  if (!State.challenge || State.challenge.status !== 'active') return;
  State.challenge.status = 'failed';
  updateChallengeHud();
  if (reason) toast(`فشل التحدي: ${reason}`);
}

function markChallengeProgress(type, amount = 1) {
  const ch = State.challenge;
  if (!ch || ch.status !== 'active') return;
  if (ch.id === type) {
    ch.progress += amount;
    if (ch.progress >= ch.target) {
      ch.status = 'done';
      toast('🏆 اكتمل التحدي الاختياري!');
    }
  }
  updateChallengeHud();
}

function updateChallengeHud() {
  const el = $('challengeHud');
  const ch = State.challenge;
  if (!el || !ch) return;
  el.classList.remove('failed', 'done');
  if (ch.id === 'parry_2' && ch.status === 'active') {
    el.textContent = `${ch.label} (${ch.progress}/${ch.target})`;
  } else if (ch.status === 'done') {
    el.classList.add('done');
    el.textContent = `✅ ${ch.label}`;
  } else if (ch.status === 'failed') {
    el.classList.add('failed');
    el.textContent = `❌ ${ch.label}`;
  } else {
    el.textContent = ch.label;
  }
}

function createPlayer() {
  const ch = CHARS.find(c => c.id === Save.data.char) || CHARS[0];
  const u = Save.data.upgrades;
  const maxHp = ch.hp + u.hp * 20;
  return {
    id: ch.id,
    x: State.worldW * 0.42,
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
    fireRateMult: 1,
    extraShots: 0,
    parryBonus: 0,
    spd: ch.spd + u.spd * 25,
    slashCd: 0,
    shootCd: 0,
    dashCd: 0,
    dashCdMax: 0.72,
    dashTimer: 0,
    parryCd: 0,
    parryWindow: 0,
    parryArc: null,
    invuln: 0,
    slashRadius: 74,
    slashArc: null,
    landSquash: 0,
    color: ch.color,
    accent: ch.accent
  };
}

function createMentor() {
  return {
    x: State.worldW * 0.42 - 54,
    y: State.worldH - 130,
    vx: 0, vy: 0,
    r: 19,
    facing: 1,
    atkCd: 1.0,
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

// ===== SEPARATED DASH & TIMED PARRY =====
function triggerDash() {
  try {
    const p = State && State.player;
    if (!p || !State.running || State.paused || State.stageCleared) return;
    if ((p.dashCd || 0) > 0) return;

    const dashCost = 10;
    const poweredDash = (p.energy || 0) >= dashCost;
    if (poweredDash) {
      p.energy = Math.max(0, p.energy - dashCost);
    }

    p.dashTimer = poweredDash ? 0.19 : 0.15;
    p.dashCd = poweredDash ? 0.72 : 1.05;
    p.invulnTimer = Math.max(p.invulnTimer || 0, p.dashTimer + 0.04);
    if (typeof playTone === 'function') {
      playTone(poweredDash ? 540 : 360, 0.08, 'triangle', 0.08);
    }
  } catch (err) {
    console.warn('triggerDash safe fallback:', err);
  }
}
function triggerParry() {
  try {
    const p = State && State.player;
    if (!p || !State.running || State.paused || State.stageCleared) return;
    if ((p.parryCd || 0) > 0) return;

    const parryCost = 8;
    const poweredParry = (p.energy || 0) >= parryCost;
    if (poweredParry) {
      p.energy = Math.max(0, p.energy - parryCost);
    }

    const upgLvl = (typeof Save !== 'undefined' && Save.data && Save.data.upgrades && Save.data.upgrades.parry) || 0;
    const baseWin = 0.24 + upgLvl * 0.025;
    p.parryTimer = baseWin * (poweredParry ? 1.08 : 0.85);
    p.parryCd = poweredParry ? 0.85 : 1.25;
    if (typeof playTone === 'function') {
      playTone(poweredParry ? 660 : 440, 0.09, 'sine', 0.09);
    }
  } catch (err) {
    console.warn('triggerParry safe fallback:', err);
  }
}
function checkTimedParryHits() {
  const p = State.player;
  if (!p || p.parryWindow <= 0) return false;

  let hitSomething = false;
  const parryReach = 94;

  for (const pr of State.projectiles) {
    if (pr.fromEnemy && Math.hypot(pr.x - p.x, pr.y - p.y) <= parryReach + pr.r) {
      pr.fromEnemy = false;
      pr.color = '#4ade80';
      const spd = Math.max(580, Math.hypot(pr.vx, pr.vy) * 1.45);
      const aimAngle = Math.atan2(pr.y - p.y, pr.x - p.x);
      pr.vx = Math.cos(aimAngle) * spd;
      pr.vy = Math.sin(aimAngle) * spd;
      pr.dmg = p.baseDmg * (2.0 + (Save.data.upgrades.parry || 0) * 0.25 + p.parryBonus);
      pr.life = 2.2;
      hitSomething = true;
    }
  }

  for (const e of [...State.enemies]) {
    if ((e.state === 'attack' || e.state === 'windup') && Math.hypot(e.x - p.x, e.y - p.y) <= parryReach + e.r) {
      e.state = 'staggered';
      e.stateTimer = 0;
      e.staggerTimer = 1.5;
      e.openPunishTimer = 1.7;
      const pushDir = e.x >= p.x ? 1 : -1;
      e.vx = pushDir * 290;
      const counterDmg = p.baseDmg * (1.35 + (Save.data.upgrades.parry || 0) * 0.25 + p.parryBonus);
      damageEnemy(e, counterDmg, pushDir * 250, { isParryCounter: true, armorBreak: true });
      hitSomething = true;
    }
  }

  if (hitSomething) {
    p.parryWindow = 0;
    p.parryCd = 0.25;
    Save.data.totalParries++;
    markChallengeProgress('parry_2', 1);
    State.score += 140 * State.combo;
    p.energy = Math.min(100, p.energy + 26);
    State.hitstop = 0.055;
    State.shake = 11;
    addShockwave(p.x + p.facing * 16, p.y, 82, '#4ade80');
    Sound.parry();
    addPopup(p.x, p.y - 40, 'صد متقن! اضغط للهجوم المرتد', '#4ade80');
    spawnParticles(p.x + p.facing * 20, p.y, '#4ade80', 16, 290);
  }
  return hitSomething;
}

function detonateEnergyCell(cell) {
  if (!cell || !cell.active) return;
  cell.active = false;
  cell.respawnTimer = 11;
  State.hitstop = 0.05;
  State.shake = 14;
  Sound.explode();
  addShockwave(cell.x, cell.y, 145, '#38f8ff');
  addShockwave(cell.x, cell.y, 92, '#fbbf24');
  spawnParticles(cell.x, cell.y, '#38f8ff', 22, 310);
  addPopup(cell.x, cell.y - 34, 'تفجير خلية طاقة!', '#38f8ff');

  const p = State.player;
  const blastDmg = (p ? p.baseDmg : 24) * 2.1;
  for (const e of [...State.enemies]) {
    if (Math.hypot(e.x - cell.x, e.y - cell.y) <= 165) {
      damageEnemy(e, blastDmg, (e.x >= cell.x ? 1 : -1) * 290, { armorBreak: true, interrupt: true });
    }
  }
}

function triggerAttack() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;

  const w = WEAPONS.find(item => item.id === Save.data.weapon) || WEAPONS[0];
  const isLaser = w.id === 'laser';

  if (p.slashCd <= 0 && !isLaser) {
    p.slashCd = 0.27;
    p.slashArc = { x: p.x, y: p.y, dir: p.facing, r: p.slashRadius * 0.9, life: 0.12 };
    Sound.slash();

    for (const cell of State.arenaProps) {
      if (cell.kind === 'cell' && cell.active && Math.hypot(cell.x - p.x, cell.y - p.y) <= p.slashRadius * 0.9 + cell.r) {
        detonateEnergyCell(cell);
      }
    }

    for (const e of [...State.enemies]) {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      if (Math.hypot(dx, dy) <= p.slashRadius * 0.9 + e.r && dx * p.facing >= -18) {
        const punishMult = e.openPunishTimer > 0 ? 1.55 : (State.combo >= 6 ? 1.25 : 1);
        const meleeDmg = p.baseDmg * p.dmgMult * punishMult;
        damageEnemy(e, meleeDmg, p.facing * 255, { crit: e.openPunishTimer > 0, interrupt: true });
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
      const maxLen = 640;
      const endX = clamp(startX + p.facing * maxLen, 20, State.worldW - 20);
      const beamOffsets = p.extraShots > 0 ? [-7, 7] : [0];
      for (const offY of beamOffsets) {
        addLaserBeam(startX, startY + offY, endX, startY + offY, '#fb7185');
      }
      spawnParticles(startX + p.facing * 12, startY, '#fb7185', 7, 190);
      for (const e of [...State.enemies]) {
        const withinX = p.facing > 0 ? (e.x >= startX - 10 && e.x <= endX + e.r) : (e.x <= startX + 10 && e.x >= endX - e.r);
        if (withinX && Math.abs(e.y - startY) <= e.r + 25 + p.extraShots * 6) {
          const punishMult = e.openPunishTimer > 0 ? 1.5 : 1;
          e.burnTimer = 2.6;
          e.burnDmg = p.baseDmg * 0.24 * p.dmgMult;
          damageEnemy(e, p.baseDmg * (1.2 + p.extraShots * 0.22) * p.dmgMult * punishMult, p.facing * 165, {
            crit: e.openPunishTimer > 0,
            armorBreak: true
          });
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
    const shotDmgMult = w.id === 'meteor' ? 1.42 : w.id === 'volt' ? 0.72 : w.id === 'shotgun' ? 0.78 : 0.92;
    const knockForce = w.id === 'shotgun' ? 295 : (w.id === 'meteor' ? 225 : 140);

    for (let i = 0; i < totalShots; i++) {
      const offset = totalShots === 1 ? 0 : (i - (totalShots - 1) / 2) * spreadStep;
      const ang = baseAngle + offset;
      State.projectiles.push({
        x: startX,
        y: startY,
        vx: Math.cos(ang) * w.speed,
        vy: Math.sin(ang) * w.speed,
        r: w.id === 'meteor' ? 11 + Math.min(4, p.extraShots) : w.id === 'shotgun' ? 6.5 : 7,
        dmg: p.baseDmg * shotDmgMult * p.dmgMult,
        knock: knockForce,
        weaponId: w.id,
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
  if (!p || !State.running || State.paused || State.stageCleared) return;
  p.jumpBuffer = 0.14;
}

function useAbility(id) {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;
  const meta = ABILITY_META.find(a => a.id === id);
  if (!meta || !Save.data.unlockedAbilities.includes(id)) return;
  if (State.cd[id] > 0) {
    toast(`${meta.name} قيد الانتظار (${State.cd[id].toFixed(1)}ث)`);
    return;
  }
  if (p.energy < meta.cost) {
    toast(`تحتاج ${meta.cost}⚡ طاقة لتفعيل ${meta.name}`);
    return;
  }

  p.energy = Math.max(0, p.energy - meta.cost);

  if (id === 'bomb') {
    State.cd.bomb = 8;
    State.shake = 18;
    State.hitstop = 0.05;
    addShockwave(p.x, p.y, 195, '#fbbf24');
    addShockwave(p.x, p.y, 130, '#fb7185');
    Sound.explode();
    spawnParticles(p.x, p.y, '#fde047', 28, 380);
    spawnParticles(p.x, p.y, '#fb7185', 16, 260);
    for (const e of [...State.enemies]) {
      if (Math.hypot(e.x - p.x, e.y - p.y) <= 270) {
        damageEnemy(e, p.baseDmg * 2.2, (e.x >= p.x ? 1 : -1) * 320, { interrupt: true, armorBreak: true });
      }
    }
  } else if (id === 'shield') {
    State.cd.shield = 12;
    State.shieldTimer = 4.5;
    p.invuln = Math.max(p.invuln, 1.0);
    addShockwave(p.x, p.y, 76, '#38f8ff');
    spawnParticles(p.x, p.y, '#38f8ff', 16, 210);
    Sound.parry();
    toast('درع الطاقة نشط (-20⚡)');
  } else if (id === 'slow') {
    State.cd.slow = 10;
    State.slowTimer = 3.0;
    addShockwave(p.x, p.y, 210, '#c084fc');
    spawnParticles(p.x, p.y, '#e879f9', 18, 190);
    Sound.play(320, 0.25, 'sine', 0.14, 150);
    toast('تباطؤ الزمن مفعل (-20⚡)');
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
      damageEnemy(e, p.baseDmg * 1.7, 0, { interrupt: true });
      addShockwave(e.x, e.y, 52, '#fde047');
      spawnParticles(e.x, e.y, '#fde047', 12, 240);
    }
  }
}

function buildWaveQueue() {
  const q = ['tank', 'shooter', 'rusher', 'support', 'tank', 'shooter', 'rusher', 'support'];
  while (q.length < State.stageTarget + 2) {
    q.push(['rusher', 'shooter', 'tank', 'support'][q.length % 4]);
  }
  State.waveQueue = q;
}

function spawnEnemy(forceBoss = false, forcedRole = null) {
  const p = State.player;
  if (!p || State.stageCleared) return;
  const isl = getIslandByLevel(State.levelStage);
  const side = Math.random() < 0.5 ? -1 : 1;
  const isBoss = forceBoss || (State.levelStage % 10 === 0 && !State.bossSpawned);
  const role = isBoss ? 'boss' : (forcedRole || State.waveQueue.shift() || 'rusher');

  const spawnOnPlat = !isBoss && (role === 'shooter' || Math.random() < 0.25) && State.platforms.length > 1;
  const chosenPlat = spawnOnPlat ? State.platforms[1 + Math.floor(Math.random() * (State.platforms.length - 1))] : null;
  const x = chosenPlat
    ? rand(chosenPlat.x + 24, chosenPlat.x + chosenPlat.w - 24)
    : clamp(p.x + side * rand(210, 360), 110, State.worldW - 110);
  const y = chosenPlat ? chosenPlat.y - 28 : State.worldH - 130;

  const scale = 1 + (State.levelStage - 1) * 0.08;
  const cfg = role === 'boss'
    ? { hp: 310 * scale, r: 36, spd: 165, color: isl.bossColor, dmg: 20, armor: 0 }
    : role === 'tank'
    ? { hp: 82 * scale, r: 24, spd: 125, color: '#38bdf8', dmg: 16, armor: 38 * scale }
    : role === 'support'
    ? { hp: 44 * scale, r: 19, spd: 155, color: '#4ade80', dmg: 10, armor: 0 }
    : role === 'shooter'
    ? { hp: 48 * scale, r: 20, spd: 130, color: '#e879f9', dmg: 13, armor: 0 }
    : { hp: 42 * scale, r: 20, spd: 238 * Math.min(1.45, 1 + State.levelStage * 0.012), color: '#fb923c', dmg: 14, armor: 0 };

  if (role === 'boss') {
    State.bossSpawned = true;
    showMentorTip(`حذار! ${isl.bossName} دخل الساحة — راقب تحضيره وصد ضرباته في توقيتها!`, 4.2);
  }

  State.enemies.push({
    kind: role,
    islandId: isl.id,
    x, y,
    vx: 0, vy: 0,
    r: cfg.r,
    hp: cfg.hp,
    maxHp: cfg.hp,
    armor: cfg.armor,
    maxArmor: cfg.armor,
    spd: cfg.spd,
    dmg: cfg.dmg,
    color: cfg.color,
    facing: p.x >= x ? 1 : -1,
    state: 'chase',
    stateTimer: 0,
    windupDur: role === 'boss' ? 0.56 : 0.48,
    aimAngle: 0,
    aimDir: p.x >= x ? 1 : -1,
    staggerTimer: 0,
    openPunishTimer: 0,
    burnTimer: 0,
    burnTick: 0,
    burnDmg: 0,
    shockTimer: 0,
    buffTimer: 0,
    bossPattern: 0,
    enraged: false,
    hitFlash: 0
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
  if (State.levelStage < 100 && State.levelStage + 1 > Save.data.unlockedLevel) {
    Save.data.unlockedLevel = State.levelStage + 1;
  }
  State.runCoins += 25 + stars * 10;
  if (State.challenge && State.challenge.id === 'no_hit' && State.challenge.status === 'active') {
    State.challenge.status = 'done';
    updateChallengeHud();
  }
  if (State.challenge && State.challenge.status === 'done') {
    State.runCoins += State.challenge.bonusCoins;
  }
  if (State.levelStage % 10 === 0) State.runGems += 1;
  endRunScreen(true, stars);
}

function damageEnemy(e, amount, knockX, opts = {}) {
  const p = State.player;
  e.hitFlash = 0.13;
  let finalDmg = amount;

  if (e.kind === 'tank' && (e.armor || 0) > 0) {
    const attackFromFront = p ? ((p.x - e.x) * e.facing > 0) : true;
    const isBreakTool = !!(opts.armorBreak || opts.isParryCounter || (p && Save.data.weapon === 'laser'));
    if (attackFromFront && !isBreakTool) {
      e.armor = Math.max(0, e.armor - amount * 0.85);
      finalDmg = amount * 0.25;
      addPopup(e.x, e.y - e.r - 22, '🛡 درع أمامي! التَفّ أو اخترق', '#38bdf8');
      spawnParticles(e.x + e.facing * e.r, e.y, '#38bdf8', 7, 150);
    } else {
      const strip = amount * (isBreakTool ? 1.45 : 1.0);
      e.armor = Math.max(0, e.armor - strip);
      if (e.armor <= 0) {
        e.openPunishTimer = Math.max(e.openPunishTimer || 0, 1.3);
        e.state = 'staggered';
        e.staggerTimer = 1.1;
        Sound.armorBreak();
        addPopup(e.x, e.y - e.r - 30, '💥 تحطم الدرع!', '#fde047');
        spawnParticles(e.x, e.y, '#fde047', 14, 240);
      }
    }
  }

  e.vx = lerp(e.vx, knockX, 0.72);
  if (e.state === 'windup' && (opts.interrupt || opts.isParryCounter || opts.crit)) {
    e.state = 'staggered';
    e.stateTimer = 0;
    e.staggerTimer = 1.3;
    e.openPunishTimer = 1.5;
    addPopup(e.x, e.y - e.r - 34, 'مقاطعة هجمة!', '#4ade80');
  }

  e.hp -= finalDmg;

  if (e.kind === 'boss' && !e.enraged && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
    e.enraged = true;
    e.spd *= 1.24;
    addShockwave(e.x, e.y, 120, '#ff4d6d');
    spawnParticles(e.x, e.y, '#ff4d6d', 24, 320);
    addPopup(e.x, e.y - e.r - 34, 'المرحلة الثانية: غضب الزعيم!', '#ff4d6d');
    showMentorTip('الزعيم دخل المرحلة الثانية وأضاف نمط موجات خطرة — راقب التحذير!', 3.8);
  }

  const heavy = !!(opts.crit || opts.isParryCounter || opts.interrupt || finalDmg >= 35);
  if (heavy) State.hitstop = Math.max(State.hitstop, 0.032);
  Sound.hit(heavy);

  const label = opts.crit ? `⚡${Math.round(finalDmg)}!` : `${Math.round(finalDmg)}`;
  addPopup(e.x, e.y - e.r - 20, label, opts.crit ? '#4ade80' : '#fde047');
  spawnParticles(e.x, e.y, opts.crit ? '#4ade80' : e.color, heavy ? 11 : 6, heavy ? 220 : 150);

  if (e.hp <= 0) {
    const idx = State.enemies.indexOf(e);
    if (idx !== -1) State.enemies.splice(idx, 1);

    if (e.kind === 'support') {
      markChallengeProgress('support_first', 1);
    } else if (State.challenge && State.challenge.id === 'support_first' && State.challenge.status === 'active') {
      const otherSupportExists = State.enemies.some(other => other.kind === 'support');
      if (otherSupportExists) failChallenge('قضيت على هدف آخر قبل الداعم');
    }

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

    checkStageWinCondition();
  }
}

function damagePlayer(dmg) {
  const p = State.player;
  if (!p || p.invuln > 0 || State.shieldTimer > 0 || State.stageCleared) return;

  if (p.parryWindow > 0 && checkTimedParryHits()) {
    return;
  }

  if (State.mentor && State.mentor.guardPulse <= 0 && Math.random() < 0.24) {
    State.mentor.guardPulse = 0.45;
    addShockwave(State.mentor.x, State.mentor.y, 56, '#4ade80');
    addPopup(State.mentor.x, State.mentor.y - 28, 'حماية المرشد!', '#4ade80');
    showMentorTip('تصدّيتُ لهجمة قريبة! استخدم (صد) أو (اندفاع) في الوقت المناسب.', 3.2);
    return;
  }

  p.hp = Math.max(0, p.hp - dmg);
  p.invuln = 0.48;
  State.damageFlash = 0.24;
  State.combo = 1;
  State.shake = 12;
  State.hitstop = 0.035;
  if (State.challenge && State.challenge.id === 'no_hit' && State.challenge.status === 'active') {
    failChallenge('تلقيت ضرراً');
  }
  addShockwave(p.x, p.y, 48, '#ff4d6d');
  Sound.hit(true);
  spawnParticles(p.x, p.y, '#ff4d6d', 13, 230);
  if (p.hp < p.maxHp * 0.35) {
    showMentorTip('صحتك منخفضة! اجمع كرات الشفاء أو فعّل درع الطاقة.', 3.4);
  }
  if (navigator.vibrate && Save.data.settings.vibe > 0) {
    try { navigator.vibrate(Math.round(Save.data.settings.vibe * 0.35)); } catch (_) {}
  }
  if (p.hp <= 0) endRunScreen(false, 0);
}

function stepMentor(dt, enemyDt) {
  const m = State.mentor;
  const p = State.player;
  if (!m || !p) return;

  m.guardPulse = Math.max(0, m.guardPulse - dt);
  m.atkCd = Math.max(0, m.atkCd - enemyDt);

  const desiredX = clamp(p.x - p.facing * 56, 50, State.worldW - 50);
  m.vx = lerp(m.vx, (desiredX - m.x) * 6.5, Math.min(1, dt * 10));
  m.facing = p.facing;

  for (const pr of State.projectiles) {
    if (pr.fromEnemy && m.guardPulse <= 0 && Math.hypot(pr.x - m.x, pr.y - m.y) < 42) {
      pr.fromEnemy = false;
      pr.color = '#4ade80';
      pr.vx = -pr.vx * 1.25;
      pr.vy = -pr.vy * 1.25;
      pr.dmg = p.baseDmg * 0.75;
      m.guardPulse = 0.35;
      addShockwave(m.x, m.y, 42, '#4ade80');
      Sound.play(920, 0.07, 'sine', 0.1, 1320);
    }
  }

  if (m.atkCd <= 0 && State.enemies.length > 0) {
    const target = State.enemies.find(e => Math.hypot(e.x - m.x, e.y - m.y) < 320);
    if (target) {
      m.atkCd = 1.45;
      const ang = Math.atan2(target.y - m.y, target.x - m.x);
      State.projectiles.push({
        x: m.x + m.facing * 18,
        y: m.y - 4,
        vx: Math.cos(ang) * 580,
        vy: Math.sin(ang) * 580,
        r: 5.5,
        dmg: p.baseDmg * 0.5,
        fromEnemy: false,
        color: '#4ade80',
        trail: [],
        life: 0.85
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

function stepArenaElements(dt, enemyDt) {
  const p = State.player;
  for (const pl of State.platforms) {
    if (pl.moving) {
      const prevX = pl.x;
      pl.x = pl.baseX + Math.sin(State.time * 1.45) * pl.rangeX;
      pl.vx = (pl.x - prevX) / Math.max(0.001, dt);
      if (p && p.onGround && Math.abs((p.y + p.r) - pl.y) <= 4 && p.x > pl.x && p.x < pl.x + pl.w) {
        p.x = clamp(p.x + pl.vx * dt, p.r + 16, State.worldW - p.r - 16);
      }
    }
  }

  for (const prop of State.arenaProps) {
    if (prop.kind === 'cover' && prop.broken) {
      prop.respawnTimer -= enemyDt;
      if (prop.respawnTimer <= 0) {
        prop.broken = false;
        prop.hp = prop.maxHp;
        addPopup(prop.x, prop.y - 18, 'إعادة شحن الحاجز', '#38f8ff');
      }
    } else if (prop.kind === 'cell' && !prop.active) {
      prop.respawnTimer -= enemyDt;
      if (prop.respawnTimer <= 0) {
        prop.active = true;
        addPopup(prop.x, prop.y - 18, 'خلية طاقة جاهزة', '#fde047');
      }
    }
  }

  for (const hz of State.hazards) {
    hz.timer -= enemyDt;
    if (hz.phase === 'warn' && hz.timer <= 0) {
      hz.phase = 'active';
      hz.timer = hz.activeDur;
      addShockwave(hz.x + hz.w * 0.5, hz.y, 64, '#fb7185');
    } else if (hz.phase === 'active') {
      if (p && p.onGround && Math.abs((p.y + p.r) - (hz.y + hz.h)) <= 16 && p.x + p.r * 0.5 > hz.x && p.x - p.r * 0.5 < hz.x + hz.w) {
        damagePlayer(hz.dmg);
      }
      if (hz.timer <= 0) {
        hz.phase = 'cool';
        hz.timer = hz.cooldownDur;
      }
    } else if (hz.phase === 'cool' && hz.timer <= 0) {
      hz.phase = 'warn';
      hz.timer = hz.warnDur;
    }
  }
}

function stepSimulation(dt) {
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

  for (const k of Object.keys(State.cd)) {
    if (State.cd[k] > 0) State.cd[k] = Math.max(0, State.cd[k] - dt);
  }
  if (State.shieldTimer > 0) State.shieldTimer = Math.max(0, State.shieldTimer - dt);
  if (State.slowTimer > 0) State.slowTimer = Math.max(0, State.slowTimer - dt);

  p.energy = Math.min(100, p.energy + dt * 4.5);
  p.slashCd = Math.max(0, p.slashCd - dt);
  p.shootCd = Math.max(0, p.shootCd - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.parryCd = Math.max(0, p.parryCd - dt);
  p.invuln = Math.max(0, p.invuln - dt);
  p.landSquash = Math.max(0, p.landSquash - dt * 5);

  if (p.parryWindow > 0) {
    p.parryWindow = Math.max(0, p.parryWindow - dt);
    checkTimedParryHits();
  }
  if (p.parryArc) {
    p.parryArc.life -= dt;
    p.parryArc.x = p.x;
    p.parryArc.y = p.y;
    if (p.parryArc.life <= 0) p.parryArc = null;
  }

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

  const wasOnGround = p.onGround;
  const prevX = p.x;
  p.x = clamp(p.x + p.vx * dt, p.r + 16, State.worldW - p.r - 16);

  for (const prop of State.arenaProps) {
    if (prop.kind === 'cover' && !prop.broken) {
      if (p.y + p.r > prop.y && p.y - p.r < prop.y + prop.h && p.x + p.r > prop.x && p.x - p.r < prop.x + prop.w) {
        p.x = prevX;
      }
    }
  }

  const prevY = p.y;
  p.y += p.vy * dt;
  p.onGround = false;

  for (const pl of State.platforms) {
    const withinX = p.x + p.r * 0.6 > pl.x && p.x - p.r * 0.6 < pl.x + pl.w;
    if (withinX && p.vy >= 0 && prevY + p.r <= pl.y + 10 && p.y + p.r >= pl.y) {
      if (!wasOnGround && p.vy > 220) p.landSquash = 1;
      p.y = pl.y - p.r;
      p.vy = 0;
      p.onGround = true;
      p.jumpsLeft = 2;
    }
  }

  const enemyDt = State.slowTimer > 0 ? dt * 0.42 : dt;
  stepArenaElements(dt, enemyDt);
  stepMentor(dt, enemyDt);

  if (State.levelStage % 10 === 0 && !State.bossSpawned) {
    spawnEnemy(true);
  } else {
    State.spawnTimer -= enemyDt;
    const remaining = Math.max(0, State.stageTarget - State.stageKills);
    if (State.spawnTimer <= 0 && State.enemies.length < Math.min(remaining, 4 + Math.min(3, Math.floor(State.levelStage / 20)))) {
      spawnEnemy(false);
      State.spawnTimer = Math.max(0.55, 1.25 - (State.levelStage % 10) * 0.05);
    }
  }

  for (const e of [...State.enemies]) {
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.openPunishTimer = Math.max(0, (e.openPunishTimer || 0) - enemyDt);
    e.buffTimer = Math.max(0, (e.buffTimer || 0) - enemyDt);

    if ((e.burnTimer || 0) > 0) {
      e.burnTimer -= enemyDt;
      e.burnTick = (e.burnTick || 0) + enemyDt;
      if (e.burnTick >= 0.45) {
        e.burnTick = 0;
        damageEnemy(e, Math.max(4, e.burnDmg || 6), 0);
        if (!State.enemies.includes(e)) continue;
      }
    }

    const buffMult = (e.buffTimer || 0) > 0 ? 1.25 : 1;
    const rateMult = (e.kind === 'boss' && e.enraged ? 1.28 : 1) * buffMult;
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const distX = Math.abs(dx);
    if (e.state === 'chase' || e.state === 'windup') {
      e.facing = dx >= 0 ? 1 : -1;
    }

    if (e.state === 'staggered') {
      e.staggerTimer = Math.max(0, (e.staggerTimer || 0) - enemyDt);
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 7));
      if (e.staggerTimer <= 0) {
        e.state = 'recover';
        e.stateTimer = 0.2;
      }
    } else if (e.state === 'chase') {
      e.stateTimer += enemyDt * rateMult;
      const dir = dx >= 0 ? 1 : -1;
      let spdMult = 1;
      if (e.kind === 'shooter') spdMult = distX < 210 ? -0.65 : 0.85;
      else if (e.kind === 'support') {
        spdMult = distX < 190 ? -0.75 : 0.9;
        if (e.stateTimer > 1.8) {
          e.stateTimer = 0;
          for (const ally of State.enemies) {
            if (ally !== e && Math.hypot(ally.x - e.x, ally.y - e.y) <= 230) {
              ally.buffTimer = 2.6;
              ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.08);
            }
          }
          addShockwave(e.x, e.y, 90, '#4ade80');
          addPopup(e.x, e.y - 28, 'تعزيز الحلفاء!', '#4ade80');
        }
      }

      e.vx = lerp(e.vx, dir * e.spd * spdMult * buffMult, Math.min(1, enemyDt * 8));

      if (e.kind === 'shooter' && dy < -65 && distX < 340 && e.stateTimer > 1.2 && e.onGround) {
        e.vy = -620;
        e.onGround = false;
        e.stateTimer = 0;
      }

      if (e.kind === 'boss' && e.stateTimer > (e.enraged ? 1.05 : 1.35)) {
        e.bossPattern = e.enraged ? ((e.bossPattern + 1) % 4) : ((e.bossPattern + 1) % 3);
        e.state = 'windup';
        e.stateTimer = 0;
        e.windupDur = e.enraged ? 0.44 : 0.56;
        e.aimAngle = Math.atan2(dy, dx);
        e.aimDir = dx >= 0 ? 1 : -1;
      } else if ((e.kind === 'shooter' && distX < 490 && e.stateTimer > 1.45) ||
                 ((e.kind === 'rusher' || e.kind === 'tank') && distX < 245 && e.stateTimer > 1.35)) {
        e.state = 'windup';
        e.stateTimer = 0;
        e.windupDur = e.kind === 'shooter' ? 0.52 : 0.46;
        e.aimAngle = Math.atan2(dy, dx);
        e.aimDir = dx >= 0 ? 1 : -1;
      }
    } else if (e.state === 'windup') {
      e.stateTimer += enemyDt * rateMult;
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 14));
      if (e.stateTimer < e.windupDur * 0.72) {
        e.aimAngle = Math.atan2(p.y - e.y, p.x - e.x);
        e.aimDir = (p.x - e.x) >= 0 ? 1 : -1;
      }
      if (e.stateTimer >= e.windupDur) {
        e.state = 'attack';
        e.stateTimer = 0;
        const dir = e.aimDir || (dx >= 0 ? 1 : -1);
        if (e.kind === 'shooter') {
          State.projectiles.push({
            x: e.x + Math.cos(e.aimAngle) * (e.r + 8),
            y: e.y + Math.sin(e.aimAngle) * (e.r + 8),
            vx: Math.cos(e.aimAngle) * 335,
            vy: Math.sin(e.aimAngle) * 335,
            r: 6.5,
            dmg: e.dmg * buffMult,
            fromEnemy: true,
            color: '#f472b6',
            trail: [],
            life: 2.6
          });
        } else if (e.kind === 'boss') {
          if (e.bossPattern === 0) {
            e.vx = dir * (e.spd * (e.enraged ? 2.95 : 2.55));
          } else if (e.bossPattern === 1) {
            e.vy = -610;
            e.vx = dir * (e.spd * 1.45);
            addShockwave(e.x, e.y + e.r, 85, e.color);
          } else if (e.bossPattern === 2) {
            const spreads = e.enraged ? [-0.3, -0.1, 0.1, 0.3] : [-0.2, 0, 0.2];
            for (const spread of spreads) {
              const ang = e.aimAngle + spread;
              State.projectiles.push({
                x: e.x + Math.cos(ang) * (e.r + 8),
                y: e.y + Math.sin(ang) * (e.r + 8),
                vx: Math.cos(ang) * (e.enraged ? 355 : 305),
                vy: Math.sin(ang) * (e.enraged ? 355 : 305),
                r: 7,
                dmg: e.dmg * 0.85,
                fromEnemy: true,
                color: e.color,
                trail: [],
                life: 2.8
              });
            }
          } else {
            State.hazards.push({
              id: 'boss_hz_' + Math.random(),
              x: clamp(p.x - 75, 100, State.worldW - 250),
              y: State.worldH - 86,
              w: 150, h: 10,
              phase: 'warn', timer: 0.75, warnDur: 0.75, activeDur: 1.0, cooldownDur: 0.1, dmg: 15, temp: true
            });
            for (const ang of [e.aimAngle - 0.16, e.aimAngle + 0.16]) {
              State.projectiles.push({
                x: e.x + Math.cos(ang) * (e.r + 8),
                y: e.y + Math.sin(ang) * (e.r + 8),
                vx: Math.cos(ang) * 340,
                vy: Math.sin(ang) * 340,
                r: 7,
                dmg: e.dmg * 0.8,
                fromEnemy: true,
                color: '#ff4d6d',
                trail: [],
                life: 2.5
              });
            }
          }
        } else {
          e.vx = dir * (e.spd * (e.kind === 'tank' ? 1.85 : 2.35));
        }
      }
    } else if (e.state === 'attack') {
      e.stateTimer += enemyDt * rateMult;
      if (e.stateTimer >= 0.32) {
        e.state = 'recover';
        e.stateTimer = 0;
        e.openPunishTimer = 0.85;
      }
    } else if (e.state === 'recover') {
      e.stateTimer += enemyDt * rateMult;
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 9));
      if (e.stateTimer >= (e.kind === 'boss' ? (e.enraged ? 0.42 : 0.58) : 0.48)) {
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

  State.hazards = State.hazards.filter(hz => !(hz.temp && hz.phase === 'cool'));

  State.projectiles = State.projectiles.filter(pr => {
    const m = pr.fromEnemy && State.slowTimer > 0 ? 0.42 : 1;
    if (!pr.trail) pr.trail = [];
    pr.trail.push({ x: pr.x, y: pr.y });
    if (pr.trail.length > 6) pr.trail.shift();
    pr.x += pr.vx * dt * m;
    pr.y += pr.vy * dt * m;
    pr.life -= dt;
    if (pr.life <= 0) return false;

    for (const prop of State.arenaProps) {
      if (prop.kind === 'cover' && !prop.broken) {
        if (pr.x + pr.r > prop.x && pr.x - pr.r < prop.x + prop.w && pr.y + pr.r > prop.y && pr.y - pr.r < prop.y + prop.h) {
          if (pr.fromEnemy) {
            prop.hp -= pr.dmg;
            spawnParticles(pr.x, pr.y, '#38f8ff', 6, 150);
            if (prop.hp <= 0) {
              prop.broken = true;
              prop.respawnTimer = 8.5;
              addShockwave(prop.x + prop.w * 0.5, prop.y + prop.h * 0.5, 55, '#94a3b8');
              addPopup(prop.x, prop.y - 12, 'انهار الحاجز!', '#fca5a5');
            }
            return false;
          }
        }
      } else if (prop.kind === 'cell' && prop.active && !pr.fromEnemy) {
        if (Math.hypot(pr.x - prop.x, pr.y - prop.y) < pr.r + prop.r + 4) {
          detonateEnergyCell(prop);
          return false;
        }
      }
    }

    if (pr.fromEnemy) {
      if (Math.hypot(pr.x - p.x, pr.y - p.y) < pr.r + p.r) {
        damagePlayer(pr.dmg);
        return false;
      }
    } else {
      for (const e of [...State.enemies]) {
        if (Math.hypot(pr.x - e.x, pr.y - e.y) < pr.r + e.r) {
          const pushX = (pr.vx >= 0 ? 1 : -1) * (pr.knock || 140);
          const isCrit = (e.openPunishTimer || 0) > 0 || (pr.weaponId === 'blaster' && e.state === 'staggered');
          damageEnemy(e, pr.dmg * (isCrit ? 1.45 : 1), pushX, {
            crit: isCrit,
            armorBreak: pr.weaponId === 'shotgun' || pr.weaponId === 'laser',
            interrupt: pr.weaponId === 'volt' && e.state === 'windup'
          });

          if (pr.weaponId === 'meteor') {
            addShockwave(pr.x, pr.y, 76, '#fb923c');
            spawnParticles(pr.x, pr.y, '#fb923c', 12, 230);
            for (const other of [...State.enemies]) {
              if (other !== e && Math.hypot(other.x - pr.x, other.y - pr.y) <= 82) {
                damageEnemy(other, pr.dmg * 0.55, (other.x >= pr.x ? 1 : -1) * 150);
              }
            }
          } else if (pr.weaponId === 'volt') {
            const chainTarget = State.enemies.find(other => other !== e && Math.hypot(other.x - e.x, other.y - e.y) <= 170);
            if (chainTarget) {
              addChainBolt(e.x, e.y, chainTarget.x, chainTarget.y);
              damageEnemy(chainTarget, pr.dmg * 0.65, 0);
            }
          }

          if (pr.weaponId === 'laser') {
            return true;
          }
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
  const lookAhead = p.facing * 42;
  const targetCamX = clamp(p.x + lookAhead - viewW * 0.45, 0, Math.max(0, State.worldW - viewW));
  const targetCamY = clamp(p.y - viewH * 0.65, 0, Math.max(0, State.worldH - viewH));
  State.camX = lerp(State.camX, targetCamX, Math.min(1, dt * 9));
  State.camY = lerp(State.camY, targetCamY, Math.min(1, dt * 8.5));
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
    : `${isl.name} • ${Math.min(State.stageKills, State.stageTarget)}/${State.stageTarget}`;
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
    btn.classList.toggle('low-en', p.energy < ab.cost);
  }
}

function drawJoint(x, y, r, fill, stroke = null) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

function drawEquippedWeaponInHand(wId, color) {
  if (wId === 'shotgun') {
    ctx.fillStyle = '#1c1917';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(13, -6);
    ctx.lineTo(27, -6);
    ctx.lineTo(28, 6.5);
    ctx.lineTo(13, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fb923c';
    ctx.fillRect(16, -2.5, 9, 5);

    ctx.fillStyle = '#fde047';
    ctx.fillRect(27, -5.2, 12, 2.5);
    ctx.fillRect(28, -1.3, 13, 2.8);
    ctx.fillRect(27, 2.6, 12, 2.5);
  } else if (wId === 'laser') {
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(13, -5);
    ctx.lineTo(28, -4.2);
    ctx.lineTo(28, 4.2);
    ctx.lineTo(13, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(16, -2, 10, 4);

    ctx.fillStyle = '#fda4af';
    ctx.fillRect(29, -4.5, 2.4, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(32, -1.6, 10, 3.2);
  } else if (wId === 'meteor') {
    ctx.fillStyle = '#29110c';
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(13, -6);
    ctx.lineTo(24, -7);
    ctx.lineTo(24, 7);
    ctx.lineTo(13, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const mGrad = ctx.createRadialGradient(29, -1, 1.5, 29, 0, 8.5);
    mGrad.addColorStop(0, '#ffffff');
    mGrad.addColorStop(0.45, '#fde047');
    mGrad.addColorStop(0.8, '#f97316');
    mGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.arc(29, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffedd5';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  } else if (wId === 'volt') {
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.9;
    ctx.fillRect(13, -5, 15, 10);
    ctx.strokeRect(13, -5, 15, 10);

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(20, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(28, -4.5);
    ctx.lineTo(36, -6.5);
    ctx.moveTo(28, 4.5);
    ctx.lineTo(36, 6.5);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(31, -5.5);
    ctx.lineTo(41, 0);
    ctx.lineTo(33, 1.4);
    ctx.lineTo(42, 6.8);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(13, -5);
    ctx.lineTo(29, -4);
    ctx.lineTo(33, -2.5);
    ctx.lineTo(33, 2.5);
    ctx.lineTo(29, 4);
    ctx.lineTo(13, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38f8ff';
    ctx.fillRect(16, -2.2, 11, 4.4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(32, -1.6, 5.5, 3.2);
  }
}

function drawMentor(m) {
  const step = Math.sin(State.time * 14 + m.x * 0.02) * 8;
  ctx.save();
  ctx.translate(m.x, m.y + 4);
  ctx.scale(m.facing, 1);

  const capeGrad = ctx.createLinearGradient(-8, -10, -25, 7);
  capeGrad.addColorStop(0, '#4ade80');
  capeGrad.addColorStop(1, 'rgba(22,163,74,0.18)');
  ctx.fillStyle = capeGrad;
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(-25 - Math.sin(State.time * 12) * 3, -3);
  ctx.lineTo(-14, 7);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, 7);
  ctx.lineTo(-6 - step * 0.5, 20);
  ctx.moveTo(3, 7);
  ctx.lineTo(6 + step * 0.5, 20);
  ctx.stroke();

  const chestGrad = ctx.createLinearGradient(-10, -11, 10, 8);
  chestGrad.addColorStop(0, '#166534');
  chestGrad.addColorStop(1, '#052e16');
  ctx.fillStyle = chestGrad;
  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-10, -11);
  ctx.lineTo(10, -11);
  ctx.lineTo(8, 8);
  ctx.lineTo(-8, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.moveTo(1, -6);
  ctx.lineTo(6, -1);
  ctx.lineTo(1, 4);
  ctx.lineTo(-4, -1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#dcfce7';
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(0, -17, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#052e16';
  ctx.fillRect(1, -19, 7, 3.5);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(3, -18, 4, 1.5);

  ctx.save();
  ctx.strokeStyle = '#86efac';
  ctx.fillStyle = m.guardPulse > 0 ? 'rgba(134,239,172,0.45)' : 'rgba(74,222,128,0.18)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(13, -3, 14.5, -0.95, 0.95);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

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
  const sqX = 1 + p.landSquash * 0.14;
  const sqY = 1 - p.landSquash * 0.12;

  ctx.save();
  ctx.translate(p.x, p.y + 4);
  if (p.invuln > 0 && Math.floor(State.time * 24) % 2 === 0) ctx.globalAlpha = 0.55;

  const shGrad = ctx.createRadialGradient(0, 22, 2, 0, 22, 25);
  shGrad.addColorStop(0, 'rgba(0,0,0,0.55)');
  shGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(0, 22, 25, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(lean);
  ctx.scale(p.facing * sqX, sqY);

  const trailLen = p.dashTimer > 0 ? 48 : (moving ? 30 : 16) + Math.sin(State.time * 22) * 4;
  ctx.strokeStyle = p.dashTimer > 0 ? '#fde047' : p.accent;
  ctx.lineWidth = p.id === 'warden' ? 6 : 4.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, -10);
  ctx.quadraticCurveTo(-23, -17 - Math.sin(State.time * 14) * 5, -14 - trailLen, -6 + Math.cos(State.time * 16) * 6);
  ctx.stroke();

  ctx.fillStyle = p.accent;
  ctx.globalAlpha = (p.invuln > 0 && Math.floor(State.time * 24) % 2 === 0) ? 0.35 : 0.78;
  ctx.beginPath();
  ctx.moveTo(-8, -9);
  ctx.lineTo(-24, -22);
  ctx.lineTo(-14, -3);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = (p.invuln > 0 && Math.floor(State.time * 24) % 2 === 0) ? 0.55 : 1;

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
  drawJoint(bKneeX, bKneeY, 2.6, '#94a3b8');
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
  drawJoint(bElbX, bElbY, 2.3, '#64748b');

  const torsoGrad = ctx.createLinearGradient(-12, -11, 12, 8);
  torsoGrad.addColorStop(0, '#1e293b');
  torsoGrad.addColorStop(1, '#090f1e');
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = p.color;
  ctx.lineWidth = p.id === 'warden' ? 3.2 : 2.6;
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
  ctx.moveTo(2, -7);
  ctx.lineTo(9, -1.5);
  ctx.lineTo(2, 4);
  ctx.lineTo(-3.5, -1.5);
  ctx.closePath();
  ctx.fill();
  drawJoint(2, -1.5, 2.2, '#ffffff');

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
  drawJoint(fKneeX, fKneeY, 3.2, p.color, '#ffffff');
  ctx.fillStyle = p.color;
  ctx.fillRect(fFootX - 3, fFootY - 2, 12, 5);

  const helmGrad = ctx.createLinearGradient(-10, -29, 12, -12);
  helmGrad.addColorStop(0, '#ffffff');
  helmGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = helmGrad;
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-11, -13);
  ctx.quadraticCurveTo(0, -32, 13, -20);
  ctx.lineTo(11, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#071226';
  ctx.beginPath();
  ctx.moveTo(1, -22.5);
  ctx.lineTo(13.5, -20);
  ctx.lineTo(11, -13.5);
  ctx.lineTo(2, -13.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.color;
  ctx.fillRect(4, -19.5, 7.5, 3);

  ctx.save();
  ctx.translate(3 + recoil, -6);
  drawJoint(0, 0, 3.6, p.color, '#ffffff');
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(11, 2);
  ctx.lineTo(16, 0);
  ctx.stroke();
  drawJoint(11, 2, 2.4, '#94a3b8');
  drawEquippedWeaponInHand(Save.data.weapon, p.color);
  ctx.restore();
  ctx.restore();

  if (p.parryArc) {
    const aRatio = clamp(p.parryArc.life / Math.max(0.01, p.parryArc.maxLife), 0, 1);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.parryArc.dir, 1);
    ctx.strokeStyle = '#4ade80';
    ctx.fillStyle = `rgba(74,222,128,${0.25 * aRatio})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(10, 0, 32, -1.05, 1.05);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (State.shieldTimer > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56,248,255,0.9)';
    ctx.fillStyle = 'rgba(56,248,255,0.1)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 14 + Math.sin(State.time * 12) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawBossSignature(e, s, bodyCol) {
  const id = e.islandId || 1;
  ctx.save();
  ctx.strokeStyle = e.enraged ? '#ff4d6d' : bodyCol;
  ctx.lineWidth = e.enraged ? 3 : 2.4;
  if (id === 1) {
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 9, -0.8, 0.8);
    ctx.stroke();
  } else if (id === 2 || id === 8) {
    ctx.fillStyle = e.enraged ? '#ff4d6d' : bodyCol;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 11 * s, -22 * s);
      ctx.lineTo(i * 14 * s, -34 * s);
      ctx.lineTo((i * 11 + 6) * s, -22 * s);
      ctx.closePath();
      ctx.fill();
    }
  } else if (id === 3 || id === 7) {
    ctx.strokeStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(0, -e.r - 12);
    ctx.lineTo(e.r + 10, 0);
    ctx.lineTo(0, e.r + 10);
    ctx.lineTo(-e.r - 10, 0);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-12 * s, -22 * s);
    ctx.lineTo(-22 * s, -34 * s);
    ctx.moveTo(12 * s, -22 * s);
    ctx.lineTo(22 * s, -34 * s);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEnemyTelegraph(e) {
  if (e.state !== 'windup') return;
  const prog = clamp(e.stateTimer / Math.max(0.1, e.windupDur || 0.45), 0, 1);
  ctx.save();
  ctx.translate(e.x, e.y);

  if (e.kind === 'shooter' || (e.kind === 'boss' && (e.bossPattern === 2 || e.bossPattern === 3))) {
    const reach = 230;
    ctx.strokeStyle = `rgba(250,204,21,${0.32 + prog * 0.55})`;
    ctx.lineWidth = 2 + prog * 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(Math.cos(e.aimAngle) * (e.r + 6), Math.sin(e.aimAngle) * (e.r + 6));
    ctx.lineTo(Math.cos(e.aimAngle) * reach, Math.sin(e.aimAngle) * reach);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    const reach = e.kind === 'boss' ? 145 : 108;
    const dir = e.aimDir || 1;
    ctx.fillStyle = `rgba(251,113,133,${0.12 + prog * 0.24})`;
    ctx.strokeStyle = `rgba(250,204,21,${0.4 + prog * 0.55})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(dir > 0 ? e.r * 0.4 : -reach - e.r * 0.4, -e.r * 0.75, reach, e.r * 1.5, 6);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawEnemy(e) {
  if (!e) return;
  try {
    if (typeof drawEnemyTelegraph === 'function') drawEnemyTelegraph(e);

    const dir = e.facing || (State.player && State.player.x < e.x ? -1 : 1);
    const step = Math.sin((State.time || 0) * (e.enraged ? 21 : 15) + (e.x || 0) * 0.02) * 10;
    const armSwing = e.state === 'windup'
      ? -11
      : (e.state === 'attack' ? 14 : Math.sin((State.time || 0) * 12 + (e.x || 0) * 0.02) * 5);
    const bodyCol = e.hitFlash > 0 ? '#ffffff' : (e.state === 'staggered' ? '#4ade80' : (e.enraged ? '#ff4d6d' : (e.color || '#f43f5e')));
    const s = e.kind === 'boss' ? 1.38 : 1;

    ctx.save();
    ctx.translate(e.x, e.y + 4);

    if ((e.buffTimer || 0) > 0) {
      ctx.strokeStyle = 'rgba(74,222,128,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, (e.r || 18) + 11, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (e.enraged) {
      ctx.strokeStyle = 'rgba(255,77,109,0.75)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, (e.r || 18) + 13 + Math.sin((State.time || 0) * 18) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (e.state === 'windup') {
      const ratio = typeof clamp === 'function' ? clamp((e.stateTimer || 0) / Math.max(0.1, e.windupDur || 0.45), 0, 1) : 0.5;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, (e.r || 18) + 16 - ratio * 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (e.state === 'staggered') {
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -(e.r || 18) - 12, 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.scale(dir, 1);
    if (e.kind === 'boss' && typeof drawBossSignature === 'function') {
      drawBossSignature(e, s, bodyCol);
    }

    // Back leg
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 5.5 * s;
    ctx.beginPath();
    ctx.moveTo(-4 * s, 7 * s);
    ctx.lineTo(-6 * s - step * 0.6, 15 * s);
    ctx.lineTo(-8 * s - step, ((e.r || 18) + 2) * s);
    ctx.stroke();

    // Back arm & hand
    const bHandX = (-5 - armSwing * 0.65) * s;
    const bHandY = 5 * s;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4.6 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4 * s, -8 * s);
    ctx.lineTo((-9 - armSwing * 0.4) * s, -1 * s);
    ctx.lineTo(bHandX, bHandY);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(bHandX, bHandY, 3 * s, 0, Math.PI * 2);
    ctx.fill();

    // Torso
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = e.kind === 'boss' ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(-12 * s, -11 * s);
    ctx.lineTo(12 * s, -11 * s);
    ctx.lineTo(9 * s, 8 * s);
    ctx.lineTo(-9 * s, 8 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front arm & hand / weapon / support orb
    const fHandX = (e.state === 'windup' ? 4 : (e.state === 'attack' ? 18 : 11 + armSwing * 0.35)) * s;
    const fHandY = e.kind === 'shooter'
      ? (-4 + Math.sin(e.aimAngle || 0) * 5) * s
      : (e.kind === 'support' ? -9 * s : 2 * s);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(4 * s, -8 * s);
    ctx.lineTo(8 * s, -2 * s);
    ctx.lineTo(fHandX, fHandY);
    ctx.stroke();

    if (e.kind === 'shooter') {
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 1.6 * s;
      ctx.fillRect(fHandX, fHandY - 3 * s, 10 * s, 6 * s);
      ctx.strokeRect(fHandX, fHandY - 3 * s, 10 * s, 6 * s);
    } else if (e.kind === 'support') {
      ctx.strokeStyle = 'rgba(74,222,128,0.75)';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.arc(fHandX + 3 * s, fHandY, 6.5 * s, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.arc(fHandX, fHandY, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    if (e.kind === 'tank' && (e.armor || 0) > 0) {
      ctx.strokeStyle = '#7dd3fc';
      ctx.fillStyle = 'rgba(56,189,248,0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(8 * s, -1 * s, (e.r || 18) * 0.86, -0.95, 0.95);
      ctx.fill();
      ctx.stroke();
    }

    // Front leg
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.moveTo(4 * s, 7 * s);
    ctx.lineTo(6 * s + step * 0.6, 15 * s);
    ctx.lineTo(8 * s + step, ((e.r || 18) + 2) * s);
    ctx.stroke();

    // Head & visor
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(1 * s, -17 * s, 8.2 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d1e';
    ctx.fillRect(3 * s, -19.5 * s, 7.5 * s, 4.5 * s);
    ctx.fillStyle = e.state === 'windup' ? '#fde047' : bodyCol;
    ctx.fillRect(5 * s, -18.2 * s, 4.5 * s, 2.2 * s);

    const bw = (e.r || 18) * 1.9;
    const ratioHp = typeof clamp === 'function' ? clamp((e.hp || 0) / Math.max(1, e.maxHp || 1), 0, 1) : 1;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(-bw / 2, -(e.r || 18) - 22, bw, 4.8);
    ctx.fillStyle = e.state === 'staggered' ? '#4ade80' : (e.enraged ? '#ff4d6d' : (e.kind === 'boss' ? '#facc15' : '#ff4d6d'));
    ctx.fillRect(-bw / 2, -(e.r || 18) - 22, bw * ratioHp, 4.8);
    ctx.restore();
  } catch (err) {
    try { ctx.restore(); } catch (_) {}
    console.warn('drawEnemy safe fallback:', err);
  }
}
function drawArenaElements() {
  for (const hz of State.hazards) {
    if (hz.phase === 'warn') {
      ctx.save();
      ctx.fillStyle = 'rgba(250,204,21,0.14)';
      ctx.strokeStyle = 'rgba(250,204,21,0.78)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 4]);
      ctx.fillRect(hz.x, hz.y - 16, hz.w, 26);
      ctx.strokeRect(hz.x, hz.y - 16, hz.w, 26);
      ctx.restore();
    } else if (hz.phase === 'active') {
      ctx.save();
      ctx.fillStyle = 'rgba(244,63,94,0.45)';
      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = 2;
      ctx.fillRect(hz.x, hz.y - 12, hz.w, 22);
      ctx.strokeRect(hz.x, hz.y - 12, hz.w, 22);
      ctx.restore();
    }
  }

  for (const prop of State.arenaProps) {
    if (prop.kind === 'cover') {
      if (prop.broken) continue;
      ctx.save();
      ctx.fillStyle = 'rgba(14,116,144,0.45)';
      ctx.strokeStyle = '#38f8ff';
      ctx.lineWidth = 2.2;
      ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
      ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);
      ctx.restore();
    } else if (prop.kind === 'cell') {
      if (!prop.active) continue;
      ctx.save();
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(prop.x, prop.y, prop.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

function renderFrame() {
  const isl = getIslandByLevel(State.running ? State.levelStage : Save.data.unlockedLevel);
  const bg = ctx.createLinearGradient(0, 0, 0, State.height);
  bg.addColorStop(0, isl.bgTop);
  bg.addColorStop(0.55, isl.bgMid);
  bg.addColorStop(1, isl.bgTop);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, State.width, State.height);

  const neb1 = ctx.createRadialGradient(State.width * 0.25, State.height * 0.28, 12, State.width * 0.25, State.height * 0.28, State.width * 0.48);
  neb1.addColorStop(0, `${isl.accent}28`);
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

  for (let gx = 180; gx < State.worldW; gx += 360) {
    ctx.fillStyle = 'rgba(24, 40, 82, 0.42)';
    ctx.fillRect(gx, State.worldH - 260, 28, 180);
    ctx.fillRect(gx - 12, State.worldH - 268, 52, 10);
    ctx.fillStyle = `${isl.accent}28`;
    ctx.fillRect(gx + 11, State.worldH - 245, 6, 150);
  }

  for (const pl of State.platforms) {
    ctx.fillStyle = isl.platBody;
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(pl.x, pl.y + pl.h - 4, pl.w, 4);
    ctx.fillStyle = pl.moving ? '#fde047' : isl.platTop;
    ctx.fillRect(pl.x, pl.y, pl.w, 4);
    if (!pl.main) {
      ctx.fillStyle = isl.platBody;
      ctx.fillRect(pl.x + 28, pl.y + pl.h, 14, 16);
      ctx.fillRect(pl.x + pl.w - 42, pl.y + pl.h, 14, 16);
    }
  }

  drawArenaElements();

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
      ctx.globalAlpha = clamp(arc.life / 0.12, 0, 1) * 0.6;
      ctx.strokeStyle = '#38f8ff';
      ctx.lineWidth = 3.5;
      const base = arc.dir > 0 ? -0.6 : Math.PI - 0.6;
      ctx.beginPath();
      ctx.arc(arc.x, arc.y, arc.r, base, base + 1.2);
      ctx.stroke();
      ctx.restore();
    }
  }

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

  if (State.damageFlash > 0) {
    ctx.fillStyle = `rgba(244,63,94,${clamp(State.damageFlash * 1.4, 0, 0.35)})`;
    ctx.fillRect(0, 0, State.width, State.height);
  }

  if (State.running && State.player && State.player.hp > 0 && State.player.hp < State.player.maxHp * 0.3) {
    const pulse = 0.14 + 0.08 * Math.sin(State.time * 7);
    const vig = ctx.createRadialGradient(
      State.width * 0.5, State.height * 0.5, Math.min(State.width, State.height) * 0.25,
      State.width * 0.5, State.height * 0.5, Math.max(State.width, State.height) * 0.72
    );
    vig.addColorStop(0, 'rgba(244,63,94,0)');
    vig.addColorStop(1, `rgba(244,63,94,${pulse})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, State.width, State.height);
  }
}

// ===== MAIN LOOP =====
let lastTime = performance.now();

function tick(now) {
  const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  if (!State.running) {
    State.time += rawDt;
  } else if (!State.paused && !State.stageCleared) {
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

function applyPadSwapState() {
  $('actionPad').classList.toggle('swapped', !!Save.data.settings.padSwapped);
}

function beginStage(lv) {
  Sound.ensure();
  hydrateAbilityIcons();
  applyPadSwapState();
  State.levelStage = clamp(lv, 1, 100);
  State.stageCleared = false;
  const isl = getIslandByLevel(State.levelStage);
  buildPlatforms();
  buildArenaProps();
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
  buildWaveQueue();
  setupStageChallenge();
  State.score = 0;
  State.runCoins = 0;
  State.runGems = 0;
  State.kills = 0;
  State.xp = 0;
  State.xpNeed = 60;
  State.level = 1;
  State.combo = 1;
  State.comboTimer = 0;
  State.spawnTimer = 0.25;
  State.slowTimer = 0;
  State.shieldTimer = 0;
  State.damageFlash = 0;
  State.cd = { bomb: 0, shield: 0, slow: 0, bolt: 0 };
  State.running = true;
  State.paused = false;

  if (State.levelStage % 10 !== 0) {
    spawnEnemy(false, 'tank');
    spawnEnemy(false, 'shooter');
  }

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
  const ch = State.challenge;
  $('ovChallenge').textContent = !ch ? '—' : (ch.status === 'done' ? `✅ مكتمل (+${ch.bonusCoins}🪙)` : 'لم يكتمل');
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
  const charPicks = [...CHAR_DRAFT_CARDS].sort(() => Math.random() - 0.5).slice(0, 2);
  const weapPick = [...getWeaponDraftCards()].sort(() => Math.random() - 0.5).slice(0, 1);
  const picks = [...charPicks, ...weapPick].sort(() => Math.random() - 0.5);
  for (const c of picks) {
    const div = document.createElement('div');
    div.className = `card ${c.kind === 'weap' ? 'card-weap' : 'card-char'}`;
    div.innerHTML = `<span class="card-tag">${c.tag}</span><div class="art-box">${artSvg(c.art)}</div><div class="nm">${c.name}</div><div class="ds">${c.desc}</div>`;
    div.onclick = () => {
      if (State.player) c.apply(State.player);
      State.paused = false;
      showOverlay(null);
      toast(c.name);
      checkStageWinCondition();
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
      div.className = 'card card-weap' + (owned ? ' owned' : '') + (eq ? ' equipped' : '');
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
      div.innerHTML = `<div class="art-box">${artSvg(ab.art)}</div><div class="nm">${ab.name}</div><div class="ds">${ab.desc}</div><div class="pr">${has ? `مفتوحة (${ab.cost}⚡)` : `🪙 ${ab.price}`}</div>`;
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
    div.className = 'card card-char' + (sel ? ' equipped' : '');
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
    ['إجمالي الصد المتقن', d.totalParries],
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
  if (!State.running || State.stageCleared) return;
  State.paused = !State.paused;
  showOverlay(State.paused ? 'screenPause' : null);
};
$('btnResume').onclick = () => { State.paused = false; showOverlay(null); };
$('btnRestartPause').onclick = () => { showOverlay(null); beginStage(State.levelStage); };
$('btnExitToMenu').onclick = () => {
  State.running = false;
  State.paused = false;
  State.stageCleared = false;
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
        Save.data = sanitizeSave(JSON.parse(r.result));
        Save.save();
        refreshMenu();
        toast('تم استيراد الحفظ بأمان');
      } catch (_) { toast('ملف غير صالح'); }
    };
    r.readAsText(f);
  };
  inp.click();
};
$('btnResetSave').onclick = () => { if (confirm('تصفير كل التقدم؟')) Save.reset(); };

$('btnSwapPad').addEventListener('pointerdown', e => {
  e.preventDefault();
  Save.data.settings.padSwapped = !Save.data.settings.padSwapped;
  Save.save();
  applyPadSwapState();
  toast(Save.data.settings.padSwapped ? 'تم عكس ترتيب الأزرار' : 'الترتيب الافتراضي للأزرار');
});
$('btnAtk').addEventListener('pointerdown', e => { e.preventDefault(); triggerAttack(); });
$('btnJump').addEventListener('pointerdown', e => { e.preventDefault(); triggerJump(); });
$('btnParry').addEventListener('pointerdown', e => { e.preventDefault(); triggerParry(); });
$('btnDash').addEventListener('pointerdown', e => { e.preventDefault(); triggerDash(); });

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
  if (k === 'e' || k === 'k') triggerParry();
  if (k === 'shift' || k === 'l') triggerDash();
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
applyPadSwapState();
refreshMenu();
})();

/* NEBULA_ROOT_TOUCH_FIX_V3 */
(function () {
  function showFatalBanner(msg) {
    try {
      let box = document.getElementById('nebulaDebugBanner');
      if (!box) {
        box = document.createElement('div');
        box.id = 'nebulaDebugBanner';
        box.style.cssText = 'position:fixed;bottom:6px;left:6px;right:6px;z-index:999999;background:rgba(127,29,29,0.92);color:#fff;font-size:11px;padding:6px 8px;border-radius:6px;direction:ltr;text-align:left;pointer-events:none;max-height:70px;overflow:auto;';
        document.body.appendChild(box);
      }
      box.textContent = String(msg).slice(0, 260);
    } catch (_) {}
  }

  window.addEventListener('error', function (e) {
    showFatalBanner('ERR: ' + (e.message || '') + ' @' + (e.lineno || 0));
  });

  window.addEventListener('unhandledrejection', function (e) {
    showFatalBanner('PROMISE: ' + (e.reason && e.reason.message ? e.reason.message : e.reason));
  });

  function unlockAllButtons() {
    try {
      if (document.body) {
        document.body.style.pointerEvents = 'auto';
        document.body.style.touchAction = 'manipulation';
      }
      document.querySelectorAll('button, [role="button"], .btn, .tab, .back-btn, .pad-btn, .ab-btn').forEach(function (el) {
        el.style.pointerEvents = 'auto';
        el.style.touchAction = 'manipulation';
        if (el.disabled && !el.dataset.keepDisabled) {
          el.disabled = false;
        }
      });
    } catch (err) {
      showFatalBanner('UNLOCK: ' + err.message);
    }
  }

  // استدعاء مباشر لأزرار الواجهة الرئيسية مهما حصل
  function bindCoreActions() {
    const startBtn = document.getElementById('btnStartPlay');
    if (startBtn) {
      startBtn.onclick = function (ev) {
        if (ev) ev.preventDefault();
        try {
          const lv = (typeof Save !== 'undefined' && Save.data && Save.data.unlockedLevel) ? Save.data.unlockedLevel : 1;
          if (typeof startRunFromLv === 'function') startRunFromLv(lv);
        } catch (err) {
          showFatalBanner('START: ' + err.message);
        }
      };
    }

    const shopBtn = document.getElementById('btnOpenShop');
    if (shopBtn) {
      shopBtn.onclick = function (ev) {
        if (ev) ev.preventDefault();
        try {
          if (typeof renderShop === 'function') renderShop();
          if (typeof showOverlay === 'function') showOverlay('screenShop');
        } catch (err) {
          showFatalBanner('SHOP: ' + err.message);
        }
      };
    }

    const worldsBtn = document.getElementById('btnOpenWorlds');
    if (worldsBtn) {
      worldsBtn.onclick = function (ev) {
        if (ev) ev.preventDefault();
        try {
          const lv = (typeof Save !== 'undefined' && Save.data && Save.data.unlockedLevel) ? Save.data.unlockedLevel : 1;
          if (typeof getIslandByLevel === 'function' && typeof selectedWorldsIsland !== 'undefined') {
            selectedWorldsIsland = getIslandByLevel(lv).id;
          }
          if (typeof renderWorlds === 'function') renderWorlds();
          if (typeof showOverlay === 'function') showOverlay('screenWorlds');
        } catch (err) {
          showFatalBanner('WORLDS: ' + err.message);
        }
      };
    }

    const map = {
      btnOpenChars: ['renderChars', 'screenChars'],
      btnOpenAchiev: ['renderAchiev', 'screenAchiev'],
      btnOpenStats: ['renderStats', 'screenStats'],
      btnOpenSettings: ['renderSettings', 'screenSettings'],
    };
    Object.keys(map).forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.onclick = function (ev) {
        if (ev) ev.preventDefault();
        try {
          const [fn, scr] = map[id];
          if (typeof window[fn] === 'function') window[fn]();
          if (typeof showOverlay === 'function') showOverlay(scr);
        } catch (err) {
          showFatalBanner(id + ': ' + err.message);
        }
      };
    });

    document.querySelectorAll('[data-back]').forEach(function (el) {
      el.onclick = function (ev) {
        if (ev) ev.preventDefault();
        try {
          const target = el.getAttribute('data-back');
          if (target && typeof showOverlay === 'function') showOverlay(target);
        } catch (err) {
          showFatalBanner('BACK: ' + err.message);
        }
      };
    });
  }

  function runInit() {
    unlockAllButtons();
    bindCoreActions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runInit);
  } else {
    runInit();
  }
  window.addEventListener('load', runInit);
  setInterval(unlockAllButtons, 1000);
})();
