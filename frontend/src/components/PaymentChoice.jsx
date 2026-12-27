import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Info,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { fetchPaymentConfig, initiatePayment } from '../services/api';

const formatFcfa = (value) => Number(value).toLocaleString('fr-FR');

const PaymentChoice = ({ bookingData, onReset }) => {
  const [loadingMethod, setLoadingMethod] = useState(null);
  const [error, setError] = useState('');
  const [payConfig, setPayConfig] = useState(null);

  useEffect(() => {
    let active = true;
    fetchPaymentConfig()
      .then((config) => {
        if (active) setPayConfig(config);
      })
      .catch(() => {
        if (active) setPayConfig(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePayment = async (method) => {
    setError('');
    setLoadingMethod(method);
    try {
      const { redirectUrl } = await initiatePayment({
        bookingId: bookingData.bookingId,
        payment_method: method,
        customer_phone: bookingData.customerPhone,
      });
      window.location.assign(redirectUrl);
    } catch (err) {
      const raw = err?.response?.data?.message;
      setError(
        Array.isArray(raw)
          ? raw.join(' ')
          : typeof raw === 'string' && raw
            ? raw
            : "Impossible d'initier le paiement. Veuillez réessayer.",
      );
      setLoadingMethod(null);
    }
  };

  const testMode = payConfig?.testMode === true;
  const isLoading = Boolean(loadingMethod);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-xl border border-border bg-surface p-5 shadow-lg sm:p-8">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
            <CheckCircle2 size={18} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-2xl text-ivory">
              Réservation enregistrée
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Le serveur a confirmé la création de votre demande. La réservation reste
              « en attente » jusqu'à confirmation du paiement.
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-border bg-bg p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-text-secondary">Référence</dt>
            <dd className="mt-0.5 font-medium text-ivory">#{bookingData.bookingId}</dd>
          </div>
          <div>
            <dt className="text-text-secondary">Statut de la réservation</dt>
            <dd className="mt-0.5 font-medium text-ivory">
              {bookingData.status === 'pending' ? 'En attente' : bookingData.status}
            </dd>
          </div>
          {bookingData.carLabel && (
            <div>
              <dt className="text-text-secondary">Véhicule</dt>
              <dd className="mt-0.5 font-medium text-ivory">{bookingData.carLabel}</dd>
            </div>
          )}
          <div>
            <dt className="text-text-secondary">Montant retourné par le serveur</dt>
            <dd className="mt-0.5 font-semibold text-accent">
              {formatFcfa(bookingData.amount)} FCFA
            </dd>
          </div>
        </dl>

        {testMode ? (
          <div
            role="status"
            className="mt-5 flex items-start gap-3 rounded-lg border border-warning/50 bg-warning/10 p-4"
          >
            <Info size={18} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
            <div className="text-sm text-ivory">
              <p className="font-medium text-warning">Mode test — paiement simulé</p>
              <p className="mt-1 text-text-secondary">
                Aucun montant réel ne sera débité. Aucune transaction réelle n'a lieu.
                Le bouton ci-dessous simule un retour de paiement.
              </p>
            </div>
          </div>
        ) : (
          <div
            role="status"
            className="mt-5 flex items-start gap-3 rounded-lg border border-warning/50 bg-warning/10 p-4"
          >
            <Info size={18} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-medium text-warning">Site de démonstration</p>
              <p className="mt-1 text-text-secondary">
                N'effectuez aucun paiement réel. Vous seriez redirigé vers la plateforme
                PayTech, puis la confirmation dépendrait de sa notification serveur.
              </p>
            </div>
          </div>
        )}

        <h3 className="mt-8 font-display text-xl text-ivory">
          {testMode ? 'Simuler le paiement' : 'Choisissez un moyen de paiement'}
        </h3>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-[#E0766A]/50 bg-[#E0766A]/10 p-3 text-sm text-error-light"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handlePayment('wave')}
            disabled={isLoading}
            className="flex min-h-[64px] w-full items-center justify-between gap-3 rounded-lg border border-[#1E3A8A]/70 bg-[#1E3A8A]/10 p-4 text-left transition-colors hover:bg-[#1E3A8A]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white p-1">
                <img src="/wave.png" alt="" className="h-full w-full object-contain" />
              </span>
              <span>
                <span className="block font-medium text-ivory">Wave</span>
                <span className="block text-xs text-text-secondary">Paiement mobile</span>
              </span>
            </span>
            {loadingMethod === 'wave' && (
              <Loader2 size={18} className="animate-spin text-accent" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handlePayment('orange_money')}
            disabled={isLoading}
            className="flex min-h-[64px] w-full items-center justify-between gap-3 rounded-lg border border-[#F60]/60 bg-[#F60]/10 p-4 text-left transition-colors hover:bg-[#F60]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white p-1">
                <img
                  src="/orange-money.png"
                  alt=""
                  className="h-full w-full object-contain"
                />
              </span>
              <span>
                <span className="block font-medium text-ivory">Orange Money</span>
                <span className="block text-xs text-text-secondary">Paiement mobile</span>
              </span>
            </span>
            {loadingMethod === 'orange_money' && (
              <Loader2 size={18} className="animate-spin text-accent" aria-hidden="true" />
            )}
          </button>
        </div>

        {isLoading && (
          <p role="status" aria-live="polite" className="mt-4 text-sm text-text-secondary">
            {testMode
              ? 'Préparation de la simulation de paiement…'
              : 'Redirection vers la plateforme de paiement…'}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              disabled={isLoading}
              className="inline-flex min-h-[44px] items-center gap-2 text-sm text-text-secondary transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Modifier ma réservation
            </button>
          )}
          <p className="flex items-center gap-2 text-xs text-text-secondary sm:ml-auto">
            <ShieldCheck size={14} className="text-accent" aria-hidden="true" />
            {testMode
              ? 'Mode test : aucune requête de paiement n\'est envoyée à PayTech.'
              : 'Paiement opéré par PayTech (Wave / Orange Money).'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentChoice;
