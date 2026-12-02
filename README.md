# TP final : filtrer une image, trouver ses contours (MATI 1)

Page de travaux pratiques interactive de 45 minutes pour le cours « Traitement d’images » (chapitres 3 et 4). Les étudiants n’écrivent pas de code : ils règlent des curseurs, cliquent sur de vraies images et répondent à de courtes questions. Tous les calculs se font dans le navigateur, en JavaScript, sans bibliothèque. Les réponses arrivent dans une feuille Google Sheets, où vous pouvez noter directement.

Le TP reprend les missions 13 à 31 du notebook, en 7 ateliers :

| Atelier | Temps | Notion | Cours |
|---|---|---|---|
| 1 | 0–5 min | Le bruit : additif et sel-et-poivre, profil d’intensité | ch. 3, p. 3–4, 45 ; ch. 2, p. 17 |
| 2 | 5–11 min | La convolution, calculée case par case ; bords ; somme du masque | ch. 3, p. 7–17 |
| 3 | 11–20 min | Lisser : moyenneur, gaussien, binomial, médian (mesure MAE) | ch. 3, p. 18–32 |
| 4 | 20–29 min | Fourier : passe-bas, passe-haut, passe-bande, idéal ou Butterworth | ch. 3, p. 36–72 |
| 5 | 29–33 min | Contours en 1D : dérivée et seuil | ch. 4, p. 2–11 |
| 6 | 33–40 min | Gradient : Roberts, Prewitt, Sobel ; norme, direction, seuil | ch. 4, p. 12–19 |
| 7 | 40–45 min | Laplacien et filtre de Canny, étape par étape | ch. 4, p. 20–35 |
| + | facultatif | Synthèse : composer une chaîne prétraitement → détecteur → seuil | mission 31 |

## Contenu du dépôt

| Fichier | Rôle |
|---|---|
| `index.html` | La page du TP (un seul fichier autonome, images comprises) |
| `apps-script/Code.gs` | Script Google Apps Script qui reçoit les réponses |
| `.nojekyll` | Demande à GitHub Pages de servir les fichiers tels quels |

## Mise en place

### 1. Créer la feuille de collecte (Google Apps Script)

Deux façons de faire, au choix.

**A. Script autonome (le plus simple)**

1. Allez sur [script.google.com](https://script.google.com) → **Nouveau projet**.
2. Effacez le contenu de `Code.gs`, puis collez tout le fichier `apps-script/Code.gs` de ce dépôt. Enregistrez.
3. En haut de l’éditeur, choisissez la fonction **`afficherLienFeuille`** et cliquez sur **Exécuter**. Autorisez l’accès à votre compte (Google affiche « application non validée » : choisissez *Paramètres avancés → Accéder au projet*).
4. Le script crée dans votre Google Drive le classeur **« TP Traitement d’images MATI 1 — Réponses »** et affiche son lien dans le **Journal d’exécution**.

**B. Script attaché à une feuille**

1. Créez une feuille Google Sheets, puis menu **Extensions → Apps Script**.
2. Effacez le contenu de `Code.gs`, collez tout le fichier `apps-script/Code.gs`, enregistrez. Les réponses arriveront dans cette feuille.

**Ensuite, dans les deux cas : déployer**

1. **Déployer → Nouveau déploiement**, type **Application Web**.
   - Exécuter en tant que : **moi**
   - Qui peut accéder : **Tout le monde**
2. Cliquez sur **Déployer**, autorisez l’accès si on vous le demande.
3. Copiez l’**URL de l’application Web**. Elle se termine par `/exec`.
4. Testez-la : ouvrez l’URL dans le navigateur. Vous devez voir `{"ok":true,...}`.

> Si vous modifiez `Code.gs` plus tard : **Déployer → Gérer les déploiements → ✏️ → Version : nouvelle version**. L’URL reste la même.

**Ce que contient la feuille.** Une ligne par étudiant (nom + prénom + groupe, sans tenir compte des majuscules ni des accents). Un nouvel envoi met à jour la même ligne et augmente le compteur **Envois**. Colonnes :

- Horodatage, Nom, Prénom, Groupe, Envois ;
- une colonne par question (1.1, 2.1, 2.2, 3.1, 3.2, 4.1, 4.2, 5.1, 6.1, 6.2, 7.1, 7.2, puis S, facultative). Le script est générique : si vous ajoutez une question dans la page, sa colonne apparaît toute seule au prochain envoi ;
- **Activités explorées (/7)** : nombre d’ateliers dont l’expérience a vraiment été manipulée (au moins un clic ou un réglage) ;
- **Note /20** et **Commentaire** : pour vous. Le script ne les écrit jamais.

### 2. Brancher la page sur la feuille

Ouvrez `index.html`. Tout en haut, dans le premier bloc `<script>`, collez l’URL entre les apostrophes :

```js
const URL_COLLECTE = 'https://script.google.com/macros/s/AKfy…/exec';
```

Si `URL_COLLECTE` reste vide, ou si l’envoi échoue, le bouton **Envoyer mes réponses** télécharge un fichier `.txt` (réponses et ateliers manipulés) et dit à l’étudiant de vous le remettre.

### 3. Publier sur GitHub Pages

1. Poussez ce dossier dans le dépôt public `sukar25/MATTI1_TP` :
   ```bash
   git remote add origin https://github.com/sukar25/MATTI1_TP.git
   git push -u origin main
   ```
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
3. Après une ou deux minutes, la page est en ligne. Lien à donner aux étudiants :
   **https://sukar25.github.io/MATTI1_TP/**

## Avant la séance

- Ouvrez la page publiée, identifiez-vous comme **TEST Prof**, groupe **G0**, bougez un curseur dans un atelier, écrivez une réponse et cliquez sur **Envoyer mes réponses**. Vérifiez que la ligne apparaît dans la feuille (avec Activités explorées = 1), puis supprimez-la.
- La page fonctionne sans connexion une fois chargée (seules les polices viennent de Google Fonts ; sans elles, des polices système les remplacent). Il faut bien sûr Internet pour envoyer les réponses.
- Les réponses sont gardées dans le navigateur de l’étudiant (localStorage) : recharger la page ne fait rien perdre. Sur un ordinateur partagé, l’étudiant suivant clique sur **Modifier** pour changer de nom.
- Le bouton **Démarrer** de l’en-tête lance un chronomètre de 45 minutes ; le sommaire indique alors l’atelier prévu.

## Images et licences

- Formes géométriques : dessinées par la page.
- Photographies de scikit-image, converties en niveaux de gris 256 × 256 :
  *caméraman* (Lav Varshney, CC0), *astronaute* Eileen Collins (NASA, domaine public),
  *chat « Chelsea »* (Stefan van der Walt, CC0), *briques* (CC0Textures, CC0).
