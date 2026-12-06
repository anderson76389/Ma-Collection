# Compte Kovelyx Cloudflare et Ma-Collection

Ma-Collection prend en charge l'API indépendante de Kovelyx : **Cloudflare Workers + D1 + Better Auth**, et non Supabase. Les catalogues sont envoyés directement au profil Kovelyx choisi ; aucune donnée ne transite par un compte Nuvio ou Kaptain.

## Connexion

1. Dans Ma-Collection, ouvrez l'icône **Compte → Compte Kovelyx**.
2. Vérifiez l'URL HTTPS du Worker Kovelyx. Elle peut être remplacée si votre Worker a une autre adresse. **Aucune clé publique Supabase n'est nécessaire.**
3. Connectez-vous avec le même e-mail et mot de passe que dans Kovelyx mobile/TV/PC. L'inscription est souvent désactivée sur le Worker en production ; créez alors le compte depuis votre propre outil de configuration Cloudflare.
4. La session Better Auth est conservée seulement dans l'onglet navigateur ; une session Supabase historique ne sera jamais réutilisée.

Le site est servi depuis https://anderson76389.github.io, autorisé par le CORS du Worker. Une copie du site sur un autre domaine doit disposer d'un CORS explicitement autorisé, sans assouplir la sécurité.

## Profils du Studio

