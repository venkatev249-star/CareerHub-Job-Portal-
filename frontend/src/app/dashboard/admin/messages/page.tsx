'use client';

import { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ADMIN_SIDEBAR } from '@/components/adminNav';
import { EmptyState, ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import { formatRelativeDate } from '@/lib/utils';

interface ContactRow {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED';
  createdAt: string;
}

export default function AdminMessagesPage() {
  const toast = useToast();
  const [messages, setMessages] = useState<ContactRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ContactRow[]>('/admin/messages');
      setMessages(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: ContactRow['status']) => {
    try {
      await apiFetch(`/admin/messages/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      toast.success('Message status updated.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update message.');
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['ADMIN']}
      title="Contact Messages"
      subtitle="Review and triage inquiries submitted through the Contact page."
      items={ADMIN_SIDEBAR}
    >
      {loading ? (
        <LoadingSpinner label="Loading messages..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : messages.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="Inbox is empty"
          description="Submitted contact messages will appear here."
        />
      ) : (
        <div className="space-y-4 max-w-4xl">
          {messages.map((m) => (
            <div key={m.id} className="card p-5 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-[#172033]">{m.subject}</h2>
                  <p className="text-xs text-[#68758A]">
                    From <span className="font-semibold text-[#172B4D]">{m.fullName}</span> (
                    {m.email}) · {formatRelativeDate(m.createdAt)}
                  </p>
                </div>
                <select
                  value={m.status}
                  onChange={(e) => updateStatus(m.id, e.target.value as ContactRow['status'])}
                  className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] px-3 py-1.5 text-xs font-semibold text-[#172033]"
                >
                  <option value="NEW">New</option>
                  <option value="READ">Read</option>
                  <option value="REPLIED">Replied</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
              <p className="rounded-xl bg-[#F7F9FC] p-3.5 text-sm leading-relaxed text-[#68758A]">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
