import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Fuel,
  Gauge,
  Loader2,
  RefreshCw,
  Users,
} from 'lucide-react';
import { fetchCars, createBooking } from '../services/api';
import PaymentChoice from './PaymentChoice';
import CarImage from './CarImage';
import { getCarPhotoUrls } from '../utils/carImage';

const schema = z
  .object({
    car_id: z.string().min(1, 'Veuillez choisir un véhicule'),
    customer_name: z.string().trim().min(2, 'Nom requis (2 caractères minimum)').max(100, 'Nom trop long'),
    customer_email: z.string().trim().email('Adresse email invalide').max(254, 'Adresse email trop longue'),
    customer_phone: z
      .string()
      .trim()
      .regex(/^(77|78|76|70)\d{7}$/, 'Numéro sénégalais invalide (ex : 77XXXXXXX, sans espaces)'),
    start_date: z.string().min(1, 'Date de début requise'),
    end_date: z.string().min(1, 'Date de fin requise'),
  })
  .refine(
    (data) => {
      if (!data.start_date || !data.end_date) return true;
      return new Date(data.end_date) > new Date(data.start_date);
    },
    { message: 'La date de fin doit être postérieure à la date de début', path: ['end_date'] },
  );

const FIELD_LABELS = {
  car_id: 'Véhicule',
  customer_name: 'Nom complet',
  customer_email: 'Email',
  customer_phone: 'Téléphone',
  start_date: 'Date de début',
  end_date: 'Date de fin',
};

const FIELD_ANCHORS = {
  car_id: '#car-options',
  customer_name: '#customer_name',
  customer_email: '#customer_email',
  customer_phone: '#customer_phone',
  start_date: '#start_date',
  end_date: '#end_date',
};

const todayIso = () => new Date().toISOString().split('T')[0];

const formatFcfa = (value) => Number(value).toLocaleString('fr-FR');

const inputClass = (hasError) =>
  `w-full rounded-md border bg-bg px-4 py-3 text-ivory placeholder:text-text-muted transition focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent ${
    hasError ? 'border-[#E0766A]' : 'border-border'
  }`;

const FieldError = ({ id, message }) =>
  message ? (
    <p id={id} role="alert" className="mt-1.5 text-sm text-error-light">
      {message}
    </p>
  ) : null;

const VehicleCardSkeleton = () => (
  <div className="overflow-hidden rounded-lg border border-border bg-bg">
    <div className="aspect-[16/10] animate-pulse bg-surface-elevated" />
    <div className="space-y-3 p-4">
      <div className="h-3 w-20 animate-pulse rounded bg-surface-elevated" />
      <div className="h-5 w-40 animate-pulse rounded bg-surface-elevated" />
      <div className="h-3 w-32 animate-pulse rounded bg-surface-elevated" />
      <div className="h-4 w-full animate-pulse rounded bg-surface-elevated" />
    </div>
  </div>
);

