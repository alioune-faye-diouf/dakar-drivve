# Stockage local des photos d'administration

Les photos téléversées depuis l'administration sont enregistrées dans le dossier local du backend (`backend/public/uploads/cars/`).

## Démonstration portfolio (Render Free + Neon Free)

- Les **9 photos de la flotte** (`uploads/cars/*.jpg`) et leurs **9 versions WebP** (`uploads/cars/web/*.webp`) sont versionnées dans Git et déployées avec le backend : elles restent disponibles comme ressources statiques.
- Les **nouveaux téléversements** effectués depuis l'administration sont écrits sur le disque éphémère de Render Free. Ils sont **perdus** au redéploiement, au redémarrage ou à la mise en veille du service gratuit, et ne sont pas copiés dans le dépôt Git.
- Les photos téléversées ne sont donc pas conservées durablement sur l'offre gratuite. Pour un usage durable, migrer vers un stockage objet S3 compatible (Cloudflare R2, Backblaze B2, AWS S3) et adapter les endpoints d'upload.
- Les fonctions administratives d'upload restent disponibles pour la démonstration ; ne pas s'appuyer sur elles pour conserver des fichiers.

## Local (MySQL)

- Les fichiers locaux ne sont pas conservés lors d'un déploiement éphémère ou d'une reconstruction de l'environnement.
- Les sauvegardes et la réplication doivent inclure ce dossier.

Cette note ne modifie aucune fonctionnalité existante.
