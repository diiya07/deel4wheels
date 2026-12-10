'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AlertCircle, Lock } from 'lucide-react';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export default function AdminLoginPage() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('invalidCredentials'));
        return;
      }
      if (data.mustChangePassword) {
        router.push('/admin/change-password');
      } else {
        router.push('/admin');
      }
      router.refresh();
    } catch {
      setError(t('invalidCredentials'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#1F2124] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-block">
            <img src="/brand/logo-wordmark-dark.svg" alt="Deal4Wheels" className="h-10 w-auto" />
          </Link>
          <LanguageSwitcher variant="dark" />
        </div>

        <div className="rounded-2xl bg-white p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-xl bg-[#1F2124] text-[#FF7A00] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#1F2124]">{t('loginTitle')}</h1>
            <p className="text-xs sm:text-sm text-[#3A4148] leading-relaxed">{t('loginSubtitle')}</p>
          </div>

          {error && (
            <div role="alert" className="rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 p-3 flex items-center gap-2 text-sm text-[#E10600]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-semibold text-[#1F2124] mb-1.5">
                {t('emailLabel')}
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#3A4148]/25 px-3.5 py-2.5 text-sm text-[#1F2124]"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-semibold text-[#1F2124] mb-1.5">
                {t('passwordLabel')}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#3A4148]/25 px-3.5 py-2.5 text-sm text-[#1F2124]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#E10600] hover:bg-[#c20500] disabled:opacity-60 text-white font-bold text-sm py-3 px-4 transition-colors cursor-pointer"
            >
              {loading ? tCommon('loading') : t('signInButton')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
