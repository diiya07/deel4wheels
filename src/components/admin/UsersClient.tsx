'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Copy, KeyRound, Plus, ShieldAlert } from 'lucide-react';
import { ADMIN_ROLES } from '@/lib/types';

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  mustChangePassword: boolean;
  isActive: boolean;
  notes: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export function UsersClient({ currentAdminId }: { currentAdminId: string }) {
  const t = useTranslations('admin');
  const tRoles = useTranslations('roles');
  const tCommon = useTranslations('common');

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tempPasswordBanner, setTempPasswordBanner] = useState<{
    email: string;
    password: string;
  } | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    role: 'STAFF',
    notes: '',
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setTempPasswordBanner(null);

    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Unable to create admin user');
      return;
    }

    setTempPasswordBanner({
      email: data.user.email,
      password: data.temporaryPassword,
    });
    setForm({ name: '', email: '', mobile: '', role: 'STAFF', notes: '' });
    await loadUsers();
  }

  async function handlePatch(
    userId: string,
    payload: { role?: string; isActive?: boolean; resetPassword?: boolean }
  ) {
    setError(null);
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Action failed');
      return;
    }
    if (data.temporaryPassword) {
      setTempPasswordBanner({
        email: data.user.email,
        password: data.temporaryPassword,
      });
    }
    await loadUsers();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('usersTitle')}</h1>

      {tempPasswordBanner && (
        <div className="rounded-2xl bg-[#1F2124] text-white border-2 border-[#FF7A00] p-5 space-y-2 shadow-lg">
          <div className="flex items-center gap-2 text-[#FF7A00] font-extrabold text-sm">
            <ShieldAlert className="w-5 h-5" />
            <span>{t('tempPasswordWarning')}</span>
          </div>
          <div className="text-xs text-[#E6E8EA]">Account: {tempPasswordBanner.email}</div>
          <div className="flex items-center gap-3">
            <code className="rounded-lg bg-black/50 px-3 py-2 text-base font-mono font-bold text-[#FF7A00] select-all">
              {tempPasswordBanner.password}
            </code>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(tempPasswordBanner.password)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3A4148] hover:bg-[#49525b] px-3 py-2 text-xs font-bold cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-[#E10600]/10 border border-[#E10600]/30 p-3 text-sm text-[#E10600]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-4 shadow-sm"
      >
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          <Plus className="w-5 h-5 text-[#E10600]" />
          <span>{t('createAdminTitle')}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-sm">
          <input
            required
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-[#3A4148]/25 px-3 py-2"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-lg border border-[#3A4148]/25 px-3 py-2"
          />
          <input
            required
            placeholder="10-digit Mobile"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            className="rounded-lg border border-[#3A4148]/25 px-3 py-2"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded-lg border border-[#3A4148]/25 px-3 py-2"
          >
            {ADMIN_ROLES.map((r) => (
              <option key={r} value={r}>{tRoles(r)}</option>
            ))}
          </select>
          <input
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="rounded-lg border border-[#3A4148]/25 px-3 py-2"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[#E10600] hover:bg-[#c20500] text-white font-bold text-sm px-6 py-2.5 cursor-pointer"
        >
          {tCommon('create')}
        </button>
      </form>

      <div className="rounded-2xl bg-white border border-[#E6E8EA] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F7F5] border-b border-[#E6E8EA] text-xs uppercase text-[#3A4148]">
              <tr>
                <th className="py-3 px-4">Admin</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Security Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="py-8 text-center">{tCommon('loading')}</td></tr>
              ) : (
                users.map((u) => {
                  const isSelf = u.id === currentAdminId;
                  return (
                    <tr key={u.id} className="border-b border-[#E6E8EA]/60">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#1F2124]">{u.name} {isSelf && '(You)'}</div>
                        <div className="text-xs text-[#3A4148]">{u.email}</div>
                      </td>
                      <td className="py-3 px-4 text-xs">{u.mobile}</td>
                      <td className="py-3 px-4">
                        <select
                          disabled={isSelf}
                          value={u.role}
                          onChange={(e) => handlePatch(u.id, { role: e.target.value })}
                          className="rounded-lg border border-[#3A4148]/25 px-2.5 py-1 text-xs font-bold disabled:opacity-60"
                        >
                          {ADMIN_ROLES.map((r) => (
                            <option key={r} value={r}>{tRoles(r)}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handlePatch(u.id, { isActive: !u.isActive })}
                          className={`rounded-full px-2.5 py-0.5 font-bold cursor-pointer disabled:opacity-50 ${
                            u.isActive ? 'bg-emerald-500/15 text-emerald-700' : 'bg-[#E10600]/15 text-[#E10600]'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Disabled'}
                        </button>
                        {u.mustChangePassword && (
                          <div className="text-[10px] text-[#FF7A00] font-bold mt-1">MUST_CHANGE_PASSWORD</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handlePatch(u.id, { resetPassword: true })}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#3A4148]/25 px-3 py-1.5 text-xs font-bold hover:bg-[#1F2124] hover:text-white cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5 text-[#FF7A00]" />
                          <span>{t('resetTempPassword')}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
