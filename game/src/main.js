// main.js — boot and game loop: canvas setup, input wiring, frame tick.
'use strict';

/** Start the game on the page's canvas. */
function startGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const world = newWorld();

  // A ?shot=N URL stages a deterministic state for screenshots.
  const params = new URLSearchParams(window.location.search);
  const shot = Number(params.get('shot') || 0);
  if (shot >= 1 && shot <= 4) applyShot(world, shot);

  // Expose the world for playtesting and debugging from the console.
  window.__world = world;

  document.addEventListener('keydown', (ev) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(ev.key)) ev.preventDefault();
    handleKey(world, ev.key);
  });
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (VIEW_W / rect.width);
    const y = (ev.clientY - rect.top) * (VIEW_H / rect.height);
    handleClick(world, x, y);
  });
  canvas.addEventListener('mousemove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (VIEW_W / rect.width);
    const y = (ev.clientY - rect.top) * (VIEW_H / rect.height);
    handleHover(world, x, y);
  });

  function frame() {
    tickFx(world);
    render(ctx, world);
    requestAnimationFrame(frame);
  }
  frame();
}

document.addEventListener('DOMContentLoaded', startGame);
