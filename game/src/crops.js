// crops.js — crop definitions: growth stages, prices, season bonus, wilting.
'use strict';

/** Look a crop up by id. */
function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

/** The season blessing a crop right now (from seasons.js): grow 1 day faster, sell 1.5x. */
function bonusOf(cropId, day) {
  const season = seasonOfDay(day);
  return season.bonusCrop === cropId;
}

/** Days a crop needs to ripen on this day (bonus crops grow 1 day faster, never below 1). */
function growDaysFor(crop, day) {
  return Math.max(1, crop.growDays - (bonusOf(crop.id, day) ? 1 : 0));
}

/** Coins one harvested crop sells for on this day (bonus crops sell for 1.5x, rounded). */
function sellPriceFor(crop, day) {
  return bonusOf(crop.id, day) ? Math.round(crop.sell * 1.5) : crop.sell;
}

/** Growth stage 0..3 of a plot: 0 seed, 1 sprout, 2 growing, 3 ripe. */
function growthStage(plot, day) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const need = growDaysFor(crop, day);
  if (plot.growth >= need) return 3;
  if (plot.growth <= 0) return 0;
  if (plot.growth * 2 < need) return 1;
  return 2;
}

/** True when the plot's crop is ripe and ready to harvest. */
function isRipe(plot, day) {
  return plot.crop !== null && growthStage(plot, day) === 3;
}

/** A fresh empty plot: soil starts dry, nothing planted. */
function newPlot() {
  return { crop: null, growth: 0, water: 0, dryDays: 0, wilted: false };
}

/**
 * Advance one plot by a day. Watered soil (water > 0) grows the crop one step and
 * dries one level; dry soil counts a dry day and wilts the crop after 2 in a row.
 * Water and soil carry between days — a wet bed stays wet into tomorrow.
 */
function advancePlot(plot, day) {
  if (plot.wilted) return;
  if (plot.crop) {
    if (plot.water > 0) {
      plot.growth += 1;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= DRY_DAYS_TO_WILT) plot.wilted = true;
    }
  }
  if (plot.water > 0) plot.water -= 1;
}
