// Saïdi : rythme de Haute-Égypte, deux dums au milieu de la mesure.
import { strokeVariant } from "./strokes.js";

export default {
  id: "saidi",
  name: "Saïdi",
  family: "maghreb",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 104,
  // Chord Progression selected along with the pattern.
  progression: "kurd",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D-T---D-D---T---"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D-T-tkD-D-tkT-tk"],
      tip:
        "Les deux dums du milieu sont le cœur du rythme : fais-les ressortir, et laisse le remplissage loin derrière.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      bars: ["D-tk-kD-D-tkT-tk", "DkS-kkDDD-tkS-tk"],
      movingBass: true,
      tip:
        "Première mesure syncopée, seconde mesure à trois dums rapprochés : travaille d'abord la main gauche seule sur ces trois quintes, lentement.",
    }),
  ],
  about:
    "Le rythme du Saïd, la Haute-Égypte, celui de la danse du bâton. Il ressemble au maqsoum, mais ses deux dums tombent au milieu de la mesure, ce qui lui donne son allure fière et rebondie.",
  tip:
    "Dis « dum tak, dum dum, tak ». Appuie les deux dums du milieu davantage que le premier : c'est là que le rythme se pose.",
};
