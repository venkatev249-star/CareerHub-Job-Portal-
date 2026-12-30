'use client';

import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { CANDIDATE_SIDEBAR } from '@/components/candidateNav';
import { ErrorState, LoadingSpinner } from '@/components/States';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import type { CandidateProfile, EducationItem, ExperienceItem } from '@/types';

export default function CandidateProfilePage() {
  const { setUser } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completion, setCompletion] = useState(0);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState('Immediate');
  const [experienceYears, setExperienceYears] = useState(0);
  const [expectedSalaryMin, setExpectedSalaryMin] = useState('');
  const [expectedSalaryMax, setExpectedSalaryMax] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [workExperience, setWorkExperience] = useState<ExperienceItem[]>([]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{
        user: { fullName: string; phone?: string | null };
        profile: CandidateProfile;
        profileCompletion: number;
      }>('/candidates/profile');

      setFullName(res.data.user.fullName || '');
      setPhone(res.data.user.phone || '');
      setHeadline(res.data.profile.headline || '');
      setBio(res.data.profile.bio || '');
      setLocation(res.data.profile.location || '');
      setAvailability(res.data.profile.availability || 'Immediate');
      setExperienceYears(res.data.profile.experienceYears || 0);
      setExpectedSalaryMin(
        res.data.profile.expectedSalaryMin ? String(res.data.profile.expectedSalaryMin) : ''
      );
      setExpectedSalaryMax(
        res.data.profile.expectedSalaryMax ? String(res.data.profile.expectedSalaryMax) : ''
      );
      setPortfolioUrl(res.data.profile.portfolioUrl || '');
      setLinkedinUrl(res.data.profile.linkedinUrl || '');
      setGithubUrl(res.data.profile.githubUrl || '');
      setSkills(Array.isArray(res.data.profile.skills) ? res.data.profile.skills : []);
      setEducation(
        Array.isArray(res.data.profile.education) ? res.data.profile.education : []
      );
      setWorkExperience(
        Array.isArray(res.data.profile.workExperience) ? res.data.profile.workExperience : []
      );
      setCompletion(res.data.profileCompletion);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
    }
    setSkillInput('');
  };

  const addEducation = () => {
    setEducation([
      ...education,
      {
        id: `edu-${Date.now()}`,
        institution: '',
        degree: '',
        field: '',
        startYear: '',
        endYear: '',
        grade: '',
      },
    ]);
  };

  const addExperience = () => {
    setWorkExperience([
      ...workExperience,
      {
        id: `exp-${Date.now()}`,
        company: '',
        role: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        description: '',
      },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<{
        user: { fullName: string; phone?: string | null };
        profileCompletion: number;
      }>('/candidates/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName,
          phone: phone || null,
          headline: headline || null,
          bio: bio || null,
          location: location || null,
          availability,
          experienceYears: Number(experienceYears) || 0,
          expectedSalaryMin: expectedSalaryMin ? Number(expectedSalaryMin) : null,
          expectedSalaryMax: expectedSalaryMax ? Number(expectedSalaryMax) : null,
          portfolioUrl: portfolioUrl || null,
          linkedinUrl: linkedinUrl || null,
          githubUrl: githubUrl || null,
          skills,
          education: education.filter((ed) => ed.institution.trim() && ed.degree.trim()),
          workExperience: workExperience.filter((ex) => ex.company.trim() && ex.role.trim()),
        }),
      });
      setCompletion(res.data.profileCompletion);
      setUser((prev) => (prev ? { ...prev, fullName: res.data.user.fullName } : prev));
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      allowedRoles={['CANDIDATE']}
      title="My Profile"
      subtitle="Keep your career profile up to date to stand out to recruiters."
      items={CANDIDATE_SIDEBAR}
    >
      {loading ? (
        <LoadingSpinner label="Loading your profile..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <form onSubmit={handleSave} className="max-w-4xl space-y-6">
          {/* Completion Banner */}
          <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-base font-bold text-[#172B4D]">
                Profile Strength: {completion}%
              </p>
              <p className="text-xs text-[#68758A]">
                Profiles with skills, experience, education, and a resume receive 3x more replies.
              </p>
            </div>
            <div className="w-full sm:w-56">
              <div className="h-2.5 overflow-hidden rounded-full bg-[#EEF4FF]">
                <div
                  className="h-full rounded-full bg-[#3478F6] transition-all"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>
          </div>

          {/* Basic Details */}
          <div className="card space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">Basic Information</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Professional Headline</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="input-field"
                placeholder="e.g. Senior Full Stack Engineer | TypeScript & React"
              />
            </div>

            <div>
              <label className="label-text">Summary / Bio</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="input-field resize-none"
                placeholder="Highlight your impact, strengths, and career goals..."
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="input-field"
                  placeholder="San Francisco, CA"
                />
              </div>
              <div>
                <label className="label-text">Years of Experience</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Availability</label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="input-field"
                >
                  <option value="Immediate">Immediate</option>
                  <option value="Within 2 weeks">Within 2 weeks</option>
                  <option value="1 month notice">1 month notice</option>
                  <option value="Open to offers">Open to offers</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Expected Salary Min (USD)</label>
                <input
                  type="number"
                  value={expectedSalaryMin}
                  onChange={(e) => setExpectedSalaryMin(e.target.value)}
                  className="input-field"
                  placeholder="100000"
                />
              </div>
              <div>
                <label className="label-text">Expected Salary Max (USD)</label>
                <input
                  type="number"
                  value={expectedSalaryMax}
                  onChange={(e) => setExpectedSalaryMax(e.target.value)}
                  className="input-field"
                  placeholder="140000"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Portfolio URL</label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  className="input-field"
                  placeholder="https://yoursite.com"
                />
              </div>
              <div>
                <label className="label-text">LinkedIn URL</label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="input-field"
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
              <div>
                <label className="label-text">GitHub URL</label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="input-field"
                  placeholder="https://github.com/..."
                />
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="card space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">Skills</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add a skill (e.g. TypeScript) and press Enter"
                className="input-field"
              />
              <button type="button" onClick={addSkill} className="btn-navy shrink-0">
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-3 py-1.5 text-xs font-semibold text-[#3478F6]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => setSkills(skills.filter((s) => s !== skill))}
                    className="hover:text-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
              {skills.length === 0 && (
                <p className="text-xs text-[#94A3B8]">No skills added yet.</p>
              )}
            </div>
          </div>

          {/* Work Experience */}
          <div className="card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#172B4D]">Work Experience</h2>
              <button type="button" onClick={addExperience} className="btn-outline px-3 py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add Experience
              </button>
            </div>

            {workExperience.length === 0 ? (
              <p className="text-xs text-[#68758A]">No work experience entries yet.</p>
            ) : (
              <div className="space-y-4">
                {workExperience.map((exp, idx) => (
                  <div
                    key={exp.id || idx}
                    className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-4 space-y-3"
                  >
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setWorkExperience(workExperience.filter((_, i) => i !== idx))
                        }
                        className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Job Title / Role"
                        value={exp.role}
                        onChange={(e) => {
                          const next = [...workExperience];
                          next[idx] = { ...exp, role: e.target.value };
                          setWorkExperience(next);
                        }}
                        className="input-field"
                      />
                      <input
                        type="text"
                        placeholder="Company"
                        value={exp.company}
                        onChange={(e) => {
                          const next = [...workExperience];
                          next[idx] = { ...exp, company: e.target.value };
                          setWorkExperience(next);
                        }}
                        className="input-field"
                      />
                      <input
                        type="text"
                        placeholder="Start (e.g. 2022)"
                        value={exp.startDate}
                        onChange={(e) => {
                          const next = [...workExperience];
                          next[idx] = { ...exp, startDate: e.target.value };
                          setWorkExperience(next);
                        }}
                        className="input-field"
                      />
                      <input
                        type="text"
                        placeholder="End (or Present)"
                        value={exp.endDate}
                        onChange={(e) => {
                          const next = [...workExperience];
                          next[idx] = { ...exp, endDate: e.target.value };
                          setWorkExperience(next);
                        }}
                        className="input-field"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Key achievements and responsibilities..."
                      value={exp.description}
                      onChange={(e) => {
                        const next = [...workExperience];
                        next[idx] = { ...exp, description: e.target.value };
                        setWorkExperience(next);
                      }}
                      className="input-field resize-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Education */}
          <div className="card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#172B4D]">Education</h2>
              <button type="button" onClick={addEducation} className="btn-outline px-3 py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add Education
              </button>
            </div>

            {education.length === 0 ? (
              <p className="text-xs text-[#68758A]">No education entries yet.</p>
            ) : (
              <div className="space-y-4">
                {education.map((ed, idx) => (
                  <div
                    key={ed.id || idx}
                    className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-4 space-y-3"
                  >
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                        className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Institution / University"
                        value={ed.institution}
                        onChange={(e) => {
                          const next = [...education];
                          next[idx] = { ...ed, institution: e.target.value };
                          setEducation(next);
                        }}
                        className="input-field"
                      />
                      <input
                        type="text"
                        placeholder="Degree (e.g. B.S. Computer Science)"
                        value={ed.degree}
                        onChange={(e) => {
                          const next = [...education];
                          next[idx] = { ...ed, degree: e.target.value };
                          setEducation(next);
                        }}
                        className="input-field"
                      />
                      <input
                        type="text"
                        placeholder="Start Year"
                        value={ed.startYear}
                        onChange={(e) => {
                          const next = [...education];
                          next[idx] = { ...ed, startYear: e.target.value };
                          setEducation(next);
                        }}
                        className="input-field"
                      />
                      <input
                        type="text"
                        placeholder="End Year / Expected"
                        value={ed.endYear}
                        onChange={(e) => {
                          const next = [...education];
                          next[idx] = { ...ed, endYear: e.target.value };
                          setEducation(next);
                        }}
                        className="input-field"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-8 py-3">
              <Save className="h-4 w-4" />
              {saving ? 'Saving Profile...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
