// shop.js — the seed shop: prices, season bonus, and buying.
'use strict';

/** Rows the shop shows: every crop with today's price and bonus flag. */
function shopRows(world) {
  return CROPS.map((crop) => ({
    crop,
    price: crop.seedCost,
    owned: world.seeds[crop.id] || 0,
    bonus: bonusOf(crop.id, world.day),
    sellNow: sellPriceFor(crop, world.day),
    affordable: world.coins >= crop.seedCost,
  }));
}

/** The shop's headline: today's season and its blessed crop. */
function shopHeadline(world) {
  const season = seasonOfDay(world.day);
  const bonus = cropById(season.bonusCrop);
  return {
    seasonName: season.name,
    bonusName: bonus.name,
    daysLeft: daysLeftInSeason(world.day),
  };
}

/** Buy a seed from the shop; plays the coin sound on success. */
function shopBuy(world, cropId) {
  const err = buySeed(world, cropId);
  if (err) {
    world.message = err;
    world.messageT = 140;
    playSound(world, 'error');
    return;
  }
  playSound(world, 'coin');
}
