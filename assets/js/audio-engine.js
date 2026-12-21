/**
 * Mesin Audio Web Universal (Web Audio API — Tanpa file MP3 eksternal)
 * Mendukung preset: "piano" (diplomatik/musisi), "stoic" (tenang/logika), "calm" (default)
 */
window.TokohAudio = (() => {
  let ctx = null;
  let masterGain = null;
  let droneOsc1 = null;
  let droneOsc2 = null;
  let droneGain = null;
  let enabled = true;
  let unlocked = false;
  let lastShotPlayed = -1;
  let preset = "piano";

  const PRESETS = {
    piano: { f1: 87.31, f2: 130.81, cutoff: 310, gain: 0.028 },
    stoic: { f1: 73.42, f2: 110.00, cutoff: 340, gain: 0.032 },
    calm:  { f1: 82.41, f2: 123.47, cutoff: 280, gain: 0.025 }
  };

  function setPreset(name) {
    preset = PRESETS[name] ? name : "piano";
    if (droneOsc1 && droneOsc2 && ctx) {
      const cfg = PRESETS[preset];
      droneOsc1.frequency.setTargetAtTime(cfg.f1, ctx.currentTime, 0.25);
      droneOsc2.frequency.setTargetAtTime(cfg.f2, ctx.currentTime, 0.25);
    }
  }

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = enabled ? 0.55 : 0;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    unlocked = true;
    return ctx;
  }

  function startAmbient() {
    if (!enabled || !unlocked || !ctx || droneOsc1) return;
    const cfg = PRESETS[preset];
    const now = ctx.currentTime;
    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, now);
    droneGain.gain.exponentialRampToValueAtTime(cfg.gain, now + 1.4);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cfg.cutoff;

    droneOsc1 = ctx.createOscillator();
    droneOsc1.type = "sine";
    droneOsc1.frequency.value = cfg.f1;

    droneOsc2 = ctx.createOscillator();
    droneOsc2.type = "triangle";
    droneOsc2.frequency.value = cfg.f2;

    droneOsc1.connect(filter);
    droneOsc2.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(masterGain);
    droneOsc1.start(now);
    droneOsc2.start(now);
  }

  function setAmbientActive(active) {
    if (!ctx || !droneGain) {
      if (active && enabled && unlocked) startAmbient();
      return;
    }
    const cfg = PRESETS[preset];
    droneGain.gain.cancelScheduledValues(ctx.currentTime);
    droneGain.gain.setTargetAtTime(active && enabled ? cfg.gain : 0.0001, ctx.currentTime, 0.35);
  }

  function tone(freq, dur, type = "sine", gainVal = 0.12, delay = 0, freqEnd = null) {
    if (!enabled || !ctx || !masterGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function pianoNote(freq, dur = 1.0, gainVal = 0.10, delay = 0) {
    tone(freq, dur, "triangle", gainVal, delay);
    tone(freq * 2, dur * 0.5, "sine", gainVal * 0.28, delay);
  }

  function noiseBurst(dur, filterFreq = 1800, gainVal = 0.07) {
    if (!enabled || !ctx || !masterGain) return;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.value = filterFreq;
    flt.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(masterGain);
    src.start(ctx.currentTime);
  }

  function playSfx(kind, shotIdx) {
    if (!enabled || !unlocked) return;
    if (shotIdx !== undefined && shotIdx === lastShotPlayed) return;
    if (shotIdx !== undefined) lastShotPlayed = shotIdx;
    ensureCtx();

    switch (kind) {
      case "piano":
        pianoNote(349.23, 1.1, 0.10, 0);
        pianoNote(440.00, 1.0, 0.09, 0.10);
        pianoNote(523.25, 1.1, 0.08, 0.20);
        break;
      case "pen":
        noiseBurst(0.10, 2600, 0.08);
        pianoNote(587.33, 0.55, 0.07, 0.02);
        break;
      case "thud":
      case "gavel":
        tone(138, 0.22, "triangle", 0.20, 0, 55);
        break;
      case "bell":
        tone(523.25, 0.65, "sine", 0.12, 0);
        tone(783.99, 0.50, "sine", 0.07, 0.04);
        break;
      case "shutter":
        noiseBurst(0.04, 3400, 0.14);
        noiseBurst(0.05, 2200, 0.10);
        break;
      case "steps":
        tone(293.66, 0.12, "triangle", 0.11, 0);
        tone(349.23, 0.14, "triangle", 0.11, 0.10);
        tone(440.00, 0.22, "sine", 0.10, 0.20);
        break;
      case "crowd":
        noiseBurst(0.32, 620, 0.07);
        pianoNote(293.66, 0.85, 0.08, 0.02);
        break;
      case "rise":
        [261.63, 329.63, 392.00, 523.25].forEach((f, i) => pianoNote(f, 0.8, 0.09, i * 0.07));
        break;
      case "shield":
        pianoNote(261.63, 0.8, 0.10, 0);
        pianoNote(392.00, 0.8, 0.08, 0.08);
        break;
      case "chime":
        pianoNote(659.25, 0.85, 0.09, 0);
        pianoNote(880.00, 0.85, 0.07, 0.08);
        break;
      case "mic":
      case "pulse":
        noiseBurst(0.06, 900, 0.06);
        pianoNote(440.00, 0.65, 0.08, 0.03);
        break;
      case "clock":
        tone(987.77, 0.05, "sine", 0.06, 0);
        tone(783.99, 0.06, "sine", 0.05, 0.22);
        break;
      case "glow":
        [174.61, 261.63, 329.63, 440.00, 659.25].forEach((f, i) => pianoNote(f, 1.6, 0.08, i * 0.05));
        break;
      default:
        pianoNote(440, 0.45, 0.08);
    }
  }

  function playUiClick() {
    if (!enabled || !unlocked) return;
    ensureCtx();
    tone(640, 0.06, "sine", 0.06, 0, 510);
  }

  function toggle() {
    enabled = !enabled;
    ensureCtx();
    if (masterGain) masterGain.gain.setTargetAtTime(enabled ? 0.55 : 0, ctx.currentTime, 0.05);
    if (enabled) { startAmbient(); playUiClick(); }
    return enabled;
  }

  function unlock() {
    if (unlocked) return;
    ensureCtx();
    if (enabled) startAmbient();
  }

  return { setPreset, unlock, toggle, playSfx, playUiClick, setAmbientActive, isEnabled: () => enabled };
})();
