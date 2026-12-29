// Stride : la main gauche seule saute de la basse à l'accord, « poum tchak ».
import { figure } from "./figure.js";

// La cymbale du jazz : « ding, ding-a-ding », la charleston au pied sur 2 et 4.
const beat = {
  ride: [0, 1, { at: 1.5, accent: "light" }, 2, 3, { at: 3.5, accent: "light" }],
  hat: [1, 3],
  kick: [{ at: 0, accent: "light" }, { at: 2, accent: "light" }],
};

export default {
  id: "stride",
  name: "Stride",
  family: "jazz",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 104,
  // Chord Progression selected along with the pattern.
  progression: "anatole",
  swing: true,
  pedal: false,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 1,
      left: ["root! (chord+) fifth (chord+)"],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 1,
      left: ["root/third+! (chord+) fifth (chord+)"],
      beat,
      tip:
        "La basse du premier temps devient une dixième : la fondamentale au petit doigt, la tierce une octave plus haut au pouce. Si ta main ne la couvre pas, brise-la, la fondamentale un rien avant le temps et la tierce dessus.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 1,
      left: [
        "root/third+! (chord+) fifth (chord+)",
        "root/third+! (chord+) third below",
      ],
      beat,
      tip:
        "Dans la seconde mesure, la main ne remonte pas à l'accord après le troisième temps : la basse marche, tierce puis note d'approche, et arrive sur la fondamentale de l'accord suivant. C'est la relance des pianistes de Harlem.",
    }),
  ],
  about:
    "Le piano de Harlem des années vingt, héritier du ragtime : la main gauche seule fait à la fois la basse et l'harmonie, en sautant du grave, sur les temps 1 et 3, à l'accord plaqué au milieu du clavier, sur les temps 2 et 4.",
  tip:
    "Le saut se prépare : dès que la basse est jouée, la main part vers l'accord sans attendre le temps. Travaille-le lentement en regardant la main, puis sans la regarder.",
};
