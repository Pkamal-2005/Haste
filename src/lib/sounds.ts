let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    } catch {
      return null;
    }
  }
  return ctx;
}

function blip(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.05) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, c.currentTime);
  gain.gain.linearRampToValueAtTime(vol, c.currentTime + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  osc.connect(gain).connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + dur);
}

export const sounds = {
  key: () => blip(440 + Math.random() * 80, 0.05, "triangle", 0.025),
  error: () => blip(180, 0.12, "sawtooth", 0.045),
  done: () => {
    blip(523, 0.12, "sine", 0.05);
    setTimeout(() => blip(784, 0.18, "sine", 0.05), 110);
  },
};
