export class Waveform {
  constructor(canvas, { overview = false } = {}) {
    this.overview = overview;
    this.canvas = canvas;
    canvas.setAttribute?.("role", "slider");
    canvas.setAttribute?.("aria-orientation", "horizontal");
    canvas.setAttribute?.("aria-valuemin", "0");
    this.zoom = 1;
    this.start = 0;
    this.channels = [];
    this.duration = 0;
  }
  load(buffer) {
    this.zoom = 1;
    this.start = 0;
    this.duration = buffer?.duration || 0;
    this.canvas.setAttribute?.("aria-valuemax", String(this.duration));
    this.canvas.setAttribute?.("aria-disabled", String(!this.duration));
    this.channels = [];
    if (!buffer) return;
    for (let c = 0; c < Math.min(2, buffer.numberOfChannels); c++) {
      const data = buffer.getChannelData(c),
        bins = 12000,
        step = Math.max(1, Math.floor(data.length / bins)),
        peaks = [];
      for (let i = 0; i < data.length; i += step) {
        let max = 0,
          rms = 0,
          count = 0;
        for (
          let j = i;
          j < Math.min(data.length, i + step);
          j += Math.max(1, Math.floor(step / 80))
        ) {
          max = Math.max(max, Math.abs(data[j]));
          rms += data[j] ** 2;
          count++;
        }
        peaks.push([max, Math.sqrt(rms / Math.max(1, count))]);
      }
      this.channels.push(peaks);
    }
  }
  range(position) {
    const span = this.duration / this.zoom;
    this.start = Math.max(0, Math.min(this.start, this.duration - span));
    if (position < this.start || position > this.start + span)
      this.start = Math.min(
        Math.max(0, position - span * 0.25),
        this.duration - span,
      );
    return { start: this.start, span };
  }
  setZoom(zoom, position = 0) {
    this.zoom = Math.max(1, Math.min(32, Number(zoom) || 1));
    const span = this.duration / this.zoom;
    this.start = Math.max(
      0,
      Math.min(this.duration - span, position - span / 2),
    );
  }
  at(clientX) {
    const rect = this.canvas.getBoundingClientRect();
    return (
      this.start +
      (Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) *
        this.duration) /
        this.zoom
    );
  }
  hitNode(clientX, clientY) {
    const r=this.canvas.getBoundingClientRect(), x=clientX-r.left, y=clientY-r.top;
    return (this.nodes||[]).filter(n=>Math.abs(n.x-x)<=10 && Math.abs(n.y-y)<=12).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]||null;
  }
  draw({
    position = 0,
    marks = [],
    loop = false,
    a = 0,
    b = 0,
    beats = [],
    chords = [],
    chordLabel = value => value,
    viewport = null,
  }) {
    this.nodes = [];
    const canvas = this.canvas,
      r = canvas.getBoundingClientRect(),
      dpr = globalThis.devicePixelRatio || 1,
      w = r.width,
      h = r.height;
    if (!w) return;
    const accessiblePosition = Math.round(position * 10) / 10;
    if (this.lastAccessiblePosition !== accessiblePosition) {
      this.lastAccessiblePosition = accessiblePosition;
      canvas.setAttribute?.("aria-valuenow", String(accessiblePosition));
      canvas.setAttribute?.(
        "aria-valuetext",
        `${Math.floor(position / 60)}:${String(Math.floor(position % 60)).padStart(2, "0")}`,
      );
    }
    if (
      canvas.width !== Math.round(w * dpr) ||
      canvas.height !== Math.round(h * dpr)
    ) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!this.channels.length) return;
    const { start, span } = this.range(position),
      x = (t) => ((t - start) / span) * w;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#15232d");
    grad.addColorStop(1, "#15232d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.font = "11px system-ui";
    const interval =
      span > 180 ? 30 : span > 60 ? 10 : span > 20 ? 5 : span > 8 ? 2 : 1;
    for (
      let t = Math.ceil(start / interval) * interval;
      t < start + span;
      t += interval
    ) {
      ctx.strokeStyle = "#b1d7ff14";
      ctx.beginPath();
      ctx.moveTo(x(t), 0);
      ctx.lineTo(x(t), h);
      ctx.stroke();
      ctx.fillStyle = "#93aab9";
      ctx.fillText(
        `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`,
        x(t) + 4,
        h - 5,
      );
    }
    for (const t of beats) {
      if (t < start || t > start + span) continue;
      ctx.fillStyle = "#73e1d725";
      ctx.fillRect(x(t), 24, 1, h - 40);
    }
    if (loop) {
      ctx.fillStyle = "#ffae7614";
      ctx.fillRect(x(a), 0, x(b) - x(a), h);
    }
    const chordHeight = !this.overview && chords.length ? 28 : 0;
    if(chords.length){
      ctx.font="600 12px system-ui";
      for(const [index,chord] of chords.entries()){
        if(chord.end<start||chord.start>start+span)continue;
        const left=Math.max(0,x(chord.start)),right=Math.min(w,x(chord.end)),width=Math.max(1,right-left-1),active=position>=chord.start&&position<chord.end;
        ctx.fillStyle=active?"#246d82":chord.edited?"#b9dbcd":"#d3e3e7";
        ctx.fillRect(left,0,width,this.overview?4:26);
        const label=chord.chord==="N"?"—":chordLabel(chord.chord);
        if(!this.overview && width>ctx.measureText(label).width+12){ctx.fillStyle=active?"#fff":"#202629";ctx.fillText(label,left+6,18);}
        if(!this.overview && chord.start>=start && chord.start<=start+span){
          const nodeX=Math.max(6,Math.min(w-6,x(chord.start)));
          ctx.fillStyle="#fff";ctx.strokeStyle="#246d82";ctx.lineWidth=2;ctx.beginPath();ctx.arc(nodeX,7,4,0,Math.PI*2);ctx.fill();ctx.stroke();
          this.nodes.push({kind:"chord",index,at:chord.start,x:nodeX,y:7});
        }
      }
    }
    const compact = this.overview;
    const band = (h - (compact ? 20 : 64) - chordHeight) / this.channels.length;
    this.channels.forEach((peaks, c) => {
      const middle = (compact ? 4 : 40 + chordHeight) + band * (c + 0.5),
        count = Math.floor(w / 2);
      for (let i = 0; i < count; i++) {
        const t = start + (i / count) * span,
          peak = peaks[
            Math.min(
              peaks.length - 1,
              Math.floor((t / this.duration) * peaks.length),
            )
          ] || [0, 0],
          height = Math.max(1, peak[0] * band * 0.9),
          rms = peak[1] * band * 0.9;
        ctx.fillStyle = t < position ? "#82bfff" : "#9dc5e8";
        ctx.globalAlpha = t < position ? 0.9 : 0.65;
        ctx.fillRect(i * 2, middle - height / 2, 1.3, height);
        ctx.globalAlpha = 1;
        ctx.fillStyle = t < position ? "#ffe2c4" : "#a8edf2";
        ctx.fillRect(i * 2, middle - rms / 2, 1, rms);
      }
    });
    if (viewport && this.overview) {
      const left = x(viewport.start),
        width = x(viewport.start + viewport.span) - left;
      ctx.fillStyle = "#9dc5e822";
      ctx.fillRect(left, 0, width, h);
      ctx.strokeStyle = "#8cd7d5";
      ctx.lineWidth = 2;
      ctx.strokeRect(left + 1, 1, Math.max(0, width - 2), h - 2);
    }
    const occupied = [-Infinity, -Infinity, -Infinity];
    ctx.font = "bold 11px system-ui";
    for (const m of [...marks].sort((a, b) => a.at - b.at)) {
      if (m.at < start || m.at > start + span) continue;
      const label = m.name.slice(0, 36),
        width = Math.min(w, ctx.measureText(label).width + 12),
        left = Math.max(0, Math.min(w - width, x(m.at)));
      let lane = occupied.findIndex((right) => left > right + 5);
      if (lane < 0) lane = 2;
      occupied[lane] = left + width;
      ctx.fillStyle = "#b2ceff";
      ctx.fillRect(x(m.at), 18 + chordHeight + lane * 18, 1, h - 35 - chordHeight - lane * 18);
      ctx.fillStyle = "#253e62";
      ctx.fillRect(left, chordHeight + lane * 18, width, 17);
      ctx.fillStyle = "#e1edff";
      ctx.fillText(label, left + 6, chordHeight + lane * 18 + 12);
      if(!this.overview){
        const nx=Math.max(6,Math.min(w-6,x(m.at))),ny=chordHeight+lane*18+8;
        ctx.fillStyle="#fff";ctx.strokeStyle="#607fa2";ctx.lineWidth=2;ctx.beginPath();ctx.arc(nx,ny,4,0,Math.PI*2);ctx.fill();ctx.stroke();
        this.nodes.push({kind:"mark",id:m.id,at:m.at,x:nx,y:ny});
      }
    }
    if (loop) {
      ctx.font = "bold 12px system-ui";
      for (const [v, label] of [
        [a, "A"],
        [b, "B"],
      ]) {
        if (v < start || v > start + span) continue;
        ctx.fillStyle = "#ffae76";
        ctx.fillRect(x(v), 0, 1, h);
        ctx.fillText(label, Math.max(2, Math.min(w - 12, x(v) + 4)), h - 20);
      }
    }
    const playX = x(position);
    ctx.shadowColor = "#ffe1ba";
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fff4e5";
    ctx.fillRect(playX, 0, 1.5, h);
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(playX - 4, 0);
    ctx.lineTo(playX + 4, 0);
    ctx.lineTo(playX, 7);
    ctx.fill();
  }
}
