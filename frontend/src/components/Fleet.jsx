// Fleet.jsx
import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Car, Gauge, Users, Fuel, Loader2, Filter } from 'lucide-react';
import { fetchCars } from '../services/api';
import CarImage from './CarImage';
import { getCarPhotoUrls } from '../utils/carImage';

const Fleet = () => {
  const reduceMotion = useReducedMotion();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [brandFilter, setBrandFilter] = useState('all');

  useEffect(() => {
    const loadCars = async () => {
      try {
        setLoading(true);
        const data = await fetchCars();
        setCars(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Erreur chargement flotte', err);
        setError('Impossible de charger la flotte. Veuillez réessayer plus tard.');
      } finally {
        setLoading(false);
      }
    };
    loadCars();
  }, []);

  const brands = useMemo(() => {
    const set = new Set(cars.map((c) => c.brand).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [cars]);

  const filtered = useMemo(
    () => (brandFilter === 'all' ? cars : cars.filter((c) => c.brand === brandFilter)),
    [cars, brandFilter]
  );

  return (
    <section id="fleet" className="py-24 bg-bg">
      <div className="container mx-auto px-6 lg:px-12">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="text-accent uppercase tracking-widest text-xs font-medium">
            Notre collection
          </span>
          <h2 className="font-display text-3xl md:text-5xl text-ivory mt-4 mb-5">
            Flotte <span className="text-accent">Premium</span>
          </h2>
          <p className="text-ivory/60 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Chaque véhicule est rigoureusement sélectionné et entretenu pour offrir une expérience de conduite incomparable.
          </p>
          <p className="text-ivory/40 text-xs mt-2 italic">
            Flotte de démonstration portfolio — données et tarifs fictifs.
          </p>
        </motion.div>

        {/* Filtre par marque */}
        {brands.length > 2 && (
          <div className="flex items-center justify-center gap-3 mb-10 flex-wrap">
            <Filter size={16} className="text-ivory/50" />
            {brands.map((b) => (
              <button
                key={b}
                onClick={() => setBrandFilter(b)}
                className={`text-sm px-4 py-2 rounded-full border transition-colors duration-200 ${
                  brandFilter === b
                    ? 'bg-accent text-bg border-accent'
                    : 'border-border text-ivory/70 hover:border-accent/50 hover:text-ivory'
                }`}
              >
                {b === 'all' ? 'Toutes' : b}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin text-accent mr-3" size={28} />
            <span className="text-ivory/60">Chargement de la flotte...</span>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-error">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 text-accent underline underline-offset-4 hover:no-underline"
            >
              Réessayer
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-ivory/60">Aucun véhicule disponible pour le moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filtered.map((car, index) => {
              const hasPhoto = Boolean(getCarPhotoUrls(car).fallback);
              const photoCount = car.photos ? car.photos.length : car.image_url ? 1 : 0;

              return (
                <motion.article
                  key={car.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ delay: Math.min(index * 0.06, 0.3), duration: 0.6 }}
                  className="group bg-surface border border-border rounded-xl overflow-hidden transition-all duration-300 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5 flex flex-col"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-bg-elevated">
                    {hasPhoto ? (
                      <CarImage
                        car={car}
                        alt={`${car.brand} ${car.model}`}
                        loading="lazy"
                        decoding="async"
                        sizes="(min-width: 1024px) 380px, (min-width: 768px) 45vw, 92vw"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <Car size={72} className="absolute inset-0 m-auto text-accent/30" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent to-transparent" />
                    {photoCount > 1 && (
                      <span className="absolute top-3 right-3 bg-bg/70 backdrop-blur-sm text-ivory text-xs px-2.5 py-1 rounded-full border border-border/60">
                        {photoCount} photos
                      </span>
                    )}
                  </div>

                  <div className="p-5 lg:p-6 flex flex-col flex-1">
                    <h3 className="font-display text-xl text-ivory mb-1">
                      {car.name || `${car.brand} ${car.model}`}
                    </h3>
                    <p className="text-ivory/50 text-xs uppercase tracking-wider mb-4">
                      {car.year} · {car.transmission} · {car.fuel_type || 'Essence'}
                    </p>

                    <div className="grid grid-cols-2 gap-3 mb-5 text-xs text-ivory/70">
                      <div className="flex items-center gap-2">
                        <Gauge size={14} className="text-accent flex-shrink-0" />
                        <span>{car.horsepower ? `${car.horsepower} ch` : '—'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={14} className="text-accent flex-shrink-0" />
                        <span>{car.seats || 5} places</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Fuel size={14} className="text-accent flex-shrink-0" />
                        <span>{car.fuel_type || 'Essence'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Car size={14} className="text-accent flex-shrink-0" />
                        <span>{car.category || 'Berline'}</span>
                      </div>
                    </div>

                    <div className="mt-auto pt-4 border-t border-border flex items-baseline justify-between">
                      <span className="text-xs uppercase tracking-wider text-ivory/50">
                        Tarif journalier
                      </span>
                      <span className="text-lg text-ivory">
                        <span className="text-accent font-semibold">
                          {Number(car.price_per_day).toLocaleString('fr-FR')}
                        </span>{' '}
                        <span className="text-xs text-ivory/50">FCFA/j</span>
                      </span>
                    </div>

                    <Link
                      to={`/reservation/${car.id}`}
                      className="mt-5 block w-full text-center border border-accent/60 text-accent hover:bg-accent hover:text-bg font-medium py-2.5 rounded-md transition-colors duration-200 text-sm tracking-wide"
                    >
                      Réserver ce véhicule
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        <div className="text-center mt-14">
          <Link
            to="/reservation"
            className="text-base text-accent underline underline-offset-4 hover:no-underline"
          >
            Réserver un véhicule de la flotte →
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Fleet;