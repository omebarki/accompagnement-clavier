// Wahda : un seul dum par mesure, sous les phrases chantées.
import { strokeVariant } from "./strokes.js";

export default {
  id: "wahda",
  name: "Wahda",
  family: "maghreb",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 76,
  // Chord Progression selected along with the pattern.
  progression: "nahawand",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D-----T-----T---"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D-tktkT-tktkT-k-"],
      tip:
        "Le remplissage doit rester un murmure régulier, pour que le dum unique garde toute la place.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      bars: ["D-tktkT-tktkT-tk", "D-Tk-kT-Tk-kT-k-"],
      movingBass: true,
      tip:
        "La première mesure roule sans interruption jusqu'au dum suivant ; la seconde respire, avec des taks doublés. Reste souple du poignet droit.",
    }),
  ],
  about:
    "Wahda veut dire « une » : un seul dum par mesure, sur le premier temps. C'est le rythme lent qui porte les phrases chantées, avec deux taks qui découpent la mesure en trois, trois et deux.",
  tip:
    "Dis « dum… tak… tak ». Laisse sonner le dum et compte les silences : le premier tak tombe juste avant le troisième temps, pas dessus.",
};
