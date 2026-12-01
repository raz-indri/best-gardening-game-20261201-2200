// input.js — keyboard and mouse: tools, seeds, cursor, day, shop, sell, mute.
'use strict';

/** Map a click position (canvas pixels) to a bed row/col, or null. */
function bedAt(x, y) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const bx = GRID_X + c * (BED_W + BED_GAP_X);
      const by = GRID_Y + r * (BED_H + BED_GAP_Y);
      if (x >= bx && x < bx + BED_W && y >= by && y < by + BED_H) return { row: r, col: c };
    }
  }
  return null;
}

/** Show a one-line message under the garden for a few seconds. */
function say(world, text) {
  world.message = text;
  world.messageT = 150;
}

/** Handle one key press. Returns true when the game state changed. */
function handleKey(world, key) {
  const k = key.toLowerCase();
  if (world.screen === 'title') {
    if (k === 'enter' || k === ' ') { world.screen = 'play'; playSound(world, 'day'); }
    return true;
  }
  if (world.screen === 'end') {
    if (k === 'enter' || k === 'r') { const fresh = newWorld(); Object.assign(world, fresh, { screen: 'play' }); }
    return true;
  }
  if (world.screen === 'shop') {
    if (k === 'b' || k === 'escape') { world.screen = 'play'; playSound(world, 'click'); return true; }
    const crop = CROPS.find((c) => c.key === k);
    if (crop) { shopBuy(world, crop.id); return true; }
    if (k === 'j') { const err = sellBasket(world); say(world, err || 'Panen terjual! +' + basketValue(world) + ' koin'); if (!err) playSound(world, 'coin'); return true; }
    return false;
  }
  // Play screen.
  const tool = TOOLS.find((t) => t.key === k);
  if (tool) { world.tool = tool.id; playSound(world, 'click'); return true; }
  const crop = CROPS.find((c) => c.key === k);
  if (crop) { world.seed = crop.id; world.tool = 'hoe'; playSound(world, 'click'); return true; }
  if (k === 'arrowup') { world.cursor.row = Math.max(0, world.cursor.row - 1); return true; }
  if (k === 'arrowdown') { world.cursor.row = Math.min(GRID_ROWS - 1, world.cursor.row + 1); return true; }
  if (k === 'arrowleft') { world.cursor.col = Math.max(0, world.cursor.col - 1); return true; }
  if (k === 'arrowright') { world.cursor.col = Math.min(GRID_COLS - 1, world.cursor.col + 1); return true; }
  if (k === ' ') {
    const before = world.basketTotal;
    const err = useTool(world);
    if (err) { say(world, err); playSound(world, 'error'); }
    else {
      if (world.tool === 'hoe') playSound(world, 'plant');
      else if (world.tool === 'can') playSound(world, 'water');
      else if (world.tool === 'basket' && world.basketTotal > before) playSound(world, 'harvest');
    }
    return true;
  }
  if (k === 'e') {
    const wilted = world.beds.filter((p) => p.wilted).length;
    endDay(world);
    playSound(world, world.screen === 'end' ? 'day' : 'day');
    if (wilted > 0) say(world, wilted + ' tanaman layu karena kekeringan!');
    return true;
  }
  if (k === 'r') {
    const err = refillCan(world);
    say(world, err || 'Gembor terisi penuh di kolam!');
    if (!err) playSound(world, 'water');
    return true;
  }
  if (k === 'b') { world.screen = 'shop'; playSound(world, 'click'); return true; }
  if (k === 'j') {
    const value = basketValue(world);
    const err = sellBasket(world);
    say(world, err || 'Panen terjual! +' + value + ' koin');
    if (!err) playSound(world, 'coin');
    return true;
  }
  if (k === 'm') { world.muted = !world.muted; say(world, world.muted ? 'Suara dimatikan (M).' : 'Suara dinyalakan.'); return true; }
  return false;
}

/** Handle a mouse click on the canvas (canvas pixels). */
function handleClick(world, x, y) {
  if (world.screen !== 'play') return false;
  const bed = bedAt(x, y);
  if (!bed) return false;
  world.cursor = bed;
  const before = world.basketTotal;
  const err = useTool(world);
  if (err) { say(world, err); playSound(world, 'error'); }
  else {
    if (world.tool === 'hoe') playSound(world, 'plant');
    else if (world.tool === 'can') playSound(world, 'water');
    else if (world.tool === 'basket' && world.basketTotal > before) playSound(world, 'harvest');
  }
  return true;
}

/** Hovering a bed moves the cursor there (mouse users see where they will act). */
function handleHover(world, x, y) {
  if (world.screen !== 'play') return;
  const bed = bedAt(x, y);
  if (bed) world.cursor = bed;
}
