"use client";

/**
 * Web Audio API Acoustic Synthesizer for Buddhist Practice Instruments
 * Generates realistic warm wooden fish (Mõ), bronze temple bell (Chuông),
 * and soft sandalwood mala bead clicks without needing external MP3 files.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

/**
 * Tiếng Mõ (Wooden Fish / Mokugyo)
 * Warm hollow percussive wood resonance around ~380Hz and ~720Hz.
 */
export function playWoodenFishSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Main hollow wood body tone
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = "triangle";
  osc1.frequency.setValueAtTime(420, now);
  osc1.frequency.exponentialRampToValueAtTime(295, now + 0.06);

  gain1.gain.setValueAtTime(0.001, now);
  gain1.gain.linearRampToValueAtTime(0.55, now + 0.005);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.24);

  // Subtle wood harmonic tap
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(860, now);
  osc2.frequency.exponentialRampToValueAtTime(590, now + 0.035);

  gain2.gain.setValueAtTime(0.001, now);
  gain2.gain.linearRampToValueAtTime(0.24, now + 0.003);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(now);
  osc2.stop(now + 0.1);
}

/**
 * Tiếng Chuông Gia Trì / Đại Hồng Chung (Temple Bronze Bell)
 * Layered inharmonic partials with long serene decay (~3.4 seconds).
 */
export function playTempleBellSound(deep = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const baseFreq = deep ? 216 : 324;
  const partials = [
    { ratio: 1.0, amp: 0.36, decay: deep ? 4.2 : 3.2 },
    { ratio: 2.0, amp: 0.2, decay: deep ? 3.2 : 2.5 },
    { ratio: 2.756, amp: 0.14, decay: deep ? 2.4 : 1.9 },
    { ratio: 3.98, amp: 0.08, decay: deep ? 1.7 : 1.3 },
    { ratio: 5.4, amp: 0.04, decay: 0.8 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq * p.ratio, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(p.amp, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.decay + 0.05);
  }
}

/**
 * Tiếng chạm hạt tràng gỗ đàn hương (Soft Mala Bead Tap)
 */
export function playBeadClickSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(640, now);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.03);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}

/**
 * Tiếng mõ hạt gỗ (Wooden Bead Mõ for Scripture Chanting)
 * Crisp sandalwood bead clack layered with warm solid wood resonance.
 */
export function playWoodenBeadMoSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Crisp wooden bead click attack
  const beadOsc = ctx.createOscillator();
  const beadGain = ctx.createGain();
  beadOsc.type = "triangle";
  beadOsc.frequency.setValueAtTime(1180, now);
  beadOsc.frequency.exponentialRampToValueAtTime(520, now + 0.032);

  beadGain.gain.setValueAtTime(0.001, now);
  beadGain.gain.linearRampToValueAtTime(0.42, now + 0.002);
  beadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

  beadOsc.connect(beadGain);
  beadGain.connect(ctx.destination);
  beadOsc.start(now);
  beadOsc.stop(now + 0.075);

  // Solid wooden body warmth
  const bodyOsc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  bodyOsc.type = "sine";
  bodyOsc.frequency.setValueAtTime(520, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(340, now + 0.05);

  bodyGain.gain.setValueAtTime(0.001, now);
  bodyGain.gain.linearRampToValueAtTime(0.32, now + 0.004);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  bodyOsc.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.13);
}
