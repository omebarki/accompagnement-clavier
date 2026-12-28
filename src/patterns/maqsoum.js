// Maqsoum : rythme de derbouka. Dum = basse à gauche, tak = accord à droite.
import { strokeVariant } from "./strokes.js";

export default {
  id: "maqsoum",
  name: "Maqsoum",
  family: "maghreb",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 100,
  // Chord Progression selected along with the pattern.
  progression: "hijaz",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D-T---T-D---T---"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D-T-tkT-D-tkT-tk"],
      tip:
        "Les « tak ka » de remplissage se jouent du bout des doigts, bien en dessous des trois taks du squelette, qui doivent rester les seuls qu'on remarque.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      bars: ["D-T-k-T-D-k-T-tk", "D-S-tkS-D-tkS-tk"],
      movingBass: true,
      tip:
        "Première mesure aérée, seconde mesure pleine avec les taks claqués. La basse passe à la quinte sur le deuxième dum : prépare le déplacement pendant les taks.",
    }),
  ],
  about:
    "Le rythme de base de la musique populaire égyptienne, joué à la derbouka dans tout le monde arabe. Au clavier, le dum grave devient la basse de la main gauche et le tak sec l'accord de la main droite.",
  tip:
    "Dis le rythme à voix haute, « dum tak, tak dum, tak », avant de le jouer. Le silence après le deuxième tak fait partie du rythme : ne le remplis pas.",
};
