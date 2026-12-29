// Arpège de ballade : la main gauche déroule l'accord sous la pédale.
import { figure } from "./figure.js";

const beat = {
  kick: [0, 2],
  rim: [1, 3],
  hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((at) => ({ at, accent: "light" })),
};

export default {
  id: "arpege-ballade",
  name: "Arpège de ballade",
  family: "ballade",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 72,
  // Chord Progression selected along with the pattern.
  progression: "pop",
  swing: false,
  pedal: true,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      left: ["root! (fifth) (octave) (fifth) root (fifth) (octave) (fifth)"],
      right: ["chord . . . . . . ."],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      left: ["root! (fifth) (octave) (ninth) (third+) (ninth) (octave) (fifth)"],
      right: ["chord . . . . . (chord) ."],
      beat,
      tip:
        "L'arpège dépasse l'octave : fondamentale, quinte, octave, neuvième, puis la tierce tout en haut, et retour. La main ne peut pas tout couvrir : elle pivote sur le pouce, que la pédale relaie.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      left: [
        "root! (fifth) (octave) (ninth) (third+) (ninth) (octave) (fifth)",
        "root! (fifth) (octave) (ninth) (third+) (octave) (fifth) below",
      ],
      right: [
        "chord/ninth . . . . . (chord) .",
        "chord . . . root/fourth/fifth . chord .",
      ],
      beat,
      tip:
        "La main droite colore : la neuvième dans l'accord de la première mesure, puis dans la seconde la quarte qui remplace la tierce au troisième temps et se résout sur l'accord au quatrième. La dernière croche de la basse est une note d'approche vers l'accord suivant.",
    }),
  ],
  about:
    "L'accompagnement des ballades au piano : la main gauche déroule l'accord en croches, du grave vers l'aigu et retour, pendant que la main droite le tient. La pédale lie le tout et se change à chaque accord.",
  tip:
    "Change la pédale juste après avoir joué la nouvelle basse, jamais avant : relève et renfonce dans le même geste, sinon les deux accords se mélangent.",
};
