import assert from "node:assert/strict";
import { test } from "node:test";
import { FAMILIES, PATTERNS, patternById } from "../src/patterns/index.js";
import { PROGRESSIONS } from "../src/progression.js";
import {
  barNotes,
  countSlots,
  loopBars,
  metronomeClicks,
  secondsPerUnit,
  strikesOf,
  swingUnit,
  unitsPerBar,
  validatePattern,
} from "../src/schedule.js";
import { rootPosition } from "../src/theory.js";

const C = { root: 0, quality: "maj" };
const G7 = { root: 7, quality: "dom7" };

const base = {
  id: "fixture", name: "Fixture", family: "bases", about: "a", tip: "b",
  meter: { beats: 4, unit: 4, pulse: 1 }, bars: 1, subdivision: 2, tempo: 90,
};
const sixEight = { ...base, meter: { beats: 6, unit: 8, pulse: 3 }, subdivision: 1 };

test("a unit lasts one counted note; the tempo counts pulses", () => {
  assert.equal(unitsPerBar(base), 4);
  assert.equal(secondsPerUnit(base, 120), 0.5);
  assert.equal(unitsPerBar(sixEight), 6);
  assert.ok(Math.abs(secondsPerUnit(sixEight, 60) - 1 / 3) < 1e-9);
});

test("swing delays the off-beat to the last third of the beat", () => {
  assert.equal(swingUnit(1.5, false), 1.5);
  assert.ok(Math.abs(swingUnit(0.5, true) - 2 / 3) < 1e-9);
  assert.ok(Math.abs(swingUnit(1.5, true) - (1 + 2 / 3)) < 1e-9);
  assert.equal(swingUnit(2, true), 2);
});

test("a bar's notes carry hand, role and pitch for the current chord", () => {
  const notes = barNotes(patternById("basse-accord"), 0, C, rootPosition(C));
  assert.deepEqual(
    notes.map((n) => [n.at, n.hand, n.role, n.pitch]),
    [
      [0, "left", "root", 36],
      [1, "right", "root", 60], [1, "right", "third", 64], [1, "right", "fifth", 67],
      [2, "left", "fifth", 43],
      [3, "right", "root", 60], [3, "right", "third", 64], [3, "right", "fifth", 67],
    ],
  );
  assert.equal(notes[0].accent, "strong");
  assert.equal(notes[1].accent, "normal");
});

test("\"chord\" grows to four notes on a seventh chord", () => {
  const notes = barNotes(patternById("basse-accord"), 0, G7, rootPosition(G7));
  assert.deepEqual(notes.filter((n) => n.at === 1).map((n) => n.pitch), [67, 71, 74, 77]);
});

test("the Alberti bass rolls low, high, middle, high in the left hand only", () => {
  const notes = barNotes(patternById("alberti"), 0, C, rootPosition(C));
  assert.deepEqual(notes.map((n) => n.pitch), [48, 55, 52, 55, 48, 55, 52, 55]);
  assert.ok(notes.every((n) => n.hand === "left"));
});

test("a two-bar pattern gives each bar its own notes, counted from the bar line", () => {
  const twoBars = {
    ...base, bars: 2,
    left: [{ at: 0, dur: 1, roles: ["root"] }, { at: 5, dur: 1, roles: ["fifth"] }],
    right: [],
  };
  assert.deepEqual(barNotes(twoBars, 0, C, rootPosition(C)).map((n) => [n.at, n.pitch]), [[0, 36]]);
  assert.deepEqual(barNotes(twoBars, 1, C, rootPosition(C)).map((n) => [n.at, n.pitch]), [[1, 43]]);
  assert.deepEqual(barNotes(twoBars, 2, C, rootPosition(C)).map((n) => [n.at, n.pitch]), [[0, 36]]);
});

