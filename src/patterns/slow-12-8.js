// Slow en 12/8 : l'accord en triolets à la main droite, sur une basse lente.
import { figure } from "./figure.js";

const beat = {
  kick: [0, 6],
  snare: [3, 9],
  hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((at) => (at % 3 ? { at, accent: "light" } : at)),
};

export default {
  id: "slow-12-8",
  name: "Slow en 12/8",
  family: "ballade",
  meter: { beats: 12, unit: 8, pulse: 3 },
  tempo: 60,
  // Chord Progression selected along with the pattern.
  progression: "doo-wop",
  swing: false,
  // Sans pédale : douze accords par mesure s'y noieraient. La basse est tenue aux doigts.
  pedal: false,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 1,
      left: ["root/octave! . . . . . fifth . . . . ."],
      right: ["chord (chord) (chord) chord (chord) (chord) chord (chord) (chord) chord (chord) (chord)"],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 1,
      left: ["root/octave!:5 . . . . (root) root/octave:5 . . . . (fifth)"],
      right: ["chord (chord) (chord) chord! (chord) (chord) chord (chord) (chord) chord! (chord) (chord)"],
      beat,
      tip:
        "Les temps 2 et 4 sont appuyés, comme une caisse claire. La basse glisse une note légère juste avant chaque temps fort : elle donne le balancement du slow.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 1,
      left: [
        "root/octave!:5 . . . . (root) root/octave:5 . . . . (fifth)",
        "root/octave!:5 . . . . (root) root/octave:3 . . third fifth below",
      ],
      right: [
        "chord (chord) (chord) chord! (chord) (chord) chord (chord) (chord) chord! (chord) (chord)",
        "chord (chord) (chord) chord! (chord) (chord) chord (chord) (chord) chord!:3 . .",
      ],
      beat,
      tip:
        "Sur le dernier temps de la seconde mesure, la main droite tient son accord et laisse la basse monter seule : tierce, quinte, puis une note d'approche vers l'accord suivant. C'est la relance des slows des années cinquante.",
    }),
  ],
  about:
    "Le slow des années cinquante et soixante, du doo-wop au rhythm and blues : quatre temps divisés chacun en trois croches, que la main droite bat en accords pendant que la basse se pose lentement.",
  tip:
    "Compte « UN deux trois, DEUX deux trois… » et garde les triolets parfaitement égaux : c'est leur régularité qui berce. La main droite reste près des touches, presque sans bouger.",
};
