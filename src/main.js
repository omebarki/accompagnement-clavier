// Assembles the app: settings, bar planning, playback, step-by-step, display.

import { createDrums } from "./audio/drums.js";
import { createPiano } from "./audio/piano.js";
import { FAMILIES, PATTERNS, patternById } from "./patterns/index.js";
import { chordsFor, progressionById } from "./progression.js";
import {
  barNotes,
  beatHits,
  chordIndexAt,
  countSlots,
  inVariant,
  loopBars,
  metronomeClicks,
  pulseOf,
  secondsPerUnit,
  strikesOf,
  unitsPerBar,
} from "./schedule.js";
import { KEYBOARD_HIGH, KEYBOARD_LOW, rightHandPositions } from "./theory.js";
import { Transport } from "./transport.js";
import { createBarGrid } from "./views/bargrid.js";
import { createControls } from "./views/controls.js";
import { createKeyboard } from "./views/keyboard.js";

const STORAGE_KEY = "accompagnement-clavier";
const PIANO_URL = "assets/acoustic_grand_piano-mp3.js";
const VELOCITY = { strong: 1, normal: 0.8, light: 0.58 };
const HAND_LEVEL = { left: 0.95, right: 0.82 };
const DRUM_GAIN = { strong: 1.2, normal: 1, light: 0.5 };
const MIN_TEMPO = 40;
const MAX_TEMPO = 200;

// ---- Settings ------------------------------------------------------------

function loadState() {
  const defaults = {
    patternId: PATTERNS[0].id,
    bpm: PATTERNS[0].tempo,
    tonic: 0,
    progressionId: "pop",
    // The Variant last worked on, for each pattern: { patternId: variantId }.
    variants: {},
    close: false,
    metronome: false,
    beat: false,
    muted: { left: false, right: false },
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    const state = { ...defaults, ...saved };
    state.patternId = patternById(state.patternId).id;
    state.progressionId = progressionById(state.progressionId).id;
    state.variants = { ...saved.variants };
    state.tonic = ((Number(state.tonic) % 12) + 12) % 12 || 0;
    state.bpm = Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, Math.round(Number(state.bpm)) || defaults.bpm));
    state.muted = { ...defaults.muted };
    return state;
  } catch {
    return defaults;
  }
}

function saveState() {
  // A hand left switched off would make the next visit start half silent.
  const { muted, ...kept } = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
  } catch { /* private browsing: nothing is remembered */ }
}

const state = loadState();

/** Everything that follows from the settings; rebuilt whenever they change. */
function derive() {
  // The pattern in the Variant last worked on: its first one, the first time.
  const pattern = inVariant(patternById(state.patternId), state.variants[state.patternId]);
  const progression = progressionById(state.progressionId);
  const chords = chordsFor(progression, state.tonic);
  return {
    pattern,
    progression,
    chords,
    positions: rightHandPositions(chords, state.close),
    loop: loopBars(pattern, chords.length),
    perBar: unitsPerBar(pattern),
  };
}

let derived = derive();

// ---- Bars ----------------------------------------------------------------

/** One bar as it is played on its chord, from a snapshot of the settings. */
function computeBar(d, barIndex) {
  const index = ((barIndex % d.loop) + d.loop) % d.loop;
  const chordIndex = chordIndexAt(d.pattern, index, d.chords.length);
  // The chord of the next bar: an Anticipation plays it, an Approach Note leads to it.
  const nextIndex = chordIndexAt(d.pattern, index + 1, d.chords.length);
  const next = { chord: d.chords[nextIndex], position: d.positions[nextIndex] };
  const notes = barNotes(d.pattern, index, d.chords[chordIndex], d.positions[chordIndex], next);
  return { d, index, chordIndex, notes, strikes: strikesOf(notes) };
}

/** The Bar Grid shows the whole pattern: every bar of the group this bar is in. */
function gridView(bar) {
  const { d } = bar;
  const first = bar.index - (bar.index % d.pattern.bars);
  const total = d.perBar * d.pattern.bars;
  const notes = [];
  const slots = [];
  for (let k = 0; k < d.pattern.bars; k++) {
    const offset = k * d.perBar;
    const source = k === bar.index - first ? bar : computeBar(d, first + k);
    for (const note of source.notes) {
      const at = offset + note.playAt;
      notes.push({
        hand: note.hand, role: note.role, accent: note.accent, at,
        // A note held over the last bar line stops at the edge of the grid.
        dur: Math.min(note.playDur, total - at),
        anticipated: Boolean(note.anticipated),
      });
    }
    for (const slot of countSlots(d.pattern)) slots.push({ ...slot, at: offset + slot.playAt });
  }
  return {
    // Roles, not pitches: the grid only changes when the figure itself does.
    key: `${d.pattern.id}|${d.pattern.variant.id}|${notes.map((n) => `${n.hand[0]}${n.role}@${n.at}`).join(",")}`,
    total,
    perBar: d.perBar,
    pulse: pulseOf(d.pattern),
    notes,
    slots,
    spoken: d.pattern.spoken,
  };
}

