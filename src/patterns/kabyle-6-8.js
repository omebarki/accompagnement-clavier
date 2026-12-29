// Kabyle 6/8 : le 6/8 de danse, un dum sur chacun des deux temps.
// Aucune source écrite : le squelette est proposé de mémoire, et c'est
// l'oreille de l'utilisateur qui le valide ou le corrige.
import { strokeVariant } from "./strokes.js";

export default {
  id: "kabyle-6-8",
  name: "Kabyle (6/8)",
  family: "maghreb",
  meter: { beats: 6, unit: 8, pulse: 3 },
  tempo: 112,
  // Chord Progression selected along with the pattern.
  progression: "i-vii",
  swing: false,
  pedal: false,
  // En 6/8 une mesure compte douze doubles croches : douze caractères.
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      unit: 8,
      bars: ["D-T-T-D-T---"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      unit: 8,
      bars: ["D-T-T-D-T-k-"],
      tip:
        "Un ka léger vient occuper la sixième croche et relance le dum : « dum tak tak, dum tak ka ». Il reste du bout des doigts, loin derrière les deux taks du premier temps.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      unit: 8,
      // Q : le dum part à la quinte.
      bars: ["D-S-t-Q-S-k-", "D-S-tkQ-S-Q-"],
      tip:
        "Le tak qui suit chaque dum est claqué, et la basse du second temps part à la quinte. Dans la seconde mesure, un « tak-ka » serré conduit au second temps et la basse rebondit encore à la quinte sur la sixième croche, pour retomber sur la fondamentale.",
    }),
  ],
  about:
    "Le 6/8 vif de la danse kabyle, celui des fêtes. Deux temps de trois croches, et la basse sur chacun : « dum tak tak », puis « dum tak » et une croche de silence. C'est ce qui le sépare du berouali, où la basse ne tombe jamais sur le temps.",
  tip:
    "Compte « 1 2 3, 4 5 6 » et dis « dum tak tak, dum tak ». La basse marque les deux temps, sur 1 et sur 4 : balance-toi dessus, et laisse la sixième croche vide pour que la mesure respire.",
};
