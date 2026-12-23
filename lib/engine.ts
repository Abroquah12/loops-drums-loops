// Every sound is synthesised with the Web Audio API, so there are no sample
// files to host. The same voices drive live playback and the WAV export.
import { barSeconds, stepTime, TRACKS, type Kit, type Loop, type Perc, type Track } from "./loops";

type KitSound = {
  kick: { from: number; to: number; sweep: number; decay: number; click: number };
  snare: { tone: number; toneAmt: number; noise: number; decay: number };
  hat: { cut: number; closed: number; open: number };
  drive: number;
};

const KIT: Record<Kit, KitSound> = {
  Deep: { kick: { from: 130, to: 42, sweep: 0.05, decay: 0.6, click: 0.15 }, snare: { tone: 185, toneAmt: 0.5, noise: 1600, decay: 0.17 }, hat: { cut: 8500, closed: 0.045, open: 0.3 }, drive: 1.3 },
  Room: { kick: { from: 160, to: 56, sweep: 0.03, decay: 0.26, click: 0.4 }, snare: { tone: 205, toneAmt: 0.6, noise: 1100, decay: 0.21 }, hat: { cut: 7000, closed: 0.06, open: 0.4 }, drive: 1.1 },
  Dusty: { kick: { from: 140, to: 60, sweep: 0.035, decay: 0.22, click: 0.25 }, snare: { tone: 170, toneAmt: 0.7, noise: 850, decay: 0.16 }, hat: { cut: 5200, closed: 0.05, open: 0.24 }, drive: 2.2 },
  Club: { kick: { from: 230, to: 48, sweep: 0.035, decay: 0.34, click: 0.55 }, snare: { tone: 220, toneAmt: 0.4, noise: 1900, decay: 0.14 }, hat: { cut: 9000, closed: 0.04, open: 0.26 }, drive: 1.6 },
};

const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
function noiseBuffer(ctx: BaseAudioContext) {
  let buf = noiseCache.get(ctx);
  if (!buf) {
    buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let seed = 7; // fixed seed: the same loop always renders the same file
    for (let i = 0; i < d.length; i++) {
      seed = (seed * 16807) % 2147483647;
      d[i] = (seed / 2147483647) * 2 - 1;
    }
    noiseCache.set(ctx, buf);
  }
  return buf;
}

function envelope(ctx: BaseAudioContext, out: AudioNode, t: number, peak: number, decay: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.0015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  g.connect(out);
  return g;
}

function tone(ctx: BaseAudioContext, out: AudioNode, t: number, type: OscillatorType, from: number, to: number, sweep: number, peak: number, decay: number) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + sweep);
  o.connect(envelope(ctx, out, t, peak, decay));
  o.start(t);
  o.stop(t + decay + 0.02);
}

function noise(ctx: BaseAudioContext, out: AudioNode, t: number, filter: BiquadFilterType, freq: number, q: number, peak: number, decay: number) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuffer(ctx);
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  s.connect(f).connect(envelope(ctx, out, t, peak, decay));
  s.start(t, (t * 0.37) % 1);
  s.stop(t + decay + 0.02);
}

const PERC: Record<Perc, (c: BaseAudioContext, o: AudioNode, t: number, v: number) => void> = {
  conga: (c, o, t, v) => {
    const f = v > 0.9 ? 300 : v > 0.5 ? 225 : 180;
    tone(c, o, t, "sine", f * 1.25, f, 0.02, v * 0.55, 0.2);
    noise(c, o, t, "bandpass", 1800, 1, v * 0.15, 0.02);
  },
  rim: (c, o, t, v) => {
    tone(c, o, t, "triangle", 1750, 1650, 0.01, v * 0.45, 0.035);
    tone(c, o, t, "sine", 520, 480, 0.01, v * 0.3, 0.045);
  },
  shaker: (c, o, t, v) => noise(c, o, t, "bandpass", 6500, 1.2, v * 0.32, v > 0.9 ? 0.08 : 0.05),
  log: (c, o, t, v) => {
    const f = v > 0.9 ? 65.4 : 87.3;
    tone(c, o, t, "sine", f * 1.8, f, 0.05, v * 0.8, 0.42);
    tone(c, o, t, "triangle", f * 3, f * 2, 0.03, v * 0.22, 0.12);
  },
  bell: (c, o, t, v) => {
    const f = v > 0.9 ? 830 : 620;
    tone(c, o, t, "triangle", f, f, 0, v * 0.22, 0.2);
    tone(c, o, t, "sine", f * 1.51, f * 1.51, 0, v * 0.14, 0.14);
  },
};

