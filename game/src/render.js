// render.js — all drawing on one canvas: garden, crops, HUD, shop, title and ending.
'use strict';

/** Rounded-rectangle path helper. */
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draw one crop plant at (cx, baseY) with the given stage (0 seed .. 3 ripe). */
function drawCrop(ctx, crop, stage, cx, baseY, wilted) {
  if (wilted) {
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx - 8, baseY - 26);
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx + 7, baseY - 20);
    ctx.stroke();
    ctx.fillStyle = '#b09a5e';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LAYU', cx, baseY - 32);
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#e8d9a8';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 3, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const h = stage === 1 ? 16 : stage === 2 ? 30 : 40;
  ctx.strokeStyle = '#2f7d32';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - h);
  ctx.stroke();
  ctx.fillStyle = '#43a047';
  ctx.beginPath();
  ctx.ellipse(cx - 9, baseY - h * 0.55, 9, 4, -0.5, 0, Math.PI * 2);
  ctx.ellipse(cx + 9, baseY - h * 0.7, 9, 4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  if (stage === 1) return;
  const r = stage === 2 ? 7 : 12;
  if (crop.id === 'surya') {
    ctx.fillStyle = crop.petal;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r, baseY - h - 4 + Math.sin(a) * r, 5, 3, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a00';
    ctx.beginPath();
    ctx.arc(cx, baseY - h - 4, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'bulan') {
    ctx.fillStyle = stage === 3 ? '#8fd14f' : '#a8d97a';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - h + 2, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5da130';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - h + 2, r * 0.55, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'bara') {
    ctx.fillStyle = crop.color;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx + i * 9, baseY - h + 4, 4, r * 0.8, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'awan') {
    ctx.fillStyle = crop.petal;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(cx - 10 + i * 7, baseY - h + 2 - (i % 2) * 5, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - h + 6, r + 3, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97f06';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - h + 6 - r);
    ctx.quadraticCurveTo(cx + 4, baseY - h - 6, cx + 8, baseY - h - 8);
    ctx.stroke();
  }
}

/** Draw one bed: soil (darker when wet), its plant, ripe label, cursor ring. */
function drawBed(ctx, world, row, col) {
  const plot = world.beds[bedIndex(row, col)];
  const x = GRID_X + col * (BED_W + BED_GAP_X);
  const y = GRID_Y + row * (BED_H + BED_GAP_Y);
  ctx.fillStyle = plot.water === 2 ? '#5d3a1a' : plot.water === 1 ? '#7a4f26' : '#9c6b3f';
  rrect(ctx, x, y, BED_W, BED_H, 10);
  ctx.fill();
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 1; i < 4; i++) {
    ctx.moveTo(x + 8, y + i * (BED_H / 4));
    ctx.lineTo(x + BED_W - 8, y + i * (BED_H / 4));
  }
  ctx.stroke();
  const cx = x + BED_W / 2;
  const baseY = y + BED_H - 12;
  if (plot.crop) {
    const crop = cropById(plot.crop);
    drawCrop(ctx, crop, growthStage(plot, world.day), cx, baseY, plot.wilted);
    if (isRipe(plot, world.day) && !plot.wilted) {
      ctx.fillStyle = '#ffeb3b';
      ctx.strokeStyle = '#7a4a00';
      ctx.lineWidth = 2;
      rrect(ctx, cx - 32, y + 4, 64, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7a4a00';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PANEN!', cx, y + 17);
    } else if (!plot.wilted) {
      const need = growDaysFor(crop, world.day);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(plot.growth + '/' + need + ' hari', cx, y + BED_H - 2);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+ tanam', cx, baseY - 8);
  }
  if (world.cursor.row === row && world.cursor.col === col && world.screen === 'play') {
    ctx.strokeStyle = '#fff176';
    ctx.lineWidth = 3;
    rrect(ctx, x - 2, y - 2, BED_W + 4, BED_H + 4, 12);
    ctx.stroke();
  }
}

/** The 20-day calendar strip across the top: current day highlighted. */
function drawCalendar(ctx, world) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  rrect(ctx, 24, 66, 1232, 46, 10);
  ctx.fill();
  for (let d = 1; d <= DAYS_TOTAL; d++) {
    const x = 34 + (d - 1) * 60;
    const sIdx = seasonIndexOfDay(d);
    const isToday = d === world.day;
    const isPast = d < world.day;
    ctx.fillStyle = isToday ? '#fff176' : isPast ? 'rgba(255,255,255,0.35)' : SEASONS[sIdx].sky;
    rrect(ctx, x, 74, 52, 30, 6);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#e65100';
      ctx.lineWidth = 3;
      rrect(ctx, x, 74, 52, 30, 6);
      ctx.stroke();
    }
    ctx.fillStyle = isToday ? '#5d4037' : '#3e2723';
    ctx.font = (isToday ? 'bold ' : '') + '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + 26, 94);
  }
}

