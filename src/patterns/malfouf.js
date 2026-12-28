// Malfouf : rythme rapide à deux temps, découpé en trois, trois et deux.
import { strokeVariant } from "./strokes.js";

export default {
  id: "malfouf",
  name: "Malfouf",
  family: "maghreb",
  meter: { beats: 2, unit: 4, pulse: 1 },
  tempo: 96,
  // Chord Progression selected along with the pattern.
  progression: "kurd-descente",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D--T--T-"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D-kT-kT-"],
      tip:
        "Chaque ka sert d'élan au tak qui le suit : joue-les collés, « ka-tak », d'un seul geste.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      bars: ["DkkTkkTk", "DkkSkkSk"],
      movingBass: true,
      tip:
        "La main droite ne s'arrête plus : accentue les deux taks de chaque mesure et laisse les ka rebondir. La seconde mesure claque les taks.",
    }),
  ],
  about:
    "Malfouf veut dire « enroulé ». C'est un rythme vif à deux temps, celui des entrées et des sorties de scène. Ses trois frappes ne tombent pas sur les temps : elles découpent la mesure en trois, trois et deux doubles croches.",
  tip:
    "Dis « dum, tak, tak » en comptant les doubles croches par 3, 3 et 2. Chaque accord dure deux mesures : tu as le temps d'installer le geste avant de changer.",
};
