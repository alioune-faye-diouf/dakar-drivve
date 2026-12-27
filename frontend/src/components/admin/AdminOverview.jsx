import { useState, useEffect } from 'react';
import { Car, Calendar, CreditCard, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { fetchAllCars, fetchBookings, fetchPayments } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

const toneClasses = {
  accent: 'bg-accent/15 text-accent border-accent/30',
  success: 'bg-success/15 text-success border-success/30',
  warning: 'bg-warning/15 text-warning border-warning/30',
  info: 'bg-info/15 text-info border-info/30',
  error: 'bg-error/15 text-error border-error/30',
};

const StatCard = ({ icon: Icon, label, value, tone = 'accent', hint }) => (
  <Card variant="default" padding="md" className="flex items-start gap-4">
    <div className={`w-11 h-11 rounded-md flex items-center justify-center border ${toneClasses[tone] || toneClasses.accent}`}>
      <Icon size={20} aria-hidden="true" />
    </div>
    <div className="min-w-0">
      <p className="text-sm text-text-secondary">{label}</p>
      <p className="text-2xl font-semibold text-text mt-1">{value}</p>
      {hint && <p className="text-xs text-text-muted mt-1">{hint}</p>}
    </div>
  </Card>
);

const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cars, bookings, payments] = await Promise.all([
        fetchAllCars(),
        fetchBookings(),
        fetchPayments(),
      ]);
      const carList = Array.isArray(cars) ? cars : [];
      const bookingList = Array.isArray(bookings) ? bookings : [];
      const paymentList = Array.isArray(payments) ? payments : [];

      const statusCount = (status) =>
        bookingList.filter((b) => b.status === status).length;

      setData({
        carsTotal: carList.length,
        carsAvailable: carList.filter((c) => c.available).length,
        bookingsTotal: bookingList.length,
        bookingsPending: statusCount('pending'),
        bookingsConfirmed: statusCount('confirmed'),
        bookingsCompleted: statusCount('completed'),
        bookingsCancelled: statusCount('cancelled'),
        paymentsTotal: paymentList.length,
        paymentsSuccess: paymentList.filter((p) => p.status === 'success').length,
        paymentsFailed: paymentList.filter((p) => p.status === 'failed').length,
        paymentsPending: paymentList.filter((p) => p.status === 'pending' || p.status === 'processing').length,
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Impossible de charger les données du tableau de bord.');
      toast.error('Erreur lors du chargement du tableau de bord');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20" aria-busy="true">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card variant="default" padding="lg" className="max-w-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle size={20} className="text-error" />
            Données indisponibles
          </CardTitle>
          <CardDescription>
            {error || 'Les données du tableau de bord ne peuvent pas être affichées pour le moment.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="secondary" size="sm" onClick={load}>
            <RefreshCw size={16} />
            Réessayer
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl md:text-3xl text-text">Tableau de bord</h1>
        <p className="text-text-secondary text-sm mt-1">
          Vue d'ensemble de l'activité, à partir des données enregistrées.
        </p>
      </div>

      <section aria-labelledby="fleet-stats">
        <h2 id="fleet-stats" className="text-sm font-medium text-text-secondary  mb-3">
          Flotte
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Car} label="Véhicules au catalogue" value={data.carsTotal} />
          <StatCard icon={CheckCircle2} label="Véhicules disponibles" value={data.carsAvailable} tone="success" />
        </div>
      </section>

      <section aria-labelledby="booking-stats">
        <h2 id="booking-stats" className="text-sm font-medium text-text-secondary  mb-3">
          Réservations
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Calendar} label="Total" value={data.bookingsTotal} />
          <StatCard icon={Calendar} label="En attente" value={data.bookingsPending} tone="warning" />
          <StatCard icon={Calendar} label="Confirmées" value={data.bookingsConfirmed} tone="success" />
          <StatCard icon={Calendar} label="Terminées" value={data.bookingsCompleted} tone="info" />
        </div>
      </section>

      <section aria-labelledby="payment-stats">
        <h2 id="payment-stats" className="text-sm font-medium text-text-secondary  mb-3">
          Paiements
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={CreditCard} label="Total enregistrés" value={data.paymentsTotal} />
          <StatCard icon={CreditCard} label="Réussis" value={data.paymentsSuccess} tone="success" />
          <StatCard icon={CreditCard} label="En attente / en cours" value={data.paymentsPending} tone="warning" />
          <StatCard icon={CreditCard} label="Échoués" value={data.paymentsFailed} tone="error" />
        </div>
      </section>

      <Card variant="outline" padding="md">
        <CardDescription>
          Les valeurs proviennent des API existantes. Aucune statistique n'est inventée. Les réservations annulées :
          {' '}{data.bookingsCancelled}.
        </CardDescription>
      </Card>
    </div>
  );
};

export default AdminOverview;