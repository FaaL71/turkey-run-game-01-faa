// All art in Turkey Run is drawn in canvas code — no image files.
// One clear job: every sprite and backdrop the game shows.

import { LANE_Y, GROUND_Y } from "./config.js";

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// The hero: a plump brown turkey, mid-stride, beak first into freedom.
export function drawTurkey(ctx, x, y, runPhase, jumping, invincible, blink) {
  ctx.save();
  if (invincible && blink) ctx.globalAlpha = 0.6;
  const bob = jumping ? 0 : Math.sin(runPhase * 10) * 3;
  const legSwing = jumping ? 0.5 : Math.sin(runPhase * 10) * 0.6;

  // Tail fan.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(x - 34, y - 18 + bob);
    ctx.rotate(i * 0.38);
    ellipse(ctx, 0, -26, 9, 26, i % 2 === 0 ? "#8a5a2b" : "#a06a33");
    ellipse(ctx, 0, -34, 5, 12, "#e8b64c");
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = "#e07b39";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 16);
  ctx.lineTo(x - 6 + Math.sin(legSwing) * 14, y + 34);
  ctx.moveTo(x + 8, y + 16);
  ctx.lineTo(x + 8 - Math.sin(legSwing) * 14, y + 34);
  ctx.stroke();
  // Body.
  ellipse(ctx, x, y + bob, 36, 26, "#7a4a21");
  ellipse(ctx, x - 4, y + 4 + bob, 30, 20, "#96602c");
  // Wing.
  ctx.save();
  ctx.translate(x - 4, y - 2 + bob);
  ctx.rotate(jumping ? -0.5 : Math.sin(runPhase * 10) * 0.25);
  ellipse(ctx, -6, 0, 20, 11, "#5d3617");
  ctx.restore();
  // Neck and head.
  ctx.strokeStyle = "#7a4a21";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 8 + bob);
  ctx.quadraticCurveTo(x + 38, y - 26 + bob, x + 34, y - 36 + bob);
  ctx.stroke();
  circle(ctx, x + 34, y - 40 + bob, 13, "#c98d4b");
  // Beak.
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.moveTo(x + 44, y - 42 + bob);
  ctx.lineTo(x + 58, y - 37 + bob);
  ctx.lineTo(x + 44, y - 33 + bob);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ellipse(ctx, x + 40, y - 28 + bob, 4, 8, "#d43d2a");
  // Eye.
  circle(ctx, x + 38, y - 44 + bob, 3.5, "#1c1006");
  circle(ctx, x + 39, y - 45 + bob, 1.2, "#ffffff");
  ctx.restore();
}

// The farmer: straw hat, red shirt, overalls, and a very grumpy face.
// He runs in from the left edge whenever the turkey stumbles.
export function drawFarmer(ctx, x, y, runPhase, closeness) {
  ctx.save();
  const bob = Math.sin(runPhase * 9) * 3;
  const legSwing = Math.sin(runPhase * 9) * 0.55;
  // Legs (overalls).
  ctx.strokeStyle = "#2f5d8a";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 10);
  ctx.lineTo(x - 8 + Math.sin(legSwing) * 18, y + 40);
  ctx.moveTo(x + 10, y + 10);
  ctx.lineTo(x + 10 - Math.sin(legSwing) * 18, y + 40);
  ctx.stroke();
  // Body: red shirt.
  ellipse(ctx, x, y - 8 + bob, 26, 26, "#c0392b");
  // Overalls straps.
  ctx.strokeStyle = "#2f5d8a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 26 + bob);
  ctx.lineTo(x - 8, y - 6 + bob);
  ctx.moveTo(x + 12, y - 26 + bob);
  ctx.lineTo(x + 8, y - 6 + bob);
  ctx.stroke();
  // Arms pumping.
  ctx.strokeStyle = "#c0392b";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 18 + bob);
  ctx.lineTo(x + 34 + Math.sin(legSwing) * 8, y + 2 + bob);
  ctx.moveTo(x - 20, y - 18 + bob);
  ctx.lineTo(x - 34 - Math.sin(legSwing) * 8, y + 2 + bob);
  ctx.stroke();
  // Head.
  circle(ctx, x + 4, y - 44 + bob, 16, "#f2c89b");
  // Straw hat.
  ellipse(ctx, x + 4, y - 54 + bob, 26, 7, "#e8c96a");
  ellipse(ctx, x + 4, y - 60 + bob, 14, 9, "#d9b64f");
  // Angry eyes and moustache.
  ctx.strokeStyle = "#1c1006";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 52 + bob);
  ctx.lineTo(x + 4, y - 48 + bob);
  ctx.moveTo(x + 14, y - 52 + bob);
  ctx.lineTo(x + 8, y - 48 + bob);
  ctx.stroke();
  ellipse(ctx, x + 10, y - 34 + bob, 9, 3.5, "#6b4a22");
  // Shout lines when he is really close.
  if (closeness > 0.6) {
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 20px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("COME BACK HERE!", x + 60, y - 84 + bob);
  }
  ctx.restore();
}

// A glowing kitchen oven with its door open — jump it or change lanes.
export function drawOven(ctx, x, y) {
  ctx.save();
  // Body.
  ctx.fillStyle = "#3d3d4d";
  ctx.fillRect(x - 42, y - 64, 84, 64);
  ctx.fillStyle = "#565668";
  ctx.fillRect(x - 42, y - 64, 84, 10);
  // Open door with fire inside.
  ctx.fillStyle = "#ff7b1c";
  ctx.fillRect(x - 32, y - 46, 64, 46);
  ctx.fillStyle = "#ffd23d";
  ctx.beginPath();
  ctx.moveTo(x - 22, y);
  ctx.quadraticCurveTo(x - 28, y - 26, x - 12, y - 30);
  ctx.quadraticCurveTo(x - 6, y - 12, x, y - 30);
  ctx.quadraticCurveTo(x + 8, y - 10, x + 14, y - 28);
  ctx.quadraticCurveTo(x + 24, y - 22, x + 22, y);
  ctx.closePath();
  ctx.fill();
  // Door swung open.
  ctx.fillStyle = "#2b2b38";
  ctx.fillRect(x + 42, y - 20, 26, 20);
  // Knobs.
  circle(ctx, x - 24, y - 56, 4, "#ffd23d");
  circle(ctx, x, y - 56, 4, "#ffd23d");
  circle(ctx, x + 24, y - 56, 4, "#ffd23d");
  ctx.restore();
}

