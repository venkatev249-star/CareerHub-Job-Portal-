'use client';

import { useEffect, useState } from 'react';
import { BadgeCheck, Save } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { RECRUITER_SIDEBAR } from '@/components/recruiterNav';
import { ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import type { CompanySummary } from '@/types';

export default function RecruiterCompanyPage() {
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  const [form, setForm] = useState({
    name: '',
    industry: 'Technology',
    description: '',
    website: '',
    location: '',
    employeeCount: '50-200',
    foundedYear: '',
    brandColor: '#172B4D',
  });

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<CompanySummary | null>('/companies/mine');
      if (res.data) {
        setVerified(res.data.verified);
        setForm({
          name: res.data.name || '',
          industry: res.data.industry || 'Technology',
          description: res.data.description || '',
          website: res.data.website || '',
          location: res.data.location || '',
          employeeCount: res.data.employeeCount || '50-200',
          foundedYear: res.data.foundedYear ? String(res.data.foundedYear) : '',
          brandColor: res.data.brandColor || '#172B4D',
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load company profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/companies/mine', {
        method: 'PUT',
        body: JSON.stringify({
          ...form,
          website: form.website || null,
          foundedYear: form.foundedYear ? Number(form.foundedYear) : null,
        }),
      });
      await refreshUser();
      toast.success('Company profile saved successfully!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save company profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['RECRUITER', 'ADMIN']}
      title="Company Profile"
      subtitle="Showcase your organization to attract top candidates."
      items={RECRUITER_SIDEBAR}
    >
      {loading ? (
        <LoadingSpinner label="Loading company profile..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <form onSubmit={handleSubmit} className="card max-w-3xl space-y-5 p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#E5EAF1] pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#172B4D]">
                Organization Information
              </h2>
              <p className="text-xs text-[#68758A]">
                Shown on your company profile page and every published job listing.
              </p>
            </div>
            {verified && (
              <span className="badge bg-[#EEF4FF] text-[#3478F6]">
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Company Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
                placeholder="NovaTech Systems"
              />
            </div>
            <div>
              <label className="label-text">Industry</label>
              <input
                type="text"
                required
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="input-field"
                placeholder="Cloud & Infrastructure"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Company Description</label>
            <textarea
              rows={5}
              required
              minLength={20}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field resize-none"
              placeholder="Describe your mission, products, and engineering culture..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Headquarters / Location</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="input-field"
                placeholder="San Francisco, CA"
              />
            </div>
            <div>
              <label className="label-text">Website</label>
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="input-field"
                placeholder="https://yourcompany.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Company Size</label>
              <select
                value={form.employeeCount}
                onChange={(e) => setForm({ ...form, employeeCount: e.target.value })}
                className="input-field"
              >
                <option value="1-10">1-10</option>
                <option value="11-50">11-50</option>
                <option value="50-200">50-200</option>
                <option value="200-500">200-500</option>
                <option value="500-1000">500-1000</option>
                <option value="1000+">1000+</option>
              </select>
            </div>
            <div>
              <label className="label-text">Founded Year</label>
              <input
                type="number"
                min={1800}
                max={2030}
                value={form.foundedYear}
                onChange={(e) => setForm({ ...form, foundedYear: e.target.value })}
                className="input-field"
                placeholder="2020"
              />
            </div>
            <div>
              <label className="label-text">Brand Accent Color</label>
              <input
                type="color"
                value={form.brandColor}
                onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
                className="h-[42px] w-full cursor-pointer rounded-xl border border-[#E5EAF1] bg-white p-1"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className="btn-primary px-7">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Company Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