/** Top bar: title, day/season, coins, basket value, can level. */
function drawTopBar(ctx, world) {
  const season = seasonOfDay(world.day);
  ctx.fillStyle = '#3e2723';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Ember & Earth — Kebun Musim', 28, 38);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#5d4037';
  ctx.fillText(dayLabel(world.day) + '  ·  Target ' + TARGET_COINS + ' koin', 560, 36);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#b8860b';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('🪙 ' + world.coins + ' koin', 1252, 38);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#5d4037';
  ctx.fillText('Keranjang: ' + world.basketTotal + ' panen (' + basketValue(world) + ' koin)  ·  Gembor: ' + world.can + '/' + CAN_MAX, 1252, 58);
  ctx.textAlign = 'left';
  drawCalendar(ctx, world);
}

/** Right panel: tools, seeds, basket, pond, action buttons. */
function drawSidePanel(ctx, world) {
  const x = 812;
  const w = 444;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  rrect(ctx, x, GRID_Y, w, 470, 14);
  ctx.fill();
  ctx.fillStyle = '#3e2723';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Alat  (1-3)', x + 16, GRID_Y + 26);
  TOOLS.forEach((tool, i) => {
    const tx = x + 16 + i * 142;
    const sel = world.tool === tool.id;
    ctx.fillStyle = sel ? '#ffe082' : '#ffffff';
    rrect(ctx, tx, GRID_Y + 38, 132, 52, 10);
    ctx.fill();
    if (sel) { ctx.strokeStyle = '#e65100'; ctx.lineWidth = 3; rrect(ctx, tx, GRID_Y + 38, 132, 52, 10); ctx.stroke(); }
    ctx.fillStyle = '#3e2723';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(tool.key + ' · ' + tool.name, tx + 10, GRID_Y + 60);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#6d4c41';
    ctx.fillText(tool.desc, tx + 10, GRID_Y + 78);
  });
  ctx.fillStyle = '#3e2723';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Benih  (4-8, pilih lalu cangkul)', x + 16, GRID_Y + 116);
  CROPS.forEach((crop, i) => {
    const sy = GRID_Y + 126 + i * 30;
    const sel = world.seed === crop.id;
    ctx.fillStyle = sel ? '#ffe082' : 'rgba(255,255,255,0.75)';
    rrect(ctx, x + 16, sy, 412, 26, 8);
    ctx.fill();
    if (sel) { ctx.strokeStyle = '#e65100'; ctx.lineWidth = 2; rrect(ctx, x + 16, sy, 412, 26, 8); ctx.stroke(); }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 32, sy + 13, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(crop.key + ' ' + crop.name, x + 46, sy + 17);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#6d4c41';
    const bonus = bonusOf(crop.id, world.day);
    ctx.fillText('benih ' + crop.seedCost + ' · jual ' + sellPriceFor(crop, world.day) + (bonus ? ' ★BONUS' : '') + ' · ' + growDaysFor(crop, world.day) + ' hari', x + 190, sy + 17);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#3e2723';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('x' + (world.seeds[crop.id] || 0), x + 416, sy + 17);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#3e2723';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Keranjang panen  (J = jual)', x + 16, GRID_Y + 292);
  const entries = Object.keys(world.basket);
  if (entries.length === 0) {
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#6d4c41';
    ctx.fillText('Masih kosong — panen tanaman matang (alat 3).', x + 16, GRID_Y + 314);
  } else {
    entries.forEach((id, i) => {
      const crop = cropById(id);
      ctx.font = '13px sans-serif';
      ctx.fillStyle = '#3e2723';
      ctx.fillText('🧺 ' + crop.name + ' x' + world.basket[id] + '  =  ' + (world.basket[id] * sellPriceFor(crop, world.day)) + ' koin', x + 16, GRID_Y + 312 + i * 18);
    });
  }
  ctx.fillStyle = '#4fc3f7';
  rrect(ctx, x + 16, GRID_Y + 400, 200, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#01579b';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('💧 Kolam — R isi gembor', x + 28, GRID_Y + 429);
  ctx.fillStyle = '#fff8e1';
  rrect(ctx, x + 228, GRID_Y + 400, 200, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('E Akhiri hari · B Toko', x + 240, GRID_Y + 419);
  ctx.font = '12px sans-serif';
  ctx.fillText('M Suara: ' + (world.muted ? 'mati' : 'nyala'), x + 240, GRID_Y + 437);
}

/** Help bar along the bottom. */
function drawHelpBar(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rrect(ctx, 24, 668, 1232, 38, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  const text = HELP_KEYS.map(([k, label]) => k + ' ' + label).join('   ·   ');
  ctx.fillText(text, 40, 692);
}

/** Water droplets falling over a bed. */
function drawDrops(ctx, world) {
  ctx.fillStyle = '#29b6f6';
  for (const d of world.drops) {
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Floating "+name" texts after harvest. */
function drawFloaters(ctx, world) {
  ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 70);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

/** One-line message toast under the calendar. */
function drawMessage(ctx, world) {
  if (world.messageT <= 0 || !world.message) return;
  ctx.fillStyle = 'rgba(62,39,35,0.9)';
  rrect(ctx, 340, 112, 600, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#fffde7';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(world.message, 640, 130);
  ctx.textAlign = 'left';
}

/** The play screen: sky, ground, beds, panel, help. */
function drawPlay(ctx, world) {
  const season = seasonOfDay(world.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 116, VIEW_W, VIEW_H - 116);
  drawTopBar(ctx, world);
  drawMessage(ctx, world);
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) drawBed(ctx, world, r, c);
  }
  drawDrops(ctx, world);
  drawFloaters(ctx, world);
  drawSidePanel(ctx, world);
  drawHelpBar(ctx);
}

/** The title screen. */
function drawTitle(ctx, world) {
  ctx.fillStyle = '#bfe8ff';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#8fce6e';
  ctx.fillRect(0, 420, VIEW_W, 300);
  ctx.fillStyle = '#3e2723';
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('Ember & Earth', 640, 170);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = '#5d4037';
  ctx.fillText('— Kebun Musim —', 640, 220);
  ctx.font = '20px sans-serif';
  ctx.fillText('Tanam, siram, panen — kumpulkan ' + TARGET_COINS + ' koin dalam 20 hari,', 640, 280);
  ctx.fillText('lewati 4 musim dan kejar bonus musimnya!', 640, 310);
  ctx.fillStyle = '#fff8e1';
  rrect(ctx, 440, 350, 400, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#e65100';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Tekan ENTER untuk mulai', 640, 386);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#5d4037';
  ctx.fillText('1-3 alat · 4-8 benih · Panah pindah · Space pakai alat · E akhiri hari', 640, 450);
  ctx.fillText('R isi gembor di kolam · B toko benih · J jual panen · M suara', 640, 474);
  ctx.textAlign = 'left';
  // Decorative garden strip.
  const demo = ['surya', 'bulan', 'bara', 'awan', 'emas'];
  demo.forEach((id, i) => {
    const crop = cropById(id);
    drawCrop(ctx, crop, 3, 300 + i * 170, 640, false);
  });
}

/** The seed shop overlay. */
function drawShop(ctx, world) {
  drawPlay(ctx, world);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const head = shopHeadline(world);
  ctx.fillStyle = '#fff8e1';
  rrect(ctx, 290, 90, 700, 540, 16);
  ctx.fill();
  ctx.fillStyle = '#3e2723';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('🌱 Toko Benih', 640, 140);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#e65100';
  ctx.fillText(head.seasonName + ' — bonus musim: ' + head.bonusName + ' (tumbuh 1 hari lebih cepat, jual x1.5)', 640, 168);
  ctx.fillStyle = '#5d4037';
  ctx.font = '15px sans-serif';
  ctx.fillText('Bonus berlaku ' + head.daysLeft + ' hari lagi · Koin kamu: ' + world.coins, 640, 192);
  shopRows(world).forEach((row, i) => {
    const y = 220 + i * 76;
    ctx.fillStyle = row.bonus ? '#fff3e0' : '#ffffff';
    ctx.strokeStyle = row.bonus ? '#ff9800' : '#d7ccc8';
    ctx.lineWidth = 2;
    rrect(ctx, 320, y, 640, 64, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = row.crop.color;
    ctx.beginPath();
    ctx.arc(352, y + 32, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.textAlign = 'left';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(row.crop.key + ' · ' + row.crop.name + (row.bonus ? '  ★ BONUS MUSIM' : ''), 380, y + 26);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#6d4c41';
    ctx.fillText(row.crop.desc + ' · panen ' + growDaysFor(row.crop, world.day) + ' hari · jual ' + row.sellNow + ' koin', 380, y + 48);
    ctx.textAlign = 'right';
    ctx.fillStyle = row.affordable ? '#2e7d32' : '#c62828';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(row.price + ' koin', 930, y + 30);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#5d4037';
    ctx.fillText('dimiliki x' + row.owned, 930, y + 50);
    ctx.textAlign = 'left';
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d4037';
  ctx.font = '15px sans-serif';
  ctx.fillText('Tekan 4-8 untuk membeli · B / Esc untuk kembali', 640, 612);
  ctx.textAlign = 'left';
}

/** The end-of-season screen. */
function drawEnd(ctx, world) {
  const score = finalScore(world);
  ctx.fillStyle = score.won ? '#fff8e1' : '#efebe9';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3e2723';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(score.won ? '🎉 Panen Raya!' : 'Musim Berakhir', 640, 200);
  ctx.font = '24px sans-serif';
  ctx.fillText('Kamu mengumpulkan ' + score.total + ' koin dari target ' + score.target + '.', 640, 260);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#5d4037';
  ctx.fillText('Koin di tangan: ' + world.coins + '  ·  Panen terjual: ' + world.earned + '  ·  Benih dibeli: ' + world.spent + ' koin', 640, 300);
  ctx.fillText(score.won ? 'Kebunmu masuk jajaran panen terbaik musim ini!' : 'Belum sampai target — coba tanam Labu Emas di Musim Gugur!', 640, 330);
  ctx.fillStyle = '#fff8e1';
  rrect(ctx, 440, 380, 400, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#e65100';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Tekan ENTER untuk main lagi', 640, 416);
  ctx.textAlign = 'left';
}

/** Draw the current screen. */
function render(ctx, world) {
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'shop') drawShop(ctx, world);
  else if (world.screen === 'end') drawEnd(ctx, world);
  else drawPlay(ctx, world);
}
