import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { loginAdmin, isTokenValid } from '../services/adminApi';
import { Shield, Lock, Mail, ArrowRight } from 'lucide-react';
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
    <div className="min-h-screen bg-bg text-text flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-accent/15 text-accent border border-accent/30 mb-4">
            <Shield size={22} aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl text-text">
            Espace <span className="text-accent">Administration</span>
          </h1>
          <p className="text-text-muted text-xs  mt-2">
            Dakar Drive • Accès restreint
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-surface border border-border rounded-lg p-6 md:p-8 space-y-5"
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

          <Button type="submit" variant="primary" size="md" loading={loading} className="w-full">
            {!loading && <ArrowRight size={16} aria-hidden="true" />}
            {loading ? 'Vérification...' : 'Se connecter'}
          </Button>
        </form>

        <p className="text-center text-xs text-text-muted mt-6">
          La protection de l'interface ne remplace pas les contrôles d'accès côté serveur.
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;