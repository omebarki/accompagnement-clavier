// Maqsoum : rythme de derbouka. Dum = basse à gauche, tak = accord à droite.
export default {
  id: "maqsoum",
  name: "Maqsoum",
  family: "maghreb",
  meter: { beats: 4, unit: 4, pulse: 1 },
  bars: 1,
  subdivision: 2,
  tempo: 100,
  // Chord Progression selected along with the pattern.
  progression: "hijaz",
  swing: false,
  pedal: false,
  left: [
    { at: 0, dur: 0.5, roles: ["root", "octave"], accent: "strong" },
    { at: 2, dur: 0.5, roles: ["root", "octave"] },
  ],
  right: [
    { at: 0.5, dur: 0.4, roles: "chord" },
    { at: 1.5, dur: 0.4, roles: "chord" },
    { at: 3, dur: 0.5, roles: "chord" },
  ],
  beat: {
    dum: [0, 2],
    tak: [0.5, 1.5, 3],
  },
  spoken: ["Dum", "Tak", "", "Tak", "Dum", "", "Tak", ""],
  about:
    "Le rythme de base de la musique populaire égyptienne, joué à la derbouka dans tout le monde arabe. Au clavier, le dum grave devient la basse de la main gauche et le tak sec l'accord de la main droite.",
  tip:
    "Dis le rythme à voix haute, « dum tak, tak dum, tak », avant de le jouer. Le silence après le deuxième tak fait partie du rythme : ne le remplis pas.",
};
