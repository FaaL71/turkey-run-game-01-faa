// All sound in Turkey Run is synthesized with WebAudio — no audio files.
// One clear job: every beep, gobble and jingle the game makes.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  unlock() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (err) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  jump() {
    this.tone(280, 0.16, "square", 0.1, 620);
  }

  land() {
    this.tone(140, 0.08, "triangle", 0.08, 90);
  }

  pickup() {
    this.tone(880, 0.09, "sine", 0.14);
    setTimeout(() => this.tone(1318, 0.12, "sine", 0.14), 70);
  }

  feather() {
    [660, 880, 1100, 1320].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.12, "sine", 0.13), i * 60);
    });
  }

  hit() {
    this.tone(220, 0.25, "sawtooth", 0.16, 70);
    this.tone(90, 0.3, "square", 0.12, 45);
  }

  gobble() {
    // A proud turkey gobble: three fast low blips.
    [420, 380, 340].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.09, "square", 0.13, f * 0.7), i * 95);
    });
  }

  spotted() {
    this.tone(520, 0.12, "square", 0.12, 780);
    setTimeout(() => this.tone(780, 0.14, "square", 0.12, 1040), 110);
  }

  knifeWhistle() {
    this.tone(1500, 0.35, "sine", 0.06, 500);
  }

  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.22, "triangle", 0.15), i * 130);
    });
  }

  lose() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.3, "triangle", 0.14), i * 160);
    });
  }

  click() {
    this.tone(700, 0.06, "sine", 0.1);
  }

  startMusic() {
    if (this.musicTimer || !this.ctx) return;
    // A lazy autumn pluck: a looping 8-note line, quiet on purpose.
    const line = [392, 0, 440, 0, 494, 392, 330, 0];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const f = line[this.musicStep % line.length];
      this.musicStep += 1;
      if (f) this.tone(f, 0.18, "triangle", 0.045);
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
