// Notes, chords, Chord Roles and hand positions. Pure: no browser API.

export const QUALITIES = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dom7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
};

const SUFFIX = { maj: "", min: "m", dom7: "7", maj7: "maj7", min7: "m7" };
const TONES = ["root", "third", "fifth", "seventh"];

const NAMES = {
  en: {
    sharp: ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"],
    flat: ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"],
  },
  fr: {
    sharp: ["Do", "Do♯", "Ré", "Ré♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"],
    flat: ["Do", "Ré♭", "Ré", "Mi♭", "Mi", "Fa", "Sol♭", "Sol", "La♭", "La", "Si♭", "Si"],
  },
};

/** Lowest key of the keyboard, and lowest left-hand root: C2. */
export const KEYBOARD_LOW = 36;
/** Highest key of the keyboard: C6. */
export const KEYBOARD_HIGH = 84;
/** Lowest note the right hand may take: middle C. The left hand stays below. */
export const RIGHT_LOW = 60;
/** Pitch the first chord gathers around when Close Inversions is on. */
const RIGHT_CENTER = 67;

export const mod12 = (n) => ((n % 12) + 12) % 12;

/** Name of a pitch (or pitch class) in French solfège and English notation. */
export function noteName(pitch, flats = false) {
  const pc = mod12(pitch);
  const spelling = flats ? "flat" : "sharp";
  return { fr: NAMES.fr[spelling][pc], en: NAMES.en[spelling][pc] };
}

/** Label of a chord: { fr: "La m7", en: "Am7" }. */
export function chordLabel(chord, flats = false) {
  const root = noteName(chord.root, flats);
  const suffix = SUFFIX[chord.quality];
  return {
    fr: suffix ? `${root.fr} ${suffix}` : root.fr,
    en: `${root.en}${suffix}`,
  };
}

const LETTER_PCS = [0, 2, 4, 5, 7, 9, 11]; // C D E F G A B
const ROLE_LETTERS = { root: 0, third: 2, fourth: 3, fifth: 4, sixth: 5, seventh: 6, octave: 0, ninth: 1 };

/**
 * Name of the note a Chord Role gives in a chord. A black key takes the
 * accidental the chord calls for: the third of La is Do♯, never Ré♭.
 * `chord.flats` says how the root itself is spelled in the key.
 */
export function toneName(chord, role) {
  const { name } = parseRole(role);
  const pc = mod12(chord.root + roleInterval(name, chord.quality));
  if (LETTER_PCS.includes(pc)) return noteName(pc);
  const root = mod12(chord.root);
  const rootLetter = LETTER_PCS.indexOf(LETTER_PCS.includes(root) ? root : mod12(root + (chord.flats ? 1 : -1)));
  const letter = (rootLetter + ROLE_LETTERS[name]) % 7;
  const accidental = mod12(pc - LETTER_PCS[letter] + 6) - 6;
  return noteName(pc, accidental < 0);
}

/** "fifth-" → { name: "fifth", shift: -1 }: a Chord Role, moved by octaves. */
export function parseRole(role) {
  const match = /^(root|third|fourth|fifth|sixth|seventh|octave|ninth)([+-]*)$/.exec(role);
  if (!match) throw new Error(`Unknown Chord Role: ${JSON.stringify(role)}`);
  let shift = 0;
  for (const sign of match[2]) shift += sign === "+" ? 1 : -1;
  return { name: match[1], shift };
}

/** Semitones above the root for a Chord Role in a chord of this quality. */
export function roleInterval(name, quality) {
  const tones = QUALITIES[quality];
  switch (name) {
    case "root": return 0;
    case "third": return tones[1];
    // The fourth, the sixth and the ninth are colours: the same in every chord.
    case "fourth": return 5;
    case "fifth": return tones[2];
    case "sixth": return 9;
    // A chord without a seventh borrows the minor one: the boogie colour.
    case "seventh": return tones[3] ?? 10;
    case "octave": return 12;
    case "ninth": return 14;
    default: throw new Error(`Unknown Chord Role: ${name}`);
  }
}

const WHOLE_CHORD = /^chord([+-]*)$/;

/** Whether a role stands for the whole chord: "chord", "chord+", "chord-"… */
export const isWholeChord = (role) => WHOLE_CHORD.test(role);

