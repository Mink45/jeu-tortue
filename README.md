# La tortue de Juline

Jeu pour une enfant de grande section, sur iPad et iPhone. Elle élève une tortue marine en jouant : compter jusqu'à 100, reconnaître les lettres, lire ses premiers mots, écrire des lettres et des mots entiers en majuscules ou en minuscules, comprendre les mots de position. Tout est parlé.

## Jouer
Ouvrir la page GitHub Pages du dépôt dans **Safari**, puis Partager → « Sur l'écran d'accueil ». Le jeu fonctionne ensuite sans internet. La progression reste sur l'appareil ; le coin des parents (appui long sur le bouton en haut à droite) permet de la copier vers un autre appareil.

## Pour un autre enfant
Sur un appareil neuf, toucher « Changer le prénom » sur le premier écran ; plus tard, le réglage est dans le coin des parents. L'enfant apprend alors à reconnaître et à écrire son propre prénom, accents et trait d'union compris. Les phrases enregistrées sont remplacées par des versions sans prénom, et le prénom est dit par la voix de l'appareil.

## Difficulté
En automatique, chaque jeu a sa propre difficulté (1 à 3). Elle monte par petits pas quand l'enfant réussit, redescend quand il bute, et une partie sur six est plus simple. Le coin des parents permet aussi de fixer un niveau, et de choisir majuscules, minuscules ou les deux.

## Fichiers
- `jeu.js` : son, scènes, difficulté, compter, lettres, lire, écrire. `exercices.js` : minuscules, nombre caché, comparaison, paires de lettres. `plus.js` : lagon, récompenses, croissance, album, cache-cache, atelier (gomme, retour en arrière, trois décors), collection dorée une fois tout gagné, coin des parents.
- `donnees.js` : tous les mots, amis et phrases. `dessins.js`, `images2.js`, `images3.js`, `amis2.js`, `anecdotes.js` : les dessins.
- `voix-*.mp3` et `voix.json` : les voix, fabriquées par `outils/voix.py` à partir de `donnees.js`.
- `outils/voix-kit/` : pour faire enregistrer les voix par quelqu'un d'autre, avec la liste des phrases et les consignes.
- À chaque mise à jour, augmenter le numéro de `CACHE` dans `sw.js`. Sans cela, les appareils gardent l'ancienne version. La nouvelle apparaît au deuxième lancement du jeu.

## Crédits
Voix de la tortue : « Christine », créée avec [ElevenLabs](https://elevenlabs.io) en offre gratuite, donc pour un usage non commercial seulement. Voix des amis et syllabes : [Kyutai TTS 1.6B](https://github.com/kyutai-labs/delayed-streams-modeling) (modèle CC BY 4.0), voix françaises « developpeuse-3 » et « fabieng » enregistrées par Kyutai (CC0), mélodie amplifiée. Police : [Andika](https://software.sil.org/andika/) (SIL Open Font License).
