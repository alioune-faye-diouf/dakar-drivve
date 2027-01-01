import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { loginAdmin, isTokenValid } from '../services/adminApi';
import { ArrowRight, Lock } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Adresse email invalide'),
  password: z.string().min(6, 'Le mot de passe doit comporter au moins 6 caractères'),
});

const AdminLogin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isTokenValid()) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await loginAdmin(data.email, data.password);
      localStorage.setItem('adminToken', response.access_token);
      toast.success('Authentification réussie');
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Identifiants invalides ou accès non autorisé');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12 text-text">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo size={38} />
          <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-bg-elevated px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-text-secondary">
            <Lock size={12} className="text-accent" aria-hidden="true" />
            Espace administration
          </div>
          <h1 className="mt-4 font-display text-2xl text-ivory md:text-3xl">
            Connexion <span className="text-accent">administrateur</span>
          </h1>
          <p className="mt-2 text-xs text-text-muted">
            Accès restreint — DAKAR DRIVE
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-2xl border border-white/[0.07] bg-bg-elevated p-6 shadow-lg md:p-8"
          noValidate
        >
          <Input
            label="Email administrateur"
            type="email"
            autoComplete="email"
            placeholder="admin@dakardrive.sn"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Mot de passe"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" variant="primary" size="md" loading={loading} className="w-full rounded-lg">
            {!loading && <ArrowRight size={16} aria-hidden="true" />}
            {loading ? 'Vérification...' : 'Se connecter'}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-text-muted">
          La protection de l'interface ne remplace pas les contrôles d'accès côté serveur.
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
