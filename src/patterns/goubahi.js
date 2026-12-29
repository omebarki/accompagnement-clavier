// Goubahi : rythme du chaâbi algérois, dum tak, silence, puis trois taks.
// L'ordre des frappes vient d'une source ; leur placement, six pulsations
// égales en deux temps, est celui que l'utilisateur entend.
import { strokeVariant } from "./strokes.js";

export default {
  id: "goubahi",
  name: "Goubahi",
  family: "maghreb",
  meter: { beats: 6, unit: 8, pulse: 3 },
  tempo: 76,
  // Chord Progression selected along with the pattern.
  progression: "nahawand",
  swing: false,
  pedal: false,
  // En 6/8 une mesure compte douze doubles croches : douze caractères.
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      unit: 8,
      bars: ["D-T---T-T-T-"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      unit: 8,
      bars: ["D-T--kT-T-Tk"],
      tip:
        "Deux ka en levée, chacun collé au temps qui le suit : l'un lance les trois taks, l'autre ramène au dum. Le silence de la troisième croche reste vide.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      unit: 8,
      // Q : le dum part à la quinte.
      bars: ["D-S--kT-T-Tk", "D-S-k-T-tkQ-"],
      tip:
        "Le tak qui répond au dum est claqué. Dans la seconde mesure, un ka léger vient occuper le silence, et le dernier tak cède la place à une basse à la quinte qui ramène à la fondamentale.",
    }),
  ],
  about:
    "Le rythme de derbouka du chaâbi algérois, celui des derdj et des insiraf. Deux temps de trois croches : « dum, tak » et un silence, puis trois taks qui ramènent au dum.",
  tip:
    "Dis « dum tak… tak tak tak » en balançant les deux temps. Le silence de la troisième croche fait respirer le rythme : garde-le vide, et laisse les trois taks rouler vers le dum suivant.",
};
