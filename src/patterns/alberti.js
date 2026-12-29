// Basse d'Alberti : l'accord égrené à la main gauche, grave, aigu, milieu, aigu.
import { figure } from "./figure.js";

const beat = {
  kick: [0, 2],
  hat: [0, 1, 2, 3],
};

export default {
  id: "alberti",
  name: "Basse d'Alberti",
  family: "classique",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 100,
  // Chord Progression selected along with the pattern.
  progression: "cadence",
  swing: false,
  pedal: false,
  // Jouée une octave plus haut que les autres basses, sinon elle bourdonne.
  register: { left: 1 },
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      left: ["root (fifth) (third) (fifth) root (fifth) (third) (fifth)"],
      beat,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 4,
      // La note grave est tenue sous les trois autres : la basse chante.
      left: ["root:4 (fifth) (third) (fifth) root:4 (fifth) (third) (fifth) root:4 (fifth) (third) (fifth) root:4 (fifth) (third) (fifth)"],
      beat,
      tip:
        "La même figure en doubles croches, comme dans un allegro de sonate. Garde le petit doigt enfoncé sur la note grave pendant que les trois autres notes tournent : c'est elle qui chante.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 4,
      left: [
        "root:4 (fifth) (third) (fifth) root:4 (fifth) (third) (fifth) root:4 (fifth) (third+) (fifth) root:4 (fifth) (third+) (fifth)",
        "root:4 (fifth) (third) (fifth) root:4 (fifth) (third) (fifth) root (third) (fifth) (octave) (fifth) (third) root below",
      ],
      beat,
      tip:
        "Dans la première mesure la tierce monte d'une octave : la main s'ouvre sur une dixième et roule au lieu de rester posée. La seconde mesure se termine par un arpège qui monte puis redescend, et par une note d'approche qui conduit à l'accord suivant.",
    }),
  ],
  about:
    "Elle porte le nom de Domenico Alberti, compositeur du XVIIIe siècle, et revient souvent dans les sonates de Mozart et de Haydn. La main gauche égrène l'accord dans l'ordre grave, aigu, milieu, aigu.",
  tip:
    "Garde le poignet souple et le pouce léger : c'est la note grave qui porte, les trois autres doivent murmurer.",
};
