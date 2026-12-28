// Piano sound: sampled notes from a MIDI.js soundfont file, with a plain
// synthesized tone for any note whose sample is missing.

const FLAT_KEYS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const RELEASE = 0.09; // time constant of the fade once a key is let go
// The soundfont's samples peak around 0.09: bring a full-strength note to ~0.45.
const SAMPLE_GAIN = 5;

/** Name of a pitch in the soundfont file: 60 → "C4". */
const sampleKey = (pitch) => `${FLAT_KEYS[pitch % 12]}${Math.floor(pitch / 12) - 1}`;

function loadScript(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = url;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Impossible de charger ${url}`));
    document.head.append(script);
  });
}

function dataUriToBuffer(uri) {
  const binary = atob(uri.slice(uri.indexOf(",") + 1));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

const decode = (ctx, buffer) =>
  new Promise((resolve, reject) => ctx.decodeAudioData(buffer, resolve, reject));

export function createPiano(ctx, destination) {
  const samples = new Map();
  const sounding = new Set();

  /** Load the samples for a range of pitches. Rejects if the file is absent. */
  async function load(url, low, high) {
    await loadScript(url);
    const font = globalThis.MIDI?.Soundfont?.acoustic_grand_piano;
    if (!font) throw new Error("Banque de piano illisible");
    const pitches = [];
    for (let pitch = low; pitch <= high; pitch++) pitches.push(pitch);
    await Promise.all(pitches.map(async (pitch) => {
      const uri = font[sampleKey(pitch)];
      if (uri) samples.set(pitch, await decode(ctx, dataUriToBuffer(uri)));
    }));
    if (!samples.size) throw new Error("Banque de piano vide");
  }

  function track(source) {
    sounding.add(source);
    source.onended = () => sounding.delete(source);
  }

  function playSample(buffer, time, duration, level) {
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.setValueAtTime(level, time);
    gain.gain.setTargetAtTime(0, time + duration, RELEASE);
    source.connect(gain).connect(destination);
    source.start(time);
    source.stop(time + duration + RELEASE * 6);
    track(source);
  }

  function playSynth(pitch, time, duration, level) {
    const frequency = 440 * 2 ** ((pitch - 69) / 12);
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = Math.min(frequency * 5, 6000);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(level * 0.5, time + 0.008);
    gain.gain.setTargetAtTime(level * 0.12, time + 0.008, 0.35);
    gain.gain.setTargetAtTime(0, time + duration, RELEASE);
    filter.connect(gain).connect(destination);
    for (const [type, ratio, weight] of [["triangle", 1, 1], ["sine", 2, 0.35]]) {
      const oscillator = ctx.createOscillator();
      const partial = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency * ratio;
      partial.gain.value = weight;
      oscillator.connect(partial).connect(filter);
      oscillator.start(time);
      oscillator.stop(time + duration + RELEASE * 6);
      track(oscillator);
    }
  }

  /** Play a note. `velocity` runs from 0 to 1. */
  function play(pitch, time, duration, velocity) {
    const level = velocity ** 1.6;
    const buffer = samples.get(pitch);
    if (buffer) playSample(buffer, time, duration, level * SAMPLE_GAIN);
    else playSynth(pitch, time, duration, level);
  }

  /** Silence everything at once, including notes scheduled but not yet heard. */
  function stopAll() {
    for (const source of sounding) {
      try { source.stop(); } catch { /* already stopped */ }
    }
    sounding.clear();
  }

  return { load, play, stopAll };
}
