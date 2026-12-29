// Reggae : l'accord sec sur les contretemps, la basse qui chante en dessous.
import { figure } from "./figure.js";

// Le « one drop » : rien sur le premier temps, la grosse caisse et le bord de caisse ensemble.
const beat = {
  kick: [1, 3],
  rim: [1, 3],
  hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((at) => (at % 1 ? at : { at, accent: "light" })),
};

export default {
  id: "reggae",
  name: "Reggae",
  family: "latin",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 76,
  // Chord Progression selected along with the pattern.
  progression: "i-vii",
  swing: false,
  pedal: false,
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      cap: { left: 3, right: 0.5 },
      left: ["root! . . . root . . ."],
      right: [". chord . chord . chord . chord"],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      cap: { left: 3, right: 0.5 },
      left: ["root! . . root fifth . . (fifth)"],
      right: [". chord . chord . chord . chord"],
      beat,
      tip:
        "La basse devient une petite phrase : la fondamentale, reprise juste avant le troisième temps, puis la quinte. Elle chante, large et posée, pendant que la main droite reste sèche.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 4,
      cap: { left: 5, right: 0.6 },
      left: [
        "root! . . . . . root . fifth . . . . . (fifth) .",
        "root! . . . . . root . third . . . fifth . below .",
      ],
      right: [
        ". . chord (chord) . . chord (chord) . . chord (chord) . . chord (chord)",
        ". . chord (chord) . . chord (chord) . . chord (chord) . . chord (chord)",
      ],
      beat,
      tip:
        "Chaque contretemps est doublé d'une double croche légère, « tchak-a » : le poignet rebondit, il ne frappe pas deux fois. La basse de la seconde mesure monte par la tierce et la quinte, puis une note d'approche vers l'accord suivant.",
    }),
  ],
  about:
    "Le « skank » du reggae : la main droite plaque l'accord, très court, sur chaque contretemps, et ne joue jamais sur les temps. La main gauche tient la basse, qui porte la mélodie du morceau.",
  tip:
    "Tape les quatre temps du pied et ne joue que quand le pied est en l'air. L'accord est lâché aussitôt joué : c'est le silence sur les temps qui fait le reggae.",
};
