// Basse + accord : la main gauche pose la basse, la droite répond par l'accord.
import { figure } from "./figure.js";

// Backing Beat, le même sous les trois Variants : il ne bouge pas quand les mains s'enrichissent.
const beat = {
  kick: [0, 2],
  snare: [1, 3],
  hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
};

export default {
  id: "basse-accord",
  name: "Basse + accord",
  family: "ballade",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 96,
  swing: false,
  pedal: false,
  // Un pattern se joue dans l'une de ses Variants, écrites un mot par croche.
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      cap: { left: 2, right: 1 },
      left: ["root! . . . fifth . . ."],
      right: [". . chord . . . chord ."],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      cap: { left: 2, right: 1 },
      left: ["root! . . . fifth . . ."],
      right: [". . chord (chord) . . chord (chord)"],
      beat,
      tip:
        "Chaque accord est doublé d'un second, plus léger, sur le « et » : « poum tchak-a, poum tchak-a ». Le second se joue du poignet, sans reprendre d'élan.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      cap: { left: 2, right: 1 },
      left: [
        "root! . . . fifth . . .",
        "root! . . . fifth . third below",
      ],
      right: [
        ". . chord (chord) . . chord (chord)",
        ". . chord (chord) . . chord .",
      ],
      beat,
      tip:
        "À la fin de la seconde mesure, la basse marche vers l'accord suivant : la tierce, puis une note d'approche à un demi-ton de la prochaine fondamentale. La main droite se tait sur le dernier « et » pour la laisser passer.",
    }),
  ],
  about:
    "Le « poum-tchak » de la chanson, de la variété et de la country : la main gauche pose la basse sur les temps 1 et 3, la main droite répond par l'accord sur les temps 2 et 4.",
  tip:
    "Travaille d'abord la main gauche seule en comptant à voix haute, puis ajoute l'accord sans regarder ta main droite.",
};