/**
 * Roles of one Strike. "chord" stands for every tone of the current chord,
 * "chord+" for the same tones an octave higher; it can sit among other roles.
 */
export function expandRoles(roles, quality) {
  const tones = TONES.slice(0, QUALITIES[quality].length);
  const expanded = [];
  for (const role of typeof roles === "string" ? [roles] : roles) {
    const whole = WHOLE_CHORD.exec(role);
    for (const one of whole ? tones.map((tone) => tone + whole[1]) : [role]) {
      if (!expanded.includes(one)) expanded.push(one);
    }
  }
  return expanded;
}

/** Left hand: anchored on the root, in the octave starting at C2 (+ register). */
export function leftHandPitch(chord, role, register = 0) {
  const { name, shift } = parseRole(role);
  const root = KEYBOARD_LOW + mod12(chord.root) + 12 * register;
  return root + roleInterval(name, chord.quality) + 12 * shift;
}

/**
 * Every position of the chord for the right hand, root position first.
 * A position maps each chord tone to its pitch; its lowest note sits in the
 * octave starting at middle C.
 */
export function inversions(chord) {
  const intervals = QUALITIES[chord.quality];
  const count = intervals.length;
  const positions = [];
  for (let lowest = 0; lowest < count; lowest++) {
    const position = {};
    let previous = null;
    for (let step = 0; step < count; step++) {
      const tone = (lowest + step) % count;
      const pc = mod12(chord.root + intervals[tone]);
      const pitch = previous === null ? RIGHT_LOW + pc : previous + mod12(pc - previous);
      position[TONES[tone]] = pitch;
      previous = pitch;
    }
    positions.push(position);
  }
  return positions;
}

export const rootPosition = (chord) => inversions(chord)[0];

const sortedPitches = (position) => Object.values(position).sort((a, b) => a - b);
const centroid = (pitches) => pitches.reduce((sum, p) => sum + p, 0) / pitches.length;

/** How far the hand travels between two positions, in semitones. */
export function movement(from, to) {
  const a = sortedPitches(from);
  const b = sortedPitches(to);
  if (a.length !== b.length) return Math.abs(centroid(a) - centroid(b)) * Math.max(a.length, b.length);
  return a.reduce((sum, pitch, i) => sum + Math.abs(pitch - b[i]), 0);
}

/**
 * Right-hand position for each chord of a progression. Root position, or with
 * Close Inversions the position that moves the hand least from the previous one.
 */
export function rightHandPositions(chords, closeInversions = false) {
  if (!closeInversions) return chords.map(rootPosition);
  const positions = [];
  for (const chord of chords) {
    const previous = positions.at(-1);
    const cost = previous
      ? (position) => movement(previous, position)
      : (position) => Math.abs(centroid(sortedPitches(position)) - RIGHT_CENTER);
    let best = null;
    for (const candidate of inversions(chord)) {
      if (best === null || cost(candidate) < cost(best)) best = candidate;
    }
    positions.push(best);
  }
  return positions;
}

/**
 * Right hand: the pitch a Chord Role takes in the given position. A colour
 * (fourth, sixth, ninth, the seventh of a triad) sits inside the hand: it is
 * the first such note above the lowest one of the position.
 */
export function rightHandPitch(chord, position, role) {
  const { name, shift } = parseRole(role);
  if (name in position) return position[name] + 12 * shift;
  if (name === "octave") return position.root + 12 + 12 * shift;
  const lowest = Math.min(...Object.values(position));
  const tone = chord.root + roleInterval(name, chord.quality);
  return lowest + mod12(tone - lowest) + 12 * shift;
}

/**
 * Approach Note: one semitone below or above the root the left hand will take
 * on the next chord. Asked from below, it comes from above when the note
 * below is off the keyboard. Returns { pitch, name }.
 */
export function approachNote(next, side, register = 0) {
  const root = KEYBOARD_LOW + mod12(next.root) + 12 * register;
  const above = side === "above" || root - 1 < KEYBOARD_LOW;
  const pitch = above ? root + 1 : root - 1;
  // A note that leads down is written as a flat, one that leads up as a sharp.
  return { pitch, name: noteName(pitch, above) };
}
