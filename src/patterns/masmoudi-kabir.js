// Masmoudi kabir : rythme lent à huit temps, écrit sur deux mesures.
import { strokeVariant } from "./strokes.js";

export default {
  id: "masmoudi-kabir",
  name: "Masmoudi kabir",
  family: "maghreb",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 84,
  // Chord Progression selected along with the pattern.
  progression: "nahawand",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D---D-------T---", "D-------T---T---"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D---D---t-k-T-k-", "D-tktkt-TktkT-t-"],
      tip:
        "Les deux dums d'ouverture restent seuls, sans remplissage ; tout le reste s'installe après eux.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      bars: ["D---D---tktkT-tk", "D-tktkt-TktkT-tk"],
      movingBass: true,
      tip:
        "Le remplissage devient continu à partir du troisième temps. La basse prend la quinte sur le deuxième dum et revient à la fondamentale au début de la seconde mesure.",
    }),
  ],
  about:
    "Le « grand masmoudi » : le baladi étiré sur huit temps, lent et majestueux. Il occupe ici deux mesures à quatre temps, deux dums puis un tak dans la première, un dum puis deux taks dans la seconde.",
  tip:
    "Dis « dum, dum… tak » puis « dum… tak, tak ». Compte les huit temps à voix haute : les silences sont longs, et la tentation de presser est forte.",
};
