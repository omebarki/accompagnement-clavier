// Accompaniment Pattern + chord → dated notes and Strikes. Pure: no browser API.
//
// Time is counted in units: one unit is the note the meter counts (a quarter
// in 4/4, an eighth in 6/8). `pulse` is how many units make one tempo beat.
//
// A pattern file lists its Variants. Everything below `inVariant` works on a
// pattern taken in one Variant: the Variant's fields laid over the pattern's.

import {
  KEYBOARD_HIGH,
  KEYBOARD_LOW,
  QUALITIES,
  RIGHT_LOW,
  approachNote,
  expandRoles,
  inversions,
  isWholeChord,
  leftHandPitch,
  parseRole,
  rightHandPitch,
  toneName,
} from "./theory.js";

export const ACCENTS = ["strong", "normal", "light"];
const DRUMS = ["kick", "snare", "rim", "hat", "ride", "dum", "tak"];
const APPROACHES = ["below", "above"];
const EPSILON = 1e-6;

/**
 * The pattern as it is played in one of its Variants (the first one when the
 * id is unknown): the Variant's bars, hands, Backing Beat and spoken strokes,
 * over the pattern's name, meter and tempo.
 */
export function inVariant(pattern, variantId) {
  const variant = pattern.variants.find((v) => v.id === variantId) ?? pattern.variants[0];
  return { ...pattern, ...variant, id: pattern.id, name: pattern.name, variant: { id: variant.id, name: variant.name } };
}

export const unitsPerBar = (pattern) => pattern.meter.beats;
export const pulseOf = (pattern) => pattern.meter.pulse ?? 1;
export const secondsPerUnit = (pattern, bpm) => 60 / (bpm * pulseOf(pattern));

/** Where a position really falls once swing delays the off-beat. */
export function swingUnit(at, swing) {
  if (!swing) return at;
  const beat = Math.floor(at);
  const inside = at - beat;
  const warped = inside < 0.5 ? inside * (4 / 3) : 2 / 3 + (inside - 0.5) * (2 / 3);
  return beat + warped;
}

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

/** Bars each chord lasts: one, or two under a pattern in 2/4. */
export const barsPerChord = (pattern) =>
  (pattern.meter?.beats === 2 && pattern.meter?.unit === 4 ? 2 : 1);

/** Bars before pattern and Chord Progression line up again. */
export function loopBars(pattern, chordCount) {
  const chordBars = chordCount * barsPerChord(pattern);
  return (pattern.bars * chordBars) / gcd(pattern.bars, chordBars);
}

/** Which chord of the Chord Progression a bar is played on. */
export function chordIndexAt(pattern, barIndex, chordCount) {
  return Math.floor(barIndex / barsPerChord(pattern)) % chordCount;
}

/**
 * Backing Beat strokes of one bar: [{ at, playAt, drum, accent }], `at` the
 * written position inside the bar and `playAt` the position once swing is
 * applied. In the pattern, `beat` runs over all its bars and lists each
 * drum's positions, as a number or as { at, accent }.
 */
export function beatHits(pattern, barIndex) {
  const perBar = unitsPerBar(pattern);
  const offset = (((barIndex % pattern.bars) + pattern.bars) % pattern.bars) * perBar;
  const hits = [];
  for (const [drum, positions] of Object.entries(pattern.beat ?? {})) {
    for (const position of positions) {
      const { at, accent = "normal" } = typeof position === "number" ? { at: position } : position;
      if (at < offset - EPSILON || at >= offset + perBar - EPSILON) continue;
      hits.push({ at: at - offset, playAt: swingUnit(at - offset, pattern.swing), drum, accent });
    }
  }
  return hits.sort((a, b) => a.at - b.at);
}

/** Whether a Variant needs the chord of the next bar to be played. */
export const looksAhead = (pattern) =>
  ["left", "right"].some((hand) => (pattern[hand] ?? []).some((event) => event.approach || event.anticipation));

/**
 * The notes of one bar, on one chord. `at` is the written position inside the
 * bar, `playAt` the position once swing is applied.
 *
 * `next` is the chord of the next bar and the right-hand position on it: an
 * Anticipation plays it already, and an Approach Note leads to its root.
 * Without it the next bar is taken to stay on the same chord.
 */
