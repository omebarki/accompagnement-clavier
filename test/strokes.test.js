import assert from "node:assert/strict";
import { test } from "node:test";
import { PATTERNS, patternById } from "../src/patterns/index.js";
import { strokeVariant } from "../src/patterns/strokes.js";
import { barNotes, beatHits, inVariant, strikesOf } from "../src/schedule.js";
import { rootPosition } from "../src/theory.js";

const C = { root: 0, quality: "maj" };
const DUM_TAK = ["maqsoum", "baladi", "saidi", "wahda", "malfouf", "ayoub", "masmoudi-kabir"];

test("a dum is root + octave in the left hand, a tak the chord in the right", () => {
  const variant = strokeVariant({ id: "v", name: "V", bars: ["D-T---T-D---T---"] });
  assert.equal(variant.bars, 1);
  assert.deepEqual(variant.left, [
    { at: 0, dur: 0.5, roles: ["root", "octave"], accent: "strong" },
    { at: 2, dur: 0.5, roles: ["root", "octave"], accent: "normal" },
  ]);
  assert.deepEqual(variant.right.map((e) => [e.at, e.roles, e.accent]), [
    [0.5, "chord", "normal"], [1.5, "chord", "normal"], [3, "chord", "normal"],
  ]);
});

test("a skeleton on the eighths is counted in eighths, a filled bar in sixteenths", () => {
  const skeleton = strokeVariant({ id: "v", name: "V", bars: ["D-T---T-D---T---"] });
  assert.equal(skeleton.subdivision, 2);
  assert.deepEqual(skeleton.spoken, ["Dum", "Tak", "", "Tak", "Dum", "", "Tak", ""]);
  const filled = strokeVariant({ id: "v", name: "V", bars: ["D--kD-S-"] });
  assert.equal(filled.subdivision, 4);
  assert.deepEqual(filled.spoken, ["Dum", "", "", "ka", "Dum", "", "Slap", ""]);
});

test("a ka is a light tak, a slap an accented one", () => {
  const { right } = strokeVariant({ id: "v", name: "V", bars: ["D-tkS-T-"] });
  assert.deepEqual(right.map((e) => [e.at, e.accent]), [[0.5, "light"], [0.75, "light"], [1, "strong"], [1.5, "normal"]]);
  assert.ok(right.every((e) => e.roles === "chord"));
  // Repeated chords are let go before the next one.
  assert.ok(right[0].dur < 0.25);
});

test("with a moving bass, only the dum of the first beat keeps the root", () => {
  const { left } = strokeVariant({ id: "v", name: "V", bars: ["D-T-D-T-", "DDD-T---"], movingBass: true });
  assert.deepEqual(left.map((e) => [e.at, e.roles.join("+"), e.accent]), [
    [0, "root+octave", "strong"], [1, "fifth", "normal"],
    [2, "root+octave", "strong"], [2.25, "fifth", "normal"], [2.5, "fifth", "normal"],
  ]);
  assert.equal(left[2].dur, 0.25);
});

test("the Backing Beat sounds the very strokes of the Variant", () => {
  const { beat } = strokeVariant({ id: "v", name: "V", bars: ["D-tkS-T-", "D---D-T-"] });
  assert.deepEqual(beat.dum, [{ at: 0, accent: "strong" }, { at: 2, accent: "strong" }, 3]);
  assert.deepEqual(beat.tak, [
    { at: 0.5, accent: "light" }, { at: 0.75, accent: "light" }, { at: 1, accent: "strong" }, 1.5, 3.5,
  ]);
});

test("a stroke that does not exist, or bars of unequal length, are refused", () => {
  assert.throws(() => strokeVariant({ id: "v", name: "V", bars: ["D-X-"] }), /unknown stroke "X"/);
  assert.throws(() => strokeVariant({ id: "v", name: "V", bars: ["D-T-", "D-T-T-T-"] }), /unequal length/);
});

test("each dum/tak pattern has a skeleton, a filled and an ornate Variant", () => {
  for (const id of DUM_TAK) {
    const pattern = patternById(id);
    assert.equal(pattern.id, id);
    assert.deepEqual(pattern.variants.map((v) => v.name), ["Squelette", "Rempli", "Orné"], id);
    const [skeleton, filled, ornate] = pattern.variants;
    const count = (variant) => (variant.left.length + variant.right.length) / variant.bars;
    assert.ok(count(skeleton) < count(filled), `${id}: the filled Variant adds strokes`);
    assert.ok(count(skeleton) < count(ornate), `${id}: the ornate Variant adds strokes`);
    assert.equal(ornate.bars, 2, `${id}: the ornate Variant chains two bars`);
    // With a single dum per bar, on the first beat, the bass has nowhere to go.
    const moves = !["wahda", "malfouf"].includes(id);
    assert.equal(ornate.left.some((e) => e.roles.includes("fifth")), moves, `${id}: the ornate bass moves`);
    assert.ok([skeleton, filled].every((v) => v.left.every((e) => !e.roles.includes("fifth"))), id);
  }
});

test("in every dum/tak Variant the drum strikes exactly when the hands do", () => {
  for (const id of DUM_TAK) {
    for (const { id: variantId } of patternById(id).variants) {
      const pattern = inVariant(patternById(id), variantId);
      for (let bar = 0; bar < pattern.bars; bar++) {
        const hands = strikesOf(barNotes(pattern, bar, C, rootPosition(C))).map((s) => s.at);
        assert.deepEqual(beatHits(pattern, bar).map((h) => h.at), hands, `${id}/${variantId} bar ${bar}`);
      }
    }
  }
});

test("the skeletons are the ones the reference sources give", () => {
  const strokes = (id) => {
    const pattern = inVariant(patternById(id), "squelette");
    const perBar = pattern.meter.beats * 4;
    const line = Array(perBar * pattern.bars).fill("-");
    for (const e of pattern.left) line[e.at * 4] = "D";
    for (const e of pattern.right) line[e.at * 4] = "T";
    return line.join("");
  };
  assert.equal(strokes("maqsoum"), "D-T---T-D---T---");
  assert.equal(strokes("baladi"), "D-D---T-D---T---");
  assert.equal(strokes("saidi"), "D-T---D-D---T---");
  assert.equal(strokes("wahda"), "D-----T-----T---");
  assert.equal(strokes("malfouf"), "D--T--T-");
  assert.equal(strokes("ayoub"), "D---D-T-");
  assert.equal(strokes("masmoudi-kabir"), "D---D-------T---D-------T---T---");
});

test("only the dum/tak patterns carry spoken strokes", () => {
  for (const pattern of PATTERNS) {
    const spoken = pattern.variants.every((v) => Array.isArray(v.spoken));
    assert.equal(spoken, DUM_TAK.includes(pattern.id), pattern.id);
  }
});
