// random.js — tiny deterministic RNG (mulberry32) so screenshot staging replays exactly.
'use strict';

/** A seeded random function returning [0, 1). Same seed, same garden. */
function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one element of an array with the given rng. */
function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

/** Integer in [min, max] from the given rng. */
function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
