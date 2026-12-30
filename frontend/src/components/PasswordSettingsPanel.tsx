'use client';

import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

export function PasswordSettingsPanel() {
  const { user } = useAuth();
  const toast = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    setSaving(true);
    try {
      await apiFetch('/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      toast.success('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="card p-6 lg:col-span-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#3478F6]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h2 className="mt-4 font-display text-lg font-bold text-[#172B4D]">Account Overview</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">Name</dt>
            <dd className="font-semibold text-[#172033]">{user?.fullName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">Email</dt>
            <dd className="font-medium text-[#172033]">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#68758A]">Role</dt>
            <dd className="mt-0.5 inline-block rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-xs font-bold text-[#3478F6]">
              {user?.role}
            </dd>
          </div>
        </dl>
      </div>

      <div className="card p-6 lg:col-span-7">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-[#3478F6]" />
          <h2 className="font-display text-lg font-bold text-[#172B4D]">Change Password</h2>
        </div>
        <p className="mt-1 text-xs text-[#68758A]">
          Use at least 8 characters including letters and numbers.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="label-text">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-field"
              placeholder="Enter current password"
            />
          </div>
          <div>
            <label className="label-text">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-field"
              placeholder="At least 8 chars with letter & number"
            />
          </div>
          <div>
            <label className="label-text">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-field"
              placeholder="Re-enter new password"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
