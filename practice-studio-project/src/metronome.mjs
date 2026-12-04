export class Metronome {
  constructor() {
    this.timer = null;
    this.nodes = new Set();
  }
  start(ctx, bpm, beats, subdivisions = 1) {
    this.stop();
    let next = ctx.currentTime + 0.05,
      beat = 0;
    this.timer = setInterval(() => {
      while (next < ctx.currentTime + 0.1) {
        if (next >= ctx.currentTime) {
          const o = ctx.createOscillator(),
            g = ctx.createGain();
          o.frequency.value =
            beat % (beats * subdivisions) === 0
              ? 1200
              : beat % subdivisions === 0
                ? 800
                : 600;
          g.gain.setValueAtTime(beat % subdivisions === 0 ? 0.12 : 0.055, next);
          g.gain.exponentialRampToValueAtTime(0.001, next + 0.045);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(next);
          o.stop(next + 0.05);
          this.nodes.add(o);
          o.onended = () => {
            this.nodes.delete(o);
            o.disconnect();
            g.disconnect();
          };
        }
        next += 60 / (bpm * subdivisions);
        beat++;
      }
    }, 25);
  }
  stop() {
    clearInterval(this.timer);
    this.timer = null;
    for (const o of this.nodes) {
      try {
        o.stop();
      } catch {}
    }
    this.nodes.clear();
  }
}
