'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { CakeImage } from '@/components/cake-image';
import { useStore } from '@/components/store-provider';
import { BAKERY_IMAGES } from '@/lib/seed-data';

export default function AdminLoginPage() {
  const router = useRouter();
  const { adminUser, authChecked, needsAdminSetup, signInAdmin, registerAdmin } =
    useStore();

  const [mode, setMode] = useState<'login' | 'setup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authChecked && adminUser) {
      router.replace('/admin');
    }
  }, [authChecked, adminUser, router]);

  useEffect(() => {
    if (authChecked && needsAdminSetup) {
      setMode('setup');
    }
  }, [authChecked, needsAdminSetup]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSubmitting(true);

    try {
      if (mode === 'setup') {
        const res = await registerAdmin(name, email, password, 'Owner & Head Baker');
        if (!res.ok) {
          setError(res.error ?? 'Could not create admin account.');
          return;
        }
        setFeedback('Admin account created! Opening your cake catalog…');
      } else {
        const res = await signInAdmin(email, password, keepSignedIn);
        if (!res.ok) {
          setError(res.error ?? 'Unable to sign in.');
          return;
        }
        setFeedback('Signed in successfully. Opening cake catalog…');
      }

      router.push('/admin');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-5 sm:p-gutter-xl">
      <main className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden shadow-sm">
        {/* Left Editorial Image Column */}
        <div className="lg:col-span-5 relative bg-light-surface-container-low min-h-full hidden lg:block">
          <CakeImage
            src="/images/hero-1.jpg"
            alt="Cake Delights two-tier raspberry and vanilla bean celebration cake"
            className="w-full h-full object-cover object-[78%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-light-inverse-surface/85 via-light-inverse-surface/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-gutter-lg text-light-inverse-on-surface">
            <p className="font-headline text-headline-md text-light-inverse-on-surface mb-1">
              Morning bake, ready.
            </p>
            <p className="font-body text-body-sm text-light-inverse-on-surface/90">
              Add new cakes, edit pricing, manage availability, and publish live to your storefront.
            </p>
          </div>
        </div>

        {/* Right Sign-In Form Column */}
        <div className="lg:col-span-7 p-6 sm:p-gutter-xl lg:p-section flex flex-col justify-between gap-gutter-xl">
          <header className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-gutter-sm">
              <BrandLogo size="md" />
              <div>
                <span className="font-headline text-title-lg text-light-on-surface block leading-tight">
                  Cake Delights
                </span>
                <span className="font-body text-label-md text-light-on-surface-variant block">
                  Admin Portal
                </span>
              </div>
            </div>
            <Link
              href="/"
              className="font-body text-label-md text-light-primary hover:underline whitespace-nowrap"
            >
              Back to storefront
            </Link>
          </header>

          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
                {mode === 'setup'
                  ? 'Set up your admin account'
                  : 'Sign in to the bakery'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {mode === 'setup'
                  ? 'No admin account exists in MongoDB yet. Create your owner credentials to start managing cakes.'
                  : 'Enter your admin credentials to manage the live cake catalog and availability.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              {mode === 'setup' && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-light-on-surface">
                    Full name
                  </span>
                  <div className="relative flex items-center">
                    <User
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
                    />
                  </div>
                </label>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-light-on-surface">
                  Admin email
                </span>
                <div className="relative flex items-center">
                  <Mail
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    inputMode="email"
                    autoComplete="email"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-light-on-surface">
                  Password
                </span>
                <div className="relative flex items-center">
                  <Lock
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'setup' ? 6 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
                    placeholder={
                      mode === 'setup'
                        ? 'Create a password (min 6 chars)'
                        : 'Enter your password'
                    }
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-lg text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>

              {mode === 'login' && (
                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={keepSignedIn}
                      onChange={(e) => setKeepSignedIn(e.target.checked)}
                      className="rounded border-light-outline-variant accent-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Keep me signed in on this device
                    </span>
                  </label>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm"
                >
                  {error}
                </div>
              )}

              {feedback && (
                <div
                  role="status"
                  className="px-3.5 py-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-tertiary font-body text-body-sm"
                >
                  {feedback}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change cursor-pointer mt-2 font-body text-label-lg"
              >
                {submitting && (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {mode === 'setup'
                    ? 'Create admin account'
                    : 'Sign in to bakery'}
                </span>
              </button>
            </form>
          </section>

          {needsAdminSetup && (
            <footer className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode((m) => (m === 'setup' ? 'login' : 'setup'));
                }}
                className="font-body text-label-md text-light-primary hover:underline cursor-pointer whitespace-nowrap"
              >
                {mode === 'setup' ? 'Sign in instead' : 'Create account'}
              </button>
            </footer>
          )}
        </div>
      </main>
    </div>
  );
}
