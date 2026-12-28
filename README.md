# Accompagnement clavier

Un outil pour apprendre des patterns d'accompagnement au piano ou au clavier
arrangeur : on voit quelles touches chaque main joue, à quel moment, et on
l'entend.

## Lancer

```sh
./serve.sh
```

Puis ouvrir l'adresse affichée. L'appli ne s'ouvre pas au double-clic : voir
`docs/adr/0001-modules-es-sans-build.md`.

Raccourcis : espace pour lecture/pause, flèches gauche et droite pour avancer
frappe par frappe.

## Tester

```sh
node --test
```

## Ajouter un pattern

Créer un fichier dans `src/patterns/` sur le modèle de `basse-accord.js`, puis
l'ajouter à la liste dans `src/patterns/index.js`. Les tests vérifient que le
pattern reste sur le clavier dans toutes les tonalités.

Un pattern peut nommer une grille d'accords avec `progression` (par exemple
`"hijaz"` pour le maqsoum) : elle est sélectionnée en même temps que lui. Sans
ce champ, la grille en cours est conservée.

Le vocabulaire du projet est défini dans `GLOSSARY.md`.

## Son

`assets/acoustic_grand_piano-mp3.js` est la banque de piano FluidR3 GM au
format MIDI.js, issue de <https://github.com/gleitz/midi-js-soundfonts>.
