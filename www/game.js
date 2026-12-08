(() => {
'use strict';

const $ = id => document.getElementById(id);
const canvas = $('gameCanvas');
const ctx = canvas.getContext('2d');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp  = (a, b, t) => a + (b - a) * t;
const rand  = (a, b) => a + Math.random() * (b - a);

// ══════ CHARACTER MAP ENGINE ══════
// كل بكسل = حرف. '.' = شفاف. الأحرف الكبيرة = ألوان من palette.
function drawSprite(map, palette, x, y, scale, flipX = false) {
  const rows = map.length, cols = map[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = map[r][c];
      if (ch === '.' || !palette[ch]) continue;
      const px = flipX ? (cols - 1 - c) : c;
      ctx.fillStyle = palette[ch];
      ctx.fillRect(x + px * scale, y + r * scale, scale, scale);
    }
  }
}

// ══════ SPRITE DEFINITIONS ══════
const SPRITES = {
  // ── اللاعب: Vanguard (24×32) ──
  vanguard: [
    "........RRRRRRRR........",
    ".......RHHHHHHHHR.......",
    "......RHHVVVVVVHHR......",
    "......RHHVVVVVVHHR......",
    ".......RHHHHHHHHR.......",
    "........RRRRRRRR........",
    "......GGGGGGGGGGGG......",
    ".....GGGGGGGGGGGGGG.....",
    "....GGGGGGGGGGGGGGGG....",
    "....GGGGGGGGGGGGGGGG....",
    "....GGGG......GGGG......",
    "....GGGG......GGGG......",
    "....GGGG......GGGG......",
    "........GGGGGG..........",
    "........GGGGGG..........",
    "........GGGGGG..........",
    "........GGGGGG..........",
    ".......GGG..GGG.........",
    ".......GGG..GGG.........",
    ".......GGG..GGG.........",
    "......GGGG..GGGG........",
    "......GGGG..GGGG........",
    "......GGGG..GGGG........",
    ".....GGGGG..GGGGG.......",
    ".....GGGGG..GGGGG.......",
    ".....GGGGG..GGGGG.......",
    ".....GGGGG..GGGGG.......",
    "......GGG....GGG........",
    "......GGG....GGG........",
    ".....GGGGG..GGGGG.......",
    ".....GGGGG..GGGGG.......",
    ".....GGGGG..GGGGG.......",
  ],
  // ── المرشد: Mentor (20×28) ──
  mentor: [
    ".......CCCCCCCC.......",
    "......CCCCCCCCCC......",
    ".....CCCCCCCCCCCC.....",
    ".....CCFFFFFFFFCC.....",
    ".....CCFFFFFFFFCC.....",
    ".....CCFFFFFFFFCC.....",
    "......CCCCCCCCCC......",
    "......CCCCCCCCCC......",
    ".....CCCCCCCCCCCC.....",
    "....CCCCCCCCCCCCCC....",
    "....CCCCCCCCCCCCCC....",
    "....CCCCCCCCCCCCCC....",
    "....CCCCCCCCCCCCCC....",
    "....CCCCCCCCCCCCCC....",
    "....CCCCCCCCCCCCCC....",
    "....CCCCCCCCCCCCCC....",
    ".....CCCCCCCCCCCC.....",
    ".....CCCCCCCCCCCC.....",
    ".....CCCCCCCCCCCC.....",
    "......CCCCCCCCCC......",
    "......CCCCCCCCCC......",
    "......CCCC..CCCC......",
    "......CCCC..CCCC......",
    "......CCCC..CCCC......",
    "......CCCC..CCCC......",
    ".....CCCCC..CCCCC.....",
    ".....CCCCC..CCCCC.....",
    ".....CCCCC..CCCCC.....",
  ],
  // ── العدو: Rusher (16×20) ──
  rusher: [
    "....RRRRRRRR....",
    "...RRRRRRRRRR...",
    "...RRVVVVVVRR...",
    "...RRVVVVVVRR...",
    "...RRRRRRRRRR...",
    "....RRRRRRRR....",
    "...RRRRRRRRRR...",
    "..RRRRRRRRRRRR..",
    "..RRRRRRRRRRRR..",
    "..RR..RRRR..RR..",
    "..RR..RRRR..RR..",
    "......RRRR......",
    "......RRRR......",
    "......RRRR......",
    ".....RR..RR.....",
    ".....RR..RR.....",
    ".....RR..RR.....",
    "....RRR..RRR....",
    "....RRR..RRR....",
    "....RRR..RRR....",
  ],
  // ── العدو: Jumper (16×22) ──
  jumper: [
    "....YYYYYYYY....",
    "...YYYYYYYYYY...",
    "...YYVVVVVVYY...",
    "...YYVVVVVVYY...",
    "...YYYYYYYYYY...",
    "....YYYYYYYY....",
    "...YYYYYYYYYY...",
    "..YYYYYYYYYYYY..",
    "..YYYYYYYYYYYY..",
    "..YY..YYYY..YY..",
    "..YY..YYYY..YY..",
    "......YYYY......",
    "......YYYY......",
    "......YYYY......",
    ".....YY..YY.....",
    ".....YY..YY.....",
    ".....YY..YY.....",
    ".....YY..YY.....",
    "....YYY..YYY....",
    "....YYY..YYY....",
    "....YYY..YYY....",
    "....YYY..YYY....",
  ],
  // ── العدو: Shooter (16×20) ──
  shooter: [
    "....PPPPPPPP....",
    "...PPPPPPPPPP...",
    "...PPVVVVVVPP...",
    "...PPVVVVVVPP...",
    "...PPPPPPPPPP...",
    "....PPPPPPPP....",
    "...PPPPPPPPPP...",
    "..PPPPPPPPPPPP..",
    "..PPPPPPPPPPPP..",
    "..PP..PPPP..PP..",
    "..PP..PPPP..PP..",
    "......PPPP......",
    "......PPPP......",
    "......PPPP......",
    ".....PP..PP.....",
    ".....PP..PP.....",
    ".....PP..PP.....",
    "....PPP..PPP....",
    "....PPP..PPP....",
    "....PPP..PPP....",
  ],
  // ── العدو: Shielder (18×20) ──
  shielder: [
    ".....BBBBBBBB.....",
    "....BBBBBBBBBB....",
    "....BBVVVVVVBB....",
    "....BBVVVVVVBB....",
    "....BBBBBBBBBB....",
    ".....BBBBBBBB.....",
    "....BBBBBBBBBB....",
    "...BBBBBBBBBBBB...",
    "...BBBBBBBBBBBB...",
    "...BB..BBBB..BB...",
    "...BB..BBBB..BB...",
    ".......BBBB.......",
    ".......BBBB.......",
    ".......BBBB.......",
    "......BB..BB......",
    "......BB..BB......",
    "......BB..BB......",
    ".....BBB..BBB.....",
    ".....BBB..BBB.....",
    ".....BBB..BBB.....",
  ],
  // ── العدو: Dasher (16×18) ──
  dasher: [
    "....DDDDDDDD....",
    "...DDDDDDDDDD...",
    "...DDVVVVVVD...",
    "...DDVVVVVVD...",
    "...DDDDDDDDDD...",
    "....DDDDDDDD....",
    "...DDDDDDDDDD...",
    "..DDDDDDDDDDDD..",
    "..DDDDDDDDDDDD..",
    "..DD..DDDD..DD..",
    "..DD..DDDD..DD..",
    "......DDDD......",
    "......DDDD......",
    ".....DD..DD.....",
    ".....DD..DD.....",
    ".....DD..DD.....",
    "....DDD..DDD....",
    "....DDD..DDD....",
  ],
  // ── العدو: Bomber (18×20) ──
  bomber: [
    ".....OOOOOOOO.....",
    "....OOOOOOOOOO....",
    "....OOVVVVVVOO....",
    "....OOVVVVVVOO....",
    "....OOOOOOOOOO....",
    ".....OOOOOOOO.....",
    "....OOOOOOOOOO....",
    "...OOOOOOOOOOOO...",
    "...OOOOOOOOOOOO...",
    "...OO..OOOO..OO...",
    "...OO..OOOO..OO...",
    ".......OOOO.......",
    ".......OOOO.......",
    ".......OOOO.......",
    "......OO..OO......",
    "......OO..OO......",
    "......OO..OO......",
    ".....OOO..OOO.....",
    ".....OOO..OOO.....",
    ".....OOO..OOO.....",
  ],
};

// ── الزعماء: 10 أشكال مستقلة (28×36) ──
const BOSS_SPRITES = {
  1: [ // حارس المدار — حلقة درع
    ".......BBBBBBBBBBBB.......",
    "......BBBBBBBBBBBBBB......",
    ".....BBBBBBBBBBBBBBBB.....",
    ".....BBBVVVVVVVVVVBBBB....",
    ".....BBBVVVVVVVVVVBBBB....",
    ".....BBBBBBBBBBBBBBBB.....",
    "......BBBBBBBBBBBBBB......",
    ".....BBBBBBBBBBBBBBBB.....",
    "....BBBBBBBBBBBBBBBBBB....",
    "....BBBBBBBBBBBBBBBBBB....",
    "....BBBB..BBBBBB..BBBB....",
    "....BBBB..BBBBBB..BBBB....",
    "....BBBB..BBBBBB..BBBB....",
    ".........BBBBBB..........",
    ".........BBBBBB..........",
    ".........BBBBBB..........",
    ".........BBBBBB..........",
    "........BBB..BBB.........",
    "........BBB..BBB.........",
    "........BBB..BBB.........",
    ".......BBBB..BBBB........",
    ".......BBBB..BBBB........",
    ".......BBBB..BBBB........",
    "......BBBBB..BBBBB.......",
    "......BBBBB..BBBBB.......",
    "......BBBBB..BBBBB.......",
    "......BBBBB..BBBBB.......",
    ".......BBB....BBB........",
    ".......BBB....BBB........",
    "......BBBB....BBBB.......",
    "......BBBB....BBBB.......",
    "......BBBB....BBBB.......",
    ".....BBBBB....BBBBB......",
    ".....BBBBB....BBBBB......",
    ".....BBBBB....BBBBB......",
    ".....BBBBB....BBBBB......",
  ],
  2: [ // سيد الصهارة — شقوق متوهجة
    ".......LLLLLLLLLLLL.......",
    "......LLLLLLLLLLLLLL......",
    ".....LLLLLLLLLLLLLLLL.....",
    ".....LLLVVVVVVVVVVLLL.....",
    ".....LLLVVVVVVVVVVLLL.....",
    ".....LLLLLLLLLLLLLLLL.....",
    "......LLLLLLLLLLLLLL......",
    ".....LLLLLLLLLLLLLLLL.....",
    "....LLLLLLLLLLLLLLLLLL....",
    "....LLLLLLLLLLLLLLLLLL....",
    "....LLLL..LLLLLL..LLLL....",
    "....LLLL..LLLLLL..LLLL....",
    "....LLLL..LLLLLL..LLLL....",
    ".........LLLLLL..........",
    ".........LLLLLL..........",
    ".........LLLLLL..........",
    ".........LLLLLL..........",
    "........LLL..LLL.........",
    "........LLL..LLL.........",
    "........LLL..LLL.........",
    ".......LLLL..LLLL........",
    ".......LLLL..LLLL........",
    ".......LLLL..LLLL........",
    "......LLLLL..LLLLL.......",
    "......LLLLL..LLLLL.......",
    "......LLLLL..LLLLL.......",
    "......LLLLL..LLLLL.......",
    ".......LLL....LLL........",
    ".......LLL....LLL........",
    "......LLLL....LLLL.......",
    "......LLLL....LLLL.......",
    "......LLLL....LLLL.......",
    ".....LLLLL....LLLLL......",
    ".....LLLLL....LLLLL......",
    ".....LLLLL....LLLLL......",
    ".....LLLLL....LLLLL......",
  ],
  3: [ // عملاق البلور — بلورات شوكية
    ".......CCCCCCCCCCCC.......",
    "......CCCCCCCCCCCCCC......",
    ".....CCCCCCCCCCCCCCCC.....",
    ".....CCCVVVVVVVVVVCCC.....",
    ".....CCCVVVVVVVVVVCCC.....",
    ".....CCCCCCCCCCCCCCCC.....",
    "......CCCCCCCCCCCCCC......",
    ".....CCCCCCCCCCCCCCCC.....",
    "....CCCCCCCCCCCCCCCCCC....",
    "....CCCCCCCCCCCCCCCCCC....",
    "....CCCC..CCCCCC..CCCC....",
    "....CCCC..CCCCCC..CCCC....",
    "....CCCC..CCCCCC..CCCC....",
    ".........CCCCCC..........",
    ".........CCCCCC..........",
    ".........CCCCCC..........",
    ".........CCCCCC..........",
    "........CCC..CCC.........",
    "........CCC..CCC.........",
    "........CCC..CCC.........",
    ".......CCCC..CCCC........",
    ".......CCCC..CCCC........",
    ".......CCCC..CCCC........",
    "......CCCCC..CCCCC.......",
    "......CCCCC..CCCCC.......",
    "......CCCCC..CCCCC.......",
    "......CCCCC..CCCCC.......",
    ".......CCC....CCC........",
    ".......CCC....CCC........",
    "......CCCC....CCCC.......",
    "......CCCC....CCCC.......",
    "......CCCC....CCCC.......",
    ".....CCCCC....CCCCC......",
    ".....CCCCC....CCCCC......",
    ".....CCCCC....CCCCC......",
    ".....CCCCC....CCCCC......",
  ],
  4: [ // ملك الصواعق — أقواس كهربائية
    ".......YYYYYYYYYYYY.......",
    "......YYYYYYYYYYYYYY......",
    ".....YYYYYYYYYYYYYYYY.....",
    ".....YYYVVVVVVVVVVYYY.....",
    ".....YYYVVVVVVVVVVYYY.....",
    ".....YYYYYYYYYYYYYYYY.....",
    "......YYYYYYYYYYYYYY......",
    ".....YYYYYYYYYYYYYYYY.....",
    "....YYYYYYYYYYYYYYYYYY....",
    "....YYYYYYYYYYYYYYYYYY....",
    "....YYYY..YYYYYY..YYYY....",
    "....YYYY..YYYYYY..YYYY....",
    "....YYYY..YYYYYY..YYYY....",
    ".........YYYYYY..........",
    ".........YYYYYY..........",
    ".........YYYYYY..........",
    ".........YYYYYY..........",
    "........YYY..YYY.........",
    "........YYY..YYY.........",
    "........YYY..YYY.........",
    ".......YYYY..YYYY........",
    ".......YYYY..YYYY........",
    ".......YYYY..YYYY........",
    "......YYYYY..YYYYY.......",
    "......YYYYY..YYYYY.......",
    "......YYYYY..YYYYY.......",
    "......YYYYY..YYYYY.......",
    ".......YYY....YYY........",
    ".......YYY....YYY........",
    "......YYYY....YYYY.......",
    "......YYYY....YYYY.......",
    "......YYYY....YYYY.......",
    ".....YYYYY....YYYYY......",
    ".....YYYYY....YYYYY......",
    ".....YYYYY....YYYYY......",
    ".....YYYYY....YYYYY......",
  ],
  5: [ // شبح الظل — نصف شفاف
    ".......GGGGGGGGGGGG.......",
    "......GGGGGGGGGGGGGG......",
    ".....GGGGGGGGGGGGGGGG.....",
    ".....GGGVVVVVVVVVVGGG.....",
    ".....GGGVVVVVVVVVVGGG.....",
    ".....GGGGGGGGGGGGGGGG.....",
    "......GGGGGGGGGGGGGG......",
    ".....GGGGGGGGGGGGGGGG.....",
    "....GGGGGGGGGGGGGGGGGG....",
    "....GGGGGGGGGGGGGGGGGG....",
    "....GGGG..GGGGGG..GGGG....",
    "....GGGG..GGGGGG..GGGG....",
    "....GGGG..GGGGGG..GGGG....",
    ".........GGGGGG..........",
    ".........GGGGGG..........",
    ".........GGGGGG..........",
    ".........GGGGGG..........",
    "........GGG..GGG.........",
    "........GGG..GGG.........",
    "........GGG..GGG.........",
    ".......GGGG..GGGG........",
    ".......GGGG..GGGG........",
    ".......GGGG..GGGG........",
    "......GGGGG..GGGGG.......",
    "......GGGGG..GGGGG.......",
    "......GGGGG..GGGGG.......",
    "......GGGGG..GGGGG.......",
    ".......GGG....GGG........",
    ".......GGG....GGG........",
    "......GGGG....GGGG.......",
    "......GGGG....GGGG.......",
    "......GGGG....GGGG.......",
    ".....GGGGG....GGGGG......",
    ".....GGGGG....GGGGG......",
    ".....GGGGG....GGGGG......",
    ".....GGGGG....GGGGG......",
  ],
  6: [ // حامي الكثبان — درع رملي
    ".......SSSSSSSSSSSS.......",
    "......SSSSSSSSSSSSSS......",
    ".....SSSSSSSSSSSSSSSS.....",
    ".....SSSVVVVVVVVVVSSS.....",
    ".....SSSVVVVVVVVVVSSS.....",
    ".....SSSSSSSSSSSSSSSS.....",
    "......SSSSSSSSSSSSSS......",
    ".....SSSSSSSSSSSSSSSS.....",
    "....SSSSSSSSSSSSSSSSSS....",
    "....SSSSSSSSSSSSSSSSSS....",
    "....SSSS..SSSSSS..SSSS....",
    "....SSSS..SSSSSS..SSSS....",
    "....SSSS..SSSSSS..SSSS....",
    ".........SSSSSS..........",
    ".........SSSSSS..........",
    ".........SSSSSS..........",
    ".........SSSSSS..........",
    "........SSS..SSS.........",
    "........SSS..SSS.........",
    "........SSS..SSS.........",
    ".......SSSS..SSSS........",
    ".......SSSS..SSSS........",
    ".......SSSS..SSSS........",
    "......SSSSS..SSSSS.......",
    "......SSSSS..SSSSS.......",
    "......SSSSS..SSSSS.......",
    "......SSSSS..SSSSS.......",
    ".......SSS....SSS........",
    ".......SSS....SSS........",
    "......SSSS....SSSS.......",
    "......SSSS....SSSS.......",
    "......SSSS....SSSS.......",
    ".....SSSSS....SSSSS......",
    ".....SSSSS....SSSSS......",
    ".....SSSSS....SSSSS......",
    ".....SSSSS....SSSSS......",
  ],
  7: [ // قلب النواة — حلقات مغناطيسية
    ".......NNNNNNNNNNNN.......",
    "......NNNNNNNNNNNNNN......",
    ".....NNNNNNNNNNNNNNNN.....",
    ".....NNNVVVVVVVVVVNNN.....",
    ".....NNNVVVVVVVVVVNNN.....",
    ".....NNNNNNNNNNNNNNNN.....",
    "......NNNNNNNNNNNNNN......",
    ".....NNNNNNNNNNNNNNNN.....",
    "....NNNNNNNNNNNNNNNNNN....",
    "....NNNNNNNNNNNNNNNNNN....",
    "....NNNN..NNNNNN..NNNN....",
    "....NNNN..NNNNNN..NNNN....",
    "....NNNN..NNNNNN..NNNN....",
    ".........NNNNNN..........",
    ".........NNNNNN..........",
    ".........NNNNNN..........",
    ".........NNNNNN..........",
    "........NNN..NNN.........",
    "........NNN..NNN.........",
    "........NNN..NNN.........",
    ".......NNNN..NNNN........",
    ".......NNNN..NNNN........",
    ".......NNNN..NNNN........",
    "......NNNNN..NNNNN.......",
    "......NNNNN..NNNNN.......",
    "......NNNNN..NNNNN.......",
    "......NNNNN..NNNNN.......",
    ".......NNN....NNN........",
    ".......NNN....NNN........",
    "......NNNN....NNNN.......",
    "......NNNN....NNNN.......",
    "......NNNN....NNNN.......",
    ".....NNNNN....NNNNN......",
    ".....NNNNN....NNNNN......",
    ".....NNNNN....NNNNN......",
    ".....NNNNN....NNNNN......",
  ],
  8: [ // نصل الشفق — شفرات مزدوجة
    ".......RRRRRRRRRRRR.......",
    "......RRRRRRRRRRRRRR......",
    ".....RRRRRRRRRRRRRRRR.....",
    ".....RRRVVVVVVVVVVRRR.....",
    ".....RRRVVVVVVVVVVRRR.....",
    ".....RRRRRRRRRRRRRRRR.....",
    "......RRRRRRRRRRRRRR......",
    ".....RRRRRRRRRRRRRRRR.....",
    "....RRRRRRRRRRRRRRRRRR....",
    "....RRRRRRRRRRRRRRRRRR....",
    "....RRRR..RRRRRR..RRRR....",
    "....RRRR..RRRRRR..RRRR....",
    "....RRRR..RRRRRR..RRRR....",
    ".........RRRRRR..........",
    ".........RRRRRR..........",
    ".........RRRRRR..........",
    ".........RRRRRR..........",
    "........RRR..RRR.........",
    "........RRR..RRR.........",
    "........RRR..RRR.........",
    ".......RRRR..RRRR........",
    ".......RRRR..RRRR........",
    ".......RRRR..RRRR........",
    "......RRRRR..RRRRR.......",
    "......RRRRR..RRRRR.......",
    "......RRRRR..RRRRR.......",
    "......RRRRR..RRRRR.......",
    ".......RRR....RRR........",
    ".......RRR....RRR........",
    "......RRRR....RRRR.......",
    "......RRRR....RRRR.......",
    "......RRRR....RRRR.......",
    ".....RRRRR....RRRRR......",
    ".....RRRRR....RRRRR......",
    ".....RRRRR....RRRRR......",
    ".....RRRRR....RRRRR......",
  ],
  9: [ // سيد الفراغ — ثقب أسود
    ".......VVVVVVVVVVVV.......",
    "......VVVVVVVVVVVVVV......",
    ".....VVVVVVVVVVVVVVVV.....",
    ".....VVVKKKKKKKKKKVVV.....",
    ".....VVVKKKKKKKKKKVVV.....",
    ".....VVVVVVVVVVVVVVVV.....",
    "......VVVVVVVVVVVVVV......",
    ".....VVVVVVVVVVVVVVVV.....",
    "....VVVVVVVVVVVVVVVVVV....",
    "....VVVVVVVVVVVVVVVVVV....",
    "....VVVV..VVVVVV..VVVV....",
    "....VVVV..VVVVVV..VVVV....",
    "....VVVV..VVVVVV..VVVV....",
    ".........VVVVVV..........",
    ".........VVVVVV..........",
    ".........VVVVVV..........",
    ".........VVVVVV..........",
    "........VVV..VVV.........",
    "........VVV..VVV.........",
    "........VVV..VVV.........",
    ".......VVVV..VVVV........",
    ".......VVVV..VVVV........",
    ".......VVVV..VVVV........",
    "......VVVVV..VVVVV.......",
    "......VVVVV..VVVVV.......",
    "......VVVVV..VVVVV.......",
    "......VVVVV..VVVVV.......",
    ".......VVV....VVV........",
    ".......VVV....VVV........",
    "......VVVV....VVVV.......",
    "......VVVV....VVVV.......",
    "......VVVV....VVVV.......",
    ".....VVVVV....VVVVV......",
    ".....VVVVV....VVVVV......",
    ".....VVVVV....VVVVV......",
    ".....VVVVV....VVVVV......",
  ],
  10: [ // إمبراطور السديم — تاج
    "......TTTTTTTTTTTTTT......",
    ".....TTTTTTTTTTTTTTTT.....",
    "....TTTTTTTTTTTTTTTTTT....",
    "....TTVVVVVVVVVVVVVVTT....",
    "....TTVVVVVVVVVVVVVVTT....",
    "....TTTTTTTTTTTTTTTTTT....",
    ".....TTTTTTTTTTTTTTTT.....",
    "....TTTTTTTTTTTTTTTTTT....",
    "...TTTTTTTTTTTTTTTTTTTT...",
    "...TTTTTTTTTTTTTTTTTTTT...",
    "...TTTT..TTTTTTTT..TTTT...",
    "...TTTT..TTTTTTTT..TTTT...",
    "...TTTT..TTTTTTTT..TTTT...",
    ".........TTTTTT..........",
    ".........TTTTTT..........",
    ".........TTTTTT..........",
    ".........TTTTTT..........",
    "........TTT..TTT.........",
    "........TTT..TTT.........",
    "........TTT..TTT.........",
    ".......TTTT..TTTT........",
    ".......TTTT..TTTT........",
    ".......TTTT..TTTT........",
    "......TTTTT..TTTTT.......",
    "......TTTTT..TTTTT.......",
    "......TTTTT..TTTTT.......",
    "......TTTTT..TTTTT.......",
    ".......TTT....TTT........",
    ".......TTT....TTT........",
    "......TTTT....TTTT.......",
    "......TTTT....TTTT.......",
    "......TTTT....TTTT.......",
    ".....TTTTT....TTTTT......",
    ".....TTTTT....TTTTT......",
    ".....TTTTT....TTTTT......",
    ".....TTTTT....TTTTT......",
  ],
};

// ══════ WEAPON SPRITES (16×8) ══════
const WEAPON_SPRITES = {
  blaster: [
    "........GGGGGGGG",
    "..GGGGGGGGGGGGGG",
    "..GGGGGGGGGGGGWW",
    "..GGGGGGGGGGGGWW",
    "..GGGGGGGGGGGGGG",
    "........GGGGGGGG",
    "........GGGG....",
    "........GGGG....",
  ],
  shotgun: [
    "......GGGGGGGGGG",
    "..GGGGGGGGGGGGGG",
    "..GGGGGGGGWWGGWW",
    "..GGGGGGGGWWGGWW",
    "..GGGGGGGGGGGGGG",
    "......GGGGGGGGGG",
    "......GGGG......",
    "......GGGG......",
  ],
  laser: [
    "..........RRRRRR",
    "..GGGGGGGGGGGGRR",
    "..GGGGGGGGGGGGRR",
    "..GGGGGGGGGGGGRR",
    "..GGGGGGGGGGGGGG",
    "..........GGGGGG",
    "..........GGGG..",
    "..........GGGG..",
  ],
  meteor: [
    "........OOOOOOOO",
    "..OOOOOOOOOOOOOO",
    "..OOOOOOOOWWOOOO",
    "..OOOOOOOOWWOOOO",
    "..OOOOOOOOOOOOOO",
    "........OOOOOOOO",
    "........OOOO....",
    "........OOOO....",
  ],
  volt: [
    "........YYYYYYYY",
    "..YYYYYYYYYYYYYY",
    "..YYYYYYYYYYYYYY",
    "..YYYYYYYYYYYYYY",
    "..YYYYYYYYYYYYYY",
    "........YYYYYYYY",
    "........YYYY....",
    "........YYYY....",
  ],
};

// ══════ PALETTES ══════
const PALETTES = {
  vanguard: { R:'#1e293b', H:'#cbd5e1', V:'#38f8ff', G:'#475569' },
  striker:  { R:'#1e1b4b', H:'#e2e8f0', V:'#ff5cf4', G:'#64748b' },
  warden:   { R:'#052e16', H:'#86efac', V:'#4ade80', G:'#166534' },
  mentor:   { C:'#166534', F:'#dcfce7' },
  rusher:   { R:'#ef4444', V:'#ffffff' },
  jumper:   { Y:'#f59e0b', V:'#ffffff' },
  shooter:  { P:'#a855f7', V:'#ffffff' },
  shielder: { B:'#3b82f6', V:'#ffffff' },
  dasher:   { D:'#f97316', V:'#ffffff' },
  bomber:   { O:'#ea580c', V:'#ffffff' },
  boss1:    { B:'#f43f5e', V:'#ffffff' },
  boss2:    { L:'#ff4d2a', V:'#ffffff' },
  boss3:    { C:'#38bdf8', V:'#ffffff' },
  boss4:    { Y:'#facc15', V:'#ffffff' },
  boss5:    { G:'#a855f7', V:'#ffffff' },
  boss6:    { S:'#f59e0b', V:'#ffffff' },
  boss7:    { N:'#06b6d4', V:'#ffffff' },
  boss8:    { R:'#f43f5e', V:'#ffffff' },
  boss9:    { V:'#d946ef', K:'#1e1b4b' },
  boss10:   { T:'#facc15', V:'#ffffff' },
  blaster:  { G:'#38bdf8', W:'#ffffff' },
  shotgun:  { G:'#fb923c', W:'#ffffff' },
  laser:    { G:'#18181b', R:'#fb7185' },
  meteor:   { O:'#fb923c', W:'#fde047' },
  volt:     { Y:'#fde047' },
};

// ══════ 10 ISLANDS ══════
const ISLANDS = [
  { id:1, name:'الفجر السديمي', gateStars:20, bgTop:'#040614', bgMid:'#0c1432', accent:'#38f8ff', platTop:'#38f8ff', platBody:'#132145', bossName:'حارس المدار', bossColor:'#f43f5e', mentorTip:'اضغط (صد/اندفاع) عند وميض الخطر!', mentorLine:'سأحمي ظهرك وأريك توقيت الصد.', story:'استيقظت الطليعة في أطراف السديم...' },
  { id:2, name:'الجمر البركاني', gateStars:22, bgTop:'#160508', bgMid:'#3b0d14', accent:'#fb923c', platTop:'#fb923c', platBody:'#2b1216', bossName:'سيد الصهارة', bossColor:'#ff4d2a', mentorTip:'القفز المزدوج يبعدك عن الاندفاعات.', mentorLine:'الحرارة مرتفعة، تحرك بين المنصات.', story:'بعد تهدئة الفجر، قادت الآثار نحو بركان...' },
  { id:3, name:'الصقيع الكريستالي', gateStars:24, bgTop:'#051124', bgMid:'#0e294b', accent:'#7dd3fc', platTop:'#bae6fd', platBody:'#133156', bossName:'عملاق البلور', bossColor:'#38bdf8', mentorTip:'راقب المقذوفات وارتدها بصد متقن.', mentorLine:'البلورات تعكس طاقة قاسية.', story:'جزر متجمدة تحفظ بلورات قديمة...' },
  { id:4, name:'العاصفة الرعدية', gateStars:25, bgTop:'#0c0724', bgMid:'#21134d', accent:'#fde047', platTop:'#fde047', platBody:'#1d163d', bossName:'ملك الصواعق', bossColor:'#facc15', mentorTip:'ابق في حركة مستمرة.', mentorLine:'العاصفة سريعة.', story:'هجمات أسرع وومضات متلاحقة...' },
  { id:5, name:'الظلال المعمارية', gateStars:26, bgTop:'#090617', bgMid:'#1d1138', accent:'#c084fc', platTop:'#c084fc', platBody:'#19112e', bossName:'شبح الظل', bossColor:'#a855f7', mentorTip:'القتال من المنصات العلوية.', mentorLine:'الظلال تخفي المناورات.', story:'أطلال معمارية قديمة...' },
  { id:6, name:'الرمال الذهبية', gateStars:27, bgTop:'#191004', bgMid:'#3d270a', accent:'#fbbf24', platTop:'#fbbf24', platBody:'#2e1f0c', bossName:'حامي الكثبان', bossColor:'#f59e0b', mentorTip:'حافظ على الكومبو.', mentorLine:'الأعداد تتزايد.', story:'عواصف ذهبية كثيفة...' },
  { id:7, name:'النواة المغناطيسية', gateStars:28, bgTop:'#041226', bgMid:'#0b2a54', accent:'#22d3ee', platTop:'#22d3ee', platBody:'#102847', bossName:'قلب النواة', bossColor:'#06b6d4', mentorTip:'اضرب بدقة في نافذة الاستشفاء.', mentorLine:'المجال المغناطيسي مشحون.', story:'مراكز طاقة نابضة...' },
  { id:8, name:'الشفق القرمزي', gateStars:28, bgTop:'#1a040e', bgMid:'#420b23', accent:'#fb7185', platTop:'#fb7185', platBody:'#2e0b1b', bossName:'نصل الشفق', bossColor:'#f43f5e', mentorTip:'الصد المتقن يحسم الاشتباك.', mentorLine:'الأفق قرمزي.', story:'ذروة التحدي...' },
  { id:9, name:'الفراغ الكوني', gateStars:29, bgTop:'#050412', bgMid:'#150d36', accent:'#e879f9', platTop:'#e879f9', platBody:'#161030', bossName:'سيد الفراغ', bossColor:'#d946ef', mentorTip:'ادمج القفز والاندفاع والقدرات.', mentorLine:'لا مجال للتردد.', story:'جزر معلقة في فراغ سحيق...' },
  { id:10, name:'القمة السيادية', gateStars:30, bgTop:'#140f04', bgMid:'#332409', accent:'#fde047', platTop:'#fde047', platBody:'#261d0b', bossName:'إمبراطور السديم', bossColor:'#facc15', mentorTip:'أظهر كل ما أتقنته!', mentorLine:'قاتل بقلب واحد!', story:'مواجهة إمبراطور السديم...' }
];

function getIslandByLevel(lv) {
  return ISLANDS[clamp(Math.floor((lv - 1) / 10), 0, 9)];
}
function getIslandStars(islId) {
  const startLv = (islId - 1) * 10 + 1;
  let sum = 0;
  for (let i = 0; i < 10; i++) sum += (Save.data.levelStars[startLv + i] || 0);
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

// ══════ SAVE ══════
const DEFAULT_SAVE = {
  coins: 120, gems: 2, bestScore: 0, bestWave: 1,
  totalKills: 0, totalParries: 0, totalGames: 0,
  unlockedLevel: 1, levelStars: {},
  char: 'vanguard', weapon: 'blaster',
  ownedWeapons: ['blaster'],
  unlockedAbilities: ['bomb', 'shield', 'slow', 'bolt'],
  upgrades: { hp: 0, dmg: 0, spd: 0, parry: 0 },
  achievements: {},
  settings: { music: 45, sfx: 75, vibe: 45 }
};
const Save = {
  data: JSON.parse(JSON.stringify(DEFAULT_SAVE)),
  load() {
    try {
      const raw = localStorage.getItem('nebula_vanguard_save_v4');
      if (raw) {
        const p = JSON.parse(raw);
        this.data = {
          ...DEFAULT_SAVE, ...p,
          levelStars: { ...(p.levelStars || {}) },
          upgrades: { ...DEFAULT_SAVE.upgrades, ...(p.upgrades || {}) },
          achievements: { ...(p.achievements || {}) },
          settings: { ...DEFAULT_SAVE.settings, ...(p.settings || {}) }
        };
      }
    } catch (_) {}
  },
  save() { try { localStorage.setItem('nebula_vanguard_save_v4', JSON.stringify(this.data)); } catch (_) {} },
  reset() { localStorage.removeItem('nebula_vanguard_save_v4'); location.reload(); }
};
Save.load();

// ══════ PROCEDURAL AUDIO (Web Audio API — صفر ملفات) ══════
// مستوحى من METAL ASSAULT [citation:15]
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
    const vol = channel === 'music' ? (Save.data.settings.music || 0) / 100 * 0.28 : (Save.data.settings.sfx || 0) / 100 * 0.5;
    if (vol <= 0.005) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g   = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
      flt.type = 'lowpass'; flt.frequency.setValueAtTime(cutoff, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainPeak * vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(flt); flt.connect(g); g.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + dur + 0.02);
    } catch (_) {}
  },
  slash()   { this.play(480, 0.085, 'triangle', 0.12, 180, 'sfx', 2200); },
  shoot()   { this.play(820, 0.08, 'sawtooth', 0.12, 260, 'sfx', 2600); },
  laser()   { this.play(1560, 0.12, 'sawtooth', 0.14, 340, 'sfx', 3200); },
  meteor()  { this.play(310, 0.16, 'sawtooth', 0.15, 95, 'sfx', 1500); },
  volt()    { this.play(1740, 0.07, 'square', 0.11, 520, 'sfx', 3500); },
  hit()     { this.play(165, 0.13, 'sawtooth', 0.18, 58, 'sfx', 1100); },
  explode() { this.play(115, 0.28, 'sawtooth', 0.22, 34, 'sfx', 900); },
  bolt()    { this.play(1680, 0.12, 'square', 0.12, 420, 'sfx', 3400); },
  pickup()  { this.play(698, 0.09, 'triangle', 0.14, 1318, 'sfx', 3000); },
  parry()   { this.play(1046, 0.14, 'sine', 0.2, 1568, 'sfx', 3600); this.play(1568, 0.16, 'triangle', 0.14, 2093, 'sfx', 3800); },
  dash()    { this.play(640, 0.08, 'sine', 0.12, 920); },
  levelup() { this.play(523.25, 0.11, 'triangle', 0.15, null, 'sfx', 2600); setTimeout(() => this.play(659.25, 0.11, 'triangle', 0.15, null, 'sfx', 2800), 75); setTimeout(() => this.play(783.99, 0.16, 'triangle', 0.16, 1046.5, 'sfx', 3200), 150); },
  gameover() { this.play(392, 0.18, 'sawtooth', 0.15, 293.66, 'sfx', 1500); setTimeout(() => this.play(261.63, 0.28, 'sawtooth', 0.15, 130.81, 'sfx', 1100), 150); },
  startMusic() {
    this.stopMusic();
    const isl = getIslandByLevel(State.levelStage || 1);
    const scales = [
      [293.66,349.23,440.00,523.25,440.00,392.00,349.23,329.63],
      [220.00,261.63,329.63,392.00,440.00,392.00,329.63,293.66],
      [329.63,392.00,493.88,587.33,493.88,440.00,392.00,329.63],
      [246.94,293.66,369.99,440.00,493.88,440.00,369.99,329.63]
    ];
    const lead = scales[(isl.id - 1) % scales.length];
    const bass = [73.42, 73.42, 87.31, 98.00];
    const tempo = Math.max(210, 295 - isl.id * 7);
    this.musicTimer = setInterval(() => {
      if (!State.running || State.paused) return;
      this.play(lead[this.step % lead.length], 0.21, isl.id % 2 === 0 ? 'sawtooth' : 'triangle', 0.07, null, 'music', 1450);
      if (this.step % 2 === 0) this.play(bass[(this.step / 2) % bass.length], 0.36, 'sine', 0.11, null, 'music', 640);
      this.step++;
    }, tempo);
  },
  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
};

