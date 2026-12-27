/**
 * Lightweight, zero-dependency Web Audio synthesizer for soft ambient felt-piano
 * arpeggios and a celebratory wish chime. Gracefully no-ops if Web Audio is unavailable.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private playing = false;
  private step = 0;

  // Warm Cmaj7 -> Am9 -> Fmaj7 -> G6 voiced gently in Hz
  private readonly sequence = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 493.88], // Am9
    [174.61, 261.63, 329.63, 440.0], // Fmaj7
    [196.0, 293.66, 329.63, 493.88], // G6
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.08;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private playSoftNote(freq: number, duration = 2.6, gainLevel = 0.14) {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq * 2, now);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.06;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainLevel, now + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(master);

    osc.start(now);
    sub.start(now);
    osc.stop(now + duration + 0.05);
    sub.stop(now + duration + 0.05);
  }

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.playing) return true;

    this.playing = true;
    const tick = () => {
      if (!this.playing) return;
      const chordIdx = Math.floor(this.step / 4) % this.sequence.length;
      const noteIdx = this.step % 4;
      const freq = this.sequence[chordIdx][noteIdx];
      this.playSoftNote(freq, 2.8, noteIdx === 0 ? 0.16 : 0.1);
      this.step += 1;
      this.timer = window.setTimeout(tick, 780);
    };
    tick();
    return true;
  }

  public stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public playWishChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playSoftNote(f, 3.2, 0.12);
      }, idx * 140);
    });
  }
}

export const ambientAudio = new AmbientAudioEngine();
