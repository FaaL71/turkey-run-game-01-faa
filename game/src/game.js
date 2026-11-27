// The game itself: states, the run, the HUD and every screen.
// One clear job: own the loop and decide what the player sees.

import {
  VIEW_W,
  VIEW_H,
  TURKEY_X,
  LANE_Y,
  GRAVITY,
  JUMP_SPEED,
  ESCAPE_DISTANCE,
  START_LIVES,
  START_FARMER,
  HIT_FARMER_JUMP,
  CORN_FARMER_PUSH,
  FARMER_CREEP,
  POINTS_PER_METRE,
  INVINCIBLE_MS,
  stageFor,
  speedFor,
} from "./config.js";
import { SoundBank } from "./audio.js";
import { Input } from "./input.js";
import { World } from "./world.js";
import {
  drawBackground,
  drawTurkey,
  drawFarmer,
  drawOven,
  drawKnife,
  drawKnifeShadow,
  drawCorn,
  drawPumpkin,
  drawFeather,
  drawHay,
  drawFence,
} from "./art.js";

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function button(ctx, x, y, w, h, label, hot) {
  ctx.save();
  ctx.fillStyle = hot ? "#ff8c1a" : "#e8721c";
  ctx.strokeStyle = "#7a2e0e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff3d6";
  ctx.font = "bold 26px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  return { x, y, w, h };
}

function inside(rect, px, py) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