export function hit(ctx: BaseAudioContext, out: AudioNode, loop: Pick<Loop, "kit" | "perc">, track: Track, v: number, t: number) {
  const k = KIT[loop.kit];
  switch (track) {
    case "kick":
      tone(ctx, out, t, "sine", k.kick.from, k.kick.to, k.kick.sweep, v, k.kick.decay);
      noise(ctx, out, t, "lowpass", 3500, 0.7, v * k.kick.click * 0.5, 0.012);
      break;
    case "snare":
      tone(ctx, out, t, "triangle", k.snare.tone * 1.4, k.snare.tone, 0.02, v * k.snare.toneAmt * 0.6, k.snare.decay * 0.7);
      noise(ctx, out, t, "highpass", k.snare.noise, 0.7, v * 0.42, k.snare.decay);
      break;
    case "clap":
      for (const d of [0, 0.011, 0.023]) noise(ctx, out, t + d, "bandpass", 1500, 1.4, v * 0.7, d === 0.023 ? 0.16 : 0.016);
      break;
    case "hat":
      noise(ctx, out, t, "highpass", k.hat.cut, 0.8, v * 0.26, k.hat.closed);
      break;
    case "open":
      noise(ctx, out, t, "highpass", k.hat.cut * 0.9, 0.8, v * 0.24, k.hat.open);
      break;
    case "perc":
      PERC[loop.perc](ctx, out, t, v);
  }
}

/** Soft saturation, gentle for clean kits and stronger for the Dusty kit. */
function saturator(ctx: BaseAudioContext, kit: Kit) {
  const s = ctx.createWaveShaper();
  const drive = KIT[kit].drive;
  const curve = new Float32Array(2049);
  for (let i = 0; i < curve.length; i++) {
    const x = i / 1024 - 1;
    // Input is halved below so peaks up to 2.0 bend instead of clipping.
    curve[i] = Math.tanh(x * 2 * drive) / Math.tanh(1.6 * drive);
  }
  s.curve = curve;
  const pre = ctx.createGain();
  pre.gain.value = 0.5;
  pre.connect(s);
  return { input: pre, output: s };
}

/* ---------- live playback ---------- */

class Player {
  private ctx?: AudioContext;
  private volumeNode?: GainNode;
  private bus?: { input: GainNode; output: GainNode; kit: Kit };
  private timer?: ReturnType<typeof setInterval>;
  private raf = 0;
  private barStart = 0;
  private next = 0;
  private queue: { step: number; at: number }[] = [];
  private listeners = new Set<() => void>();
  private volume = 0.8;
  private loop?: Loop;
  step = -1;

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };
  getStep = () => this.step;

  private setStep(step: number) {
    if (step === this.step) return;
    this.step = step;
    this.listeners.forEach((fn) => fn());
  }

  private context() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.volumeNode = this.ctx.createGain();
      this.volumeNode.gain.value = this.volume;
      this.volumeNode.connect(this.ctx.destination);
    }
    if (this.ctx.state !== "running") void this.ctx.resume();
    return this.ctx;
  }

  private newBus(kit: Kit) {
    const ctx = this.context();
    const old = this.bus;
    if (old) {
      old.output.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
      setTimeout(() => old.output.disconnect(), 150);
    }
    const sat = saturator(ctx, kit);
    const output = ctx.createGain();
    output.gain.value = 0.85;
    sat.output.connect(output).connect(this.volumeNode!);
    this.bus = { input: sat.input, output, kit };
  }

  setVolume(v: number) {
    this.volume = v;
    this.volumeNode?.gain.setTargetAtTime(v, this.ctx!.currentTime, 0.01);
  }

  /** Swap in edited settings without restarting the bar. */
  update(loop: Loop) {
    const before = this.loop;
    this.loop = loop;
    if (!this.timer || !before || !this.ctx) return;
    if (before.bpm !== loop.bpm || before.swing !== loop.swing) {
      // Keep the next step where it already was, so tempo changes don't skip.
      this.barStart += stepTime(before, this.next) - stepTime(loop, this.next);
    }
    if (this.bus?.kit !== loop.kit) this.newBus(loop.kit);
  }

  start(loop: Loop) {
    const ctx = this.context();
    this.halt();
    this.loop = loop;
    this.newBus(loop.kit);
    this.barStart = ctx.currentTime + 0.06;
    this.next = 0;
    this.timer = setInterval(this.schedule, 25);
    this.schedule();
    this.raf = requestAnimationFrame(this.paint);
  }

  stop() {
    this.halt();
    if (this.bus && this.ctx) {
      this.bus.output.gain.setTargetAtTime(0, this.ctx.currentTime, 0.012);
    }
    this.setStep(-1);
  }

  /** One hit, for hearing a pad as you place it. */
  preview(loop: Loop, track: Track, v: number) {
    const ctx = this.context();
    if (!this.timer) this.newBus(loop.kit);
    hit(ctx, this.bus!.input, loop, track, v, ctx.currentTime + 0.01);
  }

  private halt() {
    clearInterval(this.timer);
    this.timer = undefined;
    cancelAnimationFrame(this.raf);
    this.queue = [];
  }

  private schedule = () => {
    const ctx = this.ctx!;
    const loop = this.loop!;
    const steps = loop.pattern.kick.length;
    // Browsers slow timers down in background tabs, so look further ahead there.
    const until = ctx.currentTime + (document.hidden ? 1.6 : 0.12);
    // After a long freeze, start again from now instead of rushing to catch up.
    if (this.barStart + stepTime(loop, this.next) < ctx.currentTime - 0.5) {
      this.barStart = ctx.currentTime + 0.05;
      this.next = 0;
    }
    for (let at; (at = this.barStart + stepTime(loop, this.next)) < until; ) {
      for (const t of TRACKS) {
        const v = loop.pattern[t][this.next];
        if (v) hit(ctx, this.bus!.input, loop, t, v, Math.max(at, ctx.currentTime));
      }
      this.queue.push({ step: this.next, at });
      if (++this.next >= steps) {
        this.next = 0;
        this.barStart += barSeconds(loop);
      }
    }
  };

  private paint = () => {
    const now = this.ctx!.currentTime;
    let step = this.step;
    while (this.queue.length && this.queue[0].at <= now) step = this.queue.shift()!.step;
    this.setStep(step);
    this.raf = requestAnimationFrame(this.paint);
  };
}

