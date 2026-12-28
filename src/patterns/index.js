// Registre des Accompaniment Patterns. Pour en ajouter un : créer son fichier
// dans ce dossier, puis l'importer et l'ajouter à PATTERNS ci-dessous.

import alberti from "./alberti.js";
import ayoub from "./ayoub.js";
import baladi from "./baladi.js";
import basseAccord from "./basse-accord.js";
import malfouf from "./malfouf.js";
import maqsoum from "./maqsoum.js";
import masmoudiKabir from "./masmoudi-kabir.js";
import saidi from "./saidi.js";
import wahda from "./wahda.js";

export const FAMILIES = [
  { id: "bases", name: "Bases" },
  { id: "ballade", name: "Ballade et pop" },
  { id: "rythmes", name: "Rythmés" },
  { id: "maghreb", name: "Maghreb et oriental" },
];

export const PATTERNS = [basseAccord, alberti, maqsoum, baladi, saidi, wahda, malfouf, ayoub, masmoudiKabir];

export const patternById = (id) => PATTERNS.find((p) => p.id === id) ?? PATTERNS[0];
