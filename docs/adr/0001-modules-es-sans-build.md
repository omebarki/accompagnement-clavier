# Modules ES natifs, sans build : l'appli s'ouvre via un serveur local

L'appli est découpée en modules ES natifs (un fichier par responsabilité, un fichier par **Accompaniment Pattern**) et n'a ni npm, ni bundler, ni étape de build. On a choisi ce découpage pour qu'ajouter ou corriger un pattern ne demande de lire qu'un seul petit fichier, et pour que la logique pure soit testable avec `node --test` sans aucune dépendance.

Le prix accepté : l'appli ne s'ouvre pas au double-clic. Les navigateurs refusent de charger des modules depuis `file://`, il faut donc la servir en HTTP (`python3 -m http.server` sur le Mac ; la tablette s'y connecte par le Wi-Fi, donc le Mac doit être allumé).

## Considered Options

- **Un seul `index.html` autonome** : double-clic et hors-ligne immédiats, mais le fichier grossit à chaque pattern et doit être relu en entier à chaque modification.
- **Modules + bundler produisant un fichier unique** : garde le double-clic, mais introduit npm et un outillage à maintenir pour un outil personnel.
- **Scripts classiques sans modules** : le double-clic marche, mais tout passe par des variables globales et la logique devient difficile à tester.
