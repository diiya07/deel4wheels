'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

interface AuditRow {
  id: string;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  summary: string;
  ipAddress: string | null;
  createdAt: string;
}

export function AuditLogsClient() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const [items, setItems] = useState<AuditRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/audit-logs?page=${page}&pageSize=25`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('auditLogsTitle')}</h1>

      <div className="rounded-2xl bg-white border border-[#E6E8EA] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-[#F7F7F5] border-b border-[#E6E8EA] text-xs uppercase text-[#3A4148]">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Summary</th>
                <th className="py-3 px-4">IP</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="py-8 text-center">{tCommon('loading')}</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center">{tCommon('noResults')}</td></tr>
              ) : (
                items.map((log) => (
                  <tr key={log.id} className="border-b border-[#E6E8EA]/60">
                    <td className="py-2.5 px-4 whitespace-nowrap text-xs text-[#3A4148]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-[#1F2124]">{log.actorEmail || 'system'}</div>
                      <div className="text-[11px] text-[#3A4148]">{log.actorRole || '-'}</div>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="rounded-full bg-[#1F2124] text-white text-[11px] font-bold px-2.5 py-0.5">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-[#1F2124]">{log.summary}</td>
                    <td className="py-2.5 px-4 text-xs text-[#3A4148]">{log.ipAddress || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-[#E6E8EA] flex items-center justify-between text-xs text-[#3A4148]">
          <span>{tCommon('pageOf', { page, total: totalPages })}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border px-3 py-1 disabled:opacity-40">{tCommon('previous')}</button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded border px-3 py-1 disabled:opacity-40">{tCommon('next')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