// ══════ CATALOGS ══════
const CHARS = [
  { id:'vanguard', name:'طليعة النبض', palette:'vanguard', hp:110, spd:340, dmg:24, desc:'متوازن مع صد مرن' },
  { id:'striker',  name:'صياد الشفق',  palette:'striker',  hp:95,  spd:405, dmg:28, desc:'اندفاع خاطف وهجوم مرتفع' },
  { id:'warden',   name:'حارس المدار', palette:'warden',   hp:155, spd:305, dmg:22, desc:'درع عالٍ وقدرة تحمل' }
];
const WEAPONS = [
  { id:'blaster', name:'نبض الفجر',     sprite:'blaster', price:0,   gems:0, rate:0.22, count:1, spread:0,    speed:720, desc:'طلقة دقيقة' },
  { id:'shotgun', name:'مشتت النجوم',   sprite:'shotgun', price:280, gems:1, rate:0.38, count:3, spread:0.16, speed:650, desc:'3 طلقات متفرعة' },
  { id:'laser',   name:'شعاع الفوتون',  sprite:'laser',   price:520, gems:2, rate:0.25, count:1, spread:0,    speed:960, desc:'شعاع خطي قوي' },
  { id:'meteor',  name:'قوس النيزك',    sprite:'meteor',  price:680, gems:2, rate:0.44, count:1, spread:0,    speed:610, desc:'نيزك متوهج' },
  { id:'volt',    name:'موزّع الصواعق', sprite:'volt',    price:760, gems:3, rate:0.20, count:2, spread:0.08, speed:860, desc:'شحنتان سريعتان' }
];
const ABILITY_META = [
  { id:'bomb',   name:'قنبلة نبضية',  price:0,   cd:8,  desc:'تضر الأعداء القريبين' },
  { id:'shield', name:'درع طاقة',     price:250, cd:12, desc:'حماية 4.5 ثانية' },
  { id:'slow',   name:'إبطاء الزمن',  price:350, cd:10, desc:'يبطئ 3 ثوانٍ' },
  { id:'bolt',   name:'صاعقة سلسلة',  price:450, cd:6,  desc:'تضرب حتى 5 أعداء' }
];
const UPGRADES_META = [
  { id:'hp',    name:'درع الهيكل',   price:140, max:6, desc:'+20 صحة' },
  { id:'dmg',   name:'مضاعف النواة', price:170, max:6, desc:'+6 ضرر' },
  { id:'spd',   name:'محرك الدفع',   price:150, max:6, desc:'+25 سرعة' },
  { id:'parry', name:'مكثف الصد',    price:190, max:5, desc:'+25% ارتداد' }
];
const ACHIEVEMENTS = [
  { id:'k10',   name:'أول اشتباك',  desc:'اهزم 10 أعداء',    fn:d=>d.totalKills>=10 },
  { id:'k50',   name:'كاسح المدار', desc:'اهزم 50 عدواً',    fn:d=>d.totalKills>=50 },
  { id:'p5',    name:'سيد الارتداد',desc:'نفّذ 5 عمليات صد',  fn:d=>d.totalParries>=5 },
  { id:'l10',   name:'قاهر الجزر',  desc:'افتح المستوى 10',  fn:d=>d.unlockedLevel>=10 },
  { id:'s2000', name:'نجم الطليعة', desc:'2000 نقطة',         fn:d=>d.bestScore>=2000 }
];
const CHAR_DRAFT_CARDS = [
  { kind:'char', tag:'بطاقة شخصية', name:'نبض الحياة',  desc:'+25 صحة وترميم 45', apply:p=>{p.maxHp+=25;p.hp=Math.min(p.maxHp,p.hp+45);addShockwave(p.x,p.y,74,'#4ade80');spawnParticles(p.x,p.y,'#4ade80',14,190);} },
  { kind:'char', tag:'بطاقة شخصية', name:'خفة مدار',   desc:'+16% سرعة', apply:p=>{p.spd*=1.16;p.dashCdMax=Math.max(0.4,p.dashCdMax*0.78);addShockwave(p.x,p.y,68,'#c084fc');spawnParticles(p.x,p.y,'#c084fc',12,210);} },
  { kind:'char', tag:'بطاقة شخصية', name:'مكثف الطاقة', desc:'+30 طاقة، -18% انتظار', apply:p=>{p.energy=Math.min(100,p.energy+30);for(const k of Object.keys(State.cd))State.cd[k]*=0.82;addShockwave(p.x,p.y,72,'#38f8ff');} },
  { kind:'char', tag:'بطاقة شخصية', name:'نصل الارتداد', desc:'+32% مدى الصد', apply:p=>{p.slashRadius*=1.32;p.parryBonus+=0.32;addShockwave(p.x,p.y,82,'#4ade80');} }
];
function getWeaponDraftCards() {
  const w = WEAPONS.find(i => i.id === Save.data.weapon) || WEAPONS[0];
  return [
    { kind:'weap', tag:`سلاح: ${w.name}`, name:'تواتر الفوهة', desc:`+25% سرعة إطلاق`, apply:p=>{p.fireRateMult*=0.76;addShockwave(p.x,p.y,58,'#fde047');} },
    { kind:'weap', tag:`سلاح: ${w.name}`, name:'نواة الشحن',   desc:`+30% ضرر`, apply:p=>{p.dmgMult+=0.3;addShockwave(p.x,p.y,64,'#fb923c');} },
    { kind:'weap', tag:`سلاح: ${w.name}`, name:'حزمة مزدوجة', desc:`+1 مقذوف`, apply:p=>{p.extraShots+=1;addShockwave(p.x,p.y,66,'#38f8ff');} }
  ];
}

