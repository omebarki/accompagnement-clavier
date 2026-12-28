import assert from "node:assert/strict";
import { test } from "node:test";
import {
  chordLabel,
  expandRoles,
  inversions,
  leftHandPitch,
  movement,
  noteName,
  parseRole,
  rightHandPitch,
  rightHandPositions,
  roleInterval,
  rootPosition,
} from "../src/theory.js";

const C = { root: 0, quality: "maj" };
const G = { root: 7, quality: "maj" };
const Am = { root: 9, quality: "min" };
const F = { root: 5, quality: "maj" };

test("notes are named in French and English, with sharps or flats", () => {
  assert.deepEqual(noteName(60), { fr: "Do", en: "C" });
  assert.deepEqual(noteName(70, false), { fr: "La♯", en: "A♯" });
  assert.deepEqual(noteName(70, true), { fr: "Si♭", en: "B♭" });
});

test("chords are labelled in both notations", () => {
  assert.deepEqual(chordLabel({ root: 9, quality: "min7" }), { fr: "La m7", en: "Am7" });
  assert.deepEqual(chordLabel(C), { fr: "Do", en: "C" });
  assert.deepEqual(chordLabel({ root: 10, quality: "dom7" }, true), { fr: "Si♭ 7", en: "B♭7" });
});

test("a Chord Role follows the quality of the chord", () => {
  assert.equal(roleInterval("third", "maj"), 4);
  assert.equal(roleInterval("third", "min7"), 3);
  assert.equal(roleInterval("seventh", "maj7"), 11);
  assert.equal(roleInterval("seventh", "maj"), 10, "a triad borrows the minor seventh");
  assert.equal(roleInterval("sixth", "min"), 9);
});

test("roles can be moved by octaves, and unknown roles are refused", () => {
  assert.deepEqual(parseRole("fifth"), { name: "fifth", shift: 0 });
  assert.deepEqual(parseRole("third+"), { name: "third", shift: 1 });
  assert.deepEqual(parseRole("root--"), { name: "root", shift: -2 });
  assert.throws(() => parseRole("ninth"), /Unknown Chord Role/);
});

test("\"chord\" stands for every tone of the current chord", () => {
  assert.deepEqual(expandRoles("chord", "min"), ["root", "third", "fifth"]);
  assert.deepEqual(expandRoles("chord", "dom7"), ["root", "third", "fifth", "seventh"]);
  assert.deepEqual(expandRoles(["root", "octave"], "maj"), ["root", "octave"]);
});

test("the left hand is anchored on the root from C2", () => {
  assert.equal(leftHandPitch(C, "root"), 36);
  assert.equal(leftHandPitch({ root: 11, quality: "maj" }, "root"), 47);
  assert.equal(leftHandPitch(C, "fifth"), 43);
  assert.equal(leftHandPitch(Am, "third"), 48);
  assert.equal(leftHandPitch(C, "octave"), 48);
  assert.equal(leftHandPitch(C, "root", 1), 48, "register moves the hand by octaves");
});

test("root position starts on the root at or above middle C", () => {
  assert.deepEqual(rootPosition(C), { root: 60, third: 64, fifth: 67 });
  assert.deepEqual(rootPosition({ root: 2, quality: "min7" }), { root: 62, third: 65, fifth: 69, seventh: 72 });
});

test("every inversion keeps the chord tones, ascending from the middle C octave", () => {
  const positions = inversions({ root: 7, quality: "dom7" });
  assert.equal(positions.length, 4);
  for (const position of positions) {
    const pitches = Object.values(position).sort((a, b) => a - b);
    assert.ok(pitches[0] >= 60 && pitches[0] <= 71);
    assert.ok(pitches.at(-1) - pitches[0] < 12, "the hand spans less than an octave");
    assert.deepEqual([...new Set(pitches.map((p) => p % 12))].sort((a, b) => a - b), [2, 5, 7, 11]);
  }
});

test("Close Inversions keeps the right hand nearly still", () => {
  const chords = [C, G, Am, F];
  const close = rightHandPositions(chords, true);
  assert.deepEqual(close, [
    { third: 64, fifth: 67, root: 72 },
    { fifth: 62, root: 67, third: 71 },
    { fifth: 64, root: 69, third: 72 },
    { root: 65, third: 69, fifth: 72 },
  ]);
  const travel = (positions) => positions.slice(1).reduce((sum, p, i) => sum + movement(positions[i], p), 0);
  assert.ok(travel(close) < travel(rightHandPositions(chords, false)));
});

test("without Close Inversions the right hand stays in root position", () => {
  assert.deepEqual(rightHandPositions([C, F]), [rootPosition(C), rootPosition(F)]);
});

test("the right hand finds a role wherever the position puts it", () => {
  const firstInversion = inversions(C)[1];
  assert.equal(rightHandPitch(C, firstInversion, "root"), 72);
  assert.equal(rightHandPitch(C, firstInversion, "third"), 64);
  assert.equal(rightHandPitch(C, rootPosition(C), "octave"), 72);
  assert.equal(rightHandPitch(C, rootPosition(C), "seventh"), 70);
});

test("a chord tone on a black key takes the accidental the chord calls for", async () => {
  const { toneName } = await import("../src/theory.js");
  const A = { root: 9, quality: "maj", flats: true }; // V of D minor, a flat key
  assert.deepEqual(toneName(A, "third"), { fr: "Do♯", en: "C♯" });
  assert.deepEqual(toneName({ root: 0, quality: "dom7" }, "seventh"), { fr: "Si♭", en: "B♭" });
  assert.deepEqual(toneName(C, "seventh"), { fr: "Si♭", en: "B♭" }, "the borrowed seventh is a flat");
  assert.deepEqual(toneName({ root: 10, quality: "min", flats: true }, "third"), { fr: "Ré♭", en: "D♭" });
  assert.deepEqual(toneName({ root: 6, quality: "maj", flats: false }, "third+"), { fr: "La♯", en: "A♯" });
  assert.deepEqual(toneName({ root: 10, quality: "maj", flats: true }, "root"), { fr: "Si♭", en: "B♭" });
  assert.deepEqual(toneName(C, "fifth"), { fr: "Sol", en: "G" });
});
