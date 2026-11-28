# Fonction Lab

Site de mathématiques de 2e année bac sur le nombre dérivé, l’équation de la tangente et les tableaux de variations. Le site comprend un cours, un exercice corrigé, un laboratoire avec trois fonctions, deux animations et un quiz de cinq questions.

## Aperçu local

Ouvre `docs/index.html` dans un navigateur, ou exécute `npm run preview` avec Node.js 22 ou plus récent. Le serveur d’aperçu écoute sur `http://127.0.0.1:4173`.

## Fichier `.env` et Gmail

À la racine du projet, copie `.env.example` en `.env` et remplis les champs `GMAIL_ADDRESS` et `GMAIL_APP_PASSWORD` directement sur ton ordinateur. `.gitignore` exclut `.env` et ses variantes privées. Vérifie l’exclusion avec `git check-ignore .env` dans le dépôt.

`npm install` puis `npm run mail:verify` permettent de vérifier localement la connexion SMTP, sans envoyer de message. Les identifiants sont lus par Node.js et le site public utilise seulement les fichiers de `docs/`. Google demande la validation en deux étapes pour créer un mot de passe d’application. Certains comptes scolaires peuvent désactiver cette option. [Aide Compte Google](https://support.google.com/accounts/answer/185833?hl=fr)

## Clips Google Flow

Le site propose deux animations pédagogiques intégrées. Pour ajouter des clips Google Flow conformes à la consigne, un professeur ou un autre adulte admissible peut fournir les deux vidéos à partir des scénarios du [guide de présentation](PRESENTATION.md). Google réserve Flow aux personnes majeures. [Conditions Google Flow](https://support.google.com/flow/answer/16353333?hl=fr) · [Téléchargement des clips](https://support.google.com/flow/answer/16935308?hl=fr)

1. Ajoute les exportations MP4 dans `docs/videos/` avec les noms `tangente.mp4` et `variations.mp4`.
2. Dans `docs/assets/app.js`, complète `flowVideos` avec `videos/tangente.mp4` et `videos/variations.mp4`.
3. Vérifie le rendu des formules et la lecture des deux vidéos. Si un clip contient des explications parlées, accompagne-le de sous-titres ou d’une transcription.

## Publication GitHub Pages

1. Crée un dépôt GitHub et ajoute les fichiers de ce dossier, y compris `.gitignore`, `.env.example` et `docs/.nojekyll`. Garde `.env` sur ton ordinateur.
2. Dans le dépôt, ouvre **Settings → Pages → Build and deployment**.
3. Sous **Source**, sélectionne **Deploy from a branch**, puis **main** et **/docs**. Clique sur **Save**. [Documentation GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
4. Ouvre l’adresse affichée sous **Pages**, teste le laboratoire et le quiz, puis communique à ton professeur le lien de la page du dépôt GitHub. Le lien du site peut accompagner celui du dépôt.
