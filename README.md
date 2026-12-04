# Better ESILV

Better ESILV est un projet étudiant indépendant qui vise à créer un client Chrome pour le portail DVHE, avec une interface plus lisible, une navigation plus claire et une mise en page adaptée aux petits écrans.

Le client est en cours de développement. Le prototype actuel permet de tester l’ajout et le retrait d’une feuille de style dans l’onglet courant.

## Indépendance et périmètre

Better ESILV est une initiative non officielle, sans affiliation avec DVHE ou ses associés. Les noms DVHE et ESILV servent à identifier le portail et le contexte du projet. Les informations affichées sur le portail officiel font référence.

Le projet se limite à la présentation des pages auxquelles l’utilisateur a déjà accès avec son propre compte. La connexion passe par le portail officiel. Utilise ton compte et respecte les conditions d’utilisation du portail.

## Confidentialité et sécurité

Le prototype fonctionne dans Chrome. Il ne demande pas de mot de passe, n’envoie pas de données étudiantes à un serveur et ne modifie aucun dossier sur le portail.

- `activeTab` accorde un accès temporaire à l’onglet actif lorsque l’utilisateur déclenche l’action. `scripting` sert à ajouter ou à retirer le CSS.
- Le manifeste déclare aussi un script de contenu pour les pages HTTPS de `devinci.fr` et de ses sous-domaines. La permission `storage` est déclarée mais reste inutilisée dans le prototype actuel.
- Pour les évolutions du client, le projet privilégie le traitement local, les permissions limitées aux fonctions utilisées et les données fictives pour les tests. Les identifiants, cookies de session, notes et captures nominatives doivent rester hors du dépôt et des tickets publics.

Ces choix suivent les [recommandations de sécurité pour les extensions Chrome](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure) et le [principe de minimisation des données de la CNIL](https://www.cnil.fr/fr/definition/minimisation).

### Signaler une faille

Si tu découvres une faille dans Better ESILV, contacte le mainteneur du dépôt en privé. Indique la version concernée, la partie touchée et l’impact observé. Retire les données personnelles et les secrets des pièces jointes. Si le problème concerne le portail lui-même, adresse le signalement au support officiel de DVHE.

## Installation locale

Prérequis : Node.js avec npm, et Google Chrome.

1. Depuis la racine du dépôt, installe les dépendances et génère l’extension.

   ```bash
   npm ci
   npm run build
   ```

2. Ouvre `chrome://extensions` et active le **Mode développeur**.
3. Clique sur **Charger l’extension non empaquetée**, puis sélectionne le dossier `dist/`.

Le manifeste référence quatre icônes qui sont absentes du dépôt. Si Chrome refuse de charger l’extension, ajoute les fichiers `icon-16.png`, `icon-32.png`, `icon-48.png` et `icon-128.png` dans `public/img/`, ou retire le bloc `icons` de `public/manifest.json` pour ton test local. Relance le build avant de charger l’extension.

## Tester le mode focus

1. Ouvre une page HTTPS sur `devinci.fr` ou l’un de ses sous-domaines.
2. Clique sur l’icône Better ESILV. Le badge affiche **ON**.
3. Clique de nouveau. Le badge affiche **OFF**.

Le raccourci proposé est `Ctrl+B` (`⌘+B` sur macOS). Tu peux vérifier ou modifier son affectation dans `chrome://extensions/shortcuts`.

## Développement

| Commande | Effet |
| --- | --- |
| `npm run build` | Vérifie les types, puis reconstruit `dist/`. |
| `npm run dev` | Recompile les scripts TypeScript quand ils changent. |
| `npm run typecheck` | Vérifie les types sans générer de fichiers. |

Modifie les fichiers dans `src/` et `public/`. Le build recrée `dist/` à partir de ces dossiers. En mode surveillance, `public/` est copié au démarrage. Après une modification du CSS ou du manifeste, relance `npm run dev` ou lance `npm run build`, puis recharge l’extension dans Chrome et actualise l’onglet de test.

| Fichier | Rôle |
| --- | --- |
| [`public/manifest.json`](public/manifest.json) | Déclare les permissions, le service worker et le raccourci. |
| [`public/styles/focus-mode.css`](public/styles/focus-mode.css) | Définit le style appliqué quand le mode focus est actif. |
| [`src/scripts/background.ts`](src/scripts/background.ts) | Traite le clic, vérifie le domaine et ajoute ou retire le CSS. |
| [`src/scripts/content.ts`](src/scripts/content.ts) | Peut afficher une estimation du temps de lecture sur les pages contenant un article adapté. |
| [`build.mjs`](build.mjs) | Copie les ressources et compile les scripts avec esbuild. |
