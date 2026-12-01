// shots.js — screenshot staging: deterministic, seeded garden states for the 4 screenshots.
// The game reads ?shot=N from the URL and applies the matching setup, so the
// screenshots show the real game (same code, same render) at its best.
'use strict';

/** Fill the garden with a seeded mix of crops at many growth stages. */
function stageGarden(world, seed, day) {
  const rng = makeRng(seed);
  const ids = ['surya', 'bulan', 'bara', 'awan', 'emas'];
  for (let i = 0; i < world.beds.length; i++) {
    const plot = world.beds[i];
    const crop = cropById(pick(rng, ids));
    plot.crop = crop.id;
    const need = growDaysFor(crop, day);
    plot.growth = randInt(rng, 0, need);
    plot.water = randInt(rng, 0, 2);
    plot.dryDays = 0;
    plot.wilted = false;
  }
}

/** Shot 1 (cover): day 11, full garden, many stages, 3 ripe pumpkins with PANEN!. */
function shotCover(world) {
  world.day = 11;
  stageGarden(world, 1101, 11);
  // Three ripe golden pumpkins front and centre.
  for (const idx of [9, 10, 15]) {
    const plot = world.beds[idx];
    plot.crop = 'emas';
    plot.growth = growDaysFor(cropById('emas'), 11);
    plot.water = 2;
  }
  world.tool = 'can';
  world.can = 9;
  world.coins = 486;
  world.seeds = { surya: 8, bulan: 5, bara: 4, awan: 3, emas: 2 };
  world.basket = { surya: 4, bulan: 3 };
  world.basketTotal = 7;
}

/** Shot 2: the watering moment — can in hand, droplets falling on a bed. */
function shotWatering(world) {
  world.day = 6;
  stageGarden(world, 602, 6);
  world.tool = 'can';
  world.can = 8;
  world.cursor = { row: 1, col: 2 };
  world.coins = 214;
  world.seeds = { surya: 5, bulan: 4, bara: 2, awan: 1, emas: 1 };
  const plot = cursorPlot(world);
  plot.water = 1;
  world.raining = true;
  world.rainT = 0;
  spawnDrops(world, 1, 2);
}

/** Shot 3: the seed shop open, with prices and the season bonus. */
function shotShop(world) {
  world.day = 16;
  stageGarden(world, 1603, 16);
  world.screen = 'shop';
  world.coins = 742;
  world.seeds = { surya: 3, bulan: 2, bara: 2, awan: 1, emas: 0 };
}

/** Shot 4: day 14, a full basket of 18 harvests and 4 ripe crops in the beds. */
function shotBasket(world) {
  world.day = 14;
  stageGarden(world, 1404, 14);
  for (const idx of [2, 7, 12, 20]) {
    const plot = world.beds[idx];
    const crop = cropById(plot.crop);
    plot.growth = growDaysFor(crop, 14);
    plot.water = 2;
  }
  world.tool = 'basket';
  world.coins = 1210;
  world.seeds = { surya: 2, bulan: 3, bara: 1, awan: 2, emas: 1 };
  world.basket = { surya: 6, bulan: 5, bara: 4, emas: 3 };
  world.basketTotal = 18;
}

/** Apply a staged state by number (1-4), or leave the world fresh. */
function applyShot(world, n) {
  world.screen = 'play';
  if (n === 1) shotCover(world);
  else if (n === 2) shotWatering(world);
  else if (n === 3) shotShop(world);
  else if (n === 4) shotBasket(world);
}
