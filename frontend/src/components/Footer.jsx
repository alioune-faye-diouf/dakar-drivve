// Footer.jsx
import { Link } from 'react-router-dom';
import { Container } from './ui';
import BrandLogo from './BrandLogo';

const Footer = () => {
  return (
    <footer className="border-t border-white/[0.06] bg-bg pb-8 pt-16">
      <Container>
        <div className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              to="/"
              className="inline-flex items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              aria-label="DAKAR DRIVE — Retour à l'accueil"
            >
              <BrandLogo size={32} />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-text-secondary">
              Location automobile premium à Dakar. Une flotte sélectionnée,
              une réservation simple et un paiement simulé pour la démonstration.
            </p>
            <p className="mt-3 text-xs text-text-muted">
              Site de démonstration portfolio — données, tarifs et coordonnées fictifs.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
              Navigation
            </h2>
            <ul className="space-y-3 text-sm">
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
                <Link to="/reservation" className="text-ivory/70 transition-colors hover:text-accent">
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

          <div className="md:col-span-4">
            <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
              Localisation
            </h2>
            <p className="text-sm leading-relaxed text-ivory/70">
              Dakar, Sénégal.
              <br />
              Emplacement de démonstration — aucune agence commerciale réelle.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-text-muted">
              Application web installable sur iPhone, Android et ordinateur.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-text-muted sm:flex-row">
          <span>© {new Date().getFullYear()} DAKAR DRIVE. Tous droits réservés.</span>
          <span>React · Vite · NestJS · PostgreSQL</span>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
