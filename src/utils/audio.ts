// ./src/utils/audio.ts

let audio_ctx: AudioContext | null = null;



const get_audio_context = () => {
  if (typeof window === 'undefined') {
    return null;
  }
  if (!audio_ctx) {
    const legacy_window = window as unknown as { webkitAudioContext: typeof AudioContext };
    const AudioContextClass = window.AudioContext || legacy_window.webkitAudioContext;
    if (AudioContextClass) {
      try {
        audio_ctx = new AudioContextClass();
      } catch {
        return null;
      }
    }
  }
  if (audio_ctx && audio_ctx.state === 'suspended') {
    audio_ctx.resume().catch(() => {});
  }

  return audio_ctx;
};


export const play_coin_sound = () => {
  const ctx = get_audio_context();
  if (!ctx) {
    return;
  }
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  osc1.type = 'sine';
  osc2.type = 'triangle';
  osc1.frequency.setValueAtTime(987.77, now);
  osc1.frequency.exponentialRampToValueAtTime(1318.51, now + 0.08);
  osc2.frequency.setValueAtTime(1318.51, now);
  osc2.frequency.exponentialRampToValueAtTime(1975.53, now + 0.12);
  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);
  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.35);
  osc2.stop(now + 0.35);
};


export const play_success_sound = () => {
  const ctx = get_audio_context();
  if (!ctx) {
    return;
  }
  const notes = [523.25, 659.25, 783.99, 1046.5];


  const play_note = (freq: number, idx: number) => {
    const now = ctx.currentTime + idx * 0.06;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  };


  notes.forEach(play_note);
};


export const play_error_sound = () => {
  const ctx = get_audio_context();
  if (!ctx) {
    return;
  }
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.linearRampToValueAtTime(120, now + 0.2);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.2);
};


export const play_tap_sound = () => {
  const ctx = get_audio_context();
  if (!ctx) {
    return;
  }
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(400, now);
  osc.frequency.exponentialRampToValueAtTime(150, now + 0.03);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.03);
};
