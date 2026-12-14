# Security policy / Politique de sécurité

[English](#english) | [Français](#francais)

<a id="english"></a>
## English

This is a local, development-stage application, not an internet-facing service.
Only the current development version is maintained. No formal support or
response-time guarantee is offered.

### Reporting a vulnerability

Do not post cookies, signed media URLs, personal viewing history or exploit
details publicly. Once this repository is on GitHub, use its **Security →
Report a vulnerability** feature if private reporting is enabled. If that
feature is unavailable, open a minimal issue requesting a private reporting
channel without disclosing the exploit.

Before publication, the repository owner should enable private vulnerability
reporting and Dependabot alerts in repository settings.

### Intended boundaries

- Bind only to 127.0.0.1. Do not forward the port or deploy this server publicly.
- Never treat the media proxy as a general-purpose proxy.
- Do not import browser cookies, execute arbitrary extractor arguments from
  browser requests, or permit untrusted plugins.
- Engine updates download executable code from official yt-dlp releases.
  SHA256 validation checks integrity against that release's published
  checksums; it does not independently authenticate a compromised publisher.
- Keep Node.js, browser and extraction engine updated. A newer engine does not
  guarantee compatibility with YouTube.

### Publication checks

`npm run check:upload` reviews candidate source files and staged Git content for selected sensitive filenames and secret patterns. It is not a complete secret scan or security audit. Review staged changes manually. If a secret was published, revoke it first; deleting a file or adding .gitignore does not remove old Git history.

---

<a id="francais"></a>
## Français

Cette application locale est en cours de développement. Ce n’est pas un service destiné à être exposé sur Internet. Seule la version de développement actuelle est maintenue ; aucun délai de réponse ni engagement de support n’est garanti.

### Signaler une vulnérabilité
Ne publiez ni cookies, ni liens vidéo signés, ni historique personnel, ni détails d’exploitation. Une fois le dépôt publié sur GitHub, utilisez **Security → Report a vulnerability** si le signalement privé est activé. Sinon, ouvrez un ticket demandant un canal privé, sans décrire l’exploitation.

Avant publication, le propriétaire du dépôt doit activer le signalement privé des vulnérabilités et les alertes Dependabot dans les paramètres.

### Limites prévues
- Le serveur doit écouter uniquement sur `127.0.0.1`. Ne redirigez pas son port et ne le déployez pas publiquement.
- Le proxy de médias n’est pas un proxy généraliste.
- N’importez pas de cookies du navigateur, n’acceptez pas d’arguments d’extracteur arbitraires depuis une requête et n’autorisez pas de plugins non fiables.
- Les mises à jour téléchargent du code exécutable depuis les versions officielles de yt-dlp. La vérification SHA256 contrôle l’intégrité par rapport aux sommes publiées ; elle ne protège pas indépendamment contre la compromission de l’éditeur.
- Maintenez Node.js, le navigateur et le moteur à jour. Une version récente ne garantit pas la compatibilité avec YouTube.

### Vérification avant publication
`npm run check:upload` examine les fichiers sources candidats et le contenu déjà placé dans l’index Git. Il recherche certains noms de fichiers sensibles et motifs de secrets. Il ne détecte pas tous les secrets et ne remplace ni la relecture du contenu indexé ni un audit de sécurité complet.

Si un secret a déjà été publié, révoquez-le d’abord. Le supprimer du dernier fichier ou ajouter son nom à `.gitignore` ne le supprime pas de l’historique.
