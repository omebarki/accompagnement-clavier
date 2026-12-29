// Accords en croches : la main droite bat l'accord en croches régulières.
import { figure } from "./figure.js";

const beat = {
  kick: [0, 1.5, 2],
  snare: [1, 3],
  hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
};

export default {
  id: "accords-croches",
  name: "Accords en croches",
  family: "ballade",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 108,
  // Chord Progression selected along with the pattern.
  progression: "pop",
  swing: false,
  pedal: false,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      left: ["root/octave! . . . . . . ."],
      right: ["chord chord chord chord chord chord chord chord"],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      left: ["root/octave! . . (root) root/octave . . ."],
      right: ["chord (chord) chord! (chord) chord (chord) chord! (chord)"],
      beat,
      tip:
        "Les croches ne sont plus égales : les temps 2 et 4 sont appuyés, les « et » restent légers. La basse ajoute une note brève avant le troisième temps, comme une grosse caisse.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      left: [
        "root/octave! . . (root) root/octave . . .",
        "root/octave! . . (root) root/octave . third below",
      ],
      right: [
        "chord (chord) chord! (chord) chord/ninth (chord/ninth) chord! (chord)",
        "chord (chord) chord! (chord) root/fourth/fifth (root/fourth/fifth) chord! (chord)",
      ],
      beat,
      tip:
        "Les couleurs passent au troisième temps : la neuvième dans la première mesure, la quarte à la place de la tierce dans la seconde, résolue au quatrième temps. La basse termine par la tierce et une note d'approche vers l'accord suivant.",
    }),
  ],
  about:
    "Le moteur de la pop et du rock au piano : la main droite répète l'accord en croches régulières pendant que la main gauche tient la basse. Simple à comprendre, exigeant à tenir sans presser.",
  tip:
    "Joue du poignet, près des touches, sans relever la main entre deux accords. Si l'avant-bras se crispe, baisse le tempo plutôt que de forcer.",
};
