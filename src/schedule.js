// Accompaniment Pattern + chord → dated notes and Strikes. Pure: no browser API.
//
// Time is counted in units: one unit is the note the meter counts (a quarter
// in 4/4, an eighth in 6/8). `pulse` is how many units make one tempo beat.

import {
  KEYBOARD_HIGH,
  KEYBOARD_LOW,
  QUALITIES,
  RIGHT_LOW,
  expandRoles,
  inversions,
  leftHandPitch,
  parseRole,
  rightHandPitch,
  toneName,
} from "./theory.js";

export const ACCENTS = ["strong", "normal", "light"];
const DRUMS = ["kick", "snare", "hat", "dum", "tak"];
const EPSILON = 1e-6;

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

/** Bars before pattern and Chord Progression line up again. */
export function loopBars(pattern, chordCount) {
  return (pattern.bars * chordCount) / gcd(pattern.bars, chordCount);
}

/**
 * The notes of one bar, on one chord. `at` is the written position inside the
 * bar, `playAt` the position once swing is applied.
 */
export function barNotes(pattern, barIndex, chord, position) {
  const perBar = unitsPerBar(pattern);
  const offset = (((barIndex % pattern.bars) + pattern.bars) % pattern.bars) * perBar;
  const notes = [];
  for (const hand of ["left", "right"]) {
    for (const event of pattern[hand] ?? []) {
      if (event.at < offset - EPSILON || event.at >= offset + perBar - EPSILON) continue;
      const at = event.at - offset;
      const playAt = swingUnit(at, pattern.swing);
      const playDur = swingUnit(at + event.dur, pattern.swing) - playAt;
      for (const role of expandRoles(event.roles, chord.quality)) {
        const pitch = hand === "left"
          ? leftHandPitch(chord, role, pattern.register?.left ?? 0)
          : rightHandPitch(chord, position, role);
        notes.push({
          hand, at, playAt, dur: event.dur, playDur, pitch, role,
          name: toneName(chord, role),
          accent: event.accent ?? "normal",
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
  if (![1, 2, 4].includes(pattern.bars)) fail("bars must be 1, 2 or 4");
  if (!(pattern.tempo >= 40 && pattern.tempo <= 200)) fail("tempo must be between 40 and 200");
  if (!SUBDIVISION_LABELS[pattern.subdivision ?? 1]) fail("subdivision must be 1, 2, 3 or 4");

  const perBar = unitsPerBar(pattern);
  const length = perBar * pattern.bars;
  if (!pattern.left?.length && !pattern.right?.length) fail("no notes in either hand");

  for (const hand of ["left", "right"]) {
    for (const event of pattern[hand] ?? []) {
      if (!(event.at >= 0 && event.at < length)) fail(`${hand} note at ${event.at} is outside the pattern`);
      if (!(event.dur > 0)) fail(`${hand} note at ${event.at} has no duration`);
      if (event.accent && !ACCENTS.includes(event.accent)) fail(`unknown accent ${event.accent}`);
      if (event.roles === "chord") continue;
      if (!Array.isArray(event.roles) || !event.roles.length) {
        fail(`${hand} note at ${event.at} has no roles`);
        continue;
      }
      for (const role of event.roles) {
        try { parseRole(role); } catch (error) { fail(error.message); }
      }
    }
  }

  for (const [drum, positions] of Object.entries(pattern.beat ?? {})) {
    if (!DRUMS.includes(drum)) fail(`unknown drum ${drum}`);
    for (const at of positions) if (!(at >= 0 && at < perBar)) fail(`${drum} at ${at} is outside the bar`);
  }
  const slotCount = perBar * (pattern.subdivision ?? 1);
  if (pattern.spoken && pattern.spoken.length !== slotCount) fail(`spoken needs ${slotCount} entries`);

  if (problems.length) return problems;

  // The hands must stay on the keyboard and off each other, on every chord.
  const seen = new Set();
  for (let root = 0; root < 12; root++) {
    for (const quality of Object.keys(QUALITIES)) {
      const chord = { root, quality };
      for (const position of inversions(chord)) {
        for (let bar = 0; bar < pattern.bars; bar++) {
          for (const strike of strikesOf(barNotes(pattern, bar, chord, position))) {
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
      }
    }
  }
  return problems;
}
