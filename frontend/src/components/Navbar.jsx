// Navbar.jsx
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import CarMark from './CarMark';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const toggleRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const blurMenuFocus = useCallback(() => {
    if (menuRef.current?.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }, []);

  // Fermer le menu mobile à chaque changement de route ou de section.
  useEffect(() => {
    if (menuRef.current?.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    setMobileOpen(false);
  }, [location.pathname, location.hash, location.key]);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        !toggleRef.current?.contains(e.target)
      ) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileOpen]);

  // Verrouillage du scroll lorsque le menu mobile est ouvert.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const closeMenu = useCallback(() => {
    blurMenuFocus();
    setMobileOpen(false);
  }, [blurMenuFocus]);

  // Lien vers une section de l'accueil (/#fleet, /#contact).
  const handleSectionLink = (section) => (e) => {
    blurMenuFocus();
    setMobileOpen(false);
    // Rétablit immédiatement le scroll si le menu mobile était ouvert.
    document.body.style.overflow = '';
    if (location.pathname !== '/') return; // laisse Link naviguer vers /#section
    e.preventDefault();
    navigate(`/#${section}`);
    const scrollToSection = () => {
      const element = document.getElementById(section);
      if (element) {
        element.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }
    };
    scrollToSection();
    requestAnimationFrame(scrollToSection);
  };

  const isHome = location.pathname === '/' && !location.hash;
  const isFleet = location.pathname === '/' && location.hash === '#fleet';
  const isReservation =
    location.pathname.startsWith('/reservation') ||
    location.pathname.startsWith('/booking');
  const isContact = location.pathname === '/' && location.hash === '#contact';

  const linkClass = (active) =>
    `relative text-sm tracking-wide transition-colors duration-200 ${
      active ? 'text-accent' : 'text-ivory/80 hover:text-ivory'
    } after:absolute after:left-0 after:-bottom-1 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:after:scale-x-100 ${
      active ? 'after:scale-x-100' : ''
    }`;

  const mobileLinkClass =
    'flex min-h-[48px] items-center border-b border-border/40 py-3 text-left text-base text-ivory/80 transition-colors last:border-0 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

  return (
    <nav
      aria-label="Navigation principale"
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-border/60 bg-bg/85 py-3 backdrop-blur-xl'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="container mx-auto flex items-center justify-between px-6 lg:px-12">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 rounded-sm text-xl tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          aria-label="DAKAR DRIVE — Retour à l'accueil"
        >
          <CarMark className="shrink-0 text-accent" size={30} />
          <span className="font-light text-ivory">DAKAR</span>
          <span className="font-medium text-accent">DRIVE</span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            to="/"
            className={linkClass(isHome)}
            aria-current={isHome ? 'page' : undefined}
          >
            Accueil
          </Link>
          <Link
            to="/#fleet"
            onClick={handleSectionLink('fleet')}
            className={linkClass(isFleet)}
          >
            Flotte
          </Link>
          <Link
            to="/reservation"
            className={linkClass(isReservation)}
            aria-current={isReservation ? 'page' : undefined}
          >
            Réservation
          </Link>
          <Link
            to="/#contact"
            onClick={handleSectionLink('contact')}
            className={linkClass(isContact)}
          >
            Contact
          </Link>
          <Link
            to="/reservation"
            className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-bg transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Réserver
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          ref={toggleRef}
          type="button"
          className="p-2 -mr-2 text-ivory md:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        ref={menuRef}
        id="mobile-navigation"
        aria-hidden={!mobileOpen}
        className={`absolute inset-x-0 top-full overflow-hidden border-t border-border/60 bg-bg shadow-lg transition-all duration-300 md:hidden ${
          mobileOpen
            ? 'visible max-h-[calc(100vh-4rem)] overflow-y-auto opacity-100'
            : 'invisible pointer-events-none max-h-0 opacity-0'
        }`}
      >
        <div className="flex flex-col gap-1 px-6 py-4 text-base">
          <Link
            to="/"
            onClick={closeMenu}
            tabIndex={mobileOpen ? 0 : -1}
            className={mobileLinkClass}
            aria-current={isHome ? 'page' : undefined}
          >
            Accueil
          </Link>
          <Link
            to="/#fleet"
            onClick={handleSectionLink('fleet')}
            tabIndex={mobileOpen ? 0 : -1}
            className={mobileLinkClass}
          >
            Flotte
          </Link>
          <Link
            to="/reservation"
            onClick={closeMenu}
            tabIndex={mobileOpen ? 0 : -1}
            className={mobileLinkClass}
            aria-current={isReservation ? 'page' : undefined}
          >
            Réservation
          </Link>
          <Link
            to="/#contact"
            onClick={handleSectionLink('contact')}
            tabIndex={mobileOpen ? 0 : -1}
            className={mobileLinkClass}
          >
            Contact
          </Link>
          <Link
            to="/reservation"
            onClick={closeMenu}
            tabIndex={mobileOpen ? 0 : -1}
            className="mt-4 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 font-medium text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Réserver un véhicule
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
