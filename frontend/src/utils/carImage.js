export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const OPTIMIZED_PREFIX = '/uploads/cars/web/';

/** Transforme un chemin API relatif en URL absolue. */
export function resolveApiUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}${path}`;
}

/**
 * Renvoie l'URL WebP optimisée (1600 px) si le fichier source se trouve dans
 * /uploads/cars/. Le composant CarImage retombe sur l'original en cas d'échec.
 */
export function getOptimizedPhotoUrl(path) {
  if (typeof path !== 'string') return null;
  const match = path.match(/^\/uploads\/cars\/([^/]+)\.(jpe?g|png)$/i);
  if (!match) return null;
  return `${API_URL}${OPTIMIZED_PREFIX}${match[1]}.webp`;
}

/** Chemins de la photo principale d'un véhicule (optimisé + original). */
export function getCarPhotoUrls(car) {
  const path =
    car?.photos && car.photos.length > 0
      ? (car.photos.find((p) => p.is_primary) || car.photos[0]).file_path
      : car?.image_url;
  const original = resolveApiUrl(path);
  const optimized = getOptimizedPhotoUrl(path);
  return { src: optimized || original, fallback: original };
}
