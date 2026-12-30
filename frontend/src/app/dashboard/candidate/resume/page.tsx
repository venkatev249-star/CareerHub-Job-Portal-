'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, FileText, Star, Trash2, UploadCloud } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { CANDIDATE_SIDEBAR } from '@/components/candidateNav';
import { EmptyState, ErrorState, LoadingSpinner } from '@/components/States';
import { API_URL, apiFetch } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import type { Resume } from '@/types';
import { formatDate, formatFileSize } from '@/lib/utils';

export default function CandidateResumePage() {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<Resume[]>('/candidates/resumes');
      setResumes(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load resumes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (file?: File) => {
    if (!file) return;
    const allowed = ['.pdf', '.doc', '.docx'];
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!allowed.includes(ext)) {
      toast.error('Please upload a PDF, DOC, or DOCX file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be 5MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      await apiFetch('/candidates/resumes', {
        method: 'POST',
        body: formData,
      });
      toast.success('Resume uploaded successfully!');
      if (fileRef.current) fileRef.current.value = '';
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload resume.');
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = async (id: string) => {
    try {
      await apiFetch(`/candidates/resumes/${id}/primary`, { method: 'PATCH' });
      toast.success('Primary resume updated.');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update primary resume.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this resume permanently?')) return;
    try {
      await apiFetch(`/candidates/resumes/${id}`, { method: 'DELETE' });
      toast.success('Resume deleted.');
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete resume.');
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['CANDIDATE']}
      title="Resume Manager"
      subtitle="Upload and manage your PDF, DOC, or DOCX resumes (max 5MB)."
      items={CANDIDATE_SIDEBAR}
    >
      <div className="max-w-4xl space-y-6">
        {/* Upload Dropzone */}
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleUpload(e.dataTransfer.files?.[0]);
          }}
          className="cursor-pointer rounded-2xl border-2 border-dashed border-[#3478F6]/40 bg-white p-10 text-center transition-colors hover:border-[#3478F6] hover:bg-[#EEF4FF]/40"
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#3478F6]">
            <UploadCloud className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#172B4D]">
            {uploading ? 'Uploading your resume...' : 'Click or drag & drop your resume here'}
          </h2>
          <p className="mt-1 text-xs text-[#68758A]">
            Accepted formats: PDF, DOC, DOCX · Maximum size: 5 MB · Stored securely
          </p>
        </div>

        {/* Saved Resumes */}
        {loading ? (
          <LoadingSpinner label="Loading resumes..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : resumes.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No resumes uploaded yet"
            description="Upload your latest resume so you can attach it quickly when applying for jobs."
          />
        ) : (
          <div className="space-y-3">
            {resumes.map((r) => (
              <div
                key={r.id}
                className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#3478F6]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-display text-sm font-bold text-[#172033]">
                        {r.fileName}
                      </p>
                      {r.isPrimary && (
                        <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px]">
                          <CheckCircle2 className="h-3 w-3" />
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#68758A]">
                      {formatFileSize(r.fileSize)} · Uploaded {formatDate(r.uploadedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!r.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(r.id)}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      <Star className="h-3.5 w-3.5" />
                      Set Primary
                    </button>
                  )}
                  <a
                    href={`${API_URL}/candidates/resumes/${r.id}/download`}
                    className="btn-outline px-3 py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
