import assert from "node:assert/strict";
import { test } from "node:test";
import { FAMILIES, PATTERNS, patternById } from "../src/patterns/index.js";
import { PROGRESSIONS } from "../src/progression.js";
import {
  barNotes,
  barsPerChord,
  beatHits,
  chordIndexAt,
  countSlots,
  inVariant,
  loopBars,
  metronomeClicks,
  secondsPerUnit,
  strikesOf,
  swingUnit,
  unitsPerBar,
  validatePattern,
} from "../src/schedule.js";
import { inversions, rootPosition } from "../src/theory.js";

const C = { root: 0, quality: "maj" };
const G7 = { root: 7, quality: "dom7" };
const F = { root: 5, quality: "maj" };

const base = {
  id: "fixture", name: "Fixture", family: "classique", about: "a", tip: "b",
  meter: { beats: 4, unit: 4, pulse: 1 }, bars: 1, subdivision: 2, tempo: 90,
};
const sixEight = { ...base, meter: { beats: 6, unit: 8, pulse: 3 }, subdivision: 1 };
const twoFour = { ...base, meter: { beats: 2, unit: 4, pulse: 1 } };

/** A pattern file with a single Variant made of these fields. */
function file({ bars = 1, subdivision = 2, left, right, beat, spoken, ...rest }) {
  const { bars: _bars, subdivision: _subdivision, ...meta } = base;
  return { ...meta, ...rest, variants: [{ id: "only", name: "Only", bars, subdivision, left, right, beat, spoken }] };
}

/** A registered pattern, in its first Variant or in the one named. */
const played = (id, variantId) => inVariant(patternById(id), variantId);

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
  const notes = barNotes(played("basse-accord"), 0, C, rootPosition(C));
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
  const notes = barNotes(played("basse-accord"), 0, G7, rootPosition(G7));
  assert.deepEqual(notes.filter((n) => n.at === 1).map((n) => n.pitch), [67, 71, 74, 77]);
});

