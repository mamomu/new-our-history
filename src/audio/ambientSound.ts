/**
 * "Mother Tongue" Chorus Soundtrack Engine
 * Streams the official Apple Music 30s preview of Bring Me The Horizon — "mother tongue"
 * looped smoothly around its Chorus section (~4.5s buildup -> 7.5s..26s full chorus),
 * completely independent of scroll position or scene transitions.
 * Includes a gentle offline Web Audio fallback (Dmaj7 - E - F#m warm electric piano).
 */

const ITUNES_SEARCH_URL =
  'https://itunes.apple.com/search?term=mother+tongue+bring+me+the+horizon&entity=song&limit=1';

const FALLBACK_PREVIEW_URL =
  'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c6/d8/5d/c6d85d1d-8f66-3f79-4363-ebc56e5945e7/mzaf_13184607895682195424.plus.aac.p.m4a';

// Preview starts just before the chorus drop (~7.5s) and loops smoothly before the 30s end
const LOOP_START_SEC = 4.5;
const LOOP_END_SEC = 28.2;
const FADE_EDGE_SEC = 1.1;
const TARGET_VOLUME = 0.56;

const FALLBACK_CHORDS: Array<[number, number, number, number]> = [
  [146.83, 185.0, 220.0, 277.18], // Dmaj7
  [164.81, 207.65, 246.94, 329.63], // E
  [185.0, 220.0, 277.18, 369.99], // F#m
  [185.0, 220.0, 277.18, 369.99], // F#m
];

class MotherTongueSoundEngine {
  private audio: HTMLAudioElement | null = null;
  private previewUrl: string = FALLBACK_PREVIEW_URL;
  private warmedUp = false;
  private isEnabled = false;
  private rafId: number | null = null;
  private currentFade = 0;
  private hasSeekedInitial = false;

  // Gentle offline fallback (Web Audio warm Rhodes pad)
  private ctx: AudioContext | null = null;
  private fallbackGain: GainNode | null = null;
  private fallbackTimer: number | null = null;
  private fallbackChordIdx = 0;
  private usingFallback = false;

