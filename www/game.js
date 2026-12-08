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
  toast._tm = setTimeout(() => t.classList.remove('show'), 2400);
}

function hideToast() {
  const t = $('toast');
  t.classList.remove('show');
  clearTimeout(toast._tm);
}

// ===== LOCALIZATION & LANGUAGE SYSTEM =====
const LANG_UI = {
  SOUTH_IRAQI: {
    dir: 'rtl', lang: 'ar',
    continueStage: stg => stg > 1 ? `▶ أكمل المستوى ${stg}` : '▶ ابدأ الجولة',
    islandsBtn: 'مود الجزر والقصص',
    shopBtn: 'المتجر', charsBtn: 'الجلود والطلائع', achievBtn: 'العلامات والأرشيف', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والتحكم',
    islandsTitle: 'مود الجزر • سكانها وقصصها',
    islandsLead: 'اختر الجزيرة، ثم القصة (3 قصص بكل جزيرة)، ثم المستوى (9 مستويات للمبتدئ: 3×3).',
    shopTitle: 'متجر الطليعة', charsTitle: 'الجلود وفئات الطليعة', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات والسجل',
    settingsTitle: 'الإعدادات والتحكم والبيانات', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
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
    shopBtn: 'المتجر • SHOP', charsBtn: 'الجلود • SKINS', achievBtn: 'MARKS & CODEX', statsBtn: 'الإحصائيات • STATS', settingsBtn: 'الضبط والتحكم',
    islandsTitle: 'ISLANDS MODE • سكان الجزر وقصصها',
    islandsLead: 'اختر الجزيرة والقصة والمستوى — كل جزيرة 3 قصص وكل قصة 3 مستويات للمبتدئ.',
    shopTitle: 'متجر الطليعة • ARMORY', charsTitle: 'الجلود وفئات الطليعة', achievTitle: 'العلامات والأرشيف • CODEX', statsTitle: 'الإحصائيات • STATS',
    settingsTitle: 'الإعدادات والتحكم • SETTINGS', langLbl: 'اللغة • LANG', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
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
    shopBtn: 'المتجر', charsBtn: 'الجلود والطلائع', achievBtn: 'العلامات والأرشيف', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والتحكم',
    islandsTitle: 'طور الجزر • سكانها وقصصها',
    islandsLead: 'اختر الجزيرة ثم القصة ثم المستوى؛ ثلاث قصص لكل جزيرة وثلاثة مستويات للمبتدئ.',
    shopTitle: 'متجر العتاد والترقيات', charsTitle: 'الجلود وفئات الطليعة', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات التفصيلية',
    settingsTitle: 'الإعدادات والتحكم والبيانات', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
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
    shopBtn: 'المتجر', charsBtn: 'الجلود والطلائع', achievBtn: 'العلامات والأرشيف', statsBtn: 'الإحصائيات', settingsBtn: 'الإعدادات والتحكم',
    islandsTitle: 'مود الجزر • سكانها وقصصها',
    islandsLead: 'اختر الجزيرة والقصة والمستوى وخلك صامل؛ تقدمك محفوظ وما يرجع من الصفر.',
    shopTitle: 'متجر الطليعة', charsTitle: 'الجلود والطلائع', achievTitle: 'العلامات والأرشيف', statsTitle: 'الإحصائيات',
    settingsTitle: 'الإعدادات والتحكم والبيانات', langLbl: 'اللغة', musicLbl: 'الموسيقى / اللحن', sfxLbl: 'المؤثرات', vibeLbl: 'الاهتزاز',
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
    shopBtn: 'Shop', charsBtn: 'Skins & Vanguards', achievBtn: 'Marks & Codex', statsBtn: 'Stats', settingsBtn: 'Settings & Controls',
    islandsTitle: 'Islands Mode • Inhabitants & Lore',
    islandsLead: 'Pick an island, story (3 per island), and level (9 beginner levels: 3×3).',
    shopTitle: 'Vanguard Armory', charsTitle: 'Skins & Vanguards', achievTitle: 'Marks & Codex', statsTitle: 'Statistics & Log',
    settingsTitle: 'Settings, Controls & Data', langLbl: 'Language', musicLbl: 'Music / Theme', sfxLbl: 'SFX', vibeLbl: 'Vibration',
    levelupTitle: 'Instant Upgrade', levelupLead: 'Pick a perk or synergy for this run',
    pauseTitle: 'Paused', resumeBtn: 'Resume', restartBtn: 'Restart Level', exitBtn: 'Main Menu',
    overTitle: 'Vanguard Fallen', retryBtn: 'Restart Level', overIslandsBtn: 'Islands & Levels', overMenuBtn: 'Main Menu',
    dlgContinue: 'Continue →', backBtn: '← Back',
    hpLbl: '❤ HP', enLbl: '⚡ EN', lvLbl: 'LV', comboLbl: 'COMBO',
    ovScoreLbl: 'Score', ovWaveLbl: 'Level / Wave', ovKillsLbl: 'Kills', ovGainLbl: 'Rewards'
  }
};

function getLang() {
  return Save.data.settings.lang || 'SOUTH_IRAQI';
}

function loc(mapObj) {
  const lg = getLang();
  return mapObj[lg] || mapObj.SOUTH_IRAQI || mapObj.MIX_ALL || mapObj.EN;
}

// ===== ISLANDS, INHABITANTS, STORIES & CODEX =====
const ISLANDS = [
  {
    id: 'dawn_isle',
    name: loc({ SOUTH_IRAQI: 'جزيرة الفجر المداري', MIX_ALL: 'جزيرة الفجر • DAWN ISLE', MSA: 'جزيرة الفجر المداري', GULF: 'جزيرة الفجر', EN: 'Dawn Orbit Island' }),
    tier: 'مبتدئ • LEVEL 1-9',
    scale: 1.0,
    accent: '#22f6ff',
    platFill: '#182852',
    weather: 'calm',
    inhabitants: 'سكانها: حراس المنارات وبناة المراسي؛ انقسموا بين صامد ومنسحب يوم اضطرب المدار.',
    desc: 'سكان السواحل والمنارات؛ مستويات تمهيدية وقصص تأسيسية بطابع جنوبي ونداءات PARRY.',
    stories: [
      { id: 's1', title: 'قصة 1: شرارة المدار الأولى', lore: 'حراس المنارات يقولون: من يضبط الإيقاع من أول جولة يفتح باب المستوى بلا خوف.' },
      { id: 's2', title: 'قصة 2: حارس الجسر المكسور', lore: 'بناة المراسي تركوا أبراجهم؛ والمدرب يختبر صبرك قبل أن يسلّمك مفاتيح الموجات.' },
      { id: 's3', title: 'قصة 3: صدى الطليعة المفقودة', lore: 'رسالة من بقايا الحراس تلمّح إلى نهاية مخفية لمن يعبر المستويات التسعة بقلب صلب.' }
    ]
  },
  {
    id: 'storm_isle',
    name: loc({ SOUTH_IRAQI: 'جزيرة العاصفة والصاعقة', MIX_ALL: 'جزيرة العاصفة • STORM ISLE', MSA: 'جزيرة العاصفة والصاعقة', GULF: 'جزيرة العاصفة', EN: 'Storm Surge Island' }),
    tier: 'متوسط • CHALLENGE',
    scale: 1.28,
    accent: '#c084fc',
    platFill: '#241848',
    weather: 'storm',
    inhabitants: 'سكانها: صيادو العواصف وأصحاب أبراج البرق اللي تحولت تجاربهم إلى صواعق دائمة.',
    desc: 'صيادو العواصف وأبراج البرق؛ رماة وقافزون ومناورات أسرع.',
    stories: [
      { id: 's1', title: 'قصة 1: زمجرة السحاب القرمزي', lore: 'صيادو العواصف يراقبون السحاب؛ الصد الصحيح يقلب النار على أصحابها.' },
      { id: 's2', title: 'قصة 2: خليج الرماة والظلال', lore: 'حليف غامض أو غادر محتمل يمرّ بلمحة سريعة ثم يختفي تاركاً تلميحاً عن سرّ الجزيرة.' },
      { id: 's3', title: 'قصة 3: قلب العاصفة', lore: 'كل مستوى تعبره هنا يقرّبك من حقيقة المدرب وسبب غيابه المفاجئ.' }
    ]
  },
  {
    id: 'abyss_isle',
    name: loc({ SOUTH_IRAQI: 'جزيرة العرش والمدار المظلم', MIX_ALL: 'جزيرة العرش • ABYSS ISLE', MSA: 'جزيرة العرش والمدار المظلم', GULF: 'جزيرة العرش', EN: 'Abyss Throne Island' }),
    tier: 'متقدم • ENDGAME LORE',
    scale: 1.56,
    accent: '#ff5cf4',
    platFill: '#2f1232',
    weather: 'abyss',
    inhabitants: 'سكانها: حرس العرش وأمناء السجلات والمنفيون الذين عرفوا أسرار الغدر والنهايات.',
    desc: 'حرس العرش وأمناء السجلات؛ أقسى الموجات والزعماء وتلميحات الغدر والنهايات.',
    stories: [
      { id: 's1', title: 'قصة 1: بوابة العرش الموصدة', lore: 'أمناء السجلات يحذرون: التآزر بين البطاقات والـ PARRY هو مفتاح النجاة.' },
      { id: 's2', title: 'قصة 2: ظل المرشد البديل', lore: 'الغامض يظهر أحياناً بدل المدرب: منو الحقيقي ومنو اللي يراقب من بعيد؟' },
      { id: 's3', title: 'قصة 3: ختام المدار الأخير', lore: 'تلميح النهاية: من يجمع الخبرة عبر الجولات والمستويات ويكشف الغدر يكتب نهايته بيده.' }
    ]
  }
];

