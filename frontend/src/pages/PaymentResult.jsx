import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CalendarX, CheckCircle2, Info } from 'lucide-react';
import Container from '../components/ui/Container';
import usePageMeta from '../hooks/usePageMeta';

export const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const simulated = searchParams.get('status') === 'simulated';
  const bookingId = searchParams.get('bookingId');

  usePageMeta(
    simulated ? 'Paiement simulé (mode test) — DAKAR DRIVE' : 'Retour de paiement — DAKAR DRIVE',
    'Retour de paiement DAKAR DRIVE.',
  );

  return (
    <div className="min-h-screen bg-bg pb-20 pt-32">
      <Container size="sm">
        <div className="rounded-xl border border-border bg-surface p-6 text-center shadow-lg sm:p-10">
          <span
            className={`mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full ${
              simulated ? 'bg-warning/15 text-warning' : 'bg-accent/15 text-accent'
            }`}
          >
            {simulated ? (
              <Info size={22} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={22} aria-hidden="true" />
            )}
          </span>

          <h1 className="mt-5 font-display text-2xl text-ivory sm:text-3xl">
            {simulated ? 'Paiement simulé — mode test' : 'Retour de paiement reçu'}
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-text-secondary">
            {simulated ? (
              <>
                Aucun paiement réel n'a été effectué et aucune transaction réelle n'a eu lieu.
                {bookingId && (
                  <>
                    {' '}
                    La réservation <strong className="text-ivory">#{bookingId}</strong> est
                    enregistrée avec le statut « en attente ».
                  </>
                )}
              </>
            ) : (
              <>
                La confirmation définitive est traitée par notre serveur via la notification
                PayTech.
                {bookingId && (
                  <>
                    {' '}
                    La réservation <strong className="text-ivory">#{bookingId}</strong> reste
                    en attente tant que le paiement n'est pas confirmé.
                  </>
                )}
              </>
            )}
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
              Nouvelle réservation
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
};

export const PaymentCancel = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('bookingId');

  usePageMeta('Paiement annulé — DAKAR DRIVE', 'Paiement annulé sur DAKAR DRIVE.');

  return (
    <div className="min-h-screen bg-bg pb-20 pt-32">
      <Container size="sm">
        <div className="rounded-xl border border-border bg-surface p-6 text-center shadow-lg sm:p-10">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E0766A]/15 text-error-light">
            <CalendarX size={22} aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-2xl text-ivory sm:text-3xl">
            Paiement annulé
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-text-secondary">
            Le paiement n'a pas abouti. Aucun montant n'a été débité.
            {bookingId && (
              <>
                {' '}
                La réservation <strong className="text-ivory">#{bookingId}</strong> reste en
                attente.
              </>
            )}
            {' '}Vous pouvez revenir au formulaire pour réessayer.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/reservation"
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-accent px-5 py-2.5 font-medium text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Retour à la réservation
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-border px-5 py-2.5 font-medium text-ivory transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Retour à l'accueil
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
};
