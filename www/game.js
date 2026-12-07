(() => {
'use strict';

const $ = id => document.getElementById(id);
const canvas = $('gameCanvas');
const ctx = canvas.getContext('2d');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

function toast(msg) {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._tm);
  toast._tm = setTimeout(() => t.classList.remove('show'), 2200);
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

const DEFAULT_SAVE = {
  onboarded: false,
  profile: { name: 'طليعة', age: 'prime' },
  coins: 120,
  gems: 2,
  bestScore: 0,
  bestWave: 1,
  highestStage: 1,
  currentStage: 1,
  totalKills: 0,
  totalParries: 0,
  totalGames: 0,
  char: 'vanguard',
  weapon: 'blaster',
  ownedWeapons: ['blaster'],
  upgrades: { hp: 0, dmg: 0, spd: 0, parry: 0 },
  settings: { lang: 'SOUTH_IRAQI', music: 45, sfx: 75, vibe: 45 }
};

const Save = {
  data: JSON.parse(JSON.stringify(DEFAULT_SAVE)),
  load() {
    try {
      const raw = localStorage.getItem('nebula_vanguard_save_v6');
      if (raw) {
        const p = JSON.parse(raw);
        this.data = {
          ...DEFAULT_SAVE,
          ...p,
          profile: { ...DEFAULT_SAVE.profile, ...(p.profile || {}) },
          upgrades: { ...DEFAULT_SAVE.upgrades, ...(p.upgrades || {}) },
          settings: { ...DEFAULT_SAVE.settings, ...(p.settings || {}) }
        };
      }
    } catch (_) {}
  },
  save() {
    try { localStorage.setItem('nebula_vanguard_save_v6', JSON.stringify(this.data)); } catch (_) {}
  },
  reset() {
    try { localStorage.removeItem('nebula_vanguard_save_v6'); } catch (_) {}
    Save.data = JSON.parse(JSON.stringify(DEFAULT_SAVE));
    refreshMenu();
    showOverlay('screenOnboarding');
    toast('تم التصفير');
  }
};
Save.load();

const ISLANDS = [
  { id: 'dawn_isle', name: 'جزيرة الفجر', desc: 'مدار البداية وسكان الضوء الأول' },
  { id: 'rift_isle', name: 'جزيرة الصدع', desc: 'عواصف النبض والاختبارات السريعة' },
  { id: 'core_isle', name: 'جزيرة النواة', desc: 'قلب السديم ومواجهات الطليعة' }
];

const SHOP_ITEMS = {
  upgrades: [
    { id: 'hp', name: 'درع الدم', desc: '+20 صحة قصوى', price: 60 },
    { id: 'dmg', name: 'شحنة الهجوم', desc: '+15% ضرر', price: 70 },
    { id: 'spd', name: 'اندفاع المحرك', desc: '+10% سرعة حركة', price: 55 },
    { id: 'parry', name: 'انعكاس الصد', desc: '+15% كفاءة صد', price: 65 }
  ],
  weapons: [
    { id: 'blaster', name: 'قاذف النبض', desc: 'سلاح الطليعة الأساسي', price: 0 },
    { id: 'plasma', name: 'شعاع البلازما', desc: 'إطلاق سريع عالي الدقة', price: 120 },
    { id: 'nova', name: 'قوس النوفا', desc: 'موجة طاقة واسعة', price: 200 }
  ],
  abilities: [
    { id: 'ab_bomb', name: 'قنبلة نبضية', desc: 'تنظيف المحيط', price: 50 },
    { id: 'ab_shield', name: 'درع طاقة', desc: 'حماية مؤقتة', price: 50 },
    { id: 'ab_slow', name: 'إبطاء الزمن', desc: 'تهدئة الأعداء', price: 50 },
    { id: 'ab_bolt', name: 'صاعقة سلسلة', desc: 'تفريغ كهربائي', price: 50 }
  ]
};

const CHARS = [
  { id: 'vanguard', name: 'طليعة السديم', role: 'متوازن وسريع' },
  { id: 'warden', name: 'حارس المدار', role: 'دفاع عالي وتحمل' },
  { id: 'striker', name: 'مهاجم الشفق', role: 'هجوم خاطف وكومبو' }
];

let gameState = {
  playing: false,
  paused: false,
  stage: 1,
  score: 0,
  kills: 0,
  hp: 110,
  maxHp: 110,
  energy: 100,
  xp: 0,
  lv: 1,
  combo: 1,
  px: 0,
  py: 0,
  vx: 0,
  vy: 0,
  enemies: [],
  bullets: [],
  spawnTimer: 0
};

function getBanter(name, age) {
  const n = (name || 'طليعة').trim();
  if (age === 'young') return `ها ${n} يا صغيّر؟ خلّ نشوف همتك بالموجة!`;
  if (age === 'elder') return `هلا عمي ${n}، خلك صاحي وصدّ بوقته!`;
  return `يا هلا بيك ${n}! استعد للموجة وخلك جاهز.`;
}

function refreshMenu() {
  const stg = Save.data.currentStage || 1;
  const n = Save.data.profile.name || 'طليعة';
  const a = Save.data.profile.age || 'prime';
  if ($('playerIdentityBadge')) $('playerIdentityBadge').textContent = `${n} • ${a.toUpperCase()} • LV ${stg}`;
  if ($('menuCoins')) $('menuCoins').textContent = Save.data.coins;
  if ($('menuGems')) $('menuGems').textContent = Save.data.gems;
  if ($('menuBest')) $('menuBest').textContent = Save.data.bestScore;
  if ($('mentorBanner')) $('mentorBanner').textContent = getBanter(n, a);
  if ($('btnStartPlay')) $('btnStartPlay').textContent = stg > 1 ? `▶ أكمل المستوى ${stg}` : '▶ ابدأ الجولة';
  if ($('selLang')) $('selLang').value = Save.data.settings.lang || 'SOUTH_IRAQI';
  if ($('rngMusic')) $('rngMusic').value = Save.data.settings.music ?? 45;
  if ($('rngSfx')) $('rngSfx').value = Save.data.settings.sfx ?? 75;
  if ($('rngVibe')) $('rngVibe').value = Save.data.settings.vibe ?? 45;
}

function setHudActive(active) {
  ['hud', 'pauseBtn', 'abilitiesBar', 'touchControls'].forEach(id => {
    if (!$(id)) return;
    if (active) $(id).classList.remove('hidden');
    else $(id).classList.add('hidden');
  });
}

function startRun(stageNum) {
  Save.data.currentStage = stageNum || Save.data.currentStage || 1;
  Save.data.totalGames = (Save.data.totalGames || 0) + 1;
  Save.save();

  const maxHp = 110 + (Save.data.upgrades.hp || 0) * 20;
  gameState = {
    playing: true,
    paused: false,
    stage: Save.data.currentStage,
    score: 0,
    kills: 0,
    hp: maxHp,
    maxHp,
    energy: 100,
    xp: 0,
    lv: 1,
    combo: 1,
    px: canvas.width * 0.5,
    py: canvas.height * 0.65,
    vx: 0,
    vy: 0,
    enemies: [],
    bullets: [],
    spawnTimer: 0.4
  };
  showOverlay(null);
  setHudActive(true);
  updateHud();
  toast(`بدء المستوى ${gameState.stage}`);
}

function finishRun() {
  gameState.playing = false;
  setHudActive(false);
  const gain = Math.max(10, Math.floor(gameState.score / 10) + gameState.kills * 5);
  Save.data.coins += gain;
  Save.data.totalKills += gameState.kills;
  if (gameState.score > Save.data.bestScore) Save.data.bestScore = gameState.score;
  if (gameState.stage > Save.data.bestWave) Save.data.bestWave = gameState.stage;
  Save.save();

  if ($('ovScore')) $('ovScore').textContent = gameState.score;
  if ($('ovWave')) $('ovWave').textContent = gameState.stage;
  if ($('ovKills')) $('ovKills').textContent = gameState.kills;
  if ($('ovGain')) $('ovGain').textContent = `+${gain} 🪙`;
  showOverlay('screenOver');
}

function updateHud() {
  if ($('hpVal')) $('hpVal').textContent = Math.max(0, Math.ceil(gameState.hp));
  if ($('maxHpVal')) $('maxHpVal').textContent = gameState.maxHp;
  if ($('hpBar')) $('hpBar').style.width = `${clamp((gameState.hp / gameState.maxHp) * 100, 0, 100)}%`;
  if ($('energyVal')) $('energyVal').textContent = Math.floor(gameState.energy);
  if ($('energyBar')) $('energyBar').style.width = `${clamp(gameState.energy, 0, 100)}%`;
  if ($('lvVal')) $('lvVal').textContent = gameState.lv;
  if ($('xpBar')) $('xpBar').style.width = `${clamp(gameState.xp, 0, 100)}%`;
  if ($('waveVal')) $('waveVal').textContent = gameState.stage;
  if ($('comboVal')) $('comboVal').textContent = `x${gameState.combo}`;
  if ($('scoreVal')) $('scoreVal').textContent = gameState.score;
  if ($('coinVal')) $('coinVal').textContent = Save.data.coins;
  if ($('gemVal')) $('gemVal').textContent = Save.data.gems;
}

function renderIslands() {
  const ig = $('islandsGrid');
  const lg = $('levelsGrid');
  if (ig) {
    ig.innerHTML = '';
    ISLANDS.forEach(isl => {
      const card = document.createElement('div');
      card.className = 'card owned';
      card.innerHTML = `<div class="nm">${isl.name}</div><div class="ds">${isl.desc}</div>`;
      card.onclick = () => toast(`${isl.name} — اختر مستوى للبدء`);
      ig.appendChild(card);
    });
  }
  if (lg) {
    lg.innerHTML = '';
    for (let i = 1; i <= 9; i++) {
      const card = document.createElement('div');
      card.className = 'card' + (i <= Save.data.highestStage ? ' owned' : '');
      card.innerHTML = `<div class="nm">المستوى ${i}</div><div class="pr">ابدأ ▶</div>`;
      card.onclick = () => startRun(i);
      lg.appendChild(card);
    }
  }
}

function renderShop(tab = 'upgrades') {
  const grid = $('shopGrid');
  if ($('shopCoins')) $('shopCoins').textContent = Save.data.coins;
  if ($('shopGems')) $('shopGems').textContent = Save.data.gems;
  document.querySelectorAll('#screenShop .tab').forEach(t => {
    t.classList.toggle('active', t.dataset.shop === tab);
  });
  if (!grid) return;
  grid.innerHTML = '';
  const list = SHOP_ITEMS[tab] || SHOP_ITEMS.upgrades;
  list.forEach(item => {
    const isEq = tab === 'weapons' && Save.data.weapon === item.id;
    const isOwn = tab === 'weapons' && (Save.data.ownedWeapons || []).includes(item.id);
    const card = document.createElement('div');
    card.className = 'card' + (isEq ? ' equipped' : isOwn ? ' owned' : '');
    const priceTxt = isEq ? 'مفعّل' : isOwn ? 'تفعيل' : `🪙 ${item.price}`;
    card.innerHTML = `<div class="nm">${item.name}</div><div class="ds">${item.desc}</div><div class="pr">${priceTxt}</div>`;
    card.onclick = () => {
      if (tab === 'weapons') {
        if (isOwn) {
          Save.data.weapon = item.id;
          Save.save();
          toast(`تم تفعيل ${item.name}`);
          renderShop(tab);
          return;
        }
        if (Save.data.coins < item.price) { toast('العملات غير كافية'); return; }
        Save.data.coins -= item.price;
        Save.data.ownedWeapons.push(item.id);
        Save.data.weapon = item.id;
        Save.save();
        toast(`تم شراء وتفعيل ${item.name}`);
        renderShop(tab);
        return;
      }
      if (Save.data.coins < item.price) { toast('العملات غير كافية'); return; }
      Save.data.coins -= item.price;
      if (tab === 'upgrades' && Save.data.upgrades[item.id] !== undefined) {
        Save.data.upgrades[item.id] += 1;
      }
      Save.save();
      toast(`تمت ترقية ${item.name}`);
      renderShop(tab);
    };
    grid.appendChild(card);
  });
}

function renderChars() {
  const grid = $('charsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  CHARS.forEach(ch => {
    const eq = Save.data.char === ch.id;
    const card = document.createElement('div');
    card.className = 'card owned' + (eq ? ' equipped' : '');
    card.innerHTML = `<div class="nm">${ch.name}</div><div class="ds">${ch.role}</div><div class="pr">${eq ? 'مختار' : 'اختيار'}</div>`;
    card.onclick = () => {
      Save.data.char = ch.id;
      Save.save();
      toast(`تم اختيار ${ch.name}`);
      renderChars();
    };
    grid.appendChild(card);
  });
}

function renderAchiev() {
  const mb = $('marksBar');
  const ag = $('achievGrid');
  if (mb) {
    mb.innerHTML = `
      <span class="mark-chip active">أعلى نتيجة: ${Save.data.bestScore}</span>
      <span class="mark-chip active">أعلى مستوى: ${Save.data.bestWave}</span>
      <span class="mark-chip active">إجمالي القتلات: ${Save.data.totalKills}</span>
    `;
  }
  if (ag) {
    ag.innerHTML = `
      <div class="card owned"><div class="nm">بداية الطليعة</div><div class="ds">أكمل تأسيس الهوية ودخل المدار</div><div class="pr">مفتوح ✓</div></div>
      <div class="card ${Save.data.totalKills >= 10 ? 'owned' : ''}"><div class="nm">صياد الموجات</div><div class="ds">اهزم 10 أعداء</div><div class="pr">${Save.data.totalKills}/10</div></div>
    `;
  }
}

function renderStats() {
  const box = $('statsBox');
  if (!box) return;
  box.innerHTML = `
    <div class="stat-item"><span>الاسم</span><strong>${Save.data.profile.name}</strong></div>
    <div class="stat-item"><span>الجولات الملعوبة</span><strong>${Save.data.totalGames}</strong></div>
    <div class="stat-item"><span>أعلى نتيجة</span><strong>${Save.data.bestScore}</strong></div>
    <div class="stat-item"><span>أعلى مستوى</span><strong>${Save.data.bestWave}</strong></div>
    <div class="stat-item"><span>إجمالي القتلات</span><strong>${Save.data.totalKills}</strong></div>
    <div class="stat-item"><span>العملات</span><strong>${Save.data.coins}</strong></div>
  `;
}

function bind(id, fn) {
  const el = $(id);
  if (el) el.onclick = fn;
}

bind('btnConfirmIdentity', () => {
  const name = ($('inpPlayerName') ? $('inpPlayerName').value : '').trim() || 'طليعة';
  const age = ($('selPlayerAge') ? $('selPlayerAge').value : 'prime') || 'prime';
  const lang = ($('selObLang') ? $('selObLang').value : 'SOUTH_IRAQI') || 'SOUTH_IRAQI';
  Save.data.profile.name = name;
  Save.data.profile.age = age;
  Save.data.settings.lang = lang;
  Save.data.onboarded = true;
  Save.save();
  refreshMenu();
  showOverlay('screenMenu');
  toast(getBanter(name, age));
});

bind('btnStartPlay', () => startRun(Save.data.currentStage || 1));
bind('btnOpenIslands', () => { renderIslands(); showOverlay('screenIslands'); });
bind('btnOpenShop', () => { renderShop('upgrades'); showOverlay('screenShop'); });
bind('btnOpenChars', () => { renderChars(); showOverlay('screenChars'); });
bind('btnOpenAchiev', () => { renderAchiev(); showOverlay('screenAchiev'); });
bind('btnOpenStats', () => { renderStats(); showOverlay('screenStats'); });
bind('btnOpenSettings', () => { refreshMenu(); showOverlay('screenSettings'); });

bind('btnEditIdentity', () => {
  if ($('inpPlayerName')) $('inpPlayerName').value = Save.data.profile.name === 'طليعة' ? '' : Save.data.profile.name;
  if ($('selPlayerAge')) $('selPlayerAge').value = Save.data.profile.age || 'prime';
  showOverlay('screenOnboarding');
});

bind('btnCustomizeControls', () => {
  if ($('layoutEditorBar')) $('layoutEditorBar').classList.toggle('hidden');
  document.body.classList.toggle('editing-controls');
  toast('وضع تعديل أزرار التحكم');
});
bind('btnSaveLayout', () => {
  if ($('layoutEditorBar')) $('layoutEditorBar').classList.add('hidden');
  document.body.classList.remove('editing-controls');
  toast('تم حفظ التخطيط');
});
bind('btnResetLayout', () => {
  if ($('rngCtrlScale')) $('rngCtrlScale').value = 100;
  if ($('rngCtrlOpacity')) $('rngCtrlOpacity').value = 95;
  toast('تمت استعادة الإعداد الافتراضي');
});
bind('btnResetSave', () => Save.reset());

bind('pauseBtn', () => {
  if (!gameState.playing) return;
  gameState.paused = true;
  showOverlay('screenPause');
});
bind('btnResume', () => {
  gameState.paused = false;
  showOverlay(null);
});
bind('btnRestartPause', () => startRun(gameState.stage));
bind('btnExitToMenu', () => {
  gameState.playing = false;
  gameState.paused = false;
  setHudActive(false);
  refreshMenu();
  showOverlay('screenMenu');
});

bind('btnRetryGame', () => startRun(gameState.stage));
bind('btnOverIslands', () => { renderIslands(); showOverlay('screenIslands'); });
bind('btnOverMenu', () => { refreshMenu(); showOverlay('screenMenu'); });

bind('btnAtk', () => {
  if (!gameState.playing || gameState.paused) return;
  gameState.bullets.push({ x: gameState.px + 24, y: gameState.py, vx: 420, vy: 0, dmg: 25 + (Save.data.upgrades.dmg || 0) * 6 });
});
bind('btnJump', () => {
  if (!gameState.playing || gameState.paused) return;
  gameState.py = clamp(gameState.py - 36, 70, canvas.height - 80);
});
bind('btnDashParry', () => {
  if (!gameState.playing || gameState.paused) return;
  gameState.px = clamp(gameState.px + 50, 40, canvas.width - 40);
  Save.data.totalParries += 1;
  toast('صد / اندفاع سريع!');
});

document.querySelectorAll('#screenShop .tab').forEach(t => {
  t.onclick = () => renderShop(t.dataset.shop);
});

document.querySelectorAll('.back-btn[data-back]').forEach(b => {
  b.onclick = () => {
    refreshMenu();
    showOverlay(b.dataset.back);
  };
});

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width));
  canvas.height = Math.max(1, Math.floor(rect.height));
  if (!gameState.playing) {
    gameState.px = canvas.width * 0.5;
    gameState.py = canvas.height * 0.65;
  }
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let prevTs = performance.now();
let elapsed = 0;

