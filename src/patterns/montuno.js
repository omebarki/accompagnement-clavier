// Montuno : l'accord égrené et syncopé de la salsa, sur deux mesures.
import { figure } from "./figure.js";

// Deux mesures : la clave de son 2-3, la basse du tumbao à la grosse caisse.
const beat = {
  rim: [1, 2, 4, 5.5, 7],
  kick: [1.5, 3, 5.5, 7],
  hat: [0, 1, 2, 3, 4, 5, 6, 7],
};

export default {
  id: "montuno",
  name: "Montuno",
  family: "latin",
  meter: { beats: 4, unit: 4, pulse: 1 },
  tempo: 160,
  // Chord Progression selected along with the pattern.
  progression: "i-iv-v-iv",
  swing: false,
  pedal: false,
  // La figure dure deux mesures, comme la clave : même le squelette.
  variants: [
    figure({
      id: "squelette",
      name: "Squelette",
      subdivision: 2,
      cap: { left: 2, right: 1 },
      left: ["root! . . fifth . . root .", "root! . . fifth . . root ."],
      right: ["chord . chord chord . chord . chord", ". chord . chord . chord . chord"],
      beat,
      beatBars: 2,
    }),
    figure({
      id: "rempli",
      name: "Rempli",
      subdivision: 2,
      left: [". . . fifth . . >root .", ". . . fifth . . >root ."],
      right: [
        "root! . third/fifth root . third/fifth . >root",
        ". third/fifth . root . third/fifth . >root",
      ],
      beat,
      beatBars: 2,
      tip:
        "L'accord s'ouvre : la fondamentale seule, puis la tierce et la quinte ensemble. La dernière croche de chaque mesure joue déjà la fondamentale suivante. La basse ne joue plus le premier temps : elle arrive sur le quatrième avec la fondamentale de l'accord qui vient, et la tient.",
    }),
    figure({
      id: "orne",
      name: "Orné",
      subdivision: 2,
      left: [". . . fifth . (sixth) >root .", ". . . fifth . (sixth) >root ."],
      right: [
        "root! . third/fifth root . third/sixth . >root",
        ". third/fifth . root . third/sixth . >root",
      ],
      beat,
      beatBars: 2,
      tip:
        "La sixte remplace la quinte une fois sur deux à la main droite, et la basse la glisse juste avant d'arriver : c'est la couleur du son cubain. Les deux mains ne tombent presque jamais ensemble, garde la clave dans l'oreille.",
    }),
  ],
  about:
    "La figure de piano de la salsa et du son cubain : l'accord égrené sur deux mesures, presque entièrement à côté des temps, pendant que la basse joue le tumbao. Tout s'aligne sur la clave, que la batterie fait entendre.",
  tip:
    "Frappe la clave dans tes mains avant de jouer, et travaille très lentement, mains séparées. La première mesure part sur le temps, la seconde ne le touche jamais.",
};