// A carving knife, falling point-first. A shadow on the ground warns first.
export function drawKnife(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ctx.fillStyle = "#d7dee8";
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(10, -6);
  ctx.lineTo(10, 6);
  ctx.lineTo(-10, 6);
  ctx.lineTo(-10, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#5d3a1a";
  ctx.fillRect(-7, 6, 14, 22);
  circle(ctx, 0, 12, 2, "#d7dee8");
  circle(ctx, 0, 20, 2, "#d7dee8");
  ctx.restore();
}

export function drawKnifeShadow(ctx, x, groundY, pulse) {
  ctx.save();
  ctx.globalAlpha = 0.25 + pulse * 0.2;
  ctx.fillStyle = "#7a1f0e";
  ctx.beginPath();
  ctx.ellipse(x, groundY, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = "#7a1f0e";
  ctx.font = "bold 22px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("!", x, groundY - 14);
  ctx.restore();
}

export function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = "#ffd23d";
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 17, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d9a400";
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-6 + i * 6, -12);
    ctx.lineTo(-6 + i * 6, 12);
    ctx.stroke();
  }
  ctx.fillStyle = "#5d9b3a";
  ctx.beginPath();
  ctx.ellipse(8, -14, 10, 5, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = "#e8721c";
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.ellipse(-7, 0, 8, 15, 0, 0, Math.PI * 2);
  ctx.ellipse(7, 0, 8, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5d7a33";
  ctx.fillRect(-2, -22, 5, 8);
  ctx.restore();
}

export function drawFeather(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(0.4);
  ellipse(ctx, 0, 0, 9, 20, "#e8b64c");
  ellipse(ctx, 0, -6, 5, 12, "#fff3d6");
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(-1, 14, 2, 12);
  ctx.restore();
}

export function drawHay(ctx, x, y) {
  ctx.save();
  circle(ctx, x, y - 22, 30, "#d9a441");
  circle(ctx, x - 18, y - 12, 20, "#c98f2e");
  circle(ctx, x + 18, y - 12, 20, "#c98f2e");
  ctx.strokeStyle = "#a67c1e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 22, 30, 0.3, 2.6);
  ctx.arc(x, y - 22, 20, 0.5, 2.8);
  ctx.stroke();
  ctx.restore();
}

export function drawFence(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(x - 34, y - 34, 68, 8);
  ctx.fillRect(x - 34, y - 16, 68, 8);
  ctx.fillStyle = "#6b4420";
  ctx.fillRect(x - 30, y - 44, 8, 44);
  ctx.fillRect(x + 22, y - 44, 8, 44);
  ctx.restore();
}

// Rolling hills, a barn, fences and drifting leaves behind the action.
export function drawBackground(ctx, stage, scrollX, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Sun.
  circle(ctx, 1080, 110, 52, "#fff3c4");
  circle(ctx, 1080, 110, 40, "#ffe27a");

  // Far hills.
  ctx.fillStyle = stage.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 420);
  for (let x = 0; x <= 1280; x += 40) {
    const sx = x + scrollX * 0.15;
    ctx.lineTo(x, 400 + Math.sin(sx * 0.004) * 26);
  }
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // Barn on the far hill.
  const barnX = 980 - ((scrollX * 0.15) % 1400);
  ctx.fillStyle = "#a83226";
  ctx.fillRect(barnX, 300, 110, 80);
  ctx.fillStyle = "#7d241a";
  ctx.beginPath();
  ctx.moveTo(barnX - 8, 302);
  ctx.lineTo(barnX + 55, 258);
  ctx.lineTo(barnX + 118, 302);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f7e6c4";
  ctx.fillRect(barnX + 40, 330, 30, 50);

  // Near hills.
  ctx.fillStyle = stage.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 500);
  for (let x = 0; x <= 1280; x += 40) {
    const sx = x + scrollX * 0.3;
    ctx.lineTo(x, 480 + Math.sin(sx * 0.006 + 2) * 22);
  }
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // Drifting autumn leaves.
  ctx.fillStyle = "rgba(214, 90, 20, 0.7)";
  for (let i = 0; i < 10; i += 1) {
    const lx = ((i * 173 + time * 40) % 1400) - 60;
    const ly = 60 + ((i * 97) % 260) + Math.sin(time * 2 + i) * 12;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time + i);
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }

  // Grass strip and dirt track.
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, 380, 1280, 268);
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, 400, 1280, 248);
  // Lane guides.
  ctx.strokeStyle = "rgba(255, 243, 214, 0.35)";
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 22]);
  for (const ly of LANE_Y) {
    ctx.beginPath();
    ctx.moveTo(0, ly + 46);
    ctx.lineTo(1280, ly + 46);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Speed lines on the dirt.
  ctx.strokeStyle = "rgba(0, 0, 0, 0.12)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i += 1) {
    const px = ((i * 211 - scrollX * 1.4) % 1400 + 1400) % 1400 - 60;
    const py = 430 + ((i * 53) % 200);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + 46, py);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, GROUND_Y, 1280, 720 - GROUND_Y);
}
