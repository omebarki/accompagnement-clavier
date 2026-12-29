// Backing Beat and metronome, synthesized: no sample files. Each drum takes
// the time of its stroke and a gain: below 1 for a light stroke, above for an
// accented one.

export function createDrums(ctx, destination) {
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  function envelope(time, level, decay) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    gain.connect(destination);
    return gain;
  }

  function tone(time, { from, to, sweep, level, decay, type = "sine" }) {
    const oscillator = ctx.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, time);
    if (to) oscillator.frequency.exponentialRampToValueAtTime(to, time + sweep);
    oscillator.connect(envelope(time, level, decay));
    oscillator.start(time);
    oscillator.stop(time + decay + 0.02);
  }

  function burst(time, { type, frequency, q = 1, level, decay }) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    source.buffer = noise;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    source.connect(filter).connect(envelope(time, level, decay));
    source.start(time);
    source.stop(time + decay + 0.02);
  }

  return {
    kick(time, gain = 1) {
      tone(time, { from: 150, to: 45, sweep: 0.12, level: 0.8 * gain, decay: 0.28 });
    },
    snare(time, gain = 1) {
      burst(time, { type: "bandpass", frequency: 1900, q: 0.7, level: 0.4 * gain, decay: 0.16 });
      tone(time, { from: 220, to: 160, sweep: 0.05, level: 0.25 * gain, decay: 0.09, type: "triangle" });
    },
    // The stick laid across the snare and tapped on its rim.
    rim(time, gain = 1) {
      burst(time, { type: "bandpass", frequency: 1750, q: 6, level: 0.55 * gain, decay: 0.035 });
      tone(time, { from: 820, level: 0.14 * gain, decay: 0.03, type: "triangle" });
    },
    hat(time, gain = 1) {
      burst(time, { type: "highpass", frequency: 7500, level: 0.1 * gain, decay: 0.045 });
    },
    ride(time, gain = 1) {
      burst(time, { type: "highpass", frequency: 5200, level: 0.075 * gain, decay: 0.32 });
      tone(time, { from: 3400, level: 0.02 * gain, decay: 0.2, type: "triangle" });
    },
    // Derbouka: the deep stroke in the middle of the skin…
    dum(time, gain = 1) {
      tone(time, { from: 190, to: 72, sweep: 0.07, level: 0.75 * gain, decay: 0.24 });
      burst(time, { type: "lowpass", frequency: 500, level: 0.2 * gain, decay: 0.03 });
    },
    // …and the sharp one on the rim.
    tak(time, gain = 1) {
      burst(time, { type: "bandpass", frequency: 2700, q: 2.5, level: 0.5 * gain, decay: 0.07 });
      tone(time, { from: 900, to: 620, sweep: 0.03, level: 0.16 * gain, decay: 0.05, type: "triangle" });
    },
    click(time, strong) {
      tone(time, { from: strong ? 1760 : 1175, level: strong ? 0.6 : 0.38, decay: 0.04, type: "square" });
    },
  };
}
