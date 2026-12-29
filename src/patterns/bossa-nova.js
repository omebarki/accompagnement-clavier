// Bossa nova : la basse à la blanche, l'accord sur la clave, en deux mesures.
import { figure } from "./figure.js";

// Deux mesures : la clave de la bossa au bord de la caisse claire.
const beat = {
  rim: [0, 1.5, 3, 5, 6.5],
  kick: [0, 1.5, 2, 3.5, 4, 5.5, 6, 7.5].map((at) => (at % 2 ? { at, accent: "light" } : at)),
  hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5].map((at) => ({ at, accent: "light" })),
};

export default {
  id: "bossa-nova",
  name: "Bossa nova",
  family: "latin",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 126,
  // Chord Progression selected along with the pattern.
  progression: "ii-v-i",
  swing: false,
  pedal: false,
  // La figure dure deux mesures, comme la clave : même le squelette.
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      cap: { left: 3, right: 2 },
      left: ["root! . . . fifth . . .", "root! . . . fifth . . ."],
      right: ["chord . . chord . . chord .", ". . chord . . chord . ."],
      beat,
      beatBars: 2,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      cap: { left: 3, right: 2 },
      left: ["root! . . (root) fifth . . (fifth)", "root! . . (root) fifth . . (fifth)"],
      right: ["chord . . chord . . chord .", ". . chord . . chord . ."],
      beat,
      beatBars: 2,
      tip:
        "La basse ajoute une croche légère avant chaque temps fort : « poum… pa-poum… pa ». C'est le pouce du guitariste. La main droite garde exactement la clave du squelette.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      cap: { left: 3, right: 2 },
      left: ["root! . . (root) fifth . . >(root)", "root! . . (root) fifth . . >(root)"],
      right: [
        "third/fifth/seventh/ninth . . third/fifth/seventh/ninth . . . >third/fifth/seventh/ninth",
        ". . third/fifth/seventh/ninth . . third/fifth/seventh/ninth . .",
      ],
      beat,
      beatBars: 2,
      tip:
        "La main droite laisse la fondamentale à la basse et prend la neuvième. Son troisième accord avance d'une croche : il joue déjà l'accord de la seconde mesure, dessiné en hachures. La dernière croche de la basse annonce elle aussi la fondamentale qui vient.",
    }),
  ],
  about:
    "L'accompagnement de la bossa nova, adapté de la guitare de João Gilberto : la main gauche fait le pouce, la fondamentale puis la quinte, la main droite plaque l'accord sur une clave de deux mesures, à côté des temps.",
  tip:
    "Rien n'est appuyé : la bossa se joue doucement, près des touches. Installe d'abord la basse seule, régulière comme une respiration, puis pose les accords dessus en comptant les croches.",
};