export class TurkeyGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.world = new World();
    this.state = "title";
    this.time = 0;
    this.runPhase = 0;
    this.shake = 0;
    this.flash = 0;
    this.flashText = "";
    this.best = 0;
    this.startBtn = null;
    this.restartBtn = null;
    this.pauseBtn = null;
    this.muteBtn = null;
    this.resetRun();
    this.input.onFirstGesture = () => {
      this.sounds.unlock();
      this.sounds.startMusic();
    };
  }

  resetRun() {
    this.turkey = {
      x: TURKEY_X,
      lane: 1,
      laneY: LANE_Y[1],
      jumpH: 0,
      jumpV: 0,
      jumping: false,
    };
    this.world.reset();
    this.score = 0;
    this.distance = 0;
    this.lives = START_LIVES;
    this.farmer = START_FARMER;
    this.invincibleUntil = 0;
    this.speed = 0;
    this.stageIndex = 0;
    this.stageName = "The Farmyard";
    this.stageHint = "";
    this.stageHintUntil = 0;
    this.escaped = false;
    this.endReason = "";
  }

  startRun() {
    this.resetRun();
    this.state = "playing";
    this.sounds.unlock();
    this.sounds.startMusic();
    this.sounds.gobble();
    this.showStageHint(0);
  }

  showStageHint(index) {
    const { stage } = stageFor(this.distance);
    this.stageName = stage.name;
    this.stageHint = stage.hint;
    this.stageHintUntil = this.time + 3.2;
  }

  switchLane(dir) {
    const next = clamp(this.turkey.lane + dir, 0, 2);
    if (next !== this.turkey.lane) {
      this.turkey.lane = next;
      this.sounds.tone(500, 0.05, "sine", 0.06, 700);
    }
  }

  doJump() {
    if (!this.turkey.jumping) {
      this.turkey.jumping = true;
      this.turkey.jumpV = JUMP_SPEED;
      this.sounds.jump();
    }
  }

  takeHit(kind) {
    if (this.time < this.invincibleUntil) return;
    this.lives -= 1;
    this.farmer = clamp(this.farmer + HIT_FARMER_JUMP, 0, 1);
    this.invincibleUntil = this.time + INVINCIBLE_MS / 1000;
    this.shake = 0.45;
    this.flash = 0.5;
    this.flashText = kind === "knife" ? "THE KNIFE GOT YOU!" : kind === "oven" ? "TOO HOT!" : "OUCH!";
    this.sounds.hit();
    this.sounds.spotted();
    if (this.lives <= 0 || this.farmer >= 1) {
      this.endRun(false, this.farmer >= 1 ? "The farmer caught up with you!" : "Three strikes — dinner is served.");
    }
  }

  endRun(escaped, reason) {
    this.escaped = escaped;
    this.endReason = reason;
    this.state = escaped ? "escaped" : "caught";
    if (this.score > this.best) this.best = this.score;
    if (escaped) {
      this.sounds.win();
      this.sounds.gobble();
    } else {
      this.sounds.lose();
    }
  }

  handleKeys(keys) {
    for (const key of keys) {
      if (key === "m" || key === "M") {
        const muted = this.sounds.toggleMute();
        this.flashText = muted ? "SOUND OFF" : "SOUND ON";
        this.flash = 0.8;
        continue;
      }
      if (this.state === "title") {
        if (Input.isStart(key)) this.startRun();
      } else if (this.state === "playing") {
        if (Input.isUp(key)) this.switchLane(-1);
        else if (Input.isDown(key)) this.switchLane(1);
        else if (Input.isJump(key)) this.doJump();
        else if (key === "p" || key === "P" || key === "Escape") this.state = "paused";
      } else if (this.state === "paused") {
        if (key === "p" || key === "P" || key === "Escape" || Input.isStart(key)) {
          this.state = "playing";
        }
      } else if (this.state === "caught" || this.state === "escaped") {
        if (Input.isRestart(key)) this.startRun();
      }
    }
  }

  handleClicks(clicks) {
    for (const c of clicks) {
      this.sounds.unlock();
      if (this.state === "title" && this.startBtn && inside(this.startBtn, c.x, c.y)) {
        this.sounds.click();
        this.startRun();
        continue;
      }
      if ((this.state === "caught" || this.state === "escaped") && this.restartBtn && inside(this.restartBtn, c.x, c.y)) {
        this.sounds.click();
        this.startRun();
        continue;
      }
      if (this.state === "paused" && this.restartBtn && inside(this.restartBtn, c.x, c.y)) {
        this.sounds.click();
        this.startRun();
        continue;
      }
      if (this.state === "playing" && this.pauseBtn && inside(this.pauseBtn, c.x, c.y)) {
        this.state = "paused";
        continue;
      }
      if (this.muteBtn && inside(this.muteBtn, c.x, c.y)) {
        this.sounds.toggleMute();
        continue;
      }
      if (this.state === "playing") this.doJump();
    }
  }

  update(dt) {
    this.time += dt;
    this.handleKeys(this.input.takeKeys());
    this.handleClicks(this.input.takeClicks());
    if (this.flash > 0) this.flash -= dt;
    if (this.shake > 0) this.shake -= dt;

    if (this.state !== "playing") {
      this.runPhase += dt * 0.6;
      return;
    }

    this.runPhase += dt;
    this.speed = speedFor(this.distance);
    this.distance += (this.speed * dt) / 18;
    this.score += this.speed * dt * (POINTS_PER_METRE / 18);

    const { index, stage } = stageFor(this.distance);
    if (index !== this.stageIndex) {
      this.stageIndex = index;
      this.showStageHint(index);
      this.sounds.gobble();
    }

    // Lane glide.
    const targetY = LANE_Y[this.turkey.lane];
    this.turkey.laneY += (targetY - this.turkey.laneY) * Math.min(1, dt * 14);

    // Jump physics.
    if (this.turkey.jumping) {
      this.turkey.jumpV -= GRAVITY * dt;
      this.turkey.jumpH += this.turkey.jumpV * dt;
      if (this.turkey.jumpH <= 0) {
        this.turkey.jumpH = 0;
        this.turkey.jumping = false;
        this.sounds.land();
      }
    }

    // The farmer never stops: he creeps closer, corn pushes him back.
    this.farmer = clamp(this.farmer + FARMER_CREEP * dt * (1 + this.distance / 1200), 0, 1);
    if (this.farmer >= 1) {
      this.endRun(false, "The farmer caught up with you!");
      return;
    }

    this.world.update(dt, this.speed, this.distance, this.stageIndex, this.sounds);
    const events = this.world.checkCollisions(this.turkey);
    for (const ev of events) {
      if (ev.type === "hit") {
        this.takeHit(ev.kind);
        if (this.state !== "playing") return;
      } else if (ev.type === "pickup") {
        this.score += ev.points;
        if (ev.kind === "corn") {
          this.farmer = clamp(this.farmer - CORN_FARMER_PUSH, 0, 1);
          this.sounds.pickup();
        } else if (ev.kind === "pumpkin") {
          this.sounds.pickup();
        } else {
          this.sounds.feather();
        }
      }
    }

    if (this.distance >= ESCAPE_DISTANCE) {
      this.score += 500;
      this.endRun(true, "You made it to the woods — free at last!");
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 12 * this.shake, (Math.random() - 0.5) * 12 * this.shake);
    }
    const { stage } = stageFor(this.distance);
    drawBackground(ctx, stage, this.world.scrollX, this.time);

    if (this.state === "title") {
      this.drawTitle();
      ctx.restore();
      return;
    }

    // Pickups.
    for (const p of this.world.pickups) {
      const bob = Math.sin(this.time * 5 + p.x * 0.05) * 4;
      if (p.kind === "corn") drawCorn(ctx, p.x, LANE_Y[p.lane] - 6, bob);
      else if (p.kind === "pumpkin") drawPumpkin(ctx, p.x, LANE_Y[p.lane] - 6, bob);
      else drawFeather(ctx, p.x, LANE_Y[p.lane] - 10, bob);
    }

    // Hazards.
    for (const ob of this.world.obstacles) {
      const gy = LANE_Y[ob.lane];
      if (ob.kind === "fence") drawFence(ctx, ob.x, gy + 40);
      else if (ob.kind === "hay") drawHay(ctx, ob.x, gy + 40);
      else if (ob.kind === "oven") drawOven(ctx, ob.x, gy + 40);
      else if (ob.kind === "knife") {
        if (ob.state === "warn") {
          drawKnifeShadow(ctx, ob.x, gy + 40, Math.sin(this.time * 14));
        } else {
          drawKnife(ctx, ob.x, ob.y, ob.state === "stuck" ? 0.12 : 0);
        }
      }
    }

    // The farmer, closing in from the left.
    const farmerX = -150 + this.farmer * 330;
    if (farmerX > -120) {
      drawFarmer(ctx, farmerX, this.turkey.laneY + 6, this.runPhase, this.farmer);
    }

    // The turkey.
    const blink = Math.floor(this.time * 12) % 2 === 0;
    drawTurkey(
      ctx,
      this.turkey.x,
      this.turkey.laneY - this.turkey.jumpH,
      this.runPhase,
      this.turkey.jumping,
      this.time < this.invincibleUntil,
      blink
    );

    this.drawHud();

    // Farmer danger vignette.
    if (this.farmer > 0.6 && this.state === "playing") {
      const pulse = 0.12 + 0.1 * Math.sin(this.time * 6);
      ctx.fillStyle = `rgba(180, 20, 10, ${pulse})`;
      ctx.fillRect(0, 0, 90, VIEW_H);
      ctx.fillStyle = "#fff3d6";
      ctx.font = "bold 24px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("HE'S RIGHT BEHIND YOU!", 18, 690);
    }

    // Hit flash text.
    if (this.flash > 0 && this.flashText) {
      ctx.fillStyle = `rgba(122, 20, 8, ${Math.min(1, this.flash * 2)})`;
      ctx.font = "bold 44px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(this.flashText, VIEW_W / 2, 190);
    }

    // Stage hint banner.
    if (this.time < this.stageHintUntil && this.state === "playing") {
      ctx.fillStyle = "rgba(43, 26, 14, 0.75)";
      ctx.beginPath();
      ctx.roundRect(VIEW_W / 2 - 260, 84, 520, 52, 12);
      ctx.fill();
      ctx.fillStyle = "#ffe9ad";
      ctx.font = "bold 24px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(this.stageHint, VIEW_W / 2, 118);
    }

    if (this.state === "paused") this.drawPaused();
    if (this.state === "caught" || this.state === "escaped") this.drawEnd();
    ctx.restore();
  }

  drawHud() {
    const ctx = this.ctx;
    // Top bar.
    ctx.fillStyle = "rgba(43, 26, 14, 0.82)";
    ctx.beginPath();
    ctx.roundRect(0, 0, VIEW_W, 64, 0);
    ctx.fill();
    ctx.fillStyle = "#ffe9ad";
    ctx.font = "bold 26px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(`SCORE  ${Math.floor(this.score)}`, 24, 40);
    ctx.fillText(`${Math.floor(this.distance)} m / ${ESCAPE_DISTANCE} m`, 300, 40);
    ctx.fillText(stageFor(this.distance).stage.name.toUpperCase(), 640, 40);

    // Lives as hearts.
    ctx.textAlign = "left";
    for (let i = 0; i < START_LIVES; i += 1) {
      const x = 905 + i * 32;
      ctx.fillStyle = i < this.lives ? "#e63946" : "rgba(255,255,255,0.25)";
      ctx.font = "26px 'Trebuchet MS', sans-serif";
      ctx.fillText("♥", x, 42);
    }

    // Pause and mute buttons.
    this.pauseBtn = button(ctx, 1216, 8, 52, 48, "II", false);
    this.muteBtn = button(ctx, 1152, 8, 52, 48, this.sounds.muted ? "✕" : "♪", false);
    // Farmer proximity meter, left of the buttons.
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.roundRect(1010, 24, 120, 16, 8);
    ctx.fill();
    ctx.fillStyle = this.farmer > 0.6 ? "#e63946" : "#f59e0b";
    ctx.beginPath();
    ctx.roundRect(1010, 24, 120 * this.farmer, 16, 8);
    ctx.fill();
    ctx.fillStyle = "#ffe9ad";
    ctx.font = "bold 13px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("FARMER", 1070, 56);
  }

  drawTitle() {
    const ctx = this.ctx;
    // Hero turkey, big.
    drawTurkey(ctx, 1010, 330, this.runPhase, false, false, false);
    drawFarmer(ctx, 1180, 470, this.runPhase, 0.3);

    ctx.textAlign = "center";
    ctx.fillStyle = "#7a2e0e";
    ctx.font = "bold 92px 'Trebuchet MS', sans-serif";
    ctx.fillText("TURKEY RUN", 600, 150);
    ctx.fillStyle = "#a83226";
    ctx.font = "bold 44px 'Trebuchet MS', sans-serif";
    ctx.fillText("— Thanksgiving Escape —", 600, 210);

    ctx.fillStyle = "#3d2410";
    ctx.font = "24px 'Trebuchet MS', sans-serif";
    ctx.fillText("Thanksgiving is coming and YOU are the main course.", 600, 300);
    ctx.fillText("Outrun the farmer, dodge the oven and the carving knives,", 600, 334);
    ctx.fillText("grab corn and pumpkins — and reach the woods, 1500 m away!", 600, 368);

    ctx.font = "bold 22px 'Trebuchet MS', sans-serif";
    ctx.fillStyle = "#5d3617";
    ctx.fillText("↑ / ↓  or  W / S — switch lanes      SPACE — jump", 600, 440);
    ctx.fillText("Click — jump      P — pause      M — mute", 600, 472);

    this.startBtn = button(ctx, 480, 520, 240, 64, "▶  START RUN", true);
    ctx.fillStyle = "#5d3617";
    ctx.font = "20px 'Trebuchet MS', sans-serif";
    ctx.fillText("or press Enter", 600, 622);
    if (this.best > 0) {
      ctx.fillStyle = "#a83226";
      ctx.font = "bold 22px 'Trebuchet MS', sans-serif";
      ctx.fillText(`Best score: ${Math.floor(this.best)}`, 600, 660);
    }
  }

  drawPaused() {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(43, 26, 14, 0.72)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe9ad";
    ctx.font = "bold 64px 'Trebuchet MS', sans-serif";
    ctx.fillText("PAUSED", VIEW_W / 2, 300);
    ctx.font = "26px 'Trebuchet MS', sans-serif";
    ctx.fillText("Take a breath. The farmer waits for no turkey.", VIEW_W / 2, 350);
    this.restartBtn = button(ctx, VIEW_W / 2 - 130, 400, 260, 60, "↻  RESTART", true);
    ctx.font = "22px 'Trebuchet MS', sans-serif";
    ctx.fillText("Press P to keep running", VIEW_W / 2, 510);
  }

  drawEnd() {
    const ctx = this.ctx;
    const won = this.state === "escaped";
    ctx.fillStyle = won ? "rgba(46, 90, 30, 0.78)" : "rgba(60, 16, 8, 0.78)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = "center";
    ctx.fillStyle = won ? "#d8f7b0" : "#ffd23d";
    ctx.font = "bold 84px 'Trebuchet MS', sans-serif";
    ctx.fillText(won ? "ESCAPED!" : "CAUGHT!", VIEW_W / 2, 220);
    ctx.fillStyle = "#fff3d6";
    ctx.font = "28px 'Trebuchet MS', sans-serif";
    ctx.fillText(this.endReason, VIEW_W / 2, 280);
    if (won) {
      ctx.font = "24px 'Trebuchet MS', sans-serif";
      ctx.fillText("No turkey dinner this year. Gobble gobble!", VIEW_W / 2, 318);
    } else {
      ctx.font = "24px 'Trebuchet MS', sans-serif";
      ctx.fillText("The farmer is already sharpening the knife…", VIEW_W / 2, 318);
    }
    ctx.font = "bold 34px 'Trebuchet MS', sans-serif";
    ctx.fillText(`SCORE  ${Math.floor(this.score)}`, VIEW_W / 2, 400);
    ctx.font = "26px 'Trebuchet MS', sans-serif";
    ctx.fillText(`Distance: ${Math.floor(this.distance)} m   •   Best: ${Math.floor(this.best)}`, VIEW_W / 2, 444);
    this.restartBtn = button(ctx, VIEW_W / 2 - 140, 500, 280, 64, "↻  RUN AGAIN", true);
    ctx.font = "22px 'Trebuchet MS', sans-serif";
    ctx.fillText("or press R", VIEW_W / 2, 610);
  }
}
