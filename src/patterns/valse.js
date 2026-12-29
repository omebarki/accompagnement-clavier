// Valse : la basse sur le premier temps, l'accord sur les deux autres.
import { figure } from "./figure.js";

const beat = {
  kick: [0],
  snare: [{ at: 1, accent: "light" }, { at: 2, accent: "light" }],
};

export default {
  id: "valse",
  name: "Valse",
  family: "classique",
  meter: { beats: 3, unit: 4, pulse: 1 },
  tempo: 132,
  // Chord Progression selected along with the pattern.
  progression: "cadence",
  swing: false,
  pedal: true,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 1,
      left: ["root! . ."],
      right: [". (chord) (chord)"],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      left: ["root/octave! . . . . (fifth)"],
      right: [". . (chord) . (chord) ."],
      beat,
      tip:
        "La basse se joue en octave, et la quinte glisse une croche avant la barre de mesure pour relancer le temps fort : « poum tchak tchak-et ».",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      // Sans pédale ici : la basse qui marche dans la seconde mesure doit rester nette.
      pedal: false,
      left: [
        "root/octave!:6 . . . . (fifth)",
        "root!:2 . third:2 . below:2 .",
      ],
      right: [
        ". . (chord):2 . (chord/ninth):2 .",
        ". . (chord):2 . (chord):2 .",
      ],
      beat,
      tip:
        "Première mesure : la neuvième colore le troisième temps. Seconde mesure : la basse marche en noires, fondamentale, tierce, puis une note d'approche vers l'accord suivant. Lève la pédale pour cette variante, ce sont les doigts qui tiennent les notes.",
    }),
  ],
  about:
    "Le « poum tchak tchak » de la valse, de Vienne au bal musette : la main gauche pose la basse sur le premier temps, la main droite répond par l'accord sur les deuxième et troisième.",
  tip:
    "Le premier temps porte tout le poids, les deux autres sont légers et un peu courts. Compte « UN deux trois » et laisse le bras retomber sur la basse.",
};
