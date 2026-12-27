// Footer.jsx
import { Link } from 'react-router-dom';
import { Container } from './ui';
import CarMark from './CarMark';

const Footer = () => {
  return (
    <footer className="border-t border-border bg-bg pb-8 pt-16">
      <Container>
        <div className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-sm text-xl tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              aria-label="DAKAR DRIVE — Retour à l'accueil"
            >
              <CarMark className="shrink-0 text-accent" size={30} />
              <span className="font-light text-ivory">DAKAR</span>
              <span className="font-medium text-accent">DRIVE</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/60">
              Location automobile premium à Dakar. Flotte sélectionnée, service attentif,
              réservation simple.
            </p>
            <p className="mt-2 text-xs italic text-text-secondary">
              Site de démonstration portfolio — données fictives.
            </p>
          </div>

          <div>
            <h2 className="mb-4 text-sm uppercase tracking-widest text-ivory/50">
              Navigation
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-ivory/70 transition-colors hover:text-accent">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/#fleet" className="text-ivory/70 transition-colors hover:text-accent">
                  Flotte
                </Link>
              </li>
              <li>
                <Link
                  to="/reservation"
                  className="text-ivory/70 transition-colors hover:text-accent"
                >
                  Réservation
                </Link>
              </li>
              <li>
                <Link to="/#contact" className="text-ivory/70 transition-colors hover:text-accent">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-sm uppercase tracking-widest text-ivory/50">
              Localisation
            </h2>
            <p className="text-sm leading-relaxed text-ivory/70">
              Dakar, Sénégal.
              <br />
              Emplacement de démonstration.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-ivory/40 sm:flex-row">
          <span>© {new Date().getFullYear()} DAKAR DRIVE. Tous droits réservés.</span>
          <span>Propulsé par React, Vite et Tailwind CSS.</span>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