export function barNotes(pattern, barIndex, chord, position, next = { chord, position }) {
  const perBar = unitsPerBar(pattern);
  const offset = (((barIndex % pattern.bars) + pattern.bars) % pattern.bars) * perBar;
  const register = pattern.register?.left ?? 0;
  const notes = [];
  for (const hand of ["left", "right"]) {
    for (const event of pattern[hand] ?? []) {
      if (event.at < offset - EPSILON || event.at >= offset + perBar - EPSILON) continue;
      const at = event.at - offset;
      const playAt = swingUnit(at, pattern.swing);
      const playDur = swingUnit(at + event.dur, pattern.swing) - playAt;
      const common = { hand, at, playAt, dur: event.dur, playDur, accent: event.accent ?? "normal" };
      if (event.approach) {
        notes.push({ ...common, ...approachNote(next.chord, event.approach, register), role: "approach" });
        continue;
      }
      const on = event.anticipation ? next : { chord, position };
      for (const role of expandRoles(event.roles, on.chord.quality)) {
        const pitch = hand === "left"
          ? leftHandPitch(on.chord, role, register)
          : rightHandPitch(on.chord, on.position, role);
        notes.push({
          ...common, pitch, role,
          name: toneName(on.chord, role),
          ...(event.anticipation && { anticipated: true }),
        });
      }
    }
  }
  return notes.sort((a, b) => a.playAt - b.playAt || a.pitch - b.pitch);
}

/** Group notes into Strikes: everything played at the same instant. */
export function strikesOf(notes) {
  const strikes = [];
  for (const note of notes) {
    const last = strikes.at(-1);
    if (last && Math.abs(last.playAt - note.playAt) < EPSILON) last.notes.push(note);
    else strikes.push({ at: note.at, playAt: note.playAt, notes: [note] });
  }
  return strikes;
}

const SUBDIVISION_LABELS = { 1: [""], 2: ["", "et"], 3: ["", "·", "·"], 4: ["", "·", "et", "·"] };

/** The spoken count of one bar: "1 et 2 et…", one slot per subdivision. */
export function countSlots(pattern) {
  const subdivision = pattern.subdivision ?? 1;
  const labels = SUBDIVISION_LABELS[subdivision];
  const pulse = pulseOf(pattern);
  const slots = [];
  for (let i = 0; i < unitsPerBar(pattern) * subdivision; i++) {
    const at = i / subdivision;
    const onUnit = i % subdivision === 0;
    slots.push({
      at,
      playAt: swingUnit(at, pattern.swing),
      label: onUnit ? String(at + 1) : labels[i % subdivision],
      onUnit,
      onPulse: onUnit && at % pulse === 0,
    });
  }
  return slots;
}

/** Metronome clicks of one bar: one per tempo beat, the first one stronger. */
export function metronomeClicks(pattern) {
  const clicks = [];
  for (let at = 0; at < unitsPerBar(pattern); at += pulseOf(pattern)) clicks.push({ at, strong: at === 0 });
  return clicks;
}

/** Problems found in a pattern file; empty when the pattern is sound. */
export function validatePattern(pattern) {
  const problems = [];
  const fail = (message) => problems.push(`${pattern.id ?? "?"}: ${message}`);

  for (const field of ["id", "name", "family", "about", "tip"]) {
    if (typeof pattern[field] !== "string" || !pattern[field]) fail(`missing ${field}`);
  }
  if (!pattern.meter || !(pattern.meter.beats > 0) || ![2, 4, 8].includes(pattern.meter.unit)) {
    fail("meter needs beats and unit");
    return problems;
  }
  if (!(pattern.tempo >= 40 && pattern.tempo <= 200)) fail("tempo must be between 40 and 200");
  if (!Array.isArray(pattern.variants) || !pattern.variants.length) {
    fail("needs at least one Variant");
    return problems;
  }

  const ids = new Set();
  for (const variant of pattern.variants) {
    for (const field of ["id", "name"]) {
      if (typeof variant[field] !== "string" || !variant[field]) fail(`a Variant is missing its ${field}`);
    }
    if (ids.has(variant.id)) fail(`duplicate Variant ${variant.id}`);
    ids.add(variant.id);
    const played = inVariant(pattern, variant.id);
    validateVariant(played, (message) => fail(`${variant.id ?? "?"}: ${message}`));
  }
  return problems;
}

