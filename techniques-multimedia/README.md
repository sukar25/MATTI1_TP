# TP Techniques multimédia (MATI 1) : compresser, numériser, mesurer

Page de travaux pratiques interactive de 45 minutes. Elle fait suite au notebook Colab (parties 2.7 à 4.3). Les étudiants manipulent de vrais fichiers (images, sons, vidéo), complètent deux trous dans un court code Python (sans l’exécuter), répondent à deux QCM et écrivent une phrase par atelier. Tout se calcule dans le navigateur, sans bibliothèque. Les réponses arrivent dans une feuille Google Sheets.

| Atelier | Temps | Notion | Cours |
|---|---|---|---|
| 1 | 0–6 min | RLE : couples (n, v), bon et mauvais cas, ligne d’une image | p. 31–33 |
| 2 | 6–13 min | Shannon-Fano et Huffman : arbre, codes, comparaison avec un code fixe | p. 34–40 |
| 3 | 13–20 min | JPEG (vrai encodage du navigateur, blocs 8 × 8) et PNG sans perte | p. 20, 32, 41–47 |
| 4 | 20–26 min | Son : forme d’onde, période, f = 1/T (440 et 880 Hz) | p. 56–58 |
| 5 | 26–32 min | Échantillonnage, Nyquist-Shannon, repliement | p. 60–71 |
| 6 | 32–39 min | Quantification sur Q bits, débit Fe × Q × P, taille L = Fe · Q · P · T | p. 72–76 |
| 7 | 39–45 min | Vidéo : images extraites, débit brut, rapport avec le MP4 | p. 77–82 |

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `index.html` | La page du TP |
| `assets/` | Médias du TP (photo réduite à 800 px, damier, formes, image lisse/bruitée, 3 fichiers WAV, la vidéo MP4 d’origine) et 5 figures du cours |
| `apps-script/Code.gs` | Script Google Apps Script qui reçoit les réponses |

Aucune compilation : il suffit de copier le dossier.

## 1. Créer la feuille de collecte (nouveau projet Apps Script)

Ce TP a sa **propre** feuille : ne réutilisez pas le déploiement du TP Traitement d’images.

1. Allez sur [script.google.com](https://script.google.com) → **Nouveau projet**.
2. Effacez le contenu de `Code.gs`, puis collez tout le fichier `apps-script/Code.gs` de ce dossier. Enregistrez.
3. En haut de l’éditeur, choisissez la fonction **`afficherLienFeuille`**, puis cliquez sur **Exécuter**.
4. Autorisez l’accès à votre compte. Si Google affiche « application non validée » : **Paramètres avancés → Accéder au projet**.
5. Le script crée dans votre Google Drive le classeur **« TP Techniques multimédia MATI 1 — Réponses »**. Son lien est dans le **Journal d’exécution**.
6. **Déployer → Nouveau déploiement**, type **Application Web** :
   - Exécuter en tant que : **Moi**
   - Qui peut accéder : **Tout le monde**
7. Cliquez sur **Déployer**. Copiez l’**URL de l’application Web** : elle se termine par `/exec`.
8. Test rapide : ouvrez cette URL dans le navigateur. Vous devez voir `{"ok":true,...}`.

> Si vous modifiez `Code.gs` plus tard : **Déployer → Gérer les déploiements → Modifier → Version : nouvelle version**. L’URL ne change pas.

**Ce que contient la feuille.** Une ligne par étudiant (nom + prénom + groupe, sans tenir compte des majuscules ni des accents). Un nouvel envoi met à jour la même ligne et augmente **Envois**. Colonnes :

- Horodatage, Nom, Prénom, Groupe, Envois ;
- pour chaque atelier A1 à A7 : **Code (x/n)** (trous justes / trous, puis ce que l’étudiant a écrit), **Indices utilisés**, **QCM 1** et **QCM 2** (texte de l’option choisie, suivi de ✓ ou ✗), **Phrase** ;
- **Score auto (/28)** : trous justes (14) + QCM justes (14) ;
- **Activités explorées (/7)** : ateliers dont l’outil a vraiment été manipulé ;
- **Note /20** et **Commentaire** : pour vous. Le script ne les écrit jamais.

## 2. Brancher la page sur la feuille

Ouvrez `techniques-multimedia/index.html`. Tout en haut, dans le premier bloc `<script>`, collez l’URL entre les apostrophes :

```js
const URL_COLLECTE = 'https://script.google.com/macros/s/AKfy…/exec';
```

Si `URL_COLLECTE` reste vide, ou si l’envoi échoue, **Envoyer mes réponses** télécharge un fichier `.txt` et demande à l’étudiant de vous le remettre.

## 3. Ajouter le dossier au dépôt et publier

Dans votre copie locale du dépôt `sukar25/MATTI1_TP` :

```bash
cd MATTI1_TP
git pull
# copiez ici le dossier techniques-multimedia/ (à côté de index.html du premier TP)
git add techniques-multimedia
git commit -m "TP Techniques multimédia (MATI 1)"
git push
```

GitHub Pages est déjà activé pour ce dépôt : après une ou deux minutes, la page est en ligne.

**Lien à donner aux étudiants :** https://sukar25.github.io/MATTI1_TP/techniques-multimedia/

La page contient un lien « ← TP Traitement d’images » vers le premier TP (`../`).

## 4. Avant la séance : test

1. Ouvrez la page publiée. Identifiez-vous comme **TEST Prof**, groupe **G0**.
2. Bougez un curseur dans un atelier, remplissez un trou, répondez à un QCM, écrivez une phrase.
3. Cliquez sur **Envoyer mes réponses**. Le message « Réponses envoyées à hh:mm » doit s’afficher.
4. Vérifiez la ligne dans la feuille (Activités explorées = 1), puis supprimez-la.

## Bon à savoir

- Le son ne démarre qu’après un clic (règle des navigateurs). Prévoir des casques pour les ateliers 4 à 6.
- La vidéo (4 Mo) et les sons ne se chargent que quand l’étudiant arrive à l’atelier.
- Les réponses restent dans le navigateur de l’étudiant (localStorage) : recharger la page ne fait rien perdre. Sur un ordinateur partagé, l’étudiant suivant clique sur **Modifier** pour changer de nom.
- Un QCM est verrouillé dès le premier clic. Les indices sont donnés un par un et comptés.
- **Démarrer** (en-tête) lance un chronomètre de 45 minutes ; le sommaire indique alors l’atelier prévu.
- Valeurs réelles des fichiers utilisées par la page : voix 22 050 Hz, 16 bits, mono, 162 519 échantillons (7,37 s), 325 082 octets (dont 44 d’en-tête) ; vidéo H.264 1920 × 1080, 30 images/s, 244 images (8,13 s), 4 181 406 octets.
- Figures reprises du cours (pages 40, 42, 57, 69 et 73), avec leur crédit sous chaque figure.
