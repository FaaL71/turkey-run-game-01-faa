// Bootstrap for Turkey Run — Thanksgiving Escape.
// One clear job: start the canvas loop and expose a test hook.

import { TurkeyGame } from "./game.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const game = new TurkeyGame(canvas);

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.draw();
  requestAnimationFrame(frame);
}

// A small handle for the maker's own autopilot and screenshots.
window.__turkey = {
  game,
  state: () => game.state,
  score: () => Math.floor(game.score),
  distance: () => Math.floor(game.distance),
  lives: () => game.lives,
  farmer: () => game.farmer,
  start: () => game.startRun(),
  setDistance: (d) => {
    game.distance = d;
  },
  setFarmer: (f) => {
    game.farmer = f;
  },
  setLives: (n) => {
    game.lives = n;
  },
  lane: () => game.turkey.lane,
  jumpH: () => game.turkey.jumpH,
  obstacles: () =>
    game.world.obstacles.map((o) => ({
      kind: o.kind,
      lane: o.lane,
      x: Math.round(o.x),
      state: o.state || "",
    })),
};

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
if (shot) {
  applyShot(game, shot);
}

requestAnimationFrame(frame);