test("swung notes play late and keep their written position", () => {
  const swung = { ...base, swing: true, left: [{ at: 0.5, dur: 0.5, roles: ["root"] }], right: [] };
  const [note] = barNotes(swung, 0, C, rootPosition(C));
  assert.equal(note.at, 0.5);
  assert.ok(Math.abs(note.playAt - 2 / 3) < 1e-9);
  assert.ok(Math.abs(note.playDur - 1 / 3) < 1e-9);
});

test("a Strike gathers the notes both hands play at the same instant", () => {
  const strikes = strikesOf(barNotes(patternById("maqsoum"), 0, C, rootPosition(C)));
  assert.deepEqual(strikes.map((s) => s.at), [0, 0.5, 1.5, 2, 3]);
  assert.deepEqual(strikes[0].notes.map((n) => n.pitch), [36, 48]);
  assert.deepEqual(strikes[1].notes.map((n) => n.hand), ["right", "right", "right"]);
  const together = {
    ...base,
    left: [{ at: 0, dur: 1, roles: ["root"] }],
    right: [{ at: 0, dur: 1, roles: "chord" }],
  };
  const [only] = strikesOf(barNotes(together, 0, C, rootPosition(C)));
  assert.deepEqual(only.notes.map((n) => n.hand), ["left", "right", "right", "right"]);
});

test("pattern and progression loop on their common multiple", () => {
  assert.equal(loopBars({ bars: 1 }, 4), 4);
  assert.equal(loopBars({ bars: 2 }, 4), 4);
  assert.equal(loopBars({ bars: 2 }, 1), 2);
  assert.equal(loopBars({ bars: 2 }, 3), 6);
});

test("the count is spoken in French, one slot per subdivision", () => {
  assert.deepEqual(countSlots(base).map((s) => s.label), ["1", "et", "2", "et", "3", "et", "4", "et"]);
  assert.deepEqual(countSlots(sixEight).map((s) => s.label), ["1", "2", "3", "4", "5", "6"]);
  assert.deepEqual(countSlots(sixEight).filter((s) => s.onPulse).map((s) => s.at), [0, 3]);
});

test("the metronome clicks once per pulse", () => {
  assert.deepEqual(metronomeClicks(base).map((c) => c.at), [0, 1, 2, 3]);
  assert.deepEqual(metronomeClicks(sixEight), [{ at: 0, strong: true }, { at: 3, strong: false }]);
});

test("validation catches a pattern that leaves the keyboard or crosses hands", () => {
  const tooLow = { ...base, left: [{ at: 0, dur: 1, roles: ["root-"] }], right: [] };
  assert.match(validatePattern(tooLow).join("\n"), /leaves the keyboard/);
  const crossed = {
    ...base, register: { left: 2 },
    left: [{ at: 0, dur: 1, roles: ["root"] }],
    right: [{ at: 0, dur: 1, roles: "chord" }],
  };
  assert.match(validatePattern(crossed).join("\n"), /same key/);
  const outside = { ...base, left: [{ at: 4, dur: 1, roles: ["root"] }], right: [] };
  assert.match(validatePattern(outside).join("\n"), /outside the pattern/);
  const unknown = { ...base, left: [{ at: 0, dur: 1, roles: ["ninth"] }], right: [] };
  assert.match(validatePattern(unknown).join("\n"), /Unknown Chord Role/);
});

test("every registered pattern is sound", () => {
  const families = new Set(FAMILIES.map((f) => f.id));
  const ids = new Set();
  for (const pattern of PATTERNS) {
    assert.deepEqual(validatePattern(pattern), [], pattern.id);
    assert.ok(families.has(pattern.family), `${pattern.id}: unknown family`);
    assert.ok(!ids.has(pattern.id), `${pattern.id}: duplicate id`);
    if (pattern.progression !== undefined) {
      assert.ok(PROGRESSIONS.some((p) => p.id === pattern.progression), `${pattern.id}: unknown progression`);
    }
    ids.add(pattern.id);
  }
});