// ══════ ENGINE STATE ══════
const State = {
  running:false, paused:false, stageCleared:false,
  width:360, height:640, dpr:Math.min(window.devicePixelRatio||1,2),
  zoom:1.42, worldW:1600, worldH:900,
  time:0, hitstop:0, slowTimer:0, shake:0,
  shockwaves:[], beams:[], bolts:[],
  camX:0, camY:0,
  levelStage:1, stageKills:0, stageTarget:5, bossSpawned:false,
  score:0, runCoins:0, runGems:0, kills:0,
  xp:0, xpNeed:60, level:1, combo:1, comboTimer:0,
  spawnTimer:0, mentorTimer:4.5,
  player:null, mentor:null, platforms:[],
  enemies:[], projectiles:[], particles:[], pickups:[], popups:[],
  cd:{bomb:0,shield:0,slow:0,bolt:0}, shieldTimer:0,
  input:{left:false,right:false,jump:false,joyX:0,joyY:0},
  stars:[]
};
let selectedWorldsIsland = 1;
let pendingStoryAction = null;

function initStars() {
  State.stars = [0,1,2].map(layer => Array.from({length:48}, (_,i) => ({
    x:((i*173+layer*89)%1000)/1000, y:((i*251+layer*61)%1000)/1000,
    r:1.2+layer*0.95, sp:0.16+layer*0.24, a:0.28+layer*0.24
  })));
}
initStars();

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  State.width  = Math.max(1, Math.floor(rect.width));
  State.height = Math.max(1, Math.floor(rect.height));
  State.dpr    = Math.min(window.devicePixelRatio || 1, 2);
  const aspect = State.width / State.height;
  State.zoom = aspect > 1.2 ? 1.15 : (aspect < 0.7 ? 1.55 : 1.42);
  canvas.width  = Math.floor(State.width  * State.dpr);
  canvas.height = Math.floor(State.height * State.dpr);
  ctx.setTransform(State.dpr, 0, 0, State.dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function buildPlatforms() {
  const groundY = State.worldH - 80;
  const isl = getIslandByLevel(State.levelStage);
  const shift = ((isl.id - 1) % 3) * 22;
  State.platforms = [
    { x:0,           y:groundY,       w:State.worldW, h:80, main:true },
    { x:240+shift,   y:groundY-120,   w:250, h:18, main:false },
    { x:640-shift,   y:groundY-210,   w:280, h:18, main:false },
    { x:1050+shift,  y:groundY-130,   w:255, h:18, main:false }
  ];
}

function createPlayer() {
  const ch = CHARS.find(c => c.id === Save.data.char) || CHARS[0];
  const u = Save.data.upgrades;
  const maxHp = ch.hp + u.hp * 20;
  return {
    id:ch.id, palette:ch.palette, x:State.worldW*0.42, y:State.worldH-130,
    vx:0, vy:0, r:22, facing:1, onGround:false, jumpsLeft:2,
    coyoteTimer:0, jumpBuffer:0, maxHp, hp:maxHp, energy:100,
    baseDmg: ch.dmg + u.dmg * 6, dmgMult:1, fireRateMult:1,
    extraShots:0, parryBonus:0, spd: ch.spd + u.spd * 25,
    slashCd:0, shootCd:0, dashCd:0, dashCdMax:1.0,
    dashTimer:0, parryWindow:0, invuln:0,
    slashRadius:74, slashArc:null, landSquash:0,
    color: ch.palette === 'vanguard' ? '#38f8ff' : ch.palette === 'striker' ? '#ff5cf4' : '#4ade80',
    // State Machine
    state:'idle', stateTimer:0
  };
}
function createMentor() {
  return { x:State.worldW*0.42-54, y:State.worldH-130, vx:0, vy:0, r:19, facing:1, atkCd:1.0, guardPulse:0 };
}
function showMentorTip(msg, duration=3.6) {
  const el = $('mentorBanner'); if (!el) return;
  const tx = $('mentorText'); if (tx) tx.textContent = msg;
  el.classList.remove('hidden');
  State.mentorTimer = duration;
}
function addPopup(x,y,text,color='#38f8ff') { State.popups.push({x,y,text,color,life:0.75}); }
function addShockwave(x,y,maxR,color)        { State.shockwaves.push({x,y,r:8,maxR,color,life:0.28,maxLife:0.28}); }
function addLaserBeam(x1,y1,x2,y2,color)     { State.beams.push({x1,y1,x2,y2,color,life:0.16,maxLife:0.16}); }
function addChainBolt(x1,y1,x2,y2)           { State.bolts.push({x1,y1,x2,y2,life:0.22,maxLife:0.22}); }
function spawnParticles(x,y,color,count=10,speed=220) {
  for (let i=0;i<count;i++) {
    const a = rand(0, Math.PI*2), sp = rand(40, speed);
    State.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,size:rand(3,6.5),color,life:rand(0.25,0.55),maxLife:0.55});
  }
}

