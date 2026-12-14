# Development plan / Plan de développement

[English](#english) | [Français](#francais)

<a id="english"></a>
## English

### Goal
A local Windows/browser player for public YouTube videos, optimized for uninterrupted listening. Local is the application, not the video hosting: internet is required. Original implementation, not a copy of SkipCut's code/assets.

### Stages
1. Inspect supplied SkipCut page and shipped JS; save static evidence and distinguish claims from observations.
2. Implement a dependency-free Node HTTP server on loopback. Strict YouTube ID parsing, bounded extractor processes, media URL allowlist, same-origin API, tokenized media proxy, byte-range support and disconnect cancellation.
3. Isolate all YouTube-specific extraction in `lib/extractor.mjs`. Use official standalone yt-dlp and existing Node runtime; no account cookies or remote challenge scripts enabled by default.
4. Build a restrained single-screen player: native playback controls, audio mode, retry, optional SponsorBlock, sleep timer and local-only history. No autoplay feed, analytics or embed fallback that could silently introduce ads.
5. Supply SHA256-checked Windows engine install/update, channel selection, previous-version rollback, launcher, diagnostics and maintenance documentation.
6. Test parsers/security/API boundaries and browser states at desktop/mobile sizes. Resolve supplied video and test real playback where available; record external failures rather than hiding them.

### Initial implementation completion (historical)
All six stages implemented. Initial validation: 13 offline tests passed; Edge plays the supplied video in audio/video mode and seeks to 60 seconds. Desktop/mobile screenshots reviewed, 320/390px overflow checks pass. UI detector reports no findings. See ANALYSIS.md for upstream failures encountered, evidence limits and remaining features.

### Completed iteration: empty launch, day/night themes, GitHub readiness
1. Remove the sample video from the launcher; keep deliberately supplied `?v=` links working. Verify startup does not restore or resolve any video automatically.
2. Add system-aware day/night colors: pale mist, moss and earth for day; forest shade and sage for night. Persist manual overrides, synchronize tabs and apply before first paint without weakening CSP. Retain existing layout and focus mode; test 320px header controls.
3. Prepare a source-only Git repository: ignore research/downloads/secrets, normalize line endings, add contribution/security guidance, dependency notices, issue/PR templates and an explicit license. No remote creation or push.
4. Add deterministic browser regression tests with mocked backend, and CI for offline server + browser checks. Keep optional real YouTube checks separate from CI. Verify fresh-clone install/test behavior and publication file inventory.
5. Update README/design notes and record final checks. GitHub-ready means prepared locally, not uploaded or production-complete.

#### Iteration verification
- 16 server/repository tests and 12 deterministic Edge browser tests pass.
- Source-only snapshot (40 files, about 92 KB at validation time): fresh `npm ci`, server tests and browser tests pass without any local engine, research capture or pre-existing node_modules.
- Day/night desktop and 390px screenshots visually reviewed; automated 320px checks and text-color contrast checks pass.
- Theme switching preserves actual browser audio playback; persistence, system changes, blocked storage, cross-tab changes and no-JavaScript CSS defaults covered.
- UI detector returns no findings. Git initialized on `main`; no files committed, remote configured or upload performed. GitHub Actions configuration is prepared; hosted Linux/Windows jobs will run only after publication and have not been executed here.
- Original app MIT license added, with separate third-party notices and a pre-publication review step in README. `.gitignore` verified to exclude engine, research, reports, dependencies and common credentials.

### Completed English/French interface iteration
1. Add a curated EN/FR dictionary and a compact FR/EN action button; keep English as the default, save the chosen interface language locally, synchronize tabs and update the document language/accessibility labels.
2. Translate static controls/help plus stateful loading, errors, engine health, sleep timer, sponsor notices and empty states. Localize number formatting but preserve IDs, URLs, commands, metadata and option values.
3. Keep translation separate from playback. Language changes must preserve current media/time/rate, focus mode, timer, loaded video and in-flight work. Handle blocked/invalid storage gracefully.
4. Use textContent and translation attributes, not translated innerHTML. No remote translation service or extra dependency. Keep file names and browser-native controls unchanged.
5. Add dictionary coverage/unit tests and browser tests for persistence, errors, cross-tab behavior, mobile French text, loading transitions and uninterrupted audio. Update README, design notes and changelog; review screenshots in both schemes.

#### Language iteration verification
- 21 server/repository/dictionary tests and 27 deterministic Edge browser tests pass (48 total).
- French day/night desktop and mobile layouts reviewed, with 320px overflow and target-size checks. Text, accessible names, document language, speed formatting and help command preservation covered.
- Tests cover saved/invalid/blocked preferences, cross-tab updates, in-flight loading, English/French error recovery, sponsor counts, sleep deadline continuity and real silent-audio playback during language switching.
- No backend extraction or playback protocol changes beyond serving the local translation module. No external translation service; known English API diagnostics map to curated local translations, unknown diagnostics use localized recovery text.
- Native browser controls/validation and external creator metadata remain governed by the browser/source language. Server restart is required once to register the new static module route.

### GitHub publication preparation
1. Make every public Markdown guide and collaboration template bilingual, English first and French second. Keep the canonical MIT license unchanged; preserve factual/history/evidence boundaries and exact command names.
2. Provide a dedicated bilingual upload guide with PowerShell instructions, safe authentication, staged-file review and repository settings. Do not create a remote, commit or push.
3. Add a reusable publication-file audit for working and staged source, common credential patterns, excluded local files, symlinks and oversized files. Document the limits of this heuristic check.
4. Prepare a source-only ZIP through a temporary Git snapshot, without touching this repository's real index or including engines, local captures, credentials or node_modules.
5. Run documentation/link checks, server/browser tests, dependency audit and a fresh-source installation check. Verify archive inventory and record results. Hosted CI remains unverified until the first GitHub push.

### Acceptance / limits
- Native media playback has no YouTube iframe/ad UI; this does not guarantee extractor availability or removal of baked-in sponsorships.
- SponsorBlock is opt-in, crowd-sourced, may fail or skip imperfectly; failures must not block playback.
- No DRM, paywall, age gate, account or geographic restriction bypass.
- Audio/video compatibility and combined-stream resolution depend on available formats; adaptive 4K merging is deliberately out of scope.
- Update only extractor for normal upstream breakage; adapter contract and offline tests protect UI.

### Publication validation
- All public Markdown guides and collaboration templates are English-first/French-second; canonical MIT text is unchanged. Local documentation links and bilingual ordering pass automated checks.
- 28 server, documentation, dictionary and publication tests plus 27 Edge browser tests pass (55 total). npm audit reported no known vulnerabilities in the installed development dependencies at validation time.
- The source-only ZIP was extracted to a fresh directory: npm ci, publication checks, all 55 tests and a staged-source check passed. Archive SHA256 and exact file inventory were verified. No engine, node_modules, research, private configuration or .git history is distributed.
- The real repository remains on main with no commit, staging changes or remote created by this preparation. No push was made. GitHub-hosted Linux/Windows CI will be verified after the user publishes.
- Publication checks are heuristic, not a complete security/secret audit; the owner must review staged files and license choices. UPLOAD.md contains the bilingual upload procedure.

---

<a id="francais"></a>
## Français

### Objectif et réalisation initiale
Construire un lecteur local Windows/navigateur pour les vidéos YouTube publiques, centré sur l’écoute sans interruption. L’application est locale, pas l’hébergement des vidéos ; Internet est nécessaire. L’implémentation est indépendante, sans copie du code ou des ressources de SkipCut.

Les six étapes initiales sont terminées : inspection du site fourni et conservation des limites de preuve ; serveur Node local avec validation des identifiants et plages de lecture ; adaptateur yt-dlp isolé ; interface sans distractions ; moteur Windows vérifié avec restauration ; tests simulés et essais réels avec la vidéo fournie.

La validation initiale comptait 13 tests simulés réussis, lecture audio/vidéo et déplacement à 60 secondes dans Edge. Les affichages ordinateur/mobile et l’absence de débordement à 320/390 px ont été contrôlés. ANALYSIS.md conserve les échecs externes rencontrés et les limites de ces résultats historiques.

### Démarrage vide, palettes et préparation GitHub
1. Retirer la vidéo du lanceur tout en conservant les liens `?v=` explicites. Ne pas restaurer automatiquement une lecture.
2. Ajouter les palettes jour/nuit inspirées de la nature, la préférence système, la mémorisation et la synchronisation, sans affaiblir la CSP.
3. Préparer les sources : exclusions Git, fins de ligne, documentation, avis de licences, modèles de tickets et de demandes de modification. Ne pas créer ni alimenter de dépôt distant.
4. Ajouter les tests de navigateur isolés et la configuration CI. Garder les contrôles de YouTube distincts.
5. Vérifier une installation source neuve et documenter la publication locale.

Cette étape a été validée avec 16 tests serveur/dépôt et 12 tests Edge. Un instantané de 40 fichiers, environ 92 Ko à ce moment-là, a passé `npm ci`, les tests et les contrôles de navigateur sans moteur local ni anciennes dépendances. Captures et palettes ont été examinées. Le dépôt a été initialisé sur `main`, sans commit ni dépôt distant. La licence originale MIT et les avis de tiers ont été ajoutés.

### Interface anglais/français
L’interface utilise un dictionnaire local, anglais par défaut, bouton FR/EN, préférence enregistrée et synchronisation entre les onglets. Textes statiques, états, erreurs connues, aide, libellés accessibles et nombres sont traduits. Les éléments médias, positions, vitesses, minuteries, liens et requêtes en cours sont préservés.

Les mises à jour utilisent `textContent` et des attributs de traduction, sans service distant. Titres, commandes et contrôles natifs du navigateur restent dans leur langue source ou système.

Cette étape a passé 21 tests serveur/dépôt/dictionnaires et 27 tests Edge, soit 48 au total. Les tests couvrent les préférences invalides ou bloquées, les onglets multiples, les chargements en cours, les erreurs, les nombres de segments, la continuité de la minuterie et la lecture audio silencieuse pendant les changements. Les affichages français ordinateur/mobile et les commandes à 320 px ont été vérifiés. Le serveur devait être redémarré une fois pour exposer le nouveau module de traduction.

### Préparation de la publication GitHub
1. Rendre tous les guides Markdown publics et modèles de collaboration bilingues, anglais d’abord puis français. Garder le texte MIT canonique et les références de preuve inchangés.
2. Fournir un guide de publication bilingue : PowerShell, authentification sûre, contrôle de l’index et paramètres GitHub. Ne pas créer de dépôt distant, de commit ou d’envoi.
3. Ajouter un contrôle réutilisable des sources de travail et indexées : noms sensibles, certains motifs de secrets, liens symboliques et gros fichiers. Documenter son caractère heuristique.
4. Produire un ZIP source depuis un dépôt temporaire sans toucher à l’index réel ni inclure moteurs, captures, identifiants ou dépendances.
5. Vérifier la documentation, les liens, les tests, les dépendances, une installation source neuve et le contenu de l’archive. La CI hébergée ne sera vérifiable qu’après publication.

### Limites à conserver
- Aucun lecteur publicitaire YouTube intégré, mais pas de garantie sur la disponibilité du moteur ni sur la promotion incorporée.
- SponsorBlock reste facultatif, communautaire et indépendant de la lecture en cas de panne.
- Aucun contournement de DRM, paiement, âge, compte ou région.
- Compatibilité et résolution dépendent des formats ; la fusion 4K adaptative est hors périmètre.
- Une mise à jour du moteur suffit souvent, mais pas toujours : les contrats et tests protègent l’interface.

### Validation de la publication
- Tous les guides Markdown publics et modèles de collaboration sont en anglais puis en français. Le texte MIT canonique est inchangé. Les liens locaux et l’ordre des langues passent les tests.
- Les 28 tests de serveur, documentation, dictionnaires et publication, ainsi que les 27 tests Edge, réussissent : 55 au total. npm audit n’a signalé aucune vulnérabilité connue dans les dépendances de développement installées au moment du contrôle.
- Le ZIP source a été extrait dans un nouveau dossier : npm ci, contrôles de publication, 55 tests et contrôle des sources indexées ont réussi. SHA256 et inventaire exact ont été vérifiés. L’archive ne distribue ni moteur, ni node_modules, recherche, configuration privée ou historique .git.
- Le dépôt réel reste sur main, sans commit, modification de l’index ni dépôt distant créé par cette préparation. Aucun envoi n’a été effectué. La CI Linux/Windows de GitHub sera vérifiée après publication.
- Le contrôle est heuristique, pas un audit complet des secrets ou de la sécurité. Le propriétaire doit relire les fichiers indexés et les licences. UPLOAD.md fournit la procédure bilingue.
