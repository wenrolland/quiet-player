# Contributing / Contribuer

[English](#english) | [Français](#francais)

<a id="english"></a>
## English

### Development

Use Node.js 22 or newer and npm. Runtime code has no npm dependencies.

```sh
npm ci
npm run check:upload
npm test
npx playwright install chromium
npm run test:ui
```

For installed Edge on Windows:
```powershell
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run test:ui
```

Start the real app with `npm start` or the Windows launcher. Browser regression
tests use a fixture server and mocked media; they need neither yt-dlp nor a
YouTube connection. Live checks are separate and optional:

```sh
npm run test:live
npm run test:browser
```

The latter uses installed Microsoft Edge and a public test video. Live checks
can change or fail independently of the repository. Do not use third-party
availability as a required pull-request check.

### Change guidelines

- Keep YouTube extraction behind lib/extractor.mjs.
- Preserve loopback binding, strict URL validation, same-origin checks and CSP.
- Do not introduce arbitrary URL proxies, account cookies, telemetry, feeds,
  intrusive notifications or silent updates.
- Keep both nature-inspired schemes readable, keyboard accessible and usable
  at 320px. Theme or language changes must not reload or pause playback.
- Keep English and French dictionary keys in sync and test both languages.
- Add regression tests for behavior changes. Include steps/results, not signed
  media URLs, personal history, cookies or local evidence captures in PRs.
- Use normal source files rather than committing binaries, node_modules or
  copied third-party website assets.

See SECURITY.md for reporting vulnerabilities and THIRD_PARTY_NOTICES.md for
the boundaries of the application's MIT license.

Run `npm run check:upload` and review `git diff --cached` before publication; the automated check is heuristic, not a complete secret scan.

---

<a id="francais"></a>
## Français

### Développement
Utilisez Node.js 22 ou une version plus récente et npm. Le serveur n’a aucune dépendance npm à l’exécution.

```sh
npm ci
npm run check:upload
npm test
npx playwright install chromium
npm run test:ui
```

Pour utiliser Microsoft Edge déjà installé sous Windows :
```powershell
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run test:ui
```

Lancez l’application avec `npm start` ou le lanceur Windows. Les tests de navigateur utilisent un serveur de test et des médias simulés : ils n’ont besoin ni de yt-dlp ni d’une connexion à YouTube.

Les vérifications en conditions réelles sont distinctes et facultatives :
```sh
npm run test:live
npm run test:browser
```
La seconde commande utilise Microsoft Edge installé et une vidéo publique. Les services externes peuvent changer ou devenir indisponibles sans modification du dépôt. Leur disponibilité ne doit pas conditionner la fusion d’une demande de modification.

### Règles de contribution
- Conservez l’extraction YouTube dans `lib/extractor.mjs`.
- Préservez l’écoute sur l’interface locale, la validation des liens, les contrôles de même origine et la politique CSP.
- N’ajoutez ni proxy pour des adresses arbitraires, ni cookies de compte, suivi d’utilisation, fil de recommandations, notifications intrusives ou mises à jour silencieuses.
- Vérifiez les deux palettes et les deux langues, au clavier et à 320 px de large. Un changement de langue ou de couleurs ne doit ni recharger ni interrompre la lecture.
- Mettez les deux dictionnaires de `public/i18n.js` à jour ensemble. Préservez les identifiants, valeurs d’options, noms de fichiers et commandes.
- Ajoutez des tests de non-régression. Indiquez les étapes et résultats dans la demande de modification, sans liens vidéo signés, historique personnel, cookies ou captures privées.
- Ne versionnez ni exécutables, ni `node_modules`, ni code copié d’un site tiers.
- Avant de publier, lancez `npm run check:upload` puis relisez `git diff --cached`. Le contrôle automatique est une aide, pas une garantie d’absence de secrets.

Consultez [SECURITY.md](SECURITY.md) pour les signalements et [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) pour les limites de la licence MIT.
