# La tortue de Juline

Jeu pour une enfant de grande section, sur iPad et iPhone. Elle élève une tortue marine en jouant : compter jusqu'à 100, reconnaître les lettres, lire ses premiers mots, tracer les capitales, comprendre les mots de position. Tout est parlé.

## Jouer
Ouvrir la page GitHub Pages du dépôt dans **Safari**, puis Partager → « Sur l'écran d'accueil ». Le jeu fonctionne ensuite sans internet. La progression reste sur l'appareil ; le coin des parents (appui long sur le bouton en haut à droite) permet de la copier vers un autre appareil.

## Fichiers
- `jeu.js` : son, scènes, compter, lettres, lire, écrire. `plus.js` : lagon, récompenses, croissance, album, cache-cache, atelier, coin des parents.
- `donnees.js` : tous les mots, amis et phrases. `dessins.js`, `images2.js`, `amis2.js`, `anecdotes.js` : les dessins.
- `voix-*.mp3` et `voix.json` : les voix, fabriquées par `outils/voix.py` à partir de `donnees.js`.
- À chaque mise à jour, augmenter le numéro de `CACHE` dans `sw.js`.

## Crédits
Voix de synthèse : [Supertonic 3](https://github.com/supertone-inc/supertonic) (OpenRAIL-M), avec sherpa-onnx. Police : [Andika](https://software.sil.org/andika/) (SIL Open Font License).
