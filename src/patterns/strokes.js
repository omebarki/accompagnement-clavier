// Dum / Tak notation → a Variant. Pure: no browser API.
//
// A rhythm is written one string per bar, one character per sixteenth note:
//
//   D  dum            left hand, root + octave
//   T  tak            right hand, the chord
//   t  k  light tak, ka   right hand, the chord, played lightly
//   S  slap           right hand, the chord, accented
//   -  nothing
//
// The Backing Beat and the spoken strokes are drawn from the same strings, so
// the ear, the eye and the hands always follow the same Variant.

const SLOT = 0.25; // a sixteenth, in quarter-note units
const STROKES = {
  D: { hand: "left", drum: "dum", accent: "normal", word: "Dum" },
  T: { hand: "right", drum: "tak", accent: "normal", word: "Tak" },
  t: { hand: "right", drum: "tak", accent: "light", word: "tak" },
  k: { hand: "right", drum: "tak", accent: "light", word: "ka" },
  S: { hand: "right", drum: "tak", accent: "strong", word: "Slap" },
};
const DUM_LENGTH = 0.5;
// A light stroke is short, whatever silence follows it.
const TAK_LENGTH = { strong: 0.4, normal: 0.4, light: 0.2 };

/**
 * @param id, name     the Variant's
 * @param bars         one string per bar, e.g. ["D-T-tkT-D-tkT-tk"]
 * @param movingBass   the dum of the first beat keeps root + octave, every
 *                     other dum takes the fifth
 * @param tip          optional advice for this Variant, instead of the pattern's
 */
export function strokeVariant({ id, name, bars, movingBass = false, tip }) {
  const perBar = bars[0].length;
  const strokes = [];
  bars.forEach((bar, barIndex) => {
    if (bar.length !== perBar) throw new Error(`${id}: bars of unequal length`);
    [...bar].forEach((symbol, slot) => {
      if (symbol === "-") return;
      const stroke = STROKES[symbol];
      if (!stroke) throw new Error(`${id}: unknown stroke ${JSON.stringify(symbol)}`);
      strokes.push({ ...stroke, slot: barIndex * perBar + slot, first: slot === 0 });
    });
  });

  const total = perBar * bars.length;
  // Slots until the same hand strikes again, round the end of the Variant.
  const gap = (stroke) => {
    const same = strokes.filter((other) => other.hand === stroke.hand);
    const next = same[(same.indexOf(stroke) + 1) % same.length];
    return (next.slot - stroke.slot + total - 1) % total + 1;
  };

  const left = [];
  const right = [];
  const beat = { dum: [], tak: [] };
  for (const stroke of strokes) {
    const at = stroke.slot * SLOT;
    const room = gap(stroke) * SLOT;
    if (stroke.hand === "left") {
      const accent = stroke.first ? "strong" : "normal";
      const roles = movingBass && !stroke.first ? ["fifth"] : ["root", "octave"];
      left.push({ at, dur: Math.min(room, DUM_LENGTH), roles, accent });
      beat.dum.push(accent === "normal" ? at : { at, accent });
    } else {
      // A repeated chord is let go a little early, so each one is heard.
      right.push({ at, dur: Math.min(room * 0.8, TAK_LENGTH[stroke.accent]), roles: "chord", accent: stroke.accent });
      beat.tak.push(stroke.accent === "normal" ? at : { at, accent: stroke.accent });
    }
  }

  // Counted in eighths when every stroke falls on one, in sixteenths otherwise.
  const step = strokes.every((stroke) => stroke.slot % 2 === 0) ? 2 : 1;
  const spoken = Array.from({ length: total / step }, () => "");
  for (const stroke of strokes) spoken[stroke.slot / step] = stroke.word;

  return {
    id, name, bars: bars.length, subdivision: 4 / step, left, right, beat, spoken,
    ...(tip && { tip }),
  };
}