const ENEMY_LORE = [
  { id: 'rusher', title: 'المندفع (منحدر المرافئ)', story: 'كانوا عدّائي الموانئ؛ دفعتهم شحنة المدار للاندفاع بلا تردد نحو أي مصدر طاقة.' },
  { id: 'shooter', title: 'قناص الأبراج', story: 'حراس أبراج الإشارة الذين تحولت عدساتهم إلى رادارات نارية دقيقة.' },
  { id: 'brute', title: 'المدرّع الثقيل', story: 'بناة الجسور ودروع المدار؛ ثقلهم يجعل دفعهم صعباً ويحتاجون صبراً أو ارتداداً.' },
  { id: 'jumper', title: 'قافز العاصفة', story: 'كشّافة السواحل المرتفعة الذين يعتمدون على القفز والمباغتة من الأعلى.' },
  { id: 'boss', title: 'زعيم المدار والعرش', story: 'قادة حرس المدار السابقون؛ تتبدل أطوارهم كلما انخفضت صحتهم ويستدعون مساندين في النصف الأخير.' }
];

const REWARD_MARKS = {
  mystery_star: { name: 'نجم الغموض', icon: '✦', desc: 'فتح قصة سرية أو كشف خيط غامض' },
  betrayal_blade: { name: 'نصل الغدر', icon: '⚔', desc: 'مواجهة أو كشف خيانة/غدر في المدار' },
  mentor_seal: { name: 'ختم المدرب', icon: '◈', desc: 'اجتياز اختبار أو حوار مع المدرب' },
  enemy_eye: { name: 'عين السجل', icon: '◎', desc: 'اكتشاف قصة عدو أو سر قديم' }
};

function recordCodex(key, cat, title, body) {
  Save.data.codex[key] = { cat, title, body, unlockedAt: Date.now() };
}

function grantRewardMark(markKey, bonusCoins = 60, bonusGems = 0, label = '') {
  const mk = REWARD_MARKS[markKey];
  if (!mk) return;
  const firstTime = !Save.data.marks[markKey];
  Save.data.marks[markKey] = true;
  Save.data.coins += bonusCoins;
  Save.data.gems += bonusGems;
  Save.save();
  Sound.pickup();
  toast(`${mk.icon} ${mk.name}${label ? ' • ' + label : ''} (+${bonusCoins} 🪙${bonusGems ? ` +${bonusGems} 💎` : ''}${firstTime ? ' • علامة جديدة!' : ''})`);
}

function getAgeBanter(name, ageGroup) {
  const n = (name || 'طليعة').trim();
  const veteranRespect = Save.data.highestStage >= 4 || Save.data.totalKills >= 30;
  if (ageGroup === 'young') {
    if (veteranRespect) {
      return loc({
        SOUTH_IRAQI: `اي ${n} يا صغيّر، صرت تلعب بروح أكبر من عمرك — بس لا يغرك الحماس، المدار ما يرحم!`,
        MIX_ALL: `اي ${n} يا صغيّر، لعبك تطور وصار أثقل — بس خلك مركز على الـ PARRY!`,
        MSA: `أحسنت يا ${n}؛ رغم صغر سنك أثبتّ ثباتاً يستحق التقدير، فاحفظ اتزانك.`,
        GULF: `كفو ${n}، صرت تلعب بثقل رغم صغرك — بس لا تستعجل فالموجات.`,
        EN: `Not bad ${n}, your timing is catching up to your youth—don't get cocky.`
      });
    }
    return loc({
      SOUTH_IRAQI: `ها ${n} يا صغيّر؟ بعدك غض وعظامك طرية وتركض للموجة بلهفة — خلّ نشوف إذا إيدك تتحمل لو بس حماس!`,
      MIX_ALL: `ها ${n} يا صغيّر؟ بعدك غض وتركض بلهفة — خلّ نشوف الـ PARRY مالك لو بس حماس!`,
      MSA: `يا ${n}، ما زلت غضّ العود ومندفعاً؛ أثبت بثباتك أن العزم يسبق السن.`,
      GULF: `هلا ${n} يا صغير، بعدك توك على هالموجات؛ ورنا لعبك ولا تستعجل.`,
      EN: `Careful ${n}, still young and eager—let's see if your timing matches your hype.`
    });
  }
  if (ageGroup === 'elder') {
    if (veteranRespect) {
      return loc({
        SOUTH_IRAQI: `عمي ${n}، صح فقراتك تعبت بس ضربتك توجع وتخلي الصغار يصفنون — واصل هالنفس!`,
        MIX_ALL: `عمي ${n}، فقراتك تعبت بس خبرتك بالـ PARRY تغطي على الكل!`,
        MSA: `يا ${n}، وإن أثقلت السنين الفقرات، فقد برهنت أن خبرة المخضرم سلاح ماضٍ.`,
        GULF: `عمي ${n}، ما شاء الله عليك صامل رغم تعب الفقرات — واصل ولا توقف.`,
        EN: `Respect ${n}, even with creaking joints your counter-timing puts rookies to shame.`
      });
    }
    return loc({
      SOUTH_IRAQI: `هلا عمي ${n}، أضنك كبرت وفقراتك تعبت! لا توكع بنص الجولة وتدور كرسي — صدّ زين وخلّي الشباب يتعلمون!`,
      MIX_ALL: `هلا عمي ${n}، أضنك كبرت وفقراتك تعبت! لا توكع بنص WAVE — PARRY بوقته!`,
      MSA: `يا ${n}، يبدو أن السنين أثقلت الفقرات، لكن الخبرة أحياناً أقطع من النصل.`,
      GULF: `هلا ${n}، عساك طيب؟ لا تتعب فقراتك بدري وخلك صامل فالجولة.`,
      EN: `Easy there ${n}, watch your back—experience beats youth when your PARRY lands.`
    });
  }
  return loc({
    SOUTH_IRAQI: `يا هلا بيك ${n}! المستوى يعلّي إيدك، والجولة تمتحن قلبك — خلك صاحي وصدّ بوقته.`,
    MIX_ALL: `يا هلا بيك ${n}! LEVEL يعلّي إيدك، وWAVE تمتحن قلبك — PARRY بوقته ولا ترجع من الصفر.`,
    MSA: `أهلاً بك يا ${n}؛ المستوى يرفع اقتدارك والجولة تختبر ثباتك في قلب المعركة.`,
    GULF: `حياك الله يا ${n}، المستوى يرفع قوتك والجولة تختبر صبرك — خلك منتبه.`,
    EN: `Welcome ${n}: LEVEL builds your power, WAVE tests your nerve. Time your PARRY.`
  });
}

function pickMentor(bucket) {
  const name = Save.data.profile.name || 'طليعة';
  const age = Save.data.profile.age || 'prime';

  if (bucket === 'intro') {
    if (Save.data.storyMemory.betrayalTriggered && !Save.data.storyMemory.betrayalExposed) {
      return loc({
        SOUTH_IRAQI: `انتبه يا ${name}، الغدر صار له أثر بسجل المدار — اكشف الخيانة بالقصص السرية حتى ترد اعتبارك!`,
        MIX_ALL: `انتبه يا ${name}، الغدر انكتب بالسجل — اكشفه بالقصص السرية!`,
        MSA: `احذر يا ${name}؛ خيط الغدر بات ظاهراً في السجل، فاكشف حقيقته عبر القصص السرية.`,
        GULF: `خلك صاحي يا ${name}، الغدر طلع أثره بسجل المدار — اكشفه ولا تسكت.`,
        EN: `Careful ${name}, betrayal has left its mark—uncover the truth in secret stories.`
      });
    }
    if (Math.random() < 0.25) {
      return loc({
        SOUTH_IRAQI: `هلا يمعود ${name}، الغامض طلع بمكان المدرب لثواني — مو كل صوت ينقال يتصدّك، والغدر يجي من أقرب زاوية!`,
        MIX_ALL: `هلا ${name}، الغامض طلع بدل المدرب — WATCH YOUR BACK، الغدر يجي من أقرب زاوية!`,
        MSA: `صوت بديل يظهر في الأفق يا ${name}: لستُ المدرب المعتاد، والغدر يختبئ خلف الوعود.`,
        GULF: `هلا ${name}، الغامض أخذ مكانه لثواني — خلك حذر ولا تأمن لأي حركة.`,
        EN: `Listen ${name}, the Mysterious One took the line—WATCH YOUR BACK, betrayal hides in plain sight.`
      });
    }
    return getAgeBanter(name, age);
  }

  if (bucket === 'waveUp') {
    return loc({
      SOUTH_IRAQI: `صعدت الموجة يا ${name}! مستواك يرفع قوتك والجولة تختبر نفسك — وتقدمك محفوظ بلا رجعة من الصفر.`,
      MIX_ALL: `صعدت WAVE يا ${name}! LEVEL يرفع إيدك وWAVE تختبر نفسك — تقدمك محفوظ.`,
      MSA: `ارتفعت الموجة يا ${name}؛ تقدمك محفوظ عبر المستويات وكل جولة تصقل مهارتك.`,
      GULF: `ارتفعت الموجة يا ${name}! خلك صامل ومستواك محفوظ وما يرجع من الصفر.`,
      EN: `Wave up ${name}! Your stage progress is saved—stay sharp and keep climbing.`
    });
  }

  return loc({
    SOUTH_IRAQI: `جولة عدّت ودرس انحفظ يا ${name} — مستوى تقدمك محفوظ وما ترجع من أول جولة!`,
    MIX_ALL: `جولة عدّت ودرس انحفظ يا ${name} — LEVEL محفوظ وما ترجع من أول WAVE!`,
    MSA: `انتهت الجولة وبقي الدرس يا ${name}؛ مستوى تقدمك محفوظ ولن تعود إلى البداية قسراً.`,
    GULF: `جولة وراحت بس الدرس محفوظ يا ${name} — مستواك ثابت وما ترجع من أول جولة.`,
    EN: `Run ended, lesson learned ${name}—your stage checkpoint is safely saved.`
  });
}