test("the Alberti bass rolls low, high, middle, high in the left hand only", () => {
  const notes = barNotes(played("alberti"), 0, C, rootPosition(C));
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
  const strikes = strikesOf(barNotes(played("maqsoum"), 0, C, rootPosition(C)));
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

test("a Variant of two or four bars comes round three or six times in a twelve-bar blues", () => {
  assert.equal(loopBars({ bars: 1 }, 12), 12);
  assert.equal(loopBars({ bars: 2 }, 12), 12);
  assert.equal(loopBars({ bars: 4 }, 12), 12);
  assert.deepEqual([0, 1, 11, 12].map((bar) => chordIndexAt(base, bar, 12)), [0, 1, 11, 0]);
});

test("the boogie bass rolls in broken octaves and leaves the right hand free", () => {
  const C7 = { root: 0, quality: "dom7" };
  const F7 = { root: 5, quality: "dom7" };
  const boogie = played("boogie-woogie", "orne");
  assert.equal(boogie.swing, true);
  const up = barNotes(boogie, 0, C7, rootPosition(C7));
  assert.deepEqual(up.map((n) => n.pitch), [36, 48, 40, 52, 43, 55, 45, 57]);
  assert.ok(up.every((n) => n.hand === "left"));
  const down = barNotes(boogie, 1, C7, rootPosition(C7), { chord: F7, position: rootPosition(F7) });
  assert.deepEqual(down.map((n) => n.pitch), [36, 48, 46, 58, 45, 57, 43, 40], "down from the seventh, then a semitone under F");
  assert.equal(down.at(-1).role, "approach");
});

test("the stride left hand leaps from a tenth in the bass to the chord, an octave up", () => {
  const Am7 = { root: 9, quality: "min7" };
  const notes = barNotes(played("stride", "rempli"), 0, Am7, rootPosition(Am7));
  assert.deepEqual(strikesOf(notes).map((s) => s.notes.map((n) => n.pitch)), [
    [45, 60], [57, 60, 64, 67], [52], [57, 60, 64, 67],
  ]);
  assert.ok(notes.every((n) => n.hand === "left"));
});

test("the walking bass reaches every next root by a semitone", () => {
  const anatole = [{ root: 0, quality: "maj7" }, { root: 9, quality: "min7" }, { root: 2, quality: "min7" }, { root: 7, quality: "dom7" }];
  const walking = played("walking-bass", "orne");
  assert.equal(loopBars(walking, anatole.length), 4);
  for (let bar = 0; bar < 4; bar++) {
    const chord = anatole[bar];
    const next = anatole[(bar + 1) % 4];
    const left = barNotes(walking, bar, chord, rootPosition(chord), { chord: next, position: rootPosition(next) })
      .filter((n) => n.hand === "left");
    assert.equal(left.at(-1).role, "approach");
    assert.equal(Math.abs(left.at(-1).pitch - (36 + next.root)), 1, `bar ${bar + 1}`);
  }
});

test("the montuno and its tumbao reach the next chord before the bar line", () => {
  const G = { root: 7, quality: "maj" };
  const montuno = played("montuno", "rempli");
  assert.equal(montuno.bars, 2);
  const notes = barNotes(montuno, 0, C, rootPosition(C), { chord: F, position: rootPosition(F) });
  const early = notes.filter((n) => n.anticipated);
  assert.deepEqual(early.map((n) => [n.hand, n.at, n.name.fr]), [["left", 3, "Fa"], ["right", 3.5, "Fa"]]);
  const left = notes.filter((n) => n.hand === "left");
  assert.deepEqual(left.map((n) => [n.at, n.pitch]), [[1.5, 43], [3, 41]], "no bass on the first beat");
  // The second bar never touches a beat with the right hand.
  const second = barNotes(montuno, 1, F, rootPosition(F), { chord: G, position: rootPosition(G) });
  assert.ok(second.filter((n) => n.hand === "right").every((n) => n.at % 1 === 0.5));
});

test("the reggae skank never falls on a beat, and the bossa follows its two-bar clave", () => {
  for (const variant of ["squelette", "rempli", "orne"]) {
    const right = played("reggae", variant).right;
    assert.ok(right.every((event) => event.at % 1 >= 0.5), variant);
  }
  const bossa = played("bossa-nova", "squelette");
  assert.deepEqual(bossa.right.map((event) => event.at), [0, 1.5, 3, 5, 6.5]);
  assert.deepEqual(beatHits(bossa, 1).filter((hit) => hit.drum === "rim").map((hit) => hit.at), [1, 2.5]);
});

test("under a pattern in 2/4 each chord lasts two bars", () => {
  assert.equal(barsPerChord(base), 1);
  assert.equal(barsPerChord(sixEight), 1);
  assert.equal(barsPerChord(twoFour), 2);
  assert.deepEqual([0, 1, 2, 3, 4].map((bar) => chordIndexAt(base, bar, 4)), [0, 1, 2, 3, 0]);
  assert.deepEqual([0, 1, 2, 3, 7, 8].map((bar) => chordIndexAt(twoFour, bar, 4)), [0, 0, 1, 1, 3, 0]);
  assert.equal(loopBars({ ...twoFour, bars: 1 }, 4), 8);
  assert.equal(loopBars({ ...twoFour, bars: 2 }, 4), 8);
  assert.equal(loopBars({ ...twoFour, bars: 4 }, 1), 4);
});

test("a pattern is played in one of its Variants, the first one by default", () => {
  const pattern = file({ left: [{ at: 0, dur: 1, roles: ["root"] }], right: [] });
  pattern.variants.push({ id: "busy", name: "Busy", bars: 2, subdivision: 4, left: [], right: [{ at: 4, dur: 1, roles: "chord" }] });
  const first = inVariant(pattern, undefined);
  assert.deepEqual(first.variant, { id: "only", name: "Only" });
  assert.equal(first.bars, 1);
  assert.equal(inVariant(pattern, "gone").variant.id, "only");
  const busy = inVariant(pattern, "busy");
  assert.deepEqual([busy.id, busy.name, busy.tempo, busy.bars, busy.subdivision], ["fixture", "Fixture", 90, 2, 4]);
  assert.equal(busy.variants.length, 2);
  assert.deepEqual(barNotes(busy, 1, C, rootPosition(C)).map((n) => n.at), [0, 0, 0]);
});

test("the Backing Beat runs over every bar of the Variant, with its accents", () => {
  const twoBars = { ...base, bars: 2, beat: { dum: [{ at: 0, accent: "strong" }, 6], tak: [1.5, { at: 4.25, accent: "light" }] } };
  assert.deepEqual(beatHits(twoBars, 0), [
    { at: 0, playAt: 0, drum: "dum", accent: "strong" },
    { at: 1.5, playAt: 1.5, drum: "tak", accent: "normal" },
  ]);
  assert.deepEqual(beatHits(twoBars, 1), [
    { at: 0.25, playAt: 0.25, drum: "tak", accent: "light" },
    { at: 2, playAt: 2, drum: "dum", accent: "normal" },
  ]);
  assert.deepEqual(beatHits(twoBars, 2), beatHits(twoBars, 0));
  assert.deepEqual(beatHits(base, 0), []);
});

test("under a swung pattern the Backing Beat swings with the hands", () => {
  const swung = { ...base, swing: true, beat: { hat: [0, 0.5, 1], ride: [1.5] } };
  const hits = beatHits(swung, 0);
  assert.deepEqual(hits.map((h) => h.at), [0, 0.5, 1, 1.5]);
  assert.ok(Math.abs(hits[1].playAt - 2 / 3) < 1e-9);
  assert.ok(Math.abs(hits[3].playAt - (1 + 2 / 3)) < 1e-9);
});

test("an Anticipation already plays the chord of the next bar", () => {
  const pushed = {
    ...base,
    left: [{ at: 0, dur: 1, roles: ["root"] }, { at: 3.5, dur: 1, roles: ["root"], anticipation: true }],
    right: [{ at: 0, dur: 1, roles: ["chord"] }, { at: 3.5, dur: 1.5, roles: ["chord"], anticipation: true }],
  };
  const next = { chord: F, position: inversions(F)[2] };
  const notes = barNotes(pushed, 0, C, rootPosition(C), next);
  assert.deepEqual(notes.filter((n) => n.at === 0).map((n) => n.pitch), [36, 60, 64, 67]);
  const early = notes.filter((n) => n.at === 3.5);
  assert.deepEqual(early.map((n) => n.pitch), [41, 60, 65, 69], "F in the position the right hand will take");
  assert.ok(early.every((n) => n.anticipated));
  assert.deepEqual(early.map((n) => n.name.fr), ["Fa", "Do", "Fa", "La"]);
  assert.ok(notes.filter((n) => n.at === 0).every((n) => !n.anticipated));
  // Without a next chord the bar is taken to repeat itself.
  assert.deepEqual(barNotes(pushed, 0, C, rootPosition(C)).filter((n) => n.at === 3.5).map((n) => n.pitch), [36, 60, 64, 67]);
});

test("an Approach Note leads to the next root by a semitone", () => {
  const walking = (approach, register = 0) => ({
    ...base, register: { left: register },
    left: [{ at: 0, dur: 1, roles: ["root"] }, { at: 3, dur: 1, approach }],
    right: [],
  });
  const last = (pattern, next) => barNotes(pattern, 0, C, rootPosition(C), next && { chord: next, position: rootPosition(next) }).at(-1);
  const below = last(walking("below"), F);
  assert.deepEqual([below.pitch, below.role, below.name.fr, below.hand], [40, "approach", "Mi", "left"]);
  assert.deepEqual([last(walking("above"), F).pitch, last(walking("above"), F).name.fr], [42, "Sol♭"]);
  assert.equal(last(walking("below"), G7).name.fr, "Fa♯", "a note that leads up is a sharp");
  // Under a single chord it leads back to the same root.
  assert.equal(last(walking("below", 1)).pitch, 47);
  // The note under the lowest C is off the keyboard: the approach comes from above.
  assert.deepEqual([last(walking("below")).pitch, last(walking("below")).name.fr], [37, "Ré♭"]);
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
  const sound = file({ left: [{ at: 0, dur: 1, roles: ["root"] }], right: [] });
  assert.deepEqual(validatePattern(sound), []);
  const tooLow = file({ left: [{ at: 0, dur: 1, roles: ["root-"] }], right: [] });
  assert.match(validatePattern(tooLow).join("\n"), /only: left root- leaves the keyboard/);
  const crossed = file({
    register: { left: 2 },
    left: [{ at: 0, dur: 1, roles: ["root"] }],
    right: [{ at: 0, dur: 1, roles: "chord" }],
  });
  assert.match(validatePattern(crossed).join("\n"), /same key/);
  const outside = file({ left: [{ at: 4, dur: 1, roles: ["root"] }], right: [] });
  assert.match(validatePattern(outside).join("\n"), /outside the pattern/);
  const unknown = file({ left: [{ at: 0, dur: 1, roles: ["eleventh"] }], right: [] });
  assert.match(validatePattern(unknown).join("\n"), /Unknown Chord Role/);
});

test("validation follows a Variant that looks ahead onto every next chord", () => {
  const left = [{ at: 0, dur: 1, roles: ["root"] }];
  const approach = file({ left: [...left, { at: 3, dur: 1, approach: "below" }], right: [] });
  assert.deepEqual(validatePattern(approach), []);
  assert.match(validatePattern(file({ left: [...left, { at: 3, dur: 1, approach: "sideways" }], right: [] })).join("\n"), /unknown approach sideways/);
  assert.match(validatePattern(file({ left, right: [{ at: 3, dur: 1, approach: "below" }] })).join("\n"), /not in the left hand/);
  // An octave doubling that only leaves the keyboard on some of the next chords.
  const pushed = file({ left, right: [{ at: 3.5, dur: 1, roles: ["chord", "octave"], anticipation: true }] });
  assert.match(validatePattern(pushed).join("\n"), /right octave leaves the keyboard/);
  const sound = file({ left, right: [{ at: 3.5, dur: 1, roles: ["chord", "ninth"], anticipation: true }] });
  assert.deepEqual(validatePattern(sound), []);
});

test("validation refuses bars written longer or shorter than the meter", () => {
  const short = file({ left: [{ at: 0, dur: 1, roles: ["root"] }], right: [] });
  short.variants[0].barLength = 3;
  assert.match(validatePattern(short).join("\n"), /written 3 units long, the meter counts 4/);
});

test("validation checks every Variant, its Backing Beat and its spoken strokes", () => {
  const left = [{ at: 0, dur: 1, roles: ["root"] }];
  assert.match(validatePattern({ ...file({ left }), variants: [] }).join("\n"), /at least one Variant/);
  const twice = file({ left, right: [] });
  twice.variants.push({ ...twice.variants[0] });
  assert.match(validatePattern(twice).join("\n"), /duplicate Variant only/);
  const second = file({ left, right: [] });
  second.variants.push({ id: "empty", name: "Empty", bars: 1, left: [], right: [] });
  assert.match(validatePattern(second).join("\n"), /empty: no notes in either hand/);
  const lateBeat = file({ left, right: [], beat: { dum: [4] } });
  assert.match(validatePattern(lateBeat).join("\n"), /dum at 4 is outside the pattern/);
  const twoBarBeat = file({ bars: 2, left, right: [], beat: { dum: [4, { at: 6, accent: "light" }] } });
  assert.deepEqual(validatePattern(twoBarBeat), []);
  const shortSpoken = file({ bars: 2, left, right: [], spoken: ["Dum", "", "", "", "", "", "", ""] });
  assert.match(validatePattern(shortSpoken).join("\n"), /spoken needs 16 entries/);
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
