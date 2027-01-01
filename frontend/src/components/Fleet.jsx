// Fleet.jsx — catalogue public avec cache, squelettes et images responsives
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Car, Fuel, Gauge, RefreshCw, Users } from 'lucide-react';
import useFleet from '../hooks/useFleet';
import CarImage from './CarImage';
import { getCarPhotoUrls } from '../utils/carImage';

const SKELETON_COUNT = 6;

const FleetSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8" aria-hidden="true">
    {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-2xl border border-white/[0.06] bg-bg-elevated"
      >
        <div className="dd-skeleton aspect-[16/10] w-full" />
        <div className="space-y-4 p-6">
          <div className="dd-skeleton h-3 w-24 rounded-sm" />
          <div className="dd-skeleton h-6 w-3/5 rounded-sm" />
          <div className="flex gap-4">
            <div className="dd-skeleton h-3 w-16 rounded-sm" />
            <div className="dd-skeleton h-3 w-16 rounded-sm" />
            <div className="dd-skeleton h-3 w-16 rounded-sm" />
          </div>
          <div className="dd-skeleton h-10 w-full rounded-md" />
        </div>
      </div>
    ))}
  </div>
);

const Spec = ({ icon: Icon, children }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
    <Icon size={14} className="text-accent" aria-hidden="true" />
    {children}
  </span>
);

const Fleet = () => {
  const { cars, loading, error, reload } = useFleet();
  const [brandFilter, setBrandFilter] = useState('all');

  // Si la marque sélectionnée disparaît après revalidation, revenir à « Toutes ».
  useEffect(() => {
    if (brandFilter === 'all') return;
    if (!cars.some((car) => car.brand === brandFilter)) setBrandFilter('all');
  }, [cars, brandFilter]);

  const brands = useMemo(() => {
    const set = new Set(cars.map((car) => car.brand).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [cars]);

  const filtered = useMemo(
    () => (brandFilter === 'all' ? cars : cars.filter((car) => car.brand === brandFilter)),
    [cars, brandFilter],
  );

  return (
    <section id="fleet" className="scroll-mt-20 border-t border-white/[0.06] bg-bg py-20 md:py-28">
      <div className="container mx-auto px-6 lg:px-12">
        {/* En-tête éditorial asymétrique */}
        <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-accent">
              <span className="h-px w-8 bg-accent/70" aria-hidden="true" />
              La collection
            </p>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] text-ivory md:text-5xl">
              Une flotte <span className="text-accent">choisie</span>
              <br />
              pour chaque trajet.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-text-secondary">
              Berlines, SUV et 4x4 entretenus, présentés avec leurs caractéristiques
              réelles et leur tarif journalier. Réservation en ligne, confirmation
              par le serveur.
            </p>
            <p className="mt-3 text-xs text-text-muted">
              Flotte de démonstration portfolio — données et tarifs fictifs.
            </p>
          </div>
        </div>

        {/* Filtres par marque */}
        {!loading && !error && brands.length > 2 && (
          <div className="mb-10 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer par marque">
            {brands.map((brand) => {
              const active = brandFilter === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBrandFilter(brand)}
                  className={`min-h-[40px] rounded-full border px-4 py-2 text-sm transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    active
                      ? 'border-accent bg-accent text-bg'
                      : 'border-white/10 text-text-secondary hover:border-accent/50 hover:text-ivory'
                  }`}
                >
                  {brand === 'all' ? 'Toutes' : brand}
                </button>
              );
            })}
            <span className="ml-auto text-xs text-text-muted" aria-live="polite">
              {filtered.length} véhicule{filtered.length > 1 ? 's' : ''}
            </span>
          </div>
        )}

        {loading ? (
          <div aria-busy="true" aria-live="polite">
            <p className="sr-only">Chargement de la flotte…</p>
            <FleetSkeleton />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mx-auto max-w-lg rounded-2xl border border-white/[0.08] bg-bg-elevated p-8 text-center"
          >
            <p className="font-display text-xl text-ivory">Flotte momentanément indisponible</p>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-accent/60 px-5 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RefreshCw size={15} aria-hidden="true" />
              Réessayer
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-bg-elevated p-10 text-center">
            <p className="text-ivory">Aucun véhicule disponible pour le moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {filtered.map((car, index) => {
              const hasPhoto = Boolean(getCarPhotoUrls(car).fallback);
              const photoCount = car.photos ? car.photos.length : car.image_url ? 1 : 0;
              const label = `${car.brand} ${car.model}`;

              return (
                <article
                  key={car.id}
                  className="dd-card-in group flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-bg-elevated transition-colors duration-300 hover:border-accent/35"
                  style={{ animationDelay: `${Math.min(index * 45, 270)}ms` }}
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                    {hasPhoto ? (
                      <CarImage
                        car={car}
                        alt={`${label} — location premium à Dakar`}
                        width={800}
                        height={500}
                        loading="lazy"
                        decoding="async"
                        sizes="(min-width: 1024px) 380px, (min-width: 768px) 46vw, 92vw"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <Car size={64} className="absolute inset-0 m-auto text-accent/25" aria-hidden="true" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-bg/80 via-bg/10 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-bg/70 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-ivory backdrop-blur-sm">
                      {car.brand}
                    </span>
                    {photoCount > 1 && (
                      <span className="absolute right-4 top-4 rounded-full border border-white/10 bg-bg/70 px-2.5 py-1 text-[11px] text-ivory backdrop-blur-sm">
                        {photoCount} photos
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-2xl leading-tight text-ivory">
                        {car.name || label}
                      </h3>
                      <span className="shrink-0 font-display text-sm text-text-muted" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs uppercase tracking-[0.14em] text-text-muted">
                      {car.year} · {car.transmission} · {car.fuel_type || 'Essence'}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
                      <Spec icon={Gauge}>{car.horsepower ? `${car.horsepower} ch` : '—'}</Spec>
                      <Spec icon={Users}>{car.seats || 5} places</Spec>
                      <Spec icon={Fuel}>{car.fuel_type || 'Essence'}</Spec>
                    </div>

                    <div className="mt-6 flex items-end justify-between gap-4 border-t border-white/[0.07] pt-5">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-text-muted">
                          Tarif journalier
                        </p>
                        <p className="mt-1 font-display text-2xl text-accent">
                          {Number(car.price_per_day).toLocaleString('fr-FR')}
                          <span className="ml-1 font-sans text-xs text-text-secondary">FCFA / jour</span>
                        </p>
                      </div>
                      <Link
                        to={`/reservation/${car.id}`}
                        aria-label={`Réserver ${label}`}
                        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg border border-accent/45 px-4 py-2.5 text-sm font-medium text-accent transition-colors duration-200 hover:bg-accent hover:text-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        Réserver
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-14 text-center">
          <Link
            to="/reservation"
            className="inline-flex items-center gap-2 text-sm font-medium text-accent underline-offset-4 transition-colors hover:text-accent-hover hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Réserver un véhicule de la flotte
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Fleet;
