# Reference investigation / Analyse du site de référence

[English](#english) | [Français](#francais)

<a id="english"></a>
## English

Target: https://skipcut.com/?v=MWT6DYq4uas
Inspected: 2026-12-13. Scope: public page, shipped main JS, one browser visit, and supplied public video. No private API, source repository or server-side implementation was available.

### Findings ledger

#### Observed: embed-based playback
Downloaded HTML and assets/js/sc-script-min.js (query version 96af975), saved under research/ for inspection only. The script injects https://www.youtube.com/iframe_api and constructs YT.Player with autoplay, rel, controls, origin and enablejsapi settings. Its SponsorBlock code requests skipSegments for a video ID. Static syntax inspection also finds localStorage usage.

REA parent Evidence: ev_65e9a35eb18a264866684f357f68430b536efee62feb368c5994d1919592dc64
Summary Evidence: ev_33116462a29d0a2ac51272e9a4eebdf0749454ec9c9289391eca529eafde27a4
Saved summary: research/rea-summary.json. REA analyzed inert shipped text, not execution. Application graph coverage was partial; semantic coverage unknown, with 6594 semantic unknowns. Fifteen HTML inline script bodies were not analyzed. These boundaries do not establish absence of other behavior.

Ordinary Playwright/Edge runtime observation (not REA Evidence): research/browser-check.json and skipcut-desktop.png show the supplied video UI plus three youtube.com/embed frames (normal player and two decks). We did not play the reference video through a full session or prove an ad-free result.

#### Observed: SkipCut's claims exceed the documented embed contract
The public FAQ claims special embed parameters prevent ads and that YouTube cannot detect/block the application. YouTube's documented parameter list offers no supported ad-disable parameter. The platform's help says embeds follow the video's ad settings.
Sources:
- https://developers.google.com/youtube/player_parameters
- https://support.google.com/youtube/answer/132596

Inference: copying just the iframe configuration would not be a defensible permanent ad-free solution. This is not a finding that SkipCut always shows ads; ad behavior there remains unverified.

#### Observed: additional scripts and distractions
Fetched HTML references analytics, OneSignal, third-party sponsor scripts, confetti and upsell/rebrand components. This establishes references, not proof of every script executing or what data they transmit. No broad privacy audit was performed.

#### Design choice: independent native player
The local implementation uses yt-dlp to resolve public media and native audio/video elements through a loopback media proxy. It does not copy SkipCut's implementation, branding or assets. Official engine updates are kept separate from UI code. SponsorBlock is opt-in. There is no ad-supported iframe fallback.

### Initial validation (historical)

- Ten initial offline tests passed: URL parsing, destination restrictions, opaque tokens, same-origin API, bad inputs, bounded concurrency, range forwarding, security headers and SponsorBlock failure isolation. Final suite: 13/13 passed, including range-query regression cases in test/ranges.test.mjs.
- Official stable Windows engine 2026.12.12 installed after matching SHA256 against its release checksum file.
- Early direct-stream probes were intermittently HTTP 403. Initial browser trials failed. Enabling extractor format validation (--check-formats) and bounded CDN query-range transport produced successful playback. This is an observed repair for this environment, not a universal guarantee.
- Final Edge browser check: supplied 28-minute meditation played in both audio and video mode, advanced beyond one second, and resumed after seeking to 60 seconds. Video was 640 pixels wide (360p).
- Desktop and 390px screenshots visually reviewed; 320px and 390px had no horizontal overflow. Invalid links, focus-mode exit and Escape were exercised. Final run reported no page JavaScript errors. Mechanical UI detector returned no findings.
- Browser screenshots show third-party video content only as test evidence. They are not shipping app assets.
- No full-duration uninterrupted listening test, mobile-device background test, captions import, adaptive HD merge, playlist support or guarantee about future ads/restrictions.

### Original checklist status

- Analyze supplied app: answered within stated static/runtime boundaries; server internals and actual ad policy unknown.
- Create usable local player: implemented and live browser playback/seek verified.
- Remove visual distractions: implemented; no feed, comments, marketing, analytics or notifications.
- Address ads/sponsorship: native media avoids embed ad UI; optional known sponsor skipping. Baked-in promotion and future delivery remain uncertain.
- Easy YouTube-change maintenance: isolated adapter, explicit verified stable/nightly updates, rollback, health check, regression tests and maintenance instructions.

---

<a id="francais"></a>
## Français

Cible : https://skipcut.com/?v=MWT6DYq4uas

Inspection initiale : 2026-12-13. Périmètre : page publique, JavaScript principal distribué, une visite de navigateur et la vidéo publique fournie. Aucun accès au dépôt source, à l’API privée ou au code serveur n’était disponible. Les résultats ci-dessous sont historiques ; les tests ultérieurs sont décrits dans DEV_PLAN.md.

### Observations : lecteur intégré
Le HTML et `assets/js/sc-script-min.js` (version de requête 96af975) ont été téléchargés dans `research/` pour inspection uniquement. Le script charge `https://www.youtube.com/iframe_api` et construit `YT.Player` avec les paramètres autoplay, rel, controls, origin et enablejsapi. Son code SponsorBlock demande skipSegments pour un identifiant vidéo. L’inspection statique relève aussi l’utilisation de localStorage.

Preuve REA parente : `ev_65e9a35eb18a264866684f357f68430b536efee62feb368c5994d1919592dc64`

Preuve de résumé : `ev_33116462a29d0a2ac51272e9a4eebdf0749454ec9c9289391eca529eafde27a4`

Résumé local : `research/rea-summary.json`. REA a analysé du texte inerte, pas son exécution. La couverture du graphe applicatif était partielle ; la couverture sémantique était inconnue, avec 6594 inconnues sémantiques. Quinze scripts intégrés au HTML n’ont pas été analysés. Ces limites ne prouvent pas l’absence d’autres comportements.

Une observation ordinaire avec Playwright/Edge, distincte des preuves REA, a produit `research/browser-check.json` et `skipcut-desktop.png`. Elle montre l’interface de la vidéo fournie et trois cadres youtube.com/embed : lecteur normal et deux platines. La vidéo de référence n’a pas été écoutée pendant toute sa durée et l’absence de publicité n’a pas été établie.

### Observations : limites des affirmations sur les publicités
La FAQ affirme que des paramètres spéciaux du lecteur intégré empêchent les publicités et que YouTube ne peut pas détecter ou bloquer l’application. La liste officielle des paramètres ne propose pas de réglage pris en charge pour désactiver les publicités. L’aide YouTube précise que les vidéos intégrées suivent les réglages publicitaires de la vidéo.

Sources :
- https://developers.google.com/youtube/player_parameters
- https://support.google.com/youtube/answer/132596

Déduction : copier la configuration du cadre ne permettrait pas de promettre raisonnablement une lecture durablement sans publicité. Cela ne signifie pas que SkipCut affiche toujours des publicités : ce comportement reste non vérifié.

### Observations : scripts supplémentaires
Le HTML téléchargé référence des outils d’analyse d’usage, OneSignal, des scripts de partenaires tiers, des confettis et des composants de promotion commerciale. Ces références ne prouvent pas que chaque script s’exécute ni quelles données il transmet. Aucun audit général de confidentialité n’a été réalisé.

### Choix de conception : lecteur natif indépendant
L’application locale résout les médias publics avec yt-dlp, puis les lit avec les éléments audio/vidéo natifs via un proxy local. Elle ne copie ni l’implémentation, ni les marques, ni les ressources de SkipCut. Les mises à jour du moteur sont séparées de l’interface. SponsorBlock est facultatif. Aucun lecteur intégré financé par la publicité ne sert de repli.

### Validation de l’implémentation initiale
- Dix premiers tests simulés ont réussi : liens, destinations autorisées, jetons opaques, contrôle de même origine, entrées incorrectes, limitation des extractions, plages de lecture et isolation des pannes SponsorBlock. La suite initiale complète a ensuite réussi 13 tests sur 13, dont ceux de `test/ranges.test.mjs`.
- Le moteur Windows stable 2026.12.12 a été installé après comparaison de son SHA256 avec les sommes publiées.
- Les premiers essais ont parfois reçu HTTP 403. Les premiers tests du navigateur ont échoué. La validation des formats (`--check-formats`) et la gestion des plages par requête bornée ont ensuite permis la lecture. C’est un correctif observé sur cette machine, pas une garantie universelle.
- La vérification Edge a lancé la méditation de 28 minutes dans les deux modes, dépassé une seconde de lecture et repris après déplacement à 60 secondes. La vidéo mesurait 640 pixels de large, soit 360p.
- Les captures d’ordinateur et de mobile à 390 px ont été examinées. Aucun débordement horizontal à 320/390 px. Liens invalides, mode concentration et Échap ont été vérifiés. Le dernier essai n’a pas signalé d’erreur JavaScript. Le détecteur mécanique n’a relevé aucun problème.
- Les captures de vidéos tierces sont des éléments de test locaux, pas des ressources distribuées.
- Aucun essai sur toute la durée, test mobile en arrière-plan, import des sous-titres, fusion HD adaptative ou prise en charge des listes de lecture n’a été réalisé. Aucune garantie n’est donnée sur les publicités ou restrictions futures.

### État de la demande d’origine
- Analyse de l’application : traitée dans les limites statiques et d’exécution annoncées ; serveur et politique publicitaire réelle restent inconnus.
- Lecteur local utilisable : implémenté ; lecture et changement de position vérifiés dans le navigateur.
- Suppression des distractions : pas de fil, commentaires, promotion commerciale, suivi d’utilisation ou notifications.
- Publicités et sponsors : médias natifs sans interface publicitaire intégrée ; saut facultatif des passages connus. Promotion incorporée et diffusion future restent incertaines.
- Maintenance : adaptateur isolé, mises à jour stable/nightly vérifiées, restauration, diagnostic et tests.

Les captures brutes et les preuves locales dans `research/` sont exclues de Git et de l’archive source.
