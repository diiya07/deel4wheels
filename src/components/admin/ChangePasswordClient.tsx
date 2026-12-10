'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export function ChangePasswordClient() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || 'Unable to update password');
        return;
      }
      setSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        router.push('/admin');
        router.refresh();
      }, 1000);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-[#E6E8EA] p-6 shadow-sm space-y-4"
    >
      {error && (
        <div role="alert" className="rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 p-3 flex items-center gap-2 text-sm text-[#E10600]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-500/30 p-3 flex items-center gap-2 text-sm text-emerald-700">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{t('passwordUpdatedSuccess')}</span>
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-[#1F2124] mb-1.5">
          {t('currentPasswordLabel')}
        </label>
        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full rounded-lg border border-[#3A4148]/25 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#1F2124] mb-1.5">
          {t('newPasswordLabel')}
        </label>
        <input
          type="password"
          required
          minLength={10}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-lg border border-[#3A4148]/25 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#1F2124] mb-1.5">
          {t('confirmPasswordLabel')}
        </label>
        <input
          type="password"
          required
          minLength={10}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full rounded-lg border border-[#3A4148]/25 px-3.5 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#E10600] hover:bg-[#c20500] disabled:opacity-60 text-white font-bold text-sm py-3 px-4 cursor-pointer"
      >
        {loading ? tCommon('saving') : t('updatePasswordButton')}
      </button>
    </form>
  );
}
