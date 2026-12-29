// Registre des Accompaniment Patterns. Pour en ajouter un : créer son fichier
// dans ce dossier, puis l'importer et l'ajouter à PATTERNS ci-dessous.

import alaoui from "./alaoui.js";
import alberti from "./alberti.js";
import ayoub from "./ayoub.js";
import baladi from "./baladi.js";
import basseAccord from "./basse-accord.js";
import berouali from "./berouali.js";
import goubahi from "./goubahi.js";
import kabyle24 from "./kabyle-2-4.js";
import kabyle44 from "./kabyle-4-4.js";
import kabyle68 from "./kabyle-6-8.js";
import malfouf from "./malfouf.js";
import maqsoum from "./maqsoum.js";
import masmoudiKabir from "./masmoudi-kabir.js";
import rai from "./rai.js";
import rumba from "./rumba.js";
import saidi from "./saidi.js";
import wahda from "./wahda.js";

export const FAMILIES = [
  { id: "bases", name: "Bases" },
  { id: "ballade", name: "Ballade et pop" },
  { id: "rythmes", name: "Rythmés" },
  { id: "maghreb", name: "Maghreb et oriental" },
];

export const PATTERNS = [
  basseAccord, alberti,
  maqsoum, baladi, saidi, wahda, malfouf, ayoub, masmoudiKabir,
  rai, alaoui, berouali, goubahi, kabyle68, kabyle24, kabyle44, rumba,
];

export const patternById = (id) => PATTERNS.find((p) => p.id === id) ?? PATTERNS[0];
