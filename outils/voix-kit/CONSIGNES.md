# Refaire les voix de « La tortue de Juline »

Ce dossier contient tout ce qu'il faut pour qu'un autre agent, un studio ou une vraie personne enregistre les voix du jeu. On peut tout refaire ou seulement une partie : les phrases absentes gardent leur voix actuelle.

## Le contexte
Jeu pour une enfant de 5 à 6 ans qui ne sait pas encore lire. La voix est donc sa seule consigne : elle doit être parfaitement compréhensible, et donner envie. L'enfant apprend ici les sons, les lettres et les nombres : **une prononciation fausse est plus grave qu'une intonation plate**.

## Ce qui n'allait pas dans les essais précédents
- un accent qui faisait penser au français du Canada : il faut un **français de France**, accent neutre
- des intonations peu naturelles ou monotones
- des mots courts mâchés (« Bravo » entendu « mabo »), des syllabes seules méconnaissables

## Les voix
- **TORTUE** (presque toutes les phrases) : une jeune tortue de mer, fille, joyeuse, curieuse et tendre. Voix féminine claire, jeune adulte qui joue pour un enfant, sans voix de bébé ni caricature. La même voix partout.
- **Les amis** (colonne `personnage`) : une voix différente pour chacun, au caractère indiqué dans la colonne `precision`. Quelques acteurs ou voix de synthèse suffisent, en variant le timbre.

## Le fichier `phrases.csv`
Séparateur `;`, encodage UTF-8. Une ligne par son :

| colonne | rôle |
|---|---|
| `cle` | identifiant du son, à ne pas changer |
| `fichier` | nom exact du fichier à rendre |
| `personnage` | qui parle |
| `texte` | ce qu'il faut dire, mot pour mot |
| `ton` | l'intention |
| `precision` | prononciation d'une syllabe ou d'une lettre, caractère d'un ami |

Points délicats :
- **Syllabes** (`s_…`) : l'orthographe est phonétique. Dire le son tel qu'il s'entend dans le mot cité, sans rien autour. Les syllabes en « eu » (`s_leu`, `s_beu`…) sont les fins de mots comme « lu-ne » ou « ro-be ».
- **Lettres** (`l…`, `cl…`, `al…`) : dire le **nom** de la lettre (H : « ache », W : « double vé », Y : « i grec »).
- **Nombres** (`n…`) : bien distinguer 6, 10 et 16, ou 60, 70 et 80. Français de France : soixante-dix, quatre-vingts, quatre-vingt-dix.
- **Juline** se prononce « ju-line » (rime avec « câline »), jamais « Julie » ni « Julien ».
- « Dis… », « Hmm… », « Pfiou ! » sont à jouer, pas à lire.

## Ce qu'il faut rendre
- un fichier par ligne, au nom indiqué dans `fichier` (WAV conseillé ; MP3, M4A, FLAC, OGG ou AIFF acceptés avec le même nom)
- mono, 24 kHz ou plus, sans musique, sans bruit de fond, sans effet ni écho
- un seul essai par phrase, le meilleur ; les silences de début et de fin et le volume sont réglés automatiquement
- les sous-dossiers sont acceptés
- la licence ou l'autorisation d'utiliser la voix dans un jeu publié sur internet, à ajouter dans les crédits du `README.md`
- jamais la voix clonée d'une personne qui n'a pas donné son accord

Pour essayer une nouvelle voix avant de tout enregistrer, commencer par ces lignes, qui réunissent les difficultés : `bonjour`, `bravo1`, `g_oeufs`, `g_trouve`, `n5`, `n16`, `n71`, `n98`, `lM`, `lZ`, `s_lu`, `s_an`, `s_beu`, `m_TORTUE`, `t3`, `f_REQUIN`, `f_BALEINE`.

## Vérifier avant de rendre
1. Réécouter chaque syllabe, chaque lettre et chaque nombre isolé : un adulte doit les reconnaître sans lire le texte.
2. Écouter dix phrases à la suite : même personne, même volume, mais des mélodies variées.
3. Lancer l'essai ci-dessous : il signale les fichiers inconnus, illisibles ou d'une durée étrange.

## Remettre les sons dans le jeu
Il faut Python 3 et ffmpeg. Depuis la racine du dépôt :

```bash
python3 outils/voix.py importe DOSSIER_DES_SONS . essai
```

Si tout va bien, la même commande sans `essai` met à jour `voix-*.mp3` et `voix.json` :

```bash
python3 outils/voix.py importe DOSSIER_DES_SONS .
```

Ensuite, augmenter le numéro de `CACHE` dans `sw.js`, corriger les crédits (`README.md` et coin des parents dans `plus.js`), puis mettre en ligne.

## Si les textes du jeu changent
`donnees.js` contient les phrases. Refaire la liste avec :

```bash
python3 outils/voix.py dossier outils/voix-kit
```

Les réglages de la voix de synthèse actuelle sont au début de `outils/voix.py`.
