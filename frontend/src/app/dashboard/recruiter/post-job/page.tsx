'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Send } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { RECRUITER_SIDEBAR } from '@/components/recruiterNav';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import { JOB_CATEGORIES } from '@/lib/utils';

export default function PostJobPage() {
  const router = useRouter();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Software Engineering',
    location: '',
    workMode: 'HYBRID',
    employmentType: 'FULL_TIME',
    experienceLevel: 'MID',
    salaryMin: '90000',
    salaryMax: '130000',
    salaryCurrency: 'USD',
    status: 'ACTIVE',
    applicationDeadline: '',
    description: '',
    responsibilitiesText: '',
    requiredSkillsText: '',
    qualificationsText: '',
    benefitsText: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const splitLines = (s: string) =>
        s
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
      const splitCommas = (s: string) =>
        s
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean);

      await apiFetch('/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          category: form.category,
          location: form.location,
          workMode: form.workMode,
          employmentType: form.employmentType,
          experienceLevel: form.experienceLevel,
          salaryMin: Number(form.salaryMin),
          salaryMax: Number(form.salaryMax),
          salaryCurrency: form.salaryCurrency,
          status: form.status,
          applicationDeadline: form.applicationDeadline || null,
          description: form.description,
          responsibilities: splitLines(form.responsibilitiesText),
          requiredSkills: splitCommas(form.requiredSkillsText),
          qualifications: splitLines(form.qualificationsText),
          benefits: splitLines(form.benefitsText),
        }),
      });

      toast.success('Job posting published successfully!');
      router.push('/dashboard/recruiter/jobs');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to publish job posting.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['RECRUITER', 'ADMIN']}
      title="Post New Job"
      subtitle="Publish a new vacancy to reach qualified candidates across CareerHub."
      items={RECRUITER_SIDEBAR}
    >
      <form onSubmit={handleSubmit} className="card max-w-4xl space-y-5 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Job Title</label>
            <input
              type="text"
              required
              minLength={3}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
              placeholder="e.g. Senior Backend Engineer"
            />
          </div>
          <div>
            <label className="label-text">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              {JOB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Location</label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-field"
              placeholder="San Francisco, CA or Remote"
            />
          </div>
          <div>
            <label className="label-text">Work Mode</label>
            <select
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              className="input-field"
            >
              <option value="HYBRID">Hybrid</option>
              <option value="REMOTE">Remote</option>
              <option value="ONSITE">On-site</option>
            </select>
          </div>
          <div>
            <label className="label-text">Employment Type</label>
            <select
              value={form.employmentType}
              onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
              className="input-field"
            >
              <option value="FULL_TIME">Full-time</option>
              <option value="PART_TIME">Part-time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="FREELANCE">Freelance</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="label-text">Experience Level</label>
            <select
              value={form.experienceLevel}
              onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
              className="input-field"
            >
              <option value="ENTRY">Entry Level</option>
              <option value="MID">Mid Level</option>
              <option value="SENIOR">Senior</option>
              <option value="LEAD">Lead / Staff</option>
              <option value="EXECUTIVE">Executive</option>
            </select>
          </div>
          <div>
            <label className="label-text">Salary Min</label>
            <input
              type="number"
              min={0}
              required
              value={form.salaryMin}
              onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Salary Max</label>
            <input
              type="number"
              min={0}
              required
              value={form.salaryMax}
              onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Currency</label>
            <select
              value={form.salaryCurrency}
              onChange={(e) => setForm({ ...form, salaryCurrency: e.target.value })}
              className="input-field"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Application Deadline (Optional)</label>
            <input
              type="date"
              value={form.applicationDeadline}
              onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Publish Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input-field"
            >
              <option value="ACTIVE">Publish Immediately (Active)</option>
              <option value="DRAFT">Save as Draft</option>
              <option value="PAUSED">Paused</option>
            </select>
          </div>
        </div>

        <div>
          <label className="label-text">Job Description</label>
          <textarea
            rows={5}
            required
            minLength={30}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field resize-none"
            placeholder="Describe the team, mission, and role impact..."
          />
        </div>

        <div>
          <label className="label-text">Required Skills (comma separated)</label>
          <input
            type="text"
            value={form.requiredSkillsText}
            onChange={(e) => setForm({ ...form, requiredSkillsText: e.target.value })}
            className="input-field"
            placeholder="TypeScript, Next.js, Node.js, PostgreSQL, Prisma"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Key Responsibilities (one per line)</label>
            <textarea
              rows={4}
              value={form.responsibilitiesText}
              onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
              className="input-field resize-none"
              placeholder={'Lead API architecture\nMentor junior engineers'}
            />
          </div>
          <div>
            <label className="label-text">Qualifications (one per line)</label>
            <textarea
              rows={4}
              value={form.qualificationsText}
              onChange={(e) => setForm({ ...form, qualificationsText: e.target.value })}
              className="input-field resize-none"
              placeholder={'4+ years backend experience\nStrong SQL skills'}
            />
          </div>
        </div>

        <div>
          <label className="label-text">Benefits & Perks (one per line)</label>
          <textarea
            rows={3}
            value={form.benefitsText}
            onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
            className="input-field resize-none"
            placeholder={'Comprehensive health coverage\nAnnual learning stipend'}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary px-7">
            <Send className="h-4 w-4" />
            {submitting ? 'Publishing...' : 'Publish Job Posting'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
