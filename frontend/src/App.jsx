import { lazy, Suspense } from 'react';
import { Routes, Route, Outlet, Navigate, useParams } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Home from './pages/Home';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';

const Booking = lazy(() => import('./pages/Booking'));
const DesignSystem = lazy(() => import('./pages/DesignSystem'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const NotFound = lazy(() => import('./pages/NotFound'));
const PaymentSuccess = lazy(() =>
  import('./pages/PaymentResult').then((m) => ({ default: m.PaymentSuccess })),
);
const PaymentCancel = lazy(() =>
  import('./pages/PaymentResult').then((m) => ({ default: m.PaymentCancel })),
);

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-bg text-sm text-text-secondary"
    >
      Chargement…
    </div>
  );
}

function PublicLayout() {
  return (
    <div className="min-h-screen bg-bg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:font-medium focus:text-bg"
      >
        Aller au contenu principal
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Ancienne URL /booking/:carId conservée par redirection vers /reservation.
function BookingRedirect() {
  const { carId } = useParams();
  return <Navigate to={carId ? `/reservation/${carId}` : '/reservation'} replace />;
}

function App() {
  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/fleet" element={<Navigate to="/#fleet" replace />} />
            <Route path="/reservation/:carId?" element={<Booking />} />
            <Route path="/booking/:carId?" element={<BookingRedirect />} />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/cancel" element={<PaymentCancel />} />
            <Route path="/design-system" element={<DesignSystem />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Routes Admin (sans Navbar publique) */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard/*"
            element={
              <PrivateRoute>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
        </Routes>
      </Suspense>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#131313',
            color: '#fff',
            border: '1px solid #222',
          },
        }}
      />
    </>
  );
}

export default App;
