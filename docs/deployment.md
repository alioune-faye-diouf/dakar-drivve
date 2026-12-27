# Déploiement portfolio DAKAR DRIVE

Architecture cible (forfaits gratuits uniquement, aucun domaine payant) :

| Composant | Service | Offre |
|---|---|---|
| Frontend React/Vite | Netlify | Free (`*.netlify.app`) |
| Backend NestJS | Render | Free Web Service (`*.onrender.com`) |
| Base PostgreSQL | Neon | Free |

DAKAR DRIVE est un **portfolio de démonstration** : les données de la flotte sont fictives et les paiements sont **simulés**. Le site ne doit pas être présenté comme une plateforme commerciale prête à encaisser des paiements.

## 1. Base PostgreSQL Neon

1. Créer un compte Neon Free et un projet dédié DAKAR DRIVE (région proche, par ex. Francfort).
2. Récupérer la chaîne de connexion **pooled** (hôte `...-pooler...`, `sslmode=require`). La garder confidentielle : ne jamais la coller dans Git, un ticket ou un rapport.
3. Depuis la machine locale (MySQL local démarré) :

   ```bash
   # Optionnel mais recommandé : sauvegarde MySQL hors dépôt
   cd backend
   node scripts/backup-mysql.cjs
   # écrit dans %LOCALAPPDATA%\DakarDriveBackups\phase6-<horodatage>\mysql-backup.json

   npm run build
   node scripts/setup-postgres-demo.cjs
   ```

   Le script demande la chaîne de connexion avec une **saisie masquée** (ou lit `DATABASE_URL`) puis :
   - applique la migration initiale (schéma compatible PostgreSQL) ;
   - copie `brands` (6), `models` (9), `cars` (9), `car_photos` (9) et les comptes `admins` existants en conservant les ID et les empreintes bcrypt ;
   - refuse d'écrire dans des tables non vides et vérifie l'intégrité des clés étrangères ;
   - n'importe **aucune** réservation ni paiement.

   Alternative manuelle :

   ```bash
   # PowerShell
   $env:DATABASE_URL="postgresql://..."
   npm run migration:run
   node scripts/setup-postgres-demo.cjs
   ```

4. Le script de setup n'est pas rejoué à chaque déploiement. Les migrations ne sont pas exécutées automatiquement au démarrage du backend (`migrationsRun: false`, `synchronize` toujours désactivé en production).

## 2. Backend Render (Free)

Le fichier `render.yaml` décrit le service (`dakar-drive-api`, dossier `backend`, `npm ci --include=dev && npm run build`, `npm run start:prod`, health check `/health`).

Variables à renseigner dans **Render > Environment** (valeurs confidentielles saisies uniquement par le propriétaire) :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | chaîne Neon poolée (secrète) |
| `JWT_SECRET` | secret long aléatoire (secrète) |
| `ADMIN_EMAIL` | email du compte administrateur existant (même valeur que localement) |
| `ADMIN_PASSWORD` | mot de passe du compte existant (même valeur que localement) |
| `FRONTEND_URL` | `https://<site>.netlify.app` |
| `BACKEND_URL` | `https://<service>.onrender.com` |
| `ALLOWED_ORIGINS` | `https://<site>.netlify.app` |

Variables déjà fixées par `render.yaml` : `NODE_ENV=production`, `NODE_VERSION=22`, `DB_TYPE=postgres`, `TRUST_PROXY=true`, `PAYTECH_MODE=test`, `PAYTECH_API_KEY`/`PAYTECH_SECRET_KEY` factices (`test-mode-not-a-real-key`, aucune clé marchande réelle).

Comportement :
- le serveur écoute sur `0.0.0.0` et le port fourni par `PORT` (Render) ;
- CORS restreint aux origines `ALLOWED_ORIGINS`/`FRONTEND_URL` ;
- Helmet actif ; rate limiting actif ;
- au démarrage, `AdminInitService` vérifie l'email admin : comme le compte migré existe déjà, il est **conservé sans aucune modification** (aucun nouveau compte, aucun mot de passe réinitialisé). Le mécanisme historique de création par `ADMIN_EMAIL`/`ADMIN_PASSWORD` reste disponible pour une base vide ;
- photos servies depuis `backend/public/uploads/cars/` (9 JPG + 9 WebP versionnés).

**Démarrage à froid Render Free** : après ~15 minutes sans trafic, le service s'endort ; la première requête peut prendre 30 à 60 secondes. C'est normal et à mentionner aux visiteurs du portfolio. Un ping périodique n'est pas nécessaire.

## 3. Frontend Netlify (Free)

Le fichier `netlify.toml` définit : base `frontend`, build `npm run build`, publication `dist`, redirection SPA `/* -> /index.html 200`, en-têtes de sécurité (CSP, HSTS, etc.).

Variables Netlify (publiques, **aucune clé secrète** dans le frontend) :

| Variable | Valeur |
|---|---|
| `VITE_API_URL` | `https://<service>.onrender.com` |

Déploiement : connecter le dépôt GitHub `dakar-drive` (branche `main`), ou glisser le dossier `frontend` après build. Toute variable `VITE_*` est incluse dans le bundle et donc publique.

Routes vérifiables après rafraîchissement direct : `/`, `/fleet`, `/reservation`, `/reservation/:carId`, `/admin/login`, `/admin/dashboard`, `/payment/success`, `/payment/cancel`, page 404 personnalisée.

## 4. Paiement en mode démonstration

- `PAYTECH_MODE=test` : toute initiation de paiement renvoie vers `/payment/success?status=simulated&bookingId=...` sans aucun appel réseau vers PayTech.
- La page de résultat affiche « Paiement simulé — mode test » et précise qu'aucune transaction réelle n'a eu lieu.
- Ne jamais ajouter de clés marchandes réelles ni de compte NabooPay/DexPay pour cette démonstration.

## 5. Limites connues

- **Téléversements admin** : le disque Render Free est éphémère. Les nouvelles photos ajoutées depuis l'administration ne survivent pas à un redéploiement. Voir `docs/admin-photo-storage.md`.
- **Rate limiting** : stockage en mémoire du processus (mono-instance Render Free). Pour plusieurs instances, utiliser un stockage partagé (Redis).
- **Jeton admin** : stocké dans `localStorage` (risque XSS résiduel atténué par la CSP). Ne pas réutiliser ce mécanisme pour des données sensibles réelles.
- **Sauvegarde MySQL** : `%LOCALAPPDATA%\DakarDriveBackups\phase6-*\mysql-backup.json` contient des données de la base (dont empreintes admin) ; hors dépôt, ne jamais la commiter.
