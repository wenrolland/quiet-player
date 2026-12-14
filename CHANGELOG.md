# Changelog / Historique des modifications

[English](#english) | [Français](#francais)

<a id="english"></a>
## English

### Unreleased

- Add English-first bilingual documentation and a GitHub upload guide.
- Add candidate/staged-source publication checks and source-only ZIP exports.

- Add an English/French FR/EN toggle with saved, cross-tab language preferences.
- Translate controls, help, accessible labels, playback/status/error messages and
  number formatting without interrupting playback or resetting listening options.
- Add translation coverage and French layout/state regression tests.

- Remove the SkipCut link reference from the input hint and supported-link docs.
- Show the paste-link prompt only before loading begins, not over a loaded audio
  stream, loading message or playback error.

- Use sun/moon emoji for the theme button, retaining accessible action labels
  and hover tooltips.
- Limit playback speeds to 0.85×–1.25× in 0.05× steps, with 1.00× as default.

- Start the Windows launcher with an empty player instead of a preset video.
- Add nature-inspired day/night colors with system defaults, saved overrides
  and cross-tab synchronization.
- Retain theme controls in focus mode without reloading playback.
- Add deterministic browser regression checks, GitHub Actions, contribution
  and security guidance, MIT license and third-party notices.
- Exclude local engines, investigation captures, generated screenshots and
  credentials from Git and source exports.

### 1.0.0 — initial local implementation

- Native audio/video playback through an isolated yt-dlp adapter.
- Optional SponsorBlock, local history, focus mode and sleep timer.
- Verified engine updates and rollback.

---

<a id="francais"></a>
## Français

### Non publié
- Ajouter la documentation bilingue, anglais d’abord puis français, et un guide de publication GitHub.
- Ajouter un contrôle des fichiers sources et de l’index Git avant publication, ainsi qu’une archive ZIP ne contenant que les sources.
- Ajouter le bouton FR/EN, avec préférence locale mémorisée et synchronisée entre les onglets.
- Traduire commandes d’interface, aide, libellés accessibles, messages de lecture, erreurs et nombres sans interrompre la lecture ni réinitialiser les réglages.
- Ajouter les tests des traductions, des états de lecture et de l’affichage français.
- Retirer la référence aux liens SkipCut dans l’aide du champ et la liste documentée des liens.
- Afficher l’invitation à coller un lien uniquement avant le chargement, pas au-dessus d’un contenu audio chargé ni d’un message d’erreur.
- Utiliser les émojis soleil/lune pour les couleurs, avec libellés accessibles et infobulles.
- Proposer les vitesses de 0,85× à 1,25× par pas de 0,05×, avec 1,00× par défaut.
- Ouvrir le lanceur Windows sur un lecteur vide, sans vidéo présélectionnée.
- Ajouter les palettes jour/nuit inspirées de la nature, le réglage système et la synchronisation des préférences.
- Conserver les commandes de couleurs en mode concentration sans recharger le média.
- Préparer les tests de navigateur, GitHub Actions, les guides de contribution et de sécurité, la licence MIT et les avis relatifs aux tiers.
- Exclure les moteurs téléchargés, captures privées, dépendances et identifiants des sources publiées.

### 1.0.0 — première implémentation locale
- Lecture audio/vidéo native avec un adaptateur yt-dlp isolé.
- SponsorBlock facultatif, historique local, mode concentration et minuterie.
- Vérification des mises à jour du moteur et retour à la version précédente.
