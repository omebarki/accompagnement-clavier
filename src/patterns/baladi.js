// Baladi (masmoudi saghir) : le maqsoum avec deux dums pour commencer.
import { strokeVariant } from "./strokes.js";

export default {
  id: "baladi",
  name: "Baladi",
  family: "maghreb",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 88,
  // Chord Progression selected along with the pattern.
  progression: "hijaz-iv",
  swing: false,
  pedal: false,
  variants: [
    strokeVariant({
      id: "squelette",
      name: "Squelette",
      bars: ["D-D---T-D---T---"],
    }),
    strokeVariant({
      id: "rempli",
      name: "Rempli",
      bars: ["D-D-tkT-D-tkT-tk"],
      tip:
        "Garde les deux dums d'ouverture bien égaux et lourds ; le remplissage ne commence qu'après eux.",
    }),
    strokeVariant({
      id: "orne",
      name: "Orné",
      bars: ["D-D-t-S-D-t-S-tk", "DkD-tktkD-tkT-tk"],
      movingBass: true,
      tip:
        "La première mesure est la forme classique égyptienne, avec ses taks claqués ; la seconde glisse un ka entre les deux dums. La basse descend à la quinte sur le deuxième dum.",
    }),
  ],
  about:
    "Appelé aussi masmoudi saghir, le « petit masmoudi ». C'est le rythme terrien des danses populaires d'Égypte : un maqsoum qui s'ouvre sur deux dums, joué plus lentement et plus lourdement.",
  tip:
    "Dis « dum dum, tak dum, tak ». Les deux dums du début se jouent posés, sans presser : c'est leur poids qui fait le baladi.",
};
