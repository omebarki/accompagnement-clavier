// Alaoui : rythme à deux temps de l'Ouest algérien, dum, dum-tak, dum-tak.
import { strokeVariant } from "./strokes.js";

export default {
  id: "alaoui",
  name: "Alaoui",
  family: "maghreb",
  meter: { beats: 2, unit: 4, pulse: 1 },
  tempo: 100,
  // Chord Progression selected along with the pattern.
  progression: "i-vii",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D-DT-DT-"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["DkDT-DTk"],
      tip:
        "Deux ka légers : l'un entre les deux premiers dums, l'autre en levée de la mesure suivante. Le deuxième temps reste vide.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      // Q : le dum part à la quinte.
      bars: ["DkDS-QS-", "DkQSkQSk"],
      tip:
        "Les taks sont claqués. La basse descend à la quinte sur le dernier dum de la première mesure, puis sur les deux derniers de la seconde, où un ka vient remplir le deuxième temps.",
    }),
  ],
  about:
    "Le rythme de l'alaoui, la danse guerrière de l'Ouest algérien et de l'Oriental marocain, que le raï a largement repris. Deux temps : un dum seul, puis deux « dum-tak » qui galopent de part et d'autre d'un deuxième temps laissé vide.",
  tip:
    "Dis « dum, dum-tak, dum-tak ». Le deuxième temps tombe dans un silence, entre les deux « dum-tak » : marque-le du pied pour ne pas le perdre. Chaque accord dure deux mesures.",
};
