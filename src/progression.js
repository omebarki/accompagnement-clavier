// Chord Progressions and keys. Pure: no browser API.

import { chordLabel, mod12, noteName } from "./theory.js";

const step = (roman, offset, quality) => ({ roman, offset, quality });

export const PROGRESSIONS = [
  {
    id: "pop",
    name: "I – V – vi – IV",
    mode: "major",
    steps: [step("I", 0, "maj"), step("V", 7, "maj"), step("vi", 9, "min"), step("IV", 5, "maj")],
  },
  {
    id: "doo-wop",
    name: "I – vi – IV – V",
    mode: "major",
    steps: [step("I", 0, "maj"), step("vi", 9, "min"), step("IV", 5, "maj"), step("V", 7, "maj")],
  },
  {
    id: "ii-v-i",
    name: "ii – V – I",
    mode: "major",
    // The I is held for two bars so the loop stays four bars long.
    steps: [step("ii", 2, "min7"), step("V", 7, "dom7"), step("I", 0, "maj7"), step("I", 0, "maj7")],
  },
  {
    // The classical cadence: the three main chords, the fifth one with its seventh.
    id: "cadence",
    name: "I – IV – V7 – I",
    mode: "major",
    steps: [step("I", 0, "maj"), step("IV", 5, "maj"), step("V7", 7, "dom7"), step("I", 0, "maj")],
  },
  {
    // The twelve-bar blues, every chord a seventh, with the early move to the IV.
    id: "blues",
    name: "Blues de 12 mesures",
    mode: "major",
    steps: [
      step("I7", 0, "dom7"), step("IV7", 5, "dom7"), step("I7", 0, "dom7"), step("I7", 0, "dom7"),
      step("IV7", 5, "dom7"), step("IV7", 5, "dom7"), step("I7", 0, "dom7"), step("I7", 0, "dom7"),
      step("V7", 7, "dom7"), step("IV7", 5, "dom7"), step("I7", 0, "dom7"), step("V7", 7, "dom7"),
    ],
  },
  {
    // The jazz turnaround French musicians call the anatole, in seventh chords.
    id: "anatole",
    name: "Anatole : I – vi – ii – V",
    mode: "major",
    steps: [step("Imaj7", 0, "maj7"), step("vi7", 9, "min7"), step("ii7", 2, "min7"), step("V7", 7, "dom7")],
  },
  {
    // The three main chords, there and back: the vamp of salsa and of rock'n'roll.
    id: "i-iv-v-iv",
    name: "I – IV – V – IV",
    mode: "major",
    steps: [step("I", 0, "maj"), step("IV", 5, "maj"), step("V", 7, "maj"), step("IV", 5, "maj")],
  },
  {
    id: "andalouse",
    name: "i – VII – VI – V",
    mode: "minor",
    steps: [step("i", 0, "min"), step("VII", 10, "maj"), step("VI", 8, "maj"), step("V", 7, "maj")],
  },
  {
    // The two-chord vamp of raï: the tonic and the major chord one tone below it.
    id: "i-vii",
    name: "i – VII – i – VII",
    mode: "minor",
    steps: [step("i", 0, "min"), step("VII", 10, "maj"), step("i", 0, "min"), step("VII", 10, "maj")],
  },
  {
    // Hijaz colour: a major tonic chord with a major chord one semitone above it.
    id: "hijaz",
    name: "Hijaz : I – ♭II – I – ♭vii",
    mode: "hijaz",
    steps: [step("I", 0, "maj"), step("♭II", 1, "maj"), step("I", 0, "maj"), step("♭vii", 10, "min")],
  },
  {
    // The same colour, with the minor chord on the fourth degree.
    id: "hijaz-iv",
    name: "Hijaz : I – iv – ♭vii – I",
    mode: "hijaz",
    steps: [step("I", 0, "maj"), step("iv", 5, "min"), step("♭vii", 10, "min"), step("I", 0, "maj")],
  },
  {
    // Kurd colour: the same semitone above the tonic, on a minor tonic chord.
    id: "kurd",
    name: "Kurd : i – ♭II – ♭vii – i",
    mode: "kurd",
    steps: [step("i", 0, "min"), step("♭II", 1, "maj"), step("♭vii", 10, "min"), step("i", 0, "min")],
  },
  {
    // Kurd again, stepping down to the chord one semitone above the tonic.
    id: "kurd-descente",
    name: "Kurd : i – ♭vii – ♭VI – ♭II",
    mode: "kurd",
    steps: [step("i", 0, "min"), step("♭vii", 10, "min"), step("♭VI", 8, "maj"), step("♭II", 1, "maj")],
  },
  {
    // Nahawand colour: a minor tonic chord, answered by a major chord on the fifth degree.
    id: "nahawand",
    name: "Nahawand : i – iv – V – i",
    mode: "nahawand",
    steps: [step("i", 0, "min"), step("iv", 5, "min"), step("V", 7, "maj"), step("i", 0, "min")],
  },
  // A single chord, to study the gesture without chord changes.
  { id: "un-accord-majeur", name: "Un seul accord majeur", mode: "major", steps: [step("I", 0, "maj")] },
  { id: "un-accord-mineur", name: "Un seul accord mineur", mode: "minor", steps: [step("i", 0, "min")] },
];

