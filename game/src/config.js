// Tuning and stage table for Turkey Run — Thanksgiving Escape.
// One clear job: every number the game balances on lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const TURKEY_X = 230;
export const LANE_Y = [418, 512, 606];
export const GROUND_Y = 648;

export const GRAVITY = 2100;
export const JUMP_SPEED = 1000;
export const LANE_SWITCH_MS = 130;

export const ESCAPE_DISTANCE = 1500;
export const START_LIVES = 3;
export const START_FARMER = 0.12;

export const BASE_SPEED = 265;
export const MAX_SPEED = 640;
export const SPEED_PER_METRE = 0.22;

export const HIT_FARMER_JUMP = 0.28;
export const CORN_FARMER_PUSH = 0.03;
export const FARMER_CREEP = 0.0045;

export const POINTS_CORN = 10;
export const POINTS_PUMPKIN = 25;
export const POINTS_FEATHER = 50;
export const POINTS_PER_METRE = 1;

export const INVINCIBLE_MS = 1400;

// Stages of the escape: the farmyard, the cornfield, the kitchen,
// then the woods gate. Each stage changes the palette and the mix
// of hazards the world throws at the turkey.
export const STAGES = [
  {
    name: "The Farmyard",
    until: 500,
    skyTop: "#f9b95c",
    skyBot: "#fde6a8",
    hillFar: "#c98d4b",
    hillNear: "#a5662f",
    ground: "#8a5a2b",
    grass: "#7fae4c",
    hint: "Dodge the fences — grab the corn!",
  },
  {
    name: "The Cornfield",
    until: 1000,
    skyTop: "#f6a54e",
    skyBot: "#fbd98a",
    hillFar: "#b57e35",
    hillNear: "#8f5c24",
    ground: "#7d4f24",
    grass: "#c9a13b",
    hint: "The farmer is closing in — keep moving!",
  },
  {
    name: "The Kitchen",
    until: 1350,
    skyTop: "#e88f3f",
    skyBot: "#f7c873",
    hillFar: "#9c6a35",
    hillNear: "#7a4a20",
    ground: "#6e4420",
    grass: "#b98a3e",
    hint: "The oven is hot! Jump the flames!",
  },
  {
    name: "The Woods Gate",
    until: ESCAPE_DISTANCE,
    skyTop: "#f2a04e",
    skyBot: "#ffe9ad",
    hillFar: "#7d9b4a",
    hillNear: "#5d7a33",
    ground: "#6b4a22",
    grass: "#6fa04e",
    hint: "Almost free — the woods are just ahead!",
  },
];

export function stageFor(distance) {
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance < STAGES[i].until) return { index: i, stage: STAGES[i] };
  }
  return { index: STAGES.length - 1, stage: STAGES[STAGES.length - 1] };
}

export function speedFor(distance) {
  return Math.min(MAX_SPEED, BASE_SPEED + distance * SPEED_PER_METRE);
}

export function spawnGapFor(distance) {
  // Seconds between hazard spawns; the farm gets busier as you run.
  return Math.max(0.65, 1.45 - distance * 0.00045);
}
