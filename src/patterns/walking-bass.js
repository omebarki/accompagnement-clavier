// Walking bass : la basse marche en noires à la main gauche, la droite ponctue.
import { figure } from "./figure.js";

const beat = {
  ride: [0, 1, { at: 1.5, accent: "light" }, 2, 3, { at: 3.5, accent: "light" }],
  hat: [1, 3],
  kick: [{ at: 0, accent: "light" }, { at: 2, accent: "light" }],
};

export default {
  id: "walking-bass",
  name: "Walking bass",
  family: "jazz",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 112,
  // Chord Progression selected along with the pattern.
  progression: "anatole",
  swing: true,
  pedal: false,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 1,
      left: ["root! third fifth third"],
      right: ["chord . . ."],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      left: ["root! . third . fifth . below ."],
      right: ["chord . . chord:1 . . . ."],
      beat,
      tip:
        "Le quatrième temps n'est plus une note de l'accord : c'est une note d'approche, à un demi-ton de la fondamentale qui arrive. La main droite prend le rythme du charleston par-dessus.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      left: [
        "root! . third . fifth . below .",
        "root! . fifth . third . above .",
        "root! . third . fifth (fifth) below .",
        "octave! . seventh . fifth . below .",
      ],
      right: [
        "chord! . . chord:1 . . . .",
        ". . chord:1 . . . . >third/fifth/seventh/ninth",
        ". . . chord:1 . . chord:1 .",
        "third/fifth/seventh/ninth . . . . chord:1 . .",
      ],
      beat,
      tip:
        "Quatre mesures, quatre dessins : la basse monte, redescend avec une approche par le haut, glisse une croche légère avant le quatrième temps, puis descend depuis l'octave par la septième. La main droite ne joue jamais deux fois au même endroit, et anticipe un accord à la fin de la deuxième mesure.",
    }),
  ],
  about:
    "La basse du contrebassiste de jazz, reprise à la main gauche : une note par temps, qui dessine l'accord et conduit au suivant. C'est ce qui permet à un pianiste seul de faire entendre toute la section rythmique.",
  tip:
    "Chaque noire dure tout son temps et se lie à la suivante, sans trou ni accent. Vise la fondamentale du premier temps : les trois autres notes ne sont qu'un chemin pour y arriver.",
};