const gridOffset = (bar) => (bar.index % bar.d.pattern.bars) * bar.d.perBar;

/**
 * Where each hand rests during a bar: every key it touches on the bar's own
 * chord. An Anticipation is already the next bar's Hand Position.
 */
function ghostKeys(bar) {
  const ghost = new Map();
  for (const note of bar.notes) if (!note.anticipated) ghost.set(note.pitch, note);
  return ghost;
}

/**
 * Seconds a note sounds. The pedal carries it to the bar line; a note written
 * longer than that, like an Anticipation tied over, is held by the fingers.
 */
function soundingTime(d, note, spu) {
  const written = note.playDur * spu;
  return d.pattern.pedal ? Math.max((d.perBar - note.playAt) * spu, written) : written;
}

// ---- Sound ---------------------------------------------------------------

const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
const ctx = new AudioContextClass({ latencyHint: "interactive" });
const master = ctx.createGain();
const limiter = ctx.createDynamicsCompressor();
master.gain.value = 0.85;
limiter.threshold.value = -10;
limiter.ratio.value = 6;
master.connect(limiter).connect(ctx.destination);

// The Backing Beat stays behind the piano: it is context, not the subject.
const drumBus = ctx.createGain();
drumBus.gain.value = 0.5;
drumBus.connect(master);

const piano = createPiano(ctx, master);
const drums = createDrums(ctx, drumBus);

const handAudible = (hand) => !state.muted[hand];

/** Clock time at which what is heard now was scheduled. */
const heardTime = () => ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0);

// Keys lit by playback: { note, start, end } in clock time.
let lit = [];

function planBar(barIndex) {
  const d = derived;
  const bar = computeBar(d, barIndex);
  const events = [];
  for (const note of bar.notes) {
    events.push({
      at: note.playAt,
      fire(time, spu) {
        if (!handAudible(note.hand)) return;
        piano.play(note.pitch, time, soundingTime(d, note, spu), VELOCITY[note.accent] * HAND_LEVEL[note.hand]);
        lit.push({ note, start: time, end: time + Math.max(note.playDur * spu * 0.9, 0.08) });
      },
    });
  }
  for (const click of metronomeClicks(d.pattern)) {
    events.push({ at: click.at, fire: (time) => state.metronome && drums.click(time, click.strong) });
  }
  for (const hit of beatHits(d.pattern, bar.index)) {
    events.push({ at: hit.playAt, fire: (time) => state.beat && drums[hit.drum](time, DRUM_GAIN[hit.accent]) });
  }
  events.sort((a, b) => a.at - b.at);
  return { upb: d.perBar, pulse: pulseOf(d.pattern), events, bar, countIn: false };
}

function planCountIn(barIndex) {
  const d = derived;
  const events = metronomeClicks(d.pattern).map((click) => ({
    at: click.at,
    fire: (time) => drums.click(time, click.strong),
  }));
  return { upb: d.perBar, pulse: pulseOf(d.pattern), events, bar: computeBar(d, barIndex), countIn: true };
}

const transport = new Transport({ clock: () => ctx.currentTime, planBar, planCountIn });
transport.bpm = state.bpm;

// ---- Display -------------------------------------------------------------

const keyboard = createKeyboard(document.getElementById("keyboard"), { low: KEYBOARD_LOW, high: KEYBOARD_HIGH });
const bargrid = createBarGrid(document.getElementById("bargrid"), {
  onMute: (hand) => change({ muted: { ...state.muted, [hand]: !state.muted[hand] } }),
});
const controls = createControls({
  patterns: PATTERNS,
  families: FAMILIES,
  handlers: {
    onPattern: (id) => {
      const { tempo, progression } = patternById(id);
      // A pattern brings its advised tempo, and its Chord Progression when it names one.
      change({ patternId: id, bpm: tempo, ...(progression && { progressionId: progression }) });
    },
    // Tempo, Chord Progression and key stay as they are.
    onVariant: (id) => change({ variants: { ...state.variants, [state.patternId]: id } }),
    onPlay: () => (transport.playing ? pause() : play()),
    onStep: (direction) => step(direction),
    onTempo: (bpm) => change({ bpm }),
    onTempoReset: () => change({ bpm: derived.pattern.tempo }),
    onToggle: (name) => change({ [name]: !state[name] }),
    onProgression: (id) => change({ progressionId: id }),
    onTonic: (tonic) => change({ tonic }),
  },
});

