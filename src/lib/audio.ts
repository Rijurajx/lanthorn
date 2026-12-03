/**
 * Sound, synthesized with Web Audio so there are no licenses to track (docs/04 section 11).
 * - Nothing plays before the first gesture (The Reach). The context is created on unlock().
 * - At most one interface sound per second. Pitch and timing vary so nothing repeats exactly.
 * - Ambient beds by rank live here too (see setAmbient).
 */

import type { Rank } from "@/config/archive";

export type Sfx =
  | "reach"
  | "folio"
  | "unfurl"
  | "quill"
  | "ribbon"
  | "door"
  | "gate"
  | "chart"
  | "rankUp"
  | "key"
  | "locked"
  | "candle";

const MIN_GAP_MS = 1000;
const AMBIENT_LEVEL = 0.17;

class ArchiveAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private ambientBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private lastSfx = 0;
  private muted = false;
  private ambientRank: Rank | null = null;
  private ambientNodes: { stop: (t: number) => void; gain: GainNode } | null = null;
  private duck = 1;

  get unlocked() {
    return !!this.ctx;
  }

  unlock() {
    if (this.ctx || typeof window === "undefined") {
      void this.ctx?.resume();
      return;
    }
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(ctx.destination);
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.5;
    this.sfxBus.connect(this.master);
    this.ambientBus = ctx.createGain();
    this.ambientBus.gain.value = AMBIENT_LEVEL;
    this.ambientBus.connect(this.master);
    // A shared noise buffer for paper, wind and stone.
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brown-ish
      data[i] = last * 3.5 * 0.5 + white * 0.5;
    }
    this.noise = buf;
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.25);
    }
  }

  /** Lower the bed while reading, restore on movement. */
  setDuck(reading: boolean) {
    const target = reading ? 0.55 : 1;
    if (target === this.duck || !this.ctx || !this.ambientBus) return;
    this.duck = target;
    this.ambientBus.gain.setTargetAtTime(AMBIENT_LEVEL * target, this.ctx.currentTime, 1.5);
  }

  /** A brief dip, used at the rank-up moment. */
  dip(seconds = 1) {
    if (!this.ctx || !this.ambientBus) return;
    const t = this.ctx.currentTime;
    const g = this.ambientBus.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(AMBIENT_LEVEL * 0.15, t, 0.15);
    g.setTargetAtTime(AMBIENT_LEVEL * this.duck, t + seconds, 0.8);
  }

  play(name: Sfx, opts: { force?: boolean } = {}) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxBus || this.muted) return;
    const now = performance.now();
    if (!opts.force && now - this.lastSfx < MIN_GAP_MS) return;
    this.lastSfx = now;
    const vary = (v: number, amt = 0.06) => v * (1 + (Math.random() * 2 - 1) * amt);
    const t = ctx.currentTime + Math.random() * 0.03;
    switch (name) {
      case "reach":
        this.tone(vary(98, 0.02), t, 3.2, 0.55, "sine", 420);
        this.tone(vary(147, 0.02), t + 0.05, 2.6, 0.18, "triangle", 600);
        break;
      case "folio":
        this.paper(t, 0.45, vary(2400), 0.32);
        break;
      case "unfurl":
      case "chart":
        this.paper(t, 0.9, vary(1600), 0.28);
        this.paper(t + 0.25, 0.6, vary(2600), 0.12);
        break;
      case "quill":
        for (let i = 0; i < 3; i++) this.paper(t + i * vary(0.09, 0.3), 0.07, vary(5200, 0.15), 0.12, "highpass");
        break;
      case "ribbon":
        this.paper(t, 0.3, vary(900), 0.22);
        break;
      case "door":
        this.thud(t, vary(70), 0.5);
        this.paper(t, 0.6, 400, 0.12);
        break;
      case "locked":
        this.thud(t, vary(55), 0.28);
        break;
      case "gate":
        this.thud(t, vary(48), 0.9);
        this.paper(t, 2.2, 260, 0.2);
        break;
      case "rankUp":
        this.flame(t, 1.4);
        this.bell(t + 0.6, vary(392, 0.01));
        break;
      case "key":
        this.bell(t, vary(1760, 0.03), 0.06, 0.5);
        this.bell(t + 0.07, vary(2349, 0.03), 0.04, 0.4);
        break;
      case "candle":
        this.flame(t, 0.6);
        break;
    }
  }

  /* -------- ambient beds by rank -------- */

  setAmbient(rank: Rank) {
    const ctx = this.ctx;
    if (!ctx || !this.ambientBus || this.ambientRank === rank) return;
    this.ambientRank = rank;
    const t = ctx.currentTime;
    const fade = 4;
    this.ambientNodes?.stop(t + fade);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + fade);
    gain.connect(this.ambientBus);
    const stops: ((at: number) => void)[] = [];

    // Air: filtered noise, always present, very faint.
    stops.push(this.loopNoise(gain, 320, 0.55, 0.07));

    const drone = (freqs: number[], level: number, type: OscillatorType = "sine") => {
      for (const f of freqs) stops.push(this.loopTone(gain, f, level, type));
    };
    switch (rank) {
      case "wanderer":
        drone([55], 0.08);
        break;
      case "scribe":
        stops.push(this.loopNoise(gain, 700, 1.2, 0.08));
        drone([55, 82.4], 0.1);
        break;
      case "acolyte":
        drone([55, 82.4, 110], 0.1, "triangle");
        drone([164.8], 0.035);
        break;
      case "warden":
        drone([41.2, 61.7, 82.4], 0.12, "triangle");
        drone([123.5, 185], 0.03);
        break;
      case "keeper":
        drone([65.4, 98, 130.8], 0.1, "triangle");
        drone([196, 261.6, 329.6], 0.03);
        break;
    }
    this.ambientNodes = {
      gain,
      stop: (at) => {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, at);
        stops.forEach((s) => s(at + 0.1));
      },
    };
  }

  /* -------- building blocks -------- */

  private tone(freq: number, t: number, dur: number, level: number, type: OscillatorType, cutoff: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = cutoff;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(this.sfxBus!);
    o.start(t);
    o.stop(t + dur + 0.1);
  }

  private paper(t: number, dur: number, freq: number, level: number, type: BiquadFilterType = "bandpass") {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + dur * 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.sfxBus!);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }

  private thud(t: number, freq: number, level: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq * 1.8, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(this.sfxBus!);
    o.start(t);
    o.stop(t + 1);
  }

  private bell(t: number, freq: number, level = 0.12, dur = 2.8) {
    const ctx = this.ctx!;
    [1, 2.76, 5.4].forEach((m, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = freq * m;
      const g = ctx.createGain();
      const l = level / (i + 1.5);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(l, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur / (i + 1));
      o.connect(g).connect(this.sfxBus!);
      o.start(t);
      o.stop(t + dur + 0.1);
    });
  }

  private flame(t: number, dur: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(300, t);
    f.frequency.linearRampToValueAtTime(1400, t + dur * 0.5);
    f.frequency.linearRampToValueAtTime(500, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.25, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.sfxBus!);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }

  private loopTone(out: GainNode, freq: number, level: number, type: OscillatorType) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq * (1 + (Math.random() - 0.5) * 0.004);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = Math.min(900, freq * 5);
    const g = ctx.createGain();
    g.gain.value = level;
    // Slow breathing so the drone is never static.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.03 + Math.random() * 0.05;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = level * 0.45;
    lfo.connect(lfoGain).connect(g.gain);
    o.connect(f).connect(g).connect(out);
    o.start();
    lfo.start();
    return (at: number) => {
      o.stop(at);
      lfo.stop(at);
    };
  }

  private loopNoise(out: GainNode, freq: number, q: number, level: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = level;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + Math.random() * 0.05;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = level * 0.6;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(f).connect(g).connect(out);
    src.start(0, Math.random() * 1.5);
    lfo.start();
    return (at: number) => {
      src.stop(at);
      lfo.stop(at);
    };
  }
}

export const audio = new ArchiveAudio();