function triggerDashOrParry() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;
  if (p.dashCd > 0) return;
  let parriedAny = false;
  for (const pr of State.projectiles) {
    if (pr.fromEnemy && Math.hypot(pr.x-p.x, pr.y-p.y) <= 115) {
      pr.fromEnemy = false; pr.color = '#4ade80';
      pr.vx *= -1.5; pr.vy *= -1.5;
      pr.dmg = p.baseDmg * (1.85 + Save.data.upgrades.parry*0.25 + p.parryBonus);
      pr.life = 2.0; parriedAny = true;
    }
  }
  for (const e of [...State.enemies]) {
    if ((e.state==='windup'||e.state==='attack') && Math.hypot(e.x-p.x, e.y-p.y) <= 106) {
      e.state = 'recover'; e.stateTimer = 0;
      e.vx = (e.x >= p.x ? 1 : -1) * 260;
      damageEnemy(e, p.baseDmg * (1.25 + Save.data.upgrades.parry*0.25 + p.parryBonus), (e.x >= p.x ? 1 : -1) * 260);
      // Break gauge fill
      e.breakGauge = (e.breakGauge || 0) + 34;
      if (e.breakGauge >= 100) {
        e.broken = true; e.breakGauge = 0;
        addPopup(e.x, e.y - e.r - 40, 'BREAK!', '#fde047');
        spawnParticles(e.x, e.y, '#fde047', 18, 300);
      }
      parriedAny = true;
    }
  }
  if (parriedAny) {
    Save.data.totalParries++;
    State.score += 120 * State.combo;
    p.energy = Math.min(100, p.energy + 28);
    State.hitstop = 0.045; State.shake = 10;
    addShockwave(p.x, p.y, 76, '#4ade80');
    Sound.parry();
    addPopup(p.x, p.y - 38, 'PARRY!', '#4ade80');
    spawnParticles(p.x, p.y, '#4ade80', 14, 280);
    showMentorTip('ارتداد رائع! أعد الهجمة أو اضغط أثناء استشفاء العدو.', 3.2);
  }
  p.dashTimer = 0.16; p.invuln = Math.max(p.invuln, 0.24);
  p.parryWindow = 0.22; p.dashCd = p.dashCdMax;
  p.vx = p.facing * (p.spd * 2.55); p.vy = -80;
  addShockwave(p.x, p.y, 44, p.color);
  Sound.dash();
  spawnParticles(p.x, p.y, p.color, 8, 160);
}

