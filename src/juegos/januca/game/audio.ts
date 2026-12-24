import type { MusicThemeId } from './types';

interface MusicalBeat {
  midi: number | null; // Lead melody note
  harmonyMidi?: number; // Subtle 3rd/6th klezmer harmony
  dur: number; // in eighth notes
  bassMidi?: number;
  chord?: number[]; // Offbeat harp/accordion chord
  drum?: 'doum' | 'tek' | 'both';
  bell?: boolean;
}

function midiToFreq(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

// 1. Maoz Tzur Yeshuati — Warm heroic D-major Chanukah arrangement
const MAOZ_TZUR_SCORE: MusicalBeat[] = [
  { midi: 62, harmonyMidi: 57, dur: 2, bassMidi: 38, drum: 'doum', bell: true },
  { midi: 57, dur: 2, chord: [54, 57, 62], drum: 'tek' },
  { midi: 62, harmonyMidi: 57, dur: 2, bassMidi: 38, drum: 'doum' },
  { midi: 67, harmonyMidi: 62, dur: 2, bassMidi: 43, chord: [55, 59, 62], drum: 'tek', bell: true },
  { midi: 66, harmonyMidi: 62, dur: 2, bassMidi: 38, drum: 'doum' },
  { midi: 64, harmonyMidi: 61, dur: 2, bassMidi: 45, chord: [57, 61, 64], drum: 'tek' },
  { midi: 62, harmonyMidi: 57, dur: 4, bassMidi: 38, chord: [54, 57, 62], drum: 'both', bell: true },

  { midi: 69, harmonyMidi: 66, dur: 2, bassMidi: 45, drum: 'doum', bell: true },
  { midi: 69, harmonyMidi: 64, dur: 2, chord: [57, 61, 64], drum: 'tek' },
  { midi: 71, harmonyMidi: 67, dur: 2, bassMidi: 43, drum: 'doum' },
  { midi: 64, harmonyMidi: 59, dur: 2, bassMidi: 40, chord: [55, 59, 64], drum: 'tek' },
  { midi: 66, harmonyMidi: 62, dur: 2, bassMidi: 38, drum: 'doum' },
  { midi: 64, harmonyMidi: 61, dur: 2, bassMidi: 45, chord: [57, 61, 64], drum: 'tek' },
  { midi: 62, harmonyMidi: 57, dur: 4, bassMidi: 38, chord: [54, 57, 62], drum: 'both', bell: true },

  // Joyful bridge
  { midi: 69, harmonyMidi: 66, dur: 2, bassMidi: 45, drum: 'doum' },
  { midi: 69, dur: 2, chord: [57, 61, 64], drum: 'tek' },
  { midi: 67, harmonyMidi: 62, dur: 2, bassMidi: 43, drum: 'doum', bell: true },
  { midi: 66, harmonyMidi: 62, dur: 2, bassMidi: 38, chord: [54, 57, 62], drum: 'tek' },
  { midi: 64, dur: 2, bassMidi: 45, drum: 'doum' },
  { midi: 66, dur: 2, chord: [54, 57, 62], drum: 'tek' },
  { midi: 67, harmonyMidi: 62, dur: 2, bassMidi: 43, drum: 'doum' },
  { midi: 64, dur: 2, bassMidi: 45, chord: [57, 61, 64], drum: 'tek' },
  { midi: 66, harmonyMidi: 62, dur: 2, bassMidi: 38, drum: 'doum', bell: true },
  { midi: 67, dur: 2, bassMidi: 43, chord: [55, 59, 62], drum: 'tek' },
  { midi: 69, harmonyMidi: 66, dur: 2, bassMidi: 45, drum: 'doum' },
  { midi: 66, dur: 2, bassMidi: 38, chord: [54, 57, 62], drum: 'tek' },
  { midi: 64, harmonyMidi: 61, dur: 2, bassMidi: 45, drum: 'doum' },
  { midi: 62, harmonyMidi: 57, dur: 4, bassMidi: 38, chord: [54, 57, 62], drum: 'both', bell: true },
];

// 2. Sevivon Sov Sov Sov — Lively festive D-minor Klezmer dance
const SEVIVON_SCORE: MusicalBeat[] = [
  { midi: 62, dur: 1, bassMidi: 38, drum: 'doum', bell: true },
  { midi: 65, dur: 1 },
  { midi: 69, harmonyMidi: 65, dur: 2, chord: [53, 57, 62], drum: 'tek' },
  { midi: 69, harmonyMidi: 65, dur: 2, bassMidi: 45, drum: 'doum' },
  { midi: 70, dur: 1, chord: [55, 58, 62], drum: 'tek' },
  { midi: 69, dur: 1 },
  { midi: 67, harmonyMidi: 62, dur: 2, bassMidi: 43, drum: 'doum', bell: true },
  { midi: 65, harmonyMidi: 62, dur: 2, chord: [53, 57, 62], drum: 'tek' },
  { midi: 64, dur: 1, bassMidi: 45, drum: 'doum' },
  { midi: 65, dur: 1 },
  { midi: 67, dur: 2, chord: [55, 58, 62], drum: 'tek' },
  { midi: 64, harmonyMidi: 61, dur: 2, bassMidi: 45, drum: 'doum' },
  { midi: 62, harmonyMidi: 57, dur: 4, bassMidi: 38, chord: [53, 57, 62], drum: 'both', bell: true },

  // Chorus leap ("Chanukah hu chag tov")
  { midi: 69, dur: 1, bassMidi: 38, drum: 'doum', bell: true },
  { midi: 70, dur: 1 },
  { midi: 72, harmonyMidi: 69, dur: 2, bassMidi: 48, chord: [57, 60, 65], drum: 'tek' },
  { midi: 70, harmonyMidi: 67, dur: 2, bassMidi: 46, drum: 'doum' },
  { midi: 69, dur: 1, chord: [53, 57, 62], drum: 'tek' },
  { midi: 67, dur: 1 },
  { midi: 65, harmonyMidi: 62, dur: 2, bassMidi: 41, drum: 'doum', bell: true },
  { midi: 67, dur: 1, chord: [55, 58, 62], drum: 'tek' },
  { midi: 65, dur: 1 },
  { midi: 64, harmonyMidi: 61, dur: 2, bassMidi: 45, drum: 'doum' },
  { midi: 61, dur: 2, chord: [55, 57, 61], drum: 'tek' },
  { midi: 62, harmonyMidi: 57, dur: 4, bassMidi: 38, chord: [53, 57, 62], drum: 'both', bell: true },
];

// 3. Yemei HaChanukah (Oh Chanukah!) + Dynamic Klezmer Variations
const OH_CHANUKAH_SCORE: MusicalBeat[] = [
  { midi: 62, harmonyMidi: 57, dur: 2, bassMidi: 38, drum: 'doum', bell: true },
  { midi: 62, dur: 1 },
  { midi: 65, dur: 1, chord: [53, 57, 62], drum: 'tek' },
  { midi: 69, harmonyMidi: 65, dur: 2, bassMidi: 45, drum: 'doum', bell: true },
  { midi: 69, dur: 2, chord: [53, 57, 62], drum: 'tek' },
  { midi: 70, harmonyMidi: 67, dur: 2, bassMidi: 46, drum: 'doum' },
  { midi: 69, dur: 1 },
  { midi: 67, dur: 1, chord: [55, 58, 62], drum: 'tek' },
  { midi: 69, harmonyMidi: 65, dur: 4, bassMidi: 38, chord: [53, 57, 62], drum: 'both', bell: true },

  { midi: 70, harmonyMidi: 67, dur: 2, bassMidi: 43, drum: 'doum' },
  { midi: 69, dur: 1 },
  { midi: 67, dur: 1, chord: [55, 58, 62], drum: 'tek' },
  { midi: 65, harmonyMidi: 62, dur: 2, bassMidi: 38, drum: 'doum' },
  { midi: 64, dur: 1 },
  { midi: 62, dur: 1, chord: [53, 57, 62], drum: 'tek' },
  { midi: 64, harmonyMidi: 61, dur: 2, bassMidi: 45, drum: 'doum' },
  { midi: 65, dur: 2, chord: [55, 57, 61], drum: 'tek' },
  { midi: 62, harmonyMidi: 57, dur: 4, bassMidi: 38, chord: [53, 57, 62], drum: 'both', bell: true },
];

// Celebratory Hora / Freilach during "Luz de la Torá" Power-Up
const TORAH_HORA_SCORE: MusicalBeat[] = [
  { midi: 62, harmonyMidi: 57, dur: 1, bassMidi: 38, drum: 'doum', bell: true },
  { midi: 66, dur: 1 },
  { midi: 69, harmonyMidi: 66, dur: 1, chord: [54, 57, 62], drum: 'tek' },
  { midi: 74, harmonyMidi: 69, dur: 1, bell: true },
  { midi: 72, dur: 1, bassMidi: 48, drum: 'doum' },
  { midi: 70, dur: 1, chord: [55, 58, 62], drum: 'tek' },
  { midi: 69, harmonyMidi: 66, dur: 2, bassMidi: 45, drum: 'doum', bell: true },
  { midi: 67, dur: 1, chord: [55, 58, 62], drum: 'tek' },
  { midi: 66, dur: 1 },
  { midi: 69, harmonyMidi: 66, dur: 1, bassMidi: 38, drum: 'doum' },
  { midi: 70, dur: 1 },
  { midi: 69, harmonyMidi: 66, dur: 1, chord: [54, 57, 62], drum: 'tek', bell: true },
  { midi: 66, dur: 1 },
  { midi: 62, harmonyMidi: 57, dur: 2, bassMidi: 38, drum: 'both', bell: true },
];

export const MUSIC_THEME_OPTIONS: Array<{
  id: MusicThemeId;
  label: string;
  subtitle: string;
}> = [
  { id: 'maoz_tzur', label: 'Maoz Tzur', subtitle: 'Himno festivo orquestal' },
  { id: 'sevivon', label: 'Sevivón', subtitle: 'Danza klezmer alegre' },
  { id: 'niggun', label: 'Oh Janucá', subtitle: 'Yemei HaJanucá dinámico' },
];

const PENTATONIC_GELT_NOTES = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66]; // D major pentatonic

