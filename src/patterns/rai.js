// Raï (wahrani) : les taks sur les temps, les dums à côté.
import { strokeVariant } from "./strokes.js";

export default {
  id: "rai",
  name: "Raï (wahrani)",
  family: "maghreb",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 96,
  // Chord Progression selected along with the pattern.
  progression: "andalouse",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["TD--T-D-TD--T-D-"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["TD-kT-DkTD-kT-D-"],
      tip:
        "Les ka sont des levées : chacun tombe juste avant un tak et le lance. Ils restent du bout des doigts, loin derrière les accords posés sur les temps.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      // Q : le dum part à la quinte.
      bars: ["TD-kS-Q-TD-kS-Qk", "TD-S--SQ-S--T-Qk"],
      tip:
        "Première mesure : les taks des temps 2 et 4 sont claqués et la basse alterne fondamentale et quinte. Seconde mesure : les accords passent à contre-courant, toutes les trois doubles croches, avant de retomber sur le quatrième temps. Travaille-la d'abord main droite seule.",
    }),
  ],
  about:
    "Le rythme du raï d'Oran, le wahrani, celui que tiennent la derbouka et la boîte à rythmes. Les taks marquent les quatre temps et les dums tombent à côté : le premier juste après le temps, le second sur le contretemps. Au clavier, la main droite pose l'accord sur chaque temps et la basse de la main gauche syncope.",
  tip:
    "Dis « tak-dum, tak, dum ». Commence main droite seule sur les quatre temps, puis glisse la basse : la première colle au temps, juste derrière l'accord, la seconde tombe entre deux accords.",
};
