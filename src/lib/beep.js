let ctx = null;

/** Bipe curto (o original também bipava ao gravar pelo atalho). */
export function beep(freq = 330, ms = 100, delay = 0) {
  try {
    ctx = ctx || new AudioContext();
    const t0 = ctx.currentTime + delay / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + ms / 1000 + 0.02);
  } catch {
    /* sem áudio */
  }
}

export const beepStart = () => beep(330, 110);
export const beepStop = () => {
  beep(330, 100);
  beep(220, 120, 120);
};
export const beepError = () => beep(180, 160);