// Where step-by-step stands: a bar and a Strike in it (-1: before the first).
let stepAt = { bar: 0, strike: -1 };
// Keys held down by the last step.
let held = new Map();
let shownPlan = null;

function showBar(bar) {
  controls.showPattern(bar.d.pattern);
  controls.showChords(bar.d.chords, bar.chordIndex);
  bargrid.show(gridView(bar));
}

function syncControls() {
  controls.sync(state, {
    mode: derived.progression.mode,
    advisedTempo: derived.pattern.tempo,
    pattern: derived.pattern,
  });
  bargrid.setMuted(state.muted);
}

/** Redraw while nothing plays: the current step, or the start of the pattern. */
function drawIdle() {
  const bar = computeBar(derived, stepAt.bar);
  showBar(bar);
  const strike = bar.strikes[stepAt.strike];
  bargrid.setCursor(strike ? gridOffset(bar) + strike.playAt : null);
  keyboard.update(ghostKeys(bar), held);
}

function drawPlaying() {
  const now = heardTime();
  const position = transport.position(now);
  if (!position) return;
  const { plan, unit } = position;
  if (plan !== shownPlan) {
    shownPlan = plan;
    showBar(plan.bar);
    controls.setTransport(plan.countIn ? "count-in" : "playing");
    controls.setStatus(plan.countIn ? "Décompte d'une mesure…" : "");
  }
  bargrid.setCursor(gridOffset(plan.bar) + unit, { countIn: plan.countIn });
  lit = lit.filter((key) => key.end > now);
  const on = new Map();
  for (const key of lit) if (key.start <= now) on.set(key.note.pitch, key.note);
  keyboard.update(ghostKeys(plan.bar), on);
}

function frame() {
  if (transport.playing) drawPlaying();
  requestAnimationFrame(frame);
}

// ---- Actions -------------------------------------------------------------

const RESTARTS = ["patternId", "progressionId", "tonic", "close"];

function change(patch) {
  const variantBefore = derived.pattern.variant.id;
  let restart = RESTARTS.some((name) => name in patch && patch[name] !== state[name]);
  Object.assign(state, patch);
  saveState();
  derived = derive();
  restart ||= derived.pattern.variant.id !== variantBefore;
  transport.setBpm(state.bpm);
  syncControls();
  if (transport.playing) return; // the next bar picks the change up
  if (restart) {
    stepAt = { bar: 0, strike: -1 };
    held = new Map();
  }
  drawIdle();
}

async function play() {
  held = new Map();
  lit = [];
  shownPlan = null;
  await ctx.resume();
  transport.start(stepAt.bar);
  controls.setTransport("count-in");
}

function pause() {
  const position = transport.position(heardTime());
  transport.stop();
  piano.stopAll();
  lit = [];
  shownPlan = null;
  // Step-by-step resumes from the last Strike heard.
  if (position && !position.plan.countIn) {
    const { bar } = position.plan;
    let strike = -1;
    bar.strikes.forEach((s, i) => { if (s.playAt <= position.unit) strike = i; });
    stepAt = { bar: bar.index, strike };
  } else {
    stepAt = { bar: stepAt.bar, strike: -1 };
  }
  controls.setTransport("idle");
  controls.setStatus("");
  drawIdle();
}

function step(direction) {
  if (transport.playing) pause();
  ctx.resume();
  const d = derived;
  let { bar: barIndex, strike } = stepAt;
  let bar = computeBar(d, barIndex);
  strike += direction;
  if (strike >= bar.strikes.length) {
    bar = computeBar(d, barIndex + 1);
    strike = 0;
  } else if (strike < 0) {
    bar = computeBar(d, barIndex - 1);
    strike = bar.strikes.length - 1;
  }
  stepAt = { bar: bar.index, strike };

  piano.stopAll();
  held = new Map();
  const spu = secondsPerUnit(d.pattern, state.bpm);
  const time = ctx.currentTime + 0.03;
  for (const note of bar.strikes[strike].notes) {
    held.set(note.pitch, note);
    if (!handAudible(note.hand)) continue;
    piano.play(note.pitch, time, Math.max(soundingTime(d, note, spu), 0.35), VELOCITY[note.accent] * HAND_LEVEL[note.hand]);
  }
  drawIdle();
}

// ---- Start ---------------------------------------------------------------

syncControls();
controls.setTransport("idle");
drawIdle();
requestAnimationFrame(frame);

controls.setStatus("Chargement du piano…");
piano.load(PIANO_URL, KEYBOARD_LOW, KEYBOARD_HIGH).then(
  () => { if (!transport.playing) controls.setStatus(""); },
  () => controls.setStatus("Banque de piano introuvable dans assets/ : son de synthèse utilisé à la place."),
);
