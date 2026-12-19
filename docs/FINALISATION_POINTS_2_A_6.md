# Ma-Collection — finalisation des points 2 à 6 (19 décembre 2026)

**Périmètre volontairement exclu :** aucune migration des catalogues actifs vers
les instantanés TMDB (point 1), aucune réécriture des 20 catégories et aucun
changement du visuel général du site.

## 2. Dernières dépendances externes

Le [site public](https://anderson76389.github.io/Ma-Collection/) affiche **18 collections et 756 dossiers**. L’inventaire du dépôt comprend aussi les fichiers hors de cette sélection et couvre 20 catégories, 767 dossiers et 3 716 sources.

Le [service de secours](https://ma-collection.mailpromahe.workers.dev/health) répond pour 262 listes TMDB. Il conserve 261 instantanés vérifiés auprès de TMDB et une sélection locale pour la liste 8690687 des Wachowski. Huit films sur les neuf annoncés sont connus. Le neuvième reste à identifier sur une source vérifiable. Les 364 références Trakt et les 13 références à des extensions restent externes.
Pour chaque source non contrôlée, le rapport mentionne désormais le fichier, la
catégorie et le dossier concernés, avec un classement par priorité. Le rapport
est consultable dans l'artefact du workflow
**Audit de provenance des catalogues (sans collecte de listes tierces)**,
ou généré sans Internet :

```bash
node scripts/triage-catalogue-dependencies.mjs --output=triage-sources.json
```

Aucune liste communautaire Trakt n'est copiée, aucun identifiant TMDB/Trakt
n'est modifié et aucun addon tiers n'est faussement présenté comme
autohébergé. Une liste TMDB manquante n'est jamais remplacée par un contenu
approximatif. Les remplacements réels exigent droits de réutilisation, données
de référence et contrôle de non-régression.

## 3. Sauvegardes et reprise hors plateformes

- ZIP versionné et testé en CI, sans mots de passe ni sessions, avec
  empreintes SHA-256 ;
- tests de restauration du site sur un port local et simulation de coupure de
  Kaptain, avec préparation de migration des URL Ma-Art ;
- collecte des derniers artefacts Ma-Collection, Ma-Art privé et sauvegarde
  D1 chiffrée via `scripts/collect-offsite-backups.py` sur le PC du propriétaire ;
- **nouveau vérificateur hors ligne** : `scripts/verify-offsite-backups.py`
  refuse archives manquantes, dépassant le seuil de fraîcheur (45 jours par
  défaut), corrompues, dossiers symliens ou chemins hors répertoire.

La collecte finale dans un autre support n'a pas lieu automatiquement :
**GitHub/Cloudflare ne peuvent pas constituer eux-mêmes un emplacement hors
de ces fournisseurs**. L'export JSON intégral du Studio et les clés D1
nécessaires à une restauration privée doivent être conservés séparément.

## 4. Intégration Kovelyx

La publication continue d'utiliser le **compte et le profil explicitement
sélectionnés**, les blocs horodatés par empreinte, le manifeste validé en
dernier, puis une relecture complète. Tests supplémentaires : 409 de
concurrence, refus 503 d'un bloc, annulation du remplacement et profil
non autorisé, sans succès trompeur. Le même export peut être consommé
dans le cadre des synchronisations Windows/Android/TV prévues côté Kovelyx.

Ces tests valident le **contrat web/Cloudflare**. Ils ne remplacent **pas**
un essai sur trois appareils physiques avec le même compte, profil et une
synchronisation activée. Les extensions tierces restent à installer
indépendamment dans les applications.

### Contrôle de l’historique avec les serveurs précédents

Le [test navigateur](../.github/scripts/qa-profile-editor.mjs) simule deux réponses contenant aussi des paramètres de profil. À 390 px, les pages sont numérotées par décalage. À 1 440 px, le serveur renvoie un curseur. Après une recherche, le test ouvre le fichier téléchargé et vérifie que les trois rubriques sont complètes. Il contrôle aussi l’absence du titre supprimé, des paramètres et de l’adresse de la source.

Pour le dernier essai sur appareils, choisir un profil de test. Ajouter une œuvre à la bibliothèque depuis le PC, commencer sa lecture sur mobile puis reprendre sur TV. Vérifier la progression dans le Studio et dans le fichier JSON. Supprimer l’entrée de test, relancer les appareils puis vérifier qu’elle ne réapparaît pas. Passer sur un autre profil et contrôler que l’historique reste séparé.

## 5. Studio et rendu mobile

Les tests navigateur déjà existants couvrent le glisser-déposer,
les modifications de titres/affiches/sources/formats, les profils,
la sauvegarde locale IndexedDB, l'export complet sans secrets,
la restauration dans un navigateur neuf, la galerie et l'annulation.
La suite supplémentaire utilise les largeurs **320, 360 et 768 px**,
vérifie la navigation dans les onglets et le bouton Fermer, et détecte
toute mutation du catalogue pendant de simples interactions.

Il reste à contrôler les médias historiques Ma-Art introuvables à partir
de leurs octets d'origine et les modèles d'Android TV physiques.
Un simple contrôle HTTP 200 ne prouve pas l'intégrité d'une affiche.

## 6. Surveillance et mises à jour

Le workflow **Surveiller Ma-Collection Cloudflare sans clés ni surcharge** :
- lundi à samedi : seulement **4 requêtes** HTTP publiques
  (`health`, dépendances, route interne protégée, et un extrait vérifié) ;
- dimanche : les mêmes contrôles suivis de la vérification **intégrale des
  262 listes**, de leurs empreintes et de leur ordre ;
- en cas d'échec : GitHub Actions affiche un workflow rouge. Aucun token,
  compte, D1 ou clé privée n'est consulté ou transmis.

Le déploiement Cloudflare depuis GitHub Actions reste **manuel**. Le
`wrangler.toml` à la racine et celui du service compilent la **même API**
pour réduire les risques de collision avec Workers Builds. Le contrôle complet relit les listes et compare leurs identifiants, leurs empreintes et leur ordre avec l’archive locale.

Pour revenir à une version précédente, conserver les archives et les
révisions Git/Cloudflare ; effectuer une restauration d'abord en environnement
isolé. Aucun rollback automatique ne doit écraser les données du compte.

**Limite :** héberger le Worker sur Cloudflare n'est pas une garantie de
disponibilité « à vie ». Le code du Studio et le système de restauration
restent indépendants de Kaptain, mais les fonctions utilisant TMDB, Trakt,
Kovelyx ou un addon tiers restent soumises à leurs propres conditions.
