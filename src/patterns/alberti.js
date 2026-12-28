// Basse d'Alberti : l'accord égrené à la main gauche, grave, aigu, milieu, aigu.
export default {
  id: "alberti",
  name: "Basse d'Alberti",
  family: "bases",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 100,
  swing: false,
  pedal: false,
  // Jouée une octave plus haut que les autres basses, sinon elle bourdonne.
  register: { left: 1 },
  variants: [
    {
      id: "base",
      name: "De base",
      bars: 1,
      subdivision: 2,
      left: [
        { at: 0, dur: 0.5, roles: ["root"] },
        { at: 0.5, dur: 0.5, roles: ["fifth"], accent: "light" },
        { at: 1, dur: 0.5, roles: ["third"], accent: "light" },
        { at: 1.5, dur: 0.5, roles: ["fifth"], accent: "light" },
        { at: 2, dur: 0.5, roles: ["root"] },
        { at: 2.5, dur: 0.5, roles: ["fifth"], accent: "light" },
        { at: 3, dur: 0.5, roles: ["third"], accent: "light" },
        { at: 3.5, dur: 0.5, roles: ["fifth"], accent: "light" },
      ],
      right: [],
      beat: {
        kick: [0, 2],
        hat: [0, 1, 2, 3],
      },
    },
  ],
  about:
    "Elle porte le nom de Domenico Alberti, compositeur du XVIIIe siècle, et revient souvent dans les sonates de Mozart et de Haydn. La main gauche égrène l'accord dans l'ordre grave, aigu, milieu, aigu.",
  tip:
    "Garde le poignet souple et le pouce léger : c'est la note grave qui porte, les trois autres doivent murmurer.",
};
