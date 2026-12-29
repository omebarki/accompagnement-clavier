import assert from "node:assert/strict";
import { test } from "node:test";
import { PATTERNS } from "../src/patterns/index.js";
import { figure } from "../src/patterns/figure.js";
import { beatHits, inVariant } from "../src/schedule.js";

const DUM_TAK_FAMILY = "maghreb";
const near = (a, b) => Math.abs(a - b) < 1e-9;

test("a figure is written one word per slot, one string per bar", () => {
  const variant = figure({
    id: "v", name: "V", subdivision: 2,
    left: ["root! . . . fifth . . ."],
    right: [". . chord . . . (chord) ."],
  });
  assert.deepEqual([variant.bars, variant.subdivision, variant.barLength], [1, 2, 4]);
  assert.deepEqual(variant.left.map((e) => [e.at, e.roles, e.accent]), [[0, ["root"], "strong"], [2, ["fifth"], "normal"]]);
  assert.deepEqual(variant.right.map((e) => [e.at, e.roles, e.accent]), [[1, ["chord"], "normal"], [3, ["chord"], "light"]]);
});

test("a note lasts until its hand strikes again, a little less so a repeated key is heard", () => {
  const { left, right } = figure({
    id: "v", name: "V", subdivision: 2,
    left: ["root . fifth . . . . ."],
    right: ["chord:8 . . . . . . ."],
  });
  assert.ok(near(left[0].dur, 0.9));
  assert.ok(near(left[1].dur, 2.7), "round the end of the Variant, back to the first note");
  assert.equal(right[0].dur, 4, "a written length is taken as it is");
});

test("a cap holds the notes of one hand short", () => {
  const { left, right } = figure({
    id: "v", name: "V", subdivision: 2, cap: { right: 1 },
    left: ["root . . . . . . ."],
    right: [". . chord . . . chord ."],
  });
  assert.ok(near(right[0].dur, 0.45));
  assert.ok(near(left[0].dur, 3.6));
});

test("roles struck together, whole chords and colours share a word", () => {
  const { left, right } = figure({
    id: "v", name: "V", subdivision: 1,
    left: ["root/octave chord+ . ."],
    right: ["chord/ninth root/fourth/fifth . ."],
  });
  assert.deepEqual(left.map((e) => e.roles), [["root", "octave"], ["chord+"]]);
  assert.deepEqual(right.map((e) => e.roles), [["chord", "ninth"], ["root", "fourth", "fifth"]]);
});

test("> writes an Anticipation, below and above an Approach Note", () => {
  const { left, right } = figure({
    id: "v", name: "V", subdivision: 2,
    left: ["root . . . fifth . above below"],
    right: ["chord . . . . . . >(chord)"],
  });
  assert.deepEqual(left.slice(2).map((e) => [e.at, e.approach, e.roles]), [[3, "above", undefined], [3.5, "below", undefined]]);
  assert.deepEqual([right[1].at, right[1].anticipation, right[1].accent], [3.5, true, "light"]);
  assert.equal(right[0].anticipation, undefined);
});

test("a Variant of several bars keeps counting from its first bar line", () => {
  const variant = figure({
    id: "v", name: "V", subdivision: 1,
    left: ["root . .", "fifth . below"],
    right: [". chord chord", ". chord ."],
  });
  assert.deepEqual([variant.bars, variant.barLength], [2, 3]);
  assert.deepEqual(variant.left.map((e) => e.at), [0, 3, 5]);
  assert.deepEqual(variant.right.map((e) => e.at), [1, 2, 4]);
});

test("the Backing Beat is written once and repeated under every bar", () => {
  const beat = { kick: [0, 2], snare: [{ at: 3, accent: "light" }] };
  const twoBars = figure({ id: "v", name: "V", subdivision: 1, left: ["root . . .", "root . . ."], beat });
  assert.deepEqual(twoBars.beat, { kick: [0, 2, 4, 6], snare: [{ at: 3, accent: "light" }, { at: 7, accent: "light" }] });
  const clave = figure({ id: "v", name: "V", subdivision: 1, left: ["root . . .", "root . . ."], beat: { rim: [0, 5] }, beatBars: 2 });
  assert.deepEqual(clave.beat, { rim: [0, 5] });
  assert.throws(
    () => figure({ id: "v", name: "V", subdivision: 1, left: ["root . . ."], beat: { rim: [0, 5] }, beatBars: 2 }),
    /cannot hold a Backing Beat of 2/,
  );
});

test("a hand left out stays free, and a Variant may say it is not pedalled", () => {
  const variant = figure({ id: "v", name: "V", subdivision: 1, left: ["root . . ."], pedal: false, tip: "x" });
  assert.deepEqual(variant.right, []);
  assert.equal(variant.pedal, false);
  assert.equal(variant.tip, "x");
  assert.equal("pedal" in figure({ id: "v", name: "V", left: ["root . . ."] }), false);
});

test("words that cannot be read, and bars of unequal length, are refused", () => {
  const write = (left, right = []) => () => figure({ id: "v", name: "V", left, right });
  assert.throws(write(["root (fifth . ."]), /cannot read "\(fifth"/);
  assert.throws(write(["root (fifth)! . ."]), /cannot read/);
  assert.throws(write(["root >below . ."]), /an Approach Note stands alone/);
  assert.throws(write(["root below/fifth . ."]), /an Approach Note stands alone/);
  assert.throws(write(["root . . .", "root . ."]), /bar 2 has 3 slots, not 4/);
  assert.throws(write(["root . . ."], [". chord . .", ". chord . ."]), /unequal numbers of bars/);
  assert.throws(write([]), /no hand is written/);
});

test("outside the Maghreb family the Backing Beat is the same under every Variant", () => {
  for (const pattern of PATTERNS.filter((p) => p.family !== DUM_TAK_FAMILY)) {
    const firstBar = pattern.variants.map((variant) => beatHits(inVariant(pattern, variant.id), 0));
    assert.ok(firstBar[0].length > 0, `${pattern.id}: no Backing Beat`);
    for (const hits of firstBar) assert.deepEqual(hits, firstBar[0], pattern.id);
  }
});
