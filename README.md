# Quiet Player

[English](#english) | [Français](#francais)

<a id="english"></a>
## English

A local, distraction-free player for public YouTube videos. Paste a link, load a
stream, and listen without a feed, comments, tracking scripts or YouTube's
embedded player interface.

- Video and audio-only playback with native browser controls.
- Nature-inspired **day** (meadow mist and moss) and **night** (forest shade and
  sage) colors, with system defaults and saved preferences.
- Focus mode, sleep timer, optional SponsorBlock, and opt-in local history.
- An independently updatable yt-dlp engine with checksum verification and
  rollback.

**Internet is required.** The interface/server runs locally, but media comes
from YouTube/Google. YouTube changes can break extraction; permanent ad-free
availability is not guaranteed. This independent application is not affiliated
with YouTube, Google, yt-dlp or SkipCut.

### Quick start — Windows

Requirements: Windows x64, [Node.js 22+](https://nodejs.org), and a current browser.
The launch/update scripts use Windows PowerShell. Browser baseline: Chrome/Edge
123+, Firefox 120+, or Safari 17.5+; Windows/Edge is the validated runtime.

1. Clone this repository or download its source ZIP and extract it.
2. Double-click **Start Quiet Player.cmd**.
3. Opened page: **http://127.0.0.1:4173/**. It starts empty: paste your own video
   link, choose **Load video**, then press **Play**.

Keep the server window open. Close it or press Ctrl+C to stop the app. No npm
install is needed for normal playback: the server has no runtime npm dependencies.

On first launch, if missing, the official Windows x64 yt-dlp executable is
downloaded to `tools/` and checked against the release's SHA256 checksum before
use. This is third-party executable code, not a browser extension. The checksum
checks integrity against the official release, not independent publisher trust.
Downloaded engines are not included in the repository.

#### Other operating systems

The Node server can run with `npm start`, but the one-click installer/launcher
is Windows-only. On other systems supply a compatible standalone engine through
`YTDLP_PATH`, ensure its JavaScript-runtime requirements are met, and visit the
printed localhost address. Non-Windows playback is not validated.

### Listening controls

- **Language / Langue:** Choose **FR** in the header for French, or **EN** to
  return to English. English is the initial default. The choice is saved in this
  browser and synchronized across tabs. Switching languages does not interrupt
  playback or reset the timer, speed, URL or focus mode. App labels, help,
  status messages and known errors are translated. Video titles/creator metadata,
  command filenames and technical engine diagnostics stay in their source
  language. Native media controls and browser validation follow the browser/OS
  language. No external translation service is used. If storage is blocked,
  switching still works but the preference cannot survive a reload.
- **Video links:** YouTube watch, Shorts, youtu.be and live-video links
  are accepted. Playlist playback is not implemented. Live links are accepted
  as video IDs; playable live-stream format compatibility is not guaranteed.
- **Day/night:** The header button shows ☀️ for switching to day colors or 🌙 for
  switching to night colors, with an accessible label and tooltip. Initially
  follows the operating system. Switching to the opposite scheme saves an
  override in this browser; switching back to the system's current scheme
  clears that override. Other tabs update automatically. Blocked storage does
  not prevent switching, but the preference will not survive reloads.
- **Audio only:** Requests audio without downloading the picture. Mode changes
  reload the stream and retain position where supported.
- **Speed:** Choose 0.85×–1.25× in 0.05× steps (0.85, 0.90, 0.95, 1.00,
  1.05, 1.10, 1.15, 1.20, 1.25). Default is 1.00×; changes apply immediately.
- **Focus mode:** Hides secondary information while keeping playback, language
  and theme controls available. Escape restores the interface.
- **Sleep timer:** Pauses playback after the chosen interval. Keep the tab open;
  device sleep and browser throttling can delay timers.
- **SponsorBlock:** Optional and off by default. Sends the video ID to
  `sponsor.ajay.app` to skip known sponsor/self-promotion segments. Community
  coverage and boundaries may be incomplete or incorrect. Failures do not
  block playback.
- **Recent history:** Optional, off by default, limited to ten videos and stored
  in this browser only. Disable it or choose Clear history to delete it. It
  never automatically resumes a video at normal startup.
- **Shared links:** A deliberately opened `/?v=VIDEO_ID` URL loads that video.
  The regular launcher never supplies a default video.
- **Background listening:** OS/browser media controls are supported where
  available. Background playback depends on browser/device power settings and
  is not guaranteed, especially on mobile.

### When YouTube changes

1. Close the server window.
2. Double-click **Update engine.cmd**.
3. Reopen **Start Quiet Player.cmd**, then retry.

No frontend rebuild is required. To try upstream fixes sooner, run this in the
project folder:

```cmd
"Update engine.cmd" -Channel nightly
```

Restore the previous executable with:

```cmd
"Update engine.cmd" -Rollback
```

Updates are explicit, not silent. The updater uses official GitHub release
metadata and `SHA2-256SUMS`, validates the download before replacement, and keeps
one previous engine. A current engine does not guarantee YouTube availability.

### Limitations and troubleshooting

- **Expired/refused stream:** Reload stream refreshes the media URL and tries
  to preserve position. CDN refusals may require retrying or a later engine.
- **Unavailable video:** Try Audio only. The app does not bypass private, paid,
  DRM, sign-in, age or geographic restrictions. Do not import account cookies
  or untrusted extractor plugins.
- **Quality:** Chooses an available single file with both sound and picture.
  Adaptive high-resolution audio/video merging is not implemented; combined
  streams may be limited to 360p.
- **Accessibility:** Native keyboard-operable controls, visible labels/focus and
  status announcements are provided. Creator captions/transcripts are not yet
  imported; use YouTube when those features are needed.
- **Port busy:** Another copy may be running. Use the existing tab or stop that
  server. The launcher uses the default port; custom ports in `config.json`
  should be opened manually using the address printed by `npm start`.
- **Ad/promotion boundaries:** Native direct media avoids the embedded ad
  player; this is not a permanent guarantee about future media delivery.
  Sponsorship baked into a video requires separate community segment data,
  which is not infallible.

Respect applicable terms/laws, use content where you have permission, and
support creators whose work you enjoy. No full-duration or mobile-background
playback guarantee is made.

### Privacy and local security

The server binds only to `127.0.0.1`. Do not expose or port-forward it. It validates
video IDs, rejects cross-origin API requests, uses opaque expiring stream tokens,
and permits media only from HTTPS Google video CDN subdomains. It never accepts
arbitrary upstream URLs; redirects are rejected. Signed media URLs are not
returned to browser JavaScript or saved by the app.

There is no analytics service or application account. Browser preferences/history
stay local. YouTube/Google still sees delivery requests and your IP address.
SponsorBlock receives the video ID only when enabled. Normal launcher setup and
engine updates contact GitHub; installing development dependencies contacts npm
and browser distribution services.

See [SECURITY.md](SECURITY.md) for security boundaries and vulnerability reporting.

### Development and tests

```sh
npm ci
npm run check:upload
npm test
npx playwright install chromium
npm run test:ui
```

The server tests mock external extraction/transport. UI tests use a fixture
server and generated silent media: they need no engine or YouTube connection.
Screenshots and reports are written to ignored `test-results/` and
`playwright-report/` directories. For installed Edge on Windows:

```powershell
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run test:ui
```

Optional **live** checks, separate from required CI:

```sh
npm run test:live
npm run test:browser
```

These intentionally use a public sample video, not a startup default.
`test:browser` uses installed Microsoft Edge, visits the original reference site,
and captures sampled audio/video playback and seeking. Results go into ignored
`research/`. Live checks may fail when an external service changes. Passing
mocked tests is not proof that YouTube currently works.

GitHub Actions runs the server suite on Node 22/24 on Linux/Windows and the
isolated UI suite in Chromium on Linux. Live external-service checks are not
required for pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md).

### Architecture

| File | Responsibility |
| --- | --- |
| `lib/extractor.mjs` | Isolated yt-dlp adapter and metadata contract |
| `lib/video-id.mjs` | Accepted video URLs and upstream media allowlist |
| `server.mjs` | Loopback API, opaque stream tokens and seekable media proxy |
| `public/` | Dependency-free interface, English/French translations and system-aware themes |
| `config.json` | Port, extraction timeout/concurrency and format selectors |
| `scripts/update-engine.ps1` | Verified engine installation, update and rollback |
| `test/`, `e2e/` | Server and deterministic browser regression tests |

The adapter ignores global/user yt-dlp config, uses argv rather than shell
interpolation, and explicitly enables the installed Node runtime. No account
cookies, untrusted plugins or remote challenge-component downloads are enabled.
CDN query-range transport is isolated in the server; changes to CDN range
semantics may require an app update as well as an engine update.

Interface translations live in `public/i18n.js`; static HTML uses `data-i18n`
attributes, and live messages retain translation keys and parameters. Update
both dictionaries together. `npm test` checks key/interpolation coverage, and
`npm run test:ui` covers both languages and switching during playback. The
`errorKey()` bridge recognizes existing English API diagnostics; review it when
changing backend errors. Unknown diagnostics receive a localized recovery
message rather than untranslated or untrusted text in the interface.

Preserve `resolveVideo(id, mode, config)` and `engineVersion()` when replacing
the extraction adapter. Re-run offline and live checks before calling a repair
complete. Historical investigation notes are in [ANALYSIS.md](ANALYSIS.md);
private raw research captures are deliberately not distributed.

### Publishing this project to GitHub

Follow [UPLOAD.md](UPLOAD.md) for English-first bilingual instructions, authentication, first push and later updates. No remote has been created or uploaded.

Before committing, run `npm run check:upload`, review `git diff --cached` and run the tests. The check examines both candidate and staged source for selected sensitive artifacts; it is heuristic, not a full security audit. Local research captures, engines, dependencies and reports remain excluded.

To generate a source-only distribution without making a commit:

```sh
npm run package:source
```

This writes `artifacts/quiet-player-source.zip` and its SHA256 file, using a temporary Git snapshot without changing the real index, history or remotes. Extract the ZIP to get the source folder; do not upload the ZIP as the only repository file. The downloader installs the engine at first launch.

This is a local Node application, not a GitHub Pages deployment. GitHub's web uploader does not honor `.gitignore`; never drag the entire working folder into it. Use Git or the source-only ZIP described above.

### License

Original application code is licensed under [MIT](LICENSE). Review that choice
before publishing. The canonical English LICENSE text is unchanged; the French documentation does not replace it. External engines, development dependencies, services and video
content have their own terms: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

<a id="francais"></a>
## Français

Lecteur local pour écouter des vidéos YouTube publiques sans fil de recommandations, commentaires, scripts de suivi ni interface du lecteur intégré de YouTube. Collez un lien, chargez le contenu et lancez la lecture.

- Lecture vidéo ou audio uniquement avec les commandes natives du navigateur.
- Palettes **jour** (brume et mousse) et **nuit** (ombre forestière et sauge), avec réglage système et préférences mémorisées.
- Interface anglais/français, mode concentration, minuterie de veille, SponsorBlock facultatif et historique local sur demande.
- Moteur yt-dlp mis à jour séparément, avec vérification de la somme de contrôle et retour à la version précédente.

**Une connexion Internet est nécessaire.** L’interface et le serveur fonctionnent sur votre ordinateur ; les médias proviennent de YouTube/Google. Les changements de YouTube peuvent interrompre l’extraction : un accès durablement sans publicité n’est pas garanti. Cette application indépendante n’est affiliée ni à YouTube, ni à Google, ni à yt-dlp, ni à SkipCut.

### Démarrage rapide sous Windows
Prérequis : Windows x64, [Node.js 22 ou version ultérieure](https://nodejs.org) et un navigateur récent. Les scripts utilisent Windows PowerShell. Versions minimales : Chrome/Edge 123+, Firefox 120+ ou Safari 17.5+. Windows avec Edge est l’environnement de lecture validé.

1. Clonez ce dépôt, ou téléchargez et décompressez son archive source.
2. Double-cliquez sur **Start Quiet Player.cmd**.
3. La page **http://127.0.0.1:4173/** s’ouvre vide. Collez votre lien, choisissez **Charger la vidéo**, puis appuyez sur Lecture.

Gardez la fenêtre du serveur ouverte. Fermez-la ou appuyez sur Ctrl+C pour arrêter l’application. Aucune installation npm n’est nécessaire pour la lecture normale : le serveur n’a aucune dépendance npm à l’exécution.

Au premier lancement, si le moteur est absent, le script télécharge l’exécutable Windows x64 officiel de yt-dlp dans `tools/` et le vérifie avec la somme SHA256 publiée pour cette version. Il s’agit de code exécutable tiers, pas d’une extension de navigateur. Ce contrôle vérifie l’intégrité du téléchargement par rapport à la publication officielle ; il ne constitue pas une vérification indépendante de l’éditeur. Les moteurs téléchargés ne sont pas inclus dans le dépôt.

#### Autres systèmes
Le serveur Node peut démarrer avec `npm start`, mais le lanceur et l’installation en un clic sont réservés à Windows. Sur un autre système, fournissez un exécutable autonome compatible avec `YTDLP_PATH`, respectez ses exigences d’environnement JavaScript et ouvrez l’adresse locale affichée. La lecture hors Windows n’a pas été validée.

### Commandes d’écoute
- **Langue :** choisissez **FR** pour le français ou **EN** pour revenir à l’anglais. L’anglais est proposé initialement. La préférence est enregistrée dans ce navigateur et synchronisée entre les onglets. Le changement de langue ne réinitialise ni la lecture, ni la minuterie, ni la vitesse, ni le lien, ni le mode concentration. Les libellés, l’aide, les messages d’état et les erreurs connues sont traduits. Titres de vidéos, métadonnées des créateurs, noms de commandes et diagnostics techniques restent dans leur langue source. Les commandes natives et la validation du navigateur suivent sa langue ou celle du système. Aucun service de traduction externe n’est utilisé. Si le stockage est bloqué, le changement fonctionne mais n’est pas conservé au rechargement.
- **Liens :** les liens vidéo YouTube, Shorts, youtu.be et de diffusion en direct sont acceptés. Les listes de lecture ne sont pas implémentées. Les liens en direct sont traités comme des identifiants vidéo ; la disponibilité d’un format lisible n’est pas garantie.
- **Jour/nuit :** ☀️ passe aux couleurs de jour et 🌙 à celles de nuit. Le bouton possède un libellé accessible et une infobulle. Le réglage système est utilisé au départ. Choisir l’autre palette mémorise une préférence ; revenir à la palette actuellement choisie par le système rétablit le mode automatique. Les autres onglets suivent le changement. Si le stockage est bloqué, la préférence ne survit pas au rechargement.
- **Audio uniquement :** demande le son sans télécharger l’image. Changer de mode recharge le contenu et conserve la position lorsque le format le permet.
- **Vitesse :** de 0,85× à 1,25× par pas de 0,05× : 0,85 ; 0,90 ; 0,95 ; 1,00 ; 1,05 ; 1,10 ; 1,15 ; 1,20 ; 1,25. La valeur par défaut est 1,00× ; le changement est immédiat.
- **Mode concentration :** masque les informations secondaires et conserve les commandes de lecture, de langue et de couleurs. Échap rétablit l’interface.
- **Minuterie :** met la lecture en pause après la durée choisie. Gardez l’onglet ouvert ; la veille et les limitations du navigateur peuvent retarder son déclenchement.
- **SponsorBlock :** désactivé par défaut et facultatif. Envoie l’identifiant de la vidéo à `sponsor.ajay.app` pour passer les passages sponsorisés ou d’autopromotion répertoriés. Le repérage communautaire peut être incomplet ou imprécis. Une panne de ce service n’empêche pas la lecture.
- **Historique :** facultatif, désactivé par défaut et limité à dix vidéos dans ce navigateur. Désactivez l’option ou choisissez Effacer l’historique pour le supprimer. Il ne relance jamais automatiquement une vidéo au démarrage normal.
- **Liens partagés :** une adresse ouverte volontairement avec `/?v=VIDEO_ID` charge cette vidéo. Le lanceur normal ne présélectionne rien.
- **Écoute en arrière-plan :** les commandes du système et du navigateur sont utilisées lorsqu’elles sont disponibles. Le maintien de la lecture dépend des réglages d’alimentation et du navigateur, surtout sur mobile.

### Lorsque YouTube change
1. Fermez la fenêtre du serveur.
2. Double-cliquez sur **Update engine.cmd**.
3. Rouvrez **Start Quiet Player.cmd**, puis réessayez.

Il n’est pas nécessaire de reconstruire l’interface. Depuis le dossier du projet, vous pouvez essayer les correctifs plus récents :
```cmd
"Update engine.cmd" -Channel nightly
```

Pour restaurer l’exécutable précédent :
```cmd
"Update engine.cmd" -Rollback
```

Les mises à jour sont explicites, pas silencieuses. Le script utilise les métadonnées officielles de GitHub et `SHA2-256SUMS`, valide le téléchargement avant remplacement et conserve une version précédente. Un moteur récent ne garantit pas l’accès à YouTube.

### Limites et dépannage
- **Lien expiré ou refusé :** Recharger le contenu renouvelle l’adresse et tente de conserver la position. Un refus du serveur vidéo peut nécessiter un nouvel essai ou une mise à jour ultérieure.
- **Vidéo indisponible :** essayez Audio uniquement. L’application ne contourne pas les restrictions de contenu privé, payant, protégé par DRM, de connexion, d’âge ou de région. N’importez pas de cookies de compte ni de plugins non fiables.
- **Qualité :** le lecteur choisit un fichier contenant à la fois l’image et le son. La fusion adaptative de pistes haute résolution n’est pas implémentée ; certains formats sont limités à 360p.
- **Accessibilité :** commandes au clavier, libellés, indicateurs de focus et annonces d’état sont fournis. Les sous-titres et transcriptions des créateurs ne sont pas encore importés ; utilisez YouTube si vous en avez besoin.
- **Port occupé :** une autre instance peut fonctionner. Utilisez l’onglet existant ou arrêtez ce serveur. Le lanceur utilise le port par défaut. Si vous modifiez `config.json`, ouvrez manuellement l’adresse affichée par `npm start`.
- **Publicité et promotion :** la lecture directe évite le lecteur publicitaire intégré ; cela ne garantit pas le comportement futur de la diffusion. La promotion insérée dans une vidéo dépend de données communautaires distinctes, qui ne sont pas infaillibles.

Respectez les conditions d’utilisation et lois applicables, utilisez les contenus pour lesquels vous avez l’autorisation et soutenez les créateurs. Aucune garantie n’est donnée pour une écoute complète sans interruption ou en arrière-plan sur mobile.

### Confidentialité et sécurité locale
Le serveur écoute uniquement sur `127.0.0.1`. Ne l’exposez pas et ne redirigez pas son port. Il valide les identifiants vidéo, refuse les requêtes d’API interorigines, utilise des jetons opaques à durée limitée et n’accepte les médias que depuis les sous-domaines HTTPS du réseau vidéo de Google. Il n’accepte pas d’adresses arbitraires et refuse les redirections. Les liens de lecture signés ne sont ni transmis au JavaScript du navigateur ni enregistrés par l’application.

Il n’y a ni service d’analyse d’usage ni compte applicatif. Les préférences et l’historique restent dans le navigateur. YouTube/Google voit les demandes de médias et votre adresse IP. SponsorBlock reçoit l’identifiant uniquement si l’option est activée. L’installation et les mises à jour du moteur contactent GitHub ; les dépendances de développement utilisent npm et les services de téléchargement des navigateurs.

Consultez [SECURITY.md](SECURITY.md).

### Développement et tests
```sh
npm ci
npm run check:upload
npm test
npx playwright install chromium
npm run test:ui
```

Les tests du serveur simulent l’extraction et les transferts. Les tests d’interface utilisent un serveur de test et des médias silencieux générés : ils ne nécessitent ni moteur ni connexion à YouTube. Captures et rapports sont écrits dans `test-results/` et `playwright-report/`, exclus de Git.

Pour Microsoft Edge déjà installé sous Windows :
```powershell
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run test:ui
```

Vérifications facultatives en conditions réelles, séparées de la CI :
```sh
npm run test:live
npm run test:browser
```

Elles utilisent volontairement une vidéo publique de test, pas une sélection de démarrage. `test:browser` utilise Microsoft Edge installé, visite le site de référence d’origine et vérifie des échantillons de lecture audio/vidéo et de recherche de position. Les résultats restent dans `research/`, exclu de Git. Un changement externe peut faire échouer ces tests. La réussite des tests simulés ne prouve pas que YouTube fonctionne au même moment.

Le workflow GitHub Actions est configuré pour tester le serveur avec Node 22/24 sous Linux/Windows et l’interface dans Chromium sous Linux. Les vérifications de services externes ne sont pas exigées pour les demandes de modification. Consultez [CONTRIBUTING.md](CONTRIBUTING.md). Les tâches hébergées ne sont vérifiables qu’après publication.

### Architecture
| Fichier | Rôle |
| --- | --- |
| `lib/extractor.mjs` | Adaptateur yt-dlp isolé et contrat de métadonnées |
| `lib/video-id.mjs` | Validation des liens et des serveurs de médias |
| `server.mjs` | API locale, jetons opaques et proxy permettant de changer de position |
| `public/` | Interface sans dépendance, traductions anglais/français et palettes |
| `config.json` | Port, délais, nombre d’extractions simultanées et formats |
| `scripts/update-engine.ps1` | Installation, mise à jour vérifiée et restauration du moteur |
| `test/`, `e2e/` | Tests du serveur et de l’interface |
| `scripts/check-upload.mjs` | Contrôle des sources candidates et indexées avant publication |
| `scripts/package-source.mjs` | Archive ZIP des sources uniquement |

L’adaptateur ignore la configuration globale/personnelle de yt-dlp, transmet des arguments sans interpolation par un shell et active explicitement Node. Aucun cookie de compte, plugin non fiable ou téléchargement distant de composants de résolution n’est activé. La gestion des plages de lecture du réseau vidéo est isolée dans le serveur ; une modification de ce protocole peut nécessiter une mise à jour de l’application en plus du moteur.

Les traductions sont dans `public/i18n.js`. Le HTML statique utilise `data-i18n` ; les messages dynamiques conservent leurs clés et paramètres. Modifiez les deux dictionnaires ensemble. `npm test` contrôle les clés et paramètres ; `npm run test:ui` teste les deux langues et les changements pendant la lecture. Revoyez la correspondance `errorKey()` si les messages du serveur changent. Les diagnostics inconnus donnent un message de récupération traduit plutôt que du texte brut non fiable.

Préservez les contrats `resolveVideo(id, mode, config)` et `engineVersion()` en remplaçant l’adaptateur. Relancez les contrôles simulés et réels avant de déclarer un correctif terminé. Les notes historiques sont dans [ANALYSIS.md](ANALYSIS.md) ; les captures brutes privées ne sont pas distribuées.

### Publication sur GitHub
Suivez [UPLOAD.md](UPLOAD.md), en anglais puis en français, pour l’authentification, le premier envoi et les mises à jour. Aucun dépôt distant n’a été créé ni alimenté.

Avant un commit, lancez `npm run check:upload`, relisez `git diff --cached` et exécutez les tests. Le contrôle examine les sources candidates et indexées à la recherche de certains fichiers sensibles : c’est une vérification heuristique, pas un audit complet.

Pour produire une archive source sans créer de commit :
```sh
npm run package:source
```

Les fichiers `artifacts/quiet-player-source.zip` et sa somme SHA256 sont générés à partir d’un dépôt Git temporaire, sans modifier l’index, l’historique ni les dépôts distants réels. Décompressez le ZIP pour obtenir le dossier source ; ne publiez pas le ZIP comme seul fichier du dépôt. Le moteur sera installé au premier lancement.

L’application utilise un serveur Node local : GitHub Pages ne peut pas l’exécuter. Le téléversement Web de GitHub ne tient pas compte de `.gitignore` : ne déposez jamais le dossier de travail entier dans cette interface. Utilisez Git ou l’archive source filtrée.

### Licence
Le code original est sous licence [MIT](LICENSE). Vérifiez ce choix avant publication. Le texte anglais de LICENSE reste la référence juridique et n’est pas modifié. Moteurs externes, dépendances, services et médias ont leurs propres conditions : [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
