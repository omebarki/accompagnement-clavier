// Shuffle : la main gauche balance quinte et sixte sur la fondamentale, en croches ternaires.
import { figure } from "./figure.js";

const beat = {
  kick: [0, 2],
  snare: [1, 3],
  hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((at) => (at % 1 ? { at, accent: "light" } : at)),
};

export default {
  id: "shuffle",
  name: "Shuffle",
  family: "blues",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 96,
  // Chord Progression selected along with the pattern.
  progression: "blues",
  swing: true,
  pedal: false,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      left: ["root/fifth! . root/sixth . root/fifth . root/sixth ."],
      right: ["chord . . . . . . ."],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      cap: { right: 1 },
      left: ["root/fifth! (root/fifth) root/sixth (root/sixth) root/fifth (root/fifth) root/sixth (root/sixth)"],
      right: [". . chord! . . (chord) chord! ."],
      beat,
      tip:
        "Chaque position de la main gauche est jouée deux fois, « long, court » : c'est le balancement ternaire. La main droite ne tient plus l'accord, elle le plaque sec sur les temps 2 et 4, avec un rappel léger avant le 4.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      cap: { right: 1 },
      left: [
        "root/fifth! (root/fifth) root/sixth (root/sixth) root/seventh (root/seventh) root/sixth (root/sixth)",
        "root/fifth! (root/fifth) root/sixth (root/sixth) root/seventh (root/seventh) root/sixth below",
      ],
      right: [
        ". . chord! . . (chord) chord! .",
        ". . third/fifth/seventh/ninth! . . (third/fifth/seventh/ninth) chord! .",
      ],
      beat,
      tip:
        "Le petit doigt monte jusqu'à la septième au troisième temps : quinte, sixte, septième, sixte. Dans la seconde mesure la main droite lâche la fondamentale pour la neuvième, et la basse termine par une note d'approche vers l'accord suivant.",
    }),
  ],
  about:
    "Le balancement du blues de Chicago : la main gauche garde la fondamentale et fait alterner au-dessus la quinte et la sixte, en croches « long, court ». La main droite ponctue par l'accord.",
  tip:
    "Les croches ne sont pas égales : la première dure deux tiers du temps, la seconde un tiers. Dis « doum-da, doum-da » avant de jouer, et écoute la batterie pour caler le balancement.",
};
