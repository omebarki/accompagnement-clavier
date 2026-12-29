// Registre des Accompaniment Patterns. Pour en ajouter un : créer son fichier
// dans ce dossier, puis l'importer et l'ajouter à PATTERNS ci-dessous.

import accordsCroches from "./accords-croches.js";
import alaoui from "./alaoui.js";
import alberti from "./alberti.js";
import arpegeBallade from "./arpege-ballade.js";
import ayoub from "./ayoub.js";
import baladi from "./baladi.js";
import basseAccord from "./basse-accord.js";
import berouali from "./berouali.js";
import boogieWoogie from "./boogie-woogie.js";
import bossaNova from "./bossa-nova.js";
import charleston from "./charleston.js";
import goubahi from "./goubahi.js";
import kabyle24 from "./kabyle-2-4.js";
import kabyle44 from "./kabyle-4-4.js";
import kabyle68 from "./kabyle-6-8.js";
import malfouf from "./malfouf.js";
import maqsoum from "./maqsoum.js";
import masmoudiKabir from "./masmoudi-kabir.js";
import montuno from "./montuno.js";
import popSyncopee from "./pop-syncopee.js";
import rai from "./rai.js";
import reggae from "./reggae.js";
import rockNRoll from "./rock-n-roll.js";
import rumba from "./rumba.js";
import saidi from "./saidi.js";
import shuffle from "./shuffle.js";
import slow128 from "./slow-12-8.js";
import stride from "./stride.js";
import valse from "./valse.js";
import walkingBass from "./walking-bass.js";
import wahda from "./wahda.js";

// A Pattern Family names a musical world, never a level: the level is the Variant.
export const FAMILIES = [
  { id: "classique", name: "Classique" },
  { id: "ballade", name: "Ballade et pop" },
  { id: "blues", name: "Blues et boogie" },
  { id: "jazz", name: "Jazz" },
  { id: "latin", name: "Latin et reggae" },
  { id: "maghreb", name: "Maghreb et oriental" },
];

export const PATTERNS = [
  alberti, valse,
  basseAccord, arpegeBallade, accordsCroches, popSyncopee, slow128,
  shuffle, boogieWoogie, rockNRoll,
  stride, charleston, walkingBass,
  bossaNova, montuno, reggae,
  maqsoum, baladi, saidi, wahda, malfouf, ayoub, masmoudiKabir,
  rai, alaoui, berouali, goubahi, kabyle68, kabyle24, kabyle44, rumba,
];

export const patternById = (id) => PATTERNS.find((p) => p.id === id) ?? PATTERNS[0];
