// Ayoub (zar) : rythme de transe à deux temps, dum, dum-tak.
import { strokeVariant } from "./strokes.js";

export default {
  id: "ayoub",
  name: "Ayoub",
  family: "maghreb",
  meter: { beats: 2, unit: 4, pulse: 1 },
  tempo: 100,
  // Chord Progression selected along with the pattern.
  progression: "un-accord-mineur",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D---D-T-"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D--kD-T-"],
      tip:
        "Le ka est une levée : il tombe juste avant le deuxième dum et le lance.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      bars: ["D-kkD-S-", "DktkDtkt"],
      movingBass: true,
      tip:
        "Première mesure avec la levée doublée et le tak claqué, seconde mesure entièrement remplie. Le deuxième dum prend la quinte.",
    }),
  ],
  about:
    "Le rythme du zar, la cérémonie de transe, qu'on retrouve aussi dans la danse. Court et obstiné, il tourne sur une seule harmonie : un dum sur chaque temps, le second suivi d'un tak.",
  tip:
    "Dis « dum, dum-tak » sans jamais ralentir : c'est sa régularité qui fait la transe. Travaille-le longtemps sur un seul accord.",
};
