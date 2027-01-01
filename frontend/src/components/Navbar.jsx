// Navbar.jsx
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import BrandLogo from './BrandLogo';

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
    const handleScroll = () => setScrolled(window.scrollY > 24);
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
    `relative py-1 text-sm tracking-wide transition-colors duration-200 ${
      active ? 'text-ivory' : 'text-ivory/65 hover:text-ivory'
    } after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-left after:bg-accent after:transition-transform after:duration-300 ${
      active ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
    }`;

  const mobileLinkClass =
    'flex min-h-[52px] items-center justify-between border-b border-white/[0.06] py-3 text-left text-base text-ivory/80 transition-colors last:border-0 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

  return (
    <nav
      aria-label="Navigation principale"
      className={`fixed left-0 right-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-white/[0.07] bg-bg/90 py-3 backdrop-blur-xl'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="container mx-auto flex items-center justify-between px-6 lg:px-12">
        <Link
          to="/"
          onClick={closeMenu}
          className="inline-flex items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          aria-label="DAKAR DRIVE — Retour à l'accueil"
        >
          <BrandLogo size={30} />
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-9 md:flex">
          <Link to="/" className={linkClass(isHome)} aria-current={isHome ? 'page' : undefined}>
            Accueil
          </Link>
          <Link
            to="/#fleet"
            onClick={handleSectionLink('fleet')}
            className={linkClass(isFleet)}
            aria-current={isFleet ? 'page' : undefined}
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
            aria-current={isContact ? 'page' : undefined}
          >
            Contact
          </Link>
          <Link
            to="/reservation"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-bg transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Réserver
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          ref={toggleRef}
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg text-ivory transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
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
        className={`absolute inset-x-0 top-full overflow-hidden border-t border-white/[0.07] bg-bg shadow-2xl transition-all duration-300 md:hidden ${
          mobileOpen
            ? 'visible max-h-[calc(100vh-4.5rem)] overflow-y-auto opacity-100'
            : 'invisible pointer-events-none max-h-0 opacity-0'
        }`}
      >
        <div className="flex flex-col px-6 py-4 text-base">
          <Link
            to="/"
            onClick={closeMenu}
            tabIndex={mobileOpen ? 0 : -1}
            className={mobileLinkClass}
            aria-current={isHome ? 'page' : undefined}
          >
            Accueil
            <ArrowRight size={15} aria-hidden="true" className="text-accent/60" />
          </Link>
          <Link
            to="/#fleet"
            onClick={handleSectionLink('fleet')}
            tabIndex={mobileOpen ? 0 : -1}
            className={mobileLinkClass}
          >
            Flotte
            <ArrowRight size={15} aria-hidden="true" className="text-accent/60" />
          </Link>
          <Link
            to="/reservation"
            onClick={closeMenu}
            tabIndex={mobileOpen ? 0 : -1}
            className={mobileLinkClass}
            aria-current={isReservation ? 'page' : undefined}
          >
            Réservation
            <ArrowRight size={15} aria-hidden="true" className="text-accent/60" />
          </Link>
          <Link
            to="/#contact"
            onClick={handleSectionLink('contact')}
            tabIndex={mobileOpen ? 0 : -1}
            className={mobileLinkClass}
          >
            Contact
            <ArrowRight size={15} aria-hidden="true" className="text-accent/60" />
          </Link>
          <Link
            to="/reservation"
            onClick={closeMenu}
            tabIndex={mobileOpen ? 0 : -1}
            className="mt-4 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 font-semibold text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
