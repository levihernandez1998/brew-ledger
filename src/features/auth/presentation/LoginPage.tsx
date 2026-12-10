import { useState, type FormEvent } from 'react';
import { AlertTriangle, Coffee, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import { getPlatformLabel } from '../../../shared/infrastructure/platform';
import { signInSuperadmin } from '../application/signInSuperadmin';
import type { AuthRepository } from '../domain/repository';

interface LoginPageProps {
  authRepository: AuthRepository;
  initialError?: string | null;
}

export function LoginPage({ authRepository, initialError }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const configured = authRepository.isConfigured();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await signInSuperadmin({ username, password }, authRepository);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
            <Coffee className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-100">BrewLedger Superadmin</h1>
          <p className="text-sm text-stone-400">
            Sign in with Username &amp; PostgreSQL Auth • {getPlatformLabel()}
          </p>
        </div>

        {!configured && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Supabase environment not configured
            </div>
            <p className="text-amber-200/80 leading-relaxed">
              Copy <code className="px-1 py-0.5 rounded bg-stone-900 text-amber-300">.env.example</code> to{' '}
              <code className="px-1 py-0.5 rounded bg-stone-900 text-amber-300">.env</code> and set{' '}
              <code className="px-1 py-0.5 rounded bg-stone-900 text-amber-300">VITE_SUPABASE_URL</code> and{' '}
              <code className="px-1 py-0.5 rounded bg-stone-900 text-amber-300">VITE_SUPABASE_ANON_KEY</code>.
            </p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-stone-800 bg-stone-900/80 p-6 shadow-2xl space-y-5"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200"
            >
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="username" className="block text-xs font-medium uppercase tracking-wider text-stone-400">
              Username
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-500" />
              <input
                id="username"
                type="text"
                autoComplete="username"
                required
                pattern="[A-Za-z0-9_]+"
                title="Only letters, numbers, and underscores (_) are allowed, with no spaces."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="superadmin"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 pl-10 pr-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-xs font-medium uppercase tracking-wider text-stone-400">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-500" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 pl-10 pr-10 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            {loading ? 'Verifying Superadmin...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <p className="text-center text-xs text-stone-500">
          Only active superadmin accounts can sign in. Inactive accounts are disabled overall.
        </p>
      </div>
    </div>
  );
}
