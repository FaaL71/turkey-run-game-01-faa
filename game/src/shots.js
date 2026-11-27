// Screenshot presets for Turkey Run, driven by ?shot=<name>.
// One clear job: put the game into a photogenic state for its own screenshots.
// These are real renders of the game's own code — no composited images.

import { LANE_Y } from "./config.js";

export function applyShot(game, name) {
  const world = game.world;
  if (name === "title") {
    game.state = "title";
    return;
  }
  if (name === "play") {
    game.startRun();
    game.distance = 320;
    game.score = 450;
    game.farmer = 0.3;
    game.world.scrollX = 2400;
    // A fence to jump, an oven ahead, corn to grab.
    world.obstacles.push({ kind: "fence", lane: 1, x: 620, hit: false });
    world.obstacles.push({ kind: "oven", lane: 0, x: 980, hit: false });
    world.obstacles.push({ kind: "hay", lane: 2, x: 1120, hit: false });
    world.pickups.push({ kind: "corn", lane: 1, x: 430, taken: false });
    world.pickups.push({ kind: "corn", lane: 1, x: 500, taken: false });
    world.pickups.push({ kind: "pumpkin", lane: 2, x: 760, taken: false });
    world.pickups.push({ kind: "feather", lane: 0, x: 1180, taken: false });
    game.turkey.lane = 1;
    game.turkey.laneY = LANE_Y[1];
    game.turkey.jumping = true;
    game.turkey.jumpH = 90;
    game.turkey.jumpV = 500;
    game.state = "playing";
    // Freeze the action for the photo: pause the loop's motion by
    // leaving the state playing but the shot is taken within a frame.
    return;
  }
  if (name === "danger") {
    game.startRun();
    game.distance = 980;
    game.score = 1240;
    game.lives = 1;
    game.farmer = 0.88;
    game.world.scrollX = 7200;
    // A knife about to land on the turkey's lane, oven beside it.
    world.obstacles.push({
      kind: "knife",
      lane: 1,
      x: 760,
      y: LANE_Y[1] - 380,
      vy: 300,
      state: "falling",
      warnT: 0,
      hit: false,
    });
    world.obstacles.push({ kind: "oven", lane: 2, x: 700, hit: false });
    world.obstacles.push({ kind: "fence", lane: 0, x: 1020, hit: false });
    world.pickups.push({ kind: "corn", lane: 0, x: 560, taken: false });
    game.turkey.lane = 1;
    game.turkey.laneY = LANE_Y[1];
    game.flashText = "THE KNIFE GOT YOU!";
    game.flash = 10;
    game.invincibleUntil = 99;
    game.state = "playing";
    return;
  }
  if (name === "end") {
    game.startRun();
    game.distance = 1500;
    game.score = 2480;
    game.lives = 2;
    game.endRun(true, "You made it to the woods — free at last!");
    return;
  }
}
