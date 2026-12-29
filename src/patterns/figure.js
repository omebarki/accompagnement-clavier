// Figure notation → a Variant. Pure: no browser API.
//
// Each hand is written one string per bar, one word per slot, the slots evenly
// spaced (`subdivision` of them per counted note):
//
//   .                nothing new: what was played goes on sounding
//   root  third+     a Chord Role, moved by octaves with + and -
//   root/octave      several roles struck together
//   chord  chord+    every tone of the chord, here or an octave higher
//   chord/ninth      the chord with a colour added
//   below  above     an Approach Note, under or over the next root (left hand)
//   >chord           an Anticipation: the Strike already plays the next chord
//   chord!  (chord)  an accented Strike, a light one
//   root:3           held for three slots, whatever comes after
//
// A note lasts until the same hand strikes again, unless `:n` says otherwise
// or `cap` holds that hand's notes to a number of slots.

const WORD = /^(>?)(\()?([^():!]+?)(\))?(!?)(?::(\d+(?:\.\d+)?))?$/;
const APPROACHES = ["below", "above"];
// A note is let go just before the next one, so a repeated key is heard twice.
const GATE = 0.9;

function parseWord(word, where) {
  const match = WORD.exec(word);
  if (!match || Boolean(match[2]) !== Boolean(match[4]) || (match[2] && match[5])) {
    throw new Error(`${where}: cannot read ${JSON.stringify(word)}`);
  }
  const names = match[3].split("/");
  const strike = {
    accent: match[2] ? "light" : match[5] ? "strong" : "normal",
    ...(match[6] && { slots: Number(match[6]) }),
  };
  if (names.some((name) => APPROACHES.includes(name))) {
    if (names.length > 1 || match[1]) throw new Error(`${where}: an Approach Note stands alone, in ${JSON.stringify(word)}`);
    return { ...strike, approach: names[0] };
  }
  return { ...strike, roles: names, ...(match[1] && { anticipation: true }) };
}

/** The words of every bar of one hand, as [{ slot, …strike }]. */
function parseHand(bars, perBar, where) {
  const strikes = [];
  bars.forEach((bar, barIndex) => {
    const words = bar.trim().split(/\s+/);
    if (words.length !== perBar) throw new Error(`${where}: bar ${barIndex + 1} has ${words.length} slots, not ${perBar}`);
    words.forEach((word, slot) => {
      if (word !== ".") strikes.push({ slot: barIndex * perBar + slot, ...parseWord(word, where) });
    });
  });
  return strikes;
}

/**
 * @param id, name      the Variant's
 * @param subdivision   slots per counted note: 2 writes a 4/4 bar in eight words
 * @param left, right   one string per bar; a hand left out stays free
 * @param cap           { left, right }: the most slots a note of that hand lasts
 * @param beat          the Backing Beat, written over `beatBars` bars (one by
 *                      default) and repeated under the whole Variant
 * @param pedal         optional: whether this Variant is pedalled, when it
 *                      differs from the pattern
 * @param tip           optional advice for this Variant, instead of the pattern's
 */
export function figure({ id, name, subdivision = 1, left = [], right = [], cap = {}, beat, beatBars = 1, pedal, tip }) {
  const written = [left, right].filter((bars) => bars.length);
  if (!written.length) throw new Error(`${id}: no hand is written`);
  const bars = written[0].length;
  if (written.some((hand) => hand.length !== bars)) throw new Error(`${id}: the hands have unequal numbers of bars`);
  const perBar = written[0][0].trim().split(/\s+/).length;
  const total = perBar * bars;
  const step = 1 / subdivision;

  const events = (hand, lines) => {
    const strikes = parseHand(lines, perBar, `${id} ${hand}`);
    return strikes.map((strike, index) => {
      const { slot, slots, ...rest } = strike;
      const next = strikes[(index + 1) % strikes.length];
      const room = (next.slot - slot + total - 1) % total + 1;
      const length = slots ?? Math.min(room, cap[hand] ?? Infinity) * GATE;
      return { at: slot * step, dur: length * step, ...rest };
    });
  };

  const variant = {
    id, name, bars, subdivision,
    // What the strings say a bar lasts, for validation against the meter.
    barLength: perBar * step,
    left: events("left", left),
    right: events("right", right),
    ...(pedal !== undefined && { pedal }),
    ...(tip && { tip }),
  };

  if (beat) {
    if (bars % beatBars) throw new Error(`${id}: ${bars} bars cannot hold a Backing Beat of ${beatBars}`);
    const period = beatBars * variant.barLength;
    variant.beat = {};
    for (const [drum, positions] of Object.entries(beat)) {
      variant.beat[drum] = [];
      for (let turn = 0; turn < bars / beatBars; turn++) {
        for (const position of positions) {
          variant.beat[drum].push(
            typeof position === "number" ? position + turn * period : { ...position, at: position.at + turn * period },
          );
        }
      }
    }
  }
  return variant;
}