export const progressionById = (id) => PROGRESSIONS.find((p) => p.id === id) ?? PROGRESSIONS[0];

// Major keys written with flats: F, B♭, E♭, A♭, D♭.
const FLAT_MAJOR_KEYS = new Set([5, 10, 3, 8, 1]);

// Hijaz tonics written with sharps or naturals: E, B, F♯, C♯, G♯.
const SHARP_HIJAZ_TONICS = new Set([4, 11, 6, 1, 8]);

const MODE_NAMES = {
  major: { fr: "majeur", en: "major" },
  minor: { fr: "mineur", en: "minor" },
  hijaz: { fr: "hijaz", en: "Hijaz" },
  kurd: { fr: "kurd", en: "Kurd" },
  nahawand: { fr: "nahawand", en: "Nahawand" },
};

// Modes whose tonic chord is minor.
const MINOR_TONIC_MODES = new Set(["minor", "kurd", "nahawand"]);

// Semitones from the tonic up to the major key that shares the mode's notes.
const RELATIVE_MAJOR = { major: 0, minor: 3, kurd: 8, nahawand: 3 };

/**
 * Whether a key is spelled with flats. A minor, Nahawand or Kurd key follows
 * the major key that shares its notes. A Hijaz key takes flats whenever its tonic allows, so the chord one semitone
 * above the tonic reads as a flat (Ré, Mi♭), not as a sharp.
 */
export function keyUsesFlats(tonic, mode) {
  if (mode === "hijaz") return !SHARP_HIJAZ_TONICS.has(mod12(tonic));
  return FLAT_MAJOR_KEYS.has(mod12(tonic + RELATIVE_MAJOR[mode]));
}

/** { fr: "La mineur", en: "A minor", short: "Am" }; short is the tonic chord. */
export function keyLabel(tonic, mode) {
  const name = noteName(tonic, keyUsesFlats(tonic, mode));
  return {
    fr: `${name.fr} ${MODE_NAMES[mode].fr}`,
    en: `${name.en} ${MODE_NAMES[mode].en}`,
    short: `${name.en}${MINOR_TONIC_MODES.has(mode) ? "m" : ""}`,
  };
}

/** The chords of a Chord Progression in a key, one per bar. */
export function chordsFor(progression, tonic) {
  const flats = keyUsesFlats(tonic, progression.mode);
  return progression.steps.map(({ roman, offset, quality }) => {
    const chord = { root: mod12(tonic + offset), quality, roman, flats };
    chord.label = chordLabel(chord, flats);
    return chord;
  });
}
