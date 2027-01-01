export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const OPTIMIZED_PREFIX = '/uploads/cars/web/';

/** Transforme un chemin API relatif en URL absolue. */
export function resolveApiUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}${path}`;
}

const getOptimizedBase = (path) => {
  if (typeof path !== 'string') return null;
  const match = path.match(/^\/uploads\/cars\/([^/]+)\.(jpe?g|png)$/i);
  if (!match) return null;
  return `${API_URL}${OPTIMIZED_PREFIX}${match[1]}`;
};

/**
 * Renvoie l'URL WebP optimisée (1600 px) si le fichier source se trouve dans
 * /uploads/cars/. Le composant CarImage retombe sur l'original en cas d'échec.
 */
export function getOptimizedPhotoUrl(path) {
  const base = getOptimizedBase(path);
  return base ? `${base}.webp` : null;
}

/**
 * URLs de la photo principale d'un véhicule.
 * - src : variante WebP 960 px (bon compromis carte desktop)
 * - srcSet : 480 / 960 / 1600 px pour les cartes responsives
 * - optimized : variante 1600 px (repli avant l'original)
 * - fallback : fichier original (JPEG/PNG) servi par l'API
 */
export function getCarPhotoUrls(car) {
  const path =
    car?.photos && car.photos.length > 0
      ? (car.photos.find((p) => p.is_primary) || car.photos[0]).file_path
      : car?.image_url;
  const original = resolveApiUrl(path);
  const base = getOptimizedBase(path);

  if (!base) {
    return { src: original, srcSet: undefined, optimized: null, fallback: original };
  }

  return {
    src: `${base}-960.webp`,
    srcSet: `${base}-480.webp 480w, ${base}-960.webp 960w, ${base}.webp 1600w`,
    optimized: `${base}.webp`,
    fallback: original,
  };
}