/** Checks the pattern taken in one Variant. */
function validateVariant(pattern, fail) {
  let sound = true;
  const report = (message) => { sound = false; fail(message); };

  if (![1, 2, 4].includes(pattern.bars)) return report("bars must be 1, 2 or 4");
  if (!SUBDIVISION_LABELS[pattern.subdivision ?? 1]) report("subdivision must be 1, 2, 3 or 4");

  const perBar = unitsPerBar(pattern);
  const length = perBar * pattern.bars;
  if (pattern.barLength !== undefined && Math.abs(pattern.barLength - perBar) > EPSILON) {
    report(`bars are written ${pattern.barLength} units long, the meter counts ${perBar}`);
  }
  if (!pattern.left?.length && !pattern.right?.length) report("no notes in either hand");

  for (const hand of ["left", "right"]) {
    for (const event of pattern[hand] ?? []) {
      if (!(event.at >= 0 && event.at < length)) report(`${hand} note at ${event.at} is outside the pattern`);
      if (!(event.dur > 0)) report(`${hand} note at ${event.at} has no duration`);
      if (event.accent && !ACCENTS.includes(event.accent)) report(`unknown accent ${event.accent}`);
      if (event.approach) {
        if (!APPROACHES.includes(event.approach)) report(`unknown approach ${event.approach}`);
        if (hand !== "left") report(`an Approach Note at ${event.at} is not in the left hand`);
        if (event.roles || event.anticipation) report(`the Approach Note at ${event.at} carries roles or an Anticipation`);
        continue;
      }
      if (event.roles === "chord") continue;
      if (!Array.isArray(event.roles) || !event.roles.length) {
        report(`${hand} note at ${event.at} has no roles`);
        continue;
      }
      for (const role of event.roles) {
        if (isWholeChord(role)) continue;
        try { parseRole(role); } catch (error) { report(error.message); }
      }
    }
  }

  for (const [drum, positions] of Object.entries(pattern.beat ?? {})) {
    if (!DRUMS.includes(drum)) report(`unknown drum ${drum}`);
    for (const position of positions) {
      const { at, accent } = typeof position === "number" ? { at: position } : position;
      if (!(at >= 0 && at < length)) report(`${drum} at ${at} is outside the pattern`);
      if (accent && !ACCENTS.includes(accent)) report(`unknown accent ${accent}`);
    }
  }
  const slotCount = length * (pattern.subdivision ?? 1);
  if (pattern.spoken && pattern.spoken.length !== slotCount) report(`spoken needs ${slotCount} entries`);

  if (!sound) return;

  // The hands must stay on the keyboard and off each other, on every chord,
  // and whatever chord comes next when the Variant looks ahead.
  const placed = [];
  for (let root = 0; root < 12; root++) {
    for (const quality of Object.keys(QUALITIES)) {
      const chord = { root, quality };
      for (const position of inversions(chord)) placed.push({ chord, position });
    }
  }
  const seen = new Set();
  const check = (here, next) => {
    for (let bar = 0; bar < pattern.bars; bar++) {
      for (const strike of strikesOf(barNotes(pattern, bar, here.chord, here.position, next))) {
        const byHand = { left: new Set(), right: new Set() };
        for (const note of strike.notes) {
          byHand[note.hand].add(note.pitch);
          let message = null;
          if (note.pitch < KEYBOARD_LOW || note.pitch > KEYBOARD_HIGH) message = `${note.hand} ${note.role} leaves the keyboard`;
          else if (note.hand === "right" && note.pitch < RIGHT_LOW) message = `right ${note.role} goes below middle C`;
          if (message && !seen.has(message)) { seen.add(message); fail(message); }
        }
        const shared = [...byHand.left].some((pitch) => byHand.right.has(pitch));
        if (shared && !seen.has("shared")) { seen.add("shared"); fail("both hands strike the same key"); }
      }
    }
  };
  // An Approach Note only depends on the next root; an Anticipation plays
  // the next chord in full, in whatever position the right hand takes.
  const anticipates = ["left", "right"].some((hand) => (pattern[hand] ?? []).some((event) => event.anticipation));
  const nexts = anticipates ? placed : placed.filter(({ chord }, i) => placed[i - 1]?.chord.root !== chord.root);
  const ahead = looksAhead(pattern);
  for (const here of placed) {
    if (ahead) for (const next of nexts) check(here, next);
    else check(here);
  }
}
