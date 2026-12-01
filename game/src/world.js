// world.js — the game state: beds, coins, basket, can, days, and every action on them.
'use strict';

/** A fresh game: 24 empty beds, starter coins, a full can, day 1. */
function newWorld() {
  const beds = [];
  for (let i = 0; i < GRID_ROWS * GRID_COLS; i++) beds.push(newPlot());
  return {
    screen: 'title', // title | play | shop | end
    day: 1,
    coins: START_COINS,
    can: CAN_MAX,
    seeds: { surya: 6, bulan: 2, bara: 0, awan: 0, emas: 0 },
    basket: {}, // crop id -> harvested count waiting to be sold
    basketTotal: 0,
    earned: 0, // coins earned from selling, all season
    spent: 0, // coins spent on seeds, all season
    beds,
    cursor: { row: 1, col: 2 },
    tool: 'hoe',
    seed: 'surya',
    muted: false,
    drops: [], // watering droplet animation {x, y, t}
    raining: false, // staged screenshot mode: keep droplets falling over the cursor bed
    rainT: 0,
    floaters: [], // floating "+14" texts {x, y, text, t, color}
    message: '',
    messageT: 0,
    log: [],
  };
}

/** Plot index from row/col. */
function bedIndex(row, col) {
  return row * GRID_COLS + col;
}

/** The plot under the cursor. */
function cursorPlot(world) {
  return world.beds[bedIndex(world.cursor.row, world.cursor.col)];
}

/** Total coins in the basket if sold right now (season prices apply). */
function basketValue(world) {
  let total = 0;
  for (const id of Object.keys(world.basket)) {
    total += world.basket[id] * sellPriceFor(cropById(id), world.day);
  }
  return total;
}

/** Plant the selected seed on the cursor plot. Returns a message for the HUD. */
function plantSeed(world) {
  const plot = cursorPlot(world);
  if (plot.crop) return 'Sudah ada tanaman di sini!';
  if (plot.wilted) return 'Tanaman layu — bersihkan dulu (Space).';
  if (world.seeds[world.seed] <= 0) return 'Benih habis — beli di toko (B).';
  plot.crop = world.seed;
  plot.growth = 0;
  plot.dryDays = 0;
  world.seeds[world.seed] -= 1;
  return null;
}

/** Clear a wilted plant (or an unwanted crop) from the cursor plot. */
function clearPlot(world) {
  const plot = cursorPlot(world);
  if (!plot.crop && !plot.wilted) return 'Petak sudah kosong.';
  plot.crop = null;
  plot.growth = 0;
  plot.dryDays = 0;
  plot.wilted = false;
  return null;
}

/** Pour one can charge on the cursor plot: soil gets one wetter level (max 2). */
function waterPlot(world) {
  const plot = cursorPlot(world);
  if (world.can <= 0) return 'Gembor kosong — isi di kolam (R).';
  if (plot.water >= 2) return 'Tanah sudah basah kuyup.';
  world.can -= 1;
  plot.water += 1;
  spawnDrops(world, world.cursor.row, world.cursor.col);
  return null;
}

/** Harvest a ripe crop into the basket. */
function harvestPlot(world) {
  const plot = cursorPlot(world);
  if (!plot.crop) return 'Tidak ada tanaman di sini.';
  if (plot.wilted) return 'Tanaman layu — bersihkan dulu (Space).';
  if (!isRipe(plot, world.day)) return 'Belum matang — sabar, siram tiap hari!';
  const crop = cropById(plot.crop);
  world.basket[crop.id] = (world.basket[crop.id] || 0) + 1;
  world.basketTotal += 1;
  const bx = bedCenterX(world.cursor.col);
  const by = bedCenterY(world.cursor.row);
  world.floaters.push({ x: bx, y: by - 34, text: crop.name, t: 0, color: '#ffffff' });
  plot.crop = null;
  plot.growth = 0;
  plot.dryDays = 0;
  return null;
}

/** Use the selected tool on the cursor plot (Space or click). */
function useTool(world) {
  if (world.tool === 'hoe') {
    const plot = cursorPlot(world);
    if (plot.crop || plot.wilted) return clearPlot(world);
    return plantSeed(world);
  }
  if (world.tool === 'can') return waterPlot(world);
  return harvestPlot(world);
}

/** Refill the can at the pond (free, instant). */
function refillCan(world) {
  if (world.can >= CAN_MAX) return 'Gembor sudah penuh.';
  world.can = CAN_MAX;
  return null;
}

/** Sell everything in the basket at today's prices. */
function sellBasket(world) {
  const value = basketValue(world);
  if (value <= 0) return 'Keranjang kosong — panen dulu!';
  world.coins += value;
  world.earned += value;
  world.basket = {};
  world.basketTotal = 0;
  return null;
}

/** Buy one seed of the given crop. Returns an error message or null. */
function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (world.coins < crop.seedCost) return 'Koin tidak cukup!';
  world.coins -= crop.seedCost;
  world.spent += crop.seedCost;
  world.seeds[cropId] = (world.seeds[cropId] || 0) + 1;
  return null;
}

/** End the day: every plot advances, the day ticks, season may change. */
function endDay(world) {
  for (const plot of world.beds) advancePlot(plot, world.day);
  world.day += 1;
  if (world.day > DAYS_TOTAL) {
    world.screen = 'end';
    return;
  }
  const season = seasonOfDay(world.day);
  if ((world.day - 1) % DAYS_PER_SEASON === 0) {
    world.message = season.name + '! Bonus: ' + cropById(season.bonusCrop).name + ' tumbuh cepat & harga x1.5';
    world.messageT = 260;
  }
}

/** Pixel centre of a bed (for droplets and floaters). */
function bedCenterX(col) {
  return GRID_X + col * (BED_W + BED_GAP_X) + BED_W / 2;
}
function bedCenterY(row) {
  return GRID_Y + row * (BED_H + BED_GAP_Y) + BED_H / 2;
}

/** Spawn a burst of water droplets over a bed. */
function spawnDrops(world, row, col) {
  const cx = bedCenterX(col);
  const cy = bedCenterY(row) - 10;
  for (let i = 0; i < 9; i++) {
    world.drops.push({
      x: cx + (i - 4) * 9,
      y: cy - 26 - (i % 3) * 8,
      t: 0,
      vy: 2.2 + (i % 3) * 0.7,
    });
  }
}

/** Advance droplet and floater animations by one frame. */
function tickFx(world) {
  if (world.raining) {
    world.rainT += 1;
    if (world.rainT % 12 === 0) spawnDrops(world, world.cursor.row, world.cursor.col);
  }
  for (const d of world.drops) {
    d.t += 1;
    d.y += d.vy;
  }
  world.drops = world.drops.filter((d) => d.t < 26);
  for (const f of world.floaters) {
    f.t += 1;
    f.y -= 0.7;
  }
  world.floaters = world.floaters.filter((f) => f.t < 70);
  if (world.messageT > 0) world.messageT -= 1;
}

/** Final grade: coins on hand + basket value, against the 1800 target. */
function finalScore(world) {
  const total = world.coins + basketValue(world);
  return { total, target: TARGET_COINS, won: total >= TARGET_COINS };
}