  public warmup(): void {
    if (this.warmedUp || typeof window === 'undefined') return;
    this.warmedUp = true;

    this.ensureAudioElement(this.previewUrl);

    fetch(ITUNES_SEARCH_URL)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { results?: Array<{ previewUrl?: string }> } | null) => {
        const freshUrl = data?.results?.[0]?.previewUrl;
        if (freshUrl && typeof freshUrl === 'string') {
          this.previewUrl = freshUrl;
          if (this.audio && this.audio.src !== freshUrl && !this.isEnabled) {
            this.audio.src = freshUrl;
            this.audio.load();
          }
        }
      })
      .catch(() => {
        // Keep cached preview URL silently
      });
  }

  public async enable(): Promise<boolean> {
    this.warmup();
    this.isEnabled = true;
    return this.startPlayback();
  }

  public async toggle(): Promise<boolean> {
    this.warmup();
    if (this.isEnabled) {
      this.pausePlayback();
      return false;
    }
    this.isEnabled = true;
    return this.startPlayback();
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  public syncVisibility(): void {
    if (!this.isEnabled) return;
    if (document.hidden) {
      if (this.audio && !this.audio.paused) {
        this.audio.pause();
      }
      if (this.ctx && this.fallbackGain) {
        this.fallbackGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      }
    } else if (!this.usingFallback && this.audio) {
      this.audio.play().catch(() => {});
    } else if (this.usingFallback && this.ctx && this.fallbackGain) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.fallbackGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.3);
    }
  }

  private ensureAudioElement(url: string): HTMLAudioElement {
    if (this.audio) return this.audio;

    const audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.src = url;
    audio.volume = 0;

    audio.addEventListener('loadedmetadata', () => {
      if (!this.hasSeekedInitial && audio.duration > LOOP_START_SEC + 2) {
        try {
          audio.currentTime = LOOP_START_SEC;
          this.hasSeekedInitial = true;
        } catch {
          // Ignore seek errors prior to play
        }
      }
    });

    audio.addEventListener('ended', () => {
      if (!this.isEnabled) return;
      try {
        audio.currentTime = LOOP_START_SEC;
        this.currentFade = 0;
        audio.play().catch(() => {});
      } catch {
        // Ignore loop errors
      }
    });

    audio.addEventListener('error', () => {
      if (this.isEnabled && !this.usingFallback) {
        this.activateFallbackSynth().catch(() => {});
      }
    });

    this.audio = audio;
    return audio;
  }

  private async startPlayback(): Promise<boolean> {
    this.usingFallback = false;
    const audio = this.ensureAudioElement(this.previewUrl);

    // Seek near the chorus before calling play() synchronously inside the user gesture
    if (!this.hasSeekedInitial) {
      try {
        if (audio.readyState >= 1 && audio.duration > LOOP_START_SEC + 2) {
          audio.currentTime = LOOP_START_SEC;
          this.hasSeekedInitial = true;
        }
      } catch {
        // Seek after play resolves if metadata isn't ready yet
      }
    }

    audio.volume = 0;
    this.currentFade = 0;

    try {
      await audio.play();
      if (!this.isEnabled) {
        audio.pause();
        return false;
      }
      if (!this.hasSeekedInitial && audio.duration > LOOP_START_SEC + 2) {
        try {
          audio.currentTime = LOOP_START_SEC;
          this.hasSeekedInitial = true;
        } catch {
          // Ignore
        }
      }
      this.startLoopMonitor();
      return true;
    } catch {
      const ok = await this.activateFallbackSynth();
      this.isEnabled = ok;
      return ok;
    }
  }

  private pausePlayback(): void {
    this.isEnabled = false;
    this.stopLoopMonitor();

    if (this.audio) {
      this.audio.pause();
      this.audio.volume = 0;
    }
    this.currentFade = 0;

    if (this.fallbackTimer !== null) {
      window.clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.ctx && this.fallbackGain) {
      this.fallbackGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }
  }

  private startLoopMonitor(): void {
    this.stopLoopMonitor();

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!this.isEnabled || !this.audio || this.usingFallback) {
        this.rafId = null;
        return;
      }

      if (!document.hidden && !this.audio.paused) {
        const pos = this.audio.currentTime;
        const maxDur = Number.isFinite(this.audio.duration) ? this.audio.duration : 30;
        const loopEnd = Math.min(LOOP_END_SEC, maxDur - 0.6);

        if (pos >= loopEnd) {
          this.audio.currentTime = LOOP_START_SEC;
          this.currentFade = 0;
        } else {
          let edgeEnv = 1;
          const distFromStart = Math.max(0, pos - LOOP_START_SEC);
          const distToEnd = Math.max(0, loopEnd - pos);

          if (distFromStart < FADE_EDGE_SEC) {
            edgeEnv = distFromStart / FADE_EDGE_SEC;
          } else if (distToEnd < FADE_EDGE_SEC) {
            edgeEnv = distToEnd / FADE_EDGE_SEC;
          }

          this.currentFade = Math.min(1, this.currentFade + dt * 1.15);
          this.audio.volume = Math.max(
            0,
            Math.min(1, TARGET_VOLUME * this.currentFade * edgeEnv),
          );
        }
      }

      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  private stopLoopMonitor(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private async activateFallbackSynth(): Promise<boolean> {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.fallbackGain = this.ctx.createGain();
        this.fallbackGain.gain.value = 0;
        this.fallbackGain.connect(this.ctx.destination);
      }

      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      this.usingFallback = true;
      if (this.fallbackGain) {
        this.fallbackGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.35);
      }

      this.playFallbackChord();
      if (this.fallbackTimer !== null) {
        window.clearInterval(this.fallbackTimer);
      }
      this.fallbackTimer = window.setInterval(() => {
        if (this.isEnabled && this.usingFallback && !document.hidden) {
          this.playFallbackChord();
        }
      }, 2243);

      return true;
    } catch {
      return false;
    }
  }

  private playFallbackChord(): void {
    if (!this.ctx || !this.fallbackGain) return;
    const notes = FALLBACK_CHORDS[this.fallbackChordIdx % FALLBACK_CHORDS.length];
    this.fallbackChordIdx++;
    const now = this.ctx.currentTime;

    notes.forEach((freq, i) => {
      if (!this.ctx || !this.fallbackGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const onset = now + i * 0.02;

      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, onset);

      env.gain.setValueAtTime(0.0001, onset);
      env.gain.linearRampToValueAtTime(0.08, onset + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, onset + 2.3);

      osc.connect(env);
      env.connect(this.fallbackGain);
      osc.start(onset);
      osc.stop(onset + 2.4);
    });
  }
}

export const ambientSound = new MotherTongueSoundEngine();
