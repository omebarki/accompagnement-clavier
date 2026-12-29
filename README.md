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

Chaque pattern se joue dans l'une de ses trois variantes, proposées à côté de
son nom : Squelette, Rempli, Orné. Changer de variante garde le tempo, la
grille et la tonalité, et chaque pattern se rouvre sur la dernière variante
travaillée.

## Tester

```sh
node --test
```

## Ajouter un pattern

Créer un fichier dans `src/patterns/` sur le modèle de `basse-accord.js`, puis
l'ajouter à la liste dans `src/patterns/index.js`. Les tests vérifient que le
pattern reste sur le clavier dans toutes les tonalités.

Un pattern liste ses trois variantes dans `variants`. Chacune s'écrit avec
`figure`, une chaîne par mesure et par main, un mot par case ; `subdivision`
dit combien de cases compte un temps (2 : huit mots pour une mesure à 4/4).

```js
figure({
  id: "orne", name: "Orné", subdivision: 2,
  left:  ["root/octave! . . root . . fifth >root/octave", ". . . root . . fifth below"],
  right: ["chord . (chord) chord . (chord) chord >chord", ". . (chord) root/fourth/fifth . (chord) chord (chord)"],
  beat,
})
```

| Mot | Sens |
|---|---|
| `.` | rien de nouveau, ce qui sonne continue |
| `root`, `third+`, `fifth-` | un Chord Role (`root`, `third`, `fourth`, `fifth`, `sixth`, `seventh`, `octave`, `ninth`), déplacé d'une octave par `+` ou `-` |
| `root/octave` | plusieurs rôles frappés ensemble |
| `chord`, `chord+` | toutes les notes de l'accord, ici ou une octave plus haut |
| `chord/ninth` | l'accord avec une couleur ajoutée |
| `below`, `above` | une Approach Note, un demi-ton sous ou sur la prochaine fondamentale (main gauche) |
| `>chord` | une Anticipation : la frappe joue déjà l'accord de la mesure suivante |
| `chord!`, `(chord)` | une frappe appuyée, une frappe légère |
| `root:3` | tenu trois cases, quoi qu'il arrive ensuite |

Une note dure jusqu'à la frappe suivante de la même main, sauf `:n` ou `cap`
(`cap: { right: 1 }` : les accords de la droite ne durent qu'une case). La
batterie `beat` s'écrit sur une mesure et se répète sous toute la variante
(`beatBars: 2` pour une batterie de deux mesures) ; hors rythmes de derbouka,
elle est la même pour les trois variantes. Une main non écrite reste libre.
Le détail est en tête de `src/patterns/figure.js`, et la raison pour laquelle
couleurs et syncopes s'écrivent dans le pattern plutôt que dans la grille est
dans `docs/adr/0002-couleur-et-syncope-dans-le-pattern.md`.

Un rythme de derbouka s'écrit plus court, sur le modèle de `maqsoum.js` : une
chaîne par mesure, un caractère par double croche, par exemple
`"D-T-tkT-D-tkT-tk"` (`D` dum, `T` tak, `t` et `k` tak et ka légers, `S` slap,
`-` rien). Les deux mains, la batterie et les frappes dites en découlent ;
`movingBass` envoie à la quinte les dums qui ne sont pas sur le premier temps,
et `Q` écrit un dum à la quinte là où on le veut (voir `rai.js`).
Le détail est en tête de `src/patterns/strokes.js`.

Un rythme en 6/8 s'écrit de la même façon avec `unit: 8` : douze caractères
par mesure, sur le modèle de `berouali.js`.

Un pattern range sa famille dans `family` : une des familles de
`src/patterns/index.js`, qui nomment un monde musical et jamais un niveau.
`swing: true` retarde la croche faible au dernier tiers du temps, pour les
mains comme pour la batterie.

La grille donne un accord par mesure, deux mesures sous un pattern à 2/4.

Un pattern peut nommer une grille d'accords avec `progression` (par exemple
`"hijaz"` pour le maqsoum) : elle est sélectionnée en même temps que lui. Sans
ce champ, la grille en cours est conservée.

Le vocabulaire du projet est défini dans `GLOSSARY.md`.

## Son

`assets/acoustic_grand_piano-mp3.js` est la banque de piano FluidR3 GM au
format MIDI.js, issue de <https://github.com/gleitz/midi-js-soundfonts>.
