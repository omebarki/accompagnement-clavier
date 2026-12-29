// Kabyle 4/4 : les taks sur les temps 2 et 4, un dum syncopé avant le troisième.
// Aucune source écrite : le squelette est proposé de mémoire, et c'est
// l'oreille de l'utilisateur qui le valide ou le corrige.
import { strokeVariant } from "./strokes.js";

export default {
  id: "kabyle-4-4",
  name: "Kabyle (4/4)",
  family: "maghreb",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 100,
  // Chord Progression selected along with the pattern.
  progression: "i-vii",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D---T-D-D---T---"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D--kT-D-D--kT-k-"],
      tip:
        "Les ka sont des levées : deux d'entre eux tombent juste avant un tak et le lancent, le dernier relance la mesure. Ils restent du bout des doigts, loin derrière les accords des temps 2 et 4.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      // Q : le dum part à la quinte.
      bars: ["D--kS-Q-D--kS-tk", "D--kS-Q-D-SkS-Qk"],
      tip:
        "Les taks des temps 2 et 4 sont claqués et le dum syncopé part à la quinte. Seconde mesure : un « slap-ka » s'ajoute au troisième temps, puis la basse reprend la quinte en fin de mesure pour ramener à la fondamentale.",
    }),
  ],
  about:
    "Le rythme à quatre temps de la chanson kabyle moderne. Les taks tombent sur les temps 2 et 4, les dums sur 1 et 3, et un troisième dum, syncopé, se glisse sur le contretemps du deuxième temps et pousse vers le troisième.",
  tip:
    "Dis « dum, tak-dum, dum, tak ». Commence par poser l'accord sur 2 et 4 et la basse sur 1 et 3, puis ajoute le dum du contretemps : il est collé au dum du troisième temps, comme un élan.",
};
