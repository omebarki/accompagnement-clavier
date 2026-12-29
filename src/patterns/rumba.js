// Rumba : l'adaptation arabe de la rumba, deux dums et un tak syncopé.
import { strokeVariant } from "./strokes.js";

export default {
  id: "rumba",
  name: "Rumba",
  family: "maghreb",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 100,
  // Chord Progression selected along with the pattern.
  progression: "andalouse",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D-----T-----D---"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D-k-t-T-k-t-D-k-"],
      tip:
        "La main droite joue toutes les croches que la basse lui laisse, comme une guitare qui gratte. Une seule ressort : le tak du squelette, entre le deuxième et le troisième temps.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      // Q : le dum part à la quinte.
      bars: ["D-tkt-S-tkt-Q-tk", "D-tkt-Q-tkt-Q-tk"],
      tip:
        "Première mesure : le tak syncopé est claqué et le second dum prend la quinte. Seconde mesure : la basse joue les trois appuis à elle seule, fondamentale puis deux quintes, et la main droite ne garde que le remplissage.",
    }),
  ],
  about:
    "L'adaptation arabe de la rumba latino-américaine, entrée dans la chanson orientale dans les années 1930. Deux dums, sur les temps 1 et 4, et entre eux un tak syncopé : la mesure se découpe en trois, trois et deux croches.",
  tip:
    "Dis « dum… tak… dum » en comptant les croches par 3, 3 et 2. Le tak tombe entre le deuxième et le troisième temps : ne le laisse pas glisser sur le temps.",
};
