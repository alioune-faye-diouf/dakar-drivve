import { useCallback, useEffect, useState } from 'react';
import { fetchCars, getCachedFleet } from '../services/api';

/**
 * Chargement de la flotte avec cache mémoire + stockage local.
 * - données en cache : affichage immédiat, revalidation en arrière-plan
 * - aucune donnée : squelette puis affichage progressif
 */
export default function useFleet() {
  const initial = getCachedFleet();
  const [cars, setCars] = useState(() => (initial ? initial.data : []));
  const [loading, setLoading] = useState(() => !initial);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const cached = getCachedFleet();
    if (!cached) setLoading(true);
    setError(null);

    fetchCars({ force: reloadKey > 0 })
      .then((data) => {
        if (!active) return;
        setCars(Array.isArray(data) ? data : []);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        // En cas d'échec, on garde les données en cache si elles existent.
        if (!getCachedFleet()) {
          setCars([]);
          setError(
            'Impossible de charger la flotte pour le moment. Vérifiez votre connexion puis réessayez.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { cars, loading, error, reload };
}