function openStoryOrSecretDialogue(isl, sItem) {
  const name = Save.data.profile.name || 'طليعة';
  recordCodex(`island_${isl.id}_${sItem.id}`, 'island', `${isl.name} • ${sItem.title}`, `${isl.inhabitants} — ${sItem.lore}`);
  Save.save();

  const choices = [
    {
      label: loc({
        SOUTH_IRAQI: 'اسأل عن سرّ سكان الجزيرة وقصة الغدر المخفية (قصة سرية)',
        MIX_ALL: 'اسأل عن سرّ السكان والغدر • SECRET LORE',
        MSA: 'استجوب حول سر السكان وخفايا الغدر',
        GULF: 'اسأل عن سر السكان والغدر اللي صار',
        EN: 'Ask about the inhabitants’ secret & betrayal'
      }),
      onPick: () => {
        Save.data.storyMemory.secretUnlocked = true;
        Save.data.storyMemory.betrayalExposed = true;
        recordCodex(`secret_${isl.id}_${sItem.id}`, 'secret', `سرّ ${isl.name} • ${sItem.title}`,
          `يا ${name}، سكان الجزيرة چانوا حراس مدار قبل أن يغدر بيهم أحد أمناء السجلات ويفتح الصدع.`);
        grantRewardMark('mystery_star', 75, 1, 'قصة سرية');
        if (Save.data.storyMemory.betrayalTriggered) {
          grantRewardMark('betrayal_blade', 50, 0, 'كشف الغدر');
        }
        Save.save();
        const secretLine = loc({
          SOUTH_IRAQI: `يا ${name}، المدرّع والقناص مو مجرد وحوش؛ چانوا من أهل الجزيرة وانغدر بيهم يوم انكسر المدار. انحفظ السر بالأرشيف!`,
          MIX_ALL: `يا ${name}، الأعداء چانوا من سكان الجزيرة وانغدر بيهم — SECRET LORE محفوظ بالأرشيف!`,
          MSA: `يا ${name}، الأعداء كانوا من سكان هذه الجزيرة قبل أن يطالهم الغدر وتبدّل المدار؛ وقد دوّن السر في الأرشيف.`,
          GULF: `يا ${name}، هالأعداء كانوا من أهل الجزيرة وانغدر بيهم يوم تغير المدار، والسر انحفظ بالأرشيف.`,
          EN: `Listen ${name}, these foes once belonged to the island’s people before betrayal twisted the orbit—logged in your Codex.`
        });
        showDialogueModal('SECRET STORY • الغامض', 'سجل الأسرار والغدر', secretLine, null);
      }
    },
    {
      label: loc({
        SOUTH_IRAQI: 'واجه المدرب بنبرة تحدٍ واختبر صدق كلامه',
        MIX_ALL: 'واجه المدرب بتحدٍ • MENTOR SEAL',
        MSA: 'واجه المدرب بتحدٍ واختبر عزيمته',
        GULF: 'واجه المدرب بتحدٍ وخذ منه العلم',
        EN: 'Challenge the Mentor and test his word'
      }),
      onPick: () => {
        grantRewardMark('mentor_seal', 65, 0, 'ختم المدرب');
        showDialogueModal('MENTOR • المدرب', 'المدرب', getAgeBanter(name, Save.data.profile.age || 'prime'), null);
      }
    }
  ];

  showDialogueModal(isl.name, sItem.title, `${isl.inhabitants}

${sItem.lore}`, null, choices);
}

function showDialogueModal(badge, speaker, text, onDone, choices = null) {
  State.paused = true;
  $('dlgBadge').textContent = badge;
  $('dlgSpeaker').textContent = speaker;
  $('dlgText').textContent = text;
  $('btnDlgContinue').textContent = loc(LANG_UI).dlgContinue;

  const chBox = $('dlgChoices');
  chBox.innerHTML = '';
  if (Array.isArray(choices) && choices.length > 0) {
    for (const c of choices) {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = c.label;
      btn.onclick = () => {
        chBox.innerHTML = '';
        if (typeof c.onPick === 'function') c.onPick();
      };
      chBox.appendChild(btn);
    }
  }

  showOverlay('screenDialogue');
  $('btnDlgContinue').onclick = () => {
    showOverlay(null);
    State.paused = false;
    if (typeof onDone === 'function') onDone();
  };
}

