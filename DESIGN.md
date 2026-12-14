# Quiet Player design / Conception de Quiet Player

[English](#english) | [Français](#francais)

<a id="english"></a>
## English

Operate surface. Nature-inspired day colors use meadow mist backgrounds, moss-green actions and earth-toned text for daylight listening. Night colors use deep forest shade, warm pale text and sage actions for low-glare evening listening. Theme is system-aware by default, with a saved day/night override and cross-tab synchronization. The 44px theme button shows a sun (☀️) to switch to day colors or a moon (🌙) to switch to night colors, as explicitly requested. Screen-reader text and a tooltip name the action (Use day colors / Use night colors); emoji are hidden from assistive technology. The button stays available in focus mode. Selecting the current system scheme returns to automatic OS behavior. Apply stored colors before paint through a blocking same-origin script; keep the restrictive CSP. System UI typography, 16px body, 32px heading, 8px control radius. One aligned 960px workspace; paste form, native player, playback settings and collapsed maintenance help. No animation, marketing content, decorative imagery or attention-seeking states. Visible labels and focus outlines, minimum 44px controls. Mobile stacks the form and settings; header controls occupy a full second row, keeping both targets at least 44px tall at 320px. Browser baseline: Chrome/Edge 123+, Firefox 120+, Safari 17.5+ (native light-dark color support). Focus mode hides secondary content while retaining an exit control. Native browser media controls supply familiar seeking, volume and fullscreen behavior. The Speed select offers 0.85× through 1.25× inclusive in 0.05× steps, defaulting to 1.00×.

### English and French
The header FR/EN action switches interface language, with the target language named in itself (Passer en français / Switch to English). English is default; a saved local choice is synchronized across tabs. The 44px language and theme buttons remain accessible in focus mode and at 320px. French text is neutral, direct and uses vous, without flags or remote translation. Update document lang, labels, tooltips, help, live statuses, errors and localized number formatting. Preserve media elements and all playback state when translating. Video titles/creator metadata and filenames are not translated; native browser media controls follow browser/OS language. Static text uses data-i18n hooks, live messages retain translation keys/parameters, and DOM updates use textContent rather than translated HTML.

---

<a id="francais"></a>
## Français

L’interface sert une tâche : écouter. Le jour, elle utilise des fonds brumeux, des commandes vert mousse et un texte aux tons de terre. La nuit, des ombres forestières, un texte clair légèrement chaud et des commandes sauge limitent l’éblouissement.

Le système choisit la palette initiale ; un choix local mémorisé est synchronisé entre les onglets. Le bouton de 44 px affiche ☀️ pour passer au jour ou 🌙 pour passer à la nuit, conformément à la demande. Son libellé pour les lecteurs d’écran et son infobulle décrivent l’action ; l’émoji est masqué aux technologies d’assistance. Le bouton reste disponible en mode concentration. Revenir à la palette actuelle du système rétablit le choix automatique. Un petit script local bloquant applique la préférence avant l’affichage, sans assouplir la politique CSP.

La typographie utilise celle du système : corps de 16 px, titre principal de 32 px, rayon des commandes de 8 px. L’espace de travail est aligné sur 960 px au maximum : champ du lien, lecteur natif, réglages et aide repliée. Pas d’animation, de contenu promotionnel, d’image décorative ni de signal visuel cherchant à attirer l’attention. Les libellés et indicateurs de focus restent visibles ; les commandes mesurent au moins 44 px.

Sur mobile, formulaire et réglages s’empilent. Les commandes d’en-tête occupent une seconde ligne à pleine largeur et restent utilisables à 320 px. Navigateurs visés : Chrome/Edge 123+, Firefox 120+, Safari 17.5+, avec prise en charge native de `light-dark()`.

Le mode concentration masque les informations secondaires et conserve sa commande de sortie. Les commandes natives assurent le déplacement dans le média, le volume et le plein écran. Le menu de vitesse propose 0,85× à 1,25× par pas de 0,05×, avec 1,00× par défaut.

### Anglais et français
Le bouton FR/EN décrit la langue cible dans cette langue : « Passer en français » ou « Switch to English ». L’anglais est proposé par défaut ; le choix local est conservé et synchronisé entre les onglets. Les boutons de langue et de couleurs mesurent 44 px et restent accessibles à 320 px et en mode concentration.

Le français est direct, neutre et utilise le vouvoiement, sans drapeau ni traduction distante. Mettez à jour l’attribut `lang`, les libellés, infobulles, textes d’aide, états, erreurs et nombres. Préservez les éléments médias et l’état de lecture pendant la traduction. Titres, métadonnées des créateurs et noms de fichiers ne sont pas traduits ; les commandes natives suivent la langue du navigateur ou du système.

Le texte statique utilise `data-i18n`, les messages dynamiques conservent leurs clés et paramètres et les mises à jour du DOM utilisent `textContent`, pas du HTML traduit.
