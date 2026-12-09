// Real uploaded Google Pay payment success sound with automatic leading-silence trim
// so the chime plays instantaneously when the blue checkmark appears,
// with safe HTMLAudioElement and Web Audio fallback.

const GPAY_SOUND_URL =
  '/assets/aistudio/Google_pay_sent_transaction_sound___Gpay_payment_sound_M4A_32kbps_9e607b36.m4a';

let sharedAudioCtx: AudioContext | null = null;
let decodedChimeBuffer: AudioBuffer | null = null;
let decodedChimeOffsetSec = 0;
let loadingPromise: Promise<void> | null = null;
let fallbackAudioEl: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function getFallbackAudioEl(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!fallbackAudioEl) {
    fallbackAudioEl = new Audio(GPAY_SOUND_URL);
    fallbackAudioEl.preload = 'auto';
  }
  return fallbackAudioEl;
}

/**
 * Finds the timestamp (in seconds) where audible audio begins, trimming
 * any leading silence in the uploaded recording so the chime plays immediately.
 */
function findAudioStartOffset(buffer: AudioBuffer): number {
  const channelData = buffer.getChannelData(0);
  const threshold = 0.015;
  for (let i = 0; i < channelData.length; i++) {
    if (Math.abs(channelData[i]) > threshold) {
      // Back up 25ms before onset so the crisp attack transient isn't clipped
      return Math.max(0, i / buffer.sampleRate - 0.025);
    }
  }
  return 0;
}

/**
 * Preload & decode the uploaded GPay M4A audio file into memory.
 */
export function preloadGPaySound(): void {
  if (decodedChimeBuffer || loadingPromise || typeof window === 'undefined') return;
  getFallbackAudioEl();

  loadingPromise = (async () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const res = await fetch(GPAY_SOUND_URL);
      if (!res.ok) return;
      const arrayBuf = await res.arrayBuffer();
      const audioBuf = await ctx.decodeAudioData(arrayBuf);
      decodedChimeBuffer = audioBuf;
      decodedChimeOffsetSec = findAudioStartOffset(audioBuf);
    } catch {
      // Fallback HTMLAudioElement will handle playback
    } finally {
      loadingPromise = null;
    }
  })();
}

/**
 * Call inside a user click gesture (e.g. pressing "Pay") to unlock audio playback
 * on mobile & desktop browsers before the 1.2s loader finishes.
 */
export function unlockAudioContext(): void {
  preloadGPaySound();
  const ctx = getAudioContext();
  if (ctx) {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore unlock errors
    }
  }

  // Also prime the HTMLAudioElement quietly on user gesture for Safari/iOS reliability
  const el = getFallbackAudioEl();
  if (el) {
    try {
      el.load();
    } catch {
      // Ignore
    }
  }
}

function playSyntheticFallback(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const playBell = (freq: number, start: number, dur: number, peak: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.04);
  };

  playBell(1046.5, now, 0.6, 0.24);
  playBell(1567.98, now + 0.13, 0.9, 0.28);
}

/**
 * Plays the user's real uploaded Google Pay payment success sound immediately.
 */
export function playGPayChime(): void {
  const ctx = getAudioContext();

  // Best path: decoded AudioBuffer with auto-trimmed leading silence
  if (ctx && decodedChimeBuffer) {
    try {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const source = ctx.createBufferSource();
      source.buffer = decodedChimeBuffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1.0, ctx.currentTime);
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0, decodedChimeOffsetSec);
      return;
    } catch {
      // Fall through to HTMLAudioElement
    }
  }

  // Second path: direct HTMLAudioElement playback of the uploaded M4A
  const el = getFallbackAudioEl();
  if (el) {
    try {
      el.pause();
      el.currentTime = 1.85;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          playSyntheticFallback();
        });
      }
      return;
    } catch {
      // Fall through
    }
  }

  playSyntheticFallback();
}

/**
 * Subtle keypad tap feedback for UPI PIN digits
 */
export function playKeyTap(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.032);
}