Le Studio revient automatiquement au sélecteur après authentification. Il lit tous les profils renvoyés par `GET /v1/profiles` du compte connecté (jusqu'à huit sur le serveur actuel). Les photos privées sont lues via `GET /v1/profile-media` avec le jeton du même compte, puis affichées avec des URL temporaires en mémoire. Les collections ne sont lues que lorsqu'un profil est choisi ; aucune écriture automatique. Les paramètres du Studio non pris en charge par l'API restent locaux. Pour synchroniser les collections, vérifier puis publier explicitement sur le profil concerné.

L'icône Nuvio de l'export manuel est une copie locale du fichier officiel `NuvioMedia/NuvioTV/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png` (blob Git `782b0961276eea2ce287cfd322e5e9d721a25607`), utilisée pour identifier cette application tierce. Aucun chargement de logo depuis Nuvio.

## Publier pour PC + Android + Android TV

1. Sélectionnez les catalogues, catégories et affiches voulus sur Ma-Collection.
2. Cliquez sur **Importer la collection → Kovelyx Cloud** ou **Exporter Kovelyx → Synchroniser sur tous mes appareils**.
3. Dans l'assistant **avant la connexion au compte**, contrôlez les catalogues et sélectionnez **Affiches d'origine** ou **Bttr Posters** (genre, note, qualité, classification, langue et source), avec aperçu en direct. Aucune clé API ou jeton saisi dans un autre assistant n'est envoyé au Cloud.
4. Connectez-vous, puis choisissez le **profil cible** dans la liste réellement renvoyée par le Worker.
5. Choisissez **Fusionner** (par défaut, conserve catégories et dossiers non sélectionnés) ou **Remplacer** (confirmation supplémentaire).
6. Vérifiez ou ajustez dans **Affiches sur ce profil**, laissez **Conserver** pour ne toucher à aucun réglage existant, ou choisissez **Activer Bttr Posters** pour sélectionner note, genre, qualité, classification, langue et source avec aperçu avant envoi.
7. Appuyez sur **Publier sur ce profil**. Le site vérifie la route /ready, lit le catalogue distant, valide les données et transmet des blocs de 6 000 caractères, puis publie le manifeste seulement après un transfert complet.
8. Si Bttr est activé, le site publie **après la vérification du catalogue** la préférence Kovelyx `profile_settings/visual_custom_poster_v1` (motif HTTPS public, sans clé) puis relit le réglage. Un échec Better Posters est signalé sans prétendre que toute la publication a échoué. Les clients à jour appliquent cette préférence après leur synchronisation.
9. Dans les apps Kovelyx installées, vérifiez le **même compte et profil** et lancez/attendez la synchronisation.

Les publications concurrentes sont protégées par la révision du manifeste. Le serveur refuse HTTP 409 en cas de conflit ; Ma-Collection ne force pas un écrasement. Le contenu est limité à **4 Mo UTF-8 / 700 blocs** par catalogue ; réduisez la sélection si ce seuil est atteint. Les fichiers JSON de secours et le pont local PC restent disponibles.

L'import des collections ne permet pas d'installer les extensions à distance. Les sources addon doivent déjà être configurées sur vos appareils. Les visuels liés à des URL tierces doivent être accessibles depuis l'appareil.

## Coffre chiffré et données

La sauvegarde des clés et réglages sensibles utilise un coffre **AES-GCM local** et une phrase secrète. **Kovelyx Cloudflare ne propose pas d'API de coffre chiffré** : Ma-Collection ne prétend plus le synchroniser. Les anciennes données chiffrées du navigateur ne sont ni effacées ni converties. Les clés API personnelles ne doivent jamais figurer dans les catalogues envoyés à D1.

La synchronisation des catalogues utilise les routes Kovelyx : POST /api/auth/sign-in/email, GET /v1/me, GET /v1/profiles, GET /v1/sync, POST /v1/catalogue-chunk et POST /v1/catalogue-manifest.

Un test GitHub Pages ou une suite de tests Node ne vaut pas vérification réelle sur les trois appareils. Si /ready n'annonce pas catalogueSnapshotSchema: 1, le **Worker de production doit être mis à jour avec sauvegarde D1 préalable** avant que le Push Cloud soit utilisable. Voir le guide services/kovelyx-cloudflare/README.md du dépôt Kovelyx.

## Indépendance et compatibilité

- **Kovelyx Cloud** : publication directe et synchronisation prévue entre les trois clients ; distinct de Nuvio.
- **Kovelyx PC local** : import via http://127.0.0.1:38761 avec confirmation dans Windows, qui reste disponible sans compte.
- **Nuvio** : uniquement export JSON volontaire pour import manuel sur une application différente.

Aucune migration forcée des comptes ou des données existantes. L’ancien script SQL Supabase, incompatible avec D1, a été retiré de l’arborescence active. Il reste récupérable dans l’historique Git si nécessaire.

## Un catalogue apparaît sur mobile mais reste vide

La synchronisation Cloudflare transfère **les catégories, dossiers, définitions de sources et affiches de dossiers**, pas les films/séries préchargés, ni les identifiants des fournisseurs. Chaque appareil exécute ses propres requêtes :

- **TMDB** : vérifier sur mobile que TMDB est activé et que la clé API de l'appareil fonctionne (ou qu'une clé intégrée à Kovelyx est effectivement opérationnelle). Un catalogue `DISCOVER`, `LIST`, `PERSON`, `COMPANY` ou `COLLECTION` nécessite une réponse de TMDB.
- **Trakt** : contrôler le compte/jeton autorisé, la visibilité de la liste et sa disponibilité.
- **Extensions** : installer et activer le même addon et ses catalogues sur l'appareil. L'export Ma-Collection ne contient pas l'APK ou le manifeste de l'addon.
- **Filtres** : certains critères de dates, région, notes, genres ou services peuvent légitimement retourner zéro résultat.
- **Compte** : vérifier le même compte et **le même profil** (ID de profil Cloudflare), mettre Kovelyx à jour, puis relancer une synchronisation.

Le dialogue Cloud affiche combien de dossiers et de sources TMDB/Trakt/addons seront publiés, indique les identifiants des extensions à installer et refuse les dossiers réellement sans source. L’assistant Cloud propose Bttr Posters avant l’étape compte/profil. Ces contrôles ne prouvent **pas** que chaque API retourne des résultats depuis le téléphone. Pour isoler la panne, essayer d'abord une liste TMDB publique réputée contenir des œuvres, puis contrôler le message d'erreur réseau/API dans Kovelyx. Ne pas republier en mode **Remplacer** juste pour corriger une clé manquante.

Les affiches Bttr nécessitent que **btttr.cc** reste accessible depuis les appareils ; leur réglage est distinct du contenu des catalogues. Si ce service est indisponible, les catalogues et leurs sources ne doivent pas être effacés.