// ===== CUSTOM VECTOR ARTWORKS (SVG) =====
function artSvg(kind) {
  const map = {
    blaster: `<svg viewBox="0 0 64 44"><rect x="10" y="18" width="26" height="10" rx="3" fill="#334155" stroke="#38f8ff" stroke-width="1.5"/><rect x="34" y="20" width="16" height="6" rx="2" fill="#0ea5e9"/><path d="M16 28 L12 38 L20 38 L23 28 Z" fill="#1e293b" stroke="#38f8ff" stroke-width="1.2"/><circle cx="42" cy="23" r="3" fill="#a5f3fc"/></svg>`,
    shotgun: `<svg viewBox="0 0 64 44"><rect x="8" y="16" width="28" height="12" rx="3" fill="#475569" stroke="#f59e0b" stroke-width="1.5"/><rect x="35" y="15" width="17" height="4" rx="1.5" fill="#fbbf24"/><rect x="35" y="21" width="19" height="4" rx="1.5" fill="#f97316"/><rect x="35" y="27" width="17" height="4" rx="1.5" fill="#fbbf24"/><path d="M14 28 L10 38 L19 38 L22 28 Z" fill="#1e293b"/></svg>`,
    laser: `<svg viewBox="0 0 64 44"><rect x="8" y="17" width="25" height="10" rx="3" fill="#1e293b" stroke="#fb7185" stroke-width="1.6"/><rect x="32" y="19" width="12" height="6" rx="2" fill="#e11d48"/><line x1="44" y1="22" x2="60" y2="22" stroke="#fb7185" stroke-width="3.5" stroke-linecap="round"/><line x1="44" y1="22" x2="60" y2="22" stroke="#fff1f2" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    plasma: `<svg viewBox="0 0 64 44"><rect x="8" y="17" width="24" height="11" rx="3" fill="#1e1b4b" stroke="#c084fc" stroke-width="1.6"/><circle cx="43" cy="22.5" r="9" fill="rgba(192,132,252,0.28)" stroke="#e879f9" stroke-width="1.8"/><circle cx="43" cy="22.5" r="4.5" fill="#fde047"/></svg>`,
    blade: `<svg viewBox="0 0 64 44"><path d="M12 33 Q34 10 54 11 Q39 24 22 36 Z" fill="#22f6ff" stroke="#e0f2fe" stroke-width="1.6"/><rect x="10" y="30" width="8" height="5" rx="1.5" fill="#f59e0b"/></svg>`,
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

function hydrateAbilityIcons() {
  for (const ab of ABILITY_META) {
    const btn = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
    if (!btn) continue;
    const iconEl = btn.querySelector('.ab-icon');
    if (iconEl) iconEl.innerHTML = artSvg(ab.art);
  }
}

// ===== CUSTOMIZABLE CONTROLS LAYOUT =====
const DEFAULT_CTRL_LAYOUT = {
  stick: { x: 0.14, y: 0.84, scale: 1.0, label: 'عصا الحركة' },
  parry: { x: 0.63, y: 0.87, scale: 1.0, label: 'صد / اندفاع' },
  atk: { x: 0.78, y: 0.86, scale: 1.0, label: 'زر الهجوم' },
  jump: { x: 0.91, y: 0.87, scale: 1.0, label: 'زر القفز' },
  abilities: { x: 0.50, y: 0.93, scale: 1.0, label: 'شريط القدرات' }
};

function cloneLayout(src) {
  const out = {};
  for (const k of Object.keys(DEFAULT_CTRL_LAYOUT)) {
    out[k] = { ...DEFAULT_CTRL_LAYOUT[k], ...(src && src[k] ? src[k] : {}) };
  }
  return out;
}

// ===== SAVE SYSTEM =====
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
  codex: {},
  marks: {},
  achievements: {},
  ctrlLayout: cloneLayout(DEFAULT_CTRL_LAYOUT),
  settings: { lang: 'SOUTH_IRAQI', music: 45, sfx: 75, vibe: 45 }
};

const Save = {
  data: structuredClone ? structuredClone(DEFAULT_SAVE) : JSON.parse(JSON.stringify(DEFAULT_SAVE)),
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
          codex: { ...(parsed.codex || {}) },
          marks: { ...(parsed.marks || {}) },
          achievements: { ...(parsed.achievements || {}) },
          ctrlLayout: cloneLayout(parsed.ctrlLayout),
          settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) }
        };
      }
    } catch (_) {}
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

function getCtrlElement(key) {
  if (key === 'stick') return $('stickZone');
  if (key === 'parry') return $('btnDashParry');
  if (key === 'atk') return $('btnAtk');
  if (key === 'jump') return $('btnJump');
  if (key === 'abilities') return $('abilitiesBar');
  return null;
}

function applyControlLayout() {
  const layout = Save.data.ctrlLayout || cloneLayout(DEFAULT_CTRL_LAYOUT);
  const w = Math.max(300, window.innerWidth);
  const h = Math.max(300, window.innerHeight);

  for (const [key, cfg] of Object.entries(layout)) {
    const el = getCtrlElement(key);
    if (!el) continue;
    const px = clamp(cfg.x, 0.06, 0.94) * w;
    const py = clamp(cfg.y, 0.14, 0.95) * h;
    const sc = clamp(cfg.scale || 1, 0.7, 1.5);
    el.style.left = `${px}px`;
    el.style.top = `${py}px`;
    el.style.right = 'auto';
    el.style.bottom = 'auto';
    el.style.transform = `translate(-50%, -50%) scale(${sc})`;
  }
}

// ===== OFFLINE WEB AUDIO SYNTH & ADAPTIVE THEME =====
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
    const lead = [293.66, 349.23, 440.00, 523.25, 440.00, 392.00, 349.23, 329.63];
    const bass = [73.42, 73.42, 87.31, 98.00];
    this.musicTimer = setInterval(() => {
      if (!State.running || State.paused) return;
      const isBoss = State.waveType === 'زعيم';
      const n = lead[this.step % lead.length] * (isBoss ? 1.122 : 1);
      this.play(n, 0.22, isBoss ? 'sawtooth' : 'triangle', 0.075, null, 'music', 1500);
      if (this.step % 2 === 0) {
        const b = bass[(this.step / 2) % bass.length];
        this.play(b, 0.38, 'sine', 0.11, null, 'music', 650);
      }
      this.step++;
    }, 290);
  },
  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
};

// ===== CATALOGS =====
const CHARS = [
  { id: 'vanguard', name: 'طليعة النبض', art: 'vanguard', color: '#22f6ff', accent: '#c084fc', hp: 110, spd: 340, dmg: 24, desc: 'جلد الطليعة الكلاسيكي • صد مرن وسرعة متوازنة' },
  { id: 'striker', name: 'صياد الشفق', art: 'striker', color: '#ff5cf4', accent: '#fde047', hp: 90, spd: 400, dmg: 28, desc: 'جلد الشفق المتمرّد • اندفاع خاطف وهجوم مرتفع' },
  { id: 'warden', name: 'حارس المدار', art: 'warden', color: '#4ade80', accent: '#22f6ff', hp: 150, spd: 300, dmg: 22, desc: 'جلد الحارس العتيق • درع عالٍ وهيبة قتالية' }
];

const WEAPONS = [
  { id: 'blaster', name: 'نبض الفجر', art: 'blaster', price: 0, gems: 0, rate: 0.23, count: 1, spread: 0, speed: 700, desc: 'طلقة طاقة دقيقة وسريعة' },
  { id: 'shotgun', name: 'مشتت النجوم', art: 'shotgun', price: 300, gems: 1, rate: 0.4, count: 3, spread: 0.16, speed: 640, desc: '3 طلقات متفرعة بمدى قريب ومتوسط' },
  { id: 'laser', name: 'شعاع الفوتون', art: 'laser', price: 550, gems: 2, rate: 0.26, count: 1, spread: 0, speed: 940, desc: 'شعاع فوتوني خطي عالي الطاقة' },
  { id: 'plasma', name: 'قاذف البلازما', art: 'plasma', price: 700, gems: 2, rate: 0.36, count: 1, spread: 0, speed: 620, desc: 'قذيفة بلازما متفجرة تضر القريبين' },
  { id: 'blade', name: 'نصل الشفق', art: 'blade', price: 480, gems: 1, rate: 0.22, count: 1, spread: 0, speed: 780, desc: 'شفرة طاقة سريعة بمدى قريب عالٍ' }
];

const ABILITY_META = [
  { id: 'bomb', name: 'قنبلة نبضية', art: 'bomb', price: 0, cd: 8, desc: 'تضر وتدفع كل الأعداء القريبين' },
  { id: 'shield', name: 'درع طاقة', art: 'shield', price: 250, cd: 12, desc: 'حماية مؤقتة لـ 4.5 ثانية' },
  { id: 'slow', name: 'إبطاء الزمن', art: 'slow', price: 350, cd: 10, desc: 'يبطئ الأعداء والمقذوفات لـ 3 ثوانٍ' },
  { id: 'bolt', name: 'صاعقة سلسلة', art: 'bolt', price: 450, cd: 6, desc: 'تضرب حتى 5 أعداء بصواعق متتابعة' }
];

const UPGRADES_META = [
  { id: 'hp', name: 'درع الهيكل', art: 'hp', price: 150, max: 6, desc: '+20 صحة قصوى' },
  { id: 'dmg', name: 'مضاعف النواة', art: 'dmg', price: 180, max: 6, desc: '+6 ضرر أساسي' },
  { id: 'spd', name: 'محرك الدفع', art: 'spd', price: 160, max: 6, desc: '+25 سرعة حركة' },
  { id: 'parry', name: 'مكثف الصد', art: 'parry', price: 200, max: 5, desc: '+25% ضرر ارتداد الصد' }
];

const ACHIEVEMENTS = [
  { id: 'k10', name: 'أول اشتباك', desc: 'اهزم 10 أعداء', fn: d => d.totalKills >= 10 },
  { id: 'k50', name: 'كاسح المدار', desc: 'اهزم 50 عدواً', fn: d => d.totalKills >= 50 },
  { id: 'p5', name: 'سيد الارتداد', desc: 'نفّذ 5 عمليات صد', fn: d => d.totalParries >= 5 },
  { id: 'st3', name: 'صاعد المستوى الثالث', desc: 'اصل إلى المستوى 3', fn: d => d.highestStage >= 3 },
  { id: 's2000', name: 'نجم الطليعة', desc: 'اجمع 2000 نقطة', fn: d => d.bestScore >= 2000 }
];

const DRAFT_CARDS = [
  { id: 'wide_blade', name: 'شفرة واسعة', tag: 'هجومي', art: 'slash', desc: '+30% مدى هجوم قريب', apply: p => { p.slashRadius *= 1.3; } },
  { id: 'nova_power', name: 'طاقة متفجرة', tag: 'هجومي', art: 'fire', desc: '+25% ضرر أسلحة', apply: p => { p.dmgMult += 0.25; } },
  { id: 'orbit_light', name: 'خفة مدار', tag: 'حركي', art: 'feather', desc: '+15% سرعة واندفاع أسرع', apply: p => { p.spd *= 1.15; p.dashCdMax = Math.max(0.45, p.dashCdMax * 0.8); } },
  { id: 'parry_bolt', name: 'تآزر الصد والصاعقة', tag: 'تآزر SYNERGY', art: 'bolt', desc: 'الـ PARRY يطلق موجة صدمة أوسع ويشحن 35 طاقة', apply: p => { p.parrySynergy = true; p.dmgMult += 0.12; } },
  { id: 'dash_bolt', name: 'تآزر الاندفاع والبرق', tag: 'تآزر SYNERGY', art: 'parry', desc: 'الاندفاع يفرّغ صاعقة صغيرة على أقرب عدو', apply: p => { p.dashBolt = true; p.spd *= 1.08; } },
  { id: 'repair', name: 'ترميم فوري', tag: 'علاجي', art: 'heal', desc: 'استعادة 40 صحة + 15 طاقة', apply: p => { p.hp = Math.min(p.maxHp, p.hp + 40); p.energy = Math.min(100, p.energy + 15); } }
];

function evaluateCompoundSynergy(p) {
  if (!p) return;
  if (p.parrySynergy && p.dashBolt && !p.stormOverload) {
    p.stormOverload = true;
    p.dmgMult += 0.18;
    const pill = $('activeSynergyPill');
    if (pill) {
      pill.textContent = '⚡ عاصفة الارتداد';
      pill.classList.remove('hidden');
    }
    toast('تآزر مركّب: عاصفة الارتداد (+18% ضرر وصواعق مضاعفة)!');
  }
}

// ===== ENGINE STATE =====
const State = {
  running: false,
  paused: false,
  editingControls: false,
  selectedCtrl: 'jump',
  returnOverlayAfterEdit: 'screenSettings',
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
  stars: []
};

function getCurrentIsland() {
  return ISLANDS.find(i => i.id === Save.data.currentIsland) || ISLANDS[0];
}

function getCurrentStory() {
  const isl = getCurrentIsland();
  return isl.stories.find(s => s.id === Save.data.currentStory) || isl.stories[0];
}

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
  applyControlLayout();
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function buildPlatforms() {
  const groundY = State.worldH - 80;
  State.platforms = [
    { x: 0, y: groundY, w: State.worldW, h: 80, main: true },
    { x: 240, y: groundY - 125, w: 260, h: 18, main: false },
    { x: 640, y: groundY - 220, w: 290, h: 18, main: false },
    { x: 1060, y: groundY - 135, w: 270, h: 18, main: false },
    { x: 1440, y: groundY - 230, w: 270, h: 18, main: false }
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
    vx: 0,
    vy: 0,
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
    parrySynergy: false,
    dashBolt: false,
    stormOverload: false,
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
  if (State.editingControls) return;
  const p = State.player;
  if (!p || !State.running || State.paused) return;
  if (p.dashCd > 0) return;

  let parriedAny = false;
  for (const pr of State.projectiles) {
    if (pr.fromEnemy && Math.hypot(pr.x - p.x, pr.y - p.y) <= 108) {
      pr.fromEnemy = false;
      pr.color = '#4ade80';
      pr.vx = -pr.vx * 1.55;
      pr.vy = -pr.vy * 1.55;
      pr.dmg = p.baseDmg * (1.9 + Save.data.upgrades.parry * 0.25);
      pr.life = 2.0;
      parriedAny = true;
    }
  }

  for (const e of State.enemies) {
    if ((e.state === 'windup' || e.state === 'attack') && Math.hypot(e.x - p.x, e.y - p.y) <= 100) {
      e.state = 'stagger';
      e.stateTimer = 0;
      e.vx = (e.x >= p.x ? 1 : -1) * 280;
      damageEnemy(e, p.baseDmg * (1.35 + Save.data.upgrades.parry * 0.25), (e.x >= p.x ? 1 : -1) * 280);
      addPopup(e.x, e.y - e.r - 40, 'STAGGER!', '#4ade80');
      parriedAny = true;
    }
  }

  if (parriedAny) {
    Save.data.totalParries++;
    State.score += 130 * State.combo;
    p.energy = Math.min(100, p.energy + (p.parrySynergy ? 38 : 28));
    State.hitstop = 0.048;
    State.shake = 11;
    addShockwave(p.x, p.y, p.parrySynergy ? 120 : 80, '#4ade80');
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
    const targets = [...State.enemies]
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
      .slice(0, p.stormOverload ? 2 : 1);
    for (const t of targets) {
      if (Math.hypot(t.x - p.x, t.y - p.y) <= 270) {
        addChainBolt(p.x, p.y, t.x, t.y);
        damageEnemy(t, p.baseDmg * (p.stormOverload ? 0.95 : 0.75), p.facing * 120);
      }
    }
  }
}

function triggerAttack() {
  if (State.editingControls) return;
  const p = State.player;
  if (!p || !State.running || State.paused) return;

  const w = WEAPONS.find(item => item.id === Save.data.weapon) || WEAPONS[0];
  const isLaser = w.id === 'laser';
  const isBlade = w.id === 'blade';

  if (p.slashCd <= 0 && !isLaser) {
    p.slashCd = isBlade ? 0.18 : 0.28;
    const radMult = isBlade ? 1.32 : 0.85;
    p.slashArc = { x: p.x, y: p.y, dir: p.facing, r: p.slashRadius * radMult, life: 0.12 };
    Sound.slash();
    const meleeDmg = p.baseDmg * p.dmgMult * (isBlade ? 1.25 : 1) * (State.combo >= 6 ? 1.35 : 1);
    for (const e of State.enemies) {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      if (Math.hypot(dx, dy) <= p.slashRadius * radMult + e.r && dx * p.facing >= -16) {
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

    Sound.shoot();
    const baseAngle = p.facing > 0 ? 0 : Math.PI;
    const orbColor = w.id === 'shotgun' ? '#fbbf24' : (w.id === 'plasma' ? '#e879f9' : p.color);
    for (let i = 0; i < w.count; i++) {
      const offset = w.count === 1 ? 0 : (i - (w.count - 1) / 2) * w.spread;
      const ang = baseAngle + offset;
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
  if (State.editingControls) return;
  const p = State.player;
  if (!p || !State.running || State.paused) return;
  p.jumpBuffer = 0.14;
}

function useAbility(id) {
  if (State.editingControls) return;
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
    toast('درع الطاقة نشط • SHIELD ON');
  } else if (id === 'slow') {
    State.cd.slow = 10;
    State.slowTimer = 3.0;
    addShockwave(p.x, p.y, 210, '#c084fc');
    spawnParticles(p.x, p.y, '#e879f9', 18, 190);
    Sound.play(320, 0.25, 'sine', 0.14, 150);
    toast('تباطؤ الزمن مفعل • SLOW TIME');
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

function getWaveProfile(wave) {
  if (wave % 4 === 0) return 'زعيم';
  if (wave % 3 === 0) return 'سرب';
  if (wave % 2 === 0) return 'مدفعية';
  return 'عادي';
}

function spawnEnemy(forceKind = null, customX = null) {
  const p = State.player;
  if (!p) return;
  const isl = getCurrentIsland();
  const side = Math.random() < 0.5 ? -1 : 1;
  const spawnOnPlat = !forceKind && Math.random() < 0.35 && State.platforms.length > 1;
  const chosenPlat = spawnOnPlat ? State.platforms[1 + Math.floor(Math.random() * (State.platforms.length - 1))] : null;
  const x = customX !== null
    ? clamp(customX, 70, State.worldW - 70)
    : chosenPlat
    ? rand(chosenPlat.x + 24, chosenPlat.x + chosenPlat.w - 24)
    : clamp(p.x + side * rand(280, 520), 70, State.worldW - 70);
  const y = chosenPlat ? chosenPlat.y - 28 : State.worldH - 130;
  const roll = Math.random();
  const isBossWave = !forceKind && State.wave % 4 === 0 && State.enemies.filter(e => e.kind === 'boss').length === 0 && State.waveKills === 0;

  let kind = forceKind || 'rusher';
  if (!forceKind) {
    if (isBossWave) kind = 'boss';
    else if (isl.id === 'storm_isle' && roll > 0.35) kind = Math.random() < 0.5 ? 'shooter' : 'jumper';
    else if (isl.id === 'abyss_isle' && roll > 0.52) kind = 'brute';
    else if (State.waveType === 'مدفعية' && roll > 0.32) kind = 'shooter';
    else if (State.waveType === 'سرب' && roll > 0.35) kind = 'jumper';
    else if (roll > 0.76) kind = 'brute';
    else if (roll > 0.54) kind = 'shooter';
    else if (roll > 0.32) kind = 'jumper';
  }

  const scale = isl.scale * (1 + (State.stage - 1) * 0.1 + (State.wave - 1) * 0.2);
  const bossTier = Math.max(1, Math.floor(State.wave / 4));
  const cfg = kind === 'boss'
    ? { hp: 300 * scale, r: 36, spd: 165, color: bossTier % 2 === 1 ? '#ff2a55' : '#a855f7', dmg: 22 }
    : kind === 'brute'
    ? { hp: 96 * scale, r: 24, spd: 120, color: '#38bdf8', dmg: 19 }
    : kind === 'shooter'
    ? { hp: 50 * scale, r: 20, spd: 125, color: '#e879f9', dmg: 14 }
    : kind === 'jumper'
    ? { hp: 56 * scale, r: 20, spd: 215, color: '#fb923c', dmg: 16 }
    : { hp: 44 * scale, r: 20, spd: 235 * Math.min(1.5, 1 + State.wave * 0.04), color: '#f43f5e', dmg: 13 };

  State.enemies.push({
    kind,
    bossTier,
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
    summonedAdds: false,
    hitFlash: 0
  });
}

function damageEnemy(e, amount, knockX) {
  const kMult = e.kind === 'brute' ? 0.45 : 1;
  const staggerMult = e.state === 'stagger' ? 1.35 : 1;
  const finalDmg = amount * staggerMult;
  e.hp -= finalDmg;
  e.hitFlash = 0.09;
  e.vx += knockX * kMult;
  addPopup(e.x, e.y - e.r - 22, Math.round(finalDmg), e.state === 'stagger' ? '#4ade80' : '#fde047');
  spawnParticles(e.x, e.y, e.color, 6, 170);

  if (e.kind === 'boss' && !e.summonedAdds && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
    e.summonedAdds = true;
    spawnEnemy('rusher', e.x - 95);
    spawnEnemy('shooter', e.x + 95);
    addShockwave(e.x, e.y, 95, '#c084fc');
    toast('الزعيم يستدعي مساندين! • BOSS PHASE 2');
  }

  if (e.hp <= 0) {
    const loreObj = ENEMY_LORE.find(item => item.id === e.kind);
    if (loreObj && !Save.data.codex['enemy_' + loreObj.id]) {
      recordCodex('enemy_' + loreObj.id, 'enemy', loreObj.title, loreObj.story);
    }

    const idx = State.enemies.indexOf(e);
    if (idx !== -1) State.enemies.splice(idx, 1);
    State.kills++;
    State.waveKills++;
    State.combo = Math.min(12, State.combo + 1);
    State.comboTimer = 3.2;
    const pts = (e.kind === 'boss' ? 450 : 90) * State.combo;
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
    }

    if (State.waveKills >= State.waveTarget) {
      State.wave++;
      State.waveType = getWaveProfile(State.wave);
      State.waveKills = 0;
      State.waveTarget = 6 + State.wave * 3;
      State.runCoins += 25;
      if (State.wave % 2 === 0) {
        State.stage = Math.min(9, State.stage + 1);
        Save.data.currentStage = State.stage;
        Save.data.highestStage = Math.max(Save.data.highestStage, State.stage);
        Save.save();
        if (Math.random() < 0.45) {
          const st = getCurrentStory();
          const betrayRoll = Math.random() < 0.38;
          if (betrayRoll) {
            Save.data.storyMemory.betrayalTriggered = true;
            const stolen = Math.min(State.runCoins, 15);
            State.runCoins = Math.max(0, State.runCoins - stolen);
            if (State.player) {
              spawnEnemy('jumper', State.player.x - 150);
              spawnEnemy('rusher', State.player.x + 150);
            }
            recordCodex('betrayal_event', 'secret', 'واقعة الغدر في المدار',
              `حليف المدار أخلّ بالوعد، سحب ${stolen} عملة، ونصب كميناً في قلب الموجة.`);
            Save.save();
            grantRewardMark('betrayal_blade', 55, 0, 'كمين غدر');
          }
          showDialogueModal(
            betrayRoll ? `BETRAYAL • كمين الغدر` : `LEVEL ${State.stage} • STORY LORE`,
            betrayRoll ? 'كمين الغدر في ساحة القتال' : st.title,
            betrayRoll
              ? `أحد حلفاء المدار خان الوعد وسحب جزءاً من الغنيمة ونصب كميناً خلفك! ${pickMentor('waveUp')}`
              : `${st.lore} — ${pickMentor('waveUp')}`
          );
          return;
        }
      }
      toast(`الموجة ${State.wave} (${State.waveType}) • ${pickMentor('waveUp')}`);
    }
  }
}

function damagePlayer(dmg) {
  const p = State.player;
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
    try { navigator.vibrate(Math.round(Save.data.settings.vibe * 0.4)); } catch (_) {}
  }
  if (p.hp <= 0) finishRun();
}

function stepSimulation(dt) {
  const p = State.player;
  if (!p) return;

  State.time += dt;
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
  State.spawnTimer -= enemyDt;
  const maxActiveEnemies = (State.waveType === 'سرب' ? 9 : 6) + Math.min(6, State.wave);
  if (State.spawnTimer <= 0 && State.enemies.length < maxActiveEnemies) {
    spawnEnemy();
    const baseRate = State.waveType === 'سرب' ? 1.25 : 1.85;
    State.spawnTimer = Math.max(0.55, baseRate - State.wave * 0.08);
  }

  for (let i = 0; i < State.enemies.length; i++) {
    for (let j = i + 1; j < State.enemies.length; j++) {
      const a = State.enemies[i], b = State.enemies[j];
      const dx = b.x - a.x, dy = Math.abs(b.y - a.y);
      const minDist = (a.r + b.r) * 0.72;
      if (dy < 34 && Math.abs(dx) < minDist) {
        const push = (minDist - Math.abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1);
        a.x -= push;
        b.x += push;
      }
    }
  }

  for (const e of State.enemies) {
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.stateTimer += enemyDt;
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const distX = Math.abs(dx);
    const bossPhase2 = e.kind === 'boss' && e.hp <= e.maxHp * 0.5;
    const bossFactor = bossPhase2 ? 1.22 : 1.0;

    if (e.state === 'stagger') {
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 12));
      if (e.stateTimer >= 0.85) {
        e.state = 'chase';
        e.stateTimer = 0;
      }
    } else if (e.state === 'chase') {
      const dir = dx >= 0 ? 1 : -1;
      const spdMult = e.kind === 'shooter' && distX < 180 ? -0.65 : 1;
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
      if (e.stateTimer >= 0.44) {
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
            e.vx = dir * (e.spd * 2.75 * bossFactor);
          } else if (e.bossPattern === 1) {
            e.vy = -640;
            e.vx = dir * (e.spd * 1.45);
            addShockwave(e.x, e.y + e.r, 95, e.color);
          } else {
            for (const spread of [-0.26, -0.08, 0.08, 0.26]) {
              const ang = Math.atan2(p.y - e.y, p.x - e.x) + spread;
              State.projectiles.push({
                x: e.x, y: e.y - 6,
                vx: Math.cos(ang) * 320,
                vy: Math.sin(ang) * 320,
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
        } else if (e.kind === 'brute') {
          e.vx = dir * (e.spd * 2.15);
          addShockwave(e.x, e.y + e.r, 64, '#38bdf8');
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

    if (e.state !== 'stagger' && Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) {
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
          if (pr.explosive) {
            addShockwave(pr.x, pr.y, 75, '#e879f9');
            spawnParticles(pr.x, pr.y, '#e879f9', 12, 220);
            for (const other of [...State.enemies]) {
              if (other !== e && Math.hypot(other.x - pr.x, other.y - pr.y) <= 95) {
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

  $('hpVal').textContent = Math.ceil(p.hp);
  $('maxHpVal').textContent = p.maxHp;
  $('energyVal').textContent = Math.round(p.energy);
  $('hpBar').style.width = `${(p.hp / p.maxHp) * 100}%`;
  $('energyBar').style.width = `${clamp(p.energy, 0, 100)}%`;
  $('xpBar').style.width = `${(State.xp / State.xpNeed) * 100}%`;
  $('waveTag').textContent = `م ${State.stage} • م ${State.wave} (${State.waveType})`;
  $('waveVal').textContent = '';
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

  const trailLen = p.dashTimer > 0 ? 52 : (moving ? 34 : 18) + Math.sin(State.time * 22) * 5;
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
  const dir = State.player && State.player.x < e.x ? -1 : 1;
  const step = Math.sin(State.time * 15 + e.x * 0.02) * 10;
  const bodyCol = e.hitFlash > 0 ? '#ffffff' : e.color;
  const s = e.kind === 'boss' ? 1.35 : (e.kind === 'brute' ? 1.18 : 1);

  ctx.save();
  ctx.translate(e.x, e.y + 4);

  const eShGrad = ctx.createRadialGradient(0, e.r + 3, 2, 0, e.r + 3, e.r * 1.05);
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

  if (e.state === 'stagger') {
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (e.state === 'windup') {
    const ratio = clamp(e.stateTimer / 0.44, 0, 1);
    const isRanged = e.kind === 'shooter' || (e.kind === 'boss' && e.bossPattern === 2);
    if (isRanged && State.player) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244,114,182,0.55)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(State.player.x - e.x, State.player.y - e.y);
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = isRanged ? '#f472b6' : '#fde047';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 16 - ratio * 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = isRanged ? '#f472b6' : '#fde047';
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

    ctx.fillStyle = e.state === 'windup' ? '#fde047' : '#fef08a';
    ctx.beginPath();
    ctx.arc(18 * s, -3 * s, (e.state === 'windup' ? 5.5 : 3.5) * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const legLift = e.kind === 'jumper' && !e.onGround ? -6 : 0;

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

    const armAngle = e.state === 'windup' ? -0.95 : (e.state === 'recover' ? 0.35 : -0.15);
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

  const bw = e.r * 1.9;
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(-bw / 2, -e.r - 22, bw, 4.5);
  ctx.fillStyle = e.kind === 'boss' ? '#facc15' : '#ff4d6d';
  ctx.fillRect(-bw / 2, -e.r - 22, bw * clamp(e.hp / e.maxHp, 0, 1), 4.5);
  ctx.restore();
}

function renderFrame() {
  const isl = getCurrentIsland();
  const bg = ctx.createLinearGradient(0, 0, 0, State.height);
  bg.addColorStop(0, '#040614');
  bg.addColorStop(0.55, '#0c1432');
  bg.addColorStop(1, '#050814');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, State.width, State.height);

  const pulse = 0.08 + Math.sin(State.time * 1.6) * 0.03;
  const neb1 = ctx.createRadialGradient(State.width * 0.25, State.height * 0.28, 12, State.width * 0.25, State.height * 0.28, State.width * 0.48);
  neb1.addColorStop(0, `rgba(56, 248, 255, ${pulse})`);
  neb1.addColorStop(1, 'rgba(56, 248, 255, 0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, State.width, State.height);

  const neb2 = ctx.createRadialGradient(State.width * 0.78, State.height * 0.22, 10, State.width * 0.78, State.height * 0.22, State.width * 0.44);
  neb2.addColorStop(0, `rgba(192, 132, 252, ${pulse})`);
  neb2.addColorStop(1, 'rgba(192, 132, 252, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, State.width, State.height);

  const driftX = State.running ? State.camX : State.time * 24;
  const driftY = State.running ? State.camY : Math.sin(State.time * 0.7) * 14;
  for (const layer of State.stars) {
    for (const s of layer) {
      const sx = (((s.x * State.width * 1.6 - driftX * s.sp) % State.width) + State.width) % State.width;
      const sy = (((s.y * State.height * 1.4 - driftY * s.sp) % State.height) + State.height) % State.height;
      const twinkle = s.a * (0.75 + 0.25 * Math.sin(State.time * 4 + s.x * 40));
      ctx.fillStyle = `rgba(185,235,255,${twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (isl.weather === 'storm') {
    ctx.strokeStyle = 'rgba(192,132,252,0.16)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 14; i++) {
      const rx = ((i * 97 + State.time * 320) % (State.width + 80)) - 40;
      const ry = ((i * 61 + State.time * 520) % (State.height + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 26);
      ctx.stroke();
    }
  } else if (isl.weather === 'abyss') {
    ctx.fillStyle = 'rgba(255,92,244,0.16)';
    for (let i = 0; i < 12; i++) {
      const px = ((i * 113 + Math.sin(State.time + i) * 30) % State.width + State.width) % State.width;
      const py = State.height - (((i * 79 + State.time * 48) % State.height));
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  const shX = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  const shY = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  ctx.scale(State.zoom, State.zoom);
  ctx.translate(-State.camX + shX, -State.camY + shY);

  for (let gx = 180; gx < State.worldW; gx += 380) {
    ctx.fillStyle = 'rgba(24, 40, 82, 0.42)';
    ctx.fillRect(gx, State.worldH - 260, 28, 180);
    ctx.fillStyle = (isl.accent || '#38f8ff') + '26';
    ctx.fillRect(gx + 11, State.worldH - 245, 6, 150);
    ctx.fillStyle = 'rgba(30, 48, 96, 0.52)';
    ctx.fillRect(gx - 32, State.worldH - 260, 92, 14);
  }

  for (const pl of State.platforms) {
    ctx.fillStyle = pl.main ? '#111d3c' : (isl.platFill || '#182852');
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    if (pl.main) {
      ctx.fillStyle = 'rgba(56, 248, 255, 0.08)';
      for (let rx = pl.x + 24; rx < pl.x + pl.w - 24; rx += 64) {
        ctx.fillRect(rx, pl.y + 14, 34, 6);
      }
    } else {
      ctx.fillStyle = 'rgba(56, 248, 255, 0.16)';
      for (let px = pl.x + 18; px < pl.x + pl.w - 18; px += 46) {
        ctx.fillRect(px, pl.y + 7, 14, 4);
      }
    }
    ctx.fillStyle = isl.accent || '#38f8ff';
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

  for (const e of State.enemies) drawEnemy(e);

  if (State.player) {
    drawVanguard(State.player);
    const arc = State.player.slashArc;
    if (arc) {
      ctx.save();
      const alpha = clamp(arc.life / 0.12, 0, 1) * 0.55;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#38f8ff';
      ctx.lineWidth = 3;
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
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 8 * alpha;
    ctx.beginPath();
    ctx.moveTo(bm.x1, bm.y1);
    ctx.lineTo(bm.x2, bm.y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 * alpha;
    ctx.beginPath();
    ctx.moveTo(bm.x1, bm.y1);
    ctx.lineTo(bm.x2, bm.y2);
    ctx.stroke();
  }

  for (const bl of State.bolts) {
    const alpha = clamp(bl.life / bl.maxLife, 0, 1);
    const segs = 5;
    ctx.globalAlpha = alpha * 0.5;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(bl.x1, bl.y1);
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      ctx.lineTo(lerp(bl.x1, bl.x2, t) + rand(-14, 14), lerp(bl.y1, bl.y2, t) + rand(-14, 14));
    }
    ctx.lineTo(bl.x2, bl.y2);
    ctx.stroke();

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.6;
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

// ===== CONTROLS LAYOUT EDITOR =====
function selectEditorCtrl(key) {
  State.selectedCtrl = key;
  document.querySelectorAll('[data-ctrl]').forEach(el => {
    el.classList.toggle('ctrl-selected', el.dataset.ctrl === key);
  });
  const cfg = Save.data.ctrlLayout[key] || DEFAULT_CTRL_LAYOUT[key];
  const pct = Math.round((cfg.scale || 1) * 100);
  $('selectedCtrlLabel').textContent = `المحدد: ${cfg.label}`;
  $('rngCtrlScale').value = pct;
  $('ctrlScaleVal').textContent = `${pct}%`;
}

function enterControlsEditor(returnOverlay = 'screenSettings') {
  State.editingControls = true;
  State.returnOverlayAfterEdit = returnOverlay;
  showOverlay(null);
  document.body.classList.add('editing-layout');
  $('touchControls').classList.remove('hidden');
  $('abilitiesBar').classList.remove('hidden');
  $('layoutEditorBar').classList.remove('hidden');
  $('abilitiesBar').dataset.ctrl = 'abilities';
  applyControlLayout();
  selectEditorCtrl(State.selectedCtrl || 'jump');
}

function exitControlsEditor(saveChanges = true) {
  State.editingControls = false;
  document.body.classList.remove('editing-layout');
  $('layoutEditorBar').classList.add('hidden');
  document.querySelectorAll('[data-ctrl]').forEach(el => el.classList.remove('ctrl-selected'));
  if (saveChanges) {
    Save.save();
    toast('تم حفظ أماكن وحجم أزرار التحكم ✓');
  }
  if (!State.running) {
    $('touchControls').classList.add('hidden');
    $('abilitiesBar').classList.add('hidden');
  }
  showOverlay(State.returnOverlayAfterEdit);
}

let dragCtrlKey = null;
let dragPointerId = null;

function wireDraggableControl(key) {
  const el = getCtrlElement(key);
  if (!el) return;
  el.addEventListener('pointerdown', e => {
    if (!State.editingControls) return;
    e.preventDefault();
    e.stopPropagation();
    dragCtrlKey = key;
    dragPointerId = e.pointerId;
    el.setPointerCapture(e.pointerId);
    selectEditorCtrl(key);
  });
  el.addEventListener('pointermove', e => {
    if (!State.editingControls || dragCtrlKey !== key || e.pointerId !== dragPointerId) return;
    e.preventDefault();
    const w = Math.max(300, window.innerWidth);
    const h = Math.max(300, window.innerHeight);
    Save.data.ctrlLayout[key].x = clamp(e.clientX / w, 0.06, 0.94);
    Save.data.ctrlLayout[key].y = clamp(e.clientY / h, 0.14, 0.95);
    applyControlLayout();
  });
  const endDrag = e => {
    if (dragCtrlKey === key && e.pointerId === dragPointerId) {
      dragCtrlKey = null;
      dragPointerId = null;
    }
  };
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);
}

for (const k of Object.keys(DEFAULT_CTRL_LAYOUT)) {
  wireDraggableControl(k);
}

$('rngCtrlScale').oninput = e => {
  if (!State.editingControls) return;
  const pct = +e.target.value;
  $('ctrlScaleVal').textContent = `${pct}%`;
  Save.data.ctrlLayout[State.selectedCtrl].scale = pct / 100;
  applyControlLayout();
};

$('btnResetLayout').onclick = () => {
  Save.data.ctrlLayout = cloneLayout(DEFAULT_CTRL_LAYOUT);
  applyControlLayout();
  selectEditorCtrl(State.selectedCtrl);
  toast('تمت إعادة التخطيط الافتراضي');
};

$('btnSaveLayout').onclick = () => exitControlsEditor(true);

// ===== SCREENS & UI =====
function showOverlay(id) {
  document.querySelectorAll('.overlay').forEach(s => s.classList.add('hidden'));
  if (id) $(id).classList.remove('hidden');
}

function applyLanguageToUI() {
  const u = loc(LANG_UI);
  document.documentElement.dir = u.dir;
  document.documentElement.lang = u.lang;

  $('lblHp').textContent = u.hpLbl;
  $('lblEn').textContent = u.enLbl;
  $('lblLv').textContent = u.lvLbl;
  $('lblCombo').textContent = u.comboLbl;

  $('btnOpenIslands').textContent = u.islandsBtn;
  $('btnOpenShop').textContent = u.shopBtn;
  $('btnOpenChars').textContent = u.charsBtn;
  $('btnOpenAchiev').textContent = u.achievBtn;
  $('btnOpenStats').textContent = u.statsBtn;
  $('btnOpenSettings').textContent = u.settingsBtn;

  $('titleIslands').textContent = u.islandsTitle;
  $('islandMentorNote').textContent = u.islandsLead;
  $('titleShop').textContent = u.shopTitle;
  $('titleChars').textContent = u.charsTitle;
  $('titleAchiev').textContent = u.achievTitle;
  $('titleStats').textContent = u.statsTitle;
  $('titleSettings').textContent = u.settingsTitle;
  $('lblLang').textContent = u.langLbl;
  $('lblMusic').textContent = u.musicLbl;
  $('lblSfx').textContent = u.sfxLbl;
  $('lblVibe').textContent = u.vibeLbl;

  $('titleLevelup').textContent = u.levelupTitle;
  $('leadLevelup').textContent = u.levelupLead;
  $('titlePause').textContent = u.pauseTitle;
  $('btnResume').textContent = u.resumeBtn;
  $('btnRestartPause').textContent = u.restartBtn;
  $('btnExitToMenu').textContent = u.exitBtn;

  $('titleOver').textContent = u.overTitle;
  $('btnRetryGame').textContent = u.retryBtn;
  $('btnOverIslands').textContent = u.overIslandsBtn;
  $('btnOverMenu').textContent = u.overMenuBtn;
  $('btnDlgContinue').textContent = u.dlgContinue;

  $('lblOvScore').textContent = u.ovScoreLbl;
  $('lblOvWave').textContent = u.ovWaveLbl;
  $('lblOvKills').textContent = u.ovKillsLbl;
  $('lblOvGain').textContent = u.ovGainLbl;

  document.querySelectorAll('.back-btn').forEach(b => { b.textContent = u.backBtn; });
}

function refreshMenu() {
  applyLanguageToUI();
  const isl = getCurrentIsland();
  const stg = Save.data.currentStage || 1;
  const pName = Save.data.profile.name || 'طليعة';
  const pAge = Save.data.profile.age || 'prime';
  $('playerIdentityBadge').textContent = `${pName} • ${pAge.toUpperCase()} • LV ${stg}`;
  $('menuCoins').textContent = Save.data.coins;
  $('menuGems').textContent = Save.data.gems;
  $('menuBest').textContent = Save.data.bestScore;
  $('mentorBanner').textContent = `${isl.name} — ${pickMentor('intro')}`;
  $('btnStartPlay').textContent = loc(LANG_UI).continueStage(stg);
}

function renderIslandsScreen() {
  applyLanguageToUI();
  const isl = getCurrentIsland();
  const st = getCurrentStory();
  $('islandMentorNote').textContent = `${isl.name} • ${isl.inhabitants}`;

  const iGrid = $('islandsGrid');
  iGrid.innerHTML = '';
  for (const item of ISLANDS) {
    const sel = item.id === isl.id;
    const div = document.createElement('div');
    div.className = 'card' + (sel ? ' equipped' : '');
    div.innerHTML = `<div class="nm">${item.name}</div><span class="meta-pill">${item.tier}</span><div class="ds">${item.inhabitants}</div><div class="pr">${sel ? 'الجزيرة الحالية' : 'اختيار الجزيرة'}</div>`;
    div.onclick = () => {
      Save.data.currentIsland = item.id;
      Save.data.currentStory = item.stories[0].id;
      Save.save();
      renderIslandsScreen();
    };
    iGrid.appendChild(div);
  }

  const sGrid = $('storiesGrid');
  sGrid.innerHTML = '';
  for (const sItem of isl.stories) {
    const sel = sItem.id === st.id;
    const div = document.createElement('div');
    div.className = 'card' + (sel ? ' owned' : '');
    div.innerHTML = `<div class="nm">${sItem.title}</div><span class="meta-pill">3 مستويات • حوار وخيارات</span><div class="ds">${sItem.lore}</div><div class="pr">${sel ? 'افتح الحوار والسر' : 'اختيار القصة'}</div>`;
    div.onclick = () => {
      Save.data.currentStory = sItem.id;
      Save.save();
      renderIslandsScreen();
      openStoryOrSecretDialogue(isl, sItem);
    };
    sGrid.appendChild(div);
  }

  const lGrid = $('levelsGrid');
  lGrid.innerHTML = '';
  for (let lv = 1; lv <= 9; lv++) {
    const unlocked = lv <= Math.max(1, Save.data.highestStage || 1);
    const active = lv === (Save.data.currentStage || 1);
    const storyIdx = Math.floor((lv - 1) / 3) + 1;
    const subLv = ((lv - 1) % 3) + 1;
    const div = document.createElement('div');
    div.className = 'card' + (active ? ' equipped' : unlocked ? ' owned' : '');
    div.innerHTML = `<div class="nm">المستوى ${lv}</div><span class="meta-pill">قصة ${storyIdx} • مرحلة ${subLv}/3</span><div class="ds">${unlocked ? 'نقطة عبور محفوظة بدون إعادة من الصفر' : 'افتحه بالتقدم أو ابدأ الآن'}</div><div class="pr">${unlocked ? 'دخول المستوى' : 'دخول مباشر'}</div>`;
    div.onclick = () => {
      Save.data.currentStage = lv;
      Save.data.highestStage = Math.max(Save.data.highestStage || 1, lv);
      Save.save();
      startRun(lv);
    };
    lGrid.appendChild(div);
  }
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

function startRun(overrideStage = null) {
  Sound.ensure();
  applyLanguageToUI();
  hydrateAbilityIcons();
  buildPlatforms();
  applyControlLayout();

  const chosenStage = overrideStage || Save.data.currentStage || 1;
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

  showOverlay(null);
  $('activeSynergyPill').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('pauseBtn').classList.remove('hidden');
  $('abilitiesBar').classList.remove('hidden');
  $('touchControls').classList.remove('hidden');
  toast(pickMentor('intro'));
  Sound.startMusic();
}

function finishRun() {
  State.running = false;
  State.paused = false;
  Sound.stopMusic();
  Sound.gameover();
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

  $('hud').classList.add('hidden');
  $('pauseBtn').classList.add('hidden');
  $('abilitiesBar').classList.add('hidden');
  $('touchControls').classList.add('hidden');
  $('overMentorLine').textContent = pickMentor('gameOver');
  $('ovScore').textContent = State.score;
  $('ovWave').textContent = `م ${State.stage} / موجة ${State.wave}`;
  $('ovKills').textContent = State.kills;
  $('ovGain').textContent = `🪙 +${State.runCoins} • 💎 +${State.runGems}`;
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
    div.innerHTML = `<div class="art-box">${artSvg(c.art)}</div><div class="nm">${c.name}</div><span class="meta-pill">${c.tag}</span><div class="ds">${c.desc}</div>`;
    div.onclick = () => {
      if (State.player) {
        c.apply(State.player);
        evaluateCompoundSynergy(State.player);
      }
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
      div.innerHTML = `<div class="art-box">${artSvg(u.art)}</div><div class="nm">${u.name}</div><span class="meta-pill">مستوى ${lvl}/${u.max}</span><div class="ds">${u.desc}</div><div class="pr">${maxed ? 'مكتمل' : `🪙 ${cost}`}</div>`;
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
      div.innerHTML = `<div class="art-box">${artSvg(w.art)}</div><div class="nm">${w.name}</div><span class="meta-pill">سرعة ${w.speed}</span><div class="ds">${w.desc}</div><div class="pr">${eq ? 'مجهّز' : owned ? 'تجهيز' : `🪙 ${w.price} • 💎 ${w.gems}`}</div>`;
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
      div.innerHTML = `<div class="art-box">${artSvg(ab.art)}</div><div class="nm">${ab.name}</div><span class="meta-pill">تبريد ${ab.cd}ث</span><div class="ds">${ab.desc}</div><div class="pr">${has ? 'مفتوحة' : `🪙 ${ab.price}`}</div>`;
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
    div.innerHTML = `<div class="art-box">${artSvg(c.art)}</div><div class="nm">${c.name}</div><span class="meta-pill">❤ ${c.hp} • ⚔ ${c.dmg}</span><div class="ds">${c.desc}</div><div class="pr">${sel ? 'مختارة' : 'اختيار'}</div>`;
    div.onclick = () => {
      Save.data.char = c.id;
      Save.save();
      toast(`تم اختيار ${c.name}`);
      renderChars();
    };
    grid.appendChild(div);
  }
}

let currentCodexFilter = 'all';
function renderAchiev() {
  const mBar = $('marksBar');
  mBar.innerHTML = '';
  for (const [key, mk] of Object.entries(REWARD_MARKS)) {
    const on = !!Save.data.marks[key];
    const chip = document.createElement('div');
    chip.className = 'mark-chip' + (on ? ' active' : '');
    chip.textContent = `${mk.icon} ${mk.name} (${on ? 'مفتوحة' : 'مغلقة'})`;
    mBar.appendChild(chip);
  }

  const cBox = $('codexBox');
  const allEntries = Object.values(Save.data.codex || {});
  const filtered = currentCodexFilter === 'all'
    ? allEntries
    : allEntries.filter(e => (e.cat || 'island') === currentCodexFilter);

  if (filtered.length === 0) {
    cBox.innerHTML = `<div class="codex-entry"><strong>أرشيف السكان والقصص والأعداء</strong><span>افتح القصص من مود الجزر أو اهزم فئات الأعداء لتسجيل قصصهم هنا تلقائياً.</span></div>`;
  } else {
    cBox.innerHTML = filtered.slice(-8).reverse().map(e =>
      `<div class="codex-entry"><strong>${e.title}</strong><span>${e.body}</span></div>`
    ).join('');
  }

  const grid = $('achievGrid');
  grid.innerHTML = '';
  for (const a of ACHIEVEMENTS) {
    const done = !!Save.data.achievements[a.id];
    const div = document.createElement('div');
    div.className = 'card' + (done ? ' owned' : '');
    div.innerHTML = `<div class="art-box">${artSvg(done ? 'parry' : 'shield')}</div><div class="nm">${a.name}</div><span class="meta-pill">${done ? 'مكتمل (+120 🪙)' : 'قيد التقدم'}</span><div class="ds">${a.desc}</div><div class="pr">${done ? 'مفتوح' : 'مغلق'}</div>`;
    grid.appendChild(div);
  }
}

function renderStats() {
  const d = Save.data;
  const marksCount = Object.values(d.marks || {}).filter(Boolean).length;
  const codexCount = Object.keys(d.codex || {}).length;
  const rows = [
    ['اسم الطليعة', d.profile.name || 'طليعة'],
    ['فئة العمر', d.profile.age || 'prime'],
    ['العلامات الخاصة', `${marksCount} / ${Object.keys(REWARD_MARKS).length}`],
    ['مدخلات الأرشيف', `${codexCount} سجل`],
    ['حالة الغدر بالسجل', d.storyMemory.betrayalExposed ? 'مكشوف' : (d.storyMemory.betrayalTriggered ? 'وقع الغدر' : 'هادئ')],
    ['أعلى مستوى مفتوح', d.highestStage || 1],
    ['المستوى الحالي', d.currentStage || 1],
    ['أعلى نتيجة', d.bestScore],
    ['أعلى موجة', d.bestWave],
    ['إجمالي القتلات', d.totalKills],
    ['إجمالي الصد', d.totalParries],
    ['عدد الجولات', d.totalGames]
  ];
  $('statsBox').innerHTML = rows.map(([k, v]) => `<div class="stat-item"><span>${k}</span><strong>${v}</strong></div>`).join('');
}

// ===== ONBOARDING & CONTROLS WIRING =====
$('btnConfirmIdentity').onclick = () => {
  const rawName = ($('inpPlayerName').value || '').trim();
  Save.data.profile.name = rawName || 'طليعة';
  Save.data.profile.age = $('selPlayerAge').value || 'prime';
  Save.data.settings.lang = $('selObLang').value || 'SOUTH_IRAQI';
  Save.data.onboarded = true;
  Save.save();
  refreshMenu();
  showOverlay('screenMenu');
  toast(getAgeBanter(Save.data.profile.name, Save.data.profile.age));
};

$('btnEditIdentity').onclick = () => {
  $('inpPlayerName').value = Save.data.profile.name || '';
  $('selPlayerAge').value = Save.data.profile.age || 'prime';
  $('selObLang').value = Save.data.settings.lang || 'SOUTH_IRAQI';
  showOverlay('screenOnboarding');
};

$('btnOpenControlsEditor').onclick = () => enterControlsEditor('screenSettings');
$('btnPauseEditControls').onclick = () => enterControlsEditor('screenPause');

$('btnStartPlay').onclick = () => startRun(Save.data.currentStage || 1);
$('btnOpenIslands').onclick = () => { renderIslandsScreen(); showOverlay('screenIslands'); };
$('btnOpenShop').onclick = () => { renderShop(); showOverlay('screenShop'); };
$('btnOpenChars').onclick = () => { renderChars(); showOverlay('screenChars'); };
$('btnOpenAchiev').onclick = () => { evaluateAchievements(); renderAchiev(); showOverlay('screenAchiev'); };
$('btnOpenStats').onclick = () => { renderStats(); showOverlay('screenStats'); };
$('btnOpenSettings').onclick = () => {
  applyLanguageToUI();
  $('selLang').value = Save.data.settings.lang || 'SOUTH_IRAQI';
  $('rngMusic').value = Save.data.settings.music;
  $('rngSfx').value = Save.data.settings.sfx;
  $('rngVibe').value = Save.data.settings.vibe;
  showOverlay('screenSettings');
};

$('selLang').onchange = e => {
  Save.data.settings.lang = e.target.value;
  Save.save();
  applyLanguageToUI();
  toast('تم ضبط لغة اللعبة');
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

document.querySelectorAll('.tab[data-codex]').forEach(t => {
  t.onclick = () => {
    document.querySelectorAll('.tab[data-codex]').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    currentCodexFilter = t.dataset.codex;
    renderAchiev();
  };
});

$('pauseBtn').onclick = () => {
  if (!State.running || State.editingControls) return;
  State.paused = !State.paused;
  showOverlay(State.paused ? 'screenPause' : null);
};
$('btnResume').onclick = () => { State.paused = false; showOverlay(null); };
$('btnRestartPause').onclick = () => { showOverlay(null); startRun(State.stage); };
$('btnExitToMenu').onclick = () => {
  State.running = false;
  State.paused = false;
  Sound.stopMusic();
  $('hud').classList.add('hidden');
  $('pauseBtn').classList.add('hidden');
  $('abilitiesBar').classList.add('hidden');
  $('touchControls').classList.add('hidden');
  refreshMenu();
  showOverlay('screenMenu');
};

$('btnRetryGame').onclick = () => startRun(Save.data.currentStage || 1);
$('btnOverIslands').onclick = () => { renderIslandsScreen(); showOverlay('screenIslands'); };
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
        Save.data = { ...DEFAULT_SAVE, ...JSON.parse(r.result), ctrlLayout: cloneLayout(JSON.parse(r.result).ctrlLayout) };
        Save.save();
        applyLanguageToUI();
        applyControlLayout();
        toast('تم استيراد الحفظ');
      } catch (_) { toast('ملف غير صالح'); }
    };
    r.readAsText(f);
  };
  inp.click();
};
$('btnResetSave').onclick = () => { if (confirm('تصفير كل التقدم؟')) Save.reset(); };

$('btnAtk').addEventListener('pointerdown', e => { if (State.editingControls) return; e.preventDefault(); triggerAttack(); });
$('btnJump').addEventListener('pointerdown', e => { if (State.editingControls) return; e.preventDefault(); triggerJump(); });
$('btnDashParry').addEventListener('pointerdown', e => { if (State.editingControls) return; e.preventDefault(); triggerDashOrParry(); });

for (const ab of ABILITY_META) {
  const el = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
  if (el) el.addEventListener('pointerdown', e => { if (State.editingControls) return; e.preventDefault(); useAbility(ab.id); });
}

const stickZone = $('stickZone');
const stickKnob = $('stickKnob');
let stickPointerId = null;

stickZone.addEventListener('pointerdown', e => {
  if (State.editingControls) return;
  e.preventDefault();
  stickPointerId = e.pointerId;
  stickZone.setPointerCapture(e.pointerId);
  updateStick(e.clientX, e.clientY);
});
stickZone.addEventListener('pointermove', e => {
  if (State.editingControls || e.pointerId !== stickPointerId) return;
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
applyControlLayout();
if (Save.data.onboarded) {
  refreshMenu();
  showOverlay('screenMenu');
} else {
  $('inpPlayerName').value = Save.data.profile.name === 'طليعة' ? '' : (Save.data.profile.name || '');
  $('selPlayerAge').value = Save.data.profile.age || 'prime';
  $('selObLang').value = Save.data.settings.lang || 'SOUTH_IRAQI';
  showOverlay('screenOnboarding');
}
})();
