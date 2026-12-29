import assert from "node:assert/strict";
import { test } from "node:test";
import { PROGRESSIONS, chordsFor, keyLabel, keyUsesFlats, progressionById } from "../src/progression.js";

const names = (chords) => chords.map((c) => c.label.en);

test("I – V – vi – IV in C and in F", () => {
  const pop = progressionById("pop");
  assert.deepEqual(names(chordsFor(pop, 0)), ["C", "G", "Am", "F"]);
  assert.deepEqual(names(chordsFor(pop, 5)), ["F", "C", "Dm", "B♭"]);
  assert.deepEqual(chordsFor(pop, 5).map((c) => c.label.fr), ["Fa", "Do", "Ré m", "Si♭"]);
});

test("ii – V – I uses sevenths and holds the I for two bars", () => {
  assert.deepEqual(names(chordsFor(progressionById("ii-v-i"), 0)), ["Dm7", "G7", "Cmaj7", "Cmaj7"]);
});

test("i – VII – VI – V is a minor progression", () => {
  const andalouse = progressionById("andalouse");
  assert.equal(andalouse.mode, "minor");
  assert.deepEqual(names(chordsFor(andalouse, 9)), ["Am", "G", "F", "E"]);
  assert.deepEqual(names(chordsFor(andalouse, 2)), ["Dm", "C", "B♭", "A"]);
});

test("i – VII – i – VII goes back and forth between two chords", () => {
  assert.deepEqual(names(chordsFor(progressionById("i-vii"), 9)), ["Am", "G", "Am", "G"]);
});

test("a progression loops over four bars, or stays on a single chord; the blues takes twelve", () => {
  for (const progression of PROGRESSIONS) {
    const bars = progression.id === "blues" ? 12 : [1, 4];
    assert.ok([bars].flat().includes(chordsFor(progression, 0).length), progression.id);
  }
});

test("the twelve-bar blues is made of three seventh chords", () => {
  const blues = chordsFor(progressionById("blues"), 0);
  assert.deepEqual(names(blues), ["C7", "F7", "C7", "C7", "F7", "F7", "C7", "C7", "G7", "F7", "C7", "G7"]);
  assert.deepEqual(blues.map((c) => c.roman).slice(8), ["V7", "IV7", "I7", "V7"]);
  assert.deepEqual(names(chordsFor(progressionById("blues"), 5)).slice(0, 2), ["F7", "B♭7"]);
});

test("the classical cadence carries its seventh on the fifth degree", () => {
  assert.deepEqual(names(chordsFor(progressionById("cadence"), 0)), ["C", "F", "G7", "C"]);
});

test("the anatole turns round the key in seventh chords", () => {
  assert.deepEqual(names(chordsFor(progressionById("anatole"), 0)), ["Cmaj7", "Am7", "Dm7", "G7"]);
  assert.deepEqual(names(chordsFor(progressionById("anatole"), 10)), ["B♭maj7", "Gm7", "Cm7", "F7"]);
});

test("I – IV – V – IV goes up to the fifth degree and back", () => {
  assert.deepEqual(names(chordsFor(progressionById("i-iv-v-iv"), 0)), ["C", "F", "G", "F"]);
});

test("a single chord is the tonic chord of its mode", () => {
  assert.deepEqual(names(chordsFor(progressionById("un-accord-majeur"), 7)), ["G"]);
  assert.deepEqual(names(chordsFor(progressionById("un-accord-mineur"), 9)), ["Am"]);
});

test("keys are spelled with flats or sharps, minor keys like their relative major", () => {
  assert.equal(keyUsesFlats(5, "major"), true);
  assert.equal(keyUsesFlats(7, "major"), false);
  assert.equal(keyUsesFlats(6, "major"), false);
  assert.equal(keyUsesFlats(2, "minor"), true);
  assert.equal(keyUsesFlats(9, "minor"), false);
  assert.deepEqual(keyLabel(10, "major"), { fr: "Si♭ majeur", en: "B♭ major", short: "B♭" });
  assert.deepEqual(keyLabel(9, "minor"), { fr: "La mineur", en: "A minor", short: "Am" });
});

test("Hijaz: a major tonic chord, the major chord a semitone above, the minor chord a tone below", () => {
  const hijaz = progressionById("hijaz");
  assert.deepEqual(names(chordsFor(hijaz, 2)), ["D", "E♭", "D", "Cm"]);
  assert.deepEqual(chordsFor(hijaz, 2).map((c) => c.label.fr), ["Ré", "Mi♭", "Ré", "Do m"]);
  assert.deepEqual(names(chordsFor(hijaz, 9)), ["A", "B♭", "A", "Gm"]);
  assert.deepEqual(names(chordsFor(hijaz, 6)), ["F♯", "G", "F♯", "Em"]);
  assert.deepEqual(keyLabel(2, "hijaz"), { fr: "Ré hijaz", en: "D Hijaz", short: "D" });
});

test("Kurd: a minor tonic chord, the major chord a semitone above, the minor chord a tone below", () => {
  const kurd = progressionById("kurd");
  assert.deepEqual(names(chordsFor(kurd, 2)), ["Dm", "E♭", "Cm", "Dm"]);
  assert.deepEqual(chordsFor(kurd, 2).map((c) => c.label.fr), ["Ré m", "Mi♭", "Do m", "Ré m"]);
  assert.deepEqual(names(chordsFor(kurd, 4)), ["Em", "F", "Dm", "Em"]);
  assert.deepEqual(names(chordsFor(kurd, 6)), ["F♯m", "G", "Em", "F♯m"]);
  assert.deepEqual(keyLabel(2, "kurd"), { fr: "Ré kurd", en: "D Kurd", short: "Dm" });
});

test("Hijaz and Kurd each have a second progression", () => {
  assert.deepEqual(names(chordsFor(progressionById("hijaz-iv"), 2)), ["D", "Gm", "Cm", "D"]);
  assert.equal(progressionById("hijaz-iv").mode, "hijaz");
  assert.deepEqual(names(chordsFor(progressionById("kurd-descente"), 2)), ["Dm", "Cm", "B♭", "E♭"]);
  assert.equal(progressionById("kurd-descente").mode, "kurd");
});

test("Nahawand: a minor tonic chord, a minor chord on the fourth degree, a major one on the fifth", () => {
  const nahawand = progressionById("nahawand");
  assert.deepEqual(names(chordsFor(nahawand, 2)), ["Dm", "Gm", "A", "Dm"]);
  assert.deepEqual(names(chordsFor(nahawand, 0)), ["Cm", "Fm", "G", "Cm"]);
  assert.deepEqual(names(chordsFor(nahawand, 4)), ["Em", "Am", "B", "Em"]);
  assert.equal(keyUsesFlats(2, "nahawand"), true);
  assert.deepEqual(keyLabel(2, "nahawand"), { fr: "Ré nahawand", en: "D Nahawand", short: "Dm" });
});