function triggerAttack() {
  const p = State.player;
  if (!p || !State.running || State.paused || State.stageCleared) return;
  const w = WEAPONS.find(i => i.id === Save.data.weapon) || WEAPONS[0];
  const isLaser = w.id === 'laser';
  if (p.slashCd <= 0 && !isLaser) {
    p.slashCd = 0.28;
    p.slashArc = { x:p.x, y:p.y, dir:p.facing, r:p.slashRadius*0.88, life:0.12 };
    Sound.slash();
    const meleeDmg = p.baseDmg * p.dmgMult * (State.combo >= 6 ? 1.35 : 1);
    for (const e of [...State.enemies]) {
      const dx = e.x - p.x, dy = e.y - p.y;
      if (Math.hypot(dx, dy) <= p.slashRadius*0.88 + e.r && dx * p.facing >= -16) {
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
      for (const offY of beamOffsets) addLaserBeam(startX, startY+offY, endX, startY+offY, '#fb7185');
      spawnParticles(startX + p.facing*12, startY, '#fb7185', 6, 180);
      for (const e of [...State.enemies]) {
        const withinX = p.facing > 0 ? (e.x >= startX-10 && e.x <= endX+e.r) : (e.x <= startX+10 && e.x >= endX-e.r);
        if (withinX && Math.abs(e.y - startY) <= e.r + 24 + p.extraShots*6) {
          damageEnemy(e, p.baseDmg * (1.25 + p.extraShots*0.22) * p.dmgMult, p.facing * 185);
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
    const orbColor = w.id==='shotgun'?'#fbbf24':w.id==='meteor'?'#fb923c':w.id==='volt'?'#fde047':p.color;
    const totalShots = w.count + p.extraShots;
    const spreadStep = totalShots > 1 ? Math.max(0.08, w.spread || 0.09) : 0;
    for (let i = 0; i < totalShots; i++) {
      const offset = totalShots === 1 ? 0 : (i - (totalShots-1)/2) * spreadStep;
      const ang = baseAngle + offset;
      State.projectiles.push({
        x:startX, y:startY,
        vx:Math.cos(ang)*w.speed, vy:Math.sin(ang)*w.speed,
        r:w.id==='meteor'?11+Math.min(4,p.extraShots):w.id==='shotgun'?6:7,
        dmg: p.baseDmg * (w.id==='meteor'?1.45:w.id==='volt'?0.65:0.85) * p.dmgMult,
        fromEnemy:false, color:orbColor, trail:[], life:1.35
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
    Sound.explode();
    spawnParticles(p.x, p.y, '#fde047', 28, 380);
    spawnParticles(p.x, p.y, '#fb7185', 16, 260);
    for (const e of [...State.enemies]) {
      if (Math.hypot(e.x-p.x, e.y-p.y) <= 270) damageEnemy(e, p.baseDmg*2.2, (e.x>=p.x?1:-1)*320);
    }
  } else if (id === 'shield') {
    State.cd.shield = 12; State.shieldTimer = 4.5;
    p.invuln = Math.max(p.invuln, 1.0);
    addShockwave(p.x, p.y, 76, '#38f8ff');
    spawnParticles(p.x, p.y, '#38f8ff', 16, 210);
    Sound.parry(); toast('درع الطاقة نشط');
  } else if (id === 'slow') {
    State.cd.slow = 10; State.slowTimer = 3.0;
    addShockwave(p.x, p.y, 210, '#c084fc');
    spawnParticles(p.x, p.y, '#e879f9', 18, 190);
    Sound.play(320, 0.25, 'sine', 0.14, 150);
    toast('تباطؤ الزمن مفعل');
  } else if (id === 'bolt') {
    State.cd.bolt = 6; Sound.bolt();
    const near = [...State.enemies].sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,5);
    let prevX = p.x, prevY = p.y - 6;
    for (const e of near) {
      addChainBolt(prevX, prevY, e.x, e.y);
      prevX = e.x; prevY = e.y;
      damageEnemy(e, p.baseDmg*1.7, 0);
      addShockwave(e.x, e.y, 52, '#fde047');
      spawnParticles(e.x, e.y, '#fde047', 12, 240);
    }
  }
}

// ══════ 6 ENEMY TYPES ══════
const ENEMY_TYPES = [
  { id:'rusher',   sprite:'rusher',   hp:40, r:20, spd:235, dmg:12, color:'#ef4444' },
  { id:'jumper',   sprite:'jumper',   hp:50, r:20, spd:215, dmg:14, color:'#f59e0b' },
  { id:'shooter',  sprite:'shooter',  hp:46, r:20, spd:130, dmg:13, color:'#a855f7' },
  { id:'shielder', sprite:'shielder', hp:70, r:22, spd:110, dmg:15, color:'#3b82f6', hasShield:true },
  { id:'dasher',   sprite:'dasher',   hp:35, r:18, spd:320, dmg:16, color:'#f97316' },
  { id:'bomber',   sprite:'bomber',   hp:55, r:21, spd:140, dmg:18, color:'#ea580c' },
];

function spawnEnemy(forceBoss=false) {
  const p = State.player;
  if (!p || State.stageCleared) return;
  const isl = getIslandByLevel(State.levelStage);
  const side = Math.random() < 0.5 ? -1 : 1;
  const spawnOnPlat = !forceBoss && Math.random() < 0.28 && State.platforms.length > 1;
  const chosenPlat = spawnOnPlat ? State.platforms[1 + Math.floor(Math.random() * (State.platforms.length - 1))] : null;
  const x = chosenPlat ? rand(chosenPlat.x + 24, chosenPlat.x + chosenPlat.w - 24) : clamp(p.x + side * rand(180, 320), 90, State.worldW - 90);
  const y = chosenPlat ? chosenPlat.y - 28 : State.worldH - 130;
  const isBoss = forceBoss || (State.levelStage % 10 === 0 && !State.bossSpawned);
  const scale = 1 + (State.levelStage - 1) * 0.08;

  let kind, cfg;
  if (isBoss) {
    kind = 'boss';
    cfg = { hp:290*scale, r:36, spd:165, color:isl.bossColor, dmg:20 };
    State.bossSpawned = true;
    showMentorTip(`حذار! ${isl.bossName} دخل الساحة — راقب تحضيره وارتدّ ضرباته!`, 4.2);
  } else {
    const pool = ENEMY_TYPES.filter(t => {
      if (State.levelStage < 15) return ['rusher','jumper','shooter'].includes(t.id);
      if (State.levelStage < 35) return t.id !== 'bomber';
      return true;
    });
    const t = pool[Math.floor(Math.random() * pool.length)];
    kind = t.id;
    cfg = { hp:t.hp*scale, r:t.r, spd:t.spd*Math.min(1.45,1+State.levelStage*0.012), color:t.color, dmg:t.dmg };
  }

  State.enemies.push({
    kind, islandId:isl.id, x, y, vx:0, vy:0,
    r:cfg.r, hp:cfg.hp, maxHp:cfg.hp, spd:cfg.spd, dmg:cfg.dmg, color:cfg.color,
    state:'chase', stateTimer:0, bossPattern:0, enraged:false, hitFlash:0,
    onGround:false, stridePhase: rand(0, Math.PI*2),
    breakGauge:0, broken:false, hasShield: kind==='shielder'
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
    if (State.bossSpawned && !State.enemies.some(e => e.kind === 'boss')) { completeStage(); return true; }
  } else if (State.stageKills >= State.stageTarget) { completeStage(); return true; }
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
  e.hp -= amount; e.hitFlash = 0.09; e.vx += knockX;
  if (e.broken) { e.hp -= amount * 0.5; } // ضرر مضاعف عند الكسر
  if (e.kind === 'boss' && !e.enraged && e.hp > 0 && e.hp <= e.maxHp*0.5) {
    e.enraged = true; e.spd *= 1.24;
    addShockwave(e.x, e.y, 120, '#ff4d6d');
    spawnParticles(e.x, e.y, '#ff4d6d', 24, 320);
    addPopup(e.x, e.y - e.r - 34, 'غضب الزعيم!', '#ff4d6d');
    showMentorTip('الزعيم دخل مرحلة الغضب! هجماته أسرع.', 3.6);
  }
  addPopup(e.x, e.y - e.r - 22, Math.round(amount), '#fde047');
  spawnParticles(e.x, e.y, e.color, 6, 170);
  if (e.hp <= 0) {
    const idx = State.enemies.indexOf(e);
    if (idx !== -1) State.enemies.splice(idx, 1);
    State.kills++; State.stageKills++;
    State.combo = Math.min(12, State.combo + 1);
    State.comboTimer = 3.2;
    State.score += (e.kind==='boss'?500:95) * State.combo;
    State.runCoins += e.kind==='boss' ? 40 : 8;
    if (e.kind==='boss' || Math.random() < 0.08) State.runGems++;
    State.xp += e.kind==='boss' ? 45 : 14;
    addShockwave(e.x, e.y, e.kind==='boss'?110:52, e.color);
    Sound.explode();
    spawnParticles(e.x, e.y, e.color, e.kind==='boss'?32:14, 290);
    if (Math.random() < 0.35) {
      State.pickups.push({ x:e.x, y:e.y-10, vy:-190, kind: Math.random()<0.55?'coin':'heal', life:10 });
    }
    if (State.xp >= State.xpNeed) {
      State.xp -= State.xpNeed; State.level++;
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
  if (State.mentor && State.mentor.guardPulse <= 0 && Math.random() < 0.28) {
    State.mentor.guardPulse = 0.45;
    addShockwave(State.mentor.x, State.mentor.y, 56, '#4ade80');
    addPopup(State.mentor.x, State.mentor.y - 28, 'حماية المرشد!', '#4ade80');
    showMentorTip('تصدّيتُ لهجمة قريبة! استخدم الاندفاع أو الصد.', 3.2);
    return;
  }
  p.hp = Math.max(0, p.hp - dmg);
  p.invuln = 0.75;
  State.combo = 1; State.shake = 12; State.hitstop = 0.035;
  addShockwave(p.x, p.y, 48, '#ff4d6d');
  Sound.hit();
  spawnParticles(p.x, p.y, '#ff4d6d', 12, 220);
  if (p.hp < p.maxHp*0.35) showMentorTip('صحتك منخفضة! اجمع كرات الشفاء أو فعّل درع الطاقة.', 3.4);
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
    if (pr.fromEnemy && m.guardPulse <= 0 && Math.hypot(pr.x-m.x, pr.y-m.y) < 46) {
      pr.fromEnemy = false; pr.color = '#4ade80';
      pr.vx *= -1.25; pr.vy *= -1.25; pr.dmg = p.baseDmg * 0.75;
      m.guardPulse = 0.35;
      addShockwave(m.x, m.y, 42, '#4ade80');
      Sound.play(920, 0.07, 'sine', 0.1, 1320);
    }
  }
  if (m.atkCd <= 0 && State.enemies.length > 0) {
    const target = State.enemies.find(e => Math.hypot(e.x-m.x, e.y-m.y) < 320);
    if (target) {
      m.atkCd = 1.45;
      const ang = Math.atan2(target.y-m.y, target.x-m.x);
      State.projectiles.push({
        x:m.x+m.facing*18, y:m.y-4,
        vx:Math.cos(ang)*580, vy:Math.sin(ang)*580,
        r:5.5, dmg:p.baseDmg*0.5, fromEnemy:false, color:'#4ade80', trail:[], life:0.85
      });
    }
  }
  const mPrevY = m.y;
  m.vy += 1650 * dt;
  m.x = clamp(m.x + m.vx * dt, m.r+16, State.worldW - m.r - 16);
  m.y += m.vy * dt;
  for (const pl of State.platforms) {
    const withinX = m.x + m.r*0.5 > pl.x && m.x - m.r*0.5 < pl.x + pl.w;
    if (withinX && m.vy >= 0 && mPrevY + m.r <= pl.y + 10 && m.y + m.r >= pl.y) {
      m.y = pl.y - m.r; m.vy = 0;
    }
  }
}

function stepSimulation(dt) {
  const p = State.player;
  if (!p || State.stageCleared) return;
  State.time += dt;
  if (State.mentorTimer > 0) {
    State.mentorTimer -= dt;
    if (State.mentorTimer <= 0 && $('mentorBanner')) $('mentorBanner').classList.add('hidden');
  }
  if (State.comboTimer > 0) { State.comboTimer -= dt; if (State.comboTimer <= 0) State.combo = 1; }
  for (const k of Object.keys(State.cd)) if (State.cd[k] > 0) State.cd[k] = Math.max(0, State.cd[k] - dt);
  if (State.shieldTimer > 0) State.shieldTimer = Math.max(0, State.shieldTimer - dt);
  if (State.slowTimer > 0) State.slowTimer = Math.max(0, State.slowTimer - dt);

  p.slashCd = Math.max(0, p.slashCd - dt);
  p.shootCd = Math.max(0, p.shootCd - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.invuln = Math.max(0, p.invuln - dt);
  p.parryWindow = Math.max(0, p.parryWindow - dt);
  p.landSquash = Math.max(0, p.landSquash - dt * 5);
  if (p.slashArc) {
    p.slashArc.life -= dt; p.slashArc.x = p.x; p.slashArc.y = p.y;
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
      p.state = 'run';
    } else {
      p.vx = lerp(p.vx, 0, Math.min(1, dt * 14));
      p.state = 'idle';
    }
    p.vy += 1750 * dt;
  }

  p.coyoteTimer = p.onGround ? 0.1 : Math.max(0, p.coyoteTimer - dt);
  if (State.input.jump) p.jumpBuffer = 0.14;
  else p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

  if (p.jumpBuffer > 0 && (p.onGround || p.coyoteTimer > 0 || p.jumpsLeft > 0)) {
    p.vy = -660;
    p.onGround = false; p.coyoteTimer = 0;
    p.jumpsLeft = Math.max(0, p.jumpsLeft - 1);
    p.jumpBuffer = 0;
    addShockwave(p.x, p.y + 18, 28, p.color);
    Sound.play(380, 0.08, 'sine', 0.1, 620);
    p.state = 'jump';
  }

  const wasOnGround = p.onGround;
  p.x = clamp(p.x + p.vx * dt, p.r + 16, State.worldW - p.r - 16);
  const prevY = p.y;
  p.y += p.vy * dt;
  p.onGround = false;
  for (const pl of State.platforms) {
    const withinX = p.x + p.r*0.6 > pl.x && p.x - p.r*0.6 < pl.x + pl.w;
    if (withinX && p.vy >= 0 && prevY + p.r <= pl.y + 10 && p.y + p.r >= pl.y) {
      if (!wasOnGround && p.vy > 220) p.landSquash = 1;
      p.y = pl.y - p.r; p.vy = 0;
      p.onGround = true; p.jumpsLeft = 2;
      p.state = 'idle';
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

    // Break gauge decay
    if (e.breakGauge > 0) e.breakGauge = Math.max(0, e.breakGauge - dt * 8);
    if (e.broken) { e.broken = false; e.breakGauge = 0; }

    if (e.state === 'chase') {
      const dir = dx >= 0 ? 1 : -1;
      const spdMult = e.kind === 'shooter' && distX < 180 ? -0.65 : 1;
      e.vx = lerp(e.vx, dir * e.spd * spdMult, Math.min(1, enemyDt * 8));
      if ((e.kind === 'jumper' || e.kind === 'shooter') && dy < -65 && distX < 340 && e.stateTimer > 1.2 && e.onGround) {
        e.vy = -620; e.onGround = false; e.stateTimer = 0;
      }
      if (e.kind === 'boss' && e.stateTimer > (e.enraged ? 1.0 : 1.35)) {
        e.bossPattern = (e.bossPattern + 1) % 3;
        e.state = 'windup'; e.stateTimer = 0;
      } else if ((e.kind === 'shooter' && distX < 470 && e.stateTimer > 1.45) ||
                 ((e.kind === 'rusher' || e.kind === 'jumper' || e.kind === 'shielder' || e.kind === 'dasher' || e.kind === 'bomber') && distX < 255 && e.stateTimer > 1.35)) {
        e.state = 'windup'; e.stateTimer = 0;
      }
    } else if (e.state === 'windup') {
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 14));
      if (e.stateTimer >= (e.kind === 'boss' && e.enraged ? 0.32 : 0.42)) {
        e.state = 'attack'; e.stateTimer = 0;
        const dir = dx >= 0 ? 1 : -1;
        if (e.kind === 'shooter') {
          const ang = Math.atan2(p.y - e.y, p.x - e.x);
          State.projectiles.push({ x:e.x, y:e.y, vx:Math.cos(ang)*340, vy:Math.sin(ang)*340, r:6.5, dmg:e.dmg, fromEnemy:true, color:'#f472b6', trail:[], life:2.6 });
        } else if (e.kind === 'bomber') {
          State.projectiles.push({ x:e.x, y:e.y-10, vx:dir*220, vy:-380, r:9, dmg:e.dmg, fromEnemy:true, color:'#ea580c', trail:[], life:3.0, isBomb:true });
        } else if (e.kind === 'boss') {
          if (e.bossPattern === 0) { e.vx = dir * (e.spd * (e.enraged ? 3.05 : 2.65)); }
          else if (e.bossPattern === 1) { e.vy = -620; e.vx = dir * (e.spd * 1.45); addShockwave(e.x, e.y + e.r, 85, e.color); }
          else {
            const spreads = e.enraged ? [-0.32,-0.11,0.11,0.32] : [-0.22,0,0.22];
            for (const spread of spreads) {
              const ang = Math.atan2(p.y - e.y, p.x - e.x) + spread;
              State.projectiles.push({ x:e.x, y:e.y-6, vx:Math.cos(ang)*(e.enraged?365:310), vy:Math.sin(ang)*(e.enraged?365:310), r:7, dmg:e.dmg*0.85, fromEnemy:true, color:e.color, trail:[], life:2.8 });
            }
          }
        } else if (e.kind === 'jumper') { e.vy = -560; e.onGround = false; e.vx = dir * (e.spd * 1.9); }
        else if (e.kind === 'dasher') { e.vx = dir * (e.spd * 2.8); }
        else { e.vx = dir * (e.spd * 2.45); }
      }
    } else if (e.state === 'attack') {
      if (e.stateTimer >= 0.3) { e.state = 'recover'; e.stateTimer = 0; }
    } else if (e.state === 'recover') {
      e.vx = lerp(e.vx, 0, Math.min(1, enemyDt * 9));
      if (e.stateTimer >= (e.kind === 'boss' ? (e.enraged ? 0.38 : 0.55) : 0.45)) {
        e.state = 'chase'; e.stateTimer = 0;
      }
    }

    const ePrevY = e.y;
    e.vy += 1650 * enemyDt;
    e.x = clamp(e.x + e.vx * enemyDt, e.r + 16, State.worldW - e.r - 16);
    e.y += e.vy * enemyDt;
    e.onGround = false;
    for (const pl of State.platforms) {
      const withinX = e.x + e.r*0.5 > pl.x && e.x - e.r*0.5 < pl.x + pl.w;
      if (withinX && e.vy >= 0 && ePrevY + e.r <= pl.y + 10 && e.y + e.r >= pl.y) {
        e.y = pl.y - e.r; e.vy = 0; e.onGround = true;
      }
    }
    if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) damagePlayer(e.dmg);
  }

  State.projectiles = State.projectiles.filter(pr => {
    const m = pr.fromEnemy && State.slowTimer > 0 ? 0.42 : 1;
    if (!pr.trail) pr.trail = [];
    pr.trail.push({ x:pr.x, y:pr.y });
    if (pr.trail.length > 6) pr.trail.shift();
    pr.x += pr.vx * dt * m;
    pr.y += pr.vy * dt * m;
    pr.life -= dt;
    if (pr.life <= 0) {
      if (pr.isBomb) {
        addShockwave(pr.x, pr.y, 80, '#ea580c');
        spawnParticles(pr.x, pr.y, '#ea580c', 16, 250);
        if (Math.hypot(pr.x-p.x, pr.y-p.y) < 80) damagePlayer(pr.dmg);
      }
      return false;
    }
    if (pr.fromEnemy) {
      if (Math.hypot(pr.x-p.x, pr.y-p.y) < pr.r + p.r) { damagePlayer(pr.dmg); return false; }
    } else {
      for (const e of [...State.enemies]) {
        if (Math.hypot(pr.x-e.x, pr.y-e.y) < pr.r + e.r) {
          if (e.hasShield && !e.broken && pr.vx * (e.x - p.x) > 0) {
            // الدرع يصد المقذوفات الأمامية
            addPopup(e.x, e.y - e.r - 20, 'BLOCK', '#3b82f6');
            return false;
          }
          damageEnemy(e, pr.dmg, (pr.vx >= 0 ? 1 : -1) * 140);
          return true;
        }
      }
    }
    return true;
  });

  State.particles = State.particles.filter(pt => {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += 320 * dt; pt.life -= dt;
    return pt.life > 0;
  });
  State.shockwaves = State.shockwaves.filter(sw => { sw.r = lerp(sw.r, sw.maxR, Math.min(1, dt*14)); sw.life -= dt; return sw.life > 0; });
  State.beams = State.beams.filter(bm => { bm.life -= dt; return bm.life > 0; });
  State.bolts = State.bolts.filter(bl => { bl.life -= dt; return bl.life > 0; });

  State.pickups = State.pickups.filter(pk => {
    pk.vy += 900 * dt;
    pk.y = Math.min(State.worldH - 92, pk.y + pk.vy * dt);
    pk.life -= dt;
    if (Math.hypot(pk.x-p.x, pk.y-p.y) < p.r + 18) {
      if (pk.kind === 'coin') { State.runCoins += 10; addPopup(p.x, p.y-30, '+10 🪙', '#fde047'); }
      else { p.hp = Math.min(p.maxHp, p.hp + 25); addPopup(p.x, p.y-30, '+25 ❤', '#4ade80'); }
      Sound.pickup(); return false;
    }
    return pk.life > 0;
  });

  State.popups = State.popups.filter(pop => { pop.y -= 38 * dt; pop.life -= dt; return pop.life > 0; });

  const viewW = State.width / State.zoom;
  const viewH = State.height / State.zoom;
  const targetFocus = p.hp > 0 ? p : { x: State.camX + viewW/2, y: State.camY + viewH/2, facing: 1 };
  const targetCamX = clamp(targetFocus.x + targetFocus.facing * 42 - viewW * 0.45, 0, Math.max(0, State.worldW - viewW));
  const targetCamY = clamp(targetFocus.y - viewH * 0.65, 0, Math.max(0, State.worldH - viewH));
  State.camX = lerp(State.camX, targetCamX, Math.min(1, dt * 9));
  State.camY = lerp(State.camY, targetCamY, Math.min(1, dt * 8.5));
  State.shake = Math.max(0, State.shake - dt * 35);

  const isl = getIslandByLevel(State.levelStage);
  if ($('hpVal'))       $('hpVal').textContent = Math.ceil(p.hp);
  if ($('maxHpVal'))    $('maxHpVal').textContent = p.maxHp;
  if ($('energyVal'))   $('energyVal').textContent = Math.round(p.energy);
  if ($('hpBar'))       $('hpBar').style.width = `${(p.hp/p.maxHp)*100}%`;
  if ($('energyBar'))   $('energyBar').style.width = `${clamp(p.energy,0,100)}%`;
  if ($('xpBar'))       $('xpBar').style.width = `${(State.xp/State.xpNeed)*100}%`;
  if ($('stageHudTitle')) $('stageHudTitle').textContent = `المستوى ${State.levelStage}/100`;
  if ($('stageHudSub'))   $('stageHudSub').textContent = State.levelStage % 10 === 0 ? `زعيم: ${isl.bossName}` : `${isl.name} • ${Math.min(State.stageKills, State.stageTarget)}/${State.stageTarget}`;
  if ($('lvVal'))     $('lvVal').textContent = State.level;
  if ($('comboVal'))  $('comboVal').textContent = `x${State.combo}`;
  if ($('scoreVal'))  $('scoreVal').textContent = State.score;
  if ($('coinVal'))   $('coinVal').textContent = Save.data.coins + State.runCoins;
  if ($('gemVal'))    $('gemVal').textContent = Save.data.gems + State.runGems;

  for (const ab of ABILITY_META) {
    const btn = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
    if (!btn) continue;
    const cdEl = btn.querySelector('.cd');
    if (cdEl) cdEl.style.transform = `scaleY(${clamp(State.cd[ab.id] / ab.cd, 0, 1)})`;
  }
}

// ══════ DRAW ══════
function drawEnemy(e) {
  const dir = State.player && State.player.x < e.x ? -1 : 1;
  const s = e.kind === 'boss' ? 1.6 : 1.05;
  const map = e.kind === 'boss' ? BOSS_SPRITES[e.islandId] : SPRITES[e.kind];
  const palKey = e.kind === 'boss' ? 'boss' + e.islandId : e.kind;
  const palette = PALETTES[palKey] || PALETTES.rusher;

  // هالة
  if (e.enraged) {
    ctx.strokeStyle = 'rgba(255,77,109,0.75)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 13 + Math.sin(State.time*18)*2.5, 0, Math.PI*2); ctx.stroke();
  }

  // وميض التحضير
  if (e.state === 'windup') {
    const ratio = clamp(e.stateTimer / 0.42, 0, 1);
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 16 - ratio*6, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - e.r - 36); ctx.lineTo(e.x - 6, e.y - e.r - 25); ctx.lineTo(e.x + 6, e.y - e.r - 25);
    ctx.closePath(); ctx.fill();
  }

  // Break gauge bar
  if (e.breakGauge > 0) {
    const bw = e.r * 1.9;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(e.x - bw/2, e.y - e.r - 30, bw, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(e.x - bw/2, e.y - e.r - 30, bw * (e.breakGauge/100), 4);
  }

  // Sprite
  if (map) {
    const px = e.x - (map[0].length * s) / 2;
    const py = e.y - (map.length * s) / 2 + 4;
    if (e.hitFlash > 0) {
      const flashPal = {};
      for (const k of Object.keys(palette)) flashPal[k] = '#ffffff';
      drawSprite(map, flashPal, px, py, s, dir < 0);
    } else {
      drawSprite(map, palette, px, py, s, dir < 0);
    }
  }

  // شريط الصحة
  const bw = e.r * 1.9;
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(e.x - bw/2, e.y - e.r - 22, bw, 4.8);
  ctx.fillStyle = e.enraged ? '#ff4d6d' : (e.kind === 'boss' ? '#facc15' : '#ff4d6d');
  ctx.fillRect(e.x - bw/2, e.y - e.r - 22, bw * clamp(e.hp/e.maxHp, 0, 1), 4.8);
}

function drawPlayer(p) {
  if (p.hp <= 0) return;
  const map = SPRITES.vanguard;
  const palette = PALETTES[p.palette] || PALETTES.vanguard;
  const s = 1.15;
  const px = p.x - (map[0].length * s) / 2;
  const py = p.y - (map.length * s) / 2 + 4;

  if (p.invuln > 0 && Math.floor(State.time * 24) % 2 === 0) ctx.globalAlpha = 0.5;
  drawSprite(map, palette, px, py, s, p.facing < 0);
  ctx.globalAlpha = 1;

  // السلاح في اليد
  if (p.shootCd > 0 || p.state === 'idle' || p.state === 'run') {
    const w = WEAPONS.find(i => i.id === Save.data.weapon) || WEAPONS[0];
    const ws = WEAPON_SPRITES[w.sprite];
    const wp = PALETTES[w.sprite];
    if (ws && wp) {
      const handX = p.facing > 0 ? p.x + 8 : p.x - 8 - ws[0].length * 1.2;
      const handY = p.y - 4;
      drawSprite(ws, wp, handX, handY, 1.2, p.facing < 0);
    }
  }

  // درع
  if (State.shieldTimer > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56,248,255,0.9)';
    ctx.fillStyle = 'rgba(56,248,255,0.1)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 14 + Math.sin(State.time*12)*1.5, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

function drawMentor(m) {
  const map = SPRITES.mentor;
  const palette = PALETTES.mentor;
  const s = 1.0;
  const px = m.x - (map[0].length * s) / 2;
  const py = m.y - (map.length * s) / 2 + 4;

  // هالة الدرع
  if (m.guardPulse > 0) {
    ctx.strokeStyle = 'rgba(134,239,172,0.55)';
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(m.x, m.y, 18, -0.95, 0.95); ctx.stroke();
  }

  drawSprite(map, palette, px, py, s, m.facing < 0);
}

function renderFrame() {
  const isl = getIslandByLevel(State.running ? State.levelStage : Save.data.unlockedLevel);

  // ═══ PARALLAX 3 LAYERS ═══
  // Layer 1: تدرج + سديم
  const bg = ctx.createLinearGradient(0, 0, 0, State.height);
  bg.addColorStop(0, isl.bgTop); bg.addColorStop(0.55, isl.bgMid); bg.addColorStop(1, isl.bgTop);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, State.width, State.height);

  const neb = ctx.createRadialGradient(State.width*0.25, State.height*0.28, 12, State.width*0.25, State.height*0.28, State.width*0.48);
  neb.addColorStop(0, `${isl.accent}28`);
  neb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb; ctx.fillRect(0, 0, State.width, State.height);

  // Layer 2: نجوم بعيدة (parallax 0.15)
  const driftX = State.running ? State.camX * 0.15 : State.time * 8;
  const driftY = State.running ? State.camY * 0.15 : Math.sin(State.time * 0.5) * 6;
  for (const layer of [State.stars[0]]) {
    for (const s of layer) {
      const sx = (((s.x * State.width * 1.6 - driftX * s.sp) % State.width) + State.width) % State.width;
      const sy = (((s.y * State.height * 1.4 - driftY * s.sp) % State.height) + State.height) % State.height;
      const tw = s.a * (0.75 + 0.25 * Math.sin(State.time * 4 + s.x * 40));
      ctx.fillStyle = `rgba(215,242,255,${tw})`;
      ctx.beginPath(); ctx.arc(sx, sy, s.r, 0, Math.PI*2); ctx.fill();
    }
  }

  // Layer 3: نجوم قريبة (parallax 0.4 + 0.65) — داخل الكاميرا
  ctx.save();
  const shX = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  const shY = State.shake > 0 ? rand(-State.shake, State.shake) : 0;
  ctx.scale(State.zoom, State.zoom);
  ctx.translate(-State.camX + shX, -State.camY + shY);

  for (const layer of [State.stars[1], State.stars[2]]) {
    for (const s of layer) {
      const sx = (((s.x * State.worldW - State.camX * s.sp) % State.worldW) + State.worldW) % State.worldW;
      const sy = (((s.y * State.worldH - State.camY * s.sp) % State.worldH) + State.worldH) % State.worldH;
      const tw = s.a * (0.75 + 0.25 * Math.sin(State.time * 4 + s.x * 40));
      ctx.fillStyle = `rgba(215,242,255,${tw})`;
      ctx.beginPath(); ctx.arc(sx, sy, s.r, 0, Math.PI*2); ctx.fill();
    }
  }

  // خلفية معمارية
  for (let gx = 180; gx < State.worldW; gx += 360) {
    ctx.fillStyle = 'rgba(24, 40, 82, 0.42)';
    ctx.fillRect(gx, State.worldH - 260, 28, 180);
    ctx.fillRect(gx - 12, State.worldH - 268, 52, 10);
    ctx.fillStyle = `${isl.accent}28`;
    ctx.fillRect(gx + 11, State.worldH - 245, 6, 150);
  }

  // منصات
  for (const pl of State.platforms) {
    ctx.fillStyle = isl.platBody; ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(pl.x, pl.y + pl.h - 4, pl.w, 4);
    ctx.fillStyle = isl.platTop; ctx.fillRect(pl.x, pl.y, pl.w, 4);
    if (!pl.main) {
      ctx.fillStyle = isl.platBody;
      ctx.fillRect(pl.x + 28, pl.y + pl.h, 14, 16);
      ctx.fillRect(pl.x + pl.w - 42, pl.y + pl.h, 14, 16);
    }
  }
  for (const pk of State.pickups) {
    ctx.save(); ctx.translate(pk.x, pk.y);
    ctx.fillStyle = pk.kind === 'coin' ? '#fde047' : '#4ade80';
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(9, 0); ctx.lineTo(0, 9); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  if (State.mentor) drawMentor(State.mentor);
  for (const e of State.enemies) drawEnemy(e);
  if (State.player) drawPlayer(State.player);

  // مؤثرات
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const bm of State.beams) {
    const a = clamp(bm.life / bm.maxLife, 0, 1);
    ctx.globalAlpha = a * 0.55; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 20 * a; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
    ctx.globalAlpha = a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * a;
    ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
  }
  for (const bl of State.bolts) {
    const a = clamp(bl.life / bl.maxLife, 0, 1);
    ctx.globalAlpha = a; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bl.x1, bl.y1);
    ctx.lineTo(lerp(bl.x1, bl.x2, 0.5) + rand(-12, 12), lerp(bl.y1, bl.y2, 0.5) + rand(-12, 12));
    ctx.lineTo(bl.x2, bl.y2);
    ctx.stroke();
  }
  for (const sw of State.shockwaves) {
    const a = clamp(sw.life / sw.maxLife, 0, 1);
    ctx.globalAlpha = a * 0.45; ctx.strokeStyle = sw.color; ctx.lineWidth = 5 * a;
    ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI*2); ctx.stroke();
  }
  for (const pr of State.projectiles) {
    if (pr.trail && pr.trail.length > 1) {
      for (let i = 0; i < pr.trail.length; i++) {
        const t = pr.trail[i], ratio = (i + 1) / pr.trail.length;
        ctx.globalAlpha = ratio * 0.35;
        ctx.fillStyle = pr.color;
        ctx.beginPath(); ctx.arc(t.x, t.y, pr.r * ratio * 0.9, 0, Math.PI*2); ctx.fill();
      }
    }
    ctx.globalAlpha = 0.92; ctx.fillStyle = pr.color;
    ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r * 0.42, 0, Math.PI*2); ctx.fill();
  }
  for (const pt of State.particles) {
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1) * 0.85;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size/2, pt.y - pt.size/2, pt.size, pt.size);
  }
  ctx.restore();

  ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
  for (const pop of State.popups) {
    ctx.globalAlpha = clamp(pop.life / 0.75, 0, 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Vignette
  if (State.running && State.player && State.player.hp > 0 && State.player.hp < State.player.maxHp*0.3) {
    const pulse = 0.14 + 0.08 * Math.sin(State.time * 7);
    const vig = ctx.createRadialGradient(State.width*0.5, State.height*0.5, Math.min(State.width, State.height)*0.25, State.width*0.5, State.height*0.5, Math.max(State.width, State.height)*0.72);
    vig.addColorStop(0, 'rgba(244,63,94,0)');
    vig.addColorStop(1, `rgba(244,63,94,${pulse})`);
    ctx.fillStyle = vig; ctx.fillRect(0, 0, State.width, State.height);
  }
}

// ══════ LOOP ══════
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

// ══════ UI (مختصر — نفس المنطق السابق) ══════
function toast(msg) {
  const t = $('toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._tm);
  toast._tm = setTimeout(() => t.classList.remove('show'), 1700);
}
function hideToast() { const t = $('toast'); if (t) { t.classList.remove('show'); clearTimeout(toast._tm); } }

function showOverlay(id) {
  document.querySelectorAll('.overlay').forEach(s => s.classList.add('hidden'));
  if (id && $(id)) $(id).classList.remove('hidden');
}

function openStoryForIsland(islId, afterFn) {
  const isl = ISLANDS.find(i => i.id === islId) || ISLANDS[0];
  pendingStoryAction = afterFn || (() => { refreshMenu(); showOverlay('screenMenu'); });
  if ($('storyBadge'))     $('storyBadge').textContent = isl.id === 1 ? 'المستوى 1 • البداية' : `الجزيرة ${isl.id}/10 • ${(isl.id-1)*10+1}–${isl.id*10}`;
  if ($('storyTitle'))     $('storyTitle').textContent = `جزيرة ${isl.name}`;
  if ($('storyArtBox'))    $('storyArtBox').innerHTML = buildStorySceneSvg(isl);
  if ($('storyMentorLine'))$('storyMentorLine').textContent = `المرشد: "${isl.mentorLine}"`;
  if ($('storyNarrative')) $('storyNarrative').textContent = isl.story;
  showOverlay('screenStory');
}

function buildStorySceneSvg(isl) {
  return `<svg viewBox="0 0 520 146"><defs><linearGradient id="scBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${isl.bgTop}"/><stop offset="100%" stop-color="${isl.bgMid}"/></linearGradient></defs><rect width="520" height="146" fill="url(#scBg)"/><circle cx="100" cy="38" r="34" fill="${isl.accent}" opacity="0.22"/><circle cx="420" cy="44" r="40" fill="${isl.bossColor}" opacity="0.22"/><rect x="0" y="106" width="520" height="40" fill="${isl.platBody}"/><line x1="0" y1="106" x2="520" y2="106" stroke="${isl.platTop}" stroke-width="3"/></svg>`;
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
  if ($('islandGateInfo')) $('islandGateInfo').innerHTML = `
    <span>بوابة الزعيم (${curIsl.id*10} — ${curIsl.bossName}): <strong>${earned} / ${curIsl.gateStars} ★</strong></span>
    <span>${bossUnlocked ? '✅ مفتوحة' : `🔒 اجمع ${curIsl.gateStars} نجوم`}</span>
  `;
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
    tile.innerHTML = `<span class="num">${lv}</span><span class="stars">${starText}</span><span class="tag-mini">${isBoss ? curIsl.bossName : `م${i+1}`}</span>`;
    tile.onclick = () => {
      if (!unlocked) { toast(isBoss ? `تحتاج ${curIsl.gateStars} نجوم` : 'أنهِ السابق أولاً'); return; }
      beginStage(lv);
    };
    grid.appendChild(tile);
  }
}

function refreshMenu() {
  if ($('menuCoins'))  $('menuCoins').textContent = Save.data.coins;
  if ($('menuGems'))   $('menuGems').textContent  = Save.data.gems;
  if ($('menuBest'))   $('menuBest').textContent  = Save.data.bestScore;
  if ($('menuNextLv')) $('menuNextLv').textContent = Save.data.unlockedLevel;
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
  State.stageCleared = false;
  const isl = getIslandByLevel(State.levelStage);
  buildPlatforms();
  State.player = createPlayer();
  State.mentor = createMentor();
  State.enemies = []; State.projectiles = []; State.particles = [];
  State.shockwaves = []; State.beams = []; State.bolts = [];
  State.pickups = []; State.popups = [];
  State.stageKills = 0; State.stageTarget = 5 + ((State.levelStage - 1) % 10);
  State.bossSpawned = false;
  State.score = 0; State.runCoins = 0; State.runGems = 0; State.kills = 0;
  State.xp = 0; State.xpNeed = 60; State.level = 1;
  State.combo = 1; State.comboTimer = 0;
  State.spawnTimer = 0.25; State.slowTimer = 0; State.shieldTimer = 0;
  State.cd = { bomb:0, shield:0, slow:0, bolt:0 };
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

  Save.data.coins += State.runCoins;
  Save.data.gems += State.runGems;
  Save.data.bestScore = Math.max(Save.data.bestScore, State.score);
  Save.data.bestWave  = Math.max(Save.data.bestWave, State.levelStage);
  Save.data.totalKills += State.kills;
  evaluateAchievements();
  Save.save();

  if ($('hud')) $('hud').classList.add('hidden');
  if ($('pauseBtn')) $('pauseBtn').classList.add('hidden');
  if ($('abilitiesBar')) $('abilitiesBar').classList.add('hidden');
  if ($('touchControls')) $('touchControls').classList.add('hidden');

  const h = $('ovHeading');
  if (h) {
    h.textContent = won ? `اكتمل المستوى ${State.levelStage}` : 'سقطت الطليعة';
    h.className = won ? 'win-title' : 'danger-title';
  }
  if ($('ovStarsRow')) $('ovStarsRow').textContent = won ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : '☆☆☆';
  if ($('ovLevel'))    $('ovLevel').textContent = `${State.levelStage}/100`;
  if ($('ovScore'))    $('ovScore').textContent = State.score;
  if ($('ovKills'))    $('ovKills').textContent = State.kills;
  if ($('ovGain'))     $('ovGain').textContent = `🪙 +${State.runCoins} • 💎 +${State.runGems}`;

  const nextLv = Math.min(100, State.levelStage + 1);
  if ($('btnNextLevel')) $('btnNextLevel').classList.toggle('hidden', !won || !isLevelUnlocked(nextLv));
  showOverlay('screenOver');
}

function openLevelup() {
  State.paused = true; Sound.levelup();
  const grid = $('levelupGrid'); if (!grid) return;
  grid.innerHTML = '';
  const charPicks = [...CHAR_DRAFT_CARDS].sort(() => Math.random() - 0.5).slice(0, 2);
  const weapPick  = [...getWeaponDraftCards()].sort(() => Math.random() - 0.5).slice(0, 1);
  const picks = [...charPicks, ...weapPick].sort(() => Math.random() - 0.5);
  for (const c of picks) {
    const div = document.createElement('div');
    div.className = `card ${c.kind === 'weap' ? 'card-weap' : 'card-char'}`;
    div.innerHTML = `<span class="card-tag">${c.tag}</span><div class="nm">${c.name}</div><div class="ds">${c.desc}</div>`;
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
  if ($('shopCoins')) $('shopCoins').textContent = Save.data.coins;
  if ($('shopGems'))  $('shopGems').textContent  = Save.data.gems;
  const grid = $('shopGrid'); if (!grid) return;
  grid.innerHTML = '';

  if (currentShopTab === 'upgrades') {
    for (const u of UPGRADES_META) {
      const lvl = Save.data.upgrades[u.id] || 0;
      const maxed = lvl >= u.max;
      const cost = u.price * (lvl + 1);
      const div = document.createElement('div');
      div.className = 'card' + (maxed ? ' owned' : '');
      div.innerHTML = `<div class="nm">${u.name} (${lvl}/${u.max})</div><div class="ds">${u.desc}</div><div class="pr">${maxed ? 'مكتمل' : `🪙 ${cost}`}</div>`;
      div.onclick = () => {
        if (maxed) return;
        if (Save.data.coins < cost) { toast('عملات غير كافية'); return; }
        Save.data.coins -= cost;
        Save.data.upgrades[u.id] = lvl + 1;
        Save.save(); Sound.pickup(); renderShop();
      };
      grid.appendChild(div);
    }
  } else if (currentShopTab === 'weapons') {
    for (const w of WEAPONS) {
      const owned = Save.data.ownedWeapons.includes(w.id);
      const eq = Save.data.weapon === w.id;
      const div = document.createElement('div');
      div.className = 'card' + (owned ? ' owned' : '') + (eq ? ' equipped' : '');
      div.innerHTML = `<div class="nm">${w.name}</div><div class="ds">${w.desc}</div><div class="pr">${eq ? 'مجهّز' : owned ? 'تجهيز' : `🪙 ${w.price} • 💎 ${w.gems}`}</div>`;
      div.onclick = () => {
        if (owned) { Save.data.weapon = w.id; Save.save(); renderShop(); return; }
        if (Save.data.coins < w.price || Save.data.gems < w.gems) { toast('رصيد غير كافٍ'); return; }
        Save.data.coins -= w.price; Save.data.gems -= w.gems;
        Save.data.ownedWeapons.push(w.id); Save.data.weapon = w.id;
        Save.save(); Sound.pickup(); renderShop();
      };
      grid.appendChild(div);
    }
  } else {
    for (const ab of ABILITY_META) {
      const has = Save.data.unlockedAbilities.includes(ab.id);
      const div = document.createElement('div');
      div.className = 'card' + (has ? ' owned' : '');
      div.innerHTML = `<div class="nm">${ab.name}</div><div class="ds">${ab.desc}</div><div class="pr">${has ? 'مفتوحة' : `🪙 ${ab.price}`}</div>`;
      div.onclick = () => {
        if (has) return;
        if (Save.data.coins < ab.price) { toast('عملات غير كافية'); return; }
        Save.data.coins -= ab.price;
        Save.data.unlockedAbilities.push(ab.id);
        Save.save(); Sound.pickup(); renderShop();
      };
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
    div.innerHTML = `<div class="nm">${c.name}</div><div class="ds">${c.desc}</div><div class="pr">${sel ? 'مختارة' : 'اختيار'}</div>`;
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
  const totalStars = Object.values(d.levelStars || {}).reduce((a,b)=>a+b, 0);
  const rows = [
    ['أعلى مستوى', `${d.unlockedLevel}/100`],
    ['إجمالي النجوم', `${totalStars}/300`],
    ['أعلى نتيجة', d.bestScore],
    ['إجمالي القتلات', d.totalKills],
    ['إجمالي الصد', d.totalParries],
    ['عدد الجولات', d.totalGames],
    ['العملات', d.coins],
    ['الجواهر', d.gems]
  ];
  $('statsBox').innerHTML = rows.map(([k,v]) => `<div class="stat-item"><span>${k}</span><strong>${v}</strong></div>`).join('');
}

function hydrateAbilityIcons() {
  const icons = { bomb:'💣', shield:'🛡️', slow:'⏳', bolt:'⚡' };
  for (const ab of ABILITY_META) {
    const btn = $('ab' + ab.id[0].toUpperCase() + ab.id.slice(1));
    if (!btn) continue;
    const iconEl = btn.querySelector('.ab-icon');
    if (iconEl) iconEl.textContent = icons[ab.id] || '?';
  }
}

// ══════ CONTROLS ══════
if ($('btnStartPlay'))   $('btnStartPlay').onclick   = () => startRunFromLv(Save.data.unlockedLevel);
if ($('btnOpenWorlds'))  $('btnOpenWorlds').onclick  = () => { selectedWorldsIsland = getIslandByLevel(Save.data.unlockedLevel).id; renderWorlds(); showOverlay('screenWorlds'); };
if ($('btnReplayStory')) $('btnReplayStory').onclick = () => openStoryForIsland(selectedWorldsIsland, () => { renderWorlds(); showOverlay('screenWorlds'); });
if ($('btnStoryProceed'))$('btnStoryProceed').onclick= () => { const fn = pendingStoryAction; pendingStoryAction = null; if (fn) fn(); };
if ($('btnStorySkip'))   $('btnStorySkip').onclick   = () => { const fn = pendingStoryAction; pendingStoryAction = null; if (fn) fn(); };
if ($('btnOpenShop'))    $('btnOpenShop').onclick    = () => { renderShop(); showOverlay('screenShop'); };
if ($('btnOpenChars'))   $('btnOpenChars').onclick   = () => { renderChars(); showOverlay('screenChars'); };
if ($('btnOpenAchiev'))  $('btnOpenAchiev').onclick  = () => { evaluateAchievements(); renderAchiev(); showOverlay('screenAchiev'); };
if ($('btnOpenStats'))   $('btnOpenStats').onclick   = () => { renderStats(); showOverlay('screenStats'); };
if ($('btnOpenSettings'))$('btnOpenSettings').onclick = () => {
  if ($('rngMusic')) $('rngMusic').value = Save.data.settings.music;
  if ($('rngSfx'))   $('rngSfx').value   = Save.data.settings.sfx;
  if ($('rngVibe'))  $('rngVibe').value  = Save.data.settings.vibe;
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

if ($('pauseBtn')) $('pauseBtn').onclick = () => {
  if (!State.running || State.stageCleared) return;
  State.paused = !State.paused;
  showOverlay(State.paused ? 'screenPause' : null);
};
if ($('btnResume'))       $('btnResume').onclick       = () => { State.paused = false; showOverlay(null); };
if ($('btnRestartPause')) $('btnRestartPause').onclick = () => { showOverlay(null); beginStage(State.levelStage); };
if ($('btnExitToMenu'))   $('btnExitToMenu').onclick   = () => {
  State.running = false; State.paused = false; State.stageCleared = false;
  Sound.stopMusic();
  if ($('mentorBanner')) $('mentorBanner').classList.add('hidden');
  if ($('hud')) $('hud').classList.add('hidden');
  if ($('pauseBtn')) $('pauseBtn').classList.add('hidden');
  if ($('abilitiesBar')) $('abilitiesBar').classList.add('hidden');
  if ($('touchControls')) $('touchControls').classList.add('hidden');
  refreshMenu(); showOverlay('screenMenu');
};

if ($('btnNextLevel'))   $('btnNextLevel').onclick   = () => startRunFromLv(Math.min(100, State.levelStage + 1));
if ($('btnQuickRetry'))  $('btnQuickRetry').onclick  = () => { showOverlay(null); beginStage(State.levelStage); };
if ($('btnRetryGame'))   $('btnRetryGame').onclick   = () => beginStage(State.levelStage);
if ($('btnOverWorlds'))  $('btnOverWorlds').onclick  = () => { selectedWorldsIsland = getIslandByLevel(State.levelStage).id; renderWorlds(); showOverlay('screenWorlds'); };
if ($('btnOverMenu'))    $('btnOverMenu').onclick    = () => { refreshMenu(); showOverlay('screenMenu'); };

if ($('rngMusic')) $('rngMusic').oninput = e => { Save.data.settings.music = +e.target.value; Save.save(); };
if ($('rngSfx'))   $('rngSfx').oninput   = e => { Save.data.settings.sfx = +e.target.value; Save.save(); };
if ($('rngVibe'))  $('rngVibe').oninput  = e => { Save.data.settings.vibe = +e.target.value; Save.save(); };

if ($('btnExportSave')) $('btnExportSave').onclick = () => {
  const blob = new Blob([JSON.stringify(Save.data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'nebula_vanguard_save.json'; a.click();
};
if ($('btnImportSave')) $('btnImportSave').onclick = () => {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json';
  inp.onchange = ev => {
    const f = ev.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        Save.data = { ...DEFAULT_SAVE, ...JSON.parse(r.result) };
        Save.save(); toast('تم استيراد الحفظ');
      } catch (_) { toast('ملف غير صالح'); }
    };
    r.readAsText(f);
  };
  inp.click();
};
if ($('btnResetSave')) $('btnResetSave').onclick = () => { if (confirm('تصفير كل التقدم؟')) Save.reset(); };

if ($('btnAtk'))      $('btnAtk').addEventListener('pointerdown', e => { e.preventDefault(); triggerAttack(); });
if ($('btnJump'))     $('btnJump').addEventListener('pointerdown', e => { e.preventDefault(); triggerJump(); });
if ($('btnDashParry'))$('btnDashParry').addEventListener('pointerdown', e => { e.preventDefault(); triggerDashOrParry(); });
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
  let dx = cx - (r.left + r.width/2);
  let dy = cy - (r.top  + r.height/2);
  const d = Math.hypot(dx, dy);
  if (d > maxR) { dx = (dx/d)*maxR; dy = (dy/d)*maxR; }
  stickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  State.input.joyX = dx / maxR;
  State.input.joyY = dy / maxR;
}
if (stickZone) {
  stickZone.addEventListener('pointerdown', e => {
    e.preventDefault(); stickPointerId = e.pointerId;
    stickZone.setPointerCapture(e.pointerId);
    updateStick(e.clientX, e.clientY);
  });
  stickZone.addEventListener('pointermove', e => {
    if (e.pointerId !== stickPointerId) return;
    updateStick(e.clientX, e.clientY);
  });
  const release = e => {
    if (e.pointerId !== stickPointerId) return;
    stickPointerId = null;
    State.input.joyX = 0; State.input.joyY = 0;
    if (stickKnob) stickKnob.style.transform = 'translate(-50%,-50%)';
  };
  stickZone.addEventListener('pointerup', release);
  stickZone.addEventListener('pointercancel', release);
}

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft'  || k === 'a') State.input.left  = true;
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
  if (k === 'arrowleft'  || k === 'a') State.input.left  = false;
  if (k === 'arrowright' || k === 'd') State.input.right = false;
  if (k === 'arrowup' || k === 'w' || k === ' ') State.input.jump = false;
});

// visibilitychange — إيقاف تلقائي
document.addEventListener('visibilitychange', () => {
  if (document.hidden && State.running && !State.paused) {
    State.paused = true;
    showOverlay('screenPause');
  }
});

// ══════ BOOT ══════
hydrateAbilityIcons();
refreshMenu();
showOverlay(null);
$('screenMenu').classList.remove('hidden');
$('screenLoading').classList.add('hidden');

})();
