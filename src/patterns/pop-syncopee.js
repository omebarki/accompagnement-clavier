// Pop syncopée : la mesure découpée en 3 + 3 + 2 croches.
import { figure } from "./figure.js";

const beat = {
  kick: [0, 1.5],
  snare: [1, 3],
  hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
};

export default {
  id: "pop-syncopee",
  name: "Pop syncopée (3-3-2)",
  family: "ballade",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 100,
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
      right: ["chord . . chord . . chord ."],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      left: ["root/octave! . . root . . fifth ."],
      right: ["chord . (chord) chord . (chord) chord ."],
      beat,
      tip:
        "La basse prend le même découpage que la main droite, avec la quinte sur le dernier groupe. Un accord léger remplit la fin de chaque groupe de trois : il doit rester loin derrière les trois appuis.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      left: [
        "root/octave! . . root . . fifth >root/octave",
        ". . . root . . fifth below",
      ],
      right: [
        "chord . (chord) chord . (chord) chord >chord",
        ". . (chord) root/fourth/fifth . (chord) chord (chord)",
      ],
      beat,
      tip:
        "À la fin de la première mesure, les deux mains jouent déjà l'accord suivant, une croche avant la barre : c'est l'anticipation, dessinée en hachures. On ne rejoue rien sur le premier temps qui suit, l'accord est tenu. Dans la seconde mesure la quarte remplace la tierce sur le deuxième appui, et la basse finit par une note d'approche.",
    }),
  ],
  about:
    "Le découpage le plus courant de la pop d'aujourd'hui : huit croches groupées en trois, trois et deux. Les deux premiers appuis tombent à côté des temps, et c'est ce déhanchement qui fait avancer la chanson.",
  tip:
    "Compte les croches à voix haute, « UN deux trois, UN deux trois, UN deux », en frappant sur chaque « UN ». Garde le pied sur les quatre temps pour sentir les appuis tomber à côté.",
};