function loop(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - prevTs) / 1000));
  prevTs = ts;
  elapsed += dt;

  const w = canvas.width, h = canvas.height;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#040614');
  g.addColorStop(0.55, '#0c1432');
  g.addColorStop(1, '#050814');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(185,235,255,0.45)';
  for (let i = 0; i < 42; i++) {
    const sx = (((i * 197 + elapsed * 24) % w) + w) % w;
    const sy = (((i * 131 + Math.sin(elapsed + i) * 12) % h) + h) % h;
    ctx.fillRect(sx, sy, 2, 2);
  }

  if (gameState.playing && !gameState.paused) {
    gameState.spawnTimer -= dt;
    if (gameState.spawnTimer <= 0) {
      gameState.spawnTimer = 1.2;
      gameState.enemies.push({ x: w + 20, y: rand(90, h - 110), vx: -130 - gameState.stage * 10, hp: 30 });
    }

    for (let i = gameState.bullets.length - 1; i >= 0; i--) {
      const b = gameState.bullets[i];
      b.x += b.vx * dt;
      ctx.fillStyle = '#38f8ff';
      ctx.fillRect(b.x, b.y - 3, 14, 6);
      if (b.x > w + 30) gameState.bullets.splice(i, 1);
    }

    for (let i = gameState.enemies.length - 1; i >= 0; i--) {
      const e = gameState.enemies[i];
      e.x += e.vx * dt;
      ctx.fillStyle = '#ff5cf4';
      ctx.beginPath();
      ctx.arc(e.x, e.y, 16, 0, Math.PI * 2);
      ctx.fill();

      for (let j = gameState.bullets.length - 1; j >= 0; j--) {
        const b = gameState.bullets[j];
        if (Math.hypot(e.x - b.x, e.y - b.y) < 24) {
          e.hp -= b.dmg;
          gameState.bullets.splice(j, 1);
        }
      }

      if (e.hp <= 0) {
        gameState.enemies.splice(i, 1);
        gameState.kills += 1;
        gameState.score += 25;
        gameState.xp += 20;
        if (gameState.xp >= 100) {
          gameState.xp = 0;
          gameState.lv += 1;
        }
        updateHud();
        continue;
      }

      if (Math.hypot(e.x - gameState.px, e.y - gameState.py) < 28) {
        gameState.enemies.splice(i, 1);
        gameState.hp -= 18;
        updateHud();
        if (gameState.hp <= 0) {
          finishRun();
          break;
        }
      } else if (e.x < -30) {
        gameState.enemies.splice(i, 1);
      }
    }

    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(gameState.px, gameState.py, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

refreshMenu();
if (Save.data.onboarded) {
  showOverlay('screenMenu');
} else {
  showOverlay('screenOnboarding');
}
})();
