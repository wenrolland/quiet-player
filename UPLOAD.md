# GitHub upload / Publication sur GitHub

[English](#english) | [Français](#francais)

<a id="english"></a>
## English

This guide publishes the **source repository**, not a hosted player. Quiet Player still runs on a local Node server; GitHub Pages cannot run it. Nothing has been pushed, and no GitHub account, repository URL or credentials are stored in the project.

#### 1. Review before publishing
- Choose public or private visibility. Starting private gives you time to review the files.
- Review [LICENSE](LICENSE): original application code uses MIT. The canonical license remains in English. Third-party engines/media have separate terms: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Install Git if it is not already available: https://git-scm.com/downloads.
- Open PowerShell in your source folder. On this computer:
```powershell
Set-Location "D:\pi\quiet-player"
git status
git remote -v
```
This folder already has a local Git repository on `main`, with no remote or commit made by this preparation. For an extracted source ZIP with no repository, run `git init -b main` first.

Do not upload the entire working folder through GitHub's browser uploader. It does not apply `.gitignore`.

#### 2. Run checks
```powershell
npm ci
npm run check:upload
npm test
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run test:ui
Remove-Item Env:PLAYWRIGHT_CHANNEL
```

This uses installed Microsoft Edge on Windows. For Chromium instead, run `npx playwright install chromium`, leave PLAYWRIGHT_CHANNEL unset, then run `npm run test:ui`.

`check:upload` inspects candidate files and staged Git content, rejects selected local/generated files and detects some secret patterns. It is not a complete secret scan or security audit. Review the staged content yourself. It does not rewrite files or stage anything.

YouTube live checks are optional, not required for this documentation/source preparation:
```powershell
npm run test:live
npm run test:browser
```

#### 3. Create an empty repository on GitHub
Sign in and visit https://github.com/new.

- Repository name: `quiet-player` (or another name you choose).
- Choose your visibility.
- **Do not initialize it with a README, .gitignore or license**; these already exist locally.
- Create the repository and copy its HTTPS URL.

No GitHub account password belongs in a Git remote. Use the browser sign-in from Git Credential Manager/GitHub Desktop, or a configured SSH key. If you use a personal access token, enter it only in the credential prompt; never save it in a file, a command shown publicly or the remote URL. GitHub account passwords do not authenticate Git pushes.

#### 4. Review and commit locally
```powershell
git add .
npm run check:upload
git diff --cached --stat
git diff --cached
```

Check that no engine executable, `node_modules/`, `research/`, generated report, cookies, signed media URL or personal credential is staged.

If Git needs your identity, set it **for this repository**, replacing both placeholders. A GitHub-provided no-reply address avoids publishing your personal email:
```powershell
git config user.name "YOUR_NAME"
git config user.email "YOUR_GITHUB_NOREPLY_EMAIL"
```

Then:
```powershell
git commit -m "Initial Quiet Player source"
git branch -M main
```

#### 5. Connect and push
Replace the placeholder with the exact URL copied from GitHub, for example the HTTPS URL ending in `/quiet-player.git`. Do not paste a credential into it.
```powershell
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git remote -v
git push -u origin main
```

If `origin` already exists, inspect it before doing anything else. Do not overwrite a remote blindly or force-push. If GitHub already contains unrelated initial commits, stop and reconcile the histories rather than using a forced push.

#### 6. Verify on GitHub
- Confirm the source files and English-first/French-second README are visible.
- Open **Actions → Checks** and inspect the first run. The workflow is prepared locally; hosted CI cannot be claimed as passed before that run.
- Enable Dependabot alerts and private vulnerability reporting where supported.
- Consider protecting `main` and requiring the Checks workflow for merges.
- Do not enable Pages expecting this local server to work there.

#### Later updates
```powershell
git status
npm run check:upload
npm test
npm run test:ui
git add .
npm run check:upload
git diff --cached
git commit -m "Describe the change"
git push
```
Use the Edge environment setting above if you have not installed Playwright Chromium.

#### Optional source-only ZIP
```powershell
npm run package:source
Get-FileHash ".\artifacts\quiet-player-source.zip" -Algorithm SHA256
Get-Content ".\artifacts\quiet-player-source.zip.sha256"
```

Compare the two SHA256 values. The ZIP contains one `quiet-player/` source folder, not the engine, dependencies, research or private configuration. Packaging uses a temporary Git snapshot and does not change this repository's real index, commits or remotes. You can attach it to a GitHub Release. If using the web uploader, **extract it and upload its source contents**, including hidden configuration files; uploading only the ZIP does not create a browsable source repository. Git remains the recommended method.

#### Official GitHub references
- [Adding locally hosted code to GitHub](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)
- [Authentication to GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github)

---

<a id="francais"></a>
## Français

Ce guide publie le **dépôt source**, pas un lecteur hébergé. Quiet Player fonctionne avec un serveur Node local ; GitHub Pages ne peut pas l’exécuter. Aucun envoi n’a été effectué et aucun compte, dépôt distant ou identifiant GitHub n’est enregistré dans le projet.

### 1. Vérifier avant publication
- Choisissez un dépôt public ou privé. Commencer en privé permet de relire les fichiers avant de les rendre publics.
- Relisez [LICENSE](LICENSE) : le code original est sous MIT. Le texte anglais reste la référence juridique. Les tiers et médias ont leurs propres conditions : [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Installez Git si nécessaire : https://git-scm.com/downloads.
- Ouvrez PowerShell dans le dossier source. Sur cet ordinateur :
```powershell
Set-Location "D:\pi\quiet-player"
git status
git remote -v
```

Ce dossier possède déjà un dépôt Git local sur `main`, sans dépôt distant ni commit créé par cette préparation. Pour une archive source extraite sans dépôt, lancez d’abord `git init -b main`.

Ne déposez pas le dossier de travail entier dans l’interface Web de GitHub : elle n’applique pas `.gitignore`.

### 2. Exécuter les vérifications
```powershell
npm ci
npm run check:upload
npm test
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run test:ui
Remove-Item Env:PLAYWRIGHT_CHANNEL
```

Ces commandes utilisent Microsoft Edge installé sous Windows. Pour Chromium, lancez `npx playwright install chromium`, laissez PLAYWRIGHT_CHANNEL non défini, puis exécutez `npm run test:ui`.

`check:upload` examine les fichiers candidats et le contenu déjà indexé dans Git. Il refuse certains fichiers locaux/générés et recherche quelques motifs de secrets. Il ne remplace pas une recherche complète de secrets ni un audit de sécurité. Relisez vous-même le contenu indexé. Il ne modifie ni n’indexe de fichier.

Les essais YouTube réels sont facultatifs et ne sont pas nécessaires pour cette préparation documentaire :
```powershell
npm run test:live
npm run test:browser
```

### 3. Créer un dépôt GitHub vide
Connectez-vous et ouvrez https://github.com/new.

- Nom : `quiet-player`, ou un nom de votre choix.
- Choisissez sa visibilité.
- **N’ajoutez ni README, ni .gitignore, ni licence à la création** : ces fichiers existent déjà localement.
- Créez le dépôt et copiez son adresse HTTPS.

Ne placez jamais votre mot de passe GitHub dans une adresse de dépôt. Utilisez la connexion par navigateur de Git Credential Manager/GitHub Desktop, ou une clé SSH déjà configurée. Si vous utilisez un jeton d’accès personnel, saisissez-le uniquement à l’invite d’authentification, jamais dans un fichier, une commande publique ou l’adresse du dépôt. Le mot de passe du compte GitHub ne permet pas d’authentifier un envoi Git.

### 4. Relire et créer le commit local
```powershell
git add .
npm run check:upload
git diff --cached --stat
git diff --cached
```

Vérifiez qu’aucun exécutable du moteur, dossier `node_modules/` ou `research/`, rapport généré, cookie, lien vidéo signé ou identifiant personnel n’est indexé.

Si Git demande votre identité, configurez-la **pour ce dépôt seulement**, en remplaçant les deux valeurs ci-dessous. Une adresse sans réponse fournie par GitHub évite de publier votre adresse personnelle :
```powershell
git config user.name "YOUR_NAME"
git config user.email "YOUR_GITHUB_NOREPLY_EMAIL"
```

Ensuite :
```powershell
git commit -m "Initial Quiet Player source"
git branch -M main
```

### 5. Relier le dépôt et envoyer les sources
Remplacez la valeur ci-dessous par l’adresse exacte copiée sur GitHub, par exemple une adresse HTTPS terminant par `/quiet-player.git`. N’y insérez aucun identifiant secret.
```powershell
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git remote -v
git push -u origin main
```

Si `origin` existe déjà, vérifiez son adresse avant toute autre action. Ne remplacez pas un dépôt distant sans vérification et ne forcez pas l’envoi. Si GitHub contient déjà des commits initiaux distincts, arrêtez-vous pour réconcilier les historiques au lieu de forcer l’opération.

### 6. Vérifier sur GitHub
- Confirmez la présence des sources et du README, anglais d’abord puis français.
- Ouvrez **Actions → Checks** et consultez la première exécution. La configuration est prête localement ; la CI hébergée ne peut pas être déclarée réussie avant cet essai.
- Activez les alertes Dependabot et le signalement privé des vulnérabilités lorsque ces options sont disponibles.
- Envisagez de protéger `main` et d’exiger le workflow Checks avant fusion.
- N’activez pas Pages en pensant y faire fonctionner le serveur local.

### Modifications ultérieures
```powershell
git status
npm run check:upload
npm test
npm run test:ui
git add .
npm run check:upload
git diff --cached
git commit -m "Describe the change"
git push
```

Utilisez le réglage Edge indiqué plus haut si Chromium de Playwright n’est pas installé.

### Archive source facultative
```powershell
npm run package:source
Get-FileHash ".\artifacts\quiet-player-source.zip" -Algorithm SHA256
Get-Content ".\artifacts\quiet-player-source.zip.sha256"
```

Comparez les deux valeurs SHA256. Le ZIP contient un dossier source `quiet-player/`, sans moteur, dépendances, recherche privée ou configuration personnelle. Le script utilise un dépôt Git temporaire, sans toucher à l’index, aux commits ou aux dépôts distants réels. Vous pouvez joindre l’archive à une version publiée dans GitHub Releases.

Si vous utilisez le téléversement Web, **décompressez l’archive et déposez son contenu source**, y compris les fichiers de configuration masqués. Un dépôt contenant uniquement le ZIP ne permet pas de consulter les sources directement. Git reste la méthode recommandée.

### Références officielles GitHub
- [Ajouter du code local à GitHub](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)
- [Authentification sur GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github)
