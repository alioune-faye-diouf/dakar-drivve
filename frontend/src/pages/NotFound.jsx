import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import Container from '../components/ui/Container';
import usePageMeta from '../hooks/usePageMeta';

const NotFound = () => {
  usePageMeta(
    'Page introuvable — DAKAR DRIVE',
    "La page demandée n'existe pas sur DAKAR DRIVE.",
  );

  return (
    <div className="min-h-screen bg-bg pb-20 pt-32">
      <Container size="sm">
        <div className="rounded-xl border border-border bg-surface p-6 text-center shadow-lg sm:p-10">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
            <Compass size={22} aria-hidden="true" />
          </span>
          <p className="mt-5 text-xs uppercase tracking-[0.18em] text-accent">Erreur 404</p>
          <h1 className="mt-2 font-display text-2xl text-ivory sm:text-3xl">
            Cette page n'existe pas
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-text-secondary">
            Le lien est peut-être incorrect ou la page a été déplacée. Revenez à l'accueil
            ou accédez directement à la réservation.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-accent px-5 py-2.5 font-medium text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Retour à l'accueil
            </Link>
            <Link
              to="/reservation"
              className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-border px-5 py-2.5 font-medium text-ivory transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Réserver un véhicule
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default NotFound;
