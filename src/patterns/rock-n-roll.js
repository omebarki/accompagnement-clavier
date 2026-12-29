// Rock'n'roll : la basse marche, la main droite martèle l'accord en croches égales.
import { figure } from "./figure.js";

const beat = {
  kick: [0, 2, 2.5],
  snare: [1, 3],
  hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
};

export default {
  id: "rock-n-roll",
  name: "Rock'n'roll",
  family: "blues",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 152,
  // Chord Progression selected along with the pattern.
  progression: "blues",
  swing: false,
  pedal: false,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      left: ["root! . third . fifth . sixth ."],
      right: ["chord . chord . chord . chord ."],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      left: ["root! root third third fifth fifth sixth fifth"],
      right: ["chord (chord) chord! (chord) chord (chord) chord! (chord)"],
      beat,
      tip:
        "Tout passe en croches, et en croches égales : c'est ce qui sépare le rock'n'roll du shuffle. La basse double chaque note, la main droite martèle en appuyant les temps 2 et 4.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      left: [
        "root! root third third fifth fifth sixth sixth",
        "root! root seventh seventh sixth sixth fifth below",
      ],
      right: [
        "chord! chord chord chord root/fourth/sixth! root/fourth/sixth chord chord",
        "chord! chord chord chord root/fourth/sixth! root/fourth/sixth chord! .",
      ],
      beat,
      tip:
        "Au troisième temps la main droite glisse sur l'accord voisin, la tierce vers la quarte et la quinte vers la sixte, puis revient : c'est le geste des pianistes de rock des années cinquante. La basse redescend depuis la septième dans la seconde mesure et finit par une note d'approche.",
    }),
  ],
  about:
    "Le piano de rock des années cinquante : une basse de boogie jouée en croches égales, et par-dessus l'accord martelé sans relâche à la main droite.",
  tip:
    "Le martèlement vient du poignet, pas de l'avant-bras, et la main reste collée aux touches. Commence bien en dessous du tempo : à 152, la moindre crispation se paie en quelques mesures.",
};
