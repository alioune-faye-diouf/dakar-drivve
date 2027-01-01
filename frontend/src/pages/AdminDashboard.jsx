import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  Tag,
  Calendar,
  CreditCard,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import AdminOverview from '../components/admin/AdminOverview';
import CarManagement from '../components/admin/CarManagement';
import BookingManagement from '../components/admin/BookingManagement';
import PaymentManagement from '../components/admin/PaymentManagement';
import BrandManagement from '../components/admin/BrandManagement';
import { adminLogout } from '../services/adminApi';

const navItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Tableau de bord', exact: true },
  { to: '/admin/dashboard/cars', icon: Car, label: 'Véhicules' },
  { to: '/admin/dashboard/brands', icon: Tag, label: 'Marques & modèles' },
  { to: '/admin/dashboard/bookings', icon: Calendar, label: 'Réservations' },
  { to: '/admin/dashboard/payments', icon: CreditCard, label: 'Paiements' },
];

const titleMap = {
  '': 'Tableau de bord',
  cars: 'Véhicules',
  brands: 'Marques & modèles',
  bookings: 'Réservations',
  payments: 'Paiements',
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login');
  };

  const segment = location.pathname.replace('/admin/dashboard', '').replace(/^\/+/, '').split('/')[0];
  const pageTitle = titleMap[segment] || 'Administration';

  const isActive = (item) => {
    if (item.exact) {
      return location.pathname === item.to || location.pathname === `${item.to}/`;
    }
    return location.pathname.startsWith(item.to);
  };

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between px-5 py-5 border-b border-border">
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          aria-label="DAKAR DRIVE — Tableau de bord"
        >
          <BrandLogo size={28} />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-2 text-text-secondary hover:text-text rounded-md"
          aria-label="Fermer le menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Navigation administration">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors
                focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                ${active
                  ? 'bg-accent/15 text-accent border border-accent/30'
                  : 'text-text-secondary hover:text-text hover:bg-surface'}`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-border">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-text-secondary
            hover:text-error hover:bg-error/10 transition-colors w-full text-left
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <LogOut size={18} aria-hidden="true" />
          <span>Déconnexion</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-bg text-text flex">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.07] bg-bg-elevated lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            aria-label="Fermer le menu"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-white/[0.07] bg-bg-elevated">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-bg/85 backdrop-blur">
          <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 text-text-secondary hover:text-text rounded-md"
                aria-label="Ouvrir le menu"
              >
                <Menu size={20} />
              </button>
              <div className="min-w-0">
                <nav aria-label="Fil d'Ariane" className="text-xs text-text-muted flex items-center gap-1.5">
                  <span>Administration</span>
                  <ChevronRight size={12} aria-hidden="true" />
                  <span className="text-text-secondary">{pageTitle}</span>
                </nav>
                <h1 className="font-display text-xl md:text-2xl text-text truncate">{pageTitle}</h1>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium
                text-text-secondary hover:text-error hover:bg-error/10 transition-colors
                focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Déconnexion</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 overflow-y-auto">
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="cars" element={<CarManagement />} />
            <Route path="brands" element={<BrandManagement />} />
            <Route path="bookings" element={<BookingManagement />} />
            <Route path="payments" element={<PaymentManagement />} />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;