'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useModeStore } from '@/stores/mode-store';
import { signInAction, signUpAction } from '@/lib/auth/actions';
import { connexionSchema, type ConnexionInput } from '@/lib/schemas';
import { FloatingBubbles } from '@/components/auth/floating-bubbles';

type Tab = 'connexion' | 'inscription';

export default function ConnexionPage() {
  const router = useRouter();
  const setMode = useModeStore((s) => s.setMode);

  const [tab, setTab] = useState<Tab>('connexion');
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ConnexionInput>({
    resolver: zodResolver(connexionSchema),
    defaultValues: { email: '', password: '', role: 'sportif' },
    mode: 'onBlur',
  });

  const role = watch('role');

  const onSubmit = async (data: ConnexionInput) => {
    setServerError(null);

    if (tab === 'connexion') {
      const r = await signInAction({ email: data.email, password: data.password });
      if (!r.ok) {
        setServerError(r.error);
        return;
      }
      const userRole = r.data?.role ?? data.role;
      setMode(userRole === 'pro' ? 'pro' : 'sportif');
      router.push(userRole === 'pro' ? '/dashboard' : '/accueil');
      router.refresh();
      return;
    }

    // inscription : crée le compte auth + redirige vers l onboarding dédié
    const r = await signUpAction({
      email: data.email,
      password: data.password,
      role: data.role,
      prenom: '',
      nom: '',
    });
    if (!r.ok) {
      setServerError(r.error);
      return;
    }
    if (r.data?.needsEmailVerification) {
      setServerError(
        'Compte créé. Confirme ton email pour continuer (ou désactive la vérification dans Supabase).',
      );
      return;
    }
    setMode(data.role);
    router.push(data.role === 'pro' ? '/inscription/pro' : '/inscription/sportif');
    router.refresh();
  };

  // Variante des bulles : noir/or inversé quand on s'inscrit en pro
  const bubbleVariant = tab === 'inscription' && role === 'pro' ? 'pro' : 'default';

  return (
    <>
      <FloatingBubbles variant={bubbleVariant} />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md px-4"
      >
        <div className="mb-10 flex justify-center">
          <span aria-label="NAKAMA" className="inline-flex">
            {'NAKAMA'.split('').map((letter, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="nk-shine-letter text-4xl font-bold tracking-[0.05em]"
                style={{ animationDelay: `${i * 0.18}s` }}
              >
                {letter}
              </span>
            ))}
          </span>
        </div>

        <div className="border-border bg-surface mb-8 flex overflow-hidden rounded-lg border">
          {(['connexion', 'inscription'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'flex-1 py-3 text-sm font-medium capitalize transition-colors',
                tab === t
                  ? 'bg-accent-gold text-background'
                  : 'text-text-secondary hover:text-text-primary',
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <h1 className="text-accent-gold mb-2 text-center text-xl font-bold">
          {tab === 'connexion' ? 'Bienvenue sur Nakama' : 'Rejoins Nakama'}
        </h1>
        <p className="text-text-secondary mb-8 text-center text-sm">
          {tab === 'connexion'
            ? 'Connecte-toi pour retrouver tes matchs'
            : 'Crée ton compte en quelques secondes'}
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
          noValidate
        >
          {/* Email */}
          <div>
            <div className="relative">
              <Mail
                size={18}
                className="text-text-tertiary absolute top-1/2 left-3 -translate-y-1/2"
              />
              <input
                {...register('email')}
                type="email"
                placeholder="Email"
                autoComplete="email"
                aria-invalid={errors.email ? 'true' : 'false'}
                className={cn(
                  'border-border bg-surface text-text-primary placeholder:text-text-tertiary focus:border-accent-gold focus:ring-accent-gold/30 h-12 w-full rounded-[10px] border pr-4 pl-10 text-sm focus:ring-2 focus:outline-none',
                  errors.email && 'border-destructive',
                )}
              />
            </div>
            {errors.email && (
              <p className="text-destructive mt-1.5 text-xs">{errors.email.message}</p>
            )}
          </div>

          {/* Mot de passe */}
          <div>
            <div className="relative">
              <Lock
                size={18}
                className="text-text-tertiary absolute top-1/2 left-3 -translate-y-1/2"
              />
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="Mot de passe"
                autoComplete={tab === 'connexion' ? 'current-password' : 'new-password'}
                aria-invalid={errors.password ? 'true' : 'false'}
                className={cn(
                  'border-border bg-surface text-text-primary placeholder:text-text-tertiary focus:border-accent-gold focus:ring-accent-gold/30 h-12 w-full rounded-[10px] border pr-10 pl-10 text-sm focus:ring-2 focus:outline-none',
                  errors.password && 'border-destructive',
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="text-text-tertiary hover:text-text-secondary absolute top-1/2 right-3 -translate-y-1/2"
                aria-label={
                  showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                }
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-destructive mt-1.5 text-xs">{errors.password.message}</p>
            )}
          </div>

          {/* Sélection rôle — uniquement à l'inscription (sert au flow d'onboarding) */}
          {tab === 'inscription' && (
            <div>
              <p className="text-text-secondary mb-2 text-xs font-medium">Je suis :</p>
              <div className="flex gap-3">
                {(['sportif', 'pro'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setValue('role', r)}
                    className={cn(
                      'flex-1 rounded-[10px] border py-2.5 text-sm font-medium capitalize transition-all',
                      role === r
                        ? 'border-accent-gold bg-accent-gold/10 text-accent-gold'
                        : 'border-border text-text-secondary hover:border-text-tertiary',
                    )}
                  >
                    {r === 'pro' ? 'Professionnel' : 'Sportif'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {serverError && (
            <p
              role="alert"
              className="bg-danger/10 border-danger/30 text-danger -mt-2 rounded-md border px-3 py-2 text-xs"
            >
              {serverError}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="mt-2 h-12 w-full text-base"
          >
            {isSubmitting
              ? 'Patiente…'
              : tab === 'connexion'
                ? 'Se connecter'
                : "S'inscrire"}
          </Button>
        </form>

        <p className="text-text-tertiary mt-6 text-center text-xs">
          {tab === 'connexion' ? (
            <>
              Pas encore de compte ?{' '}
              <button
                onClick={() => setTab('inscription')}
                className="text-accent-gold hover:underline"
              >
                Inscris-toi
              </button>
            </>
          ) : (
            <>
              Déjà un compte ?{' '}
              <button
                onClick={() => setTab('connexion')}
                className="text-accent-gold hover:underline"
              >
                Connecte-toi
              </button>
            </>
          )}
        </p>
      </motion.div>
    </>
  );
}