export const player = new Player();

/* ---------- export ---------- */

/**
 * Render a loop to a 16-bit stereo WAV. With `seamless` (the default) the file
 * repeats without a gap; without it, the last hits ring out and fade at the end,
 * which suits a full-length beat.
 */
export async function renderWav(loop: Loop, bars: number, seamless = true): Promise<Blob> {
  const rate = 44100;
  const length = Math.round(barSeconds(loop) * bars * rate);
  const tail = rate; // one second for the last hits to ring out
  const ctx = new OfflineAudioContext(1, length + tail, rate);
  const sat = saturator(ctx, loop.kit);
  sat.output.connect(ctx.destination);
  for (let bar = 0; bar < bars; bar++)
    for (const t of TRACKS)
      loop.pattern[t].forEach((v, i) => {
        if (v) hit(ctx, sat.input, loop, t, v, bar * barSeconds(loop) + stepTime(loop, i));
      });
  const all = (await ctx.startRendering()).getChannelData(0);
  let out: Float32Array;
  if (seamless) {
    out = all.slice(0, length);
    // Fold the ring-out back over the start: this is what makes the loop seamless.
    for (let i = 0; i < tail; i++) out[i % length] += all[length + i];
  } else {
    out = all;
    // A short fade so the file never ends on a click.
    const fade = Math.round(rate * 0.05);
    for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  }
  let peak = 0;
  for (const s of out) peak = Math.max(peak, Math.abs(s));
  return encodeWav(out, peak ? 0.94 / peak : 1, rate);
}

function encodeWav(mono: Float32Array, gain: number, rate: number) {
  const bytes = mono.length * 4;
  const v = new DataView(new ArrayBuffer(44 + bytes));
  const text = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); v.setUint32(4, 36 + bytes, true); text(8, "WAVEfmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 4, true);
  v.setUint16(32, 4, true); v.setUint16(34, 16, true);
  text(36, "data"); v.setUint32(40, bytes, true);
  for (let i = 0; i < mono.length; i++) {
    const s = Math.round(mono[i] * gain * 32767);
    v.setInt16(44 + i * 4, s, true);
    v.setInt16(46 + i * 4, s, true);
  }
  return new Blob([v.buffer as ArrayBuffer], { type: "audio/wav" });
}

const MIDI_NOTE: Record<Track, number> = { kick: 36, snare: 38, clap: 39, hat: 42, open: 46, perc: 37 };
const PERC_NOTE: Record<Perc, number> = { conga: 63, rim: 37, shaker: 70, log: 41, bell: 56 };

/** General MIDI drum notes on channel 10, one bar per repeat. */
export function renderMidi(loop: Loop, bars: number): Blob {
  const ppq = 480;
  const ticksPerSecond = (ppq * loop.bpm) / 60;
  const events: { at: number; data: number[] }[] = [];
  for (let bar = 0; bar < bars; bar++)
    for (const t of TRACKS)
      loop.pattern[t].forEach((v, i) => {
        if (!v) return;
        const at = Math.round((bar * barSeconds(loop) + stepTime(loop, i)) * ticksPerSecond);
        const note = t === "perc" ? PERC_NOTE[loop.perc] : MIDI_NOTE[t];
        events.push({ at, data: [0x99, note, Math.round(v * 127)] }, { at: at + 60, data: [0x89, note, 0] });
      });
  events.sort((a, b) => a.at - b.at || a.data[0] - b.data[0]);
  const varLen = (n: number) => {
    const b = [n & 127];
    while ((n >>= 7)) b.unshift((n & 127) | 128);
    return b;
  };
  const tempo = Math.round(60_000_000 / loop.bpm);
  const body = [0, 0xff, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255, 0, 0xff, 0x58, 4, 4, 2, 24, 8];
  let last = 0;
  for (const e of events) {
    body.push(...varLen(e.at - last), ...e.data);
    last = e.at;
  }
  body.push(...varLen(Math.max(0, bars * 4 * ppq - last)), 0xff, 0x2f, 0);
  const n = body.length;
  const head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, ppq >> 8, ppq & 255, 0x4d, 0x54, 0x72, 0x6b, (n >> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255];
  return new Blob([new Uint8Array([...head, ...body])], { type: "audio/midi" });
}
