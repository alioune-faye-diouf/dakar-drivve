import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import InstallBanner from '../components/InstallBanner';
import Fleet from '../components/Fleet';
import Contact from '../components/Contact';
import usePageMeta from '../hooks/usePageMeta';

// Composants lourds (Leaflet, concierge) chargés à la demande.
const MapSection = lazy(() => import('../components/MapSection'));
const AIConcierge = lazy(() => import('../components/AIConcierge'));

function scrollToHash(id) {
  const element = document.getElementById(id);
  if (!element) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}

/** Monte la carte Leaflet seulement quand la section approche du viewport. */
function DeferredMap() {
  const [shouldLoad, setShouldLoad] = useState(false);
  const sentinelRef = useRef(null);

  useEffect(() => {
    if (shouldLoad) return undefined;
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={sentinelRef}>
      {shouldLoad ? (
        <Suspense
          fallback={
            <div className="border-y border-border bg-surface py-24 text-center text-sm text-text-secondary">
              Chargement de la carte…
            </div>
          }
        >
          <MapSection />
        </Suspense>
      ) : (
        <div
          className="flex min-h-[420px] items-center justify-center border-y border-border bg-surface text-sm text-text-secondary"
          aria-hidden="true"
        >
          Chargement de la carte…
        </div>
      )}
    </div>
  );
}

const Home = () => {
  const location = useLocation();
  const [showConcierge, setShowConcierge] = useState(false);

  usePageMeta(
    'DAKAR DRIVE — Location automobile premium à Dakar',
    'DAKAR DRIVE : location de véhicules premium à Dakar. Flotte sélectionnée, réservation en ligne et concierge disponible.',
  );

  useEffect(() => {
    const timer = setTimeout(() => setShowConcierge(true), 1800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!location.hash) return undefined;
    const id = location.hash.substring(1);
    scrollToHash(id);
    const frame = requestAnimationFrame(() => scrollToHash(id));
    const timer = setTimeout(() => scrollToHash(id), 150);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [location]);

  return (
    <>
      <Hero />
      <InstallBanner />
      <Fleet />
      <DeferredMap />
      <Contact />
      {showConcierge && (
        <Suspense fallback={null}>
          <AIConcierge />
        </Suspense>
      )}
    </>
  );
};

export default Home;
