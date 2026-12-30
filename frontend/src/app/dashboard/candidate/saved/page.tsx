'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { CANDIDATE_SIDEBAR } from '@/components/candidateNav';
import { JobCard } from '@/components/JobCard';
import { EmptyState, ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch } from '@/lib/api';
import type { Job } from '@/types';

interface SavedRow {
  id: string;
  jobId: string;
  createdAt: string;
  job: Job;
}

export default function SavedJobsPage() {
  const [items, setItems] = useState<SavedRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<SavedRow[]>('/saved-jobs');
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load saved jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout
      allowedRoles={['CANDIDATE']}
      title="Saved Jobs"
      subtitle="Opportunities you bookmarked for later review."
      items={CANDIDATE_SIDEBAR}
    >
      {loading ? (
        <LoadingSpinner label="Loading saved jobs..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="You have no saved jobs yet"
          description="Bookmark interesting positions while browsing so you can easily revisit and apply."
          action={
            <Link href="/jobs" className="btn-primary">
              Browse Jobs
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <JobCard
              key={item.id}
              job={{ ...item.job, isSaved: true }}
              onSavedChange={(jobId, isSaved) => {
                if (!isSaved) {
                  setItems((prev) => prev.filter((r) => r.jobId !== jobId));
                }
              }}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
