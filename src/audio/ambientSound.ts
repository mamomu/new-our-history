/**
 * "Mother Tongue" Flowing Ambient Piano & Warm Pad Engine (Web Audio API)
 * Plays the recognizable "Mother Tongue" chorus ("So don't say you love me, fala amo /
 * Just let your heart speak up, and I'll know / No amount of words... / So I wanna hear
 * your mother tongue") in F#m -> D -> A -> E (~104 BPM) followed by a serene 4-bar breathing
 * interlude, sample-accurately scheduled via AudioContext lookahead for smooth continuous flow.
 * Zero external audio file dependencies.
 */

interface ChordBar {
  padNotes: number[];
  bass: number;
  // 8 eighth-note slots per bar; null = let previous singing note breathe & sustain
  melody: (number | null)[];
  arpeggio: (number | null)[];
  isChorus?: boolean;
}

const F = {
  D2: 73.42,
  E2: 82.41,
  Fs2: 92.5,
  A2: 110.0,
  B3: 246.94,
  Cs4: 277.18,
  D3: 146.83,
  E3: 164.81,
  Fs3: 185.0,
  Gs3: 207.65,
  A3: 220.0,
  E4: 329.63,
  Fs4: 369.99,
  Gs4: 415.3,
  A4: 440.0,
  B4: 493.88,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
} as const;

// 12-bar seamless cycle: 8-bar "Mother Tongue" Chorus (Refrão) + 4-bar serene breathing bridge
const SONG_BARS: ChordBar[] = [
  // --- CHORUS (REFRÃO) ---
  // Bar 0 (F#m): "So don't say you love me..."
  {
    isChorus: true,
    padNotes: [F.Fs3, F.A3, F.Cs4, F.E4],
    bass: F.Fs2,
    melody: [null, F.Cs5, F.Cs5, F.Cs5, F.B4, F.A4, F.Fs4, null],
    arpeggio: [F.Cs4, null, null, null, null, null, null, F.Cs4],
  },
  // Bar 1 (D): "...fa-la, 'a-mo'"
  {
    isChorus: true,
    padNotes: [F.D3, F.Fs3, F.A3, F.Cs4],
    bass: F.D2,
    melody: [F.E4, F.Fs4, F.A4, null, null, null, null, null],
    arpeggio: [null, null, null, F.Cs4, null, F.Fs4, F.A4, null],
  },
  // Bar 2 (A): "Just let your heart..."
  {
    isChorus: true,
    padNotes: [F.A3, F.Cs4, F.E4, F.B4],
    bass: F.A2,
    melody: [null, F.Cs5, F.Cs5, F.Cs5, F.B4, F.A4, F.Fs4, null],
    arpeggio: [F.E4, null, null, null, null, null, null, F.E4],
  },
  // Bar 3 (E): "...speak up, and I'll know"
  {
    isChorus: true,
    padNotes: [F.E3, F.Gs3, F.B3, F.E4],
    bass: F.E2,
    melody: [F.E4, F.Fs4, F.A4, null, null, null, null, null],
    arpeggio: [null, null, null, F.B3, null, F.Gs4, F.B4, null],
  },
  // Bar 4 (F#m): "No amount of words could ever find a way..."
  {
    isChorus: true,
    padNotes: [F.Fs3, F.A3, F.Cs4, F.E4],
    bass: F.Fs2,
    melody: [F.A4, F.B4, F.Cs5, F.E5, F.Cs5, F.B4, F.A4, F.Fs4],
    arpeggio: [F.Cs4, null, null, null, F.Cs4, null, null, null],
  },
  // Bar 5 (D): "...to make sense of this"
  {
    isChorus: true,
    padNotes: [F.D3, F.Fs3, F.A3, F.Cs4],
    bass: F.D2,
    melody: [F.E4, F.Fs4, F.A4, F.B4, F.Cs5, null, null, null],
    arpeggio: [null, null, null, null, null, F.Fs4, F.A4, null],
  },
  // Bar 6 (A): "So I wanna hear..."
  {
    isChorus: true,
    padNotes: [F.A3, F.Cs4, F.E4, F.B4],
    bass: F.A2,
    melody: [F.E5, F.Cs5, F.B4, F.A4, null, null, null, null],
    arpeggio: [F.E4, null, null, null, null, F.E4, F.A4, null],
  },
  // Bar 7 (E): "...your mother tongue"
  {
    isChorus: true,
    padNotes: [F.E3, F.Gs3, F.B3, F.E4],
    bass: F.E2,
    melody: [F.Fs4, F.E4, F.Fs4, null, null, null, null, null],
    arpeggio: [null, null, null, F.B3, null, F.Gs4, F.E4, null],
  },

  // --- SERENE INSTRUMENTAL INTERLUDE (4 BARS TO BREATHE BEFORE NEXT CHORUS) ---
  // Bar 8 (F#m)
  {
    padNotes: [F.Fs3, F.A3, F.Cs4, F.E4],
    bass: F.Fs2,
    melody: [F.Cs5, null, null, null, F.E5, null, null, null],
    arpeggio: [null, F.Cs4, F.A4, null, null, F.Cs4, null, F.A4],
  },
  // Bar 9 (D)
  {
    padNotes: [F.D3, F.Fs3, F.A3, F.Cs4],
    bass: F.D2,
    melody: [F.D5, null, null, null, F.Cs5, null, F.A4, null],
    arpeggio: [null, F.A3, F.Fs4, null, null, null, null, F.Cs4],
  },
  // Bar 10 (A)
  {
    padNotes: [F.A3, F.Cs4, F.E4, F.B4],
    bass: F.A2,
    melody: [F.E5, null, null, F.Fs5, null, F.E5, F.Cs5, null],
    arpeggio: [null, F.E4, null, null, F.B4, null, null, F.E4],
  },
  // Bar 11 (E)
  {
    padNotes: [F.E3, F.Gs3, F.B3, F.E4],
    bass: F.E2,
    melody: [F.B4, null, null, null, F.A4, null, null, null],
    arpeggio: [null, F.B3, F.Gs4, null, null, F.E4, F.Gs4, null],
  },
];

