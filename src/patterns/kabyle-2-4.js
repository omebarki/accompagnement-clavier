// Kabyle 2/4 : le binaire, un dum sur chaque temps, « tak-ka » après le premier.
// Aucune source écrite : le squelette est proposé de mémoire, avec moins
// d'assurance que le 6/8, et c'est l'oreille de l'utilisateur qui le valide
// ou le corrige.
import { strokeVariant } from "./strokes.js";

export default {
  id: "kabyle-2-4",
  name: "Kabyle (2/4)",
  family: "maghreb",
  meter: { beats: 2, unit: 4, pulse: 1 },
  tempo: 104,
  // Chord Progression selected along with the pattern.
  progression: "i-vii",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D-TkD-T-"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D-TkD-Tk"],
      tip:
        "Un second ka, en levée de la mesure suivante : les deux temps se répondent, « dum tak-ka, dum tak-ka ». Les ka restent légers, seuls les taks sont posés.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      // Q : le dum part à la quinte.
      bars: ["D-SkQ-Sk", "DkSkQ-SQ"],
      tip:
        "Les taks sont claqués et la basse du deuxième temps part à la quinte. Dans la seconde mesure, un ka se glisse juste après le premier dum, et une dernière quinte, en levée, ramène à la fondamentale.",
    }),
  ],
  about:
    "Le rythme binaire de la chanson kabyle de fête. Deux temps, un dum sur chacun : le premier est suivi d'un « tak-ka » serré, le second d'un seul tak.",
  tip:
    "Dis « dum tak-ka, dum tak ». La basse marque les deux temps ; à la main droite, le ka est collé au tak qui le précède, comme un rebond. Chaque accord dure deux mesures.",
};
