// seasons.js — the 20-day calendar: 4 seasons of 5 days, each blessing one crop.
'use strict';

/** The season a day belongs to (days are 1-based). */
function seasonOfDay(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[idx];
}

/** Index of the season a day belongs to (0..3). */
function seasonIndexOfDay(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** The crop this season blesses (grows faster, sells for more). */
function seasonBonusCrop(day) {
  return cropById(seasonOfDay(day).bonusCrop);
}

/** "Hari 11 / 20 — Musim Hujan" style label for the HUD. */
function dayLabel(day) {
  return 'Hari ' + day + ' / ' + DAYS_TOTAL + ' — ' + seasonOfDay(day).name;
}

/** Days left in the current season, counting today. */
function daysLeftInSeason(day) {
  return DAYS_PER_SEASON - ((day - 1) % DAYS_PER_SEASON);
}
