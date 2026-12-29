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

Un pattern qui a plusieurs variantes (Squelette, Rempli, Orné pour les rythmes
orientaux) les propose à côté de son nom. Changer de variante garde le tempo,
la grille et la tonalité, et chaque pattern se rouvre sur la dernière variante
travaillée.

## Tester

```sh
node --test
```

## Ajouter un pattern

Créer un fichier dans `src/patterns/` sur le modèle de `basse-accord.js`, puis
l'ajouter à la liste dans `src/patterns/index.js`. Les tests vérifient que le
pattern reste sur le clavier dans toutes les tonalités.

Un pattern liste ses variantes dans `variants` : chacune a son `id`, son `name`,
sa durée `bars` (1, 2 ou 4 mesures), ses deux mains et, si l'on veut, sa
batterie `beat`, écrite sur toute sa durée.

Un rythme de derbouka s'écrit plus court, sur le modèle de `maqsoum.js` : une
chaîne par mesure, un caractère par double croche, par exemple
`"D-T-tkT-D-tkT-tk"` (`D` dum, `T` tak, `t` et `k` tak et ka légers, `S` slap,
`-` rien). Les deux mains, la batterie et les frappes dites en découlent ;
`movingBass` envoie à la quinte les dums qui ne sont pas sur le premier temps,
et `Q` écrit un dum à la quinte là où on le veut (voir `rai.js`).
Le détail est en tête de `src/patterns/strokes.js`.

Un rythme en 6/8 s'écrit de la même façon avec `unit: 8` : douze caractères
par mesure, sur le modèle de `berouali.js`.

Sous un pattern à 2/4, chaque accord de la grille dure deux mesures.

Un pattern peut nommer une grille d'accords avec `progression` (par exemple
`"hijaz"` pour le maqsoum) : elle est sélectionnée en même temps que lui. Sans
ce champ, la grille en cours est conservée.

Le vocabulaire du projet est défini dans `GLOSSARY.md`.

## Son

`assets/acoustic_grand_piano-mp3.js` est la banque de piano FluidR3 GM au
format MIDI.js, issue de <https://github.com/gleitz/midi-js-soundfonts>.
