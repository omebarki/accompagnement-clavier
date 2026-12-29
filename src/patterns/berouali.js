// Berouali : le 6/8 d'Algérie et du Maroc, le dum sur la cinquième croche.
import { strokeVariant } from "./strokes.js";

export default {
  id: "berouali",
  name: "Berouali (6/8)",
  family: "maghreb",
  meter: { beats: 6, unit: 8, pulse: 3 },
  tempo: 80,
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
      bars: ["T-----T-D---"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      unit: 8,
      bars: ["T-k-t-T-D---"],
      tip:
        "La forme que jouent les percussionnistes : « tak ka tak, tak dum ». Les croches 2 et 3 restent légères, les appuis sont sur 1 et sur 4.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      unit: 8,
      // Q : le dum part à la quinte.
      bars: ["T-k-t-S-D-k-", "T-ktk-S-D-Q-"],
      tip:
        "Le tak de la quatrième croche est claqué. Dans la seconde mesure, un petit roulement « ka tak ka » y conduit, et la basse rebondit à la quinte sur la sixième croche.",
    }),
  ],
  about:
    "Un 6/8 d'Algérie et du Maroc, proche de celui du chaâbi, qui sert aussi aux morceaux ternaires du raï. Deux temps de trois croches : un tak au début de chacun, et un dum qui n'arrive qu'à la cinquième croche. La basse ne tombe donc jamais sur le temps.",
  tip:
    "Compte « 1 2 3, 4 5 6 » et dis « tak… tak-dum ». L'accord tombe sur 1 et sur 4, la basse sur 5 : résiste à l'envie de la poser sur le premier temps.",
};
