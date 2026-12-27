// Hero.jsx
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';

const Hero = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative h-screen min-h-[640px] flex items-center justify-center overflow-hidden bg-bg">
      {/* Média */}
      {!reduceMotion ? (
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/images/hero-poster.jpg"
          preload="metadata"
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/videos/hero-optimized.mp4" type="video/mp4" />
        </video>
      ) : (
        <img
          src="/images/hero-poster.jpg"
          alt=""
          aria-hidden="true"
          width="1920"
          height="1080"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-bg/70 via-bg/40 to-bg/85" />

      <div className="relative z-10 w-full">
        <div className="container mx-auto px-6 lg:px-12">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <p className="text-accent text-xs md:text-sm tracking-widest uppercase mb-6">
              Location automobile premium · Dakar
            </p>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl leading-[1.05] text-ivory mb-6">
              L'excellence automobile,
              <br />
              <span className="text-accent">au cœur de Dakar.</span>
            </h1>
            <p className="text-ivory/70 text-base md:text-lg max-w-xl mb-10 leading-relaxed">
              Une flotte sélectionnée, un service attentif, une réservation simple.
              Conduisez l'exception, le temps d'un séjour ou d'un projet.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/reservation"
                className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-bg font-medium px-7 py-3.5 rounded-md transition-colors duration-200"
              >
                Réserver un véhicule
                <ArrowRight size={18} />
              </Link>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('fleet');
                  if (el) {
                    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
                  }
                }}
                className="inline-flex items-center justify-center gap-2 border border-ivory/30 hover:border-accent text-ivory hover:text-accent font-medium px-7 py-3.5 rounded-md transition-colors duration-200"
              >
                Découvrir la flotte
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      {!reduceMotion && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ivory/50 text-xs tracking-widest uppercase"
        >
          <span>Défiler</span>
          <div className="w-px h-8 bg-ivory/30 relative overflow-hidden">
            <motion.div
              animate={{ y: ['0%', '100%'] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="absolute top-0 left-0 w-full h-1/2 bg-accent"
            />
          </div>
        </motion.div>
      )}
    </section>
  );
};

export default Hero;