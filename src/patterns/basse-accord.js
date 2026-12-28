// Basse + accord : la main gauche pose la basse, la droite répond par l'accord.
export default {
  id: "basse-accord",
  name: "Basse + accord",
  family: "bases",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 96,
  swing: false,
  pedal: false,
  // Un pattern se joue dans l'une de ses Variants ; celui-ci n'en a qu'une.
  variants: [
    {
      id: "base",
      name: "De base",
      bars: 1,
      subdivision: 1,
      left: [
        { at: 0, dur: 1, roles: ["root"], accent: "strong" },
        { at: 2, dur: 1, roles: ["fifth"] },
      ],
      right: [
        { at: 1, dur: 0.5, roles: "chord" },
        { at: 3, dur: 0.5, roles: "chord" },
      ],
      // Backing Beat, sur toute la durée de la Variant.
      beat: {
        kick: [0, 2],
        snare: [1, 3],
        hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
      },
    },
  ],
  about:
    "Le « poum-tchak » de la chanson, de la variété et de la country : la main gauche pose la basse sur les temps 1 et 3, la main droite répond par l'accord sur les temps 2 et 4.",
  tip:
    "Travaille d'abord la main gauche seule en comptant à voix haute, puis ajoute l'accord sans regarder ta main droite.",
};