const TOTAL_STEPS = SONG_BARS.length * 8;

class MotherTongueFlowEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private toneFilter: BiquadFilterNode | null = null;

  private padOscs: OscillatorNode[] = [];
  private padGain: GainNode | null = null;

  private isEnabled = false;
  private isSilenceScene = false;
  private currentChapterIndex = 0;
  private scrollProgress = 0;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private globalStep = 0;
  private lastPadBar = -1;

  public async toggle(): Promise<boolean> {
    if (!this.ctx) {
      await this.init();
    }
    if (!this.ctx || !this.masterGain) return false;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.isEnabled = !this.isEnabled;
    this.syncGain();

    if (this.isEnabled) {
      this.startScheduler();
    } else {
      this.stopScheduler();
    }

    return this.isEnabled;
  }

  public async enable(): Promise<boolean> {
    if (!this.ctx) {
      await this.init();
    }
    if (!this.ctx || !this.masterGain) return false;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.isEnabled = true;
    this.syncGain();
    this.startScheduler();
    return true;
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  public setChapter(chapterIndex: number, isSilenceScene = false): void {
    this.currentChapterIndex = chapterIndex;
    this.isSilenceScene = isSilenceScene;

    if (!this.ctx || !this.masterGain) return;
    // Never cut or reset the musical phrase on chapter change — keep smooth continuity
    this.syncGain();
    this.updateToneFilter();
  }

  public setScrollProgress(progress: number): void {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    this.updateToneFilter();
  }

  public syncVisibility(): void {
    if (!this.ctx) return;
    this.syncGain();
    if (this.isEnabled && !document.hidden) {
      this.nextStepTime = this.ctx.currentTime + 0.08;
    }
  }

  private async init(): Promise<void> {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      throw new Error('Web Audio API unavailable');
    }

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 1;

    this.toneFilter = this.ctx.createBiquadFilter();
    this.toneFilter.type = 'lowpass';
    this.toneFilter.frequency.value = 2250;
    this.toneFilter.Q.value = 0.35;

    // Gentle filtered spatial tail so singing chorus notes float smoothly without colliding
    const echoDelay = this.ctx.createDelay(1.5);
    echoDelay.delayTime.value = 0.43;

    const echoDamp = this.ctx.createBiquadFilter();
    echoDamp.type = 'lowpass';
    echoDamp.frequency.value = 1350;

    const echoFeedback = this.ctx.createGain();
    echoFeedback.gain.value = 0.2;

    const echoWet = this.ctx.createGain();
    echoWet.gain.value = 0.19;

    this.musicBus.connect(this.toneFilter);
    this.toneFilter.connect(this.masterGain);

    this.toneFilter.connect(echoDelay);
    echoDelay.connect(echoDamp);
    echoDamp.connect(echoFeedback);
    echoFeedback.connect(echoDelay);
    echoDamp.connect(echoWet);
    echoWet.connect(this.masterGain);

    // Continuous 4-voice warm harmonic pad bed
    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = 0.0;

    const padFilter = this.ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 960;

    const initialChord = SONG_BARS[0].padNotes;
    initialChord.forEach((freq, idx) => {
      if (!this.ctx || !this.padGain) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 3.5;

      const voiceGain = this.ctx.createGain();
      voiceGain.gain.value = idx === 3 ? 0.14 : 0.24;

      osc.connect(voiceGain);
      voiceGain.connect(padFilter);
      osc.start();
      this.padOscs.push(osc);
    });

    padFilter.connect(this.padGain);
    this.padGain.connect(this.masterGain);

    this.masterGain.connect(this.ctx.destination);
    this.updateToneFilter();
  }

  private getStepDurationSec(): number {
    // ~104 BPM steady eighth-note pulse (288ms) for natural singing chorus phrasing
    return 0.288;
  }

  private startScheduler(): void {
    this.stopScheduler();
    if (!this.ctx) return;

    this.nextStepTime = this.ctx.currentTime + 0.06;

    const scheduleLoop = () => {
      if (!this.isEnabled || !this.ctx) return;
      if (!document.hidden) {
        const lookaheadSec = 0.14;
        while (this.nextStepTime < this.ctx.currentTime + lookaheadSec) {
          this.scheduleStep(this.globalStep, this.nextStepTime);
          this.nextStepTime += this.getStepDurationSec();
          this.globalStep = (this.globalStep + 1) % TOTAL_STEPS;
        }
      }
      this.schedulerTimer = window.setTimeout(scheduleLoop, 45);
    };

    scheduleLoop();
  }

  private stopScheduler(): void {
    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private scheduleStep(step: number, when: number): void {
    const barIdx = Math.floor(step / 8);
    const stepInBar = step % 8;
    const bar = SONG_BARS[barIdx];
    if (!bar) return;

    const chapter = this.currentChapterIndex;

    if (stepInBar === 0 && barIdx !== this.lastPadBar) {
      this.lastPadBar = barIdx;
      this.glidePadToBar(bar, when);
    }

    if (this.isSilenceScene) {
      if (stepInBar === 0 && bar.melody[0]) {
        this.scheduleFeltNote(bar.melody[0], when, 0.055, 2.3);
      }
      return;
    }

    // 1. Warm bass root on beat 1 (richer during chorus)
    if (stepInBar === 0) {
      const bassVel = bar.isChorus ? 0.082 : 0.062;
      this.scheduleWarmBass(bar.bass, when, bassVel, 2.2);
    }

    // 2. Soft felt-piano / music-box accompaniment pulse
    const arpFreq = bar.arpeggio[stepInBar];
    if (arpFreq) {
      this.scheduleFeltNote(arpFreq, when, bar.isChorus ? 0.038 : 0.032, 1.3);
    }

    // 3. Singing "Mother Tongue" Chorus / Interlude melody
    const leadFreq = bar.melody[stepInBar];
    if (leadFreq) {
      const nextSlotIsRest = bar.melody[(stepInBar + 1) % 8] === null;
      const dur = nextSlotIsRest ? 1.85 : 0.95;
      const vel = bar.isChorus ? 0.105 : 0.075;
      this.scheduleFeltNote(leadFreq, when, vel, dur);

      // Gentle upper octave shimmer on chorus emotional phrases in later chapters
      if (chapter >= 7 && bar.isChorus && (barIdx === 4 || barIdx === 6) && stepInBar === 0) {
        this.scheduleFeltNote(leadFreq * 2, when, 0.022, 1.8);
      }
    }
  }

  private glidePadToBar(bar: ChordBar, when: number): void {
    if (!this.ctx || !this.padGain) return;
    bar.padNotes.forEach((freq, idx) => {
      const osc = this.padOscs[idx];
      if (osc) {
        osc.frequency.setTargetAtTime(freq, when, 0.18);
      }
    });

    const targetPadVol = this.isSilenceScene
      ? 0.045
      : bar.isChorus
        ? 0.125
        : 0.085;
    this.padGain.gain.setTargetAtTime(targetPadVol, when, 0.35);
  }

  private scheduleFeltNote(
    freq: number,
    when: number,
    velocity: number,
    durationSec: number,
  ): void {
    if (!this.ctx || !this.musicBus) return;

    const oscFund = this.ctx.createOscillator();
    const oscOver = this.ctx.createOscillator();
    const envFund = this.ctx.createGain();
    const envOver = this.ctx.createGain();

    oscFund.type = 'sine';
    oscFund.frequency.setValueAtTime(freq, when);

    oscOver.type = 'sine';
    oscOver.frequency.setValueAtTime(freq * 2, when);

    envFund.gain.setValueAtTime(0.0001, when);
    envFund.gain.linearRampToValueAtTime(velocity, when + 0.018);
    envFund.gain.exponentialRampToValueAtTime(0.0001, when + durationSec);

    envOver.gain.setValueAtTime(0.0001, when);
    envOver.gain.linearRampToValueAtTime(velocity * 0.16, when + 0.014);
    envOver.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(0.65, durationSec * 0.42));

    oscFund.connect(envFund);
    oscOver.connect(envOver);
    envFund.connect(this.musicBus);
    envOver.connect(this.musicBus);

    oscFund.start(when);
    oscOver.start(when);
    oscFund.stop(when + durationSec + 0.06);
    oscOver.stop(when + 0.72);
  }

  private scheduleWarmBass(
    freq: number,
    when: number,
    velocity: number,
    durationSec: number,
  ): void {
    if (!this.ctx || !this.musicBus) return;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, when);

    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(velocity, when + 0.05);
    env.gain.exponentialRampToValueAtTime(0.0001, when + durationSec);

    osc.connect(env);
    env.connect(this.musicBus);

    osc.start(when);
    osc.stop(when + durationSec + 0.08);
  }

  private updateToneFilter(): void {
    if (!this.ctx || !this.toneFilter) return;
    const now = this.ctx.currentTime;
    const targetHz = this.isSilenceScene ? 1150 : 1850 + this.scrollProgress * 1250;
    this.toneFilter.frequency.setTargetAtTime(targetHz, now, 0.45);
  }

  private syncGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const active = this.isEnabled && !document.hidden;
    const target = active ? (this.isSilenceScene ? 0.36 : 0.88) : 0;
    this.masterGain.gain.setTargetAtTime(target, now, 0.45);
  }
}

export const ambientSound = new MotherTongueFlowEngine();