export class ChanukahAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;

  private muted = false;
  private playingMusic = false;
  private paused = false;
  private theme: MusicThemeId = 'sevivon';
  private powerMode = false;
  private intensity = 0;

  private schedulerId: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private loopCount = 0;

  private geltComboStep = 0;
  private lastGeltTime = 0;

  /**
   * Builds a lush, warm wooden theater impulse response so instruments bloom naturally
   * instead of sounding dry or buzzy.
   */
  private buildWarmReverb(ctx: AudioContext): ConvolverNode {
    const length = Math.floor(ctx.sampleRate * 1.15);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const decay = Math.exp((-3.6 * i) / length);
        const white = Math.random() * 2 - 1;
        // Soft lowpass smoothing inside impulse for warm wooden hall tone
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * decay * 0.45;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.18;

      // Warm analog high-cut filter so audio is always smooth & pleasant
      const masterWarmth = this.ctx.createBiquadFilter();
      masterWarmth.type = 'lowpass';
      masterWarmth.frequency.value = 6200;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.78;

      this.reverbNode = this.buildWarmReverb(this.ctx);
      const reverbReturn = this.ctx.createGain();
      reverbReturn.gain.value = 0.26;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.42;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.78;

      // Route music & SFX through dry + warm hall reverb -> warmth EQ -> compressor -> destination
      this.musicGain.connect(masterWarmth);
      this.musicGain.connect(this.reverbNode);
      this.sfxGain.connect(masterWarmth);
      this.sfxGain.connect(this.reverbNode);
      this.reverbNode.connect(reverbReturn);
      reverbReturn.connect(masterWarmth);

      masterWarmth.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.78, this.ctx.currentTime, 0.03);
    }
  }

  public setTheme(theme: MusicThemeId): void {
    this.theme = theme;
    this.stepIndex = 0;
    this.loopCount = 0;
  }

  public setDynamicState(opts: { powerMode: boolean; intensity: number }): void {
    const modeChanged = this.powerMode !== opts.powerMode;
    this.powerMode = opts.powerMode;
    this.intensity = Math.max(0, Math.min(1, opts.intensity));
    if (modeChanged) {
      this.stepIndex = 0;
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(paused ? 0.0 : 0.42, this.ctx.currentTime, 0.07);
    }
  }

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.paused = false;
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0.42, ctx.currentTime, 0.08);
    }
    if (this.playingMusic) return;

    this.playingMusic = true;
    this.nextStepTime = ctx.currentTime + 0.06;
    this.schedulerId = window.setInterval(() => this.scheduleLoop(), 50);
  }

  public stopMusic(): void {
    this.playingMusic = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  private scheduleLoop(): void {
    if (!this.playingMusic || this.paused || !this.ctx || !this.musicGain) return;
    if (this.ctx.state !== 'running') return;

    const lookAhead = 0.2;
    while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
      const score = this.powerMode
        ? TORAH_HORA_SCORE
        : this.theme === 'maoz_tzur'
          ? MAOZ_TZUR_SCORE
          : this.theme === 'sevivon'
            ? SEVIVON_SCORE
            : OH_CHANUKAH_SCORE;

      const beat = score[this.stepIndex % score.length];
      const baseBpm = this.powerMode
        ? 152
        : this.theme === 'maoz_tzur'
          ? 116
          : this.theme === 'sevivon'
            ? 136
            : 132;
      const dynamicBpm = baseBpm * (1 + this.intensity * 0.12);
      const eighthSec = 60 / dynamicBpm / 2;
      const durSec = beat.dur * eighthSec;

      this.playBeat(beat, this.nextStepTime, durSec, this.stepIndex);

      this.nextStepTime += durSec;
      this.stepIndex++;
      if (this.stepIndex >= score.length) {
        this.stepIndex = 0;
        this.loopCount++;
      }
    }
  }

  /**
   * Warm woody Klezmer Clarinet voice: fundamental sine + soft 3rd harmonic + gentle vibrato
   */
  private playClarinet(freq: number, time: number, dur: number, gainAmt: number, scoop: boolean): void {
    const ctx = this.ctx!;
    const bus = this.musicGain!;

    const osc1 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const g3 = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc1.type = 'triangle';
    osc3.type = 'sine';
    g3.gain.value = 0.22; // Hollow warm odd-harmonic clarinet character

    if (scoop) {
      osc1.frequency.setValueAtTime(freq * 0.96, time);
      osc1.frequency.exponentialRampToValueAtTime(freq, time + 0.045);
      osc3.frequency.setValueAtTime(freq * 3 * 0.96, time);
      osc3.frequency.exponentialRampToValueAtTime(freq * 3, time + 0.045);
    } else {
      osc1.frequency.setValueAtTime(freq, time);
      osc3.frequency.setValueAtTime(freq * 3, time);
    }

    // Gentle delayed vibrato
    const vib = ctx.createOscillator();
    const vibG = ctx.createGain();
    vib.frequency.value = 5.2;
    vibG.gain.setValueAtTime(0, time);
    vibG.gain.linearRampToValueAtTime(freq * 0.0055, time + Math.min(0.14, dur * 0.5));
    vib.connect(vibG);
    vibG.connect(osc1.frequency);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2800, freq * 3.4), time);
    lp.Q.value = 0.7;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainAmt, time + 0.028);
    env.gain.exponentialRampToValueAtTime(gainAmt * 0.72, time + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.96);

    osc1.connect(lp);
    osc3.connect(g3);
    g3.connect(lp);
    lp.connect(env);
    env.connect(bus);

    osc1.start(time);
    osc3.start(time);
    vib.start(time);
    osc1.stop(time + dur + 0.02);
    osc3.stop(time + dur + 0.02);
    vib.stop(time + dur + 0.02);
  }

  /**
   * Plucked Acoustic Harp / Oud voice for warm arpeggiated harmony chords
   */
  private playHarpPluck(freq: number, time: number, gainAmt: number, decay = 0.36): void {
    const ctx = this.ctx!;
    const bus = this.musicGain!;

    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, time);
    lp.frequency.exponentialRampToValueAtTime(620, time + decay);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainAmt, time + 0.009);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    osc.connect(lp);
    lp.connect(env);
    env.connect(bus);
    osc.start(time);
    osc.stop(time + decay + 0.03);
  }

  /**
   * Warm Pizzicato Upright Bass
   */
  private playPizzBass(freq: number, time: number, dur: number): void {
    const ctx = this.ctx!;
    const bus = this.musicGain!;

    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.015, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.035);

    lp.type = 'lowpass';
    lp.frequency.value = 260;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.32, time + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(0.42, dur * 1.1));

    osc.connect(lp);
    lp.connect(env);
    env.connect(bus);
    osc.start(time);
    osc.stop(time + Math.min(0.45, dur * 1.15));
  }

  /**
   * Authentic pitched Darbuka Hand Drum (warm Doum + woody Tek, zero harsh static)
   */
  private playDarbuka(kind: 'doum' | 'tek' | 'both', time: number): void {
    const ctx = this.ctx!;
    const bus = this.musicGain!;

    if (kind === 'doum' || kind === 'both') {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, time);
      osc.frequency.exponentialRampToValueAtTime(58, time + 0.11);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(0.24, time + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
      osc.connect(env);
      env.connect(bus);
      osc.start(time);
      osc.stop(time + 0.17);
    }

    if (kind === 'tek' || kind === 'both') {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, time);
      osc.frequency.exponentialRampToValueAtTime(240, time + 0.045);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(0.11, time + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
      osc.connect(env);
      env.connect(bus);
      osc.start(time);
      osc.stop(time + 0.07);
    }
  }

  private playBeat(beat: MusicalBeat, time: number, dur: number, idx: number): void {
    if (beat.midi !== null) {
      // Dynamic variation on alternating chorus repeats: warm octave bell sparkle!
      const leadFreq = midiToFreq(beat.midi);
      this.playClarinet(leadFreq, time, dur, 0.24, beat.dur >= 2 && idx % 3 === 0);

      if (beat.harmonyMidi) {
        this.playClarinet(midiToFreq(beat.harmonyMidi), time, dur, 0.1, false);
      }

      if (beat.bell || (this.loopCount % 2 === 1 && idx % 4 === 0)) {
        // Pure crystalline glockenspiel sparkle an octave above
        this.playHarpPluck(leadFreq * 2, time, 0.085, 0.45);
      }
    }

    if (beat.bassMidi) {
      this.playPizzBass(midiToFreq(beat.bassMidi), time, dur);
    }

    if (beat.chord) {
      // Gently strummed harp/oud offbeat chord
      beat.chord.forEach((m, i) => {
        this.playHarpPluck(midiToFreq(m), time + i * 0.016, 0.075, 0.34);
      });
    }

    if (beat.drum) {
      this.playDarbuka(beat.drum, time);
    }
  }

  // ---- Crisp, Musical, Joyful Arcade SFX ----

  public playGelt(gold: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const t = ctx.currentTime;

    // Musical ascending pentatonic streak so eating corridors of Gelt feels euphoric!
    if (t - this.lastGeltTime > 0.85) {
      this.geltComboStep = 0;
    } else {
      this.geltComboStep = (this.geltComboStep + 1) % PENTATONIC_GELT_NOTES.length;
    }
    this.lastGeltTime = t;

    const baseFreq = PENTATONIC_GELT_NOTES[this.geltComboStep];
    const playBellTone = (freq: number, start: number, amp: number, decay: number) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(amp, start + 0.007);
      env.gain.exponentialRampToValueAtTime(0.0001, start + decay);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + decay + 0.02);
    };

    if (gold) {
      // Sparkling two-note golden celesta chime
      playBellTone(baseFreq, t, 0.24, 0.28);
      playBellTone(baseFreq * 1.5, t + 0.045, 0.22, 0.34);
      playBellTone(baseFreq * 2, t + 0.09, 0.14, 0.36);
    } else {
      // Soft woody marimba-bell clink
      playBellTone(baseFreq, t, 0.16, 0.15);
      playBellTone(baseFreq * 2, t, 0.05, 0.09);
    }
  }

  public playTorahPower(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const t = ctx.currentTime;

    // Radiant ascending celestial harp glissando + warm brass bloom
    const notes = [587.33, 659.25, 739.99, 880.0, 1174.66, 1479.98];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.048;
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.22, start + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.52);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.56);
    });
  }

  public playBonusTorah(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const t = ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66, 1318.51];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      const start = t + i * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.24, start + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }

  public playBanishYevani(combo: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const t = ctx.currentTime;
    const scale = 1 + (combo - 1) * 0.16;

    // Punchy pop + triumphant ascending two-note bell fanfare
    const pop = ctx.createOscillator();
    const popEnv = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(220 * scale, t);
    pop.frequency.exponentialRampToValueAtTime(640 * scale, t + 0.11);
    popEnv.gain.setValueAtTime(0.0001, t);
    popEnv.gain.linearRampToValueAtTime(0.28, t + 0.01);
    popEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    pop.connect(popEnv);
    popEnv.connect(this.sfxGain);
    pop.start(t);
    pop.stop(t + 0.16);

    [587.33, 880.0].forEach((f, idx) => {
      const bell = ctx.createOscillator();
      const env = ctx.createGain();
      bell.type = 'triangle';
      const st = t + 0.04 + idx * 0.06;
      bell.frequency.setValueAtTime(f * scale, st);
      env.gain.setValueAtTime(0.0001, st);
      env.gain.linearRampToValueAtTime(0.22, st + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, st + 0.28);
      bell.connect(env);
      env.connect(this.sfxGain!);
      bell.start(st);
      bell.stop(st + 0.3);
    });
  }

  public playHurt(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const t = ctx.currentTime;

    // Playful theatrical puppet tumble clarinet sigh + soft drum thud
    const notes = [440, 392, 349.23, 293.66];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const env = ctx.createGain();
      osc.type = 'triangle';
      lp.type = 'lowpass';
      lp.frequency.value = 1100;
      const st = t + i * 0.1;
      osc.frequency.setValueAtTime(f, st);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88, st + 0.11);
      env.gain.setValueAtTime(0.0001, st);
      env.gain.linearRampToValueAtTime(0.24, st + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, st + 0.15);
      osc.connect(lp);
      lp.connect(env);
      env.connect(this.sfxGain!);
      osc.start(st);
      osc.stop(st + 0.17);
    });
  }

  public playStageClear(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const t = ctx.currentTime;

    // Celebratory Chanukah orchestral fanfare (D major arpeggio + chord)
    const melody = [587.33, 739.99, 880.0, 987.77, 1174.66];
    melody.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      const st = t + i * 0.09;
      const dur = i === melody.length - 1 ? 0.7 : 0.22;
      osc.frequency.setValueAtTime(f, st);
      env.gain.setValueAtTime(0.0001, st);
      env.gain.linearRampToValueAtTime(0.24, st + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, st + dur);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(st);
      osc.stop(st + dur + 0.04);
    });
  }

  public playUiClick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.045);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.12, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.09);
  }
}
