// Keyboard and mouse input for Turkey Run.
// One clear job: turn keys and clicks into game actions.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.pressed = new Set();
    this.queue = [];
    this.clicks = [];
    this.onFirstGesture = null;

    window.addEventListener("keydown", (ev) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(ev.key)) {
        ev.preventDefault();
      }
      if (!ev.repeat) {
        this.pressed.add(ev.key);
        this.queue.push(ev.key);
        this.noteGesture();
      }
    });
    window.addEventListener("keyup", (ev) => {
      this.pressed.delete(ev.key);
    });
    canvas.addEventListener("pointerdown", (ev) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * 1280;
      const y = ((ev.clientY - rect.top) / rect.height) * 720;
      this.clicks.push({ x, y });
      this.noteGesture();
    });
  }

  noteGesture() {
    if (this.onFirstGesture) {
      const fn = this.onFirstGesture;
      this.onFirstGesture = null;
      fn();
    }
  }

  takeKeys() {
    const keys = this.queue;
    this.queue = [];
    return keys;
  }

  takeClicks() {
    const clicks = this.clicks;
    this.clicks = [];
    return clicks;
  }

  static isUp(key) {
    return key === "ArrowUp" || key === "w" || key === "W";
  }

  static isDown(key) {
    return key === "ArrowDown" || key === "s" || key === "S";
  }

  static isJump(key) {
    return key === " ";
  }

  static isStart(key) {
    return key === "Enter" || key === " ";
  }

  static isRestart(key) {
    return key === "r" || key === "R" || key === "Enter" || key === " ";
  }
}
