// The moving world: hazards, food and the farmer's patience.
// One clear job: spawn things, move them, and decide what hits the turkey.

import {
  LANE_Y,
  POINTS_CORN,
  POINTS_PUMPKIN,
  POINTS_FEATHER,
  spawnGapFor,
} from "./config.js";

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pickLaneExcept(except) {
  const lanes = [0, 1, 2].filter((l) => l !== except);
  return lanes[randInt(0, lanes.length - 1)];
}

export class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.obstacles = [];
    this.pickups = [];
    this.spawnTimer = 0.9;
    this.pickupTimer = 0.4;
    this.scrollX = 0;
    this.knifeWarned = false;
  }

  spawnHazard(distance, stageIndex) {
    const roll = Math.random();
    const lane = randInt(0, 2);
    if (roll < 0.3) {
      // A fence or hay bale: jump it.
      this.obstacles.push({
        kind: Math.random() < 0.5 ? "fence" : "hay",
        lane,
        x: 1350,
        hit: false,
      });
    } else if (roll < 0.55 && stageIndex >= 1) {
      // A carving knife drops from the sky — its shadow warns first.
      this.obstacles.push({
        kind: "knife",
        lane,
        x: 1350,
        y: -60,
        vy: 0,
        state: "warn",
        warnT: 0.85,
        hit: false,
      });
    } else if (roll < 0.78 && stageIndex >= 2) {
      // The oven: a hot box on the ground. Jump it or switch lanes.
      this.obstacles.push({
        kind: "oven",
        lane,
        x: 1350,
        hit: false,
      });
    } else {
      // A double fence: two lanes blocked, one stays open.
      const open = randInt(0, 2);
      for (let l = 0; l < 3; l += 1) {
        if (l === open) continue;
        this.obstacles.push({
          kind: "fence",
          lane: l,
          x: 1350,
          hit: false,
        });
      }
    }
    // Sometimes a knife drops right where the turkey is running.
    if (stageIndex >= 1 && Math.random() < 0.22) {
      this.obstacles.push({
        kind: "knife",
        lane: randInt(0, 2),
        x: 1350,
        y: -60,
        vy: 0,
        state: "warn",
        warnT: 0.7,
        hit: false,
      });
    }
  }

  spawnPickup() {
    const roll = Math.random();
    const lane = randInt(0, 2);
    if (roll < 0.62) {
      // A trail of corn in one lane.
      for (let i = 0; i < 3; i += 1) {
        this.pickups.push({ kind: "corn", lane, x: 1350 + i * 70, taken: false });
      }
    } else if (roll < 0.88) {
      this.pickups.push({ kind: "pumpkin", lane, x: 1350, taken: false });
    } else {
      this.pickups.push({ kind: "feather", lane, x: 1350, taken: false });
    }
  }

  update(dt, speed, distance, stageIndex, sounds) {
    this.scrollX += speed * dt;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnHazard(distance, stageIndex);
      this.spawnTimer = spawnGapFor(distance) * (0.85 + Math.random() * 0.4);
    }
    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0) {
      this.spawnPickup();
      this.pickupTimer = 1.1 + Math.random() * 1.4;
    }

    for (const ob of this.obstacles) {
      ob.x -= speed * dt;
      if (ob.kind === "knife") {
        if (ob.state === "warn") {
          ob.warnT -= dt;
          if (ob.warnT <= 0) {
            ob.state = "falling";
            if (sounds) sounds.knifeWhistle();
          }
        } else if (ob.state === "falling") {
          ob.vy += 4200 * dt;
          ob.y += ob.vy * dt;
          if (ob.y >= LANE_Y[ob.lane] - 10) {
            ob.y = LANE_Y[ob.lane] - 10;
            ob.state = "stuck";
            ob.stuckT = 0.8;
          }
        } else if (ob.state === "stuck") {
          ob.stuckT -= dt;
        }
      }
    }
    this.obstacles = this.obstacles.filter((ob) => {
      if (ob.kind === "knife" && ob.state === "stuck" && ob.stuckT <= 0) return false;
      return ob.x > -120;
    });

    for (const p of this.pickups) p.x -= speed * dt;
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);
  }

  // Returns "hit" events for the game to resolve: { kind, points }.
  checkCollisions(turkey) {
    const events = [];
    const turkeyY = LANE_Y[turkey.lane] - turkey.jumpH;
    for (const ob of this.obstacles) {
      if (ob.hit) continue;
      const dx = Math.abs(ob.x - turkey.x);
      if (ob.kind === "knife") {
        if (ob.state === "falling" || ob.state === "stuck") {
          if (ob.lane === turkey.lane && dx < 46 && Math.abs(ob.y - turkeyY) < 70) {
            ob.hit = true;
            events.push({ type: "hit", kind: "knife" });
          }
        }
        continue;
      }
      if (ob.lane !== turkey.lane) continue;
      if (dx < 38 && turkey.jumpH < 50) {
        ob.hit = true;
        events.push({ type: "hit", kind: ob.kind });
      }
    }
    for (const p of this.pickups) {
      if (p.taken) continue;
      const dx = Math.abs(p.x - turkey.x);
      const dy = Math.abs(LANE_Y[p.lane] - turkeyY);
      if (p.lane === turkey.lane && dx < 48 && dy < 90) {
        p.taken = true;
        const points =
          p.kind === "corn" ? POINTS_CORN : p.kind === "pumpkin" ? POINTS_PUMPKIN : POINTS_FEATHER;
        events.push({ type: "pickup", kind: p.kind, points });
      }
    }
    return events;
  }
}
