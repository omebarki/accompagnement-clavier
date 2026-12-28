// Registre des Accompaniment Patterns. Pour en ajouter un : créer son fichier
// dans ce dossier, puis l'importer et l'ajouter à PATTERNS ci-dessous.

import alberti from "./alberti.js";
import basseAccord from "./basse-accord.js";
import maqsoum from "./maqsoum.js";

export const FAMILIES = [
  { id: "bases", name: "Bases" },
  { id: "ballade", name: "Ballade et pop" },
  { id: "rythmes", name: "Rythmés" },
  { id: "maghreb", name: "Maghreb et oriental" },
];

export const PATTERNS = [basseAccord, alberti, maqsoum];

export const patternById = (id) => PATTERNS.find((p) => p.id === id) ?? PATTERNS[0];
