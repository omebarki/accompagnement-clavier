// Boogie-woogie : la basse qui roule à la main gauche seule, huit croches à la mesure.
import { figure } from "./figure.js";

const beat = {
  kick: [0, 2],
  snare: [1, 3],
  hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((at) => (at % 1 ? { at, accent: "light" } : at)),
};

export default {
  id: "boogie-woogie",
  name: "Boogie-woogie",
  family: "blues",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 132,
  // Chord Progression selected along with the pattern.
  progression: "blues",
  swing: true,
  pedal: false,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      left: ["root! . fifth . sixth . fifth ."],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      left: ["root! third fifth sixth seventh sixth fifth third"],
      beat,
      tip:
        "La ligne monte par la tierce, la quinte et la sixte jusqu'à la septième, puis redescend : huit croches, sans trou. Travaille-la lentement jusqu'à pouvoir la jouer sans y penser, c'est la condition pour libérer la main droite.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      left: [
        "root! (octave) third (third+) fifth (fifth+) sixth (sixth+)",
        "root! (octave) seventh (seventh+) sixth (sixth+) fifth below",
      ],
      beat,
      tip:
        "Chaque note est doublée à l'octave par le pouce : la main reste ouverte et bascule du petit doigt au pouce. La première mesure monte, la seconde redescend depuis la septième et finit par une note d'approche vers l'accord suivant.",
    }),
  ],
  about:
    "La basse des pianistes de boogie des années trente et quarante : la main gauche seule fait rouler huit croches par mesure, en balançant, pendant que la droite reste libre pour les riffs.",
  tip:
    "La main gauche doit devenir automatique. Joue-la en boucle sur toute la grille de blues, les yeux fermés, avant d'essayer quoi que ce soit à la main droite.",
};