const BookingForm = ({ preselectedCarId }) => {
  const [cars, setCars] = useState([]);
  const [loadingCars, setLoadingCars] = useState(true);
  const [carsError, setCarsError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingData, setBookingData] = useState(null);
  const errorSummaryRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      car_id: preselectedCarId ? String(preselectedCarId) : '',
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      start_date: '',
      end_date: '',
    },
  });

  useEffect(() => {
    let active = true;
    const loadCars = async () => {
      setLoadingCars(true);
      setCarsError(null);
      try {
        const data = await fetchCars();
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setCars(list);
        if (preselectedCarId) {
          const id = String(preselectedCarId);
          if (list.some((c) => String(c.id) === id)) {
            setValue('car_id', id);
          }
        }
      } catch {
        if (!active) return;
        setCars([]);
        setCarsError(
          'Impossible de charger les véhicules disponibles. Vérifiez votre connexion puis réessayez.',
        );
      } finally {
        if (active) setLoadingCars(false);
      }
    };
    loadCars();
    return () => {
      active = false;
    };
  }, [preselectedCarId, reloadKey, setValue]);

  const selectedCarId = watch('car_id');
  const selectedCar = useMemo(
    () => cars.find((c) => String(c.id) === String(selectedCarId)),
    [cars, selectedCarId],
  );

  const startDate = watch('start_date');
  const endDate = watch('end_date');

  const estimate = useMemo(() => {
    if (!selectedCar || !startDate || !endDate) return null;
    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    if (!Number.isFinite(days) || days < 1) return null;
    return {
      days,
      total: days * Number(selectedCar.price_per_day),
    };
  }, [selectedCar, startDate, endDate]);

  useEffect(() => {
    if (submitError && errorSummaryRef.current) {
      errorSummaryRef.current.focus();
    }
  }, [submitError]);

  const fieldErrors = Object.entries(errors)
    .map(([name, error]) => ({ name, message: error?.message }))
    .filter((entry) => entry.message);
  const showSummary = Boolean(submitError) || fieldErrors.length > 0;

  const onSubmit = async (data) => {
    setSubmitError('');
    setSubmitting(true);
    try {
      const booking = await createBooking({
        car_id: parseInt(data.car_id, 10),
        customer_name: data.customer_name.trim(),
        customer_email: data.customer_email.trim(),
        customer_phone: data.customer_phone.trim(),
        start_date: data.start_date,
        end_date: data.end_date,
      });
      setBookingData({
        bookingId: booking.id,
        amount: booking.total_amount,
        status: booking.status,
        startDate: booking.start_date,
        endDate: booking.end_date,
        customerPhone: data.customer_phone.trim(),
        carLabel: selectedCar ? `${selectedCar.brand} ${selectedCar.model}` : null,
      });
    } catch (error) {
      const raw = error?.response?.data?.message;
      const text = Array.isArray(raw)
        ? raw.join(' ')
        : typeof raw === 'string' && raw
          ? raw
          : !error?.response
            ? 'Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez.'
            : 'Erreur lors de la création de la réservation. Veuillez réessayer.';
      setSubmitError(text);
    } finally {
      setSubmitting(false);
    }
  };

  // Les erreurs de champ s'affichent sous chaque champ et dans le résumé.
  const onInvalid = useCallback(() => {}, []);

  if (bookingData) {
    return (
      <PaymentChoice
        bookingData={bookingData}
        onReset={() => setBookingData(null)}
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      noValidate
      className="mx-auto max-w-5xl rounded-xl border border-border bg-surface p-5 shadow-lg sm:p-6 md:p-8"
      aria-describedby="booking-demo-note"
    >
      {showSummary && (
        <div
          role="alert"
          tabIndex={-1}
          ref={errorSummaryRef}
          className="mb-6 rounded-lg border border-[#E0766A]/50 bg-[#E0766A]/10 p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <h3 className="flex items-center gap-2 font-display text-lg text-error-light">
            <AlertCircle size={18} aria-hidden="true" />
            {submitError || 'Formulaire incomplet'}
          </h3>
          {fieldErrors.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-error-light">
              {fieldErrors.map((entry) => (
                <li key={entry.name}>
                  <a
                    href={FIELD_ANCHORS[entry.name] || '#'}
                    className="underline underline-offset-2 hover:no-underline"
                  >
                    {FIELD_LABELS[entry.name] || entry.name} : {entry.message}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* 1. Choix visuel du véhicule */}
      <fieldset id="car-options" className="min-w-0 border-0 p-0" aria-describedby={errors.car_id ? 'car-error' : undefined}>
        <legend className="mb-1 block font-display text-xl text-ivory sm:text-2xl">
          1. Choisissez votre véhicule
        </legend>
        <p className="mb-5 text-sm text-text-secondary">
          Sélectionnez une carte pour choisir le véhicule. Un seul véhicule à la fois.
        </p>

        {loadingCars ? (
          <div aria-busy="true" aria-live="polite">
            <p className="sr-only">Chargement des véhicules disponibles…</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <VehicleCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ) : carsError ? (
          <div
            role="alert"
            className="rounded-lg border border-[#E0766A]/50 bg-[#E0766A]/10 p-5 text-center"
          >
            <p className="text-error-light">{carsError}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-accent/60 px-4 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RefreshCw size={15} aria-hidden="true" />
              Réessayer
            </button>
          </div>
        ) : cars.length === 0 ? (
          <div className="rounded-lg border border-border bg-bg p-6 text-center">
            <p className="text-ivory">Aucun véhicule disponible pour le moment.</p>
            <p className="mt-1 text-sm text-text-secondary">
              Revenez plus tard ou consultez la flotte sur la page d'accueil.
            </p>
          </div>
        ) : (
          <div
            role="radiogroup"
            aria-label="Véhicules disponibles"
            aria-required="true"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
          >
            {cars.map((car, index) => {
              const selected = String(selectedCarId) === String(car.id);
              const hasPhoto = Boolean(getCarPhotoUrls(car).fallback);
              return (
                <label
                  key={car.id}
                  className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border bg-bg transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface ${
                    selected
                      ? 'border-accent shadow-[0_0_0_1px_rgba(201,162,75,0.65),0_8px_24px_rgba(201,162,75,0.14)]'
                      : 'border-border hover:border-accent/50'
                  }`}
                >
                  <input
                    type="radio"
                    value={String(car.id)}
                    aria-label={`${car.brand} ${car.model} — ${formatFcfa(car.price_per_day)} FCFA par jour`}
                    className="peer sr-only"
                    {...register('car_id')}
                  />

                  <div className="relative aspect-[16/10] overflow-hidden bg-bg-elevated">
                    <CarImage
                      car={car}
                      alt={`${car.brand} ${car.model}`}
                      loading={index < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      placeholder={
                        <div className="flex h-full w-full items-center justify-center text-xs text-text-secondary">
                          Photo indisponible
                        </div>
                      }
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent to-transparent" />
                    {selected && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-bg shadow">
                        <CheckCircle2 size={13} aria-hidden="true" />
                        Sélectionné
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
                      {car.brand}
                    </p>
                    <h3 className="mt-1 font-display text-lg leading-snug text-ivory">
                      {car.model}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-text-secondary">
                      {car.year && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} className="text-accent" aria-hidden="true" />
                          {car.year}
                        </span>
                      )}
                      {car.seats && (
                        <span className="inline-flex items-center gap-1">
                          <Users size={13} className="text-accent" aria-hidden="true" />
                          {car.seats} places
                        </span>
                      )}
                      {car.fuel_type && (
                        <span className="inline-flex items-center gap-1">
                          <Fuel size={13} className="text-accent" aria-hidden="true" />
                          {car.fuel_type}
                        </span>
                      )}
                      {car.horsepower && (
                        <span className="inline-flex items-center gap-1">
                          <Gauge size={13} className="text-accent" aria-hidden="true" />
                          {car.horsepower} ch
                        </span>
                      )}
                    </div>
                    {car.transmission && (
                      <p className="mt-1.5 text-xs text-text-secondary">{car.transmission}</p>
                    )}

                    <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-border pt-4">
                      <span className="text-xs uppercase tracking-wider text-text-secondary">
                        Tarif journalier
                      </span>
                      <span className="whitespace-nowrap">
                        <span className="font-semibold text-accent">
                          {formatFcfa(car.price_per_day)}
                        </span>{' '}
                        <span className="text-xs text-text-secondary">FCFA/jour</span>
                      </span>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        )}

        <FieldError id="car-error" message={errors.car_id?.message} />
      </fieldset>

      {/* 2. Informations client */}
      <fieldset className="mt-10 min-w-0 border-0 p-0">
        <legend className="mb-1 block font-display text-xl text-ivory sm:text-2xl">
          2. Vos informations
        </legend>
        <p className="mb-5 text-sm text-text-secondary">
          Données de démonstration : aucune réservation réelle n'est contractée.
        </p>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="customer_name" className="mb-1.5 block text-sm font-medium text-ivory">
              Nom complet <span className="text-accent">*</span>
            </label>
            <input
              id="customer_name"
              type="text"
              autoComplete="name"
              placeholder="Ex : Aminata Diop"
              aria-required="true"
              aria-invalid={Boolean(errors.customer_name)}
              aria-describedby={errors.customer_name ? 'customer_name-error' : undefined}
              className={inputClass(errors.customer_name)}
              {...register('customer_name')}
            />
            <FieldError id="customer_name-error" message={errors.customer_name?.message} />
          </div>

          <div>
            <label htmlFor="customer_email" className="mb-1.5 block text-sm font-medium text-ivory">
              Email <span className="text-accent">*</span>
            </label>
            <input
              id="customer_email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="vous@exemple.com"
              aria-required="true"
              aria-invalid={Boolean(errors.customer_email)}
              aria-describedby={errors.customer_email ? 'customer_email-error' : undefined}
              className={inputClass(errors.customer_email)}
              {...register('customer_email')}
            />
            <FieldError id="customer_email-error" message={errors.customer_email?.message} />
          </div>

          <div className="md:col-span-2 md:max-w-md">
            <label htmlFor="customer_phone" className="mb-1.5 block text-sm font-medium text-ivory">
              Téléphone (Sénégal) <span className="text-accent">*</span>
            </label>
            <input
              id="customer_phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="771234567"
              maxLength={9}
              aria-required="true"
              aria-invalid={Boolean(errors.customer_phone)}
              aria-describedby={
                errors.customer_phone ? 'customer_phone-error customer_phone-hint' : 'customer_phone-hint'
              }
              className={inputClass(errors.customer_phone)}
              {...register('customer_phone')}
            />
            <p id="customer_phone-hint" className="mt-1.5 text-xs text-text-secondary">
              Format : 77XXXXXXX (9 chiffres, sans espaces).
            </p>
            <FieldError id="customer_phone-error" message={errors.customer_phone?.message} />
          </div>
        </div>
      </fieldset>

      {/* 3. Dates */}
      <fieldset className="mt-10 min-w-0 border-0 p-0">
        <legend className="mb-1 block font-display text-xl text-ivory sm:text-2xl">
          3. Période de location
        </legend>
        <p className="mb-5 text-sm text-text-secondary">
          La disponibilité du véhicule est vérifiée par le serveur à l'envoi.
        </p>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="start_date" className="mb-1.5 block text-sm font-medium text-ivory">
              Date de début <span className="text-accent">*</span>
            </label>
            <input
              id="start_date"
              type="date"
              min={todayIso()}
              aria-required="true"
              aria-invalid={Boolean(errors.start_date)}
              aria-describedby={errors.start_date ? 'start_date-error' : undefined}
              className={inputClass(errors.start_date)}
              {...register('start_date')}
            />
            <FieldError id="start_date-error" message={errors.start_date?.message} />
          </div>

          <div>
            <label htmlFor="end_date" className="mb-1.5 block text-sm font-medium text-ivory">
              Date de fin <span className="text-accent">*</span>
            </label>
            <input
              id="end_date"
              type="date"
              min={startDate || todayIso()}
              aria-required="true"
              aria-invalid={Boolean(errors.end_date)}
              aria-describedby={errors.end_date ? 'end_date-error' : undefined}
              className={inputClass(errors.end_date)}
              {...register('end_date')}
            />
            <FieldError id="end_date-error" message={errors.end_date?.message} />
          </div>
        </div>
      </fieldset>

      {/* Estimation */}
      {estimate && selectedCar && (
        <div className="mt-8 rounded-lg border border-accent/30 bg-bg p-4 sm:p-5">
          <h3 className="font-display text-lg text-ivory">Récapitulatif estimatif</h3>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-text-secondary">Véhicule</dt>
              <dd className="text-right text-ivory">
                {selectedCar.brand} {selectedCar.model}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-text-secondary">Durée</dt>
              <dd className="text-ivory">
                {estimate.days} jour{estimate.days > 1 ? 's' : ''}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-2">
              <dt className="text-ivory">Estimation</dt>
              <dd className="text-xl font-semibold text-accent">
                {formatFcfa(estimate.total)} FCFA
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-text-secondary">
            Montant indicatif. Le montant total est calculé et confirmé par le serveur.
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-4">
        <button
          type="submit"
          disabled={submitting || loadingCars || Boolean(carsError)}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-accent px-6 py-3 font-medium text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:self-end"
        >
          {submitting && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
          {submitting ? 'Envoi de la réservation…' : 'Vérifier et réserver'}
        </button>
        <p id="booking-demo-note" className="text-xs text-text-secondary">
          En envoyant le formulaire, la réservation est créée avec le statut « en attente ».
          Le paiement est une simulation de démonstration : aucune transaction réelle n'est effectuée.
        </p>
      </div>
    </form>
  );
};

export default BookingForm;
