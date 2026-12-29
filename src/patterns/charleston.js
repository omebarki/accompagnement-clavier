// Charleston : l'accord sur le premier temps, puis sur le « et » du deuxième.
import { figure } from "./figure.js";

const beat = {
  ride: [0, 1, { at: 1.5, accent: "light" }, 2, 3, { at: 3.5, accent: "light" }],
  hat: [1, 3],
  kick: [{ at: 0, accent: "light" }, { at: 2, accent: "light" }],
};

export default {
  id: "charleston",
  name: "Charleston",
  family: "jazz",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 120,
  // Chord Progression selected along with the pattern.
  progression: "anatole",
  swing: true,
  pedal: false,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      cap: { left: 3 },
      left: ["root! . . . fifth . . ."],
      right: ["chord . . chord:1 . . . ."],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      cap: { left: 3 },
      left: ["root! . . . fifth . . ."],
      right: ["chord! . . chord:1 . . (chord):1 ."],
      beat,
      tip:
        "Un troisième accord, léger et court, répond sur le quatrième temps. Les deux premiers gardent leur caractère : le premier long et appuyé, le second sec, juste après le deuxième temps.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      cap: { left: 3 },
      left: [
        "root! . . . fifth . . .",
        "root! . . . fifth . below .",
      ],
      right: [
        "third/fifth/seventh/ninth! . . third/fifth/seventh/ninth:1 . . . >chord",
        ". . . chord:1 . . (chord):1 .",
      ],
      beat,
      tip:
        "Première mesure : la main droite laisse la fondamentale à la basse et prend la neuvième. Sur la dernière croche, elle joue déjà l'accord suivant, dessiné en hachures, et ne rejoue rien sur le premier temps. La basse finit la seconde mesure par une note d'approche.",
    }),
  ],
  about:
    "Le rythme d'accompagnement le plus courant du jazz, qui porte le nom de la danse des années vingt : un accord long sur le premier temps, un accord bref sur le « et » du deuxième. La main gauche pose la basse à la blanche.",
  tip:
    "Chante « daaa… dat » en claquant des doigts sur les temps 2 et 4. Le second accord tombe après le temps, sur la croche ternaire, jamais dessus.",
};
