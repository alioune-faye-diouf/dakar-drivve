// Hero.jsx — première impression éditoriale, vidéo différée après le premier rendu
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown } from 'lucide-react';

const scrollToFleet = () => {
  const element = document.getElementById('fleet');
  if (!element) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
};

const shouldLoadVideo = () => {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia?.('(max-width: 767px)').matches) return false;
  const connection = navigator.connection;
  if (connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || ''))) {
    return false;
  }
  return true;
};

const Hero = () => {
  const [videoReady, setVideoReady] = useState(false);

  // Le poster s'affiche immédiatement. La vidéo (3,6 Mo) ne démarre qu'après
  // le premier rendu, uniquement sur grand écran avec une connexion correcte.
  useEffect(() => {
    if (!shouldLoadVideo()) return undefined;
    let idleId;
    let timerId;
    const start = () => setVideoReady(true);
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(start, { timeout: 2500 });
    } else {
      timerId = window.setTimeout(start, 1400);
    }
    return () => {
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-bg">
      {/* Média de fond */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-poster.jpg"
          alt=""
          aria-hidden="true"
          width="1600"
          height="1150"
          fetchPriority="high"
          className="h-full w-full object-cover"
        />
        {videoReady && (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            className="dd-hero-video absolute inset-0 h-full w-full object-cover"
          >
            <source src="/videos/hero-optimized.mp4" type="video/mp4" />
          </video>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-bg/75 via-bg/45 to-bg/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/85 via-bg/25 to-transparent" />
      </div>

      <div className="relative z-10 w-full pb-24 pt-32">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="max-w-3xl">
            <p className="dd-rise flex items-center gap-3 text-xs font-medium uppercase tracking-[0.24em] text-accent">
              <span className="h-px w-10 bg-accent/70" aria-hidden="true" />
              Location automobile premium · Dakar
            </p>
            <h1
              className="dd-rise mt-6 font-display text-[2.65rem] leading-[1.04] text-ivory sm:text-5xl md:text-6xl lg:text-[4.6rem]"
              style={{ animationDelay: '70ms' }}
            >
              L'excellence automobile,
              <br />
              <span className="text-accent">au cœur de Dakar.</span>
            </h1>
            <p
              className="dd-rise mt-6 max-w-xl text-base leading-relaxed text-ivory/70 md:text-lg"
              style={{ animationDelay: '140ms' }}
            >
              Une flotte de véhicules premium sélectionnés à Dakar. Choisissez votre
              véhicule, indiquez vos dates et réservez en quelques minutes.
            </p>

            <div
              className="dd-rise mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: '210ms' }}
            >
              <Link
                to="/reservation"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg bg-accent px-7 py-3.5 text-sm font-semibold tracking-wide text-bg transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Réserver un véhicule
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={scrollToFleet}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg border border-ivory/25 px-7 py-3.5 text-sm font-medium tracking-wide text-ivory transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Découvrir la flotte
                <ArrowDown size={16} aria-hidden="true" />
              </button>
            </div>

            <p
              className="dd-rise mt-8 text-xs text-ivory/45"
              style={{ animationDelay: '280ms' }}
            >
              Site de démonstration portfolio · paiement simulé.
            </p>
          </div>
        </div>
      </div>

      {/* Repère de défilement */}
      <button
        type="button"
        onClick={scrollToFleet}
        aria-label="Faire défiler vers la flotte"
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-ivory/50 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent md:flex"
      >
        Défiler
        <span className="h-10 w-px overflow-hidden bg-ivory/20" aria-hidden="true">
          <span className="dd-scroll-line block h-1/2 w-full bg-accent" />
        </span>
      </button>
    </section>
  );
};

export default Hero;
