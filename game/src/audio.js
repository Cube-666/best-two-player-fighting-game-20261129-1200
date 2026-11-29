// Ember Clash — synthesised sound effects (WebAudio only, no audio files).
// A short thud for a jab, a metallic clink for a block, a rising whoosh
// for a special, and a low sting for a KO. Everything is an oscillator
// plus a gain envelope, so the game loads nothing over the network.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    const ac = ensure();
    if (!ac || muted) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    // Unlock the audio context on the first user gesture.
    unlock() {
      ensure();
    },
    jab() {
      noise(0.08, 0.35, 900);
      tone(140, 0.07, 'triangle', 0.3, 70);
    },
    heavy() {
      noise(0.14, 0.5, 600);
      tone(90, 0.14, 'sine', 0.5, 45);
    },
    block() {
      tone(1180, 0.09, 'square', 0.12, 900);
      tone(1760, 0.06, 'triangle', 0.1);
    },
    special() {
      noise(0.3, 0.4, 2400);
      tone(220, 0.3, 'sawtooth', 0.18, 880);
    },
    ko() {
      tone(220, 0.5, 'sawtooth', 0.3, 55);
      tone(110, 0.7, 'sine', 0.4, 40);
      noise(0.4, 0.3, 400);
    },
    round() {
      tone(660, 0.12, 'triangle', 0.25);
      setTimeout(() => tone(880, 0.18, 'triangle', 0.25), 120);
    },
  };
}
